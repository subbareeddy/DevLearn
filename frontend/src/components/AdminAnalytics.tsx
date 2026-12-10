
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getAdminAnalytics } from "../services/api";

import type { AdminAnalytics as AdminAnalyticsData } from "../services/api";

function AdminAnalytics() {
  const navigate = useNavigate();

  const [analytics, setAnalytics] =
    useState<AdminAnalyticsData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminAnalytics();
      setAnalytics(result.analytics);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <main className="page-content">
        <p>Loading admin analytics...</p>
      </main>
    );
  }

  if (error || !analytics) {
    return (
      <main className="page-content">
        <h2>Admin Analytics</h2>
        <p className="admin-analytics-error">
          {error || "Analytics data is unavailable."}
        </p>
        <button className="course-button" onClick={loadAnalytics}>
          Try Again
        </button>
      </main>
    );
  }

  const maxRegistrations = Math.max(
    ...analytics.monthlyRegistrations.map((item) => item.total_users),
    1
  );

  const maxEnrollments = Math.max(
    ...analytics.monthlyEnrollments.map(
      (item) => item.total_enrollments
    ),
    1
  );

  const maxPopularCourses = Math.max(
    ...analytics.popularCourses.map(
      (item) => item.total_enrollments
    ),
    1
  );

  const totalRegistrations = analytics.monthlyRegistrations.reduce(
    (sum, item) => sum + item.total_users,
    0
  );

  const totalMonthlyEnrollments = analytics.monthlyEnrollments.reduce(
    (sum, item) => sum + item.total_enrollments,
    0
  );

  const totalEnrollments = analytics.enrollmentStatuses.reduce(
    (sum, item) => sum + item.total,
    0
  );

  return (
    <main className="page-content admin-analytics-page">
      <div className="admin-analytics-header">
        <div>
          <span className="section-label">
            DEVLEARN ADMINISTRATION
          </span>

          <h1>Analytics and Reports</h1>

          <p>
            Understand registrations, course popularity, and
            enrollment activity.
          </p>
        </div>

        <div className="admin-analytics-actions">
          <button
            className="course-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            Back to Dashboard
          </button>

          <button className="course-button" onClick={loadAnalytics}>
            Refresh Analytics
          </button>
        </div>
      </div>

      <section className="admin-analytics-summary">
        <div className="admin-analytics-card">
          <h3>Registrations (6 months)</h3>
          <p>{totalRegistrations}</p>
        </div>

        <div className="admin-analytics-card">
          <h3>Enrollments (6 months)</h3>
          <p>{totalMonthlyEnrollments}</p>
        </div>

        <div className="admin-analytics-card">
          <h3>Total Enrollments by Status</h3>
          <p>{totalEnrollments}</p>
        </div>
      </section>

      <section className="admin-analytics-grid">
        <div className="admin-analytics-panel">
          <h2>Monthly User Registrations</h2>

          {analytics.monthlyRegistrations.length === 0 ? (
            <p>No registration data available.</p>
          ) : (
            <div className="analytics-bars">
              {analytics.monthlyRegistrations.map((item) => (
                <div className="analytics-bar-row" key={item.month}>
                  <span>{item.month}</span>

                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill"
                      style={{
                        width: `${
                          (item.total_users / maxRegistrations) * 100
                        }%`,
                      }}
                    />
                  </div>

                  <strong>{item.total_users}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-analytics-panel">
          <h2>Monthly Course Enrollments</h2>

          {analytics.monthlyEnrollments.length === 0 ? (
            <p>No enrollment data available.</p>
          ) : (
            <div className="analytics-bars">
              {analytics.monthlyEnrollments.map((item) => (
                <div className="analytics-bar-row" key={item.month}>
                  <span>{item.month}</span>

                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill enrollment-bar"
                      style={{
                        width: `${
                          (item.total_enrollments / maxEnrollments) *
                          100
                        }%`,
                      }}
                    />
                  </div>

                  <strong>{item.total_enrollments}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-analytics-panel">
          <h2>Top 5 Popular Courses</h2>

          {analytics.popularCourses.length === 0 ? (
            <p>No course data available.</p>
          ) : (
            <div className="analytics-bars">
              {analytics.popularCourses.map((course) => (
                <div
                  className="analytics-bar-row popular-course-row"
                  key={course.course_id}
                >
                  <span title={course.course_title}>
                    {course.course_title}
                  </span>

                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill popular-bar"
                      style={{
                        width: `${
                          (course.total_enrollments /
                            maxPopularCourses) *
                          100
                        }%`,
                      }}
                    />
                  </div>

                  <strong>{course.total_enrollments}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-analytics-panel">
          <h2>Enrollment Status Statistics</h2>

          {analytics.enrollmentStatuses.length === 0 ? (
            <p>No enrollment status data available.</p>
          ) : (
            <div className="analytics-status-list">
              {analytics.enrollmentStatuses.map((item) => (
                <div
                  className="analytics-status-item"
                  key={item.status}
                >
                  <span>{item.status}</span>
                  <strong>{item.total}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default AdminAnalytics;
