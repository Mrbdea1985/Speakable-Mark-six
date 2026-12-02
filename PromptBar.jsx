import { useState } from "react";
import { ArrowUpRight, Mic } from "lucide-react";
import VoiceButton from "./VoiceButton";

export default function PromptBar({onBuild,busy,hasFiles}) {
  const [prompt,setPrompt]=useState("");
  const submit=()=>{if(prompt.trim()&&!busy){onBuild(prompt,{revise:hasFiles});setPrompt("");}};
  return <section className="rounded-2xl border border-border bg-card p-4">
    <div className="mb-3 flex items-center justify-between gap-3"><h3 className="text-sm font-semibold">{hasFiles?"What should change?":"Describe what to build"}</h3><VoiceButton onTranscript={t=>setPrompt(v=>v?`${v} ${t}`:t)} disabled={Boolean(busy)}/></div>
    <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} rows={3} placeholder={hasFiles?"Add a feature, change the design, or fix something…":"Describe the small tool you want to build…"} className="w-full resize-y rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary"/>
    <div className="mt-3 flex justify-end"><button type="button" disabled={prompt.trim().length<4||Boolean(busy)} onClick={submit} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{busy==="building"?"Building…":hasFiles?"Update app":"Build app"}<ArrowUpRight size={15}/></button></div>
  </section>;
}
