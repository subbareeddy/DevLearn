
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getCategoryById,
  getAllCourses,
} from "../services/api";
import type {
  Category,
  Course,
} from "../services/api";

function CategoryDetails() {
  const { id } = useParams<{ id: string }>();

  const [category, setCategory] = useState<Category | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategoryDetails = async () => {
      try {
        setLoading(true);
        setError("");

        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
          throw new Error("Invalid category ID.");
        }

        const [categoryResult, coursesResult] = await Promise.all([
          getCategoryById(Number(id)),
          getAllCourses(),
        ]);

        setCategory(categoryResult.category);

        const categoryCourses = coursesResult.courses.filter(
          (course) => course.category === categoryResult.category.name
        );

        setCourses(categoryCourses);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load category details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryDetails();
  }, [id]);

  if (loading) {
    return (
      <main className="page-content">
        <p>Loading category details...</p>
      </main>
    );
  }

  if (error || !category) {
    return (
      <main className="page-content">
        <p className="error-message">
          {error || "Category not found."}
        </p>
        <Link to="/courses" className="primary-button">
          Back to Courses
        </Link>
      </main>
    );
  }

  return (
    <main className="page-content category-details-page">
      <Link to="/courses" className="category-back-link">
        ← Back to Courses
      </Link>

      <section className="category-details-header">
        <h1>{category.name}</h1>

        <p>
          {category.description || "Explore courses in this category."}
        </p>

        <span className="category-details-count">
          {courses.length} {courses.length === 1 ? "Course" : "Courses"}
        </span>
      </section>

      <section className="category-details-courses">
        <h2>Courses in {category.name}</h2>

        {courses.length === 0 ? (
          <p>No courses are currently available in this category.</p>
        ) : (
          <div className="courses-grid">
            {courses.map((course) => (
              <article className="course-card" key={course.id}>
                {course.thumbnail_url && (
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    className="course-thumbnail"
                  />
                )}

                <div className="course-card-content">
                  <h3>{course.title}</h3>

                  <p>
                    {course.description || "No description available."}
                  </p>

                  <p>
                    <strong>Level:</strong> {course.level}
                  </p>

                  <p>
                    <strong>Price:</strong> ₹{course.price}
                  </p>

                  <Link
                    to={`/courses/${course.id}`}
                    className="primary-button"
                  >
                    View Course
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default CategoryDetails;
