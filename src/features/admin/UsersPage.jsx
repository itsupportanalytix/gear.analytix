import { Badge,Table } from '@shared/ui.jsx';

export default function UsersPage({context,ui}) {
  const {db}=context;
  const {open,exportUsers}=ui;
  const pending=db.users.filter(u=>u.status==='pending');
  return <>
<div className="panel"><div className="panel-header"><h3>Pending Account Requests</h3><span className="tab-badge">{pending.length}</span></div><Table headers={['Name','Username','Email','Department','Role','Action']} rows={pending.map(u=><tr key={u.id}><td><strong>{u.name}</strong></td><td className="mono">{u.username}</td><td>{u.email}</td><td>{u.department}</td><td><span className="badge badge-assigned">{u.role}</span></td><td><button className="btn btn-primary btn-sm" onClick={()=>open('approveUser',{id:u.id})}>Approve</button></td></tr>)}/>{!pending.length&&<div className="form-help">No pending account requests.</div>}</div>
<div className="panel"><div className="panel-header"><h3>Corporate User Directory</h3><div className="panel-actions"><button className="btn btn-primary" onClick={()=>open('addUser')}>+ Add Employee</button><button className="btn btn-secondary" onClick={()=>exportUsers(false)}>CSV</button><button className="btn btn-secondary" onClick={()=>exportUsers(true)}>JSON</button><button className="btn btn-secondary" onClick={()=>open('import')}>Import</button></div></div><Table headers={['Name','Username','Email','Department','Role','Status','Assets','Actions']} rows={db.users.map(u=><tr key={u.id}><td><strong>{u.name}</strong></td><td className="mono">{u.username}</td><td>{u.email}</td><td>{u.department}</td><td><span className="badge badge-assigned">{u.role}</span></td><td><Badge status={u.status}/></td><td><button className="btn btn-secondary btn-sm" onClick={()=>open('custody',{id:u.id})}>{db.assets.filter(a=>a.assignedTo===u.id).length} items</button></td><td><button className="btn btn-secondary btn-sm" onClick={()=>open('editUser',{id:u.id})}>Edit</button></td></tr>)}/></div>
  </>;
}
