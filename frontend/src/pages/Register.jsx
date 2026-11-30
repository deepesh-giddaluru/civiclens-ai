
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { User, Mail, Phone, Lock, ShieldCheck } from "lucide-react";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: signupError } =
        await supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: {
            data: {
              full_name: form.name.trim(),
              phone: form.phone.trim(),
              role: "citizen",
            },
          },
        });

      if (signupError) throw signupError;

      if (data.user) {
        setError(
          "Registration successful! Check your email for verification."
        );
        setTimeout(() => navigate("/login"), 2500);
      }
    } catch (err) {
      setError(err.message || "Registration failed.");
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
      <section className="auth-card max-w-[520px]">
        <div className="auth-icon"><User size={23}/></div>
        <p className="mt-5 text-[10px] font-bold uppercase tracking-[.2em] text-indigo-300">Join your community</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Create your account<span className="text-indigo-400">.</span></h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">Create a citizen account to report issues and stay informed about their progress.</p>
        <form onSubmit={handleRegister} className="mt-6">
          <label className="auth-label" htmlFor="register-name">Full name</label>
          <div className="relative"><User size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"/><input id="register-name" name="name" placeholder="Enter your full name" value={form.name} onChange={handleChange} required autoComplete="name" className="field pl-10"/></div>
          <label className="auth-label" htmlFor="register-email">Email address</label>
          <div className="relative"><Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"/><input id="register-email" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required autoComplete="email" className="field pl-10"/></div>
          <label className="auth-label" htmlFor="register-phone">Mobile number</label>
          <div className="relative"><Phone size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"/><input id="register-phone" type="tel" name="phone" placeholder="Enter mobile number" value={form.phone} onChange={handleChange} required autoComplete="tel" className="field pl-10"/></div>
          <div className="grid gap-1 sm:grid-cols-2 sm:gap-3">
            <div><label className="auth-label" htmlFor="register-password">Password</label><div className="relative"><Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"/><input id="register-password" type="password" name="password" placeholder="Minimum 8 characters" value={form.password} onChange={handleChange} required minLength={8} autoComplete="new-password" className="field pl-10"/></div></div>
            <div><label className="auth-label" htmlFor="register-confirm">Confirm password</label><div className="relative"><Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"/><input id="register-confirm" type="password" name="confirmPassword" placeholder="Re-enter password" value={form.confirmPassword} onChange={handleChange} required autoComplete="new-password" className="field pl-10"/></div></div>
          </div>
          {error && <p role="status" className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-3 py-2.5 text-xs text-rose-200">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary mt-6 w-full py-3 disabled:opacity-50">{loading?"Creating account...":"Create citizen account"}</button>
        </form>
        <div className="my-6 border-t border-white/[0.08]"/>
        <p className="text-center text-xs text-slate-500">Already registered? <Link to="/login" className="font-semibold text-indigo-300 hover:text-indigo-200">Sign in</Link></p>
        <p className="mt-6 text-center text-[10px] text-slate-600">By registering, you agree to use CivicLens responsibly and provide accurate issue details.</p>
      </section>
    </main>
  );
}
