import { useState } from "react";
import { RefreshCw, Radio, UploadCloud } from "lucide-react";
import NetworkStatus from "../components/Dashboard/NetworkStatus";
import {
  flushBridgePackets,
  resetMesh,
  runGossipRound,
} from "../services/api";

function NetworkMonitor({ mesh, onRefresh }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [activity, setActivity] = useState("");

  const runAction = async (action, operation, describe) => {
    setBusy(action);
    setError("");
    setActivity("");
    try {
      const response = await operation();
      setActivity(describe(response.data));
      await onRefresh();
    } catch (requestError) {
      console.error(`Mesh action "${action}" failed:`, requestError);
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        `The ${action} operation failed.`
      );
    } finally {
      setBusy("");
    }
  };

  const handleReset = () => {
    if (!window.confirm("Clear all mesh packets and the idempotency cache?")) {
      return;
    }
    runAction(
      "reset",
      resetMesh,
      (data) => data.status || "Mesh and idempotency cache cleared."
    );
  };

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-800">Network Monitor</h1>
        <p className="mt-1 text-sm text-slate-500">
          Operate the backend mesh simulator and inspect packet delivery.
        </p>
      </header>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <button
          disabled={Boolean(busy)}
          onClick={() => runAction(
            "gossip",
            runGossipRound,
            (data) => `Gossip completed: ${data.transfers} packet transfer(s).`
          )}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Radio size={16} />
          {busy === "gossip" ? "Running..." : "Run gossip round"}
        </button>
        <button
          disabled={Boolean(busy)}
          onClick={() => runAction(
            "flush",
            flushBridgePackets,
            (data) => data.results?.length
              ? `Bridge flush attempted ${data.uploadsAttempted} upload(s): ${data.results.map((result) => `${result.bridgeNode} ${result.packetId} ${result.outcome}${result.reason ? ` (${result.reason})` : ""}`).join("; ")}`
              : "No bridge packets were available to upload."
          )}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          <UploadCloud size={16} />
          {busy === "flush" ? "Uploading..." : "Flush bridge packets"}
        </button>
        <button
          disabled={Boolean(busy)}
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          {busy === "reset" ? "Resetting..." : "Reset mesh"}
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {activity && (
        <p role="status" className="break-words rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-800">
          {activity}
        </p>
      )}

      <div className="max-w-2xl">
        <NetworkStatus mesh={mesh} />
      </div>
    </section>
  );
}

export default NetworkMonitor;
