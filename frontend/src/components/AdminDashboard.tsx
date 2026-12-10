
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getAdminDashboard } from "../services/api";
import type { AdminDashboardStatistics } from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [statistics, setStatistics] =
    useState<AdminDashboardStatistics | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminDashboard();

      setStatistics(result.statistics);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <main className="page-content">
        <p>Loading admin dashboard...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page-content">
        <h2>Admin Dashboard</h2>
        <p className="admin-error-message">{error}</p>

        <button className="course-button" onClick={loadDashboard}>
          Try Again
        </button>
      </main>
    );
  }

  if (!statistics) {
    return (
      <main className="page-content">
        <p>No dashboard statistics available.</p>
      </main>
    );
  }

  return (
    <main className="page-content admin-dashboard">
      <div className="admin-dashboard-header">
        <div>
          <span className="section-label">
            DEVLEARN ADMINISTRATION
          </span>

          <h1>Admin Dashboard</h1>

          <p>
            Welcome to the DevLearn administration panel.
            Monitor your platform activities here.
          </p>
        </div>

        <div className="admin-dashboard-actions">
          <button
            className="course-button"
            onClick={() => navigate("/admin/users")}
          >
            Manage Users
          </button>

          <button
            className="course-button"
            onClick={() => navigate("/admin/courses")}
          >
            Manage Courses
          </button>

          <button
            className="course-button"
            onClick={() => navigate("/admin/enrollments")}
          >
            Manage Enrollments
          </button>

          <button
  className="course-button"
  onClick={() => navigate("/admin/analytics")}
>
  View Analytics & Reports
</button>

          <button
            className="course-button"
            onClick={loadDashboard}
          >
            Refresh Statistics
          </button>
        </div>
      </div>

      <section className="admin-statistics-grid">
        <div className="admin-stat-card">
          <span className="admin-stat-icon">👥</span>
          <h3>Total Users</h3>
          <p>{statistics.total_users}</p>
          <span>Registered users</span>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">📚</span>
          <h3>Total Courses</h3>
          <p>{statistics.total_courses}</p>
          <span>Courses on platform</span>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">🎓</span>
          <h3>Total Enrollments</h3>
          <p>{statistics.total_enrollments}</p>
          <span>Student enrollments</span>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">📂</span>
          <h3>Total Categories</h3>
          <p>{statistics.total_categories}</p>
          <span>Available categories</span>
        </div>
      </section>
    </main>
  );
}

export default AdminDashboard;
