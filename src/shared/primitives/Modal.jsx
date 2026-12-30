import { useEffect,useId,useRef } from 'react';

export function Modal({open,title,onClose,children,wide=false}) {
  const ref=useRef();
  const titleId=useId();
  useEffect(()=>{if(!open)return;const previous=document.activeElement;const esc=e=>{if(e.key==='Escape'){onClose();return;}if(e.key==='Tab'){const items=ref.current?.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])');if(!items?.length)return;const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};document.addEventListener('keydown',esc);ref.current?.querySelector('input,select,textarea,button')?.focus();return()=>{document.removeEventListener('keydown',esc);previous?.focus();}},[open,onClose]);
  if(!open)return null;
  return <div className="modal-overlay open" role="dialog" aria-modal="true" aria-labelledby={titleId} onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div ref={ref} className="modal-dialog" style={wide?{maxWidth:760}:undefined}><div className="modal-header"><h3 id={titleId}>{title}</h3><button className="modal-close-btn" onClick={onClose} aria-label="Close">&times;</button></div>{children}</div></div>;
}
