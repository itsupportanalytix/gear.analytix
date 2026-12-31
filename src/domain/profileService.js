import { assertCan } from '@authorization/rbac.js';
import { audit,clone,unique } from './shared.js';

export function editUser(db,actor,id,input){
  assertCan(actor,'users.write');
  const next=clone(db),u=next.users.find(x=>x.id===id);
  if(!u)throw new Error('Employee not found.');
  if(unique(next,'username',input.username,id)||(input.email!==undefined&&unique(next,'email',input.email,id)))throw new Error('Username or email already exists.');
  if(!['admin','hr','employee'].includes(input.role)||!['pending','active','inactive'].includes(input.status))throw new Error('Invalid role or account status.');
  if(u.role==='admin'&&u.status==='active'&&(input.role!=='admin'||input.status!=='active')){
    const otherAdmin=next.users.some(x=>x.id!==id&&x.role==='admin'&&x.status==='active');
    if(!otherAdmin)throw new Error('At least one active admin account is required.');
  }
  if(id===actor.id&&(input.role!=='admin'||input.status!=='active'))throw new Error('You cannot deactivate or change your own admin role.');
  Object.assign(u,{name:input.name,username:input.username,department:input.department,role:input.role,status:input.status});
  if(input.email!==undefined)u.email=input.email;
  audit(next,actor,'USER_UPDATED',`${u.name} (${u.username})`);
  return next;
}

export function deactivateUser(db,actor,id){
  assertCan(actor,'users.write');
  const next=clone(db),u=next.users.find(x=>x.id===id);
  if(!u)throw new Error('Employee not found.');
  if(id===actor.id)throw new Error('You cannot deactivate your own account.');
  if(u.role==='admin'&&u.status==='active'&&!next.users.some(x=>x.id!==id&&x.role==='admin'&&x.status==='active'))throw new Error('At least one active admin account is required.');
  u.status='inactive';
  audit(next,actor,'USER_DEACTIVATED',`${u.name} (${u.username})`);
  return next;
}

export function deleteUser(db,actor,id){
  assertCan(actor,'users.write');
  const next=clone(db),u=next.users.find(x=>x.id===id);
  if(!u)throw new Error('Employee not found.');
  if(id===actor.id)throw new Error('You cannot delete your own account.');
  if(u.role==='admin'&&u.status==='active'&&!next.users.some(x=>x.id!==id&&x.role==='admin'&&x.status==='active'))throw new Error('At least one active admin account is required.');
  next.users=next.users.filter(x=>x.id!==id);
  next.assets.forEach(a=>{if(a.assignedTo===id){a.assignedTo=null;a.status='Available';}});
  audit(next,actor,'USER_DELETED',`${u.name} (${u.username})`);
  return next;
}

export function updateOwnProfile(db,actor,input){
  const name=String(input.name||'').trim();
  if(!actor)throw new Error('Sign in required.');
  if(!name)throw new Error('Name is required.');
  const next=clone(db),u=next.users.find(x=>x.id===actor.id);
  if(!u)throw new Error('Profile not found.');
  u.name=name;
  audit(next,actor,'PROFILE_UPDATED',`${u.name} updated their name`);
  return next;
}

export function submitProfileChange(db,actor,input){
  if(!actor)throw new Error('Sign in required.');
  const role=input.role,department=String(input.department||'').trim();
  if(!['admin','hr','employee'].includes(role))throw new Error('Invalid requested role.');
  if(!department)throw new Error('Department is required.');
  if(role===actor.role&&department===actor.department)throw new Error('Choose a different role or department.');
  const next=clone(db);
  const req={id:`PROFILE-${Date.now()}`,type:'profile',assetTypeId:null,assetId:null,requestedBy:actor.id,targetUserId:actor.id,urgency:'Standard',reason:JSON.stringify({requestedRole:role,requestedDepartment:department,note:String(input.note||'').trim()}),status:'Pending',adminNotes:'',allocatedAssetTag:'',createdAt:new Date().toISOString()};
  next.requests.unshift(req);
  audit(next,actor,'PROFILE_CHANGE_REQUESTED',`${actor.name} requested role/department change`);
  return next;
}

export function approveProfileChange(db,actor,id){
  assertCan(actor,'profile.review');
  const next=clone(db),r=next.requests.find(x=>x.id===id&&x.type==='profile');
  if(!r||r.status!=='Pending')throw new Error('Profile change request is not pending.');
  if(r.targetUserId===actor.id)throw new Error('You cannot review your own profile change request.');
  let change;
  try{change=JSON.parse(r.reason);}catch{throw new Error('Profile change request data is invalid.');}
  const u=next.users.find(x=>x.id===r.targetUserId);
  if(!u)throw new Error('Target profile not found.');
  if(!['admin','hr','employee'].includes(change.requestedRole)||!String(change.requestedDepartment||'').trim())throw new Error('Profile change request data is invalid.');
  u.role=change.requestedRole;
  u.department=String(change.requestedDepartment).trim();
  r.status='Approved';
  audit(next,actor,'PROFILE_CHANGE_APPROVED',`${u.name} role/department updated`);
  return next;
}

export function rejectProfileChange(db,actor,id,note){
  assertCan(actor,'profile.review');
  if(!String(note||'').trim())throw new Error('Rejection notes required.');
  const next=clone(db),r=next.requests.find(x=>x.id===id&&x.type==='profile');
  if(!r||r.status!=='Pending')throw new Error('Profile change request is not pending.');
  if(r.targetUserId===actor.id)throw new Error('You cannot review your own profile change request.');
  r.status='Rejected';
  r.adminNotes=String(note).trim();
  audit(next,actor,'PROFILE_CHANGE_REJECTED',`${r.id}: ${r.adminNotes}`);
  return next;
}
