export default function DashboardPage({context,ui}) {
  const {db}=context;
  const {setTab}=ui;
  return <>
<><div className="panel" style={{padding:'2rem',marginBottom:'2rem'}}><h1>Enterprise IT Fleet Operations</h1><p style={{color:'var(--text-dim)'}}>Hardware custody, lifecycle requests, onboarding and stock allocation.</p><button className="btn btn-primary" onClick={()=>setTab('requests')}>View Requests</button></div><div className="kpi-grid">{[['Total Hardware',db.assets.length],['In Stock',db.assets.filter(a=>a.status==='Available').length],['Assigned Custody',db.assets.filter(a=>a.status==='Assigned').length],['Pending Requests',db.requests.filter(r=>r.status==='Pending').length],['Under Repair',db.assets.filter(a=>a.status==='Under Repair').length]].map(x=><div className="kpi-card" key={x[0]}><div className="kpi-label">{x[0]}</div><div className="kpi-value">{x[1]}</div></div>)}</div><div className="panel"><h3>Stock Distribution</h3><div className="cards-grid">{db.assetTypes.map(t=>{const items=db.assets.filter(a=>a.typeId===t.id);return <div className="asset-card" key={t.id}><strong>{t.name}</strong><div>{items.length} total · {items.filter(a=>a.status==='Available').length} available · {items.filter(a=>a.status==='Assigned').length} assigned</div></div>})}</div></div></>
  </>;
}
