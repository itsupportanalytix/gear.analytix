export function ThemeToggle({theme,onToggle}) {
  const light=theme==='light';
  return <button type="button" className="theme-toggle" onClick={onToggle} aria-label={`Switch to ${light?'dark':'light'} theme`} aria-pressed={light} title={`Switch to ${light?'dark':'light'} theme`}><span aria-hidden="true">{light?'☾':'☀'}</span><span>{light?'Dark':'Light'} theme</span></button>;
}
