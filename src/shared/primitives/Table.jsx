export function Table({headers,rows,empty='No records.'}) {
  return <div className="table-responsive"><table className="data-table"><thead><tr>{headers.map(h=> <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.length?rows:<tr><td className="table-empty" colSpan={headers.length}>{empty}</td></tr>}</tbody></table></div>;
}
