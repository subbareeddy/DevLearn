
import { useCallback, useEffect, useState } from "react";

import {
  getCourseReviews,
  getMyCourseReview,
  createCourseReview,
  updateCourseReview,
  deleteCourseReview,
  getMyProfile,
} from "../services/api";

import type {
  CourseReview,
  CourseReviewSummary,
} from "../services/api";

interface CourseReviewsProps {
  courseId: number;
  isEnrolled: boolean;
  isLoggedIn: boolean;
}

function CourseReviews({
  courseId,
  isEnrolled,
  isLoggedIn,
}: CourseReviewsProps) {
  const [reviews, setReviews] = useState<CourseReview[]>([]);
  const [summary, setSummary] = useState<CourseReviewSummary>({
    total_reviews: 0,
    average_rating: 0,
  });

  const [myReview, setMyReview] = useState<CourseReview | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  const [userRole, setUserRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getCourseReviews(courseId);
      setReviews(result.reviews);
      setSummary(result.summary);

      if (isLoggedIn) {
        const profile = await getMyProfile();
        const role = profile.user?.role || "";

        if (role !== "admin" && role !== "student") {
          throw new Error("Unable to verify your account permissions.");
        }

        setUserRole(role);

        if (role === "student") {
          const myResult = await getMyCourseReview(courseId);
          setMyReview(myResult.review);

          if (myResult.review) {
            setRating(myResult.review.rating);
            setReviewText(myResult.review.review || "");
          } else {
            setRating(5);
            setReviewText("");
          }
        } else {
          setMyReview(null);
          setRating(5);
          setReviewText("");
        }
      } else {
        setUserRole("");
        setMyReview(null);
        setRating(5);
        setReviewText("");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load course reviews."
      );
    } finally {
      setLoading(false);
    }
  }, [courseId, isLoggedIn]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleSubmitReview = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (userRole !== "student") {
      setError("Only students can submit course reviews.");
      return;
    }

    if (!isLoggedIn || !isEnrolled) {
      setError("Enroll in this course before submitting a review.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      if (myReview) {
        await updateCourseReview(myReview.id, rating, reviewText);
        setMessage("Your review has been updated successfully.");
      } else {
        await createCourseReview(courseId, rating, reviewText);
        setMessage("Your review has been submitted successfully.");
      }

      await loadReviews();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!myReview || userRole !== "student") return;

    const confirmed = window.confirm(
      "Are you sure you want to delete your review?"
    );

    if (!confirmed) return;

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      await deleteCourseReview(myReview.id);

      setMyReview(null);
      setRating(5);
      setReviewText("");
      setMessage("Your review has been deleted successfully.");

      await loadReviews();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (value: number) => (
    <span className="review-stars" aria-label={`${value} out of 5 stars`}>
      {"★".repeat(value)}
      {"☆".repeat(5 - value)}
    </span>
  );

  if (loading) {
    return (
      <section className="course-reviews-section">
        <h2>Course Reviews & Ratings</h2>
        <p>Loading reviews...</p>
      </section>
    );
  }

  return (
    <section className="course-reviews-section">
      <h2>Course Reviews & Ratings</h2>

      <div className="course-rating-summary">
        <div className="average-rating">
          <strong>
            {Number(summary.average_rating).toFixed(1)}
          </strong>
          {renderStars(Math.round(Number(summary.average_rating)))}
          <span>
            {summary.total_reviews}{" "}
            {summary.total_reviews === 1 ? "Review" : "Reviews"}
          </span>
        </div>
      </div>

      {error && <p className="course-review-error">{error}</p>}
      {message && <p className="course-review-success">{message}</p>}

      {/* Only enrolled students can write or manage their own reviews */}
      {isLoggedIn && userRole === "student" && isEnrolled && (
        <div className="course-review-form-container">
          <h3>{myReview ? "Edit Your Review" : "Write a Review"}</h3>

          <form
            className="course-review-form"
            onSubmit={handleSubmitReview}
          >
            <label htmlFor="course-rating">Your Rating</label>

            <select
              id="course-rating"
              value={rating}
              onChange={(event) => setRating(Number(event.target.value))}
              disabled={submitting}
            >
              <option value={5}>5 - Excellent</option>
              <option value={4}>4 - Very Good</option>
              <option value={3}>3 - Good</option>
              <option value={2}>2 - Fair</option>
              <option value={1}>1 - Poor</option>
            </select>

            <label htmlFor="course-review">Your Feedback</label>

            <textarea
              id="course-review"
              value={reviewText}
              onChange={(event) => setReviewText(event.target.value)}
              placeholder="Share your learning experience..."
              rows={4}
              disabled={submitting}
            />

            <button type="submit" disabled={submitting}>
              {submitting
                ? "Saving..."
                : myReview
                  ? "Update Review"
                  : "Submit Review"}
            </button>

            {myReview && (
              <button
                type="button"
                className="delete-course-review-button"
                onClick={handleDeleteReview}
                disabled={submitting}
              >
                Delete My Review
              </button>
            )}
          </form>
        </div>
      )}

      {!isLoggedIn && (
        <p className="course-review-info">
          Please log in to write a review.
        </p>
      )}

      {isLoggedIn && userRole === "student" && !isEnrolled && (
        <p className="course-review-info">
          Enroll in this course to write a review.
        </p>
      )}

      {isLoggedIn && userRole === "admin" && (
        <p className="course-review-info">
          Admin accounts can view course reviews but cannot submit or modify student reviews.
        </p>
      )}

      {/* Public reviews list */}
      <div className="course-reviews-list">
        <h3>Student Reviews</h3>

        {reviews.length === 0 ? (
          <p>No reviews yet. Be the first to review this course!</p>
        ) : (
          reviews.map((item) => (
            <article className="course-review-card" key={item.id}>
              <div className="course-review-card-header">
                <strong>{item.student_name || "Student"}</strong>
                {renderStars(item.rating)}
              </div>

              <p>{item.review || "No written feedback provided."}</p>

              <span className="course-review-date">
                {new Date(item.created_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default CourseReviews;
