
const API_BASE_URL = "https://devlearn-h3ao.onrender.com/api";

// ==========================================
// BACKEND CONNECTION
// ==========================================

export const checkBackendConnection = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);

    if (!response.ok) {
      throw new Error("Backend request failed");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Backend connection error:", error);
    throw error;
  }
};

// ==========================================
// AUTHENTICATION - REGISTER
// ==========================================

export interface RegisterData {
  fullName: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  user?: {
    id: number;
    full_name: string;
    email: string;
    created_at?: string;
  };
}

export const registerUser = async (
  data: RegisterData
): Promise<RegisterResponse> => {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: RegisterResponse = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Registration failed");
  }

  return result;
};

// ==========================================
// AUTHENTICATION - LOGIN
// ==========================================

export interface LoginData {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: {
    id: number;
    full_name: string;
    email: string;
  };
}

export const loginUser = async (
  data: LoginData
): Promise<LoginResponse> => {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: LoginResponse = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Login failed");
  }

  return result;
};

// ==========================================
// USER PROFILE
// ==========================================


export interface ProfileResponse {
  success: boolean;
  message: string;
  user?: {
    id: number;
    full_name: string;
    email: string;
    role: "admin" | "student";
    created_at?: string;
  };
}


export const getMyProfile = async (): Promise<ProfileResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch("/api/users/profile", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result: ProfileResponse = await response.json();

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("devlearn_token");
    }

    throw new Error(result.message || "Unable to load profile");
  }

  return result;
};

// ==========================================
// COURSE MANAGEMENT
// ==========================================

export interface CourseData {
  title: string;
  description?: string;
  thumbnailUrl?: string;
  category?: string;
  level?: string;
  price?: number;
  isPublished?: boolean;
}

export interface Course {
  id: number;
  title: string;
  description: string | null;
  instructor_id: number | null;
  thumbnail_url: string | null;
  category: string | null;
  level: string | null;
  price: string | number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CoursesResponse {
  success: boolean;
  count: number;
  courses: Course[];
}

export interface CourseResponse {
  success: boolean;
  message?: string;
  course: Course;
}

export const getAllCourses = async (): Promise<CoursesResponse> => {
  const response = await fetch("/api/courses");
  const result: CoursesResponse = await response.json();

  if (!response.ok) {
    throw new Error("Unable to fetch courses");
  }

  return result;
};

export const getCourseById = async (
  id: number
): Promise<CourseResponse> => {
  const response = await fetch(`/api/courses/${id}`);
  const result: CourseResponse = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to fetch course");
  }

  return result;
};

export const createCourse = async (
  data: CourseData
): Promise<CourseResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch("/api/courses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  const result: CourseResponse = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to create course");
  }

  return result;
};

export const updateCourse = async (
  id: number,
  data: Partial<CourseData>
): Promise<CourseResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(`/api/courses/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  const result: CourseResponse = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to update course");
  }

  return result;
};

export const deleteCourse = async (
  id: number
): Promise<CourseResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(`/api/courses/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result: CourseResponse = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to delete course");
  }

  return result;
};

// ==========================================
// ENROLLMENT MANAGEMENT
// ==========================================

export interface Enrollment {
  id?: number;
  enrollment_id?: number;
  user_id: number;
  course_id: number;
  enrolled_at: string;
  status: string;
  title?: string;
  description?: string | null;
  thumbnail_url?: string | null;
  category?: string | null;
  level?: string | null;
  price?: string | number;
}

export interface EnrollmentResponse {
  success: boolean;
  message?: string;
  enrollment?: Enrollment;
}

export interface MyEnrollmentsResponse {
  success: boolean;
  message?: string;
  count: number;
  enrollments: Enrollment[];
}

export interface EnrollmentStatusResponse {
  success: boolean;
  message?: string;
  isEnrolled: boolean;
  enrollment: Enrollment | null;
}

export const enrollInCourse = async (
  courseId: number
): Promise<EnrollmentResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(`/api/enrollments/${courseId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result: EnrollmentResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to enroll in course."
    );
  }

  return result;
};

export const getMyEnrollments =
  async (): Promise<MyEnrollmentsResponse> => {
    const token = localStorage.getItem("devlearn_token");

    if (!token) {
      throw new Error("Please log in first.");
    }

    const response = await fetch("/api/enrollments/my-courses", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result: MyEnrollmentsResponse = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Unable to fetch enrolled courses."
      );
    }

    return result;
  };

export const checkEnrollment = async (
  courseId: number
): Promise<EnrollmentStatusResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(
    `/api/enrollments/check/${courseId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const result: EnrollmentStatusResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to check enrollment status."
    );
  }

  return result;
};

// ==========================================
// LESSON MANAGEMENT
// ==========================================

export interface LessonData {
  title: string;
  description?: string;
  videoUrl?: string;
  content?: string;
  lessonOrder: number;
  durationMinutes?: number;
  isPublished?: boolean;
}

export interface Lesson {
  id: number;
  course_id: number;
  title: string;
  description: string | null;
  video_url: string | null;
  content: string | null;
  lesson_order: number;
  duration_minutes: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface LessonsResponse {
  success: boolean;
  message?: string;
  count: number;
  lessons: Lesson[];
}

export interface LessonResponse {
  success: boolean;
  message?: string;
  lesson: Lesson;
}



// Lesson Progress Types

export interface LessonProgressItem {
  lesson_id: number;
  title: string;
  lesson_order: number;
  duration_minutes: number;
  is_completed: boolean;
  completed_at: string | null;
}

export interface CourseProgressSummary {
  courseId: number;
  totalLessons: number;
  completedLessons: number;
  pendingLessons: number;
  completionPercentage: number;
}

export interface CourseProgressResponse {
  success: boolean;
  message: string;
  progress: CourseProgressSummary;
  lessons: LessonProgressItem[];
}

export interface CompleteLessonResponse {
  success: boolean;
  message: string;
  progress: {
    id: number;
    user_id: number;
    lesson_id: number;
    is_completed: boolean;
    completed_at: string;
  };
}

// ==========================================
// CERTIFICATE APIs
// ==========================================

export interface Certificate {
  id: number;
  user_id: number;
  course_id: number;
  certificate_number: string;
  issued_at: string;
  course_title: string;
  student_name: string;
}

export interface CertificatesResponse {
  success: boolean;
  count: number;
  certificates: Certificate[];
}

export interface CertificateResponse {
  success: boolean;
  message: string;
  certificate: Certificate;
}

export interface CertificateVerificationResponse {
  success: boolean;
  valid: boolean;
  message: string;
  certificate?: Certificate;
}


// ==========================================
// COURSE REVIEWS AND RATINGS
// ==========================================

export interface CourseReview {
  id: number;
  user_id: number;
  course_id: number;
  rating: number;
  review: string;
  created_at: string;
  updated_at: string;
  student_name?: string;
}

export interface CourseReviewSummary {
  total_reviews: number;
  average_rating: number | string;
}

export interface CourseReviewsResponse {
  success: boolean;
  count: number;
  summary: CourseReviewSummary;
  reviews: CourseReview[];
}

export interface CourseReviewResponse {
  success: boolean;
  message?: string;
  review: CourseReview;
}

export interface MyReviewResponse {
  success: boolean;
  review: CourseReview | null;
}

// Get all reviews for a course
export const getCourseReviews = async (
  courseId: number
): Promise<CourseReviewsResponse> => {
  const response = await fetch(
    `${API_BASE_URL}/reviews/course/${courseId}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch course reviews.");
  }

  return data;
};

// Submit a course review
export const createCourseReview = async (
  courseId: number,
  rating: number,
  review: string
): Promise<CourseReviewResponse> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(
    `${API_BASE_URL}/reviews/course/${courseId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ rating, review }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to submit review.");
  }

  return data;
};

// Get logged-in student's review
export const getMyCourseReview = async (
  courseId: number
): Promise<MyReviewResponse> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(
    `${API_BASE_URL}/reviews/course/${courseId}/my-review`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch your review.");
  }

  return data;
};

// Update an existing review
export const updateCourseReview = async (
  reviewId: number,
  rating: number,
  review: string
): Promise<CourseReviewResponse> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(
    `${API_BASE_URL}/reviews/${reviewId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ rating, review }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update review.");
  }

  return data;
};

// Delete an existing review
export const deleteCourseReview = async (
  reviewId: number
): Promise<{ success: boolean; message: string }> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(
    `${API_BASE_URL}/reviews/${reviewId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete review.");
  }

  return data;
};


// Generate a course certificate
export const generateCertificate = async (
  courseId: number
): Promise<CertificateResponse> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(
    `${API_BASE_URL}/certificates/generate/${courseId}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to generate certificate.");
  }

  return data;
};

// Get all certificates belonging to the logged-in student
export const getMyCertificates = async (): Promise<CertificatesResponse> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(
    `${API_BASE_URL}/certificates/my-certificates`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch certificates.");
  }

  return data;
};

// Verify a certificate using its certificate number
export const verifyCertificate = async (
  certificateNumber: string
): Promise<CertificateVerificationResponse> => {
  const response = await fetch(
    `${API_BASE_URL}/certificates/verify/${encodeURIComponent(
      certificateNumber
    )}`,
    {
      method: "GET",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Certificate verification failed.");
  }

  return data;
};




// Mark a lesson as completed
export const completeLesson = async (
  lessonId: number
): Promise<CompleteLessonResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in to complete this lesson.");
  }

  const response = await fetch(
    `${API_BASE_URL}/progress/lessons/${lessonId}/complete`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to complete lesson.");
  }

  return data;
};

// Get progress for all lessons in a course
export const getCourseProgress = async (
  courseId: number
): Promise<CourseProgressResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in to view course progress.");
  }

  const response = await fetch(
    `${API_BASE_URL}/progress/courses/${courseId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch course progress.");
  }

  return data;
};


// Get authentication token for lesson APIs
const getLessonToken = (): string => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  return token;
};

// Get all lessons of a course
export const getCourseLessons = async (
  courseId: number
): Promise<LessonsResponse> => {
  const token = getLessonToken();

  const response = await fetch(
    `/api/lessons/course/${courseId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const result: LessonsResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to fetch course lessons."
    );
  }

  return result;
};

// Get a single lesson
export const getLessonById = async (
  lessonId: number
): Promise<LessonResponse> => {
  const token = getLessonToken();

  const response = await fetch(`/api/lessons/${lessonId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result: LessonResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to fetch lesson."
    );
  }

  return result;
};

// Create a lesson
export const createLesson = async (
  courseId: number,
  data: LessonData
): Promise<LessonResponse> => {
  const token = getLessonToken();

  const response = await fetch(
    `/api/lessons/course/${courseId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    }
  );

  const result: LessonResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to create lesson."
    );
  }

  return result;
};

// Update a lesson
export const updateLesson = async (
  lessonId: number,
  data: Partial<LessonData>
): Promise<LessonResponse> => {
  const token = getLessonToken();

  const response = await fetch(`/api/lessons/${lessonId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  const result: LessonResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to update lesson."
    );
  }

  return result;
};

// Delete a lesson
export const deleteLesson = async (
  lessonId: number
): Promise<{ success: boolean; message: string }> => {
  const token = getLessonToken();

  const response = await fetch(`/api/lessons/${lessonId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to delete lesson."
    );
  }

  return result;
};



// ===============================
// WISHLIST API
// ===============================

export interface WishlistCourse {
  wishlist_id: number;
  user_id: number;
  course_id: number;
  created_at: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  category: string | null;
  level: string | null;
  price: number | string;
  is_published: boolean;
}

export interface WishlistResponse {
  success: boolean;
  count: number;
  wishlist: WishlistCourse[];
}

export interface WishlistActionResponse {
  success: boolean;
  message: string;
  wishlist?: {
    id: number;
    user_id: number;
    course_id: number;
  };
}

export interface WishlistCheckResponse {
  success: boolean;
  isInWishlist: boolean;
}

// Get logged-in user's wishlist
export const getMyWishlist = async (): Promise<WishlistResponse> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(`${API_BASE_URL}/wishlist`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to load wishlist.");
  }

  return data;
};

// Add course to wishlist
export const addToWishlist = async (
  courseId: number
): Promise<WishlistActionResponse> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(
    `${API_BASE_URL}/wishlist/${courseId}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to add course to wishlist.");
  }

  return data;
};

// Check whether course is in wishlist
export const checkWishlist = async (
  courseId: number
): Promise<WishlistCheckResponse> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(
    `${API_BASE_URL}/wishlist/check/${courseId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to check wishlist.");
  }

  return data;
};

// Remove course from wishlist
export const removeFromWishlist = async (
  courseId: number
): Promise<WishlistActionResponse> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(
    `${API_BASE_URL}/wishlist/${courseId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to remove course from wishlist.");
  }

  return data;
};


// ===============================
// CATEGORY MANAGEMENT APIs
// ===============================

export interface Category {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface CategoriesResponse {
  success: boolean;
  count: number;
  categories: Category[];
}

export interface CategoryResponse {
  success: boolean;
  message?: string;
  category: Category;
}

// Get all categories
export const getAllCategories = async (): Promise<CategoriesResponse> => {
  const response = await fetch(`${API_BASE_URL}/categories`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch categories.");
  }

  return data;
};

// Get category by ID
export const getCategoryById = async (
  id: number
): Promise<CategoryResponse> => {
  const response = await fetch(`${API_BASE_URL}/categories/${id}`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch category.");
  }

  return data;
};

// Create category
export const createCategory = async (
  name: string,
  description: string
): Promise<CategoryResponse> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(`${API_BASE_URL}/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name, description }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to create category.");
  }

  return data;
};

// Update category
export const updateCategory = async (
  id: number,
  name: string,
  description: string
): Promise<CategoryResponse> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name, description }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to update category.");
  }

  return data;
};

// Delete category
export const deleteCategory = async (
  id: number
): Promise<{ success: boolean; message: string }> => {
  const token = localStorage.getItem("devlearn_token");

  const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to delete category.");
  }

  return data;
};



// Category Statistics Types
export interface CategoryStatistic {
  id: number;
  name: string;
  description: string | null;
  course_count: number;
}

export interface CategoryStatisticsResponse {
  success: boolean;
  count: number;
  statistics: CategoryStatistic[];
}

// Get Category Statistics
export const getCategoryStatistics =
  async (): Promise<CategoryStatisticsResponse> => {
    const response = await fetch(
      `${API_BASE_URL}/categories/statistics`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to fetch category statistics."
      );
    }

    return data;
  };



// ==========================================
// ADMIN DASHBOARD API
// ==========================================

export interface AdminDashboardStatistics {
  total_users: number;
  total_courses: number;
  total_enrollments: number;
  total_categories: number;
}

export interface AdminDashboardResponse {
  success: boolean;
  message: string;
  statistics: AdminDashboardStatistics;
}

// Get Admin Dashboard Statistics
export const getAdminDashboard = async (): Promise<AdminDashboardResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data: AdminDashboardResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to fetch admin dashboard statistics."
    );
  }

  return data;
};



 
// ==========================================
// ADMIN USER MANAGEMENT APIs
// ==========================================

export interface AdminUser {
  id: number;
  full_name: string;
  email: string;
  role: "admin" | "student";
  created_at: string;
}

export interface AdminUsersResponse {
  success: boolean;
  message: string;
  total_users: number;
  users: AdminUser[];
}

export interface UpdateUserRoleResponse {
  success: boolean;
  message: string;
  user: AdminUser;
}

// Get all registered users (Admin only)
export const getAllUsers = async (): Promise<AdminUsersResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(`${API_BASE_URL}/admin/users`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data: AdminUsersResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch users.");
  }

  return data;
};

// Update a user's role (Admin only)
export const updateUserRole = async (
  userId: number,
  role: "admin" | "student"
): Promise<UpdateUserRoleResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(
    `${API_BASE_URL}/admin/users/${userId}/role`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ role }),
    }
  );

  const data: UpdateUserRoleResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to update user role.");
  }

  return data;
};



 
// ==========================================
// ADMIN COURSE MANAGEMENT APIs
// ==========================================

export interface AdminCourse extends Course {
  instructor_name: string | null;
  instructor_email: string | null;
}

export interface AdminCoursesResponse {
  success: boolean;
  message: string;
  total_courses: number;
  courses: AdminCourse[];
}

// Get all courses for Admin (published and unpublished)
export const getAdminCourses = async (): Promise<AdminCoursesResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(`${API_BASE_URL}/admin/courses`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data: AdminCoursesResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch admin courses.");
  }

  return data;
};




// Publish or Unpublish a Course (Admin only)
export const updateCoursePublishStatus = async (
  courseId: number,
  isPublished: boolean
): Promise<CourseResponse> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(
    `${API_BASE_URL}/admin/courses/${courseId}/publish`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ isPublished }),
    }
  );

  const data: CourseResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to update course publication status."
    );
  }

  return data;
};

// Delete a Course (Admin only)
export const deleteAdminCourse = async (
  courseId: number
): Promise<{ success: boolean; message: string }> => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(
    `${API_BASE_URL}/admin/courses/${courseId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data: { success: boolean; message: string } =
    await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to delete course.");
  }

  return data;
};



 
// ==========================================
// ADMIN ENROLLMENT MANAGEMENT APIs
// ==========================================

export interface AdminEnrollment {
  enrollment_id: number;
  user_id: number;
  course_id: number;
  enrolled_at: string;
  status: string;
  student_name: string;
  student_email: string;
  course_title: string;
  category: string | null;
  level: string | null;
  price: string | number;
}

export interface AdminEnrollmentsResponse {
  success: boolean;
  message: string;
  total_enrollments: number;
  enrollments: AdminEnrollment[];
}

// Get all student enrollments (Admin only)
export const getAdminEnrollments =
  async (): Promise<AdminEnrollmentsResponse> => {
    const token = localStorage.getItem("devlearn_token");

    if (!token) {
      throw new Error("Please log in first.");
    }

    const response = await fetch(
      `${API_BASE_URL}/admin/enrollments`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data: AdminEnrollmentsResponse = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to fetch admin enrollments."
      );
    }

    return data;
  };


 
// ==========================================
// ADMIN ENROLLMENT OPERATIONS APIs
// ==========================================

// Update enrollment status (Admin only)
export const updateAdminEnrollmentStatus = async (
  enrollmentId: number,
  status: string
) => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(
    `${API_BASE_URL}/admin/enrollments/${enrollmentId}/status`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to update enrollment status."
    );
  }

  return data;
};

// Delete enrollment (Admin only)
export const deleteAdminEnrollment = async (
  enrollmentId: number
) => {
  const token = localStorage.getItem("devlearn_token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(
    `${API_BASE_URL}/admin/enrollments/${enrollmentId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to delete enrollment."
    );
  }

  return data;
};



// ==========================================
// ADMIN ANALYTICS API
// ==========================================

export interface MonthlyUserRegistration {
  month: string;
  total_users: number;
}

export interface MonthlyEnrollment {
  month: string;
  total_enrollments: number;
}

export interface PopularCourse {
  course_id: number;
  course_title: string;
  total_enrollments: number;
}

export interface EnrollmentStatusStatistic {
  status: string;
  total: number;
}

export interface AdminAnalytics {
  monthlyRegistrations: MonthlyUserRegistration[];
  monthlyEnrollments: MonthlyEnrollment[];
  popularCourses: PopularCourse[];
  enrollmentStatuses: EnrollmentStatusStatistic[];
}

export interface AdminAnalyticsResponse {
  success: boolean;
  message: string;
  analytics: AdminAnalytics;
}

// Get Admin Analytics (Admin only)
export const getAdminAnalytics =
  async (): Promise<AdminAnalyticsResponse> => {
    const token = localStorage.getItem("devlearn_token");

    if (!token) {
      throw new Error("Please log in first.");
    }

    const response = await fetch(`${API_BASE_URL}/admin/analytics`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data: AdminAnalyticsResponse = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to fetch admin analytics."
      );
    }

    return data;
  };
