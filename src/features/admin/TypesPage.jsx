import { useState } from 'react';
import { can } from '@authorization/rbac.js';

export default function TypesPage({context,ui}) {
  const {db,actor}=context;
  const {open}=ui;
  const [sortBy,setSortBy]=useState('name-asc');
  const countFor=t=>db.assets.filter(a=>a.typeId===t.id).length;
  const sortedTypes=[...db.assetTypes].sort((a,b)=>{
    if(sortBy==='name-desc')return b.name.localeCompare(a.name);
    if(sortBy==='count-desc')return countFor(b)-countFor(a)||a.name.localeCompare(b.name);
    if(sortBy==='count-asc')return countFor(a)-countFor(b)||a.name.localeCompare(b.name);
    return a.name.localeCompare(b.name);
  });
  return <>
<div className="panel"><div className="panel-header"><h3>Dynamic Asset Categories</h3>{can(actor.role,'types.write')&&<button className="btn btn-primary" onClick={()=>open('addType')}>+ Add Category</button>}</div><div className="filter-bar"><label className="form-group" style={{minWidth:220,maxWidth:280,marginBottom:0}}><span className="form-label">Sort By</span><select className="select-filter" value={sortBy} onChange={e=>setSortBy(e.target.value)}><option value="name-asc">Alphabetical A–Z</option><option value="name-desc">Alphabetical Z–A</option><option value="count-desc">Most Items</option><option value="count-asc">Fewest Items</option></select></label></div><div className="cards-grid">{sortedTypes.map(t=><div className="asset-card" key={t.id}><strong>{t.name}</strong><span className="badge badge-onboarding mono">{t.prefix}</span><div className="form-help">{t.description}</div><div>{countFor(t)} units</div>{can(actor.role,'types.write')&&<button className="btn btn-secondary btn-sm" onClick={()=>open('editType',{id:t.id})}>Edit</button>}</div>)}</div></div>
  </>;
}
