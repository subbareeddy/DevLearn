
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

import {
  getCourseById,
  checkEnrollment,
  enrollInCourse,
  getCourseLessons,
  getCourseProgress,
  generateCertificate,
  getMyCertificates,
  checkWishlist,
  addToWishlist,
  removeFromWishlist,
  getMyProfile,
} from "../services/api";

import type {
  Course,
  Lesson,
  CourseProgressSummary,
  LessonProgressItem,
} from "../services/api";

import CourseReviews from "./CourseReviews";

function CourseDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEnrolled, setIsEnrolled] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [enrollmentLoading, setEnrollmentLoading] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollmentMessage, setEnrollmentMessage] = useState("");
  const [enrollmentError, setEnrollmentError] = useState("");

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [lessonsLoading, setLessonsLoading] = useState(false);
  const [lessonsError, setLessonsError] = useState("");

  // Course progress states
  const [courseProgress, setCourseProgress] =
    useState<CourseProgressSummary | null>(null);

  const [lessonProgress, setLessonProgress] =
    useState<LessonProgressItem[]>([]);

  // Certificate states
  const [generatingCertificate, setGeneratingCertificate] =
    useState(false);
  const [certificateMessage, setCertificateMessage] = useState("");
  const [certificateError, setCertificateError] = useState("");

  // Wishlist states
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState("");
  const [wishlistError, setWishlistError] = useState("");

  const fetchProgress = async (courseId: number) => {
    try {
      const result = await getCourseProgress(courseId);

      setCourseProgress(result.progress);
      setLessonProgress(result.lessons);
    } catch (err) {
      console.error("Unable to load course progress:", err);
      setCourseProgress(null);
      setLessonProgress([]);
    }
  };

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        setError("");
        setEnrollmentError("");
        setEnrollmentMessage("");
        setCertificateError("");
        setCertificateMessage("");
        setIsEnrolled(false);
        setUserRole("");
        setLessons([]);
        setLessonsError("");
        setCourseProgress(null);
        setLessonProgress([]);
        setIsInWishlist(false);
        setWishlistMessage("");
        setWishlistError("");

        if (!id || !/^\d+$/.test(id)) {
          throw new Error("Invalid course ID.");
        }

        const result = await getCourseById(Number(id));
        setCourse(result.course);

        const token = localStorage.getItem("devlearn_token");

        if (token) {
          // Fetch logged-in user's role
          try {
            const profile = await getMyProfile();
            setUserRole(profile.user?.role || "");
          } catch (err) {
            console.error("Unable to fetch user role:", err);
            setUserRole("");
          }

          // Fetch course lessons
          try {
            setLessonsLoading(true);

            const lessonsResult = await getCourseLessons(Number(id));

            setLessons(lessonsResult.lessons);
          } catch (err) {
            setLessons([]);
            setLessonsError(
              err instanceof Error
                ? err.message
                : "Unable to load course lessons."
            );
          } finally {
            setLessonsLoading(false);
          }

          // Check enrollment status
          try {
            setEnrollmentLoading(true);

            const enrollmentResult = await checkEnrollment(Number(id));

            setIsEnrolled(enrollmentResult.isEnrolled);
          } catch (err) {
            setEnrollmentError(
              err instanceof Error
                ? err.message
                : "Unable to check enrollment status."
            );
          } finally {
            setEnrollmentLoading(false);
          }

          // Fetch course progress
          await fetchProgress(Number(id));

          // Check wishlist status
          try {
            const wishlistResult = await checkWishlist(Number(id));
            setIsInWishlist(wishlistResult.isInWishlist);
          } catch (err) {
            console.error("Unable to check wishlist:", err);
            setWishlistError(
              err instanceof Error
                ? err.message
                : "Unable to check wishlist status."
            );
          }
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load course details."
        );
        setCourse(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id]);

  // Add or remove course from wishlist
  const handleToggleWishlist = async () => {
    const token = localStorage.getItem("devlearn_token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!course) return;

    try {
      setWishlistLoading(true);
      setWishlistError("");
      setWishlistMessage("");

      if (isInWishlist) {
        const result = await removeFromWishlist(course.id);

        setIsInWishlist(false);
        setWishlistMessage(
          result.message || "Course removed from wishlist."
        );
      } else {
        const result = await addToWishlist(course.id);

        setIsInWishlist(true);
        setWishlistMessage(
          result.message || "Course added to wishlist successfully!"
        );
      }
    } catch (err) {
      setWishlistError(
        err instanceof Error
          ? err.message
          : "Unable to update wishlist."
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleEnroll = async () => {
    const token = localStorage.getItem("devlearn_token");

    if (!token) {
      setEnrollmentError("Please log in before enrolling in a course.");
      return;
    }

    if (!course) return;

    try {
      setEnrolling(true);
      setEnrollmentError("");
      setEnrollmentMessage("");

      const result = await enrollInCourse(course.id);

      setIsEnrolled(true);

      setEnrollmentMessage(
        result.message || "Course enrollment successful!"
      );

      // Load lessons after successful enrollment
      try {
        setLessonsLoading(true);
        setLessonsError("");

        const lessonsResult = await getCourseLessons(course.id);

        setLessons(lessonsResult.lessons);

        // Load course progress
        await fetchProgress(course.id);
      } catch (err) {
        setLessonsError(
          err instanceof Error
            ? err.message
            : "Unable to load course lessons."
        );
      } finally {
        setLessonsLoading(false);
      }
    } catch (err) {
      setEnrollmentError(
        err instanceof Error
          ? err.message
          : "Unable to enroll in course."
      );
    } finally {
      setEnrolling(false);
    }
  };

  // Generate Certificate
  const handleGenerateCertificate = async () => {
    if (!course) return;

    try {
      setGeneratingCertificate(true);
      setCertificateError("");
      setCertificateMessage("");

      await generateCertificate(course.id);

      const result = await getMyCertificates();

      const certificate = result.certificates.find(
        (item) => item.course_id === course.id
      );

      if (certificate) {
        setCertificateMessage("Your certificate is ready!");

        navigate(`/certificates/${certificate.id}`);
      } else {
        setCertificateError(
          "Certificate was generated, but could not be found. Please refresh My Certificates."
        );
      }
    } catch (err) {
      setCertificateError(
        err instanceof Error
          ? err.message
          : "Unable to generate certificate."
      );
    } finally {
      setGeneratingCertificate(false);
    }
  };

  if (loading) {
    return (
      <div className="course-details-message">
        <div className="enrollment-loader"></div>
        <h2>Loading Course Details...</h2>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="course-details-message">
        <h2>Course Not Found</h2>
        <p>{error || "This course is not available."}</p>

        <Link to="/courses" className="details-back-button">
          Back to Courses
        </Link>
      </div>
    );
  }

  const isLoggedIn = Boolean(
    localStorage.getItem("devlearn_token")
  );

  const isCourseCompleted =
    Boolean(courseProgress) &&
    courseProgress!.totalLessons > 0 &&
    courseProgress!.completionPercentage === 100;

  return (
    <div className="course-details-page">
      <main className="course-details-container">
        <Link to="/courses" className="course-details-back">
          ← Back to Courses
        </Link>

        <article className="course-details-card">
          {course.thumbnail_url ? (
            <img
              src={course.thumbnail_url}
              alt={course.title}
              className="course-details-image"
            />
          ) : (
            <div className="course-details-banner">
              <span>{course.category || "DevLearn Course"}</span>
            </div>
          )}

          <div className="course-details-content">
            <div className="course-details-top">
              <span className="course-details-category">
                {course.category || "General"}
              </span>

              <span className="course-details-published">
                {course.is_published ? "Published" : "Unpublished"}
              </span>
            </div>

            <h1>{course.title}</h1>

            <p className="course-details-description">
              {course.description || "No description available."}
            </p>

            <div className="course-details-info">
              <div>
                <span>Course Level</span>
                <strong>{course.level || "All Levels"}</strong>
              </div>

              <div>
                <span>Course Price</span>
                <strong>
                  {Number(course.price) === 0
                    ? "Free"
                    : `₹${course.price}`}
                </strong>
              </div>

              <div>
                <span>Course ID</span>
                <strong>#{course.id}</strong>
              </div>
            </div>

            {/* Wishlist Button */}
            <section className="course-wishlist-section">
              <button
                type="button"
                onClick={handleToggleWishlist}
                disabled={wishlistLoading}
                className={
                  isInWishlist
                    ? "course-wishlist-button wishlisted"
                    : "course-wishlist-button"
                }
              >
                {wishlistLoading
                  ? "Updating Wishlist..."
                  : isInWishlist
                    ? "♥ Remove from Wishlist"
                    : "♡ Add to Wishlist"}
              </button>

              {wishlistMessage && (
                <p className="wishlist-message">
                  {wishlistMessage}
                </p>
              )}

              {wishlistError && (
                <p className="wishlist-error">
                  {wishlistError}
                </p>
              )}
            </section>

            {/* Admin-only Add Lesson Button */}
            {isLoggedIn && userRole === "admin" && (
              <div className="course-manage-lessons">
                <Link
                  to={`/courses/${course.id}/create-lesson`}
                  className="add-lesson-button"
                >
                  + Add Lesson
                </Link>
              </div>
            )}

            {/* Enrollment Section */}
            <section className="course-enrollment-section">
              <h2>Start Learning Today</h2>

              <p>
                Enroll in this course and take the next step
                in your learning journey.
              </p>

              {enrollmentLoading ? (
                <p className="enrollment-checking">
                  Checking enrollment status...
                </p>
              ) : isEnrolled ? (
                <div className="already-enrolled">
                  <strong>✓ Already Enrolled!</strong>

                  <p>
                    You have successfully enrolled in this course.
                  </p>

                  <Link
                    to="/my-enrollments"
                    className="enrollment-my-courses"
                  >
                    Go to My Courses
                  </Link>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="course-enroll-button"
                >
                  {enrolling ? "Enrolling..." : "Enroll Now"}
                </button>
              )}

              {enrollmentMessage && (
                <p className="course-enrollment-success">
                  {enrollmentMessage}
                </p>
              )}

              {enrollmentError && (
                <p className="course-enrollment-error">
                  {enrollmentError}
                </p>
              )}
            </section>

            {/* Course Progress Section */}
            {courseProgress && (
              <section className="course-progress-section">
                <h2>Your Learning Progress</h2>

                <div className="course-progress-summary">
                  <div>
                    <span>Total Lessons</span>
                    <strong>{courseProgress.totalLessons}</strong>
                  </div>

                  <div>
                    <span>Completed</span>
                    <strong>{courseProgress.completedLessons}</strong>
                  </div>

                  <div>
                    <span>Pending</span>
                    <strong>{courseProgress.pendingLessons}</strong>
                  </div>

                  <div>
                    <span>Progress</span>
                    <strong>
                      {courseProgress.completionPercentage}%
                    </strong>
                  </div>
                </div>

                <div className="course-progress-bar">
                  <div
                    className="course-progress-fill"
                    style={{
                      width: `${courseProgress.completionPercentage}%`,
                    }}
                  ></div>
                </div>

                <p>
                  You have completed{" "}
                  {courseProgress.completedLessons} out of{" "}
                  {courseProgress.totalLessons} lessons.
                </p>

                {/* Generate Certificate Button */}
                {isEnrolled && isCourseCompleted && (
                  <div className="course-certificate-section">
                    <h3>🏆 Congratulations!</h3>

                    <p>
                      You have completed all the published lessons
                      in this course.
                    </p>

                    <button
                      type="button"
                      onClick={handleGenerateCertificate}
                      disabled={generatingCertificate}
                      className="generate-certificate-button"
                    >
                      {generatingCertificate
                        ? "Generating Certificate..."
                        : "🏆 Generate Certificate"}
                    </button>

                    {certificateMessage && (
                      <p className="course-certificate-success">
                        {certificateMessage}
                      </p>
                    )}

                    {certificateError && (
                      <p className="course-certificate-error">
                        {certificateError}
                      </p>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Course Lessons Section */}
            <section className="course-lessons-section">
              <h2>Course Lessons</h2>

              {!isLoggedIn ? (
                <p>
                  Please log in and enroll in this course to access lessons.
                </p>
              ) : lessonsLoading ? (
                <p>Loading lessons...</p>
              ) : lessonsError ? (
                <p>{lessonsError}</p>
              ) : lessons.length === 0 ? (
                <p>No lessons are available for this course yet.</p>
              ) : (
                <div className="course-lessons-list">
                  {lessons.map((lesson) => {
                    const progress = lessonProgress.find(
                      (item) => item.lesson_id === lesson.id
                    );

                    const isCompleted = progress?.is_completed ?? false;

                    return (
                      <div
                        className="course-lesson-item"
                        key={lesson.id}
                      >
                        <div>
                          <span>
                            Lesson {lesson.lesson_order}
                          </span>

                          <h3>
                            <Link
                              to={`/lessons/${lesson.id}`}
                              className="course-lesson-title-link"
                            >
                              {lesson.title}
                            </Link>
                          </h3>

                          <p>
                            {lesson.description ||
                              "No description available."}
                          </p>
                        </div>

                        <div className="course-lesson-status">
                          <span>
                            {lesson.duration_minutes} minutes
                          </span>

                          {isCompleted ? (
                            <strong className="lesson-status-completed">
                              ✓ Completed
                            </strong>
                          ) : (
                            <strong className="lesson-status-pending">
                              Pending
                            </strong>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Course Reviews and Ratings Section */}
            <CourseReviews
              courseId={course.id}
              isEnrolled={isEnrolled}
              isLoggedIn={isLoggedIn}
            />
          </div>
        </article>
      </main>
    </div>
  );
}

export default CourseDetails;
