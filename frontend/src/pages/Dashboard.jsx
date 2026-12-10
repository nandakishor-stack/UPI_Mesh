
import {
  Users,
  ArrowLeftRight,
  Wallet,
  Smartphone,
} from "lucide-react";

import StatCard from "../components/Dashboard/StatCard";
import TransactionChart from "../components/Dashboard/TransactionChart";
import RecentTransactions from "../components/Dashboard/RecentTransactions";
import NetworkStatus from "../components/Dashboard/NetworkStatus";

function Dashboard({ accounts, transactions, mesh, search, onSearchChange }) {
  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance || 0),
    0
  );

  const settledTransactions = transactions.filter(
    (transaction) => transaction.status === "SETTLED"
  ).length;

  const onlineDevices = mesh.devices.filter(
    (device) => device.hasInternet
  ).length;

  return (
    <div className="space-y-7">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Live information from your UPI Mesh backend.
          </p>
        </div>

        <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
          Backend connected
        </span>
      </div>

      {/* Live statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Accounts"
          value={accounts.length.toLocaleString("en-IN")}
          trend="Live"
          subtitle="backend accounts"
          icon={Users}
          iconColor="blue"
        />

        <StatCard
          title="Ledger Transactions"
          value={transactions.length.toLocaleString("en-IN")}
          trend="Live"
          subtitle="latest 20 records"
          icon={ArrowLeftRight}
          iconColor="purple"
        />

        <StatCard
          title="Total Account Balance"
          value={`₹${totalBalance.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
          })}`}
          trend="Live"
          subtitle="sum of account balances"
          icon={Wallet}
          iconColor="orange"
        />

        <StatCard
          title="Internet-connected Devices"
          value={onlineDevices.toLocaleString("en-IN")}
          trend="Live"
          subtitle={`${mesh.devices.length} total devices`}
          icon={Smartphone}
          iconColor="green"
        />

      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TransactionChart transactions={transactions} />
        </div>

        <NetworkStatus mesh={mesh} />
      </div>

      <RecentTransactions
        transactions={transactions}
        search={search}
        onSearchChange={onSearchChange}
      />

      <p className="text-xs text-slate-400">
        Settled transactions in the latest records: {settledTransactions}
      </p>

    </div>
  );
}

export default Dashboard;
