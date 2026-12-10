
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-about">
          <Link to="/" className="footer-logo">
            DevLearn
          </Link>

          <p>
            Learn new skills, explore programming courses,
            and build your future with DevLearn.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/courses">Courses</Link>
          <Link to="/create-course">Create Course</Link>
          <Link to="/my-enrollments">My Courses</Link>
        </div>

        <div className="footer-links">
          <h3>Account</h3>
          <Link to="/profile">My Profile</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <div className="footer-contact">
          <h3>Contact</h3>
          <p>Email: support@devlearn.com</p>
          <p>Website: DevLearn</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} DevLearn.
          All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
