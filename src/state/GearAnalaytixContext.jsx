import { createContext,useCallback,useContext,useEffect,useMemo,useState } from 'react';
import { repository as repo } from '@repositories/index.js';
import { supabase } from '@repositories/supabaseClient.js';
import { createGearAnalaytixActions } from './GearAnalaytixActions.js';

const emptyDb=()=>({assetTypes:[],users:[],assets:[],requests:[],logs:[],sessionUserId:null});
const Ctx=createContext(null);
export const useGearAnalaytix=()=>useContext(Ctx);

export function GearAnalaytixProvider({children}) {
  const [db,setDb]=useState(emptyDb);
  const [authUserId,setAuthUserId]=useState(null);
  const actor=db.users.find(u=>u.id===authUserId&&u.status==='active')||null;

  const loadDb=useCallback(async()=>{
    const next=await repo.load();
    setDb(next);
    return next;
  },[]);

  useEffect(()=>{
    let active=true;
    supabase.auth.getSession().then(({data})=>{if(active)setAuthUserId(data.session?.user.id||null);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
      if(!active)return;
      if(event==='SIGNED_OUT'){
        setAuthUserId(null);
        setDb(emptyDb());
        return;
      }
      if(session?.user.id){
        setAuthUserId(session.user.id);
        loadDb().catch(error=>console.error('Supabase load failed.',error));
        return;
      }
      if(event==='INITIAL_SESSION'){
        supabase.auth.getSession().then(({data})=>{
          if(active)setAuthUserId(data.session?.user.id||null);
        });
      }
    });
    return()=>{active=false;subscription.unsubscribe();}
  },[loadDb]);

  useEffect(()=>{if(authUserId)loadDb().catch(error=>console.error('Supabase load failed.',error));},[authUserId,loadDb]);

  const commit=useCallback(next=>{
    setDb(next);
    repo.save(next,db).catch(error=>console.error('Supabase save failed.',error));
  },[db]);
  const actions=useMemo(()=>createGearAnalaytixActions(db,actor,commit),[db,actor,commit]);

  const login=useCallback(async(email,password)=>{
    try{
      const {data,error}=await supabase.auth.signInWithPassword({email,password});
      if(error)return {ok:false,error:error.message};
      setAuthUserId(data.user.id);
      const next=await loadDb();
      const user=next.users.find(u=>u.id===data.user.id);
      if(!user)return {ok:false,error:'No profile is linked to this Supabase user.'};
      if(user.status==='pending')return {ok:false,error:'Your account is awaiting admin approval.'};
      if(user.status!=='active')return {ok:false,error:'Account is deactivated.'};
      return {ok:true,user};
    }catch(error){
      return {ok:false,error:error?.message||'Supabase login failed.'};
    }
  },[loadDb]);

  const publicSignUp=useCallback(async(input)=>{
    try{
      const {data,error}=await supabase.auth.signUp({
        email:input.email,
        password:input.password,
        options:{data:{
          name:input.name,
          username:input.username,
          department:input.department,
          role:'employee',
          signup_request:'true'
        }}
      });
      if(error)return {ok:false,error:error.message};
      await supabase.auth.signOut();
      return {ok:true,user:data.user};
    }catch(error){
      return {ok:false,error:error?.message||'Signup request failed.'};
    }
  },[]);

  const logout=useCallback(async()=>{
    const {error}=await supabase.auth.signOut();
    if(error)console.error('Supabase sign-out failed.',error);
    setAuthUserId(null);setDb(emptyDb());
  },[]);

  const createUser=useCallback(async(input)=>{
    const {data:{session}}=await supabase.auth.getSession();
    if(!session)return {ok:false,error:'Admin session is required.'};
    const {error}=await supabase.auth.signUp({
      email:input.email,password:input.password,
      options:{data:{name:input.name,username:input.username,department:input.department,role:['admin','hr','employee'].includes(input.role)?input.role:'employee'}}
    });
    if(error)return {ok:false,error:error.message};
    await supabase.auth.setSession({access_token:session.access_token,refresh_token:session.refresh_token});
    await loadDb();
    return {ok:true};
  },[loadDb]);

  const updatePassword=useCallback(async(password)=>{
    const {error}=await supabase.auth.updateUser({password});
    return error?{ok:false,error:error.message}:{ok:true};
  },[]);

  const value=useMemo(()=>({db,actor,...actions,login,logout,createUser,publicSignUp,updatePassword}),[db,actor,actions,login,logout,createUser,publicSignUp,updatePassword]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
