import React, { useState } from "react";
const API_BASE_URL = "http://127.0.0.1:8000";

export default function LoginPage({ onLogin, showSignup }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          username: email,
          password: password
        })
      });
      const data = await res.json();
      if (!res.ok) {
        const errorMsg =
          Array.isArray(data.detail)
            ? data.detail[0].msg
            : data.detail || "Login failed";
        setMessage(errorMsg);
        return;
      }
        // store token and notify parent
        localStorage.setItem("token", data.access_token);
        setMessage("Login successful!");
        if (onLogin) onLogin();
      
    } catch (err) {
      setMessage("Server error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-200 via-indigo-200 to-pink-100">
      <form onSubmit={handleLogin} className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md space-y-6">
        <h2 className="text-3xl font-bold text-center text-gray-800">Login</h2>
        {message && <p className="text-center text-sm text-red-500">{message}</p>}
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 border rounded-lg" />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 border rounded-lg" />
        <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-lg">Login</button>

        <div className="text-center">
          <button type="button" onClick={() => showSignup && showSignup(true)} className="text-sm text-indigo-600 underline mt-2">Create account</button>
        </div>
      </form>
    </div>
  );
}
