
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { getMyProfile } from "../services/api";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRole?: "admin" | "student";
}

function ProtectedRoute({
  children,
  allowedRole,
}: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState("");

  const token = localStorage.getItem("devlearn_token");

  useEffect(() => {
    let active = true;

    const checkUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const profile = await getMyProfile();

        if (active) {
          setUserRole(profile.user?.role || "");
        }
      } catch (error) {
        console.error("Unable to verify user:", error);

        if (active) {
          setUserRole("");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    checkUser();

    return () => {
      active = false;
    };
  }, [token]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return <p>Checking access permissions...</p>;
  }

  if (!userRole) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && userRole !== allowedRole) {
    return (
      <Navigate
        to={userRole === "admin" ? "/admin-dashboard" : "/dashboard"}
        replace
      />
    );
  }

  return <>{children}</>;
}

export default ProtectedRoute;
