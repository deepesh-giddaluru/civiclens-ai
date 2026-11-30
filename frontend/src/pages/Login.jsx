
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ScanLine,
} from "lucide-react";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) throw loginError;

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();

          console.log("Logged-in user ID:", data.user.id);
console.log("Profile data:", profile);
console.log("Profile error:", profileError);

      if (profileError) {
        await supabase.auth.signOut();
        throw new Error("Account profile not found.");
      }

      if (profile.role === "citizen") {
        navigate("/citizen-dashboard");
      } else if (profile.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        await supabase.auth.signOut();
        throw new Error("Invalid account role.");
      }
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link to="/" className="absolute left-5 top-6 z-10 flex items-center gap-3 sm:left-8">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500 text-white"><ScanLine size={21}/></span>
        <span><span className="block text-sm font-bold tracking-tight text-white">CivicLens <b className="text-indigo-400">AI</b></span><span className="block text-[9px] font-semibold uppercase tracking-[.2em] text-slate-500">Smarter cities</span></span>
      </Link>
      <Link to="/" className="absolute right-5 top-8 z-10 text-xs font-medium text-slate-400 transition hover:text-white sm:right-8">Back to home</Link>
      <section className="auth-card">
        <div className="auth-icon"><ShieldCheck size={24}/></div>
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[.2em] text-indigo-300">Secure citizen access</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Welcome back<span className="text-indigo-400">.</span></h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">Sign in to report local issues and follow the progress of your community.</p>
        <form onSubmit={handleLogin} className="mt-7">
          <label className="auth-label" htmlFor="login-email">Email address</label>
          <div className="relative"><Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"/><input id="login-email" type="email" placeholder="you@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} required autoComplete="email" className="field pl-10"/></div>
          <label className="auth-label" htmlFor="login-password">Password</label>
          <div className="relative"><Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"/><input id="login-password" type={showPassword?"text":"password"} placeholder="Enter your password" value={password} onChange={(e)=>setPassword(e.target.value)} required autoComplete="current-password" className="field px-10"/><button type="button" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-slate-200" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?"Hide password":"Show password"}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>
          <div className="mt-3 flex justify-end"><Link to="/forgot-password" className="text-xs font-medium text-indigo-300 transition hover:text-indigo-200">Forgot password?</Link></div>
          {error && <p role="alert" className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-3 py-2.5 text-xs text-rose-200">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary mt-6 w-full py-3 disabled:opacity-50">{loading?"Signing in...":"Sign in to CivicLens"} {!loading&&<ArrowRight size={16}/>}</button>
        </form>
        <div className="my-6 border-t border-white/[0.08]"/>
        <p className="text-center text-xs text-slate-500">New to CivicLens AI? <Link to="/register" className="font-semibold text-indigo-300 hover:text-indigo-200">Create an account</Link></p>
        <p className="mt-7 flex items-center justify-center gap-2 text-[10px] text-slate-600"><ShieldCheck size={12}/> Your account is protected by Supabase authentication</p>
      </section>
    </main>
  );
}
