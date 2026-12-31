import { assertCan } from '@authorization/rbac.js';
import { audit,clone } from './shared.js';
export function addType(db,actor,input){assertCan(actor,'types.write');const next=clone(db),prefix=String(input.prefix).trim().toUpperCase();if(next.assetTypes.some(t=>t.id.toLowerCase()===prefix.toLowerCase()||t.prefix.toLowerCase()===prefix.toLowerCase()))throw new Error('Category prefix already exists.');next.assetTypes.push({id:prefix,name:input.name,prefix,description:input.description||''});audit(next,actor,'TYPE_CREATED',`${input.name} (${prefix})`);return next;}

export function editType(db,actor,id,input){
  assertCan(actor,'types.write');
  const next=clone(db),type=next.assetTypes.find(t=>t.id===id);
  if(!type)throw new Error('Asset category not found.');
  const prefix=String(input.prefix).trim().toUpperCase();
  if(!prefix)throw new Error('Category prefix is required.');
  if(next.assetTypes.some(t=>t.id!==id&&(t.id.toLowerCase()===prefix.toLowerCase()||t.prefix.toLowerCase()===prefix.toLowerCase())))throw new Error('Category prefix already exists.');
  const oldId=type.id;
  type.name=input.name;
  type.prefix=prefix;
  type.description=input.description||'';
  if(prefix!==oldId){
    type.id=prefix;
    next.assets.forEach(a=>{if(a.typeId===oldId)a.typeId=prefix;});
    next.requests.forEach(r=>{if(r.assetTypeId===oldId)r.assetTypeId=prefix;});
  }
  audit(next,actor,'TYPE_UPDATED',`${type.name} (${prefix})`);
  return next;
}
