import RecentTransactions from "../components/Dashboard/RecentTransactions";

function Transactions({ transactions, search, onSearchChange }) {
  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-800">Transactions</h1>
        <p className="mt-1 text-sm text-slate-500">
          Latest ledger entries returned by the backend.
        </p>
      </header>
      <RecentTransactions
        transactions={transactions}
        search={search}
        onSearchChange={onSearchChange}
      />
      <p className="text-xs text-slate-400">
        The backend returns the latest 20 transactions.
      </p>
    </section>
  );
}

export default Transactions;
