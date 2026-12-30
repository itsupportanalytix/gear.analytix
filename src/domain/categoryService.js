import { assertCan } from '@authorization/rbac.js';
import { audit,clone } from './shared.js';
export function addType(db,actor,input){assertCan(actor,'types.write');const next=clone(db),prefix=String(input.prefix).trim().toUpperCase();if(next.assetTypes.some(t=>t.id.toLowerCase()===prefix.toLowerCase()||t.prefix.toLowerCase()===prefix.toLowerCase()))throw new Error('Category prefix already exists.');next.assetTypes.push({id:prefix,name:input.name,prefix,description:input.description||''});audit(next,actor,'TYPE_CREATED',`${input.name} (${prefix})`);return next;}
