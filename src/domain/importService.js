import { assertCan } from '@authorization/rbac.js';
import { audit,clone,uid,validAssetStatus } from './shared.js';
export function importData(db,actor,entity,rows,mode){
  assertCan(actor,'import.export');const next=clone(db);
  if(entity==='users'){
    throw new Error('Employee import requires Supabase Auth user creation. Use Add Employee.');
  }else{
    const mapped=rows.map((r,i)=>({id:r.id||uid('a'),tag:r.tag||r[0]||`AFI-IMP-${i+1}`,typeId:r.typeId||r.type||r[1]||'LAP',model:r.model||r[2]||'Imported Hardware',serial:r.serial||r[3]||`SN-${i+1}`,specs:r.specs||r[4]||'',location:r.location||r[5]||'IT Vault',condition:r.condition||r[6]||'Good',status:r.status||r[7]||'Available',assignedTo:r.assignedTo||r[8]||null}));
    if(mapped.some((a,i)=>mapped.slice(i+1).some(x=>x.tag.toLowerCase()===a.tag.toLowerCase()||x.serial.toLowerCase()===a.serial.toLowerCase())))throw new Error('Import contains duplicate tag or serial.');
    if(mapped.some(a=>!validAssetStatus(a.status)))throw new Error('Import contains invalid asset status.');
    if(mode==='replace')next.assets=mapped;else mapped.forEach(a=>{const x=next.assets.find(z=>z.tag.toLowerCase()===a.tag.toLowerCase());x?Object.assign(x,a,{id:x.id}):next.assets.push(a)});
  }
  audit(next,actor,'BATCH_IMPORT',`Imported ${rows.length} ${entity} (${mode})`);return next;
}
