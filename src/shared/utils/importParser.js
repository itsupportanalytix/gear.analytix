export function parseImport(text,entity) {
  if(text.trim().startsWith('[')||text.trim().startsWith('{')){
    const p=JSON.parse(text);
    return Array.isArray(p)?p:(p[entity]||[p]);
  }
  const lines=text.trim().split(/\r?\n/).filter(Boolean),delim=lines[0].includes('\t')?'\\t':',';
  const rows=lines.map(l=>l.split(delim).map(v=>v.trim().replace(/^"|"$/g,'')));
  const header=/^(name|username|email|tag|typeid|model|serial)$/i.test(rows[0][0]);
  return header?rows.slice(1):rows;
}
