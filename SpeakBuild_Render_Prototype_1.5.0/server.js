import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateWithGemini, transcribeWithGemini, runStaticTests, validateFiles, createZip } from './engine.js';

const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'public');
const PORT=Number(process.env.PORT||3000);
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'};
function send(res,status,body,type='application/json; charset=utf-8'){res.writeHead(status,{'content-type':type,'cache-control':'no-store','x-content-type-options':'nosniff'});res.end(typeof body==='string'?body:JSON.stringify(body))}
async function readJson(req){let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>4_000_000)throw Object.assign(new Error('Request exceeds 4 MB.'),{status:413})}try{return JSON.parse(raw||'{}')}catch{throw Object.assign(new Error('Request body must be valid JSON.'),{status:400})}}
async function api(req,res,url){
 if(req.method==='GET'&&url.pathname==='/api/status')return send(res,200,{ok:true,aiConfigured:Boolean(process.env.GEMINI_API_KEY),provider:process.env.GEMINI_API_KEY?'Gemini API':'Not connected',model:process.env.GEMINI_MODEL||'gemini-3.5-flash-lite',capabilities:['AI project generation','source validation','bounded AI repair','ZIP packaging']});
 if(req.method!=='POST')return send(res,405,{error:'Method not allowed.'});
 const body=await readJson(req);
 if(url.pathname==='/api/transcribe'){const transcript=await transcribeWithGemini({audio:body.audio,mimeType:body.mimeType});return send(res,200,{transcript})}
 if(url.pathname==='/api/test'){const files=validateFiles(body.files);return send(res,200,runStaticTests(files))}
 if(url.pathname==='/api/package'){const files=validateFiles(body.files);const zip=createZip(files);res.writeHead(200,{'content-type':'application/zip','content-disposition':'attachment; filename="speakbuild-project.zip"','content-length':zip.length,'cache-control':'no-store'});return res.end(zip)}
 if(url.pathname==='/api/build'){
  const result=await generateWithGemini({prompt:String(body.prompt||'').slice(0,12000),files:body.files||[],mode:'build'});
  return send(res,200,{...result,tests:runStaticTests(result.files)});
 }
 if(url.pathname==='/api/repair'){
  let files=validateFiles(body.files),report=runStaticTests(files),passes=[];
  for(let attempt=1;attempt<=2&&report.failed>0;attempt++){
   const result=await generateWithGemini({prompt:'Repair the project. Fix every failed test. Preserve working behavior and all unaffected files. Return the complete corrected project.',files,mode:'repair',tests:report});
   files=result.files;report=runStaticTests(files);passes.push({attempt,failed:report.failed,passed:report.passed});
  }
  return send(res,200,{files,tests:report,repairPasses:passes,complete:report.failed===0});
 }
 return send(res,404,{error:'API route not found.'});
}
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url||'/',`http://${req.headers.host||'localhost'}`);
 if(url.pathname==='/healthz')return send(res,200,{ok:true,service:'speakbuild',version:'1.6.0'});
 if(url.pathname.startsWith('/api/')){try{return await api(req,res,url)}catch(e){return send(res,e.status||500,{error:e.message||'Internal server error.'})}}
 if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,'Method Not Allowed','text/plain; charset=utf-8');
 let pathname;try{pathname=decodeURIComponent(url.pathname)}catch{return send(res,400,'Bad Request','text/plain; charset=utf-8')}
 if(pathname==='/')pathname='/index.html';
 const target=path.resolve(ROOT,'.'+pathname);
 if(!target.startsWith(ROOT+path.sep)&&target!==path.join(ROOT,'index.html'))return send(res,403,'Forbidden','text/plain; charset=utf-8');
 let info;try{info=statSync(target)}catch{return send(res,404,'Not Found','text/plain; charset=utf-8')}
 if(!info.isFile())return send(res,404,'Not Found','text/plain; charset=utf-8');
 res.writeHead(200,{'content-type':MIME[path.extname(target).toLowerCase()]||'application/octet-stream','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','permissions-policy':'camera=(), microphone=(self), geolocation=()','content-security-policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"});
 if(req.method==='HEAD')return res.end();createReadStream(target).pipe(res);
});
server.listen(PORT,'0.0.0.0',()=>console.log(`SpeakBuild 1.6.0 listening on ${PORT}`));
