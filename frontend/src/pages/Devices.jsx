import NetworkStatus from "../components/Dashboard/NetworkStatus";

function Devices({ mesh }) {
  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-800">Devices &amp; Bridges</h1>
        <p className="mt-1 text-sm text-slate-500">
          Virtual devices and bridge connectivity reported by the mesh simulator.
        </p>
      </header>
      <div className="max-w-2xl">
        <NetworkStatus mesh={mesh} />
      </div>
    </section>
  );
}

export default Devices;
