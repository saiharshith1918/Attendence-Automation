// =========== frontend/src/App.jsx =====================
import { useState } from 'react';
import axios from 'axios';

function App() {
  const [mode, setMode] = useState('register');
  const [name, setName] = useState('');
  const [roll, setRoll] = useState('');
  const [file, setFile] = useState(null);
  const [response, setResponse] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    if (mode === 'register') {
      formData.append('name', name);
      formData.append('roll', roll);
    }

    try {
      const res = await axios.post(
        `http://localhost:5000/${mode === 'register' ? 'register' : 'track'}`,
        formData
      );
      setResponse(res.data.message || 'Success');
    } catch (err) {
      setResponse(err.response?.data?.message || 'Error occurred');
    }
  };

  return (
    <div className="p-8 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Face Attendance App</h1>

      <div className="flex space-x-4 mb-4">
        <button
          className={`px-4 py-2 rounded ${mode === 'register' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          onClick={() => setMode('register')}
        >
          Register
        </button>
        <button
          className={`px-4 py-2 rounded ${mode === 'track' ? 'bg-green-500 text-white' : 'bg-gray-200'}`}
          onClick={() => setMode('track')}
        >
          Track Attendance
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <>
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full border px-4 py-2"
            />
            <input
              type="text"
              placeholder="Roll Number"
              value={roll}
              onChange={(e) => setRoll(e.target.value)}
              required
              className="w-full border px-4 py-2"
            />
          </>
        )}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files[0])}
          required
          className="w-full"
        />
        <button
          type="submit"
          className="w-full bg-black text-white px-4 py-2 rounded"
        >
          {mode === 'register' ? 'Register User' : 'Mark Attendance'}
        </button>
      </form>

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
