
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  getAllCourses,
  getAllCategories,
} from "../services/api";
import type {
  Course,
  Category,
} from "../services/api";

function CourseList() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAllCourses();
      setCourses(result.courses);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load courses"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      setCategoryError("");

      const result = await getAllCategories();
      setCategories(result.categories);
    } catch (err) {
      setCategoryError(
        err instanceof Error
          ? err.message
          : "Unable to load categories"
      );
    }
  };

  useEffect(() => {
    fetchCourses();
    fetchCategories();
  }, []);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setSelectedLevel("");
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "" ||
      course.category === selectedCategory;

    const matchesLevel =
      selectedLevel === "" ||
      course.level === selectedLevel;

    return matchesSearch && matchesCategory && matchesLevel;
  });

  // Find the category ID using the course category name
  const getCategoryId = (categoryName: string) => {
    return categories.find(
      (category) => category.name === categoryName
    )?.id;
  };

  if (loading) {
    return <p className="course-message">Loading courses...</p>;
  }

  if (error) {
    return (
      <div className="course-message">
        <p>{error}</p>
        <button className="course-button" onClick={fetchCourses}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="courses-section">
      <div className="courses-heading">
        <div>
          <span className="section-label">START LEARNING TODAY</span>
          <h2>Explore Our Courses</h2>
          <p>Choose a course and start building your skills.</p>
        </div>

        <span className="course-total">
          {courses.length} Courses
        </span>
      </div>

      {/* Search and Filters */}
      <div className="course-filters">
        <input
          type="text"
          placeholder="Search courses..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {/* Dynamic Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>

          {categories.map((category) => (
            <option key={category.id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          value={selectedLevel}
          onChange={(e) => setSelectedLevel(e.target.value)}
        >
          <option value="">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <button className="course-button" onClick={fetchCourses}>
          Refresh Courses
        </button>

        <button className="clear-button" onClick={clearFilters}>
          Clear Filters
        </button>
      </div>

      {categoryError && (
        <p className="course-message">
          Unable to load categories: {categoryError}
        </p>
      )}

      <p className="course-count">
        Showing {filteredCourses.length}{" "}
        {filteredCourses.length === 1 ? "course" : "courses"}
      </p>

      {/* Course Cards */}
      {courses.length === 0 ? (
        <p className="course-message">No courses available.</p>
      ) : filteredCourses.length === 0 ? (
        <p className="course-message">No matching courses found.</p>
      ) : (
        <div className="course-grid">
          {filteredCourses.map((course) => {
            const categoryId = course.category
              ? getCategoryId(course.category)
              : undefined;

            return (
              <article className="course-card" key={course.id}>
                {course.thumbnail_url ? (
                  <img
                    className="course-thumbnail"
                    src={course.thumbnail_url}
                    alt={course.title}
                  />
                ) : (
                  <div className="course-image-placeholder">
                    <span>{course.category || "DevLearn"}</span>
                  </div>
                )}

                <div className="course-card-content">
                  {categoryId ? (
                    <Link
                      to={`/categories/${categoryId}`}
                      className="course-category course-category-link"
                    >
                      {course.category}
                    </Link>
                  ) : (
                    <span className="course-category">
                      {course.category || "General"}
                    </span>
                  )}

                  <h3>{course.title}</h3>

                  <p className="course-description">
                    {course.description || "Start learning with this course."}
                  </p>

                  <div className="course-information">
                    <span>
                      Level: {course.level || "All Levels"}
                    </span>

                    <strong>
                      {Number(course.price) === 0
                        ? "Free"
                        : `₹${Number(course.price).toFixed(2)}`}
                    </strong>
                  </div>

                  <Link
                    to={`/courses/${course.id}`}
                    className="view-course-button"
                  >
                    View Course
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default CourseList;
