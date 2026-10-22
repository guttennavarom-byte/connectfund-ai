import { useState } from "react";

import {
Link,
useNavigate,
useSearchParams,
} from "react-router-dom";

import { motion } from "framer-motion";

import {
ArrowLeft,
BriefcaseBusiness,
Building2,
Eye,
EyeOff,
LockKeyhole,
Mail,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Login() {
const [params] = useSearchParams();
const navigate = useNavigate();
const { login } = useAuth();

const initialRole = ["entrepreneur", "investor"].includes(
params.get("role")
)
? params.get("role")
: "investor";

const [role, setRole] = useState(initialRole);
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
  const user = await login(email, password, role);

  if (user.role === "entrepreneur") {
    navigate("/entrepreneur", { replace: true });
  } else if (user.role === "investor") {
    navigate("/investor", { replace: true });
  } else {
    setError(
      "This account cannot use the investor or entrepreneur login page."
    );
  }
} catch (err) {
  setError(
    err.response?.data?.message ||
      "Login failed. Please check your details."
  );
} finally {
  setBusy(false);
}

}

return ( <div className="min-h-screen bg-cf-cream"> <main
     className="
       mx-auto
       grid
       min-h-[calc(100vh-73px)]
       max-w-6xl
       items-center
       gap-12
       px-5
       py-12
       md:grid-cols-2
     "
   >
{/* LEFT */}


    <motion.div
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      className="hidden md:block"
    >
      <p
        className="
          text-xs
          font-black
          uppercase
          tracking-[0.2em]
          text-cf-orange
        "
      >
        CONNECTFUND
      </p>

      <h1
        className="
          mt-4
          text-6xl
          font-black
          leading-none
          tracking-tight
        "
      >
        Welcome
        <br />
        back.
      </h1>

      <p
        className="
          mt-6
          max-w-md
          text-lg
          leading-8
          text-black/55
        "
      >
        Continue exploring opportunities,
        managing your business idea or
        building your investor profile.
      </p>
    </motion.div>

    {/* FORM */}

    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      className="
        rounded-[2rem]
        border
        border-black/10
        bg-white
        p-7
        shadow-xl
        md:p-9
      "
    >
      <div>
        <p
          className="
            text-xs
            font-black
            uppercase
            tracking-[0.2em]
            text-cf-orange
          "
        >
          Account login
        </p>

        <h2 className="mt-2 text-3xl font-black">
          Login to CONNECTFUND
        </h2>
      </div>

      {/* ROLE SELECTOR: INVESTOR AND ENTREPRENEUR ONLY */}

      <div
        className="
          mt-7
          grid
          grid-cols-2
          gap-2
          rounded-2xl
          bg-cf-cream
          p-1
        "
      >
        <button
          type="button"
          onClick={() => {
            setRole("investor");
            setError("");
          }}
          aria-pressed={role === "investor"}
          className={`
            flex
            items-center
            justify-center
            gap-2
            rounded-xl
            px-2
            py-3
            text-sm
            font-bold
            transition
            ${
              role === "investor"
                ? "bg-black text-white"
                : "text-black/50"
            }
          `}
        >
          <BriefcaseBusiness size={16} />
          <span>Investor</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setRole("entrepreneur");
            setError("");
          }}
          aria-pressed={role === "entrepreneur"}
          className={`
            flex
            items-center
            justify-center
            gap-2
            rounded-xl
            px-2
            py-3
            text-sm
            font-bold
            transition
            ${
              role === "entrepreneur"
                ? "bg-black text-white"
                : "text-black/50"
            }
          `}
        >
          <Building2 size={16} />
          <span>Entrepreneur</span>
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-7 space-y-4"
      >
        {/* EMAIL */}

        <div className="relative">
          <Mail
            size={18}
            className="
              absolute
              left-4
              top-1/2
              -translate-y-1/2
              text-black/35
            "
          />

          <input
            className="input pl-11"
            type="email"
            placeholder="Email address"
            autoComplete="username"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            required
          />
        </div>

        {/* PASSWORD */}

        <div className="relative">
          <LockKeyhole
            size={18}
            className="
              absolute
              left-4
              top-1/2
              -translate-y-1/2
              text-black/35
            "
          />

          <input
            className="input px-11"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            required
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            className="
              absolute
              right-4
              top-1/2
              -translate-y-1/2
              text-black/40
            "
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        </div>

        {/* ERROR */}

        {error && (
          <div
            role="alert"
            className="
              rounded-2xl
              bg-red-50
              p-4
              text-sm
              font-semibold
              text-red-700
            "
          >
            {error}
          </div>
        )}

        {/* LOGIN */}

        <button
          type="submit"
          disabled={busy}
          className="
            w-full
            rounded-2xl
            bg-cf-orange
            px-4
            py-3.5
            font-black
            transition
            hover:bg-cf-darkOrange
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          {busy ? "Signing in..." : "Login"}
        </button>
      </form>

      {/* REGISTER */}

      <div
        className="
          mt-6
          text-center
          text-sm
          text-black/55
        "
      >
        Don't have an account?{" "}

        <Link
          to={`/register/${role}`}
          className="
            font-black
            text-black
            underline
            underline-offset-4
          "
        >
          Create {role} account
        </Link>
      </div>

      {/* BACK TO HOME */}

      <Link
        to="/"
        className="
          mt-5
          flex
          items-center
          justify-center
          gap-2
          text-sm
          font-semibold
          text-black/45
          hover:text-black
        "
      >
        <ArrowLeft size={15} />
        Back to home
      </Link>
    </motion.div>
  </main>
</div>
);
}
