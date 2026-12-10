function Accounts({ accounts }) {
  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance || 0),
    0
  );

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Accounts</h1>
          <p className="mt-1 text-sm text-slate-500">
            Your account balance from the UPI Mesh demo ledger.
          </p>
        </div>
        <p className="text-sm font-semibold text-slate-700">
          Combined balance: ₹{totalBalance.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </p>
      </header>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <table className="w-full min-w-[520px] text-left">
          <thead>
            <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
              <th className="pb-4">Account holder</th>
              <th className="pb-4">VPA</th>
              <th className="pb-4 text-right">Balance</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => (
              <tr key={account.vpa} className="border-b border-slate-50 last:border-0">
                <td className="py-4 text-sm font-semibold text-slate-700">
                  {account.holderName}
                </td>
                <td className="py-4 text-sm text-slate-500">{account.vpa}</td>
                <td className="py-4 text-right text-sm font-semibold text-slate-700">
                  ₹{Number(account.balance).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
              </tr>
            ))}
            {accounts.length === 0 && (
              <tr>
                <td colSpan="3" className="py-8 text-center text-sm text-slate-400">
                  No accounts are configured in the backend.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Accounts;
