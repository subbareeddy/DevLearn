
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createCourse,
  getAllCategories,
} from "../services/api";
import type { Category } from "../services/api";

function CreateCourse() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [level, setLevel] = useState("Beginner");
  const [price, setPrice] = useState("0");
  const [isPublished, setIsPublished] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoryError("");

        const result = await getAllCategories();
        setCategories(result.categories);
      } catch (err) {
        setCategoryError(
          err instanceof Error
            ? err.message
            : "Unable to load categories."
        );
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please enter a course title.");
      return;
    }

    if (title.trim().length > 200) {
      setError("Course title cannot exceed 200 characters.");
      return;
    }

    if (!category) {
      setError("Please select a course category.");
      return;
    }

    if (!["Beginner", "Intermediate", "Advanced"].includes(level)) {
      setError("Please select a valid course level.");
      return;
    }

    const coursePrice = Number(price);

    if (
      price.trim() === "" ||
      !Number.isFinite(coursePrice) ||
      coursePrice < 0
    ) {
      setError("Please enter a valid course price (zero or greater).");
      return;
    }

    try {
      setLoading(true);

      const result = await createCourse({
        title: title.trim(),
        description: description.trim(),
        thumbnailUrl: thumbnailUrl.trim(),
        category,
        level,
        price: coursePrice,
        isPublished,
      });

      alert("Course created successfully!");
      navigate(`/courses/${result.course.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create course."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-course-page">
      <div className="create-course-header">
        <span className="section-label">SHARE YOUR KNOWLEDGE</span>
        <h1>Create a New Course</h1>
        <p>
          Build a course and help others learn new skills with DevLearn.
        </p>
      </div>

      <div className="create-course-card">
        <div className="create-course-card-heading">
          <h2>Course Information</h2>
          <p>Enter the details of your course below.</p>
        </div>

        {error && (
          <div className="create-course-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="create-course-field">
            <label htmlFor="course-title">Course Title *</label>
            <input
              id="course-title"
              type="text"
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Example: Complete React.js Course"
              required
            />
            <small>{title.length}/200 characters</small>
          </div>

          <div className="create-course-field">
            <label htmlFor="course-description">Description</label>
            <textarea
              id="course-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what students will learn in this course..."
              rows={5}
            />
          </div>

          <div className="create-course-field">
            <label htmlFor="thumbnail-url">Thumbnail Image URL</label>
            <input
              id="thumbnail-url"
              type="url"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="https://example.com/course-image.jpg"
            />
          </div>

          <div className="create-course-row">
            <div className="create-course-field">
              <label htmlFor="course-category">Category *</label>
              <select
                id="course-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                disabled={categoriesLoading || !!categoryError}
              >
                <option value="">
                  {categoriesLoading
                    ? "Loading Categories..."
                    : categoryError
                      ? "Categories Unavailable"
                      : "Select Category"}
                </option>

                {categories.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>

              {categoryError && (
                <small className="create-course-error">
                  {categoryError}
                </small>
              )}
            </div>

            <div className="create-course-field">
              <label htmlFor="course-level">Course Level *</label>
              <select
                id="course-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="create-course-field">
            <label htmlFor="course-price">Course Price (₹) *</label>
            <input
              id="course-price"
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
            <small>Enter 0 if your course is free.</small>
          </div>

          <div className="publish-course-option">
            <input
              id="publish-course"
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <label htmlFor="publish-course">
              <strong>Publish Course</strong>
              <span>Make this course available to students.</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || categoriesLoading || !!categoryError || categories.length === 0}
            className="create-course-submit"
          >
            {loading ? "Creating Course..." : "Create Course"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateCourse;
