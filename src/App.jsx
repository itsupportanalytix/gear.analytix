import { useState } from 'react';
import { GearAnalaytixProvider,useGearAnalaytix } from '@state/GearAnalaytixContext.jsx';
import Login from '@features/auth/Login.jsx';
import AdminPortal from '@features/admin/AdminPortal.jsx';
import EmployeePortal from '@features/employee/EmployeePortal.jsx';
import { Toast } from '@shared/ui.jsx';
import { ThemeToggle } from '@shared/primitives/ThemeToggle.jsx';
import { useTheme } from '@state/useTheme.js';

function Shell(){
  const {actor}=useGearAnalaytix();
  const {theme,toggleTheme}=useTheme();
  const [toast,setToast]=useState(null);
  const notify=(message,type='info')=>{setToast({message,type});setTimeout(()=>setToast(null),3400)};
  if(!actor)return <><Login notify={notify}/>{toast&&<Toast message={toast.message} type={toast.type}/>}<ThemeToggle theme={theme} onToggle={toggleTheme}/></>;
  return <>{actor.role==='admin'?<AdminPortal notify={notify}/>:<EmployeePortal notify={notify}/>} {toast&&<Toast message={toast.message} type={toast.type}/>}<ThemeToggle theme={theme} onToggle={toggleTheme}/></>;
}
export default function App(){return <GearAnalaytixProvider><Shell/></GearAnalaytixProvider>}
