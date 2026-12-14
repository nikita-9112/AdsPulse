
import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";
import { startGoogleAdsOAuth, getSavedGoogleAdsAccounts,
  type GoogleAdsAccount, } from "../../services/googleAdsService";



function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState<GoogleAdsAccount[]>([]);
const [selectedAccountId, setSelectedAccountId] = useState("");
const [accountsLoading, setAccountsLoading] = useState(true);
const [accountsError, setAccountsError] = useState("");


useEffect(() => {
  async function loadAccounts() {
    try {
      setAccountsLoading(true);
      setAccountsError("");

      const savedAccounts = await getSavedGoogleAdsAccounts();

      setAccounts(savedAccounts);

      // Select the first Client Account by default.
      const defaultClient = savedAccounts.find(
        (account) => !account.isManager
      );

      setSelectedAccountId(defaultClient?.id ?? "");
    } catch (error) {
      console.error("Failed to load Google Ads accounts:", error);
      setAccountsError("Unable to load your Google Ads accounts.");
    } finally {
      setAccountsLoading(false);
    }
  }

  loadAccounts();
}, []);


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

  const clientAccounts = accounts.filter(
    (account) => !account.isManager
  );
  
  const selectedAccount = clientAccounts.find(
    (account) => account.id === selectedAccountId
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124]">
      <header className="bg-white border-b border-[#DADCE0] px-8 py-5">
        <h1 className="text-2xl font-bold text-[#1A73E8]">
          AdsPulse
        </h1>

        <p className="mt-1 text-sm text-[#5F6368]">
          Advertising Campaign Analytics & Optimization Platform
        </p>

        <button
          onClick={handleLogout}
          className="rounded-lg border border-[#DADCE0] px-4 py-2 text-sm font-medium text-[#202124] hover:bg-[#F8F9FA]"
        >
          Logout
        </button>

        <button
          onClick={handleConnectGoogleAds}
          className="rounded-lg bg-[#1A73E8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1765CC]"
        >
          Connect Google Ads
        </button>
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
            Google Ads Account
          </h3>

          <p className="mt-1 text-sm text-[#5F6368]">
            Select a Client Account to view its campaign performance.
          </p>

          {accountsLoading ? (
            <p className="mt-4 text-sm text-[#5F6368]">
              Loading accounts...
            </p>
          ) : accountsError ? (
            <p className="mt-4 text-sm text-[#D93025]">
              {accountsError}
            </p>
          ) : clientAccounts.length > 0 ? (
            <div className="mt-4">
              <label
                htmlFor="google-ads-account"
                className="mb-2 block text-sm font-medium"
              >
                Client Account
              </label>

              <select
                id="google-ads-account"
                value={selectedAccountId}
                onChange={(event) => setSelectedAccountId(event.target.value)}
                className="w-full max-w-md rounded-lg border border-[#DADCE0] bg-white px-4 py-3 text-sm outline-none focus:border-[#1A73E8]"
              >
                {clientAccounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.descriptiveName || account.customerId}
                    {" — "}
                    {account.customerId}
                  </option>
                ))}
              </select>

              {selectedAccount && (
                <div className="mt-4 text-sm text-[#5F6368]">
                  <p>
                    Currency: {selectedAccount.currencyCode || "Not available"}
                  </p>
                  <p>
                    Time Zone: {selectedAccount.timeZone || "Not available"}
                  </p>
                  <p>
                    Account Status: {selectedAccount.googleAdsStatus || "Unknown"}
                  </p>
                  {selectedAccount.isTestAccount && (
                    <p className="mt-2 text-[#1A73E8]">
                      Test Account
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#5F6368]">
              No Client Accounts found. Connect a Google Ads Manager Account to get started.
            </p>
          )}
        </div>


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

export default Dashboard;
