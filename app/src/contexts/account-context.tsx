"use client";

import * as React from "react";

interface AccountContextType {
  selectedAccountId: string | null;
  setSelectedAccountId: (id: string | null) => void;
}

const AccountContext = React.createContext<AccountContextType | undefined>(undefined);

const STORAGE_KEY = "meta-mind-selected-account";

interface AccountProviderProps {
  children: React.ReactNode;
  defaultAccountId: string | null;
}

export function AccountProvider({ children, defaultAccountId }: AccountProviderProps) {
  const [selectedAccountId, setSelectedAccountId] = React.useState<string | null>(() => {
    // On initial render, try to get from localStorage first
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return stored;
      }
    }
    return defaultAccountId;
  });

  // Persist to localStorage whenever selection changes
  React.useEffect(() => {
    if (selectedAccountId) {
      localStorage.setItem(STORAGE_KEY, selectedAccountId);
    }
  }, [selectedAccountId]);

  // If the stored account doesn't exist anymore (deleted), fall back to default
  React.useEffect(() => {
    if (!selectedAccountId && defaultAccountId) {
      setSelectedAccountId(defaultAccountId);
    }
  }, [defaultAccountId, selectedAccountId]);

  const value = React.useMemo(
    () => ({ selectedAccountId, setSelectedAccountId }),
    [selectedAccountId]
  );

  return (
    <AccountContext.Provider value={value}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const context = React.useContext(AccountContext);
  if (context === undefined) {
    throw new Error("useAccount must be used within an AccountProvider");
  }
  return context;
}
