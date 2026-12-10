
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import html2pdf from "html2pdf.js";

import { getMyCertificates } from "../services/api";
import type { Certificate } from "../services/api";

function CertificateDetails() {
  const { id } = useParams<{ id: string }>();

  const [certificate, setCertificate] =
    useState<Certificate | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        setLoading(true);
        setError("");

        const certificateId = Number(id);

        if (!Number.isInteger(certificateId) || certificateId <= 0) {
          throw new Error("Invalid certificate ID.");
        }

        const result = await getMyCertificates();

        const foundCertificate = result.certificates.find(
          (item) => item.id === certificateId
        );

        if (!foundCertificate) {
          throw new Error("Certificate not found.");
        }

        setCertificate(foundCertificate);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load certificate."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCertificate();
  }, [id]);

  const handleDownloadPDF = async () => {
    const certificateElement =
      document.getElementById("certificate-to-download");

    if (!certificateElement || !certificate) {
      setError("Unable to find the certificate for download.");
      return;
    }

    try {
      setDownloading(true);
      setError("");

      const options = {
        margin: 8,
        filename: `DevLearn-Certificate-${certificate.certificate_number}.pdf`,
        image: {
          type: "jpeg" as const,
          quality: 0.98,
        },
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "landscape" as const,
        },
      };

      await html2pdf()
        .set(options)
        .from(certificateElement)
        .save();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to download certificate PDF."
      );
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="certificates-message">
        <div className="enrollment-loader"></div>
        <h2>Loading Certificate...</h2>
      </div>
    );
  }

  if (error && !certificate) {
    return (
      <div className="certificates-message">
        <h2>Certificate Unavailable</h2>
        <p className="enrollment-error">{error}</p>

        <Link to="/my-certificates" className="enrollment-button">
          Back to My Certificates
        </Link>
      </div>
    );
  }

  if (!certificate) return null;

  const verificationUrl =
    `/verify-certificate?number=${encodeURIComponent(
      certificate.certificate_number
    )}`;

  return (
    <div className="certificate-details-page">
      <div className="certificate-actions">
        <Link
          to="/my-certificates"
          className="certificate-back-button"
        >
          ← Back to My Certificates
        </Link>

        <button
          type="button"
          className="certificate-print-button"
          onClick={() => window.print()}
        >
          🖨️ Print Certificate
        </button>

        <button
          type="button"
          className="certificate-download-button"
          onClick={handleDownloadPDF}
          disabled={downloading}
        >
          {downloading ? "Preparing PDF..." : "⬇️ Download PDF"}
        </button>
      </div>

      {error && (
        <p className="certificate-download-error">{error}</p>
      )}

      <article
        className="certificate-design"
        id="certificate-to-download"
      >
        <div className="certificate-border">
          <div className="certificate-inner">
            <span className="certificate-brand">
              DEVLEARN
            </span>

            <p className="certificate-tagline">
              DEVELOPER LEARNING PLATFORM
            </p>

            <div className="certificate-divider"></div>

            <h1>CERTIFICATE</h1>

            <h2>OF COMPLETION</h2>

            <p className="certificate-intro">
              This certificate is proudly presented to
            </p>

            <h2 className="certificate-recipient">
              {certificate.student_name}
            </h2>

            <p className="certificate-description">
              For successfully completing all published lessons in
              the course
            </p>

            <h2 className="certificate-course-name">
              {certificate.course_title}
            </h2>

            <div className="certificate-award-icon">🏆</div>

            <p className="certificate-date">
              Issued on{" "}
              {new Date(certificate.issued_at).toLocaleDateString(
                "en-IN",
                {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }
              )}
            </p>

            <div className="certificate-footer">
              <div>
                <strong>DEVLEARN</strong>
                <span>Learning Platform</span>
              </div>

              <div>
                <strong>Certificate ID</strong>
                <span>{certificate.certificate_number}</span>
              </div>
            </div>

            <p className="certificate-verification-note">
              Verify this certificate using its certificate ID.
            </p>

            <Link
              to={verificationUrl}
              className="certificate-verify-link"
            >
              ✓ Verify Certificate Authenticity
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}

export default CertificateDetails;
