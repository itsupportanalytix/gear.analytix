import * as domain from '@domain/services.js';

export function createGearAnalaytixActions(db,actor,commit) {
  const run=(fn,...args)=>{try{const next=fn(db,actor,...args);commit(next);return {ok:true};}catch(error){return {ok:false,error:error.message};}};
  return {
    addAsset:i=>run(domain.addAsset,i),
    editAsset:(id,i)=>run(domain.editAsset,id,i),
    deleteAsset:id=>run(domain.deleteAsset,id),
    assignAsset:(id,u,l)=>run(domain.assignAsset,id,u,l),
    addType:i=>run(domain.addType,i),
    editType:(id,i)=>run(domain.editType,id,i),
    editUser:(id,i)=>run(domain.editUser,id,i),
    deactivateUser:id=>run(domain.deactivateUser,id),
    deleteUser:id=>run(domain.deleteUser,id),
    updateOwnProfile:i=>run(domain.updateOwnProfile,i),
    submitProfileChange:i=>run(domain.submitProfileChange,i),
    approveProfileChange:id=>run(domain.approveProfileChange,id),
    rejectProfileChange:(id,n)=>run(domain.rejectProfileChange,id,n),
    submitRequest:i=>run(domain.submitRequest,i),
    fulfill:(id,a,n)=>run(domain.fulfillRequest,id,a,n),
    reject:(id,n)=>run(domain.rejectRequest,id,n),
    importData:(entity,rows,mode)=>run(domain.importData,entity,rows,mode)
  };
}
