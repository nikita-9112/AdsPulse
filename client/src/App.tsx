
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

import { AuthProvider } from "./features/auth/AuthContext";
import Login from "./features/auth/login.tsx";
import Register from "./features/auth/Register.tsx";
import ProtectedRoute from "./features/auth/ProtectedRoute.tsx";
import Dashboard from "./features/dashboard/Dashboard";
import CampaignDetails from "./features/campaigns/CampaignDetails";
import Reports from "./features/reports/Reports";
import Home from "./Home";

import { GoogleAdsAccountProvider } from "./features/accounts/GoogleAdsAccountContext";

function ProtectedLayout() {
  return (
    <GoogleAdsAccountProvider>
      <Outlet />
    </GoogleAdsAccountProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route
                path="/campaigns/:campaignId"
                element={<CampaignDetails />}
              />
              <Route path="/reports" element={<Reports />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

