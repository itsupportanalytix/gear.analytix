import { Table } from '@shared/ui.jsx';

export default function AuditPage({context,ui}) {
  const {db}=context;
  return <>
<div className="panel"><div className="panel-header"><h3>Audit Trail</h3></div><Table headers={['Timestamp','Actor','Action','Details']} rows={db.logs.slice(0,100).map((l,i)=><tr key={i}><td className="mono">{new Date(l.timestamp).toLocaleString()}</td><td>{l.actor}</td><td><span className="badge badge-assigned">{l.action}</span></td><td>{l.details}</td></tr>)}/></div>
  </>;
}
