export function Toast({message,type='info'}) {
  return <div className={`toast ${type}`} role="status" aria-live="polite">{message}</div>;
}
