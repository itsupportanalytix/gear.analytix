import { can } from '@authorization/rbac.js';

export default function TypesPage({context,ui}) {
  const {db,actor}=context;
  const {open}=ui;
  return <>
<div className="panel"><div className="panel-header"><h3>Dynamic Asset Categories</h3>{can(actor.role,'types.write')&&<button className="btn btn-primary" onClick={()=>open('addType')}>+ Add Category</button>}</div><div className="cards-grid">{db.assetTypes.map(t=><div className="asset-card" key={t.id}><strong>{t.name}</strong><span className="badge badge-onboarding mono">{t.prefix}</span><div className="form-help">{t.description}</div><div>{db.assets.filter(a=>a.typeId===t.id).length} units</div></div>)}</div></div>
  </>;
}
