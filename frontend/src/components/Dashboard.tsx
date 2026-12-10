
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getMyProfile,
  getMyEnrollments,
  getCourseProgress,
  getCategoryStatistics,
} from "../services/api";

import type {
  CourseProgressSummary,
  CategoryStatistic,
} from "../services/api";

interface User {
  id: number;
  full_name: string;
  email: string;
}

interface Enrollment {
  id?: number;
  course_id: number;
  title?: string;
  category?: string | null;
  level?: string | null;
  status: string;
  enrolled_at: string;
}

function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courseProgress, setCourseProgress] = useState<
    Record<number, CourseProgressSummary | null>
  >({});
  const [categoryStatistics, setCategoryStatistics] = useState<
    CategoryStatistic[]
  >([]);
  const [categoryStatsError, setCategoryStatsError] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      const token = localStorage.getItem("devlearn_token");

      if (!token) {
        setError("Please log in to view your dashboard.");
        setLoading(false);
        return;
      }

      try {
        const [profileResult, enrollmentResult] = await Promise.all([
          getMyProfile(),
          getMyEnrollments(),
        ]);

        const enrolledCourses = enrollmentResult.enrollments;

        setUser(profileResult.user ?? null);
        setEnrollments(enrolledCourses);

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

        // Load category statistics.
        try {
          const categoryResult = await getCategoryStatistics();
          setCategoryStatistics(categoryResult.statistics);
        } catch (categoryError) {
          setCategoryStatsError(
            categoryError instanceof Error
              ? categoryError.message
              : "Unable to load category statistics."
          );
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  // Calculate overall learning progress.
  const availableProgress = Object.values(courseProgress).filter(
    (progress): progress is CourseProgressSummary =>
      progress !== null
  );

  const totalLessons = availableProgress.reduce(
    (total, progress) => total + progress.totalLessons,
    0
  );

  const completedLessons = availableProgress.reduce(
    (total, progress) => total + progress.completedLessons,
    0
  );

  const overallProgress =
    totalLessons === 0
      ? 0
      : Math.round((completedLessons / totalLessons) * 100);

  // Calculate category statistics.
  const totalCategories = categoryStatistics.length;

  const totalCategoryCourses = categoryStatistics.reduce(
    (total, category) => total + Number(category.course_count),
    0
  );

  const categoriesWithCourses = categoryStatistics.filter(
    (category) => Number(category.course_count) > 0
  ).length;

  const emptyCategories = totalCategories - categoriesWithCourses;

  if (loading) {
    return (
      <div className="dashboard-message">
        <div className="dashboard-loader"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-message">
        <h2>Dashboard Unavailable</h2>
        <p>{error}</p>
        <Link to="/login" className="dashboard-button">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <section className="dashboard-header">
        <span className="section-label">STUDENT DASHBOARD</span>

        <h1>Welcome back, {user?.full_name}!</h1>

        <p>
          Continue learning and make progress toward your goals.
        </p>
      </section>

      <main className="dashboard-content">
        {/* Dashboard Statistics */}
        <section className="dashboard-stats">
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon">📚</span>
            <div>
              <p>Enrolled Courses</p>
              <h2>{enrollments.length}</h2>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon">✅</span>
            <div>
              <p>Completed Lessons</p>
              <h2>{completedLessons}</h2>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon">📈</span>
            <div>
              <p>Overall Progress</p>
              <h2>{overallProgress}%</h2>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon">👤</span>
            <div>
              <p>Student Name</p>
              <h2>{user?.full_name}</h2>
            </div>
          </div>
        </section>

        {/* Category Statistics */}
        <section className="dashboard-category-statistics">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-label">COURSE CATEGORIES</span>
              <h2>Category Statistics</h2>
            </div>

            <Link
              to="/manage-categories"
              className="dashboard-text-link"
            >
              Manage Categories →
            </Link>
          </div>

          {categoryStatsError ? (
            <p className="dashboard-category-error">
              {categoryStatsError}
            </p>
          ) : (
            <>
              <div className="dashboard-category-grid">
                <div className="dashboard-category-stat-card">
                  <span>📂</span>
                  <p>Total Categories</p>
                  <h3>{totalCategories}</h3>
                </div>

                <div className="dashboard-category-stat-card">
                  <span>📚</span>
                  <p>Total Courses</p>
                  <h3>{totalCategoryCourses}</h3>
                </div>

                <div className="dashboard-category-stat-card">
                  <span>✅</span>
                  <p>Categories With Courses</p>
                  <h3>{categoriesWithCourses}</h3>
                </div>

                <div className="dashboard-category-stat-card">
                  <span>📭</span>
                  <p>Empty Categories</p>
                  <h3>{emptyCategories}</h3>
                </div>
              </div>

              <div className="dashboard-category-list">
                <h3>Courses by Category</h3>

                {categoryStatistics.length === 0 ? (
                  <p>No category statistics available.</p>
                ) : (
                  categoryStatistics.map((category) => (
                    <div
                      className="dashboard-category-row"
                      key={category.id}
                    >
                      <span>{category.name}</span>
                      <strong>
                        {category.course_count} courses
                      </strong>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </section>

        {/* Overall Learning Progress */}
        <section className="dashboard-overall-progress">
          <div className="dashboard-progress-heading">
            <div>
              <span className="section-label">YOUR ACHIEVEMENT</span>
              <h2>Overall Learning Progress</h2>
            </div>

            <strong>{overallProgress}%</strong>
          </div>

          <div className="dashboard-overall-progress-bar">
            <div
              className="dashboard-overall-progress-fill"
              style={{ width: `${overallProgress}%` }}
            ></div>
          </div>

          <p>
            You have completed {completedLessons} out of{" "}
            {totalLessons} lessons across your enrolled courses.
          </p>
        </section>

        {/* Account Information */}
        <section className="dashboard-account">
          <h2>Account Information</h2>

          <p>
            <strong>Name:</strong> {user?.full_name}
          </p>

          <p>
            <strong>Email:</strong> {user?.email}
          </p>

          <Link to="/profile" className="dashboard-text-link">
            View Full Profile →
          </Link>
        </section>

        {/* Enrolled Courses */}
        <section className="dashboard-courses">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-label">MY LEARNING</span>
              <h2>Recently Enrolled Courses</h2>
            </div>

            <Link to="/my-enrollments" className="dashboard-text-link">
              View All →
            </Link>
          </div>

          {enrollments.length === 0 ? (
            <div className="dashboard-empty">
              <h3>No enrolled courses yet</h3>
              <p>Explore courses and start learning today.</p>

              <Link to="/courses" className="dashboard-button">
                Explore Courses
              </Link>
            </div>
          ) : (
            <div className="dashboard-course-grid">
              {enrollments.slice(0, 3).map((enrollment) => {
                const progress = courseProgress[enrollment.course_id];

                return (
                  <div
                    className="dashboard-course-card"
                    key={enrollment.id ?? enrollment.course_id}
                  >
                    <span className="dashboard-course-icon">🎓</span>

                    <h3>{enrollment.title || "Course"}</h3>

                    <p>
                      {enrollment.category || "Programming"}
                    </p>

                    <span className="dashboard-course-status">
                      {enrollment.status}
                    </span>

                    <div className="dashboard-individual-progress">
                      <div className="dashboard-individual-progress-info">
                        <span>Course Progress</span>

                        <strong>
                          {progress
                            ? `${progress.completionPercentage}%`
                            : "Unavailable"}
                        </strong>
                      </div>

                      <div className="dashboard-individual-progress-bar">
                        <div
                          className="dashboard-individual-progress-fill"
                          style={{
                            width: `${
                              progress?.completionPercentage ?? 0
                            }%`,
                          }}
                        ></div>
                      </div>

                      {progress && (
                        <p>
                          {progress.completedLessons} of{" "}
                          {progress.totalLessons} lessons completed
                        </p>
                      )}
                    </div>

                    <Link
                      to={`/courses/${enrollment.course_id}`}
                      className="dashboard-course-link"
                    >
                      Continue Learning →
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section className="dashboard-quick-links">
          <h2>Quick Actions</h2>

          <div className="dashboard-action-grid">
            <Link to="/courses">Explore Courses</Link>
            <Link to="/my-enrollments">My Courses</Link>
            <Link to="/profile">My Profile</Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
