import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Master from "./Master";
import Remote from "./Remote";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/master" element={<Master />} />
        <Route path="/remote" element={<Remote />} />
        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Router>
  );
}

function HomePage() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      fontFamily: "Arial, sans-serif",
      color: "white",
      textAlign: "center",
      padding: "20px"
    }}>
      <div style={{
        background: "rgba(255,255,255,0.1)",
        borderRadius: "20px",
        padding: "40px",
        backdropFilter: "blur(10px)",
        maxWidth: "500px",
        width: "100%"
      }}>
        <h1 style={{
          fontSize: "3rem",
          marginBottom: "20px",
          background: "linear-gradient(45deg, #fff, #f0f0f0)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent"
        }}>
          📺 Smart TV Remote
        </h1>

        <p style={{
          fontSize: "1.2rem",
          marginBottom: "40px",
          opacity: 0.9,
          lineHeight: "1.6"
        }}>
          Connect your phone to your TV for the ultimate remote control experience
        </p>

        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          width: "100%"
        }}>
          <Link
            to="/master"
            style={{
              textDecoration: "none",
              background: "linear-gradient(135deg, #4CAF50 0%, #45a049 100%)",
              color: "white",
              padding: "20px 30px",
              borderRadius: "15px",
              fontSize: "1.3rem",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
              transition: "transform 0.2s, boxShadow 0.2s"
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 6px 20px rgba(0,0,0,0.3)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 4px 15px rgba(0,0,0,0.2)";
            }}
          >
            📺 TV Mode (Master)
          </Link>

          <Link
            to="/remote"
            style={{
              textDecoration: "none",
              background: "linear-gradient(135deg, #2196F3 0%, #1976D2 100%)",
              color: "white",
              padding: "20px 30px",
              borderRadius: "15px",
              fontSize: "1.3rem",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
              transition: "transform 0.2s, boxShadow 0.2s"
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 6px 20px rgba(0,0,0,0.3)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 4px 15px rgba(0,0,0,0.2)";
            }}
          >
            📱 Phone Mode (Remote)
          </Link>
        </div>

        <div style={{
          marginTop: "40px",
          padding: "20px",
          background: "rgba(255,255,255,0.1)",
          borderRadius: "10px",
          fontSize: "0.9rem",
          opacity: 0.8
        }}>
          <p style={{ marginBottom: "10px" }}>
            <strong>How it works:</strong>
          </p>
          <p style={{ marginBottom: "5px" }}>
            1. Open TV Mode on your television or computer
          </p>
          <p style={{ marginBottom: "5px" }}>
            2. Open Phone Mode on your mobile device
          </p>
          <p style={{ marginBottom: "5px" }}>
            3. Scan the QR code or enter the connection ID
          </p>
          <p>
            4. Control your TV from your phone!
          </p>
        </div>
      </div>
    </div>)
}