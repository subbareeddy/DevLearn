
import { useEffect, useState } from "react";
import { checkBackendConnection } from "../services/api";

interface BackendResponse {
  success: boolean;
  message: string;
}

function BackendStatus() {
  const [data, setData] = useState<BackendResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const connectBackend = async () => {
      setLoading(true);
      setError("");
      setData(null);

      try {
        const response = await checkBackendConnection();

        if (isMounted) {
          if (response.success) {
            setData(response);
          } else {
            setError("Backend returned an unsuccessful response.");
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            "Unable to connect to backend. Please check your server."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    connectBackend();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  const handleRetry = () => {
    setRetryCount((count) => count + 1);
  };

  if (loading) {
    return (
      <div>
        <h2>Backend Connection Status</h2>
        <p>Connecting to DevLearn Backend...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h2>Backend Connection Status</h2>
        <p style={{ color: "red" }}>
          {error}
        </p>

        <button onClick={handleRetry}>
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2>Backend Connection Status</h2>

      <p style={{ color: "green" }}>
        Backend Connected Successfully!
      </p>

      <p>{data?.message}</p>
    </div>
  );
}

export default BackendStatus;
