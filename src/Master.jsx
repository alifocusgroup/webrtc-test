// import { useEffect, useState } from "react";
// import { QRCodeSVG } from "qrcode.react";
// import prepare, { prepareUtils } from "@webrtc-remote-control/core/master";
// import Peer from "peerjs";

// export default function Master() {
//   const [peerId, setPeerId] = useState(null);
//   const [isConnected, setIsConnected] = useState(false);
//   const [page, setPage] = useState("home");

//   useEffect(() => {
//     async function setup() {
//       const utils = prepareUtils();
//       const { bindConnection, getPeerId } = prepare(utils);

//       const peer = new Peer(getPeerId());
//       peer.on("open", (id) => setPeerId(id));

//       const api = await bindConnection(peer);

//       api.on("remote.connect", ({ id }) => setIsConnected(true));
//       api.on("remote.disconnect", ({ id }) => setIsConnected(false));
//       api.on("data", ({ id }, data) => {
//         console.log("Received:", data);
//         if (data.action === "navigate" && data.payload.page) {
//           setPage(data.payload.page);
//         }
//       });
//     }

//     setup().catch(console.error);
//   }, []);

//   return (
//     <div>
//       <h1>Master App</h1>
//       {peerId && <QRCodeSVG value={peerId} />}
//       <p>Status: <strong>{isConnected ? "Connected" : "Not connected"}</strong></p>
//       <div>
//         {page === "home" && <h2>Home</h2>}
//         {page === "page1" && <h2>Page 1</h2>}
//         {page === "page2" && <h2>Page 2</h2>}
//       </div>
//     </div>
//   );
// }


import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import prepare, { prepareUtils } from "@webrtc-remote-control/core/master";
import Peer from "peerjs";

export default function Master() {
  const [peerId, setPeerId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectedDevices, setConnectedDevices] = useState([]);
  const [currentPage, setCurrentPage] = useState("home");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [volume, setVolume] = useState(50);
  const [isPlaying, setIsPlaying] = useState(false);

  // Sample data for demonstration
  const movies = [
    { id: 1, title: "Avatar", genre: "Sci-Fi", duration: "162 min", poster: "🎬" },
    { id: 2, title: "Inception", genre: "Thriller", duration: "148 min", poster: "🧠" },
    { id: 3, title: "Interstellar", genre: "Sci-Fi", duration: "169 min", poster: "🌌" },
    { id: 4, title: "The Dark Knight", genre: "Action", duration: "152 min", poster: "🦇" }
  ];

  const channels = [
    { id: 1, name: "BBC One", number: "1" },
    { id: 2, name: "ITV", number: "2" },
    { id: 3, name: "Channel 4", number: "4" },
    { id: 4, name: "Netflix", number: "N" },
    { id: 5, name: "Prime Video", number: "P" }
  ];

  useEffect(() => {
    async function setup() {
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
        console.log("Master peer ID:", id);
      });

      const api = await bindConnection(peer);

      api.on("remote.connect", ({ id }) => {
        setIsConnected(true);
        setConnectedDevices(prev => [...prev.filter(d => d !== id), id]);
        console.log("Remote connected:", id);
      });

      api.on("remote.disconnect", ({ id }) => {
        console.log("Remote disconnected:", id);
        setConnectedDevices(prev => {
          const newDevices = prev.filter(d => d !== id);
          // If no devices are left connected, reset the UI
          if (newDevices.length === 0) {
            setIsConnected(false);
            setCurrentPage("home");
          }
          return newDevices;
        });
      });

      api.on("data", ({ id }, data) => {
        console.log("Received from remote:", data);
        handleRemoteAction(data);
      });
    }

    setup().catch(console.error);
  }, []);

  const handleRemoteAction = (data) => {
    switch (data.action) {
      case "navigate":
        setCurrentPage(data.payload.page);
        break;
      case "selectMovie":
        setSelectedMovie(movies.find(m => m.id === data.payload.movieId));
        setCurrentPage("movieDetails");
        break;
      case "playPause":
        setIsPlaying(!isPlaying);
        break;
      case "changeChannel":
        setCurrentPage("tv");
        break;
      case "volumeChange":
        setVolume(data.payload.volume);
        break;
      case "back":
        if (currentPage === "movieDetails") {
          setCurrentPage("movies");
          setSelectedMovie(null);
        } else {
          setCurrentPage("home");
        }
        break;
      default:
        console.log("Unknown action:", data.action);
    }
  };

  const renderContent = () => {
    switch (currentPage) {
      case "home":
        return (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <h1 style={{ fontSize: "4rem", color: "#333", marginBottom: "20px" }}>
              📺 Smart TV
            </h1>
            <p style={{ fontSize: "1.5rem", color: "#666" }}>
              Welcome to your entertainment center
            </p>
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(2, 1fr)", 
              gap: "30px", 
              marginTop: "40px",
              maxWidth: "800px",
              margin: "40px auto"
            }}>
              <div style={{ 
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                borderRadius: "20px",
                padding: "40px",
                color: "white"
              }}>
                <h3 style={{ fontSize: "2rem", marginBottom: "10px" }}>🎬 Movies</h3>
                <p>Browse your movie collection</p>
              </div>
              <div style={{ 
                background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                borderRadius: "20px",
                padding: "40px",
                color: "white"
              }}>
                <h3 style={{ fontSize: "2rem", marginBottom: "10px" }}>📻 TV Channels</h3>
                <p>Watch live television</p>
              </div>
            </div>
          </div>
        );

      case "movies":
        return (
          <div style={{ padding: "20px" }}>
            <h2 style={{ fontSize: "3rem", color: "#333", marginBottom: "30px" }}>
              🎬 Movie Collection
            </h2>
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", 
              gap: "20px" 
            }}>
              {movies.map(movie => (
                <div key={movie.id} style={{
                  background: "white",
                  borderRadius: "15px",
                  padding: "20px",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                  border: "2px solid #eee"
                }}>
                  <div style={{ fontSize: "4rem", textAlign: "center", marginBottom: "15px" }}>
                    {movie.poster}
                  </div>
                  <h3 style={{ fontSize: "1.5rem", marginBottom: "10px" }}>{movie.title}</h3>
                  <p style={{ color: "#666", marginBottom: "5px" }}>Genre: {movie.genre}</p>
                  <p style={{ color: "#666" }}>Duration: {movie.duration}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case "movieDetails":
        return selectedMovie ? (
          <div style={{ padding: "40px", textAlign: "center" }}>
            <div style={{ fontSize: "8rem", marginBottom: "20px" }}>
              {selectedMovie.poster}
            </div>
            <h2 style={{ fontSize: "3rem", marginBottom: "20px" }}>{selectedMovie.title}</h2>
            <p style={{ fontSize: "1.5rem", color: "#666", marginBottom: "10px" }}>
              {selectedMovie.genre} • {selectedMovie.duration}
            </p>
            <div style={{
              fontSize: "2rem",
              margin: "40px 0",
              color: isPlaying ? "#4CAF50" : "#666"
            }}>
              {isPlaying ? "▶️ Playing..." : "⏸️ Paused"}
            </div>
            <div style={{ fontSize: "1.5rem", margin: "20px 0" }}>
              🔊 Volume: {volume}%
            </div>
          </div>
        ) : null;

      case "tv":
        return (
          <div style={{ padding: "20px" }}>
            <h2 style={{ fontSize: "3rem", color: "#333", marginBottom: "30px" }}>
              📻 TV Channels
            </h2>
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", 
              gap: "20px" 
            }}>
              {channels.map(channel => (
                <div key={channel.id} style={{
                  background: "white",
                  borderRadius: "15px",
                  padding: "30px",
                  textAlign: "center",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                  border: "2px solid #eee"
                }}>
                  <div style={{ 
                    fontSize: "3rem", 
                    fontWeight: "bold", 
                    marginBottom: "10px",
                    color: "#333"
                  }}>
                    {channel.number}
                  </div>
                  <h3 style={{ fontSize: "1.3rem" }}>{channel.name}</h3>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <h2>Unknown page: {currentPage}</h2>
          </div>
        );
    }
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
      fontFamily: "Arial, sans-serif"
    }}>
      {/* Header */}
      <div style={{
        background: "white",
        padding: "20px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <h1 style={{ margin: 0, fontSize: "1.5rem" }}>Smart TV Master</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div style={{
            padding: "8px 16px",
            borderRadius: "20px",
            background: isConnected ? "#4CAF50" : "#f44336",
            color: "white",
            fontSize: "0.9rem"
          }}>
            {isConnected ? `✅ Connected (${connectedDevices.length})` : "❌ Not Connected"}
          </div>
        </div>
      </div>

      {/* Connection Setup */}
      {!isConnected && (
        <div style={{
          textAlign: "center",
          padding: "40px",
          background: "white",
          margin: "20px",
          borderRadius: "15px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)"
        }}>
          <h2 style={{ fontSize: "2rem", marginBottom: "20px" }}>
            📱 Connect Your Phone
          </h2>
          <p style={{ fontSize: "1.2rem", color: "#666", marginBottom: "30px" }}>
            Scan the QR code with your phone to use it as a remote control
          </p>
          {peerId && (
            <div style={{ display: "inline-block" }}>
              <QRCodeSVG 
                value={`${window.location.origin}/remote#${peerId}`}
                size={200}
                style={{
                  padding: "20px",
                  background: "white",
                  borderRadius: "10px",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
                }}
              />
              <p style={{ marginTop: "15px", fontSize: "0.9rem", color: "#666" }}>
                Peer ID: {peerId}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Main Content */}
      {isConnected && (
        <div style={{ padding: "20px" }}>
          <div style={{
            background: "rgba(255,255,255,0.9)",
            borderRadius: "15px",
            minHeight: "70vh",
            boxShadow: "0 4px 15px rgba(0,0,0,0.1)"
          }}>
            {renderContent()}
          </div>
        </div>
      )}

      {/* Connected notification */}
      {isConnected && (
        <div style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          background: "#4CAF50",
          color: "white",
          padding: "15px 25px",
          borderRadius: "25px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
          fontSize: "1rem"
        }}>
          📱 Remote connected and ready!
        </div>
      )}
    </div>
  );
}


