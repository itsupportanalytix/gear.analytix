import { repositoryContract } from './repositoryContract.js';
import { supabase } from './supabaseClient.js';

const emptyDb=()=>({assetTypes:[],users:[],assets:[],requests:[],logs:[],sessionUserId:null});
const changed=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
const typeRow=x=>({id:x.id,name:x.name,prefix:x.prefix,description:x.description});
const profileRow=x=>({id:x.id,name:x.name,username:x.username,email:x.email,department:x.department,role:x.role,status:x.status,joined:x.joined});
const assetRow=x=>({id:x.id,tag:x.tag,type_id:x.typeId,model:x.model,serial:x.serial,specs:x.specs,condition:x.condition,status:x.status,assigned_to:x.assignedTo||null,location:x.location});
const requestRow=x=>({id:x.id,type:x.type,asset_type_id:x.assetTypeId||null,asset_id:x.assetId||null,requested_by:x.requestedBy,target_user_id:x.targetUserId||null,urgency:x.urgency,reason:x.reason,status:x.status,admin_notes:x.adminNotes||'',allocated_asset_tag:x.allocatedAssetTag||'',created_at:x.createdAt});
const profile=x=>({id:x.id,name:x.name,username:x.username,email:x.email,department:x.department,role:x.role,status:x.status,joined:x.joined});
const asset=x=>({id:x.id,tag:x.tag,typeId:x.type_id,model:x.model,serial:x.serial,specs:x.specs,condition:x.condition,status:x.status,assignedTo:x.assigned_to,location:x.location});
const request=x=>({id:x.id,type:x.type,assetTypeId:x.asset_type_id,assetId:x.asset_id,requestedBy:x.requested_by,targetUserId:x.target_user_id,urgency:x.urgency,reason:x.reason,status:x.status,adminNotes:x.admin_notes,allocatedAssetTag:x.allocated_asset_tag,createdAt:x.created_at});

async function deleteMissing(table,oldRows,currentRows){
  const ids=currentRows.map(x=>x.id),removed=oldRows.filter(x=>!ids.includes(x.id)).map(x=>x.id);
  if(removed.length){const {error}=await supabase.from(table).delete().in('id',removed);if(error)throw error;}
}

export const supabaseRepository={
  ...repositoryContract,
  async load(){
    const [types,users,assets,requests]=await Promise.all([
      supabase.from('asset_types').select('*').order('name'),
      supabase.from('profiles').select('*').order('name'),
      supabase.from('assets').select('*').order('tag'),
      supabase.from('requests').select('*').order('created_at',{ascending:false})
    ]);
    const errors=[types.error,users.error,assets.error,requests.error].filter(Boolean);
    if(errors.length)throw errors[0];
    const {data:{user}}=await supabase.auth.getUser();
    const currentProfile=users.data.find(x=>x.id===user?.id);
    let logs={data:[],error:null};
    if(currentProfile?.role==='admin'){
      logs=await supabase.from('logs').select('*').order('timestamp',{ascending:false});
      if(logs.error)throw logs.error;
    }
    return {assetTypes:types.data.map(x=>({id:x.id,name:x.name,prefix:x.prefix,description:x.description})),users:users.data.map(profile),assets:assets.data.map(asset),requests:requests.data.map(request),logs:logs.data.map(x=>({id:x.id,timestamp:x.timestamp,actor:x.actor,action:x.action,details:x.details})),sessionUserId:null};
  },
  async save(current,previous=emptyDb()){
    const upsert=async(table,rows,row)=>{if(rows.length){const {error}=await supabase.from(table).upsert(rows.map(row));if(error)throw error;}};
    const changedRows=(key,mapper)=>current[key].filter(x=>!previous[key].some(y=>y.id===x.id&&!changed(x,y))).map(mapper);
    await upsert('asset_types',current.assetTypes.filter(x=>!previous.assetTypes.some(y=>y.id===x.id&&!changed(x,y))),typeRow);
    await upsert('profiles',current.users.filter(x=>!previous.users.some(y=>y.id===x.id&&!changed(x,y))),profileRow);
    await upsert('assets',current.assets.filter(x=>!previous.assets.some(y=>y.id===x.id&&!changed(x,y))),assetRow);
    await upsert('requests',current.requests.filter(x=>!previous.requests.some(y=>y.id===x.id&&!changed(x,y))),requestRow);
    await deleteMissing('asset_types',previous.assetTypes,current.assetTypes);
    await deleteMissing('profiles',previous.users,current.users);
    await deleteMissing('assets',previous.assets,current.assets);
    await deleteMissing('requests',previous.requests,current.requests);
    const newLogs=current.logs.filter(x=>!x.id);
    if(newLogs.length){const {error}=await supabase.from('logs').insert(newLogs.map(x=>({timestamp:x.timestamp,actor:x.actor,action:x.action,details:x.details})));if(error)throw error;}
  }
};
