
import Login from "./Login";
import { Link } from "react-router-dom";

function LoginPage() {
  return (
    <div style={{ padding: "30px" }}>
      <h1>DevLearn</h1>

      <nav>
        <Link to="/">Home</Link>
        {" | "}
        <Link to="/register">Register</Link>
      </nav>

      <hr />

      <h2>Login to DevLearn</h2>

      <Login />
    </div>
  );
}

export default LoginPage;
