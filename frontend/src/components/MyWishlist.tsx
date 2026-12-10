
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getMyWishlist,
  removeFromWishlist,
} from "../services/api";

import type { WishlistCourse } from "../services/api";

function MyWishlist() {
  const [wishlist, setWishlist] = useState<WishlistCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingCourseId, setRemovingCourseId] = useState<number | null>(
    null
  );

  const loadWishlist = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getMyWishlist();

      setWishlist(result.wishlist);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your wishlist."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const handleRemove = async (courseId: number) => {
    try {
      setRemovingCourseId(courseId);
      setError("");

      await removeFromWishlist(courseId);

      setWishlist((previousWishlist) =>
        previousWishlist.filter(
          (course) => course.course_id !== courseId
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove course from wishlist."
      );
    } finally {
      setRemovingCourseId(null);
    }
  };

  if (loading) {
    return (
      <div className="wishlist-message">
        <div className="enrollment-loader"></div>
        <h2>Loading Your Wishlist...</h2>
      </div>
    );
  }

  return (
    <div className="my-wishlist-page">
      <div className="my-wishlist-container">
        <div className="wishlist-header">
          <div>
            <h1>My Wishlist ❤️</h1>
            <p>Keep track of the courses you want to learn.</p>
          </div>

          <span className="wishlist-count">
            {wishlist.length} Saved Courses
          </span>
        </div>

        {error && (
          <div className="wishlist-error">
            {error}
          </div>
        )}

        {wishlist.length === 0 ? (
          <div className="wishlist-empty">
            <h2>Your Wishlist Is Empty</h2>

            <p>
              You haven't saved any courses yet.
              Explore our courses and add your favorites!
            </p>

            <Link to="/courses" className="wishlist-browse-button">
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="wishlist-grid">
            {wishlist.map((course) => (
              <article
                className="wishlist-card"
                key={course.wishlist_id}
              >
                {course.thumbnail_url ? (
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    className="wishlist-card-image"
                  />
                ) : (
                  <div className="wishlist-card-banner">
                    {course.category || "DevLearn Course"}
                  </div>
                )}

                <div className="wishlist-card-content">
                  <span className="wishlist-category">
                    {course.category || "General"}
                  </span>

                  <h2>{course.title}</h2>

                  <p>
                    {course.description ||
                      "No description available."}
                  </p>

                  <div className="wishlist-course-info">
                    <span>{course.level || "All Levels"}</span>

                    <strong>
                      {Number(course.price) === 0
                        ? "Free"
                        : `₹${course.price}`}
                    </strong>
                  </div>

                  <div className="wishlist-card-actions">
                    <Link
                      to={`/courses/${course.course_id}`}
                      className="wishlist-view-button"
                    >
                      View Course
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleRemove(course.course_id)}
                      disabled={
                        removingCourseId === course.course_id
                      }
                      className="wishlist-remove-button"
                    >
                      {removingCourseId === course.course_id
                        ? "Removing..."
                        : "Remove ❤️"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyWishlist;
