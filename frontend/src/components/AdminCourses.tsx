
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAdminCourses,
  updateCoursePublishStatus,
  deleteAdminCourse,
} from "../services/api";

import type { AdminCourse } from "../services/api";

const AdminCourses = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminCourses();
      setCourses(result.courses);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handlePublishToggle = async (course: AdminCourse) => {
    try {
      setProcessingId(course.id);
      setError("");
      setSuccess("");

      const result = await updateCoursePublishStatus(
        course.id,
        !course.is_published
      );

      setCourses((currentCourses) =>
        currentCourses.map((item) =>
          item.id === course.id
            ? result.course
              ? { ...item, ...result.course }
              : { ...item, is_published: !item.is_published }
            : item
        )
      );

      setSuccess(result.message || "Course status updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update course."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (course: AdminCourse) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setProcessingId(course.id);
      setError("");
      setSuccess("");

      const result = await deleteAdminCourse(course.id);

      setCourses((currentCourses) =>
        currentCourses.filter((item) => item.id !== course.id)
      );

      setSuccess(result.message || "Course deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete course."
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-courses-page">
        <p>Loading courses...</p>
      </div>
    );
  }

  return (
    <div className="admin-courses-page">
      <div className="admin-courses-header">
        <div>
          <h1>Manage Courses</h1>
          <p>View and manage all courses on DevLearn.</p>
        </div>

        <div className="admin-courses-header-actions">
          <button onClick={() => navigate("/admin-dashboard")}>
            Back to Dashboard
          </button>

          <button onClick={fetchCourses}>
            Refresh Courses
          </button>
        </div>
      </div>

      <div className="admin-courses-summary">
        <div className="admin-courses-summary-card">
          <h3>Total Courses</h3>
          <p>{courses.length}</p>
        </div>

        <div className="admin-courses-summary-card">
          <h3>Published</h3>
          <p>
            {courses.filter((course) => course.is_published).length}
          </p>
        </div>

        <div className="admin-courses-summary-card">
          <h3>Unpublished</h3>
          <p>
            {courses.filter((course) => !course.is_published).length}
          </p>
        </div>
      </div>

      {error && (
        <div className="admin-courses-error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-courses-success">
          {success}
        </div>
      )}

      {courses.length === 0 ? (
        <div className="admin-courses-empty">
          <h3>No courses found</h3>
          <p>There are currently no courses available.</p>
        </div>
      ) : (
        <div className="admin-courses-table-container">
          <table className="admin-courses-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Course</th>
                <th>Category</th>
                <th>Level</th>
                <th>Instructor</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {courses.map((course) => (
                <tr key={course.id}>
                  <td>{course.id}</td>

                  <td>
                    <strong>{course.title}</strong>
                  </td>

                  <td>{course.category || "N/A"}</td>

                  <td>{course.level || "N/A"}</td>

                  <td>
                    <div>{course.instructor_name || "Unknown"}</div>
                    <small>{course.instructor_email || "N/A"}</small>
                  </td>

                  <td>₹{Number(course.price).toFixed(2)}</td>

                  <td>
                    <span
                      className={
                        course.is_published
                          ? "admin-course-status published"
                          : "admin-course-status unpublished"
                      }
                    >
                      {course.is_published ? "Published" : "Unpublished"}
                    </span>
                  </td>

                  <td>
                    <div className="admin-course-actions">
                      <button
                        disabled={processingId === course.id}
                        onClick={() => handlePublishToggle(course)}
                      >
                        {processingId === course.id
                          ? "Please wait..."
                          : course.is_published
                            ? "Unpublish"
                            : "Publish"}
                      </button>

                      <button
                        className="admin-course-delete-button"
                        disabled={processingId === course.id}
                        onClick={() => handleDelete(course)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCourses;
