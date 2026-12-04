import { useState } from 'react';
import { useNavigate, useParams, Link, useSearchParams } from 'react-router-dom';
import { PageHeader, Card, CardHeader } from '@/components/ui/Card';
import { Button, Badge, Select, Input } from '@/components/ui/Button';
import { mockModels, mockDatasets } from '@/data/mock';
import { formatDate, cn } from '@/lib/utils';
import { Play, GitCompareArrows } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { useAppStore } from '@/store/app';

export function ModelsPage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (id: string) => setSelected(s => s.includes(id) ? s.filter(x=>x!==id) : s.length < 2 ? [...s, id] : [s[1], id]);
  return (
    <div className="space-y-6">
      <PageHeader title="Model Registry" subtitle="Versioned models, metrics, and promotion controls." right={<><Button variant="secondary" disabled={selected.length!==2} onClick={()=>navigate(`/models/compare?a=${selected[0]}&b=${selected[1]}`)}><GitCompareArrows size={14}/> Compare</Button><Button variant="primary" onClick={()=>navigate('/models/train')}><Play size={14}/> Train New Model</Button></>} />
      <Card pad={false}>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]">
              <th className="py-3 px-4 font-medium">Compare</th><th className="py-3 px-4 font-medium">Version</th><th className="py-3 px-4 font-medium">Algorithm</th><th className="py-3 px-4 font-medium">Dataset</th>
              <th className="py-3 px-4 font-medium">AUC-ROC</th><th className="py-3 px-4 font-medium">PR-AUC</th><th className="py-3 px-4 font-medium">Recall@1%FPR</th><th className="py-3 px-4 font-medium">Status</th><th className="py-3 px-4 font-medium">Created</th>
            </tr></thead>
            <tbody>
              {mockModels.map(m => (
                <tr key={m.id} className={cn('border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)]', m.status==='active' && 'bg-emerald-50/40')}>
                  <td className="py-3 px-4"><input type="checkbox" checked={selected.includes(m.id)} onChange={()=>toggle(m.id)} /></td>
                  <td className="py-3 px-4"><button onClick={()=>navigate(`/models/${m.id}`)} className="font-mono text-xs font-medium text-[var(--teal)] hover:underline">{m.version}</button></td>
                  <td className="py-3 px-4 text-[var(--muted)] max-w-[220px] truncate">{m.algorithm}</td>
                  <td className="py-3 px-4 text-[var(--muted)]">{m.datasetName}</td>
                  <td className="py-3 px-4 tabular-nums font-medium">{m.aucRoc.toFixed(4)}</td>
                  <td className="py-3 px-4 tabular-nums">{m.prAuc.toFixed(3)}</td>
                  <td className="py-3 px-4 tabular-nums">{(m.recall1*100).toFixed(1)}%</td>
                  <td className="py-3 px-4"><Badge tone={m.status==='active'?'green':m.status==='candidate'?'amber':'neutral'}>{m.status}</Badge></td>
                  <td className="py-3 px-4 text-xs text-[var(--muted)]">{formatDate(m.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

const rocData = [{fpr:0,tpr:0},{fpr:0.005,tpr:0.62},{fpr:0.01,tpr:0.78},{fpr:0.02,tpr:0.86},{fpr:0.05,tpr:0.93},{fpr:0.1,tpr:0.96},{fpr:0.2,tpr:0.98},{fpr:0.5,tpr:0.995},{fpr:1,tpr:1}];
const prData = [{recall:0,precision:1},{recall:0.2,precision:0.98},{recall:0.4,precision:0.95},{recall:0.6,precision:0.9},{recall:0.7,precision:0.86},{recall:0.8,precision:0.78},{recall:0.9,precision:0.52},{recall:1,precision:0.12}];
const calibData = [{pred:0.05,actual:0.04},{pred:0.15,actual:0.13},{pred:0.25,actual:0.24},{pred:0.35,actual:0.37},{pred:0.45,actual:0.46},{pred:0.55,actual:0.57},{pred:0.65,actual:0.63},{pred:0.75,actual:0.76},{pred:0.85,actual:0.84},{pred:0.95,actual:0.93}];
const featImp = [['in_out_ratio_7d',0.182],['pass_through_score_7d',0.154],['unique_creditors_30d',0.131],['fan_in_30d',0.098],['night_txn_share_30d',0.087],['burst_velocity_24h',0.076],['dormancy_days',0.061],['fan_out_7d',0.052],['avg_hold_time_hours',0.044],['account_age_days',0.039]] as const;

export function ModelDetailPage() {
  const { versionId } = useParams();
  const addAudit = useAppStore(s => s.addAudit);
  const m = mockModels.find(x => x.id === versionId) || mockModels[0];
  const [tab, setTab] = useState('metrics');
  const [status, setStatus] = useState(m.status);
  const [confirm, setConfirm] = useState(false);
  const promote = () => { setStatus('active'); setConfirm(false); addAudit({ action: 'MODEL_PROMOTED', entity: 'model_version', entityId: m.version, before: 'candidate', after: 'active' }); };

  return (
    <div className="space-y-6">
      <PageHeader title={m.version} subtitle={`${m.algorithm} · ${m.datasetName}`}
        breadcrumb={<><Link to="/models" className="hover:underline">Models</Link><span>/</span><span>{m.version}</span></>}
        right={<>{status !== 'active' && <Button variant="primary" onClick={()=>setConfirm(true)}>Promote to Active</Button>}{status !== 'archived' && status !== 'active' && <Button variant="secondary" onClick={()=>setStatus('archived')}>Archive</Button>}</>} />
      {confirm && (
        <div className="p-4 rounded-lg border border-amber-200 bg-amber-50 flex items-center justify-between gap-4">
          <div><div className="font-medium text-amber-900">Promote {m.version} to active?</div><div className="text-sm text-amber-800 mt-0.5">This will replace the current active model for scoring. The action is audited.</div></div>
          <div className="flex gap-2"><Button variant="ghost" onClick={()=>setConfirm(false)}>Cancel</Button><Button variant="primary" onClick={promote}>Confirm promotion</Button></div>
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
        {[['Status', status],['AUC-ROC', m.aucRoc.toFixed(4)],['PR-AUC', m.prAuc.toFixed(3)],['Recall@1%FPR', (m.recall1*100).toFixed(1)+'%'],['Recall@0.5%FPR',(m.recall05*100).toFixed(1)+'%'],['Features', String(m.featureCount)]].map(([k,v])=>(
          <Card key={k} className="p-4"><div className="text-xs text-[var(--muted)] uppercase tracking-wide">{k}</div><div className="text-xl font-semibold mt-1 capitalize" style={{fontFamily:'Space Grotesk'}}>{v}</div></Card>
        ))}
      </div>
      <div className="text-xs text-[var(--muted)] flex gap-4 flex-wrap">Dataset: <span className="font-mono text-[var(--text)]">{m.datasetName}</span> Feature version: <span className="font-mono text-[var(--text)]">{m.featureVersion}</span> Config: <span className="font-mono text-[var(--text)]">{m.configVersion}</span> Seed: <span className="font-mono text-[var(--text)]">{m.seed}</span> Created by: <span className="text-[var(--text)]">{m.createdBy}</span></div>
      <div className="flex gap-1 border-b border-[var(--border)]">
        {['metrics','feature importance','features','hyperparameters','explainability','artifacts'].map(t => (
          <button key={t} onClick={()=>setTab(t)} className={cn('px-3 py-2.5 text-sm font-medium border-b-2 -mb-px capitalize', tab===t?'border-[var(--teal)] text-[var(--teal)]':'border-transparent text-[var(--muted)] hover:text-[var(--text)]')}>{t}</button>
        ))}
      </div>
      {tab === 'metrics' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Card><CardHeader title="ROC curve" subtitle={`AUC-ROC ${m.aucRoc.toFixed(4)}`} /><div className="h-72"><ResponsiveContainer width="100%" height="100%"><LineChart data={rocData}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="fpr" type="number" domain={[0,1]} tick={{fontSize:11}} label={{value:'FPR',position:'insideBottom',offset:-2,fontSize:11}} /><YAxis domain={[0,1]} tick={{fontSize:11}} label={{value:'TPR',angle:-90,position:'insideLeft',fontSize:11}} /><Tooltip /><Line type="monotone" dataKey="tpr" stroke="#0E7C86" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div></Card>
          <Card><CardHeader title="Precision-Recall curve" subtitle={`PR-AUC ${m.prAuc.toFixed(3)}`} /><div className="h-72"><ResponsiveContainer width="100%" height="100%"><LineChart data={prData}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="recall" type="number" domain={[0,1]} tick={{fontSize:11}} label={{value:'Recall',position:'insideBottom',offset:-2,fontSize:11}} /><YAxis domain={[0,1]} tick={{fontSize:11}} label={{value:'Precision',angle:-90,position:'insideLeft',fontSize:11}} /><Tooltip /><Line type="monotone" dataKey="precision" stroke="#F5A524" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div></Card>
          <Card><CardHeader title="Calibration curve" subtitle="Predicted vs observed probability" /><div className="h-72"><ResponsiveContainer width="100%" height="100%"><LineChart data={calibData}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="pred" tick={{fontSize:11}} label={{value:'Predicted',position:'insideBottom',offset:-2,fontSize:11}} /><YAxis tick={{fontSize:11}} label={{value:'Observed',angle:-90,position:'insideLeft',fontSize:11}} /><Tooltip /><Line type="monotone" dataKey="actual" stroke="#0E7C86" strokeWidth={2} /><Line type="monotone" dataKey="pred" stroke="#94A3B8" strokeDasharray="4 4" dot={false} /></LineChart></ResponsiveContainer></div></Card>
          <Card><CardHeader title="Confusion matrix" subtitle="At operating threshold (0.742)" />
            <div className="grid grid-cols-2 gap-3 max-w-sm">
              {[['True Negative','281,420','bg-emerald-50 text-emerald-800 border-emerald-200'],['False Positive','1,887','bg-amber-50 text-amber-800 border-amber-200'],['False Negative','156','bg-red-50 text-red-800 border-red-200'],['True Positive','553','bg-teal-50 text-teal-800 border-teal-200']].map(([l,v,c])=>(
                <div key={l} className={cn('rounded-lg border p-4',c)}><div className="text-xs font-medium opacity-80">{l}</div><div className="text-2xl font-semibold mt-1 tabular-nums" style={{fontFamily:'Space Grotesk'}}>{v}</div></div>
              ))}
            </div>
            <div className="mt-4 text-sm text-[var(--muted)] space-y-1"><div>Precision @ 1% FPR: <span className="text-[var(--text)] font-medium">{(m.precision1*100).toFixed(1)}%</span></div><div>Precision @ 0.5% FPR: <span className="text-[var(--text)] font-medium">{(m.precision05*100).toFixed(1)}%</span></div></div>
          </Card>
        </div>
      )}
      {tab === 'feature importance' && (
        <Card><CardHeader title="Global feature importance" subtitle="Top features by gain (ensemble aggregate)" />
          <div className="h-96"><ResponsiveContainer width="100%" height="100%"><BarChart data={featImp.map(([name,v])=>({name,importance:v}))} layout="vertical" margin={{left:20,right:20}}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} /><XAxis type="number" tick={{fontSize:11}} /><YAxis type="category" dataKey="name" width={180} tick={{fontSize:11, fontFamily:'JetBrains Mono'}} /><Tooltip /><Bar dataKey="importance" fill="#0E7C86" radius={[0,4,4,0]} /></BarChart></ResponsiveContainer></div>
        </Card>
      )}
      {tab === 'features' && (
        <Card><CardHeader title="Feature list" subtitle={`${m.featureCount} features in training order (showing top 10)`} />
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">{featImp.map(([n],i)=><li key={n} className="font-mono text-xs px-3 py-2 rounded bg-[var(--surface-2)] border border-[var(--border)]">{i+1}. {n}</li>)}</ol>
        </Card>
      )}
      {tab === 'hyperparameters' && (
        <Card><CardHeader title="Best hyperparameters" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            {[['LightGBM','num_leaves=63, learning_rate=0.042, n_estimators=820, min_child_samples=45, subsample=0.85'],['XGBoost','max_depth=7, learning_rate=0.035, n_estimators=760, subsample=0.8, colsample_bytree=0.8'],['CatBoost','depth=7, learning_rate=0.04, iterations=900, l2_leaf_reg=6']].map(([name,params])=>(
              <div key={name} className="p-4 rounded-lg border border-[var(--border)] bg-[var(--surface-2)]"><div className="font-semibold mb-1">{name}</div><div className="text-xs text-[var(--muted)] font-mono leading-relaxed">{params}</div></div>
            ))}
          </div>
        </Card>
      )}
      {tab === 'explainability' && (
        <Card><CardHeader title="SHAP configuration" />
          <div className="text-sm space-y-2 text-[var(--muted)]"><p>Background dataset: stratified 2,000-row sample from training split (seed 42).</p><p>Explainer: TreeExplainer per model; ensemble explanations use mean absolute SHAP contribution.</p><p>Top-K reasons surfaced: 5 (configurable in model config).</p></div>
        </Card>
      )}
      {tab === 'artifacts' && (
        <Card><CardHeader title="Artifacts" />
          <div className="space-y-2 text-sm">{['model_lgbm.pkl','model_xgb.pkl','model_catboost.pkl','ensemble_meta.json','feature_list.json','shap_background.parquet','metrics.json'].map(f=>(
            <div key={f} className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)]"><span className="font-mono text-xs">{f}</span><Button size="sm" variant="ghost">Download</Button></div>
          ))}</div>
        </Card>
      )}
    </div>
  );
}

export function TrainModelPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const start = () => {
    setRunning(true); setLog(['[init] Loading feature run fv-1.3 (142,016 rows, 128 features)...']);
    let p = 0;
    const t = setInterval(() => { p += 10; setProgress(p); setLog(l => [...l, `[${p}%] ${p<40?'Encoding & splitting...':p<70?'Training LGBM/XGB/CatBoost...':p<90?'Computing SHAP & calibration...':'Finalizing artifacts...'}`]); if (p>=100){ clearInterval(t); setRunning(false); } }, 400);
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Train New Model" subtitle="Configure and launch a training job in the Python service." breadcrumb={<><Link to="/models" className="hover:underline">Models</Link><span>/</span><span>Train</span></>} />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-2">
          <div className="flex gap-2 mb-6">{['Dataset & features','Split & config','Review & launch'].map((s,i)=>(<div key={s} className={cn('flex items-center gap-2 text-sm', step===i+1?'text-[var(--teal)] font-medium':'text-[var(--muted)]')}><span className={cn('w-6 h-6 rounded-full flex items-center justify-center text-xs border', step===i+1?'border-[var(--teal)] bg-[color:color-mix(in_srgb,var(--teal)_10%,transparent)]':'border-[var(--border)]')}>{i+1}</span>{s}</div>))}</div>
          {step===1 && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block text-sm"><span className="font-medium">Dataset</span><Select className="mt-1 w-full">{mockDatasets.map(d=><option key={d.id}>{d.name}</option>)}</Select></label>
            <label className="block text-sm"><span className="font-medium">Feature run</span><Select className="mt-1 w-full"><option>fr-13 · fv-1.3 (D5 Lite Sample)</option></Select></label>
            <label className="block text-sm"><span className="font-medium">Model config</span><Select className="mt-1 w-full"><option>model-v4 (active)</option><option>model-v3</option></Select></label>
            <label className="block text-sm"><span className="font-medium">Algorithms</span><Select className="mt-1 w-full"><option>Rank-avg Ensemble (LGBM+XGB+CatBoost)</option><option>LightGBM</option><option>XGBoost</option><option>CatBoost</option></Select></label>
          </div>}
          {step===2 && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block text-sm"><span className="font-medium">Split strategy</span><Select className="mt-1 w-full"><option>Account-level group split</option><option>Time-based split</option><option>StratifiedGroupKFold</option></Select></label>
            <label className="block text-sm"><span className="font-medium">Test size</span><Input className="mt-1" defaultValue="0.2" /></label>
            <label className="block text-sm"><span className="font-medium">Optuna trials</span><Input className="mt-1" defaultValue="50" /></label>
            <label className="block text-sm"><span className="font-medium">Random seed</span><Input className="mt-1" defaultValue="42" /></label>
            <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" defaultChecked /> Enable Optuna hyperparameter tuning</label>
          </div>}
          {step===3 && <div className="space-y-3 text-sm">
            <div className="p-4 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] space-y-2">
              {[['Dataset','D5 Lite Sample'],['Feature run','fr-13 (fv-1.3, 128 features)'],['Split','Account-level group split, test=0.2'],['Algorithms','Rank-avg Ensemble (LGBM+XGB+CatBoost)'],['Optuna','Enabled, 50 trials'],['Seed','42'],['Model config','model-v4 (active)']].map(([k,v])=>(<div key={k} className="flex justify-between gap-4"><span className="text-[var(--muted)]">{k}</span><span className="font-medium">{v}</span></div>))}
            </div>
            <p className="text-[var(--muted)]">Training runs in the Python service. This UI records the job, config snapshot, and resulting model version.</p>
          </div>}
          <div className="mt-6 flex justify-between">
            <Button variant="ghost" onClick={()=> step===1 ? navigate('/models') : setStep(s=>s-1)}>{step===1?'Cancel':'Back'}</Button>
            {step < 3 ? <Button variant="primary" onClick={()=>setStep(s=>s+1)}>Continue</Button> : <Button variant="primary" onClick={start} disabled={running || progress===100}><Play size={14}/>{running?'Training…':progress===100?'Completed':'Start Training'}</Button>}
          </div>
        </Card>
        <Card>
          <CardHeader title="Job progress" subtitle={running ? 'Running' : progress===100 ? 'Completed' : 'Idle'} />
          <div className="mb-3"><div className="flex justify-between text-xs text-[var(--muted)] mb-1"><span>Progress</span><span>{progress}%</span></div><div className="h-2 rounded-full bg-[var(--surface-2)] overflow-hidden"><div className="h-full bg-[var(--teal)] rounded-full transition-all" style={{width:`${progress}%`}} /></div></div>
          <div className="bg-[#0F172A] text-slate-200 rounded-lg p-3 font-mono text-[11px] h-64 overflow-auto space-y-1">
            {log.length===0 ? <span className="text-slate-500">Training logs will appear here…</span> : log.map((l,i)=><div key={i}>{l}</div>)}
            {progress===100 && <div className="text-emerald-400">[done] Model mule-v2.5.0-rc2 registered as candidate.</div>}
          </div>
          {progress===100 && <Button className="mt-3 w-full" variant="secondary" onClick={()=>navigate('/models/m-250')}>Open candidate model</Button>}
        </Card>
      </div>
    </div>
  );
}

export function ModelComparePage() {
  const [sp] = useSearchParams();
  const a = mockModels.find(m=>m.id===sp.get('a')) || mockModels[0];
  const b = mockModels.find(m=>m.id===sp.get('b')) || mockModels[3];
  const rows = [['AUC-ROC',a.aucRoc,b.aucRoc,4],['PR-AUC',a.prAuc,b.prAuc,3],['Recall@1%FPR',a.recall1,b.recall1,3],['Recall@0.5%FPR',a.recall05,b.recall05,3],['Precision@1%FPR',a.precision1,b.precision1,3],['Precision@0.5%FPR',a.precision05,b.precision05,3],['Feature count',a.featureCount,b.featureCount,0]] as const;
  return (
    <div className="space-y-6">
      <PageHeader title="Compare Models" subtitle={`${a.version} vs ${b.version}`} breadcrumb={<><Link to="/models" className="hover:underline">Models</Link><span>/</span><span>Compare</span></>} />
      <Card>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-3 pr-4">Metric</th><th className="py-3 pr-4">{a.version}</th><th className="py-3 pr-4">{b.version}</th><th className="py-3">Delta</th></tr></thead>
            <tbody>{rows.map(([name,av,bv,d])=>{ const delta = (Number(bv)-Number(av)); return (
              <tr key={name} className="border-b border-[var(--border)] last:border-0"><td className="py-3 pr-4 font-medium">{name}</td><td className="py-3 pr-4 tabular-nums font-mono text-xs">{Number(av).toFixed(d)}</td><td className="py-3 pr-4 tabular-nums font-mono text-xs">{Number(bv).toFixed(d)}</td><td className={cn('py-3 tabular-nums font-mono text-xs', delta>0?'text-emerald-700':delta<0?'text-red-600':'text-[var(--muted)]')}>{delta>0?'+':''}{delta.toFixed(d)}</td></tr>
            );})}</tbody>
          </table>
        </div>
      </Card>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card><CardHeader title="ROC (overlay)" /><div className="h-72"><ResponsiveContainer width="100%" height="100%"><LineChart><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="fpr" type="number" domain={[0,1]} tick={{fontSize:11}} allowDuplicatedCategory={false} /><YAxis domain={[0,1]} tick={{fontSize:11}} /><Tooltip /><Legend /><Line data={rocData} type="monotone" dataKey="tpr" name={a.version} stroke="#94A3B8" strokeWidth={2} dot={false} /><Line data={rocData.map(p=>({ ...p, tpr: Math.min(1, p.tpr*1.01)}))} type="monotone" dataKey="tpr" name={b.version} stroke="#0E7C86" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div></Card>
        <Card><CardHeader title="PR (overlay)" /><div className="h-72"><ResponsiveContainer width="100%" height="100%"><LineChart><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="recall" type="number" domain={[0,1]} tick={{fontSize:11}} allowDuplicatedCategory={false} /><YAxis domain={[0,1]} tick={{fontSize:11}} /><Tooltip /><Legend /><Line data={prData} type="monotone" dataKey="precision" name={a.version} stroke="#94A3B8" strokeWidth={2} dot={false} /><Line data={prData.map(p=>({ ...p, precision: Math.min(1, p.precision*1.015)}))} type="monotone" dataKey="precision" name={b.version} stroke="#F5A524" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div></Card>
      </div>
    </div>
  );
}
