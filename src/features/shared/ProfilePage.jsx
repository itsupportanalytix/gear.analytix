import { useState } from 'react';
import { useGearAnalaytix } from '@state/GearAnalaytixContext.jsx';
import { Field } from '@shared/ui.jsx';

export default function ProfilePage({notify}) {
  const s=useGearAnalaytix(),{actor}=s;
  const [name,setName]=useState(actor.name),[password,setPassword]=useState(''),[confirm,setConfirm]=useState('');
  const [role,setRole]=useState(actor.role),[department,setDepartment]=useState(actor.department),[note,setNote]=useState('');
  const saveName=e=>{e.preventDefault();const r=s.updateOwnProfile({name});if(!r.ok)notify(r.error,'error');else notify('Name updated.')};
  const savePassword=e=>{e.preventDefault();if(password.length<6)return notify('Password must be at least 6 characters.','error');if(password!==confirm)return notify('Passwords do not match.','error');s.updatePassword(password).then(r=>{if(!r.ok)notify(r.error,'error');else{notify('Password updated.');setPassword('');setConfirm('')}})};
  const submitChange=e=>{e.preventDefault();const r=s.submitProfileChange({role,department,note});if(!r.ok)notify(r.error,'error');else{notify('Role/department change request submitted.');setNote('')}};
  return <div style={{maxWidth:820,margin:'0 auto'}}>
    <div className="panel"><h3>My Profile</h3><div className="panel" style={{padding:'1rem'}}><strong>{actor.name}</strong><div className="form-help">{actor.username} · {actor.email}</div><div className="form-help">Role: {actor.role} · Department: {actor.department}</div></div>
      <form onSubmit={saveName}><Field label="Display Name" required><input className="form-control" value={name} onChange={e=>setName(e.target.value)} required/></Field><button className="btn btn-primary">Save Name</button></form>
    </div>
    <div className="panel"><h3>Change Password</h3><form onSubmit={savePassword}><div className="form-row"><Field label="New Password" required><input type="password" className="form-control" value={password} onChange={e=>setPassword(e.target.value)} required/></Field><Field label="Confirm Password" required><input type="password" className="form-control" value={confirm} onChange={e=>setConfirm(e.target.value)} required/></Field></div><button className="btn btn-primary">Update Password</button></form></div>
    <div className="panel"><h3>Request Role / Department Change</h3><p className="form-help">Submit changes for HR review. Your current role and department will remain active until approved.</p><form onSubmit={submitChange}><div className="form-row"><Field label="Requested Role"><select className="form-control" value={role} onChange={e=>setRole(e.target.value)}><option value="employee">Employee</option><option value="hr">HR</option><option value="admin">Admin</option></select></Field><Field label="Requested Department"><input className="form-control" value={department} onChange={e=>setDepartment(e.target.value)} required/></Field></div><Field label="Request Note"><textarea className="form-control" value={note} onChange={e=>setNote(e.target.value)} placeholder="Explain why this change is needed."/></Field><button className="btn btn-primary">Submit Change Request</button></form></div>
  </div>;
}
