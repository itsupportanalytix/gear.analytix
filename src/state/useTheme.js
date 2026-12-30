import { useEffect,useState } from 'react';

const THEME_KEY='gear_analaytix_theme';

export function useTheme() {
  const [theme,setTheme]=useState(()=>{
    try{
      const saved=localStorage.getItem(THEME_KEY);
      if(saved==='light'||saved==='dark')return saved;
    }catch(error){console.error('Theme preference could not be loaded.',error);}
    return window.matchMedia?.('(prefers-color-scheme: light)').matches?'light':'dark';
  });
  useEffect(()=>{
    document.documentElement.dataset.theme=theme;
    document.documentElement.style.colorScheme=theme;
    try{localStorage.setItem(THEME_KEY,theme);}catch(error){console.error('Theme preference could not be saved.',error);}
  },[theme]);
  return {theme,toggleTheme:()=>setTheme(v=>v==='dark'?'light':'dark')};
}
