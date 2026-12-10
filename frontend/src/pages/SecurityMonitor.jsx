import { useEffect, useState } from "react";
import { Copy, ShieldCheck } from "lucide-react";
import { getServerKey } from "../services/api";

function SecurityMonitor() {
  const [serverKey, setServerKey] = useState(null);
  const [error, setError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    let active = true;
    getServerKey()
      .then(({ data }) => {
        if (active) setServerKey(data);
      })
      .catch((requestError) => {
        console.error("Could not load the server public key:", requestError);
        if (active) {
          setError(
            requestError.response?.data?.message ||
            "The backend server key could not be loaded."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const copyPublicKey = async () => {
    try {
      await navigator.clipboard.writeText(serverKey.publicKey);
      setCopyMessage("Public key copied.");
    } catch (copyError) {
      console.error("Could not copy the public key:", copyError);
      setCopyMessage("Clipboard access is unavailable in this browser.");
    }
  };

  return (
    <section className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-800">Security Monitor</h1>
        <p className="mt-1 text-sm text-slate-500">
          Encryption details provided by the backend.
        </p>
      </header>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {serverKey ? (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <ShieldCheck size={22} />
            </span>
            <div>
              <h2 className="font-bold text-slate-800">Server public key available</h2>
              <p className="text-sm text-slate-500">{serverKey.algorithm}</p>
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">
              Hybrid encryption
            </p>
            <p className="text-sm text-slate-500">{serverKey.hybridScheme}</p>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-700">Public key (Base64)</p>
              <button
                onClick={copyPublicKey}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Copy size={14} />
                Copy key
              </button>
            </div>
            <pre className="max-h-48 overflow-auto break-all rounded-lg bg-slate-50 p-4 text-xs text-slate-600">
              {serverKey.publicKey}
            </pre>
            {copyMessage && (
              <p role="status" className="mt-2 text-xs text-slate-500">
                {copyMessage}
              </p>
            )}
          </div>
          <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            Demo note: the backend generates a new key pair on startup. This screen reports encryption metadata; it is not an authentication or fraud-monitoring system.
          </p>
        </div>
      ) : !error ? (
        <p className="text-sm text-slate-500">Loading encryption details...</p>
      ) : null}
    </section>
  );
}

export default SecurityMonitor;
