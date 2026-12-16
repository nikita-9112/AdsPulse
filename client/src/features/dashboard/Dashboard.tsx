
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";
import { startGoogleAdsOAuth} from "../../services/googleAdsService";


import GoogleAdsAccountSelector from "../accounts/GoogleAdsAccountSelector";
import CampaignPerformance from "../campaigns/CampaignPerformance";
import CampaignList from "../campaigns/CampaignList";



function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();


  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  async function handleConnectGoogleAds() {
    try {
      const authorizationUrl = await startGoogleAdsOAuth();
      window.location.assign(authorizationUrl);
    } catch (error) {
      console.error("Google Ads connection failed:", error);
      alert("Unable to start Google Ads connection. Please try again.");
    }
  }


  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124]">
      <header className="bg-white border-b border-[#DADCE0] px-4 sm:px-8 py-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

          <div>
            <h1 className="text-2xl font-bold text-[#1A73E8]">
              AdsPulse
            </h1>

            <p className="mt-1 text-sm text-[#5F6368]">
              Advertising Campaign Analytics & Optimization Platform
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <button
              onClick={() => navigate("/reports")}
              className="rounded-lg border border-[#DADCE0] px-4 py-2 text-sm font-medium text-[#1A73E8] hover:bg-blue-50"
            >
              Reports & Export
            </button>

            <button
              onClick={handleConnectGoogleAds}
              className="rounded-lg bg-[#1A73E8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1765CC]"
            >
              Connect Google Ads
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-[#DADCE0] px-4 py-2 text-sm font-medium text-[#202124] hover:bg-[#F8F9FA]"
            >
              Logout
            </button>

          </div>
        </div>
      </header>

      <main className="p-8">
        <h2 className="text-3xl font-semibold">
          Welcome, {user?.displayName || user?.email}!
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


      <div className="mt-8 rounded-xl border border-[#DADCE0] bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">
          Google Ads Account
        </h3>

        <GoogleAdsAccountSelector />
      </div>

      <CampaignList />
      <CampaignPerformance />
     


      
      </main>
    </div>
  );
}

export default Dashboard;
