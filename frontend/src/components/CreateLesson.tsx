
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createLesson } from "../services/api";

function CreateLesson() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [content, setContent] = useState("");
  const [lessonOrder, setLessonOrder] = useState("1");
  const [durationMinutes, setDurationMinutes] = useState("0");
  const [isPublished, setIsPublished] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleCreateLesson = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!courseId || !Number.isInteger(Number(courseId)) || Number(courseId) < 1) {
      setError("Invalid course ID.");
      return;
    }

    if (!title.trim()) {
      setError("Lesson title is required.");
      return;
    }

    if (!Number.isInteger(Number(lessonOrder)) || Number(lessonOrder) < 1) {
      setError("Lesson order must be a positive whole number.");
      return;
    }

    if (!Number.isFinite(Number(durationMinutes)) || Number(durationMinutes) < 0) {
      setError("Please enter a valid lesson duration.");
      return;
    }

    try {
      setLoading(true);

      const result = await createLesson(Number(courseId), {
        title: title.trim(),
        description: description.trim(),
        videoUrl: videoUrl.trim(),
        content: content.trim(),
        lessonOrder: Number(lessonOrder),
        durationMinutes: Number(durationMinutes),
        isPublished,
      });

      setSuccess(result.message || "Lesson created successfully.");

      setTitle("");
      setDescription("");
      setVideoUrl("");
      setContent("");
      setLessonOrder("1");
      setDurationMinutes("0");
      setIsPublished(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create lesson. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-lesson-page">
      <div className="create-lesson-header">
        <h1>Create New Lesson</h1>
        <p>Add a new lesson to your course.</p>
      </div>

      <form
        className="create-lesson-form"
        onSubmit={handleCreateLesson}
      >
        <div className="form-group">
          <label htmlFor="lessonTitle">Lesson Title</label>
          <input
            id="lessonTitle"
            type="text"
            placeholder="Enter lesson title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="lessonDescription">Description</label>
          <textarea
            id="lessonDescription"
            placeholder="Enter lesson description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
          />
        </div>

        <div className="form-group">
          <label htmlFor="videoUrl">Video URL</label>
          <input
            id="videoUrl"
            type="url"
            placeholder="https://example.com/video"
            value={videoUrl}
            onChange={(event) => setVideoUrl(event.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="lessonContent">Lesson Content</label>
          <textarea
            id="lessonContent"
            placeholder="Enter the lesson content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={6}
          />
        </div>

        <div className="form-group">
          <label htmlFor="lessonOrder">Lesson Order</label>
          <input
            id="lessonOrder"
            type="number"
            min="1"
            step="1"
            value={lessonOrder}
            onChange={(event) => setLessonOrder(event.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="durationMinutes">
            Duration (minutes)
          </label>
          <input
            id="durationMinutes"
            type="number"
            min="0"
            step="1"
            value={durationMinutes}
            onChange={(event) => setDurationMinutes(event.target.value)}
          />
        </div>

        <div className="form-group lesson-publish-option">
          <label>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(event) => setIsPublished(event.target.checked)}
            />
            Publish this lesson
          </label>
        </div>

        {error && <p className="auth-error">{error}</p>}
        {success && <p className="auth-success">{success}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Creating Lesson..." : "Create Lesson"}
        </button>

        <button
          type="button"
          className="lesson-cancel-button"
          onClick={() => navigate(`/courses/${courseId}`)}
        >
          Back to Course
        </button>
      </form>
    </div>
  );
}

export default CreateLesson;
