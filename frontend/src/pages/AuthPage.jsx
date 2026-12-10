import { useState } from "react";
import { ArrowRight, LockKeyhole, Zap } from "lucide-react";
import {
  loginUser,
  registerUser,
} from "../services/api";

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

function AuthPage({ onAuthenticated, serviceError = "" }) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [vpa, setVpa] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = mode === "register"
        ? await registerUser({ fullName, email, vpa: `${vpa}@mesh`, password })
        : await loginUser({ email, password });
      onAuthenticated(response.data);
    } catch (requestError) {
      if (!requestError.response || requestError.response.status >= 500) {
        console.error("Authentication service failed:", requestError);
      }
      setError(
        requestError.response?.data?.detail ||
        requestError.response?.data?.message ||
        (requestError.response?.status === 401
          ? "Email or password is incorrect."
          : "We could not complete your request. Please try again.")
      );
    } finally {
      setBusy(false);
    }
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden flex-col justify-between bg-gradient-to-br from-blue-700 via-blue-800 to-slate-950 p-10 text-white md:flex">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Zap size={24} />
            </div>
            <div>
              <p className="text-xl font-bold">UPI Mesh</p>
              <p className="text-sm text-blue-100">Offline payment network</p>
            </div>
          </div>
          <div className="max-w-sm">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
              Your payment workspace
            </p>
            <h1 className="text-4xl font-bold leading-tight">
              Stay connected to your account.
            </h1>
            <p className="mt-5 leading-7 text-blue-100">
              Sign in to view your account activity and use the UPI Mesh
              simulator.
            </p>
          </div>
          <p className="text-xs text-blue-200">
            Secure session-based access · Demo ledger
          </p>
        </section>

        <section className="p-6 sm:p-10">
          <div className="mb-8 flex items-center gap-3 md:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Zap size={22} />
            </div>
            <div>
              <p className="font-bold text-slate-900">UPI Mesh</p>
              <p className="text-xs text-slate-500">Offline payment network</p>
            </div>
          </div>

          <div className="mb-8">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <LockKeyhole size={21} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {mode === "login"
                ? "Sign in with your email and password."
                : "Set up your profile to get started."}
            </p>
          </div>

          {(error || serviceError) && (
            <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error || serviceError}
            </p>
          )}

          <form onSubmit={submit} className="space-y-4">
            {mode === "register" && (
              <>
                <p className="rounded-lg bg-blue-50 px-3 py-2 text-xs leading-5 text-blue-800">
                  All fields are required. Choose a unique VPA name without
                  “@mesh”; the suffix is added for you.
                </p>
                <label className="block space-y-2 text-sm font-medium text-slate-700">
                  Full name <span className="text-rose-600">*</span>
                  <input
                    className={fieldClass}
                    type="text"
                    autoComplete="name"
                    minLength={2}
                    maxLength={100}
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                  />
                </label>
                <label className="block space-y-2 text-sm font-medium text-slate-700">
                  VPA name <span className="text-rose-600">*</span>
                  <div className="flex items-center rounded-xl border border-slate-200 pr-4 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">
                    <input
                      className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-sm text-slate-800 outline-none"
                      type="text"
                      autoComplete="username"
                      minLength={3}
                      maxLength={30}
                      pattern={"[a-zA-Z0-9][a-zA-Z0-9._\\x2d]{2,29}"}
                      title="Use 3–30 letters, numbers, dots, underscores or hyphens."
                      required
                      value={vpa}
                      onChange={(event) => setVpa(event.target.value)}
                      placeholder="yourname"
                    />
                    <span className="text-sm text-slate-400">@mesh</span>
                  </div>
                  <span className="block text-xs font-normal text-slate-400">
                    Use 3–30 letters, numbers, dots, underscores or hyphens.
                    Enter only the name, not “@mesh”.
                  </span>
                </label>
              </>
            )}

            <label className="block space-y-2 text-sm font-medium text-slate-700">
              Email address <span className="text-rose-600">*</span>
              <input
                className={fieldClass}
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>

            <label className="block space-y-2 text-sm font-medium text-slate-700">
              Password <span className="text-rose-600">*</span>
              <input
                className={fieldClass}
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                minLength={mode === "register" ? 12 : undefined}
                maxLength={72}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              {mode === "register" && (
                <span className="block text-xs font-normal text-slate-400">
                  Use at least 12 characters.
                </span>
              )}
            </label>

            <button
              type="submit"
              disabled={busy}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            >
              {busy
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
              {!busy && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {mode === "login" ? "New to UPI Mesh?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => changeMode(mode === "login" ? "register" : "login")}
              className="font-semibold text-blue-700 hover:text-blue-800"
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>

          <p className="mt-8 border-t border-slate-100 pt-5 text-xs leading-5 text-slate-400">
            This application is a payment-network demo. It does not connect to a
            bank or process real-money transfers.
          </p>
        </section>
      </div>
    </main>
  );
}

export default AuthPage;
