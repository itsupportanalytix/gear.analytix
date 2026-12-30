export const uid=p=>`${p}-${Date.now()}-${Math.floor(Math.random()*9999)}`;
export const audit=(db,actor,action,details)=>db.logs.unshift({timestamp:new Date().toISOString(),actor:actor?.name||'System',action,details});
export const clone=v=>structuredClone(v);
export const unique=(db,field,value,exceptId)=>db.users.some(u=>u.id!==exceptId&&String(u[field]).toLowerCase()===String(value).toLowerCase());
export const validAssetStatus=s=>['Available','Assigned','Under Repair','Retired'].includes(s);
export const validTransition=(from,to)=>from===to||from==='Available'&&['Assigned','Under Repair','Retired'].includes(to)||from==='Assigned'&&['Available','Under Repair','Retired'].includes(to)||from==='Under Repair'&&['Available','Assigned','Retired'].includes(to)||from==='Retired'&&to==='Retired';

