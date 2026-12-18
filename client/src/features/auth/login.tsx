
import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const successMessage = location.state?.message as string | undefined;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login({ email, password });
      navigate("/dashboard", { replace: true });
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-[#DADCE0] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-[#1A73E8]">
          AdsPulse
        </h1>

        <h2 className="mt-6 text-2xl font-semibold">
          Welcome back
        </h2>

        <p className="mt-2 text-sm text-[#5F6368]">
          Sign in to access your advertising analytics.
        </p>

        {successMessage && (
          <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {successMessage}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#DADCE0] px-3 py-2 outline-none focus:border-[#1A73E8]"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#DADCE0] px-3 py-2 outline-none focus:border-[#1A73E8]"
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <p className="text-sm text-[#D93025]">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#1A73E8] px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5F6368]">
          Don't have an account?{" "}
          <Link to="/register" className="font-medium text-[#1A73E8]">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
