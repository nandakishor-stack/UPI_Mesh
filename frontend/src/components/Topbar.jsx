
import { useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  Wifi,
  WifiOff,
  LogOut,
} from "lucide-react";

function Topbar({ onMenuClick, connected, search, onSearchChange, user, onSignOut }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">

      {/* Left section */}
      <div className="flex items-center gap-4">

        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div>
          <h2 className="text-lg font-bold text-slate-800">
            UPI Mesh Dashboard
          </h2>

          <p className="hidden text-xs text-slate-500 sm:block">
            Offline payment network management
          </p>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3 md:gap-5">

        {/* Search */}
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Search transactions"
            className="w-44 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />

          <span className="rounded border border-slate-200 px-1.5 py-0.5 text-xs text-slate-400">
            /
          </span>
        </div>

        <div className={`hidden items-center gap-2 rounded-full px-3 py-2 sm:flex ${
          connected ? "bg-emerald-50" : "bg-red-50"
        }`}>
          {connected
            ? <Wifi size={15} className="text-emerald-600" />
            : <WifiOff size={15} className="text-red-600" />}
          <span className={`text-xs font-semibold ${
            connected ? "text-emerald-700" : "text-red-700"
          }`}>
            {connected ? "Backend connected" : "Backend offline"}
          </span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setProfileOpen(false);
            }}
            className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100"
            aria-label="Notifications"
          >
            <Bell size={20} />

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-slate-300 ring-2 ring-white" />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-14 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
              <h3 className="font-semibold text-slate-800">
                Notifications
              </h3>

              <p className="mt-3 text-sm text-slate-500">
                No unread backend notifications.
              </p>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
              {user?.fullName?.charAt(0)?.toUpperCase() ?? "U"}
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.fullName ?? "User"}
              </p>

              <p className="text-xs text-slate-500">
                {user?.vpa ?? ""}
              </p>
            </div>

            <ChevronDown size={16} className="hidden text-slate-500 sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-14 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
              <p className="text-sm font-semibold text-slate-800">{user?.fullName}</p>
              <p className="mt-1 break-all text-xs text-slate-500">{user?.email}</p>
              <p className="mt-1 text-xs text-slate-500">{user?.vpa}</p>
              <button
                onClick={onSignOut}
                className="mt-4 inline-flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}

export default Topbar;
