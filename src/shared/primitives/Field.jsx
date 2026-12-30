import { Children,cloneElement,useId } from 'react';

export function Field({label,required,children,help}) {
  const id=useId();
  const child=Children.only(children);
  const control=cloneElement(child,{id:child.props.id||id,'aria-describedby':help?`${id}-help`:undefined});
  return <div className="form-group"><label className="form-label" htmlFor={control.props.id}>{label}{required&&<span className="req">*</span>}</label>{control}{help&&<div id={`${id}-help`} className="form-help">{help}</div>}</div>;
}
