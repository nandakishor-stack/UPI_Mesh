
import {
  Wifi,
  WifiOff,
  Smartphone,
  Radio,
} from "lucide-react";

function NetworkStatus({ mesh }) {
  const devices = mesh?.devices || [];

  const onlineDevices = devices.filter(
    (device) => device.hasInternet
  ).length;

  const totalPackets = devices.reduce(
    (total, device) => total + device.packetCount,
    0
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Mesh Network
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Live virtual device state
          </p>
        </div>

        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
          <Radio size={21} />
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3">

        <div className="rounded-xl bg-emerald-50 p-3">
          <p className="text-xs text-emerald-700">
            Internet-connected
          </p>

          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {onlineDevices}
          </p>
        </div>

        <div className="rounded-xl bg-blue-50 p-3">
          <p className="text-xs text-blue-700">
            Total devices
          </p>

          <p className="mt-1 text-2xl font-bold text-blue-700">
            {devices.length}
          </p>
        </div>

      </div>

      <div className="mb-5 rounded-xl bg-slate-50 p-3">
        <p className="text-xs text-slate-500">
          Total packet copies held across devices
        </p>

        <p className="mt-1 text-xl font-bold text-slate-800">
          {totalPackets}
        </p>

        <p className="mt-1 text-xs text-slate-400">
          The same packet may exist on multiple devices.
        </p>
      </div>

      <div className="space-y-3">

        {devices.map((device) => (
          <div
            key={device.deviceId}
            className="flex items-center justify-between rounded-xl border border-slate-100 p-3"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                <Smartphone size={18} />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-700">
                  {device.deviceId}
                </p>

                <p className="text-xs text-slate-400">
                  {device.packetCount} packet copies
                </p>
              </div>
            </div>

            <div className={`flex items-center gap-1 text-xs font-semibold ${
              device.hasInternet
                ? "text-emerald-600"
                : "text-slate-400"
            }`}>
              {device.hasInternet
                ? <Wifi size={14} />
                : <WifiOff size={14} />}

              {device.hasInternet ? "Online" : "Offline"}
            </div>
          </div>
        ))}

        {devices.length === 0 && (
          <p className="py-5 text-center text-sm text-slate-400">
            No devices available.
          </p>
        )}

      </div>

      <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
        <span>Idempotency cache</span>
        <span className="font-semibold text-slate-700">
          {mesh?.idempotencyCacheSize ?? 0}
        </span>
      </div>

    </div>
  );
}

export default NetworkStatus;

