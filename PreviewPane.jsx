import { Eye, RefreshCw } from "lucide-react";
import { buildPreviewDocument } from "@/lib/preview";
export default function PreviewPane({files,previewKey,onRefresh}) {
  return <section className="overflow-hidden rounded-2xl border border-border bg-card">
    <div className="flex items-center justify-between border-b border-border px-4 py-3"><div className="flex items-center gap-2"><Eye size={16}/><h3 className="text-sm font-semibold">Live preview</h3></div><button type="button" onClick={onRefresh} className="rounded-lg p-2 text-muted-foreground hover:bg-muted" aria-label="Refresh preview"><RefreshCw size={15}/></button></div>
    <iframe key={previewKey} title="SpeakBuild app preview" sandbox="allow-scripts" srcDoc={buildPreviewDocument(files)} className="h-[440px] w-full bg-white"/>
  </section>;
}
