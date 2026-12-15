import { useGoogleAdsAccount } from "./GoogleAdsAccountContext";

export default function GoogleAdsAccountSelector() {
  const {
    clientAccounts,
    selectedAccount,
    selectedAccountId,
    setSelectedAccountId,
    accountsLoading,
    accountsError,
  } = useGoogleAdsAccount();

  if (accountsLoading) {
    return <p>Loading accounts...</p>;
  }

  if (accountsError) {
    return <p className="text-sm text-red-600">{accountsError}</p>;
  }

  if (clientAccounts.length === 0) {
    return <p>No accounts found. Connect a Google Ads account first.</p>;
  }

  return (
    <div className="space-y-3">
      <label
        htmlFor="google-ads-account"
        className="block text-sm font-medium text-gray-700"
      >
        Select Ad Account
      </label>

      <select
        id="google-ads-account"
        value={selectedAccountId}
        onChange={(event) => setSelectedAccountId(event.target.value)}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        {clientAccounts.map((account) => (
          <option key={account.id} value={account.id}>
            {account.descriptiveName || account.customerId}
            {account.provider === "demo" ? " (DEMO)" : ""}
          </option>
        ))}
      </select>

      {selectedAccount && (
        <div className="space-y-1 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <p className="font-medium text-gray-800">
              {selectedAccount.descriptiveName || "Ad Account"}
            </p>

            {selectedAccount.provider === "demo" && (
              <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                DEMO
              </span>
            )}
          </div>

          <p>Customer ID: {selectedAccount.customerId}</p>
          <p>Currency: {selectedAccount.currencyCode || "N/A"}</p>
          <p>Time Zone: {selectedAccount.timeZone || "N/A"}</p>

          {selectedAccount.provider === "google_ads" && (
            <p>
              Google Ads Status: {selectedAccount.googleAdsStatus || "N/A"}
            </p>
          )}

          {selectedAccount.isTestAccount && (
            <p className="font-medium text-amber-700">Test Account</p>
          )}
        </div>
      )}
    </div>
  );
}
