
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getMyEnrollments,
  getCourseProgress,
} from "../services/api";

import type {
  Enrollment,
  CourseProgressSummary,
} from "../services/api";

function MyEnrollments() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courseProgress, setCourseProgress] = useState<
    Record<number, CourseProgressSummary | null>
  >({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getMyEnrollments();
        const enrolledCourses = result.enrollments;

        setEnrollments(enrolledCourses);

        // Fetch progress for every enrolled course.
        const progressResults = await Promise.all(
          enrolledCourses.map(async (enrollment) => {
            try {
              const result = await getCourseProgress(
                enrollment.course_id
              );

              return {
                courseId: enrollment.course_id,
                progress: result.progress,
              };
            } catch (err) {
              console.error(
                `Unable to load progress for course ${enrollment.course_id}:`,
                err
              );

              return {
                courseId: enrollment.course_id,
                progress: null,
              };
            }
          })
        );

        const progressMap: Record<
          number,
          CourseProgressSummary | null
        > = {};

        progressResults.forEach((item) => {
          progressMap[item.courseId] = item.progress;
        });

        setCourseProgress(progressMap);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load enrolled courses."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEnrollments();
  }, []);

  if (loading) {
    return (
      <div className="enrollment-message">
        <div className="enrollment-loader"></div>
        <h2>Loading Your Courses...</h2>
        <p>Please wait while we fetch your enrolled courses.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="enrollment-message">
        <h2>Unable to Load Courses</h2>
        <p className="enrollment-error">{error}</p>
        <Link to="/" className="enrollment-button">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="enrollments-page">
      <header className="enrollments-header">
        <span className="section-label">YOUR LEARNING JOURNEY</span>
        <h1>My Enrolled Courses</h1>
        <p>Continue learning and build your skills with DevLearn.</p>

        <div className="enrollment-total">
          <span>Total Enrolled Courses</span>
          <strong>{enrollments.length}</strong>
        </div>
      </header>

      <main className="enrollments-content">
        {enrollments.length === 0 ? (
          <div className="enrollment-empty">
            <div className="enrollment-empty-icon">📚</div>
            <h2>No Enrolled Courses Yet</h2>
            <p>
              You have not enrolled in any courses. Explore our
              courses and start your learning journey!
            </p>
            <Link to="/courses" className="enrollment-button">
              Explore Courses
            </Link>
          </div>
        ) : (
          <div className="enrollment-grid">
            {enrollments.map((enrollment) => {
              const progress = courseProgress[enrollment.course_id];

              return (
                <article
                  key={enrollment.enrollment_id || enrollment.id}
                  className="enrollment-card"
                >
                  <div className="enrollment-card-banner">
                    <span>
                      {enrollment.category || "DevLearn Course"}
                    </span>
                  </div>

                  <div className="enrollment-card-body">
                    <div className="enrollment-card-heading">
                      <h2>{enrollment.title}</h2>
                      <span className="enrollment-status">
                        {enrollment.status}
                      </span>
                    </div>

                    <p className="enrollment-description">
                      {enrollment.description ||
                        "No description available."}
                    </p>

                    <div className="enrollment-details">
                      <div>
                        <span>Category</span>
                        <strong>
                          {enrollment.category || "General"}
                        </strong>
                      </div>

                      <div>
                        <span>Level</span>
                        <strong>
                          {enrollment.level || "All Levels"}
                        </strong>
                      </div>

                      <div>
                        <span>Price</span>
                        <strong>
                          {Number(enrollment.price) === 0
                            ? "Free"
                            : `₹${enrollment.price}`}
                        </strong>
                      </div>

                      <div>
                        <span>Enrolled On</span>
                        <strong>
                          {new Date(
                            enrollment.enrolled_at
                          ).toLocaleDateString()}
                        </strong>
                      </div>
                    </div>

                    {/* Course Learning Progress */}
                    <div className="my-course-progress">
                      <h3>Learning Progress</h3>

                      {progress ? (
                        <>
                          <div className="my-course-progress-info">
                            <span>
                              {progress.completedLessons} of{" "}
                              {progress.totalLessons} lessons completed
                            </span>

                            <strong>
                              {progress.completionPercentage}%
                            </strong>
                          </div>

                          <div className="my-course-progress-bar">
                            <div
                              className="my-course-progress-fill"
                              style={{
                                width: `${progress.completionPercentage}%`,
                              }}
                            ></div>
                          </div>

                          <p className="my-course-pending">
                            {progress.pendingLessons} lessons remaining
                          </p>

                          {progress.completionPercentage === 100 && (
                            <p className="my-course-completed">
                              🎉 Congratulations! Course completed.
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="my-course-progress-unavailable">
                          Progress is currently unavailable.
                        </p>
                      )}
                    </div>

                    <Link
                      to={`/courses/${enrollment.course_id}`}
                      className="enrollment-view-button"
                    >
                      Continue Learning →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyEnrollments;
