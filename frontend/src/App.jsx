
import { useCallback, useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Dashboard from "./pages/Dashboard";
import Accounts from "./pages/Accounts";
import NetworkMonitor from "./pages/NetworkMonitor";
import SecurityMonitor from "./pages/SecurityMonitor";
import SendMoney from "./pages/SendMoney";
import Transactions from "./pages/Transactions";
import Devices from "./pages/Devices";
import AuthPage from "./pages/AuthPage";
import {
  getCurrentUser,
  getAccounts,
  getMeshState,
  getTransactions,
  logoutUser,
} from "./services/api";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [mesh, setMesh] = useState({ devices: [], idempotencyCacheSize: 0 });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const closeSidebar = () => setSidebarOpen(false);

  const refreshData = useCallback(async () => {
    try {
      const [accountResponse, transactionResponse, meshResponse] =
        await Promise.all([
          getAccounts(),
          getTransactions(),
          getMeshState(),
        ]);

      setAccounts(accountResponse.data);
      setTransactions(transactionResponse.data);
      setMesh(meshResponse.data);
      setError("");
      return true;
    } catch (requestError) {
      console.error("Backend data refresh failed:", requestError);
      setError(
        requestError.response?.data?.message ||
        "Unable to connect to the backend. Check that the backend is running."
      );
      if (requestError.response?.status === 401) {
        setUser(null);
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        const response = await getCurrentUser();
        if (active) setUser(response.data);
      } catch (requestError) {
        if (requestError.response?.status !== 401 && active) {
          setAuthError("Unable to reach the authentication service. Check that the backend is running.");
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) {
      void Promise.resolve().then(refreshData);
    }
  }, [user, refreshData]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      setUser(null);
      setAccounts([]);
      setTransactions([]);
      setMesh({ devices: [], idempotencyCacheSize: 0 });
      setError("");
    } catch (requestError) {
      console.error("Sign out failed:", requestError);
      setError("Sign out failed. Please try again.");
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100/30 border-t-blue-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        onAuthenticated={(authenticatedUser) => {
          setAuthError("");
          setLoading(true);
          setUser(authenticatedUser);
        }}
        serviceError={authError}
      />
    );
  }

  const pageProps = {
    accounts,
    transactions,
    mesh,
    search,
    onSearchChange: setSearch,
    onRefresh: refreshData,
  };

  let page;
  switch (activePage) {
    case "Send Money":
      page = <SendMoney {...pageProps} />;
      break;
    case "Transactions":
      page = <Transactions {...pageProps} />;
      break;
    case "Accounts":
      page = <Accounts accounts={accounts} />;
      break;
    case "Network Monitor":
      page = <NetworkMonitor {...pageProps} />;
      break;
    case "Devices & Bridges":
      page = <Devices mesh={mesh} />;
      break;
    case "Security Monitor":
      page = <SecurityMonitor />;
      break;
    default:
      page = <Dashboard {...pageProps} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-100">

      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
        onClose={closeSidebar}
        connected={!loading && !error}
      />

      <div className="min-w-0 flex-1">
        <Topbar
          onMenuClick={() => setSidebarOpen(true)}
          connected={!loading && !error}
          search={search}
          onSearchChange={setSearch}
          user={user}
          onSignOut={handleLogout}
        />

        <main className="p-5 md:p-8">
          {loading ? (
            <div className="flex min-h-[60vh] items-center justify-center">
              <div className="text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                <p className="mt-4 text-sm text-slate-500">
                  Connecting to the UPI Mesh backend...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-white p-8">
              <h2 className="text-lg font-bold text-red-600">
                Backend connection failed
              </h2>
              <p className="mt-2 text-sm text-slate-500">{error}</p>
              <button
                onClick={() => {
                  setLoading(true);
                  refreshData();
                }}
                className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Retry connection
              </button>
            </div>
          ) : (
            page
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
