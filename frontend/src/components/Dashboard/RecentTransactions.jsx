
import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  Filter,
} from "lucide-react";

function RecentTransactions({
  transactions = [],
  search: sharedSearch,
  onSearchChange,
}) {
  const [localSearch, setLocalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const search = sharedSearch ?? localSearch;
  const updateSearch = onSearchChange ?? setLocalSearch;

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesSearch = [
        transaction.id,
        transaction.senderVpa,
        transaction.receiverVpa,
        transaction.bridgeNodeId,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(search.toLowerCase())
        );

      const matchesStatus =
        statusFilter === "All" ||
        transaction.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [transactions, search, statusFilter]);

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Recent Transactions
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Actual backend ledger records
          </p>
        </div>

        <span className="text-sm text-slate-500">
          {filteredTransactions.length} results
        </span>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">

        <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
          <Search size={18} className="text-slate-400" />

          <input
            value={search}
            onChange={(e) => updateSearch(e.target.value)}
            placeholder="Search VPA, ID or bridge..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
          <Filter size={17} className="text-slate-400" />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-transparent py-2 text-sm text-slate-600 outline-none"
          >
            <option value="All">All statuses</option>
            <option value="SETTLED">Settled</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead>
            <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
              <th className="pb-4">Transaction</th>
              <th className="pb-4">Sender</th>
              <th className="pb-4">Receiver</th>
              <th className="pb-4">Amount</th>
              <th className="pb-4">Status</th>
              <th className="pb-4">Bridge</th>
              <th className="pb-4">Hops</th>
              <th className="pb-4">Settled At</th>
            </tr>
          </thead>

          <tbody>
            {filteredTransactions.map((transaction) => {
              const isSettled = transaction.status === "SETTLED";

              return (
                <tr
                  key={transaction.id}
                  className="border-b border-slate-50 last:border-0 hover:bg-slate-50"
                >
                  <td className="py-4">
                    <p className="font-semibold text-slate-700">
                      #{transaction.id}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {transaction.bridgeNodeId || "—"}
                    </p>
                  </td>

                  <td className="py-4 text-sm text-slate-600">
                    {transaction.senderVpa}
                  </td>

                  <td className="py-4 text-sm text-slate-600">
                    {transaction.receiverVpa}
                  </td>

                  <td className="py-4 text-sm font-semibold text-slate-700">
                    ₹{Number(transaction.amount).toLocaleString("en-IN")}
                  </td>

                  <td className="py-4">
                    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      isSettled
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                    }`}>
                      {isSettled
                        ? <ArrowDownLeft size={13} />
                        : <ArrowUpRight size={13} />}
                      {transaction.status}
                    </span>
                  </td>

                  <td className="py-4 text-xs text-slate-500">
                    {transaction.bridgeNodeId || "—"}
                  </td>

                  <td className="py-4 text-xs text-slate-500">
                    {transaction.hopCount ?? "—"}
                  </td>

                  <td className="py-4 text-xs text-slate-500">
                    {formatDate(transaction.settledAt)}
                  </td>
                </tr>
              );
            })}

            {filteredTransactions.length === 0 && (
              <tr>
                <td colSpan="8" className="py-10 text-center text-sm text-slate-400">
                  No matching transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default RecentTransactions;
