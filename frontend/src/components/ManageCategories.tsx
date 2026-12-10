
import { useCallback, useEffect, useState } from "react";

import {
  getAllCategories,
  getCategoryStatistics,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/api";

import type {
  Category,
  CategoryStatistic,
} from "../services/api";

function ManageCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [statistics, setStatistics] = useState<CategoryStatistic[]>([]);

  const [loading, setLoading] = useState(true);
  const [statisticsLoading, setStatisticsLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [statisticsError, setStatisticsError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  // Load all categories
  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAllCategories();
      setCategories(result.categories);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load category statistics
  const loadStatistics = useCallback(async () => {
    try {
      setStatisticsLoading(true);
      setStatisticsError("");

      const result = await getCategoryStatistics();
      setStatistics(result.statistics);
    } catch (err) {
      setStatisticsError(
        err instanceof Error
          ? err.message
          : "Unable to load category statistics."
      );
    } finally {
      setStatisticsLoading(false);
    }
  }, []);

  // Load data when page opens
  useEffect(() => {
    loadCategories();
    loadStatistics();
  }, [loadCategories, loadStatistics]);

  // Calculate total courses
  const totalCourses = statistics.reduce(
    (total, category) => total + Number(category.course_count),
    0
  );

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
  };

  // Add or update category
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      if (editingId !== null) {
        const result = await updateCategory(
          editingId,
          name.trim(),
          description.trim()
        );

        setMessage(
          result.message || "Category updated successfully."
        );
      } else {
        const result = await createCategory(
          name.trim(),
          description.trim()
        );

        setMessage(
          result.message || "Category created successfully."
        );
      }

      resetForm();

      await Promise.all([
        loadCategories(),
        loadStatistics(),
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit category
  const handleEdit = (category: Category) => {
    setEditingId(category.id);
    setName(category.name);
    setDescription(category.description || "");
    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete category
  const handleDelete = async (category: Category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const result = await deleteCategory(category.id);

      setMessage(
        result.message || "Category deleted successfully."
      );

      if (editingId === category.id) {
        resetForm();
      }

      await Promise.all([
        loadCategories(),
        loadStatistics(),
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete category."
      );
    }
  };

  // Get course count for a category
  const getCourseCount = (categoryId: number) => {
    const categoryStatistic = statistics.find(
      (item) => item.id === categoryId
    );

    return Number(categoryStatistic?.course_count ?? 0);
  };

  return (
    <div className="manage-categories-page">
      <div className="manage-categories-container">

        {/* Page Header */}
        <div className="manage-categories-header">
          <h1>Manage Categories</h1>
          <p>
            Create, view, update and manage your DevLearn course categories.
          </p>
        </div>

        {/* Category Statistics */}
        <section className="category-statistics-section">
          <div className="category-list-header">
            <h2>Category Statistics</h2>

            <button
              type="button"
              className="course-button"
              onClick={loadStatistics}
              disabled={statisticsLoading}
            >
              {statisticsLoading
                ? "Refreshing..."
                : "Refresh Statistics"}
            </button>
          </div>

          {statisticsError && (
            <p className="category-error-message">
              {statisticsError}
            </p>
          )}

          {statisticsLoading ? (
            <p>Loading category statistics...</p>
          ) : (
            <>
              <div className="category-statistics-grid">
                <div className="category-stat-card">
                  <span>Total Categories</span>
                  <h3>{statistics.length}</h3>
                </div>

                <div className="category-stat-card">
                  <span>Total Courses</span>
                  <h3>{totalCourses}</h3>
                </div>

                <div className="category-stat-card">
                  <span>Categories with Courses</span>
                  <h3>
                    {
                      statistics.filter(
                        (item) => Number(item.course_count) > 0
                      ).length
                    }
                  </h3>
                </div>

                <div className="category-stat-card">
                  <span>Empty Categories</span>
                  <h3>
                    {
                      statistics.filter(
                        (item) => Number(item.course_count) === 0
                      ).length
                    }
                  </h3>
                </div>
              </div>

              <div className="category-statistics-table">
                <h3>Courses by Category</h3>

                {statistics.length === 0 ? (
                  <p>No category statistics available.</p>
                ) : (
                  <div className="category-table-wrapper">
                    <table className="category-table">
                      <thead>
                        <tr>
                          <th>Category Name</th>
                          <th>Number of Courses</th>
                        </tr>
                      </thead>

                      <tbody>
                        {statistics.map((item) => (
                          <tr key={item.id}>
                            <td>{item.name}</td>
                            <td>
                              <strong>
                                {item.course_count}
                              </strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        {/* Add or Update Category */}
        <section className="category-form-section">
          <h2>
            {editingId !== null
              ? "Update Category"
              : "Add New Category"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="category-form-group">
              <label htmlFor="category-name">Category Name</label>

              <input
                id="category-name"
                type="text"
                placeholder="Enter category name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <div className="category-form-group">
              <label htmlFor="category-description">
                Description
              </label>

              <textarea
                id="category-description"
                placeholder="Enter category description"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                rows={4}
              />
            </div>

            <div className="category-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Category"
                    : "Add Category"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="category-cancel-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Success and Error Messages */}
        {message && (
          <p className="category-success-message">
            {message}
          </p>
        )}

        {error && (
          <p className="category-error-message">
            {error}
          </p>
        )}

        {/* All Categories */}
        <section className="category-list-section">
          <div className="category-list-header">
            <h2>All Categories</h2>
            <span>{categories.length} Categories</span>
          </div>

          {loading ? (
            <p>Loading categories...</p>
          ) : categories.length === 0 ? (
            <p>No categories found.</p>
          ) : (
            <div className="category-table-wrapper">
              <table className="category-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Category Name</th>
                    <th>Description</th>
                    <th>Courses</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id}>
                      <td>{category.id}</td>

                      <td>{category.name}</td>

                      <td>
                        {category.description || "No description"}
                      </td>

                      <td>
                        {statisticsLoading ? (
                          "Loading..."
                        ) : (
                          <strong className="category-course-count">
                            {getCourseCount(category.id)}
                          </strong>
                        )}
                      </td>

                      <td>
                        <div className="category-action-buttons">
                          <button
                            type="button"
                            className="category-edit-button"
                            onClick={() => handleEdit(category)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="category-delete-button"
                            onClick={() => handleDelete(category)}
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
        </section>

      </div>
    </div>
  );
}

export default ManageCategories;
