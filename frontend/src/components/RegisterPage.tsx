
import Register from "./Register";
import { Link } from "react-router-dom";

function RegisterPage() {
  return (
    <div style={{ padding: "30px" }}>
      <h1>DevLearn</h1>

      <nav>
        <Link to="/">Home</Link>
        {" | "}
        <Link to="/login">Login</Link>
      </nav>

      <hr />

      <h2>Create Your DevLearn Account</h2>

      <Register />
    </div>
  );
}

export default RegisterPage;
