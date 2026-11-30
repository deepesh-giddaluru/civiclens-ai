
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function ProtectedRoute({ children, role }) {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifyUser() {
      try {
        const { data: { user }, error: authError } =
          await supabase.auth.getUser();

        if (authError || !user) {
          if (active) setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (error) throw error;

        if (active) {
          setAllowed(data?.role === role);
        }
      } catch (error) {
        console.error("Route verification failed:", error);
        if (active) setAllowed(false);
      } finally {
        if (active) setLoading(false);
      }
    }

    verifyUser();

    return () => {
      active = false;
    };
  }, [role]);

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#080b14] px-5 text-white">
        <div className="animate-enter text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-indigo-400/20 bg-indigo-400/10 text-indigo-300">
            <ShieldCheck size={23}/>
          </div>
          <p className="mt-4 text-sm font-semibold">Verifying secure access</p>
          <p className="mt-1 text-xs text-slate-500">Checking your CivicLens account permissions...</p>
        </div>
      </main>
    );
  }

  return allowed
    ? children
    : <Navigate to="/login" replace />;
}
