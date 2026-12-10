
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAdminEnrollments,
  updateAdminEnrollmentStatus,
  deleteAdminEnrollment,
} from "../services/api";

import type { AdminEnrollment } from "../services/api";

function AdminEnrollments() {
  const navigate = useNavigate();

  const [enrollments, setEnrollments] = useState<AdminEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);

  const loadEnrollments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminEnrollments();
      setEnrollments(result.enrollments);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load enrollments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  const handleStatusChange = async (
    enrollmentId: number,
    status: string
  ) => {
    try {
      setProcessingId(enrollmentId);
      setError("");
      setSuccess("");

      await updateAdminEnrollmentStatus(enrollmentId, status);

      setEnrollments((previous) =>
        previous.map((enrollment) =>
          enrollment.enrollment_id === enrollmentId
            ? { ...enrollment, status }
            : enrollment
        )
      );

      setSuccess("Enrollment status updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update enrollment status."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (enrollmentId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this enrollment?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(enrollmentId);
      setError("");
      setSuccess("");

      await deleteAdminEnrollment(enrollmentId);

      setEnrollments((previous) =>
        previous.filter(
          (enrollment) => enrollment.enrollment_id !== enrollmentId
        )
      );

      setSuccess("Enrollment deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete enrollment."
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <main className="page-content">
        <p>Loading student enrollments...</p>
      </main>
    );
  }

  if (error && enrollments.length === 0) {
    return (
      <main className="page-content">
        <h2>Admin Enrollment Management</h2>
        <p className="admin-enrollments-error">{error}</p>

        <button className="course-button" onClick={loadEnrollments}>
          Try Again
        </button>
      </main>
    );
  }

  return (
    <main className="page-content admin-enrollments-page">
      <div className="admin-enrollments-header">
        <div>
          <span className="section-label">
            DEVLEARN ADMINISTRATION
          </span>

          <h1>Enrollment Management</h1>

          <p>
            View and manage all students and their course enrollments.
          </p>
        </div>

        <div className="admin-enrollments-header-actions">
          <button
            className="course-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            Back to Dashboard
          </button>

          <button className="course-button" onClick={loadEnrollments}>
            Refresh Enrollments
          </button>
        </div>
      </div>

      {error && (
        <p className="admin-enrollments-error">{error}</p>
      )}

      {success && (
        <p className="admin-enrollments-success">{success}</p>
      )}

      <section className="admin-enrollments-summary">
        <div className="admin-enrollments-summary-card">
          <h3>Total Enrollments</h3>
          <p>{enrollments.length}</p>
        </div>
      </section>

      {enrollments.length === 0 ? (
        <div className="admin-enrollments-empty">
          <h3>No Enrollments Found</h3>
          <p>There are currently no student enrollments.</p>
        </div>
      ) : (
        <div className="admin-enrollments-table-container">
          <table className="admin-enrollments-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student Name</th>
                <th>Student Email</th>
                <th>Course</th>
                <th>Category</th>
                <th>Level</th>
                <th>Price</th>
                <th>Enrolled Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {enrollments.map((enrollment) => (
                <tr key={enrollment.enrollment_id}>
                  <td>{enrollment.enrollment_id}</td>
                  <td>{enrollment.student_name}</td>
                  <td>{enrollment.student_email}</td>
                  <td>{enrollment.course_title}</td>
                  <td>{enrollment.category || "N/A"}</td>
                  <td>{enrollment.level || "N/A"}</td>

                  <td>
                    ₹{Number(enrollment.price).toFixed(2)}
                  </td>

                  <td>
                    {new Date(
                      enrollment.enrolled_at
                    ).toLocaleDateString("en-IN")}
                  </td>

                  <td>
                    <select
                      value={enrollment.status}
                      disabled={processingId === enrollment.enrollment_id}
                      onChange={(event) =>
                        handleStatusChange(
                          enrollment.enrollment_id,
                          event.target.value
                        )
                      }
                    >
                      <option value="Enrolled">Enrolled</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>

                  <td>
                    <button
                      className="admin-course-delete-button"
                      disabled={processingId === enrollment.enrollment_id}
                      onClick={() =>
                        handleDelete(enrollment.enrollment_id)
                      }
                    >
                      {processingId === enrollment.enrollment_id
                        ? "Processing..."
                        : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default AdminEnrollments;
