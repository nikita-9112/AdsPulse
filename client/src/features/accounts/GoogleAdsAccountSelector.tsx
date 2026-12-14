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
    return <p>Loading Google Ads accounts...</p>;
  }

  if (accountsError) {
    return <p className="text-sm text-red-600">{accountsError}</p>;
  }

  if (clientAccounts.length === 0) {
    return <p>No Client Accounts found. Connect a Google Ads account first.</p>;
  }

  return (
    <div className="space-y-3">
      <label
        htmlFor="google-ads-account"
        className="block text-sm font-medium text-gray-700"
      >
        Select Google Ads Account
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
          </option>
        ))}
      </select>

      {selectedAccount && (
        <div className="space-y-1 text-sm text-gray-600">
          <p>Customer ID: {selectedAccount.customerId}</p>
          <p>Currency: {selectedAccount.currencyCode || "N/A"}</p>
          <p>Time Zone: {selectedAccount.timeZone || "N/A"}</p>
          <p>Google Ads Status: {selectedAccount.googleAdsStatus || "N/A"}</p>

          {selectedAccount.isTestAccount && (
            <p className="font-medium text-amber-700">
              Test Account
            </p>
          )}
        </div>
      )}
    </div>
  );
}