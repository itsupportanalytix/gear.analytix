import { assertCan } from '@authorization/rbac.js';
import { audit,clone,unique } from './shared.js';

export function editUser(db,actor,id,input){
  assertCan(actor,'users.write');
  const next=clone(db),u=next.users.find(x=>x.id===id);
  if(!u)throw new Error('Employee not found.');
  if(unique(next,'username',input.username,id)||(input.email!==undefined&&unique(next,'email',input.email,id)))throw new Error('Username or email already exists.');
  if(!['admin','hr','employee'].includes(input.role)||!['pending','active','inactive'].includes(input.status))throw new Error('Invalid role or account status.');
  Object.assign(u,{name:input.name,username:input.username,department:input.department,role:input.role,status:input.status});
  if(input.email!==undefined)u.email=input.email;
  audit(next,actor,'USER_UPDATED',`${u.name} (${u.username})`);
  return next;
}
