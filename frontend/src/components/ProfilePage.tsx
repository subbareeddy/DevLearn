
import Profile from "./Profile";
import { Link } from "react-router-dom";

function ProfilePage() {
  return (
    <div style={{ padding: "30px" }}>
      <h1>DevLearn</h1>

      <nav>
        <Link to="/">Home</Link>
        {" | "}
        <Link to="/courses">Courses</Link>
        {" | "}
        <Link to="/my-enrollments">My Enrolled Courses</Link>
      </nav>

      <hr />

      <h2>My DevLearn Profile</h2>

      <Profile />
    </div>
  );
}

export default ProfilePage;
