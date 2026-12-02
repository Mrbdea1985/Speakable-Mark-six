import { ListChecks } from "lucide-react";
export default function PlanPanel({plan=[]}) {
  return <section className="rounded-2xl border border-border bg-card p-4"><div className="mb-3 flex items-center gap-2"><ListChecks size={16}/><h3 className="text-sm font-semibold">Build plan</h3></div>
    {plan.length?<ol className="space-y-2">{plan.map((step,i)=><li key={`${i}-${step}`} className="flex gap-3 text-sm text-muted-foreground"><span className="font-mono text-xs text-primary">{String(i+1).padStart(2,"0")}</span><span>{step}</span></li>)}</ol>:<p className="text-sm text-muted-foreground">Your build plan will appear here.</p>}
  </section>;
}
