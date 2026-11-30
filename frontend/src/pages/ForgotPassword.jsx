
import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { Mail, ArrowLeft, ShieldCheck } from "lucide-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const { error } = await supabase.auth
        .resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });

      if (error) throw error;

      setMessage(
        "Password reset link sent! Please check your email."
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link to="/" className="absolute left-5 top-6 z-10 flex items-center gap-3 sm:left-8">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500 text-white"><ShieldCheck size={21}/></span>
        <span><span className="block text-sm font-bold tracking-tight text-white">CivicLens <b className="text-indigo-400">AI</b></span><span className="block text-[9px] font-semibold uppercase tracking-[.2em] text-slate-500">Smarter cities</span></span>
      </Link>
      <section className="auth-card">
        <div className="auth-icon"><Mail size={23}/></div>
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[.2em] text-indigo-300">Account recovery</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Forgot password<span className="text-indigo-400">?</span></h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">Enter the email linked to your account. We'll send you a secure password reset link.</p>
        <form onSubmit={handleSubmit} className="mt-7">
          <label htmlFor="recovery-email" className="auth-label">Email address</label>
          <div className="relative"><Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"/><input id="recovery-email" type="email" placeholder="you@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} required autoComplete="email" className="field pl-10"/></div>
          {message && <p role="status" className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-2.5 text-xs text-emerald-200">{message}</p>}
          {error && <p role="alert" className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-3 py-2.5 text-xs text-rose-200">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary mt-6 w-full py-3 disabled:opacity-50">{loading?"Sending reset link...":"Send reset link"} <ArrowLeft className="rotate-180" size={16}/></button>
        </form>
        <Link to="/login" className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-slate-400 transition hover:text-white"><ArrowLeft size={14}/> Back to sign in</Link>
      </section>
    </main>
  );
}
