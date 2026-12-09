// import { application } from "express";
import React, { useState } from "react";

const Login = ({ onLoginSuccess }) => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const handlesubmit = async (e) => {
    // console.log(e);
    e.preventDefault();
    setError("");
    if (!username.trim() || !password.trim()) {
      setError("Enter both the fields");
      return;
    }
    setLoading(true);
    try {
      //If username exists then check password then log in
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success || !data?.token) {
        throw new Error(
          data?.message ||
            data?.error ||
            "User does not exist or invalid credentials.",
        );
      }
      if (onLoginSuccess) {
        onLoginSuccess(username.trim(), data.token);
      }
    } catch (err) {
      if (
        err instanceof SyntaxError ||
        err.message === "Failed to fetch" ||
        err.name === "TypeError"
      ) {
        setError(
          "Unable to reach the server. Please make sure the backend is running and try again.",
        );
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };
  const handlecreate = async (e) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password.trim()) {
      setError("Enter both the fields");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success || !data?.token) {
        throw new Error(
          data?.message ||
            data?.error ||
            "Unable to create account. Please try again.",
        );
      }
      if (onLoginSuccess) {
        onLoginSuccess(username.trim(), data.token);
      }
    } catch (err) {
      if (
        err instanceof SyntaxError ||
        err.message === "Failed to fetch" ||
        err.name === "TypeError"
      ) {
        setError(
          "Unable to reach the server. Please make sure the backend is running and try again.",
        );
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <div className="bg-gradient-to-br from-green-400 via-emerald-100 to-teal-400 min-h-screen flex justify-center items-center px-4 py-6 sm:p-0">
        <section className="w-full max-w-md md:max-w-none md:w-[70%] min-h-[80vh] flex flex-col items-center">
          <h1 className="text-4xl my-5 font-bold text-center drop-shadow-md">
            <div className="logo font-bold text-slate-800 text-3xl sm:text-4xl md:text-5xl whitespace-nowrap">
              <span className="text-green-600">&lt;</span>
              Retain
              <span className="text-green-600">R/ &gt;</span>
            </div>
          </h1>
          <form
            onSubmit={handlesubmit}
            className="bg-white/60 flex-1 w-full md:w-[80%] mt-5 rounded-3xl shadow-xl border-slate-500 border p-5 sm:p-6 md:p-8 flex flex-col gap-5 "
          >
            <div className="text-2xl font-bold flex justify-center">
              Login/Signup
            </div>
            <div className="">
              <h3 className="font-semibold pl-1 mb-2">Username</h3>
              <input
                type="text"
                value={username}
                placeholder="Enter your username"
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg p-2 focus:outline-none ring-2 ring-green-300"
              />
            </div>
            <div className="">
              <h3 className="font-semibold pl-1 mb-2">Password</h3>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg p-2 focus:outline-none ring-2 ring-green-300"
              />
            </div>
            {error && (
              <p className="text-red-600 text-sm font-medium text-center">
                {error}
              </p>
            )}
            <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-6 md:gap-10">
              <button
                type="submit"
                disabled={loading}
                className="self-center cursor-pointer focus:outline-green-600 bg-green-500/50 backdrop-blur-md rounded-full px-8 py-2.5 w-fit hover:bg-green-500/70 border border-white/50 shadow-lg transition-all font-semibold text-slate-800 disabled:opacity-50"
              >
                {loading ? "Checking..." : "Login"}
              </button>
              <button
                type="button"
                disabled={loading}
                className="self-center cursor-pointer focus:outline-green-600 bg-green-500/50 backdrop-blur-md rounded-full px-8 py-2.5 w-fit hover:bg-green-500/70 border border-white/50 shadow-lg transition-all font-semibold text-slate-800 disabled:opacity-50"
                onClick={handlecreate}
              >
                Create Account
              </button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
};

export default Login;
