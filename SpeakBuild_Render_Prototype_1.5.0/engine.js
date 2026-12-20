import { pathToFileURL } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const MAX_FILES=120, MAX_FILE_BYTES=500_000, MAX_TOTAL_BYTES=3_000_000;
export function validateFiles(files){
 if(!Array.isArray(files)||!files.length||files.length>MAX_FILES) throw new Error('Provide between 1 and 120 project files.');
 const seen=new Set();let total=0;
 return files.map(f=>{
  if(!f||typeof f.name!=='string'||typeof f.content!=='string')throw new Error('Each file needs a path and text content.');
  const name=f.name;if(name.includes(String.fromCharCode(92)))throw new Error('Backslashes are not allowed in project paths.');
  if(!name||name.startsWith('/')||name.split('/').some(x=>!x||x==='.'||x==='..')||/^[A-Za-z]:/.test(name))throw new Error('Unsafe project path: '+name);
  if(seen.has(name))throw new Error('Duplicate project path: '+name);seen.add(name);
  const bytes=Buffer.byteLength(f.content,'utf8');if(bytes>MAX_FILE_BYTES)throw new Error('File is too large: '+name);total+=bytes;if(total>MAX_TOTAL_BYTES)throw new Error('Project exceeds the 3 MB source limit.');
  return {name,content:f.content};
 });
}
export function runStaticTests(files){
 const safe=validateFiles(files),results=[];
 for(const f of safe){
  if(f.name.toLowerCase().endsWith('.js')||f.name.toLowerCase().endsWith('.mjs')){
   try{new vm.Script(f.content,{filename:f.name});results.push({file:f.name,status:'passed',detail:'JavaScript syntax parsed successfully.'})}
   catch(e){results.push({file:f.name,status:'failed',detail:e.message})}
  } else if(f.name.toLowerCase().endsWith('.json')){
   try{JSON.parse(f.content);results.push({file:f.name,status:'passed',detail:'JSON parsed successfully.'})}
   catch(e){results.push({file:f.name,status:'failed',detail:e.message})}
  } else if(f.name.toLowerCase().endsWith('.html')||f.name.toLowerCase().endsWith('.htm')){
   const lower=f.content.toLowerCase();const ok=lower.includes('<html')&&lower.includes('</html>');
   results.push({file:f.name,status:ok?'passed':'failed',detail:ok?'HTML document has opening and closing html tags.':'HTML document is missing its html root element.'});
  }
 }
 if(!results.length)results.push({file:'project',status:'warning',detail:'No JavaScript, JSON, or HTML files were found for built-in checks.'});
 return {passed:results.filter(x=>x.status==='passed').length,failed:results.filter(x=>x.status==='failed').length,results};
}
function crc32(buf){let c=~0;for(const b of buf){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (~c)>>>0}
export function createZip(files){
 const safe=validateFiles(files),locals=[],centrals=[];let offset=0;
 for(const f of safe){const name=Buffer.from(f.name),data=Buffer.from(f.content,'utf8'),crc=crc32(data),local=Buffer.alloc(30);
 local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(20,4);local.writeUInt16LE(0x0800,6);local.writeUInt16LE(0,8);local.writeUInt32LE(crc,14);local.writeUInt32LE(data.length,18);local.writeUInt32LE(data.length,22);local.writeUInt16LE(name.length,26);
 locals.push(local,name,data);
 const cd=Buffer.alloc(46);cd.writeUInt32LE(0x02014b50,0);cd.writeUInt16LE(20,4);cd.writeUInt16LE(20,6);cd.writeUInt16LE(0x0800,8);cd.writeUInt32LE(0,10);cd.writeUInt32LE(crc,16);cd.writeUInt32LE(data.length,20);cd.writeUInt32LE(data.length,24);cd.writeUInt16LE(name.length,28);cd.writeUInt32LE(offset,42);centrals.push(cd,name);offset+=local.length+name.length+data.length;
 }
 const centralSize=centrals.reduce((n,b)=>n+b.length,0),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(safe.length,8);end.writeUInt16LE(safe.length,10);end.writeUInt32LE(centralSize,12);end.writeUInt32LE(offset,16);
 return Buffer.concat([...locals,...centrals,end]);
}
export async function generateWithGemini({prompt,files=[],mode='build',tests=null}){
 const key=process.env.GEMINI_API_KEY;if(!key) {const e=new Error('AI provider is not connected. Add a Gemini API key as the GEMINI_API_KEY environment variable in the private Render service settings.');e.status=503;throw e}
 const model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite';
 const system='You are SpeakBuild, an autonomous software engineering agent. Return only valid JSON with keys projectName, summary, plan (array), requirements (array), acceptanceCriteria (array), files (array of {name,content}), and notes (array). Return complete source files, not snippets. Preserve existing working features unless asked to change them. Use safe relative file paths. Do not claim tests were run. For browser-based web apps that must run inside SpeakBuild on an iPad, generate a self-contained, dependency-free vanilla HTML/CSS/JavaScript application: a root-level index.html, root-level styles.css, and root-level app.js. Put the complete app interface in index.html, all styling in styles.css, and all behavior in app.js. Link styles.css and app.js using ordinary relative links. Do not use React, Vue, Angular, JSX, TypeScript, npm packages, build tools, server-side code, module imports, or external CDN dependencies for this browser-preview target. The app must work when index.html is loaded directly in a sandboxed browser iframe with app.js and styles.css inlined by SpeakBuild. Ensure buttons and controls actually work; persist appropriate data with localStorage. Include responsive mobile/iPad styling and accessible labels. If the request explicitly requires a Node.js server, database, or native runtime, explain that requirement in notes and still provide the browser-compatible front end where possible. For repair, fix supplied test failures and preserve all files not needing changes.';
 const user={mode,prompt,existingFiles:files,latestTestResults:tests,limits:{maxFiles:120,maxTotalSourceBytes:3000000}};
 const response=await fetch('https://generativelanguage.googleapis.com/v1beta/interactions',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},body:JSON.stringify({model,input:[{type:'text',text:system+'\n\n'+JSON.stringify(user)}],store:false})});
 const raw=await response.text();let body;try{body=JSON.parse(raw)}catch{throw new Error('AI provider returned an unreadable response.')}
 if(!response.ok)throw new Error((body.error&&body.error.message)||('AI provider request failed: HTTP '+response.status));
 const text=(body.steps||[]).filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).filter(x=>x.type==='text').map(x=>x.text||'').join('\n');
 let parsed;try{parsed=JSON.parse(text.replace(/^\s*```(?:json)?/,'').replace(/```\s*$/,''))}catch{throw new Error('AI response was not valid project JSON.')}
 parsed.files=validateFiles(parsed.files);return parsed;
}
export async function transcribeWithGemini({audio,mimeType}){
 const key=process.env.GEMINI_API_KEY;if(!key){const e=new Error('AI provider is not connected.');e.status=503;throw e}
 if(typeof audio!=='string'||!audio||audio.length>19000000)throw Object.assign(new Error('Audio recording is empty or too large. Please record a shorter message.'),{status:413});
 const allowed=new Set(['audio/mp4','audio/m4a','audio/mpeg','audio/mp3','audio/wav','audio/ogg','audio/opus','audio/aac','audio/flac','audio/webm']);
 const mime=String(mimeType||'audio/mp4').split(';')[0].toLowerCase();if(!allowed.has(mime))throw Object.assign(new Error('This browser audio format is not supported: '+mime),{status:415});
 const model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite';
 const response=await fetch('https://generativelanguage.googleapis.com/v1beta/interactions',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},body:JSON.stringify({model,input:[{type:'text',text:'Transcribe the spoken words exactly. Return only the transcription, without commentary.'},{type:'audio',data:audio,mime_type:mime}],store:false})});
 const raw=await response.text();let body;try{body=JSON.parse(raw)}catch{throw new Error('Gemini returned an unreadable transcription response.')}
 if(!response.ok)throw new Error((body.error&&body.error.message)||('Audio transcription failed: HTTP '+response.status));
 const transcript=(body.steps||[]).filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).filter(x=>x.type==='text').map(x=>x.text||'').join('\n').trim();
 if(!transcript)throw new Error('No speech was detected. Please try again.');return transcript;
}
