
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getLessonById,
  completeLesson,
  getCourseProgress,
} from "../services/api";

import type {
  Lesson,
  CourseProgressSummary,
} from "../services/api";

// Convert YouTube URLs into embedded video URLs
function getYouTubeEmbedUrl(videoUrl: string): string | null {
  try {
    const url = new URL(videoUrl);

    let videoId = "";

    if (url.hostname === "youtu.be") {
      videoId = url.pathname.slice(1).split("/")[0];
    } else if (
      url.hostname === "youtube.com" ||
      url.hostname === "www.youtube.com" ||
      url.hostname === "m.youtube.com" ||
      url.hostname === "youtube-nocookie.com" ||
      url.hostname === "www.youtube-nocookie.com"
    ) {
      if (url.pathname === "/watch") {
        videoId = url.searchParams.get("v") || "";
      } else if (
        url.pathname.startsWith("/embed/") ||
        url.pathname.startsWith("/shorts/")
      ) {
        videoId = url.pathname.split("/")[2] || "";
      }
    }

    if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return null;
    }

    return `https://www.youtube-nocookie.com/embed/${videoId}`;
  } catch {
    return null;
  }
}

function LessonDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Lesson completion states
  const [completed, setCompleted] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [completionMessage, setCompletionMessage] = useState("");
  const [completionError, setCompletionError] = useState("");

  // Course progress state
  const [courseProgress, setCourseProgress] =
    useState<CourseProgressSummary | null>(null);

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        setLoading(true);
        setError("");

        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
          throw new Error("Invalid lesson ID.");
        }

        const result = await getLessonById(Number(id));

        setLesson(result.lesson);

        // Fetch course progress
        try {
          const progressResult = await getCourseProgress(
            result.lesson.course_id
          );

          setCourseProgress(progressResult.progress);

          const currentLesson = progressResult.lessons.find(
            (item) => item.lesson_id === result.lesson.id
          );

          setCompleted(currentLesson?.is_completed ?? false);
        } catch (progressErr) {
          console.error("Unable to load course progress:", progressErr);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load lesson details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchLesson();
  }, [id]);

  // Mark the current lesson as completed
  const handleCompleteLesson = async () => {
    if (!lesson || completed || completing) {
      return;
    }

    try {
      setCompleting(true);
      setCompletionError("");
      setCompletionMessage("");

      await completeLesson(lesson.id);

      setCompleted(true);
      setCompletionMessage("Congratulations! Lesson completed successfully.");

      // Refresh course progress
      const progressResult = await getCourseProgress(lesson.course_id);

      setCourseProgress(progressResult.progress);
    } catch (err) {
      setCompletionError(
        err instanceof Error
          ? err.message
          : "Unable to complete this lesson."
      );
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="lesson-details-page">
        <p>Loading lesson...</p>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="lesson-details-page">
        <p className="error-message">
          {error || "Lesson not found."}
        </p>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="lesson-back-button"
        >
          Back
        </button>
      </div>
    );
  }

  const youtubeEmbedUrl = lesson.video_url
    ? getYouTubeEmbedUrl(lesson.video_url)
    : null;

  const isMp4 = lesson.video_url
    ? /\.mp4(?:$|[?#])/i.test(lesson.video_url)
    : false;

  return (
    <div className="lesson-details-page">
      <div className="lesson-details-header">
        <button
          type="button"
          onClick={() => navigate(`/courses/${lesson.course_id}`)}
          className="lesson-back-button"
        >
          ← Back to Course
        </button>

        <p>Lesson {lesson.lesson_order}</p>

        <h1>{lesson.title}</h1>

        <p>
          {lesson.description || "No description available."}
        </p>

        <span>
          Duration: {lesson.duration_minutes} minutes
        </span>
      </div>

      {/* Course Progress */}
      {courseProgress && (
        <section className="lesson-progress-section">
          <h2>Your Course Progress</h2>

          <div className="lesson-progress-info">
            <span>
              {courseProgress.completedLessons} of{" "}
              {courseProgress.totalLessons} lessons completed
            </span>

            <strong>
              {courseProgress.completionPercentage}%
            </strong>
          </div>

          <div className="lesson-progress-bar">
            <div
              className="lesson-progress-fill"
              style={{
                width: `${courseProgress.completionPercentage}%`,
              }}
            ></div>
          </div>
        </section>
      )}

      {/* Lesson Video Player */}
      {lesson.video_url && (
        <section className="lesson-video-section">
          <h2>Lesson Video</h2>

          {youtubeEmbedUrl ? (
            <div className="lesson-video-container">
              <iframe
                src={youtubeEmbedUrl}
                title={lesson.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              ></iframe>
            </div>
          ) : isMp4 ? (
            <div className="lesson-video-container">
              <video controls preload="metadata">
                <source
                  src={lesson.video_url}
                  type="video/mp4"
                />
                Your browser does not support video playback.
              </video>
            </div>
          ) : (
            <p>
              This video format is not supported for embedded playback.

              <a
                href={lesson.video_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {" "}Open Video
              </a>
            </p>
          )}
        </section>
      )}

      {/* Lesson Learning Content */}
      <section className="lesson-content-section">
        <h2>Learning Content</h2>

        <div className="lesson-content">
          {lesson.content || "No learning content available yet."}
        </div>
      </section>

      {/* Mark Lesson as Completed */}
      <section className="lesson-completion-section">
        <h2>Lesson Completion</h2>

        {completed ? (
          <button
            type="button"
            className="lesson-completed-button"
            disabled
          >
            ✓ Completed
          </button>
        ) : (
          <button
            type="button"
            className="lesson-complete-button"
            onClick={handleCompleteLesson}
            disabled={completing}
          >
            {completing
              ? "Marking as Completed..."
              : "Mark as Completed"}
          </button>
        )}

        {completionMessage && (
          <p className="success-message">
            {completionMessage}
          </p>
        )}

        {completionError && (
          <p className="error-message">
            {completionError}
          </p>
        )}
      </section>
    </div>
  );
}

export default LessonDetails;
