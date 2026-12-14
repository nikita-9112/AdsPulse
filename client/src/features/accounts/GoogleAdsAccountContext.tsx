
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  getSavedGoogleAdsAccounts,
  type GoogleAdsAccount,
} from "../../services/googleAdsService";

interface GoogleAdsAccountContextType {
  accounts: GoogleAdsAccount[];
  clientAccounts: GoogleAdsAccount[];
  selectedAccount: GoogleAdsAccount | null;
  selectedAccountId: string;
  setSelectedAccountId: (id: string) => void;
  accountsLoading: boolean;
  accountsError: string;
  refreshAccounts: () => Promise<void>;
}

const GoogleAdsAccountContext =
  createContext<GoogleAdsAccountContextType | undefined>(undefined);

interface GoogleAdsAccountProviderProps {
  children: ReactNode;
}

export function GoogleAdsAccountProvider({
  children,
}: GoogleAdsAccountProviderProps) {
  const [accounts, setAccounts] = useState<GoogleAdsAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState("");

  async function refreshAccounts() {
    try {
      setAccountsLoading(true);
      setAccountsError("");

      const savedAccounts = await getSavedGoogleAdsAccounts();

      setAccounts(savedAccounts);

      setSelectedAccountId((currentId) => {
        const existingSelection = savedAccounts.find(
          (account) =>
            account.id === currentId && !account.isManager
        );

        if (existingSelection) {
          return existingSelection.id;
        }

        const defaultClient = savedAccounts.find(
          (account) => !account.isManager
        );

        return defaultClient?.id ?? "";
      });
    } catch (error) {
      console.error("Failed to load Google Ads accounts:", error);
      setAccountsError("Unable to load your Google Ads accounts.");
    } finally {
      setAccountsLoading(false);
    }
  }

  useEffect(() => {
    refreshAccounts();
  }, []);

  const clientAccounts = accounts.filter(
    (account) => !account.isManager
  );

  const selectedAccount =
    clientAccounts.find(
      (account) => account.id === selectedAccountId
    ) ?? null;

  return (
    <GoogleAdsAccountContext.Provider
      value={{
        accounts,
        clientAccounts,
        selectedAccount,
        selectedAccountId,
        setSelectedAccountId,
        accountsLoading,
        accountsError,
        refreshAccounts,
      }}
    >
      {children}
    </GoogleAdsAccountContext.Provider>
  );
}

export function useGoogleAdsAccount() {
  const context = useContext(GoogleAdsAccountContext);

  if (!context) {
    throw new Error(
      "useGoogleAdsAccount must be used within GoogleAdsAccountProvider"
    );
  }

  return context;
}
