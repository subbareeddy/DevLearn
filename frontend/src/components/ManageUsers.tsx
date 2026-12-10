
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllUsers, updateUserRole } from "../services/api";
import type { AdminUser } from "../services/api";

function ManageUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getAllUsers();
      setUsers(result.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (
    userId: number,
    newRole: "admin" | "student"
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to change this user's role to ${newRole}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(userId);
      setError("");
      setMessage("");

      const result = await updateUserRole(userId, newRole);

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === userId ? result.user : user
        )
      );

      setMessage(result.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update user role."
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <main className="page-content admin-users-page">
      <div className="admin-users-header">
        <div>
          <span className="section-label">DEVLEARN ADMINISTRATION</span>
          <h1>Manage Users</h1>
          <p>View registered users and manage their account roles.</p>
        </div>

        <div className="admin-users-actions">
          <button
            className="course-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            Back to Admin Dashboard
          </button>

          <button
            className="course-button"
            onClick={loadUsers}
            disabled={loading}
          >
            Refresh Users
          </button>
        </div>
      </div>

      {message && <p className="admin-success-message">{message}</p>}
      {error && <p className="admin-error-message">{error}</p>}

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <>
          <div className="admin-users-summary">
            <h3>Total Registered Users: {users.length}</h3>
          </div>

          {users.length === 0 ? (
            <p>No registered users found.</p>
          ) : (
            <div className="admin-users-table-wrapper">
              <table className="admin-users-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Registered On</th>
                    <th>Manage Role</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.full_name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`admin-role-badge ${user.role}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <select
                          value={user.role}
                          disabled={updatingUserId === user.id}
                          onChange={(event) =>
                            handleRoleChange(
                              user.id,
                              event.target.value as "admin" | "student"
                            )
                          }
                        >
                          <option value="student">Student</option>
                          <option value="admin">Admin</option>
                        </select>

                        {updatingUserId === user.id && (
                          <small>Updating...</small>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </main>
  );
}

export default ManageUsers;
