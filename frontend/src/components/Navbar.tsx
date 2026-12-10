
import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { getMyProfile } from "../services/api";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("devlearn_token"))
  );
  const [userRole, setUserRole] = useState("");

  const requestId = useRef(0);

  useEffect(() => {
    let active = true;

    const updateAuthStatus = async () => {
      const currentRequest = ++requestId.current;
      const token = localStorage.getItem("devlearn_token");

      setIsLoggedIn(Boolean(token));
      setUserRole("");

      if (!token) {
        return;
      }

      try {
        const profile = await getMyProfile();

        if (active && currentRequest === requestId.current) {
          setUserRole(profile.user?.role || "");
        }
      } catch (error) {
        console.error("Unable to get user role:", error);

        if (active && currentRequest === requestId.current) {
          setUserRole("");
        }
      }
    };

    updateAuthStatus();

    window.addEventListener(
      "devlearn-auth-changed",
      updateAuthStatus
    );
    window.addEventListener("storage", updateAuthStatus);

    return () => {
      active = false;
      requestId.current++;

      window.removeEventListener(
        "devlearn-auth-changed",
        updateAuthStatus
      );
      window.removeEventListener("storage", updateAuthStatus);
    };
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const dashboardPath =
    userRole === "admin" ? "/admin-dashboard" : "/dashboard";

  return (
    <header className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        DevLearn
      </Link>

      <button
        type="button"
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={
          menuOpen
            ? "Close navigation menu"
            : "Open navigation menu"
        }
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
        <NavLink to="/" end onClick={closeMenu}>
          Home
        </NavLink>

        <NavLink to="/courses" onClick={closeMenu}>
          Courses
        </NavLink>

        {isLoggedIn && (
          <>
            <NavLink to={dashboardPath} onClick={closeMenu}>
              Dashboard
            </NavLink>

            {/* Admin-only links */}
            {userRole === "admin" && (
              <>
                <NavLink to="/create-course" onClick={closeMenu}>
                  Create Course
                </NavLink>

                <NavLink to="/manage-categories" onClick={closeMenu}>
                  Categories
                </NavLink>
              </>
            )}

            {/* Student-only links */}
            {userRole !== "admin" && (
              <>
                <NavLink to="/my-enrollments" onClick={closeMenu}>
                  My Courses
                </NavLink>

                <NavLink to="/my-wishlist" onClick={closeMenu}>
                  ♥ My Wishlist
                </NavLink>

                <NavLink to="/my-certificates" onClick={closeMenu}>
                  My Certificates
                </NavLink>

                <NavLink to="/verify-certificate" onClick={closeMenu}>
                  Verify Certificate
                </NavLink>
              </>
            )}

            <NavLink to="/profile" onClick={closeMenu}>
              Profile
            </NavLink>
          </>
        )}

        {!isLoggedIn && (
          <>
            <NavLink to="/login" onClick={closeMenu}>
              Login
            </NavLink>

            <NavLink to="/register" onClick={closeMenu}>
              Register
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
