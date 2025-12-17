import React, { useState } from "react";

const API_BASE_URL = "http://127.0.0.1:8000";

export default function SignupPage({ onSignup }) {
  const [username, setUsername] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage]   = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!username || !email || !password) {
      setMessage("Please fill all fields");
      return;
    }

    try {
      // We call POST /signup with query params to match your backend signature:
      const res = await fetch(
        `${API_BASE_URL}/signup?username=${encodeURIComponent(username)}&email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
        {
          method: "POST"
        }
      );

      const data = await res.json();
      if (res.ok) {
        setMessage("Signup successful! You can now login.");
        setUsername(""); setEmail(""); setPassword("");
        // optional callback to switch to login view
        if (onSignup) onSignup();
      } else {
        // backend sends detail in JSON { "detail": "..." } on HTTPException
        setMessage(data.detail || "Signup failed");
      }
    } catch (err) {
      setMessage("Server error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-200 via-indigo-200 to-pink-100">
      <form onSubmit={handleSignup} className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md space-y-6">
        <h2 className="text-3xl font-bold text-center text-gray-800">Create account</h2>
        {message && <p className="text-center text-sm text-red-500">{message}</p>}

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        />

        <div className="flex gap-2">
          <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold">Sign up</button>
        </div>
      </form>
    </div>
  );
}
