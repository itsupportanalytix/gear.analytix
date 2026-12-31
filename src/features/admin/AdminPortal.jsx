import { useEffect,useMemo,useState } from 'react';
import { useGearAnalaytix } from '@state/GearAnalaytixContext.jsx';
import { download,toCsv,parseImport } from '@shared/utils.js';
import DashboardPage from './DashboardPage.jsx';
import InventoryPage from './InventoryPage.jsx';
import TypesPage from './TypesPage.jsx';
import RequestsPage from './RequestsPage.jsx';
import UsersPage from './UsersPage.jsx';
import AuditPage from './AuditPage.jsx';
import AdminModals from './AdminModals.jsx';
import ProfilePage from '@features/shared/ProfilePage.jsx';
import NotesPage from './NotesPage.jsx';

export default function AdminPortal({notify}) {
  const s=useGearAnalaytix(),{db,actor,logout}=s;
  const [tab,setTab]=useState('dashboard'),[modal,setModal]=useState(null),[data,setData]=useState({}),[returnToAsset,setReturnToAsset]=useState(false);
  const [query,setQuery]=useState(''),[typeFilter,setTypeFilter]=useState('all'),[statusFilter,setStatusFilter]=useState('all'),[selected,setSelected]=useState([]);
  const [importEntity,setImportEntity]=useState('users'),[importText,setImportText]=useState(''),[importRows,setImportRows]=useState([]),[importMode,setImportMode]=useState('merge');
  const [notes,setNotes]=useState(()=>{try{return JSON.parse(localStorage.getItem('gear-analaytix-notes')||'[]')}catch{return []}});
  useEffect(()=>{localStorage.setItem('gear-analaytix-notes',JSON.stringify(notes));},[notes]);
  const close=()=>{if(modal==='addType'&&returnToAsset){setReturnToAsset(false);setData({});setModal('addAsset');}else{setModal(null);setData({});setReturnToAsset(false)}},open=(m,d={},fromAsset=false)=>{setData(d);setReturnToAsset(m==='addType'&&fromAsset);setModal(m)};
  const run=(fn,msg)=>{const r=fn();if(!r.ok)notify(r.error,'error');else{notify(msg);close()}};
  const assets=useMemo(()=>db.assets.filter(a=>{
    const t=db.assetTypes.find(x=>x.id===a.typeId),u=db.users.find(x=>x.id===a.assignedTo),q=query.toLowerCase();
    return(typeFilter==='all'||a.typeId===typeFilter)&&(statusFilter==='all'||a.status===statusFilter)&&(!q||[a.tag,a.model,a.serial,a.location,t?.name,u?.name].some(v=>String(v||'').toLowerCase().includes(q)));
  }),[db,query,typeFilter,statusFilter]);
  const exportAssets=json=>json?download('gear-analaytix-assets.json',JSON.stringify(db.assets,null,2),'application/json'):download('gear-analaytix-assets.csv',toCsv(['Tag','Type','Model','Serial','Specs','Status','AssignedTo','Location'],db.assets.map(a=>[a.tag,a.typeId,a.model,a.serial,a.specs,a.status,a.assignedTo||'',a.location||'' ])),'text/csv');
  const exportUsers=json=>json?download('gear-analaytix-users.json',JSON.stringify(db.users,null,2),'application/json'):download('gear-analaytix-users.csv',toCsv(['Name','Username','Email','Department','Role','Status'],db.users.map(u=>[u.name,u.username,u.email,u.department,u.role,u.status])),'text/csv');
  const executeImport=()=>{if(!importRows.length)return notify('No records parsed.','error');const r=s.importData(importEntity,importRows,importMode);if(!r.ok)notify(r.error,'error');else{notify('Import complete.');close();setImportRows([]);setImportText('')}};
  const fulfillReq=db.requests.find(r=>r.id===data.id),fulfillOld=db.assets.find(a=>a.id===fulfillReq?.assetId),fulfillPool=fulfillReq&&(fulfillReq.type==='repair'||fulfillReq.type==='return')?[fulfillOld].filter(Boolean):db.assets.filter(a=>a.status==='Available'&&(!fulfillReq?.assetTypeId||a.typeId===fulfillReq.assetTypeId));
  const header=<header className="navbar"><div className="nav-brand"><div className="brand-icon">GA</div><span>Gear.Analaytix</span><span className="brand-badge">Enterprise IT</span></div><div className="search-box" style={{maxWidth:340}}><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search inventory..." /></div><div className="nav-user-meta"><button type="button" className="user-pill" onClick={()=>setTab('profile')} title="Open my profile"><div className="user-avatar">{actor.name.slice(0,2).toUpperCase()}</div><div><div className="user-name">{actor.name}</div><div className="user-role-tag">IT Administrator</div></div></button><button className="btn btn-secondary btn-sm" onClick={logout}>Sign Out</button></div></header>;
  const ui={assets,query,setQuery,typeFilter,setTypeFilter,statusFilter,setStatusFilter,selected,setSelected,open,exportAssets,exportUsers,run,s,notify,setTab,modal,data,close,fulfillReq,fulfillPool,importRows,setImportRows,importText,setImportText,importEntity,setImportEntity,importMode,setImportMode,parseImport,executeImport,notes,setNotes};
  return <>
    {header}
    <main className="main-content">
      <div className="view-tabs">{[['dashboard','Dashboard'],['inventory','Asset Inventory'],['types','Asset Types'],['requests','Lifecycle Requests'],['users','User Directory'],['notes','Notes'],['audit','Audit Trail']].map(x=><button key={x[0]} className={`view-tab-btn ${tab===x[0]?'active':''}`} onClick={()=>setTab(x[0])}>{x[1]}{x[0]==='requests'&&<span className="tab-badge">{db.requests.filter(r=>r.status==='Pending').length}</span>}</button>)}</div>
      {tab==='dashboard'&&<DashboardPage context={s} ui={ui}/>}
      {tab==='inventory'&&<InventoryPage context={s} ui={ui}/>}
      {tab==='types'&&<TypesPage context={s} ui={ui}/>}
      {tab==='requests'&&<RequestsPage context={s} ui={ui}/>}
      {tab==='users'&&<UsersPage context={s} ui={ui}/>}
      {tab==='audit'&&<AuditPage context={s} ui={ui}/>}
      {tab==='notes'&&<NotesPage context={s} ui={ui}/>}
      {tab==='profile'&&<ProfilePage notify={notify}/>}
    </main>
    <AdminModals context={s} ui={ui}/>
  </>;
}
