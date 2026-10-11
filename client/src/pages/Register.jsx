import {
  useState
} from "react";

import {
  Link,
  useNavigate,
  useParams
} from "react-router-dom";

import {
  motion
} from "framer-motion";

import {
  Building2,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  User
} from "lucide-react";

import Navbar
  from "../components/Navbar";

import {
  useAuth
} from "../context/AuthContext";


export default function Register() {

  const {
    role: routeRole
  } = useParams();


  const role =
    routeRole ===
    "entrepreneur"

      ? "entrepreneur"

      : "investor";


  const navigate =
    useNavigate();


  const {
    register
  } = useAuth();


  const [
    form,
    setForm
  ] = useState({

    name: "",

    email: "",

    phone: "",

    password: "",

    city: "",

    state: ""

  });


  const [
    showPassword,
    setShowPassword
  ] = useState(false);


  const [
    error,
    setError
  ] = useState("");


  const [
    busy,
    setBusy
  ] = useState(false);


  function updateField(
    field,
    value
  ) {

    setForm(
      current => ({

        ...current,

        [field]:
          value

      })
    );

  }


  async function handleSubmit(
    event
  ) {

    event.preventDefault();

    setError("");

    setBusy(true);


    try {

      const user =
        await register({

          ...form,

          role

        });


      if (
        user.role ===
        "entrepreneur"
      ) {

        navigate(
          "/entrepreneur"
        );

      } else {

        navigate(
          "/investor"
        );

      }


    } catch (err) {

      setError(

        err.response?.data
          ?.message ||

        "Registration failed."

      );

    } finally {

      setBusy(false);

    }

  }


  return (

    <div className="
      min-h-screen
      bg-cf-cream
    ">

      


      <main className="
        mx-auto
        max-w-4xl
        px-5
        py-12
      ">


        <motion.div

          initial={{
            opacity: 0,
            y: 25
          }}

          animate={{
            opacity: 1,
            y: 0
          }}

          className="
            rounded-[2rem]
            border
            border-black/10
            bg-white
            p-7
            shadow-xl
            md:p-10
          "
        >


          {/* HEADER */}

          <div className="
            text-center
          ">

            <div className="
              mx-auto
              grid
              h-16
              w-16
              place-items-center
              rounded-2xl
              bg-cf-orange/10
              text-cf-orange
            ">

              {role ===
              "entrepreneur" ? (

                <Building2
                  size={28}
                />

              ) : (

                <BriefcaseBusiness
                  size={28}
                />

              )}

            </div>


            <p className="
              mt-5
              text-xs
              font-black
              uppercase
              tracking-[0.2em]
              text-cf-orange
            ">

              {role} registration

            </p>


            <h1 className="
              mt-2
              text-4xl
              font-black
              md:text-5xl
            ">

              Create your account

            </h1>


            <p className="
              mx-auto
              mt-3
              max-w-xl
              text-black/55
            ">

              Join CONNECTFUND as an{" "}

              {role}

              {" "}and start building
              your profile.

            </p>

          </div>


          {/* FORM */}

          <form
            onSubmit={
              handleSubmit
            }
            className="
              mx-auto
              mt-9
              max-w-2xl
              space-y-5
            "
          >


            {/* NAME */}

            <div className="relative">

              <User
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
                className="
                  input
                  pl-11
                "
                type="text"
                placeholder="Full name"
                value={
                  form.name
                }
                onChange={(event) =>
                  updateField(
                    "name",
                    event.target.value
                  )
                }
                required
              />

            </div>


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
                className="
                  input
                  pl-11
                "
                type="email"
                placeholder="Email address"
                value={
                  form.email
                }
                onChange={(event) =>
                  updateField(
                    "email",
                    event.target.value
                  )
                }
                required
              />

            </div>


            {/* PHONE */}

            <div className="relative">

              <Phone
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
                className="
                  input
                  pl-11
                "
                type="tel"
                placeholder="Phone number"
                value={
                  form.phone
                }
                onChange={(event) =>
                  updateField(
                    "phone",
                    event.target.value
                  )
                }
                required
              />

            </div>


            {/* LOCATION */}

            <div className="
              grid
              gap-5
              md:grid-cols-2
            ">

              <div className="relative">

                <MapPin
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
                  className="
                    input
                    pl-11
                  "
                  type="text"
                  placeholder="City"
                  value={
                    form.city
                  }
                  onChange={(event) =>
                    updateField(
                      "city",
                      event.target.value
                    )
                  }
                  required
                />

              </div>


              <input
                className="input"
                type="text"
                placeholder="State"
                value={
                  form.state
                }
                onChange={(event) =>
                  updateField(
                    "state",
                    event.target.value
                  )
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
                className="
                  input
                  px-11
                "
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                placeholder="
                  Password
                  (minimum 8 characters)
                "
                value={
                  form.password
                }
                onChange={(event) =>
                  updateField(
                    "password",
                    event.target.value
                  )
                }
                minLength={8}
                required
              />


              <button
                type="button"
                onClick={() =>
                  setShowPassword(
                    !showPassword
                  )
                }
                className="
                  absolute
                  right-4
                  top-1/2
                  -translate-y-1/2
                  text-black/40
                "
              >

                {showPassword ? (

                  <EyeOff
                    size={18}
                  />

                ) : (

                  <Eye
                    size={18}
                  />

                )}

              </button>

            </div>


            {error && (

              <div className="
                rounded-2xl
                bg-red-50
                p-4
                text-sm
                font-semibold
                text-red-700
              ">

                {error}

              </div>

            )}


            {/* TERMS */}

            <div className="
              rounded-2xl
              bg-cf-cream
              p-4
              text-xs
              leading-5
              text-black/55
            ">

              By creating an account,
              you acknowledge that CONNECTFUND
              is a platform concept and does not
              guarantee funding, investment returns
              or business success.

            </div>


            <button
              disabled={busy}
              className="
                w-full
                rounded-2xl
                bg-black
                px-4
                py-4
                font-black
                text-white
                transition
                hover:bg-cf-orange
                hover:text-black
                disabled:opacity-50
              "
            >

              {busy

                ? "Creating account..."

                : `Create ${role} account`

              }

            </button>

          </form>


          <p className="
            mt-7
            text-center
            text-sm
            text-black/55
          ">

            Already have an account?

            {" "}

            <Link
              to={`/login?role=${role}`}
              className="
                font-black
                text-black
                underline
                underline-offset-4
              "
            >

              Login

            </Link>

          </p>

        </motion.div>

      </main>

    </div>

  );

}