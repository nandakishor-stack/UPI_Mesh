
import {
  LayoutDashboard,
  Send,
  Network,
  Smartphone,
  ArrowLeftRight,
  Wallet,
  ShieldCheck,
  Radio,
  Zap,
  X,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { name: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "PAYMENTS",
    items: [
      { name: "Send Money", icon: Send },
      { name: "Transactions", icon: ArrowLeftRight },
      { name: "Accounts", icon: Wallet },
    ],
  },
  {
    title: "MESH NETWORK",
    items: [
      { name: "Network Monitor", icon: Network },
      { name: "Devices & Bridges", icon: Smartphone },
    ],
  },
  {
    title: "SECURITY",
    items: [
      { name: "Security Monitor", icon: ShieldCheck },
    ],
  },
];

function Sidebar({ activePage, onNavigate, isOpen, onClose, connected }) {
  return (
    <>
      {isOpen && (
        <button
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0
        flex-col border-r border-slate-800 bg-slate-950 text-white
        transition-transform duration-300 lg:sticky lg:top-0 lg:z-20
        lg:translate-x-0
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}>

        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
              <Zap size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold">UPI Mesh</h1>
              <p className="text-xs text-slate-400">
                Offline Payment Network
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
          {navigation.map((section) => (
            <div key={section.title}>
              <p className="mb-3 px-3 text-xs font-semibold tracking-widest text-slate-500">
                {section.title}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.name;

                  return (
                    <button
                      key={item.name}
                      onClick={() => {
                        onNavigate(item.name);
                        onClose();
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                        isActive
                          ? "bg-blue-600 text-white"
                          : "text-slate-400 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <Icon size={19} />
                      {item.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="rounded-xl bg-slate-900 p-4">
            <div className="mb-2 flex items-center gap-2">
              <Radio size={16} className={connected ? "text-emerald-400" : "text-red-400"} />
              <span className="text-sm font-medium">Network Status</span>
            </div>

            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${
                connected ? "bg-emerald-400" : "bg-red-400"
              }`} />
              <span className="text-xs text-slate-400">
                {connected ? "Backend connected" : "Backend unavailable"}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
