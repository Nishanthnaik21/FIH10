import { PageHeader, Card, CardHeader } from '@/components/ui/Card';
import { Button, Badge } from '@/components/ui/Button';
import { mockModels } from '@/data/mock';
import { Download, ShieldCheck } from 'lucide-react';

export function ReportsPage() {
  const active = mockModels.find(m => m.status === 'active') || mockModels[0];
  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Methodology" subtitle="Evaluation reports, exports, and a clear statement of limitations and synthetic-linkage disclosure." />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-1">
          <CardHeader title="Evaluation report" subtitle="Generate a printable report for the selected model." />
          <div className="space-y-3 text-sm">
            <div className="p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]">
              <div className="text-xs text-[var(--muted)]">Selected model</div>
              <div className="font-semibold mt-1">{active.version}</div>
              <div className="text-xs text-[var(--muted)] mt-1">AUC {active.aucRoc.toFixed(4)} · PR-AUC {active.prAuc.toFixed(3)} · Recall@1%FPR {(active.recall1*100).toFixed(1)}%</div>
            </div>
            <Button variant="primary" className="w-full"><Download size={14}/> Export evaluation PDF</Button>
            <Button variant="secondary" className="w-full"><Download size={14}/> Export metrics JSON</Button>
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title="Available exports" />
          <div className="space-y-2 text-sm">
            {[['Scored accounts (CSV)','Current model scores and risk levels','CSV'],['IOC list (CSV/JSON)','All extracted indicators with source APKs','CSV/JSON'],['Linkage mappings (CSV)','Synthetic account-device-campaign mappings','CSV'],['Case summary (PDF)','Case list with status and outcomes','PDF'],['Audit log (CSV)','Immutable audit trail export','CSV']].map(([name,desc,fmt])=>(
              <div key={name} className="flex items-center justify-between gap-4 p-3 rounded-lg border border-[var(--border)]">
                <div><div className="font-medium">{name}</div><div className="text-xs text-[var(--muted)] mt-0.5">{desc}</div></div>
                <div className="flex items-center gap-2"><Badge tone="neutral">{fmt}</Badge><Button size="sm" variant="ghost"><Download size={14}/></Button></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Methodology & Limitations" subtitle="Transparent disclosure for evaluators, auditors, and operators." />
        <div className="prose-sm space-y-5 text-sm text-[var(--text)] max-w-4xl">
          <section>
            <h3 className="text-base font-semibold mb-2" style={{fontFamily:'Space Grotesk'}}>Mule detection</h3>
            <p className="text-[var(--muted)]">Engine A scores accounts using versioned behavioral features (volume/velocity, pass-through/layering, counterparty network, temporal patterns, account/customer attributes). The production score is produced by a rank-averaged ensemble (LightGBM + XGBoost + CatBoost) trained with account-level group splitting. SHAP explanations are computed against a stored background sample and the exact feature list is versioned with the model.</p>
          </section>
          <section>
            <h3 className="text-base font-semibold mb-2" style={{fontFamily:'Space Grotesk'}}>APK threat intelligence</h3>
            <p className="text-[var(--muted)]">Engine B performs static analysis (manifest, permissions, components, certificate, strings, extracted IOCs). Optional dynamic analysis is config-gated and shown only when enabled. Every APK risk point is traceable to a configured rule and weight; no risk points are hardcoded in the UI.</p>
          </section>
          <section className="p-4 rounded-lg bg-amber-50 border border-amber-200">
            <h3 className="text-base font-semibold mb-2 flex items-center gap-2 text-amber-900" style={{fontFamily:'Space Grotesk'}}><ShieldCheck size={18}/> Synthetic linkage disclosure</h3>
            <p className="text-amber-900/90">Linkage outputs (devices, campaigns, account-device-campaign mappings, and rings) are <strong>synthetic associations generated from configurable rules</strong> over scored accounts and analyzed APKs. They are intended for investigation prioritization and demo workflows. They must not be interpreted as confirmed real-world device ownership or criminal attribution.</p>
          </section>
          <section>
            <h3 className="text-base font-semibold mb-2" style={{fontFamily:'Space Grotesk'}}>Known limitations</h3>
            <ul className="list-disc pl-5 text-[var(--muted)] space-y-1">
              <li>Model performance depends on label quality and coverage; false positives/negatives are expected.</li>
              <li>Static APK analysis can miss obfuscated or dynamically loaded behavior; dynamic analysis is optional.</li>
              <li>Scores are decision support, not automated enforcement. Human review is required for adverse actions.</li>
              <li>PII is masked by default; reveal actions are role-gated and audited.</li>
              <li>Config changes affect future jobs only; historical runs retain their config snapshots.</li>
            </ul>
          </section>
        </div>
      </Card>
    </div>
  );
}
