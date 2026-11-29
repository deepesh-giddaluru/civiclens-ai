import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { ShieldCheck, Lock } from "lucide-react";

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
      const { error } = await supabase.auth.updateUser({
        password,
      });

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
    <main className="login-page">
      <section className="login-container">
        <div className="login-card">
          <div className="login-icon">
            <ShieldCheck size={30} />
          </div>

          <h1>Reset <span>Password.</span></h1>

          <p className="login-description">
            Create a new secure password for your CivicLens AI account.
          </p>

          {!verified ? (
            <p className="login-error">
              {error || "Verifying your reset link..."}
            </p>
          ) : (
            <form onSubmit={handleReset}>
              <label>New Password</label>
              <div className="login-input">
                <Lock size={18} />
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              <label>Confirm New Password</label>
              <div className="login-input">
                <Lock size={18} />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p className="login-error">{error}</p>
              )}

              {success && (
                <p>{success}</p>
              )}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}

          <p className="login-footer">
            <Link to="/login">Back to Login</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
