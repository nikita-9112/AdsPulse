
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./features/auth/AuthContext";
import Login from "./features/auth/login.tsx";
import Register from "./features/auth/Register.tsx";
import ProtectedRoute from "./features/auth/ProtectedRoute.tsx";
import Dashboard from "./features/dashboard/Dashboard";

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
