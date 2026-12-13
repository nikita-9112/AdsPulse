
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./features/auth/AuthContext";
import Login from "./features/auth/login.tsx";
import Register from "./features/auth/Register.tsx";
import ProtectedRoute from "./features/auth/ProtectedRoute.tsx";

function Dashboard() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124]">
      <header className="bg-white border-b border-[#DADCE0] px-8 py-5">
        <h1 className="text-2xl font-bold text-[#1A73E8]">
          AdsPulse
        </h1>

        <p className="mt-1 text-sm text-[#5F6368]">
          Advertising Campaign Analytics & Optimization Platform
        </p>
      </header>

      <main className="p-8">
        <h2 className="text-3xl font-semibold">
          Welcome to AdsPulse
        </h2>

        <p className="mt-3 text-[#5F6368]">
          Your campaign performance, all in one place.
        </p>

        <div className="mt-8 rounded-xl border border-[#DADCE0] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold">
            Dashboard Overview
          </h3>

          <p className="mt-2 text-sm text-[#5F6368]">
            Your advertising analytics workspace is ready.
          </p>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
