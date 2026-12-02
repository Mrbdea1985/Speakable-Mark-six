import { History, RotateCcw } from "lucide-react";
export default function VersionHistory({versions=[],loading,onRestore}) {
  return <section className="rounded-2xl border border-border bg-card p-4"><div className="mb-3 flex items-center gap-2"><History size={16}/><h3 className="text-sm font-semibold">Version history</h3></div>
    {loading?<p className="text-xs text-muted-foreground">Loading saved versions…</p>:versions.length?<ul className="space-y-2">{versions.map(v=><li key={v.id} className="flex items-center justify-between gap-3 rounded-xl bg-background p-3"><div className="min-w-0"><p className="truncate text-xs font-semibold">{v.label||"Saved version"}</p><p className="truncate text-xs text-muted-foreground">{v.note||"No note"}</p></div><button type="button" onClick={()=>onRestore(v)} className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs"><RotateCcw size={12}/> Restore</button></li>)}</ul>:<p className="text-xs text-muted-foreground">Saved builds will appear here.</p>}
  </section>;
}
