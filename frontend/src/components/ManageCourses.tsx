
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAdminCourses } from "../services/api";
import type { AdminCourse } from "../services/api";

function ManageCourses() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCourses = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  return (
    <main className="page-content admin-courses-page">
      <div className="admin-courses-header">
        <div>
          <span className="section-label">DEVLEARN ADMINISTRATION</span>
          <h1>Manage Courses</h1>
          <p>View and manage all courses on the DevLearn platform.</p>
        </div>

        <div className="admin-courses-actions">
          <button
            className="course-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            Back to Admin Dashboard
          </button>

          <button
            className="course-button"
            onClick={loadCourses}
            disabled={loading}
          >
            Refresh Courses
          </button>
        </div>
      </div>

      {error && <p className="admin-error-message">{error}</p>}

      {loading ? (
        <p>Loading courses...</p>
      ) : (
        <>
          <div className="admin-courses-summary">
            <h3>Total Courses: {courses.length}</h3>
          </div>

          {courses.length === 0 ? (
            <p>No courses found.</p>
          ) : (
            <div className="admin-courses-table-wrapper">
              <table className="admin-courses-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Course Title</th>
                    <th>Category</th>
                    <th>Level</th>
                    <th>Instructor</th>
                    <th>Price</th>
                    <th>Publication Status</th>
                  </tr>
                </thead>

                <tbody>
                  {courses.map((course) => (
                    <tr key={course.id}>
                      <td>{course.id}</td>
                      <td>{course.title}</td>
                      <td>{course.category || "Not specified"}</td>
                      <td>{course.level || "Not specified"}</td>
                      <td>
                        {course.instructor_name || "No instructor"}
                        {course.instructor_email && (
                          <small>{course.instructor_email}</small>
                        )}
                      </td>
                      <td>₹{Number(course.price).toFixed(2)}</td>
                      <td>
                        <span
                          className={`admin-course-status ${
                            course.is_published ? "published" : "unpublished"
                          }`}
                        >
                          {course.is_published ? "Published" : "Unpublished"}
                        </span>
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

export default ManageCourses;
