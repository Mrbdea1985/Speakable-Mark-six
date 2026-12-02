import { FileCode2, Save } from "lucide-react";
export default function CodeEditor({files,activeFile,setActiveFile,updateFile,applyEdits}) {
  const current=files.find(f=>f.name===activeFile);
  return <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-3"><div className="flex items-center gap-2"><FileCode2 size={16}/><h3 className="text-sm font-semibold">Source files</h3></div><div className="flex gap-1">{files.map(f=><button key={f.name} type="button" onClick={()=>setActiveFile(f.name)} className={`rounded-lg px-2.5 py-1.5 text-xs ${activeFile===f.name?"bg-primary text-primary-foreground":"text-muted-foreground hover:bg-muted"}`}>{f.name}</button>)}</div></div>
    <textarea aria-label={`Edit ${activeFile}`} spellCheck="false" value={current?.content??""} onChange={e=>updateFile(e.target.value)} className="min-h-[360px] w-full resize-y bg-[#101820] p-4 font-mono text-xs leading-6 text-slate-100 outline-none"/>
    <div className="flex justify-end border-t border-border p-3"><button type="button" onClick={applyEdits} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"><Save size={14}/> Apply to preview</button></div>
  </section>;
}
