
import { useState } from "react";
import { getMyProfile } from "../services/api";

interface User {
  id: number;
  full_name: string;
  email: string;
  created_at?: string;
}

function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGetProfile = async () => {
    setLoading(true);
    setError("");
    setUser(null);

    try {
      const result = await getMyProfile();

      if (result.user) {
        setUser(result.user);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

 const handleLogout = () => {
  localStorage.removeItem("devlearn_token");

  window.dispatchEvent(
    new Event("devlearn-auth-changed")
  );

  setUser(null);
  setError("You have been logged out.");
};

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-heading">
          <div className="profile-avatar">
            <span>👤</span>
          </div>

          <h2>My DevLearn Profile</h2>
          <p>Manage your account information</p>
        </div>

        <button
          onClick={handleGetProfile}
          disabled={loading}
          className="profile-load-button"
        >
          {loading ? "Loading..." : "Load My Profile"}
        </button>

        {error && (
          <p className="profile-error">{error}</p>
        )}

        {user && (
          <div className="profile-information">
            <div className="profile-user-heading">
              <h3>Account Information</h3>
              <span className="profile-status">Active</span>
            </div>

            <div className="profile-detail">
              <span>User ID</span>
              <strong>{user.id}</strong>
            </div>

            <div className="profile-detail">
              <span>Full Name</span>
              <strong>{user.full_name}</strong>
            </div>

            <div className="profile-detail">
              <span>Email Address</span>
              <strong>{user.email}</strong>
            </div>

            {user.created_at && (
              <div className="profile-detail">
                <span>Account Created</span>
                <strong>
                  {new Date(user.created_at).toLocaleDateString()}
                </strong>
              </div>
            )}

            <p className="profile-success">
              ✓ Profile accessed successfully!
            </p>

            <button
              onClick={handleLogout}
              className="profile-logout-button"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
