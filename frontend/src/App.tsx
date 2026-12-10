
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Outlet,
} from "react-router-dom";

import "./App.css";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import CourseList from "./components/CourseList";
import CourseDetails from "./components/CourseDetails";
import CreateCourse from "./components/CreateCourse";
import MyEnrollments from "./components/MyEnrollments";
import CreateLesson from "./components/CreateLesson";

import RegisterPage from "./components/RegisterPage";
import LoginPage from "./components/LoginPage";
import ProfilePage from "./components/ProfilePage";
import Dashboard from "./components/Dashboard";
import LessonDetails from "./components/LessonDetails";
import ProtectedRoute from "./components/ProtectedRoute";
import MyCertificates from "./components/MyCertificates";
import CertificateDetails from "./components/CertificateDetails";
import VerifyCertificate from "./components/VerifyCertificate";
import MyWishlist from "./components/MyWishlist";
import ManageCategories from "./components/ManageCategories";
import CategoryDetails from "./components/CategoryDetails";
import AdminDashboard from "./components/AdminDashboard";
import ManageUsers from "./components/ManageUsers";
import AdminCourses from "./components/AdminCourses";
import AdminEnrollments from "./components/AdminEnrollments";
import AdminAnalytics from "./components/AdminAnalytics";

// Common layout for all pages
function MainLayout() {
  return (
    <div className="app-container">
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  );
}

// Home page
function HomePage() {
  return (
    <>
      <section className="hero-section">
        <h1>Learn Skills. Build Your Future.</h1>

        <p>
          Welcome to DevLearn! Explore programming courses,
          learn new technologies, and develop your skills
          to become a better software developer.
        </p>

        <Link to="/courses" className="primary-button">
          Explore Courses
        </Link>
      </section>

      <main className="page-content">
        <CourseList />
      </main>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>

          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />

          <Route path="/register" element={<RegisterPage />} />

          <Route path="/login" element={<LoginPage />} />

          <Route path="/courses" element={<CourseList />} />

          <Route path="/courses/:id" element={<CourseDetails />} />

          <Route path="/categories/:id" element={<CategoryDetails />} />

          {/* Protected Dashboard - Admin and Student */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected Profile - Admin and Student */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Admin Only: Create Course */}
          <Route
            path="/create-course"
            element={
              <ProtectedRoute allowedRole="admin">
                <CreateCourse />
              </ProtectedRoute>
            }
          />

          {/* Student Only: My Enrolled Courses */}
          <Route
            path="/my-enrollments"
            element={
              <ProtectedRoute allowedRole="student">
                <MyEnrollments />
              </ProtectedRoute>
            }
          />

          {/* Student Only: My Certificates */}
          <Route
            path="/my-certificates"
            element={
              <ProtectedRoute allowedRole="student">
                <MyCertificates />
              </ProtectedRoute>
            }
          />

          {/* Student Only: Certificate Details */}
          <Route
            path="/certificates/:id"
            element={
              <ProtectedRoute allowedRole="student">
                <CertificateDetails />
              </ProtectedRoute>
            }
          />

          {/* Student Only: Verify Certificate */}
          <Route
            path="/verify-certificate"
            element={
              <ProtectedRoute allowedRole="student">
                <VerifyCertificate />
              </ProtectedRoute>
            }
          />

          {/* Student Only: My Wishlist */}
          <Route
            path="/my-wishlist"
            element={
              <ProtectedRoute allowedRole="student">
                <MyWishlist />
              </ProtectedRoute>
            }
          />

          {/* Admin Only: Manage Categories */}
          <Route
            path="/manage-categories"
            element={
              <ProtectedRoute allowedRole="admin">
                <ManageCategories />
              </ProtectedRoute>
            }
          />

          {/* Admin Only: Admin Dashboard */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Only: Manage Users */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRole="admin">
                <ManageUsers />
              </ProtectedRoute>
            }
          />

          {/* Admin Only: Manage Courses */}
          <Route
            path="/admin/courses"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminCourses />
              </ProtectedRoute>
            }
          />

          {/* Admin Only: Manage Enrollments */}
          <Route
            path="/admin/enrollments"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminEnrollments />
              </ProtectedRoute>
            }
          />

          {/* Admin Only: Create Lesson */}
          <Route
            path="/courses/:courseId/create-lesson"
            element={
              <ProtectedRoute allowedRole="admin">
                <CreateLesson />
              </ProtectedRoute>
            }
          />

          {/* Protected Lesson Details - Admin and Student */}
          <Route
            path="/lessons/:id"
            element={
              <ProtectedRoute>
                <LessonDetails />
              </ProtectedRoute>
            }
          />

          <Route
  path="/admin/analytics"
  element={
    <ProtectedRoute allowedRole="admin">
      <AdminAnalytics />
    </ProtectedRoute>
  }
/>

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
