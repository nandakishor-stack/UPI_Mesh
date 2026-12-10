import { useState } from "react";
import { ArrowRight, Send } from "lucide-react";
import { sendDemoPayment } from "../services/api";

function SendMoney({ accounts, mesh, onRefresh }) {
  const account = accounts[0];
  const [receiverVpa, setReceiverVpa] = useState("");
  const [amount, setAmount] = useState("500.00");
  const [pin, setPin] = useState("");
  const [startDevice, setStartDevice] = useState("phone-bridge");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");

  const submitPayment = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResult("");

    try {
      const response = await sendDemoPayment({
        receiverVpa,
        amount: Number(amount),
        pin,
        startDevice,
      });
      setResult(
        `Encrypted packet ${response.data.packetId.slice(0, 8)} was injected at ${response.data.injectedAt}. Run a gossip round, then flush the bridge to settle it.`
      );
      setPin("");
      await onRefresh();
    } catch (requestError) {
      console.error("Could not inject payment packet:", requestError);
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "The payment packet could not be injected."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-800">Send Money</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create an encrypted payment packet and inject it into the simulated mesh.
        </p>
      </header>

      <form
        onSubmit={submitPayment}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-medium text-slate-700">
            Your account
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <p className="font-semibold">{account?.holderName ?? "Account unavailable"}</p>
              <p className="mt-0.5 text-xs font-normal text-slate-500">
                {account?.vpa ?? "Sign in again to reload your account"}
              </p>
              <p className="mt-2 text-xs font-normal text-slate-600">
                Available balance: ₹{Number(account?.balance ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
          </label>

          <label className="space-y-2 text-sm font-medium text-slate-700">
            Recipient VPA
            <input
              type="text"
              autoComplete="off"
              required
              maxLength={35}
              value={receiverVpa}
              onChange={(event) => setReceiverVpa(event.target.value)}
              placeholder="recipient@mesh"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5"
            />
            <span className="block text-xs font-normal text-slate-400">
              Enter the recipient's registered UPI Mesh VPA.
            </span>
          </label>

          <label className="space-y-2 text-sm font-medium text-slate-700">
            Amount (INR)
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5"
            />
          </label>

          <label className="space-y-2 text-sm font-medium text-slate-700">
            Demo PIN
            <input
              type="password"
              inputMode="numeric"
              autoComplete="new-password"
              minLength={4}
              maxLength={6}
              pattern="[0-9]{4,6}"
              required
              value={pin}
              onChange={(event) => setPin(event.target.value)}
              placeholder="4–6 digits"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5"
            />
            <span className="block text-xs font-normal text-slate-400">
              This demo hashes the PIN into the encrypted instruction; it does not authenticate with a bank.
            </span>
          </label>

          <label className="space-y-2 text-sm font-medium text-slate-700 sm:col-span-2">
            Inject packet at device
            <select
              required
              value={startDevice}
              onChange={(event) => setStartDevice(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5"
            >
              {mesh.devices.map((device) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.deviceId}{device.hasInternet ? " (bridge)" : " (offline)"}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {result && (
          <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {result}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || accounts.length === 0 || mesh.devices.length === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send size={16} />
          {busy ? "Injecting..." : "Inject into mesh"}
          {!busy && <ArrowRight size={16} />}
        </button>
      </form>

      <p className="text-sm text-slate-500">
        Payments remain pending in the simulated mesh until a bridge device uploads them. Use Network Monitor to run gossip and flush bridge packets.
      </p>
    </section>
  );
}

export default SendMoney;
