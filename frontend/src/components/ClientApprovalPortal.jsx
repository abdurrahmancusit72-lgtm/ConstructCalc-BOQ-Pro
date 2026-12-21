
import { useRef, useState } from "react";

function ClientApprovalPortal() {
  const [projectName, setProjectName] = useState("");
  const [milestonePhotos, setMilestonePhotos] = useState([]);
  const [blueprint, setBlueprint] = useState(null);
  const [signatureSaved, setSignatureSaved] = useState(false);

  const canvasRef = useRef(null);
  const drawing = useRef(false);

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []);

    const newPhotos = files.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
      verified: false,
    }));

    setMilestonePhotos((previous) => [...previous, ...newPhotos]);
    e.target.value = "";
  };

  const toggleVerification = (index) => {
    setMilestonePhotos((previous) =>
      previous.map((photo, i) =>
        i === index
          ? { ...photo, verified: !photo.verified }
          : photo
      )
    );
  };

  const handleBlueprintUpload = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      setBlueprint({
        name: file.name,
        url: URL.createObjectURL(file),
      });
    }
  };

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    drawing.current = true;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");

    ctx.beginPath();
    ctx.moveTo(
      (e.clientX - rect.left) * (canvas.width / rect.width),
      (e.clientY - rect.top) * (canvas.height / rect.height)
    );
  };

  const draw = (e) => {
    if (!drawing.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");

    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#111827";

    ctx.lineTo(
      (e.clientX - rect.left) * (canvas.width / rect.width),
      (e.clientY - rect.top) * (canvas.height / rect.height)
    );

    ctx.stroke();
    setSignatureSaved(false);
  };

  const stopDrawing = () => {
    drawing.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;

    if (canvas) {
      canvas.getContext("2d").clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );
    }

    setSignatureSaved(false);
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const imageData = ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    );

    const hasDrawing = imageData.data.some(
      (value, index) => index % 4 === 3 && value > 0
    );

    if (!hasDrawing) {
      alert("Please provide your signature first.");
      return;
    }

    setSignatureSaved(true);
    alert("Digital signature captured successfully.");
  };

  const handlePrint = () => {
    window.print();
  };

  const styles = {
    container: {
      color: "#e5e7eb",
      width: "100%",
    },
    card: {
      background: "#111c32",
      border: "1px solid #263653",
      borderRadius: "12px",
      padding: "20px",
      marginBottom: "20px",
    },
    heading: {
      color: "#ffffff",
      fontSize: "20px",
      marginBottom: "16px",
    },
    input: {
      width: "100%",
      padding: "12px",
      background: "#0b1426",
      color: "#ffffff",
      border: "1px solid #344563",
      borderRadius: "7px",
      marginTop: "8px",
      boxSizing: "border-box",
    },
    button: {
      padding: "10px 16px",
      background: "#2563eb",
      color: "#ffffff",
      border: "none",
      borderRadius: "7px",
      cursor: "pointer",
      marginRight: "8px",
      marginTop: "10px",
    },
    preview: {
      width: "100%",
      maxHeight: "260px",
      objectFit: "contain",
      borderRadius: "8px",
      marginTop: "12px",
      background: "#0b1426",
    },
  };

  return (
    <div style={styles.container}>
      <style>
        {`
          @media print {
            body {
              background: white !important;
              color: black !important;
            }

            .sidebar,
            .topbar,
            .no-print {
              display: none !important;
            }

            .main {
              margin: 0 !important;
              padding: 0 !important;
              width: 100% !important;
            }

            .client-print-section {
              background: white !important;
              color: black !important;
              border: 1px solid #ccc !important;
              break-inside: avoid;
            }

            .client-print-section h2,
            .client-print-section h3,
            .client-print-section p {
              color: black !important;
            }

            img {
              max-width: 100%;
            }
          }
        `}
      </style>

      <div className="client-print-section" style={styles.card}>
        <h2 style={styles.heading}>Client Approval Portal</h2>

        <label>
          Project Name
          <input
            style={styles.input}
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Enter project name"
          />
        </label>
      </div>

      <div className="client-print-section" style={styles.card}>
        <h3 style={styles.heading}>Engineer-Verified Milestone Photos</h3>

        <div className="no-print">
          <label>
            Upload Milestone Photos
            <input
              style={styles.input}
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoUpload}
            />
          </label>
        </div>

        {milestonePhotos.length === 0 ? (
          <p>No milestone photos uploaded yet.</p>
        ) : (
          milestonePhotos.map((photo, index) => (
            <div key={`${photo.name}-${index}`} style={{ marginTop: "18px" }}>
              <p>{photo.name}</p>

              <img
                src={photo.url}
                alt={photo.name}
                style={styles.preview}
              />

              <p>
                Engineer Verification:{" "}
                <strong>
                  {photo.verified ? "Verified" : "Pending"}
                </strong>
              </p>

              <button
                className="no-print"
                style={styles.button}
                onClick={() => toggleVerification(index)}
              >
                {photo.verified ? "Remove Verification" : "Mark Verified"}
              </button>
            </div>
          ))
        )}
      </div>

      <div className="client-print-section" style={styles.card}>
        <h3 style={styles.heading}>Architectural Blueprint Preview</h3>

        <div className="no-print">
          <label>
            Upload Blueprint
            <input
              type="file"
              accept="image/*"
              style={styles.input}
              onChange={handleBlueprintUpload}
            />
          </label>
        </div>

        {blueprint ? (
          <>
            <p>{blueprint.name}</p>
            <img
              src={blueprint.url}
              alt="Architectural blueprint"
              style={styles.preview}
            />
          </>
        ) : (
          <p>No architectural blueprint uploaded yet.</p>
        )}
      </div>

      <div className="client-print-section" style={styles.card}>
        <h3 style={styles.heading}>Digital Client Signature</h3>

        <div className="no-print">
          <p>Draw your signature in the box below:</p>

          <canvas
            ref={canvasRef}
            width={600}
            height={180}
            onPointerDown={startDrawing}
            onPointerMove={draw}
            onPointerUp={stopDrawing}
            onPointerLeave={stopDrawing}
            style={{
              width: "100%",
              height: "180px",
              background: "#ffffff",
              borderRadius: "8px",
              touchAction: "none",
              cursor: "crosshair",
            }}
          />

          <button style={styles.button} onClick={clearSignature}>
            Clear Signature
          </button>

          <button style={styles.button} onClick={saveSignature}>
            Capture Signature
          </button>

          <p>
            Signature Status:{" "}
            <strong>
              {signatureSaved ? "Captured" : "Not Captured"}
            </strong>
          </p>
        </div>

        {signatureSaved && canvasRef.current && (
          <img
            src={canvasRef.current.toDataURL("image/png")}
            alt="Client digital signature"
            style={{ maxWidth: "300px", background: "white" }}
          />
        )}
      </div>

      <div className="client-print-section" style={styles.card}>
        <h3 style={styles.heading}>Branded BOQ Contract & Stage Tax Invoice</h3>

        <p>ConstructCalc & BOQ Pro</p>
        <p>Project: {projectName || "Project Name"}</p>
        <p>Document: BOQ Contract / Stage Tax Invoice</p>
        <p>
          Engineer-Verified Photos:{" "}
          {milestonePhotos.filter((photo) => photo.verified).length}
        </p>
        <p>
          Client Signature: {signatureSaved ? "Captured" : "Pending"}
        </p>

        <div className="no-print">
          <button style={styles.button} onClick={handlePrint}>
            Print / Save as PDF
          </button>
        </div>
      </div>
    </div>
  );
}

export default ClientApprovalPortal;
