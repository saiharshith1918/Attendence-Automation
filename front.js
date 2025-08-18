// =========== frontend/src/App.jsx =====================
import { useState, useRef, useEffect } from "react";
import axios from "axios";

function App() {
  const [mode, setMode] = useState("register");
  const [name, setName] = useState("");
  const [roll, setRoll] = useState("");
  const [response, setResponse] = useState("");
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    // Get webcam stream
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        videoRef.current.srcObject = stream;
      })
      .catch((err) => console.error("Camera error:", err));
  }, []);

  const captureAndSend = async () => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const imageData = canvas.toDataURL("image/jpeg");

    try {
      const res = await axios.post(
        `http://localhost:5000/${mode === "register" ? "register" : "track"}`,
        mode === "register"
          ? { name, roll, image: imageData }
          : { image: imageData }
      );
      setResponse(res.data.message || "Success");
    } catch (err) {
      setResponse(err.response?.data?.message || "Error occurred");
    }
  };

  return (
    <div className="p-8 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Face Attendance (Live)</h1>

      <div className="flex space-x-4 mb-4">
        <button
          className={`px-4 py-2 rounded ${
            mode === "register" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
          onClick={() => setMode("register")}
        >
          Register
        </button>
        <button
          className={`px-4 py-2 rounded ${
            mode === "track" ? "bg-green-500 text-white" : "bg-gray-200"
          }`}
          onClick={() => setMode("track")}
        >
          Track
        </button>
      </div>

      {mode === "register" && (
        <>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border px-4 py-2 mb-2"
          />
          <input
            type="text"
            placeholder="Roll Number"
            value={roll}
            onChange={(e) => setRoll(e.target.value)}
            className="w-full border px-4 py-2 mb-2"
          />
        </>
      )}

      <div className="relative w-full">
        <video ref={videoRef} autoPlay className="w-full rounded" />
        <canvas
          ref={canvasRef}
          width="640"
          height="480"
          className="hidden"
        ></canvas>
      </div>

      <button
        onClick={captureAndSend}
        className="w-full bg-black text-white px-4 py-2 rounded mt-4"
      >
        {mode === "register" ? "Register Face" : "Mark Attendance"}
      </button>

      {response && <p className="mt-4 text-lg font-semibold">{response}</p>}
    </div>
  );
}

export default App;
// =========== frontend Styling (tailwind.config.js) ===========
// Install Tailwind CSS for styling (optional):
// npm install -D tailwindcss
// npx tailwindcss init
// Add tailwind directives to index.css:
// @tailwind base;
// @tailwind components;
// @tailwind utilities;

// =========== To run ==============
// 1. Start Flask backend: python app.py
// 2. Start React frontend: npm start
// 3. Register a face and track it

// Let me know if you want the attendance list UI or webcam-based live recognition.

