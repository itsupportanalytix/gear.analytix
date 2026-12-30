export function Badge({status}) {
  const k=String(status||'').toLowerCase();
  const cls=['available','fulfilled','active'].includes(k)?'badge-available':k==='assigned'?'badge-assigned':['retired','rejected','inactive'].includes(k)?'badge-retired':'badge-pending';
  return <span className={`badge ${cls}`}>{status}</span>;
}
