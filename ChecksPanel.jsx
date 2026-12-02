import { CheckCircle2, CircleAlert, Wrench } from "lucide-react";
export default function ChecksPanel({checks,runtimeErrors,onCheck,onFix,busy}) {
  const failed=(checks||[]).filter(x=>!x.ok).length+(runtimeErrors||[]).length;
  return <section className="rounded-2xl border border-border bg-card p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-sm font-semibold">Build checks</h3><p className="mt-1 text-xs text-muted-foreground">Static checks plus runtime errors from the preview.</p></div><div className="flex gap-2"><button type="button" onClick={onCheck} className="rounded-full border border-border px-3 py-2 text-xs font-medium">Run checks</button><button type="button" disabled={!failed||Boolean(busy)} onClick={onFix} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-40"><Wrench size={13}/>{busy==="repairing"?"Repairing…":"Repair with AI"}</button></div></div>
    {checks&&<ul className="mt-4 space-y-2">{checks.map((item,i)=><li key={i} className="flex gap-2 text-xs">{item.ok?<CheckCircle2 size={14} className="text-green-600"/>:<CircleAlert size={14} className="text-red-600"/>}<span className={item.ok?"text-muted-foreground":"text-foreground"}>{item.label}{!item.ok&&item.detail?` — ${item.detail}`:""}</span></li>)}</ul>}
    {runtimeErrors?.length>0&&<div className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-800"><strong>Preview errors</strong><ul className="mt-1 list-disc pl-4">{runtimeErrors.map((e,i)=><li key={i}>{e}</li>)}</ul></div>}
    {!checks&&!runtimeErrors?.length&&<p className="mt-4 text-xs text-muted-foreground">Run checks after your first build.</p>}
  </section>;
}
