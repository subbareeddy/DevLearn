
const {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  getAllCoursesForAdmin,
} = require("../models/courseModel");

// 1. Create a new course
const addCourse = async (req, res) => {
  try {
    const {
      title,
      description,
      thumbnailUrl,
      category,
      level,
      price,
      isPublished,
    } = req.body;

    // Validate course title
    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Course title is required",
      });
    }

    // Validate price
    if (
      price !== undefined &&
      (!Number.isFinite(Number(price)) || Number(price) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }

    // Validate publication status
    if (
      isPublished !== undefined &&
      typeof isPublished !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "isPublished must be true or false",
      });
    }

    const course = await createCourse({
      title: title.trim(),
      description,
      instructorId: req.user.userId,
      thumbnailUrl,
      category,
      level,
      price: price === undefined ? 0 : Number(price),
      isPublished: isPublished ?? false,
    });

    return res.status(201).json({
      success: true,
      message: "Course created successfully",
      course,
    });

  } catch (error) {
    console.error("Create course error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// 2. Get all published courses
const getCourses = async (req, res) => {
  try {
    const courses = await getAllCourses();

    const publishedCourses = courses.filter(
      (course) => course.is_published === true
    );

    return res.status(200).json({
      success: true,
      count: publishedCourses.length,
      courses: publishedCourses,
    });

  } catch (error) {
    console.error("Get courses error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// 3. Get a single course by ID
const getCourse = async (req, res) => {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const course = await getCourseById(courseId);

    if (!course || course.is_published !== true) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    return res.status(200).json({
      success: true,
      course,
    });

  } catch (error) {
    console.error("Get course error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// 4. Update a course
const editCourse = async (req, res) => {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const {
      title,
      description,
      thumbnailUrl,
      category,
      level,
      price,
      isPublished,
    } = req.body;

    if (title !== undefined &&
        (typeof title !== "string" || !title.trim())) {
      return res.status(400).json({
        success: false,
        message: "Course title cannot be empty",
      });
    }

    if (
      price !== undefined &&
      (!Number.isFinite(Number(price)) || Number(price) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }

    if (
      isPublished !== undefined &&
      typeof isPublished !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "isPublished must be true or false",
      });
    }

    const existingCourse = await getCourseById(courseId);

    if (!existingCourse) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Only the instructor who created the course can update it
    if (existingCourse.instructor_id !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this course",
      });
    }

    const updatedCourse = await updateCourse(courseId, {
      title: title === undefined ? undefined : title.trim(),
      description,
      thumbnailUrl,
      category,
      level,
      price: price === undefined ? undefined : Number(price),
      isPublished,
    });

    return res.status(200).json({
      success: true,
      message: "Course updated successfully",
      course: updatedCourse,
    });

  } catch (error) {
    console.error("Update course error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// 5. Delete a course
const removeCourse = async (req, res) => {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const existingCourse = await getCourseById(courseId);

    if (!existingCourse) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Only the instructor who created the course can delete it
    if (existingCourse.instructor_id !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this course",
      });
    }

    await deleteCourse(courseId);

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });

  } catch (error) {
    console.error("Delete course error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// 6. Admin: Get all courses, including unpublished courses
const getAdminCourses = async (req, res) => {
  try {
    const courses = await getAllCoursesForAdmin();

    return res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (error) {
    console.error("Admin get courses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve courses",
    });
  }
};

module.exports = {
  addCourse,
  getCourses,
  getCourse,
  editCourse,
  removeCourse,
  getAdminCourses,
};
