import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
ArrowLeft,
Eye,
EyeOff,
LockKeyhole,
Mail,
ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function AdminLogin() {
const navigate = useNavigate();
const { login } = useAuth();

const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);
const [error, setError] = useState("");
const [busy, setBusy] = useState(false);

async function handleSubmit(event) {
event.preventDefault();
setError("");
setBusy(true);


try {
  const user = await login(email, password, "admin");

  if (user.role !== "admin") {
    setError("This account does not have administrator access.");
    return;
  }

  navigate("/admin", { replace: true });
} catch (err) {
  setError(
    err.response?.data?.message ||
      "Admin login failed. Please check your credentials."
  );
} finally {
  setBusy(false);
}


}

return ( <div className="min-h-screen bg-cf-cream"> <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-6xl items-center gap-12 px-5 py-12 md:grid-cols-2">
<motion.div
initial={{ opacity: 0, x: -30 }}
animate={{ opacity: 1, x: 0 }}
className="hidden md:block"
> <p className="text-xs font-black uppercase tracking-[0.2em] text-cf-orange">
CONNECTFUND · ADMINISTRATION </p>


      <h1 className="mt-4 text-6xl font-black leading-none tracking-tight">
        Admin
        <br />
        Console.
      </h1>

      <p className="mt-6 max-w-md text-lg leading-8 text-black/55">
        Manage startup verification, review documents,
        oversee platform activity and help keep
        CONNECTFUND trustworthy.
      </p>
    </motion.div>

    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[2rem] border border-black/10 bg-white p-7 shadow-xl md:p-9"
    >
      <div>
        <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-black text-cf-orange">
          <ShieldCheck size={25} />
        </div>

        <p className="text-xs font-black uppercase tracking-[0.2em] text-cf-orange">
          Restricted access
        </p>

        <h2 className="mt-2 text-3xl font-black">
          Admin Login
        </h2>

        <p className="mt-3 text-sm leading-6 text-black/55">
          Sign in using your authorized administrator account.
          Admin accounts cannot be created from this page.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div className="relative">
          <Mail
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-black/35"
          />

          <input
            className="input pl-11"
            type="email"
            placeholder="Admin email address"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="relative">
          <LockKeyhole
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-black/35"
          />

          <input
            className="input px-11"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-2xl bg-cf-orange px-4 py-3.5 font-black transition hover:bg-cf-darkOrange disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Signing in..." : "Login to Admin Console"}
        </button>
      </form>

      <Link
        to="/"
        className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-black/45 hover:text-black"
      >
        <ArrowLeft size={15} />
        Back to home
      </Link>

      <p className="mt-5 text-center text-xs text-black/40">
        Authorized administrators only.
      </p>
    </motion.div>
  </main>
</div>

);
}
