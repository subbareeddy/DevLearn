
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getMyCertificates } from "../services/api";
import type { Certificate } from "../services/api";

function MyCertificates() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getMyCertificates();

        setCertificates(result.certificates);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load certificates."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  if (loading) {
    return (
      <div className="certificates-message">
        <div className="enrollment-loader"></div>
        <h2>Loading Your Certificates...</h2>
        <p>Please wait while we fetch your certificates.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="certificates-message">
        <h2>Unable to Load Certificates</h2>
        <p className="enrollment-error">{error}</p>

        <Link to="/dashboard" className="enrollment-button">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="my-certificates-page">
      <header className="my-certificates-header">
        <span className="section-label">YOUR ACHIEVEMENTS</span>

        <h1>My Certificates</h1>

        <p>
          Celebrate your learning achievements with DevLearn
          certificates.
        </p>

        <div className="certificate-total">
          <span>Total Certificates Earned</span>
          <strong>{certificates.length}</strong>
        </div>
      </header>

      <main className="my-certificates-content">
        {certificates.length === 0 ? (
          <div className="certificates-empty">
            <div className="certificates-empty-icon">🏆</div>

            <h2>No Certificates Yet</h2>

            <p>
              Complete all published lessons in a course to earn
              your first certificate.
            </p>

            <Link to="/my-enrollments" className="enrollment-button">
              Continue Learning
            </Link>
          </div>
        ) : (
          <div className="certificates-grid">
            {certificates.map((certificate) => (
              <article
                className="certificate-card"
                key={certificate.id}
              >
                <div className="certificate-card-icon">🏆</div>

                <span className="certificate-earned-label">
                  CERTIFICATE EARNED
                </span>

                <h2>{certificate.course_title}</h2>

                <p className="certificate-student-name">
                  Awarded to {certificate.student_name}
                </p>

                <div className="certificate-card-details">
                  <div>
                    <span>Certificate Number</span>
                    <strong>{certificate.certificate_number}</strong>
                  </div>

                  <div>
                    <span>Issued On</span>
                    <strong>
                      {new Date(
                        certificate.issued_at
                      ).toLocaleDateString()}
                    </strong>
                  </div>
                </div>

                <Link
                  to={`/certificates/${certificate.id}`}
                  className="certificate-view-button"
                >
                  View Certificate →
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyCertificates;
