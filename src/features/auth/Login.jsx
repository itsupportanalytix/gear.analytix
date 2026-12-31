import { useState } from 'react';
import { useGearAnalaytix } from '@state/GearAnalaytixContext.jsx';
import { Field } from '@shared/ui.jsx';

export default function Login({notify}){
  const {login,publicSignUp}=useGearAnalaytix();
  const [mode,setMode]=useState('signin'),[email,setEmail]=useState(''),[password,setPassword]=useState('');
  const [name,setName]=useState(''),[username,setUsername]=useState(''),[department,setDepartment]=useState('');
  const submit=async e=>{e.preventDefault();const r=await login(email,password);if(!r.ok)notify(r.error,'error');else notify(`Welcome back, ${r.user.name}!`);};
  const signup=async e=>{
    e.preventDefault();
    const r=await publicSignUp({email,password,name,username,department});
    if(!r.ok)notify(r.error,'error');
    else{notify('Signup request submitted. Await admin approval.');setMode('signin');setPassword('');}
  };
  return <div className="auth-wrapper"><div className="auth-card"><div className="auth-header"><div className="logo-badge" aria-hidden="true">GA</div><h2>Gear.Analaytix IT CRM</h2><p>{mode==='signin'?'Sign in to hardware inventory and lifecycle services':'Request access to the application'}</p></div>
    {mode==='signin'?<>
      <div className="auth-actions"><form onSubmit={submit}><Field label="Email" required><input name="email" type="email" autoComplete="email" className="form-control" value={email} onChange={e=>setEmail(e.target.value)} required/></Field><Field label="Password" required><input name="password" type="password" autoComplete="current-password" className="form-control" value={password} onChange={e=>setPassword(e.target.value)} required/></Field><button type="submit" className="btn btn-primary auth-submit">Sign In</button></form>
      <button type="button" className="btn btn-secondary auth-submit" onClick={()=>setMode('signup')}>Request Account</button></div>
    </>:<>
      <div className="auth-actions"><form onSubmit={signup}>
        <Field label="Full Name" required><input className="form-control" value={name} onChange={e=>setName(e.target.value)} required/></Field>
        <Field label="Username" required><input className="form-control" value={username} onChange={e=>setUsername(e.target.value)} required/></Field>
        <Field label="Email" required><input type="email" autoComplete="email" className="form-control" value={email} onChange={e=>setEmail(e.target.value)} required/></Field>
        <Field label="Department" required><input className="form-control" value={department} onChange={e=>setDepartment(e.target.value)} required/></Field>
        <Field label="Password" required><input type="password" autoComplete="new-password" className="form-control" value={password} onChange={e=>setPassword(e.target.value)} required/></Field>
        <button type="submit" className="btn btn-primary auth-submit">Submit Signup Request</button>
      </form>
      <button type="button" className="btn btn-secondary auth-submit" onClick={()=>setMode('signin')}>Back to Sign In</button></div>
    </>}
  </div></div>;
}
