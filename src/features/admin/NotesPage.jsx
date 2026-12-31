import React from 'react';

function inline(text){
  const parts=text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part,i)=>{
    if(part.startsWith('`')&&part.endsWith('`'))return <code key={i}>{part.slice(1,-1)}</code>;
    if(part.startsWith('**')&&part.endsWith('**'))return <strong key={i}>{part.slice(2,-2)}</strong>;
    if(part.startsWith('*')&&part.endsWith('*'))return <em key={i}>{part.slice(1,-1)}</em>;
    return part;
  });
}

export function MarkdownPreview({markdown=''}) {
  const lines=markdown.split('\n');
  return <div className="markdown-preview">{lines.map((line,i)=>{
    const heading=line.match(/^(#{1,3})\s+(.+)$/);
    if(heading)return React.createElement(`h${heading[1].length+2}`,{key:i},inline(heading[2]));
    const check=line.match(/^[-*]\s+\[([ xX])\]\s+(.+)$/);
    if(check)return <div key={i} className="markdown-check"><input type="checkbox" checked={check[1].toLowerCase()==='x'} disabled/> {inline(check[2])}</div>;
    const bullet=line.match(/^[-*]\s+(.+)$/);
    if(bullet)return <div key={i} className="markdown-bullet">• {inline(bullet[1])}</div>;
    const number=line.match(/^(\d+)\.\s+(.+)$/);
    if(number)return <div key={i} className="markdown-bullet">{number[1]}. {inline(number[2])}</div>;
    if(!line.trim())return <div key={i} className="markdown-space"/>;
    return <div key={i}>{inline(line)}</div>;
  })}</div>;
}

export default function NotesPage({context,ui}) {
  const {actor,db}=context;
  const {open,notes}=ui;
  return <>
    <div className="panel"><div className="panel-header"><h3>Asset Check Notes</h3><div className="panel-actions"><button className="btn btn-primary" onClick={()=>open('addNote')}>+ Add Asset Check</button><button className="btn btn-secondary" onClick={()=>open('addUser')}>+ Add User</button></div></div><p className="form-help">Type a user name, tick the asset types in place, add optional user details, and save.</p></div>
    {!notes.length&&<div className="panel"><div className="form-help">No notes yet. Add a note for an asset check.</div></div>}
    {notes.map(n=><div className="panel" key={n.id}><div className="panel-header"><div><h3>{n.userName||n.title}</h3><div className="form-help">Created by {actor.name} · {new Date(n.updatedAt||n.createdAt).toLocaleString()}</div></div><button className="btn btn-secondary btn-sm" onClick={()=>open('editNote',{id:n.id})}>Edit</button></div>{n.userName?<><div className="form-help">{n.userDetails||'No extra user details added.'}</div><div className="cards-grid">{n.checkedTypes?.map(id=>{const type=db.assetTypes.find(t=>t.id===id);return <div className="asset-card" key={id}><strong>{type?.name||id}</strong><span className="badge badge-onboarding mono">{type?.prefix||id}</span></div>})}</div></>:<MarkdownPreview markdown={n.markdown}/>}</div>)}
  </>;
}
