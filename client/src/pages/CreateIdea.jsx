import {
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import {
  motion
} from "framer-motion";

import {
  ArrowLeft,
  Building2,
  IndianRupee,
  MapPin,
  Target
} from "lucide-react";

import Navbar
  from "../components/Navbar";

import api
  from "../services/api";


const initialForm = {

  title: "",

  companyName: "",

  description: "",

  category: "",

  subCategory: "",

  businessStage: "Idea",

  fundingRequired: "",

  minimumInvestment: "",

  equityOffered: "",

  city: "",

  state: "",

  businessModel: "",

  targetMarket: ""

};


export default function CreateIdea() {

  const [
    form,
    setForm
  ] = useState(
    initialForm
  );


  const [
    error,
    setError
  ] = useState("");


  const [
    success,
    setSuccess
  ] = useState("");


  const [
    loading,
    setLoading
  ] = useState(false);


  const navigate =
    useNavigate();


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

    setSuccess("");

    setLoading(true);


    try {

      await api.post(
        "/ideas",
        {

          ...form,

          fundingRequired:
            Number(
              form.fundingRequired
            ),

          minimumInvestment:
            Number(
              form.minimumInvestment
            ),

          equityOffered:
            Number(
              form.equityOffered
            )

        }
      );


      setSuccess(
        "Your business idea has been submitted successfully. It is now pending verification."
      );


      setForm(
        initialForm
      );


    } catch (err) {

      setError(

        err.response?.data
          ?.message ||

        "Could not submit your business idea."

      );

    } finally {

      setLoading(false);

    }

  }


  return (

    <>

      


      <main className="
        mx-auto
        max-w-5xl
        px-5
        py-12
      ">


        {/* HEADER */}

        <div className="
          mb-8
        ">

          <button
            onClick={() =>
              navigate(
                "/entrepreneur"
              )
            }
            className="
              mb-5
              flex
              items-center
              gap-2
              text-sm
              font-bold
              text-black/50
              hover:text-black
            "
          >

            <ArrowLeft
              size={16}
            />

            Back to dashboard

          </button>


          <p className="
            text-xs
            font-black
            uppercase
            tracking-[0.2em]
            text-cf-orange
          ">

            Entrepreneur workspace

          </p>


          <h1 className="
            mt-2
            text-4xl
            font-black
            md:text-5xl
          ">

            Submit your business idea

          </h1>


          <p className="
            mt-3
            max-w-2xl
            leading-7
            text-black/55
          ">

            Give investors a clear picture of
            your business, funding requirement,
            market and growth opportunity.

          </p>

        </div>


        <motion.form

          initial={{
            opacity: 0,
            y: 20
          }}

          animate={{
            opacity: 1,
            y: 0
          }}

          onSubmit={
            handleSubmit
          }

          className="
            space-y-7
            rounded-[2rem]
            border
            border-black/10
            bg-white
            p-7
            shadow-sm
            md:p-9
          "
        >


          {/* BASIC INFO */}

          <section>

            <div className="
              mb-5
              flex
              items-center
              gap-3
            ">

              <div className="
                grid
                h-10
                w-10
                place-items-center
                rounded-xl
                bg-cf-orange/10
                text-cf-orange
              ">

                <Building2
                  size={19}
                />

              </div>


              <div>

                <h2 className="
                  font-black
                ">

                  Business information

                </h2>


                <p className="
                  text-xs
                  text-black/45
                ">

                  Tell investors what you are building.

                </p>

              </div>

            </div>


            <div className="
              grid
              gap-4
              md:grid-cols-2
            ">


              <input
                className="input"
                placeholder="Business idea title"
                value={
                  form.title
                }
                onChange={(event) =>
                  updateField(
                    "title",
                    event.target.value
                  )
                }
                required
              />


              <input
                className="input"
                placeholder="Company / startup name"
                value={
                  form.companyName
                }
                onChange={(event) =>
                  updateField(
                    "companyName",
                    event.target.value
                  )
                }
                required
              />


              <input
                className="input"
                placeholder="Category e.g. FinTech, HealthTech"
                value={
                  form.category
                }
                onChange={(event) =>
                  updateField(
                    "category",
                    event.target.value
                  )
                }
                required
              />


              <input
                className="input"
                placeholder="Sub-category"
                value={
                  form.subCategory
                }
                onChange={(event) =>
                  updateField(
                    "subCategory",
                    event.target.value
                  )
                }
              />

            </div>

          </section>


          {/* DESCRIPTION */}

          <section>

            <label className="
              mb-2
              block
              text-sm
              font-black
            ">

              Business description

            </label>


            <textarea
              className="
                input
                min-h-40
                resize-y
              "
              placeholder="
                Explain the problem,
                your solution and why
                customers need it...
              "
              value={
                form.description
              }
              onChange={(event) =>
                updateField(
                  "description",
                  event.target.value
                )
              }
              minLength={30}
              required
            />

          </section>


          {/* STAGE */}

          <section>

            <label className="
              mb-2
              block
              text-sm
              font-black
            ">

              Business stage

            </label>


            <select
              className="input"
              value={
                form.businessStage
              }
              onChange={(event) =>
                updateField(
                  "businessStage",
                  event.target.value
                )
              }
            >

              {[
                "Idea",
                "Prototype",
                "MVP",
                "Early Revenue",
                "Growth"
              ].map(
                stage => (

                  <option
                    key={stage}
                    value={stage}
                  >

                    {stage}

                  </option>

                )
              )}

            </select>

          </section>


          {/* FUNDING */}

          <section>

            <div className="
              mb-5
              flex
              items-center
              gap-3
            ">

              <div className="
                grid
                h-10
                w-10
                place-items-center
                rounded-xl
                bg-cf-orange/10
                text-cf-orange
              ">

                <IndianRupee
                  size={19}
                />

              </div>


              <div>

                <h2 className="
                  font-black
                ">

                  Funding requirement

                </h2>


                <p className="
                  text-xs
                  text-black/45
                ">

                  Define your funding target and equity.

                </p>

              </div>

            </div>


            <div className="
              grid
              gap-4
              md:grid-cols-3
            ">


              <input
                className="input"
                type="number"
                min="1"
                placeholder="Funding required ₹"
                value={
                  form.fundingRequired
                }
                onChange={(event) =>
                  updateField(
                    "fundingRequired",
                    event.target.value
                  )
                }
                required
              />


              <input
                className="input"
                type="number"
                min="1"
                placeholder="Minimum investment ₹"
                value={
                  form.minimumInvestment
                }
                onChange={(event) =>
                  updateField(
                    "minimumInvestment",
                    event.target.value
                  )
                }
                required
              />


              <input
                className="input"
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="Equity offered %"
                value={
                  form.equityOffered
                }
                onChange={(event) =>
                  updateField(
                    "equityOffered",
                    event.target.value
                  )
                }
                required
              />

            </div>

          </section>


          {/* LOCATION */}

          <section>

            <div className="
              mb-5
              flex
              items-center
              gap-3
            ">

              <div className="
                grid
                h-10
                w-10
                place-items-center
                rounded-xl
                bg-cf-orange/10
                text-cf-orange
              ">

                <MapPin
                  size={19}
                />

              </div>


              <div>

                <h2 className="
                  font-black
                ">

                  Business location

                </h2>


                <p className="
                  text-xs
                  text-black/45
                ">

                  Where is the business operating?

                </p>

              </div>

            </div>


            <div className="
              grid
              gap-4
              md:grid-cols-2
            ">

              <input
                className="input"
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


              <input
                className="input"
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

          </section>


          {/* MODEL */}

          <section>

            <div className="
              mb-5
              flex
              items-center
              gap-3
            ">

              <div className="
                grid
                h-10
                w-10
                place-items-center
                rounded-xl
                bg-cf-orange/10
                text-cf-orange
              ">

                <Target
                  size={19}
                />

              </div>


              <div>

                <h2 className="
                  font-black
                ">

                  Market & business model

                </h2>

              </div>

            </div>


            <div className="space-y-4">


              <textarea
                className="
                  input
                  min-h-28
                "
                placeholder="
                  Explain how your business
                  makes money...
                "
                value={
                  form.businessModel
                }
                onChange={(event) =>
                  updateField(
                    "businessModel",
                    event.target.value
                  )
                }
              />


              <textarea
                className="
                  input
                  min-h-28
                "
                placeholder="
                  Describe your target customers
                  and market...
                "
                value={
                  form.targetMarket
                }
                onChange={(event) =>
                  updateField(
                    "targetMarket",
                    event.target.value
                  )
                }
              />

            </div>

          </section>


          {/* MESSAGES */}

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


          {success && (

            <div className="
              rounded-2xl
              bg-green-50
              p-4
              text-sm
              font-semibold
              text-green-700
            ">

              {success}

            </div>

          )}


          {/* SUBMIT */}

          <button
            disabled={loading}
            className="
              w-full
              rounded-2xl
              bg-black
              px-6
              py-4
              font-black
              text-white
              transition
              hover:bg-cf-orange
              hover:text-black
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >

            {loading
              ? "Submitting..."
              : "Submit Business Idea"
            }

          </button>


          <p className="
            text-center
            text-xs
            leading-5
            text-black/40
          ">

            Submitted ideas are initially marked
            as pending verification. The future
            verification system will handle business
            and legal document review.

          </p>

        </motion.form>

      </main>

    </>

  );

}