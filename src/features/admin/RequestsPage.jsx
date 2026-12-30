import { Badge,Table } from '@shared/ui.jsx';

export default function RequestsPage({context,ui}) {
  const {db}=context;
  const {open,run,s,notify}=ui;
  return <>
<div className="panel"><h3>Lifecycle Requests</h3><Table headers={['Req','Type','Item','Requester / Target','Urgency','Reason','Status','Action']} rows={db.requests.map(r=><tr key={r.id}><td className="mono">{r.id}</td><td><span className="badge badge-assigned">{r.type.toUpperCase()}</span></td><td>{r.type==='new'?db.assetTypes.find(t=>t.id===r.assetTypeId)?.name:db.assets.find(a=>a.id===r.assetId)?.model||'Asset'}</td><td><strong>{db.users.find(u=>u.id===r.targetUserId)?.name}</strong><div className="form-help">By {db.users.find(u=>u.id===r.requestedBy)?.name}</div></td><td>{r.urgency}</td><td>{r.reason}</td><td><Badge status={r.status}/></td><td>{r.status==='Pending'?<><button className="btn btn-success btn-sm" onClick={()=>open('fulfill',{id:r.id})}>Fulfill</button><button className="btn btn-danger btn-sm" onClick={()=>{const n=prompt('Rejection notes (required):');if(n?.trim())run(()=>s.reject(r.id,n),'Request rejected.');else notify('Rejection notes required.','error')}}>Reject</button></>:<span className="mono">{r.allocatedAssetTag||r.adminNotes||'—'}</span>}</td></tr>)}/></div>
  </>;
}
