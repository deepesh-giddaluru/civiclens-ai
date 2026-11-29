
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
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

  if (loading) return <p>Verifying access...</p>;

  return allowed
    ? children
    : <Navigate to="/login" replace />;
}
