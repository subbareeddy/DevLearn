
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  verifyCertificate,
} from "../services/api";

import type {
  Certificate,
} from "../services/api";

function VerifyCertificate() {
  const [searchParams] = useSearchParams();

  const [certificateNumber, setCertificateNumber] = useState("");

  const [loading, setLoading] = useState(false);
  const [certificate, setCertificate] = useState<Certificate | null>(null);

  const [message, setMessage] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  // Automatically fill certificate number from URL
  useEffect(() => {
    const number = searchParams.get("number");

    if (number) {
      setCertificateNumber(number);
    }
  }, [searchParams]);

  const handleVerify = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!certificateNumber.trim()) {
      setMessage("Please enter a certificate number.");
      setCertificate(null);
      setIsVerified(false);
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setCertificate(null);
      setIsVerified(false);

      const result = await verifyCertificate(
        certificateNumber.trim()
      );

      if (result.valid && result.certificate) {
        setCertificate(result.certificate);
        setIsVerified(true);
        setMessage("Certificate is valid!");
      } else {
        setMessage("This certificate is invalid or does not exist.");
      }
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Unable to verify certificate."
      );

      setCertificate(null);
      setIsVerified(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="verify-certificate-page">
      <div className="verify-certificate-container">

        <div className="verify-certificate-heading">
          <h1>Verify Certificate</h1>

          <p>
            Verify the authenticity of a certificate issued by DevLearn.
          </p>
        </div>

        <form
          onSubmit={handleVerify}
          className="verify-certificate-form"
        >
          <label htmlFor="certificateNumber">
            Certificate Number
          </label>

          <input
            id="certificateNumber"
            type="text"
            placeholder="Enter your certificate number"
            value={certificateNumber}
            onChange={(event) =>
              setCertificateNumber(event.target.value)
            }
          />

          <button type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Verify Certificate"}
          </button>
        </form>

        {message && (
          <div
            className={
              isVerified
                ? "certificate-verification-success"
                : "certificate-verification-error"
            }
          >
            {isVerified ? "✓ " : "⚠ "}
            {message}
          </div>
        )}

        {certificate && isVerified && (
          <div className="verified-certificate-details">

            <h2>✓ Verified Certificate</h2>

            <div className="verified-certificate-item">
              <span>Student Name</span>
              <strong>{certificate.student_name}</strong>
            </div>

            <div className="verified-certificate-item">
              <span>Course Name</span>
              <strong>{certificate.course_title}</strong>
            </div>

            <div className="verified-certificate-item">
              <span>Certificate Number</span>
              <strong>{certificate.certificate_number}</strong>
            </div>

            <div className="verified-certificate-item">
              <span>Issue Date</span>
              <strong>
                {new Date(certificate.issued_at).toLocaleDateString()}
              </strong>
            </div>

            <div className="certificate-valid-status">
              Certificate Status: VALID
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

export default VerifyCertificate;
