export const CAPABILITIES={
  admin:['dashboard','inventory.read','inventory.write','types.write','requests.decide','users.write','audit.read','import.export'],
  hr:['requests.create.onBehalf','requests.create.self','requests.read.self','assets.read.self','profile.review'],
  employee:['requests.create.self','requests.read.self','assets.read.self']
};
export const can=(role,capability)=>CAPABILITIES[role]?.includes(capability)||false;
export const assertCan=(actor,capability)=>{if(!actor||!can(actor.role,capability))throw new Error('Unauthorized action.');};
