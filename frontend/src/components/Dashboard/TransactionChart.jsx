import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function TransactionChart({ transactions = [] }) {
  const chartData = useMemo(() => {
    const totals = new Map();

    transactions
      .filter((transaction) => transaction.status === "SETTLED")
      .forEach((transaction) => {
      const date = transaction.settledAt
        ? new Date(transaction.settledAt)
        : null;
      const key = date && !Number.isNaN(date.getTime())
        ? date.toLocaleDateString("en-CA")
        : "Unknown";

      totals.set(
        key,
        (totals.get(key) || 0) + Number(transaction.amount || 0)
      );
      });

    return Array.from(totals.entries())
      .filter(([key]) => key !== "Unknown")
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([date, amount]) => ({
        date,
        amount,
      }));
  }, [transactions]);

  return (
    <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-800">
          Transaction Activity
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Settled transaction volume by date
        </p>
      </div>

      {chartData.length > 0 ? (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="transactionAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                tickFormatter={(value) => `₹${value}`}
              />
              <Tooltip
                formatter={(value) => [
                  `₹${Number(value).toLocaleString("en-IN")}`,
                  "Amount",
                ]}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#2563eb"
                strokeWidth={2}
                fill="url(#transactionAmount)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-72 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-400">
          No transaction activity available.
        </div>
      )}
    </div>
  );
}

export default TransactionChart;
