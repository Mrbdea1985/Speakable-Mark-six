import { Download, Save, ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import useStudio from "@/hooks/useStudio";
import PromptBar from "./PromptBar";
import PlanPanel from "./PlanPanel";
import CodeEditor from "./CodeEditor";
import PreviewPane from "./PreviewPane";
import ChecksPanel from "./ChecksPanel";
import VersionHistory from "./VersionHistory";

export default function Studio({project}) {
  const studio=useStudio(project);
  const busy=Boolean(studio.busy);
  return <main className="mx-auto max-w-[1500px] px-4 pb-16 pt-6 sm:px-6">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div><Link to="/projects" className="mb-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft size={13}/> All projects</Link>
        <input aria-label="Project name" value={studio.name} onChange={e=>studio.setName(e.target.value)} className="block w-full max-w-xl border-0 bg-transparent p-0 font-display text-3xl font-semibold tracking-tight outline-none focus:ring-0"/>
        <p className="mt-1 text-sm text-muted-foreground">{studio.summary||"Build, edit, preview, and repair your app."}</p>
      </div>
      <div className="flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={studio.save} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium disabled:opacity-50"><Save size={15}/>{studio.busy==="saving"?"Saving…":"Save"}</button><button type="button" onClick={studio.exportProject} disabled={!studio.files.length} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"><Download size={15}/> Export</button></div>
    </div>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(420px,.95fr)]">
      <div className="space-y-5 min-w-0">
        <PromptBar onBuild={studio.build} busy={studio.busy} hasFiles={studio.files.length>0}/>
        {studio.message&&<p role="status" className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">{studio.message}</p>}
        <PlanPanel plan={studio.plan}/>
        <CodeEditor files={studio.files} activeFile={studio.activeFile} setActiveFile={studio.setActiveFile} updateFile={studio.updateFile} applyEdits={studio.applyEdits}/>
        <ChecksPanel checks={studio.checks} runtimeErrors={studio.runtimeErrors} onCheck={studio.check} onFix={studio.fix} busy={studio.busy}/>
      </div>
      <div className="space-y-5 min-w-0">
        <PreviewPane files={studio.files} previewKey={studio.previewKey} onRefresh={studio.applyEdits}/>
        <VersionHistory versions={studio.versions} loading={studio.versionsLoading} onRestore={studio.restore}/>
      </div>
    </div>
  </main>;
}
