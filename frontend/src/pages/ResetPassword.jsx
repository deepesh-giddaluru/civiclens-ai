import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { ShieldCheck, Lock, ArrowLeft } from "lucide-react";

export default function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error || !data.session) {
        setError("Reset link is invalid or expired. Please request a new link.");
      } else {
        setVerified(true);
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "PASSWORD_RECOVERY" && session) {
        setVerified(true);
        setError("");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleReset(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) throw error;

      setSuccess("Password updated successfully!");
      await supabase.auth.signOut();
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.message || "Unable to update password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link
        to="/"
        className="absolute left-5 top-6 z-10 flex items-center gap-3 sm:left-8"
      >
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500 text-white">
          <ShieldCheck size={21} />
        </span>
        <span>
          <span className="block text-sm font-bold tracking-tight text-white">
            CivicLens <b className="text-indigo-400">AI</b>
          </span>
          <span className="block text-[9px] font-semibold uppercase tracking-[.2em] text-slate-500">
            Smarter cities
          </span>
        </span>
      </Link>

      <section className="auth-card">
        <div className="auth-icon">
          <ShieldCheck size={23} />
        </div>

        <p className="mt-6 text-[10px] font-bold uppercase tracking-[.2em] text-indigo-300">
          Secure account recovery
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
          Set a new password<span className="text-indigo-400">.</span>
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Choose a strong password to secure your CivicLens AI account.
        </p>

        {!verified ? (
          <p
            role="alert"
            className="mt-6 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-3 py-3 text-xs text-rose-200"
          >
            {error || "Verifying your reset link..."}
          </p>
        ) : (
          <form onSubmit={handleReset} className="mt-6">
            <label className="auth-label" htmlFor="new-password">
              New password
            </label>
            <div className="relative">
              <Lock
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                id="new-password"
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
                autoComplete="new-password"
                className="field pl-10"
              />
            </div>

            <label className="auth-label" htmlFor="confirm-new-password">
              Confirm new password
            </label>
            <div className="relative">
              <Lock
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                id="confirm-new-password"
                type="password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                className="field pl-10"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-3 py-2.5 text-xs text-rose-200"
              >
                {error}
              </p>
            )}

            {success && (
              <p
                role="status"
                className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-2.5 text-xs text-emerald-200"
              >
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-6 w-full py-3 disabled:opacity-50"
            >
              {loading ? "Updating password..." : "Update password"}
            </button>
          </form>
        )}

        <Link
          to="/login"
          className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={14} /> Back to sign in
        </Link>
      </section>
    </main>
  );
}
