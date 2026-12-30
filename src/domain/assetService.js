import { assertCan } from '@authorization/rbac.js';
import { audit,clone,uid,validAssetStatus,validTransition } from './shared.js';
export function addAsset(db,actor,input){
  assertCan(actor,'inventory.write');const next=clone(db);const serial=String(input.serial).trim();
  if(next.assets.some(a=>a.tag.toLowerCase()===String(input.tag||'').toLowerCase())||next.assets.some(a=>a.serial.toLowerCase()===serial.toLowerCase()))throw new Error('Asset tag or serial already exists.');
  const status=input.status||'Available';if(!validAssetStatus(status))throw new Error('Invalid asset status.');
  const type=next.assetTypes.find(t=>t.id===input.typeId);let tag=String(input.tag||'').trim();
  if(!tag){let n=next.assets.filter(a=>a.typeId===input.typeId).length+1;do{tag=`AFI-${type?.prefix||'AST'}-${String(n++).padStart(3,'0')}`}while(next.assets.some(a=>a.tag===tag));}
  if(status==='Assigned'&&!input.assignedTo)throw new Error('Select employee for assigned stock.');
  const asset={id:uid('a'),tag,typeId:input.typeId,model:input.model,serial,specs:input.specs||'',condition:input.condition||'Good',status,assignedTo:status==='Assigned'?input.assignedTo:null,location:input.location||'IT Vault'};
  next.assets.unshift(asset);audit(next,actor,'ASSET_CREATED',`${asset.tag} (${asset.model})`);return next;
}
export function editAsset(db,actor,id,input){
  assertCan(actor,'inventory.write');const next=clone(db);const a=next.assets.find(x=>x.id===id);if(!a)throw new Error('Asset not found.');
  if(next.assets.some(x=>x.id!==id&&x.serial.toLowerCase()===String(input.serial).toLowerCase()))throw new Error('Serial already exists.');
  if(!validAssetStatus(input.status)||!validTransition(a.status,input.status))throw new Error('Invalid asset status transition.');
  if(input.status==='Assigned'&&!input.assignedTo)throw new Error('Select employee for assigned stock.');
  Object.assign(a,{model:input.model,serial:input.serial,specs:input.specs||'',condition:input.condition,status:input.status,assignedTo:input.status==='Assigned'?input.assignedTo:null,location:input.location||''});
  audit(next,actor,'ASSET_UPDATED',`${a.tag} -> ${a.status}`);return next;
}
export function deleteAsset(db,actor,id){assertCan(actor,'inventory.write');const next=clone(db);const a=next.assets.find(x=>x.id===id);if(!a)throw new Error('Asset not found.');next.assets=next.assets.filter(x=>x.id!==id);audit(next,actor,'ASSET_DELETED',a.tag);return next;}
export function assignAsset(db,actor,id,userId,location){assertCan(actor,'inventory.write');const next=clone(db);const a=next.assets.find(x=>x.id===id),u=next.users.find(x=>x.id===userId);if(!a||!u||a.status!=='Available')throw new Error('Select eligible available stock and employee.');a.status='Assigned';a.assignedTo=u.id;a.location=location||a.location;audit(next,actor,'ASSET_ASSIGNED',`${a.tag} -> ${u.name}`);return next;}
