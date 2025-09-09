// import  { useEffect, useState } from "react";
// import prepare, { prepareUtils } from "@webrtc-remote-control/core/remote";
// import Peer from "peerjs";

// export default function Remote() {
//   const [peerId, setPeerId] = useState(null);
//   const [masterId, setMasterId] = useState("");
//   const [api, setApi] = useState(null);

//   useEffect(() => {
//     async function setup() {
//       const utils = prepareUtils();
//       const { bindConnection, getPeerId } = prepare(utils);

//       const peer = new Peer(getPeerId());
//       peer.on("open", (id) => setPeerId(id));

//       // Wait until the user has typed the master ID
//       if (!masterId) return;
//       const apiInst = await bindConnection(peer, masterId);
//       setApi(apiInst);
//     }

//     setup().catch(console.error);
//   }, [masterId]);

//   const sendNav = (page) => {
//     if (!api) return alert("Connect first by entering the master ID above");
//     api.send({ action: "navigate", payload: { page } });
//   };

//   return (
//     <div>
//       <h1>Remote Controller</h1>
//       {peerId && <p>Your ID: {peerId}</p>}
//       <input
//         placeholder="Master Peer ID"
//         value={masterId}
//         onChange={(e) => setMasterId(e.target.value)}
//       />
//       <div>
//         <button onClick={() => sendNav("home")}>Go Home</button>
//         <button onClick={() => sendNav("page1")}>Go to Page 1</button>
//         <button onClick={() => sendNav("page2")}>Go to Page 2</button>
//       </div>
//     </div>
//   );
// }



import { useEffect, useState } from "react";
import prepare, { prepareUtils } from "@webrtc-remote-control/core/remote";
import Peer from "peerjs";

export default function Remote() {
  const [peerId, setPeerId] = useState(null);
  const [masterId, setMasterId] = useState("");
  const [api, setApi] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [currentView, setCurrentView] = useState("connect");
  const [volume, setVolume] = useState(50);

  // Sample data matching master
  const movies = [
    { id: 1, title: "Avatar", genre: "Sci-Fi", poster: "🎬" },
    { id: 2, title: "Inception", genre: "Thriller", poster: "🧠" },
    { id: 3, title: "Interstellar", genre: "Sci-Fi", poster: "🌌" },
    { id: 4, title: "The Dark Knight", genre: "Action", poster: "🦇" }
  ];

  const channels = [
    { id: 1, name: "BBC One", number: "1" },
    { id: 2, name: "ITV", number: "2" },
    { id: 3, name: "Channel 4", number: "4" },
    { id: 4, name: "Netflix", number: "N" },
    { id: 5, name: "Prime Video", number: "P" }
  ];

  useEffect(() => {
    // Check if master ID is in URL hash
    const hashMasterId = window.location.hash.replace('#', '');
    if (hashMasterId) {
      setMasterId(hashMasterId);
    }
  }, []);

  useEffect(() => {
    async function setup() {
      if (!masterId.trim()) return;

      try {
        const utils = prepareUtils();
        const { bindConnection, getPeerId } = prepare(utils);

        // Configure PeerJS with STUN/TURN servers for better cross-network connectivity
        const peerConfig = {
          config: {
            iceServers: [
              // Google's public STUN servers
              { urls: "stun:stun.l.google.com:19302" },
              { urls: "stun:stun1.l.google.com:19302" },
              { urls: "stun:stun2.l.google.com:19302" },
              { urls: "stun:stun3.l.google.com:19302" },
              { urls: "stun:stun4.l.google.com:19302" },
              // Additional STUN servers for better reliability
              { urls: "stun:stun.stunprotocol.org:3478" },
              { urls: "stun:openrelay.metered.ca:80" },
              // Free TURN servers (limited but helpful for cross-network)
              {
                urls: "turn:openrelay.metered.ca:80",
                username: "openrelayproject",
                credential: "openrelayproject"
              },
              {
                urls: "turn:openrelay.metered.ca:443",
                username: "openrelayproject", 
                credential: "openrelayproject"
              }
            ]
          }
        };

        const peer = new Peer(getPeerId(), peerConfig);
        peer.on("open", (id) => {
          setPeerId(id);
          console.log("Remote peer ID:", id);
        });

        console.log("Connecting to master:", masterId);
        const apiInst = await bindConnection(peer, masterId.trim());
        setApi(apiInst);
        setIsConnected(true);
        setCurrentView("controller");

        apiInst.on("disconnect", () => {
          setIsConnected(false);
          setCurrentView("connect");
        });

      } catch (error) {
        console.error("Connection failed:", error);
        alert("Failed to connect to TV. Please check the ID and try again.");
      }
    }

    setup().catch(console.error);
  }, [masterId]);

  const sendCommand = (action, payload = {}) => {
    if (!api) {
      alert("Not connected to TV");
      return;
    }
    console.log("Sending command:", { action, payload });
    api.send({ action, payload });
  };

  const handleVolumeChange = (newVolume) => {
    setVolume(newVolume);
    sendCommand("volumeChange", { volume: newVolume });
  };

  const renderConnectScreen = () => (
    <div style={{
      padding: "20px",
      textAlign: "center",
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      color: "white",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center"
    }}>
      <div style={{
        background: "rgba(255,255,255,0.1)",
        borderRadius: "20px",
        padding: "40px",
        backdropFilter: "blur(10px)"
      }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "20px" }}>
          📱 TV Remote
        </h1>
        <p style={{ fontSize: "1.2rem", marginBottom: "30px", opacity: 0.9 }}>
          Enter the TV's Peer ID or scan the QR code
        </p>
        
        <input
          type="text"
          placeholder="Enter TV Peer ID"
          value={masterId}
          onChange={(e) => setMasterId(e.target.value)}
          style={{
            width: "100%",
            padding: "15px",
            fontSize: "1.1rem",
            borderRadius: "10px",
            border: "none",
            marginBottom: "20px",
            textAlign: "center"
          }}
        />
        
        <button
          onClick={() => setMasterId(masterId)}
          disabled={!masterId.trim()}
          style={{
            width: "100%",
            padding: "15px",
            fontSize: "1.2rem",
            background: masterId.trim() ? "#4CAF50" : "#ccc",
            color: "white",
            border: "none",
            borderRadius: "10px",
            cursor: masterId.trim() ? "pointer" : "not-allowed"
          }}
        >
          Connect to TV
        </button>

        <div style={{ marginTop: "30px", opacity: 0.8 }}>
          <p style={{ fontSize: "0.9rem" }}>
            📷 Use your camera to scan the QR code displayed on your TV
          </p>
        </div>
      </div>
    </div>
  );

  const renderController = () => (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
      padding: "10px",
      fontFamily: "Arial, sans-serif"
    }}>
      {/* Header */}
      <div style={{
        background: "white",
        borderRadius: "15px",
        padding: "15px 20px",
        marginBottom: "15px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
      }}>
        <h1 style={{ margin: 0, fontSize: "1.2rem" }}>📱 TV Remote</h1>
        <div style={{
          background: "#4CAF50",
          color: "white",
          padding: "5px 12px",
          borderRadius: "15px",
          fontSize: "0.8rem"
        }}>
          ✅ Connected
        </div>
      </div>

      {/* Navigation Cards */}
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "1.3rem", marginBottom: "15px", color: "#333" }}>Navigation</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px" }}>
          <button
            onClick={() => sendCommand("navigate", { page: "home" })}
            style={cardButtonStyle("#667eea", "#764ba2")}
          >
            <div style={{ fontSize: "2rem", marginBottom: "5px" }}>🏠</div>
            <div>Home</div>
          </button>
          
          <button
            onClick={() => sendCommand("navigate", { page: "movies" })}
            style={cardButtonStyle("#f093fb", "#f5576c")}
          >
            <div style={{ fontSize: "2rem", marginBottom: "5px" }}>🎬</div>
            <div>Movies</div>
          </button>
          
          <button
            onClick={() => sendCommand("navigate", { page: "tv" })}
            style={cardButtonStyle("#4facfe", "#00f2fe")}
          >
            <div style={{ fontSize: "2rem", marginBottom: "5px" }}>📺</div>
            <div>TV Channels</div>
          </button>
          
          <button
            onClick={() => sendCommand("back")}
            style={cardButtonStyle("#fa709a", "#fee140")}
          >
            <div style={{ fontSize: "2rem", marginBottom: "5px" }}>⬅️</div>
            <div>Back</div>
          </button>
        </div>
      </div>

      {/* Movie Selection */}
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "1.3rem", marginBottom: "15px", color: "#333" }}>Quick Movie Selection</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px" }}>
          {movies.map(movie => (
            <button
              key={movie.id}
              onClick={() => sendCommand("selectMovie", { movieId: movie.id })}
              style={{
                ...cardButtonStyle("#667eea", "#764ba2"),
                fontSize: "0.9rem"
              }}
            >
              <div style={{ fontSize: "1.5rem", marginBottom: "3px" }}>{movie.poster}</div>
              <div style={{ fontWeight: "bold" }}>{movie.title}</div>
              <div style={{ fontSize: "0.7rem", opacity: 0.8 }}>{movie.genre}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Playback Controls */}
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "1.3rem", marginBottom: "15px", color: "#333" }}>Playback Controls</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
          <button
            onClick={() => sendCommand("playPause")}
            style={cardButtonStyle("#ff9a9e", "#fecfef")}
          >
            <div style={{ fontSize: "2rem", marginBottom: "5px" }}>⏯️</div>
            <div>Play/Pause</div>
          </button>
          
          <button
            onClick={() => sendCommand("previous")}
            style={cardButtonStyle("#a18cd1", "#fbc2eb")}
          >
            <div style={{ fontSize: "2rem", marginBottom: "5px" }}>⏮️</div>
            <div>Previous</div>
          </button>
          
          <button
            onClick={() => sendCommand("next")}
            style={cardButtonStyle("#ffecd2", "#fcb69f")}
          >
            <div style={{ fontSize: "2rem", marginBottom: "5px" }}>⏭️</div>
            <div>Next</div>
          </button>
        </div>
      </div>

      {/* Volume Control */}
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "1.3rem", marginBottom: "15px", color: "#333" }}>Volume Control</h2>
        <div style={{
          background: "white",
          borderRadius: "15px",
          padding: "20px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            <button
              onClick={() => handleVolumeChange(Math.max(0, volume - 10))}
              style={smallButtonStyle}
            >
              🔉
            </button>
            
            <div style={{ flex: 1, textAlign: "center" }}>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
                style={{
                  width: "100%",
                  height: "8px",
                  borderRadius: "5px",
                  background: "#ddd",
                  outline: "none"
                }}
              />
              <div style={{ marginTop: "10px", fontSize: "1.2rem", fontWeight: "bold" }}>
                🔊 {volume}%
              </div>
            </div>
            
            <button
              onClick={() => handleVolumeChange(Math.min(100, volume + 10))}
              style={smallButtonStyle}
            >
              🔊
            </button>
          </div>
        </div>
      </div>

      {/* Channel Quick Access */}
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "1.3rem", marginBottom: "15px", color: "#333" }}>Quick Channels</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
          {channels.map(channel => (
            <button
              key={channel.id}
              onClick={() => sendCommand("changeChannel", { channelId: channel.id })}
              style={{
                ...cardButtonStyle("#e0c3fc", "#9bb5ff"),
                fontSize: "0.8rem",
                padding: "12px"
              }}
            >
              <div style={{ fontSize: "1.2rem", fontWeight: "bold", marginBottom: "3px" }}>
                {channel.number}
              </div>
              <div style={{ fontSize: "0.7rem" }}>{channel.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Disconnect Button */}
      <button
        onClick={async () => {
          try {
            if (api) {
              // Properly disconnect from the peer connection
              console.log("Disconnecting from master...");
              await api.disconnect();
            }
          } catch (error) {
            console.log("Disconnect error:", error);
          } finally {
            // Reset the UI state
            setApi(null);
            setIsConnected(false);
            setCurrentView("connect");
            setMasterId("");
            // Clear URL hash
            window.location.hash = "";
          }
        }}
        style={{
          width: "100%",
          padding: "15px",
          background: "#f44336",
          color: "white",
          border: "none",
          borderRadius: "15px",
          fontSize: "1.1rem",
          marginTop: "10px"
        }}
      >
        🔌 Disconnect from TV
      </button>
    </div>
  );

  // Helper function for card button styles
  const cardButtonStyle = (color1, color2) => ({
    background: `linear-gradient(135deg, ${color1} 0%, ${color2} 100%)`,
    color: "white",
    border: "none",
    borderRadius: "15px",
    padding: "20px 15px",
    textAlign: "center",
    cursor: "pointer",
    fontSize: "1rem",
    fontWeight: "600",
    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
    transition: "transform 0.2s, boxShadow 0.2s",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "80px"
  });

  const smallButtonStyle = {
    background: "#667eea",
    color: "white",
    border: "none",
    borderRadius: "10px",
    padding: "10px 15px",
    fontSize: "1.2rem",
    cursor: "pointer"
  };

  return currentView === "connect" ? renderConnectScreen() : renderController();
}