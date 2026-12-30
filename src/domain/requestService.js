import { assertCan } from '@authorization/rbac.js';
import { audit,clone } from './shared.js';
export function submitRequest(db,actor,input){
  const cap=input.onBehalf?'requests.create.onBehalf':'requests.create.self';assertCan(actor,cap);
  const next=clone(db);const target=input.onBehalf&&actor.role==='hr'?input.targetUserId:actor.id;
  if(!target)throw new Error('Select target recipient.');
  if(input.type!=='new'&&!input.assetId)throw new Error('Select target device.');
  if(!['new','repair','replace','return'].includes(input.type))throw new Error('Invalid request type.');
  const req={id:`REQ-${Math.floor(1000+Math.random()*9000)}`,type:input.type,assetTypeId:input.type==='new'?input.assetTypeId:null,assetId:input.type==='new'?null:input.assetId,requestedBy:actor.id,targetUserId:target,urgency:input.urgency||'Standard',reason:input.reason,status:'Pending',adminNotes:'',allocatedAssetTag:'',createdAt:new Date().toISOString()};
  next.requests.unshift(req);audit(next,actor,'REQUEST_CREATED',`${req.id} (${req.type}) for ${target}`);return next;
}
export function fulfillRequest(db,actor,id,assetId,notes){
  assertCan(actor,'requests.decide');const next=clone(db),r=next.requests.find(x=>x.id===id);if(!r||r.status!=='Pending')throw new Error('Request is not pending.');
  if(r.type==='repair'){const a=next.assets.find(x=>x.id===r.assetId);if(!a)throw new Error('Target device missing.');a.status='Under Repair';r.status='In Repair';r.adminNotes=notes;audit(next,actor,'REQUEST_REPAIR_STARTED',`${r.id} moved ${a.tag} to repair`);}
  else if(r.type==='return'){const a=next.assets.find(x=>x.id===r.assetId);if(!a)throw new Error('Target device missing.');a.status='Available';a.assignedTo=null;r.status='Fulfilled';r.allocatedAssetTag=a.tag;r.adminNotes=notes;audit(next,actor,'REQUEST_RETURNED',`${r.id} returned ${a.tag}`);}
  else{const a=next.assets.find(x=>x.id===assetId);if(!a||a.status!=='Available')throw new Error('Select eligible available stock.');a.status='Assigned';a.assignedTo=r.targetUserId;r.status='Fulfilled';r.allocatedAssetTag=a.tag;r.adminNotes=notes;if(r.type==='replace'){const old=next.assets.find(x=>x.id===r.assetId);if(old){old.status='Retired';old.assignedTo=null;}}audit(next,actor,'REQUEST_FULFILLED',`${r.id} allocated ${a.tag} to ${r.targetUserId}`);}
  return next;
}
export function rejectRequest(db,actor,id,notes){assertCan(actor,'requests.decide');if(!notes?.trim())throw new Error('Rejection notes required.');const next=clone(db),r=next.requests.find(x=>x.id===id);if(!r||r.status!=='Pending')throw new Error('Request is not pending.');r.status='Rejected';r.adminNotes=notes.trim();audit(next,actor,'REQUEST_REJECTED',`${r.id}: ${r.adminNotes}`);return next;}
