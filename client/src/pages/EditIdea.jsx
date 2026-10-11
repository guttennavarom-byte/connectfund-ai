import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";

import {
  ArrowLeft,
  Building2,
  IndianRupee,
  MapPin,
  Target,
  Save,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";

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
  country: "India",
  businessModel: "",
  targetMarket: "",
};

export default function EditIdea() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [idea, setIdea] = useState(null);

  useEffect(() => {
    loadIdea();
  }, [id]);

  async function loadIdea() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/ideas/${id}`);

      const currentIdea = response.data.idea;

      setIdea(currentIdea);

      setForm({
        title: currentIdea.title || "",
        companyName: currentIdea.companyName || "",
        description: currentIdea.description || "",
        category: currentIdea.category || "",
        subCategory: currentIdea.subCategory || "",
        businessStage:
          currentIdea.businessStage || "Idea",

        fundingRequired:
          currentIdea.fundingRequired || "",

        minimumInvestment:
          currentIdea.minimumInvestment || "",

        equityOffered:
          currentIdea.equityOffered || "",

        city: currentIdea.city || "",
        state: currentIdea.state || "",
        country: currentIdea.country || "India",

        businessModel:
          currentIdea.businessModel || "",

        targetMarket:
          currentIdea.targetMarket || "",
      });
    } catch (err) {
      console.error(
        "Failed to load idea:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Could not load business idea."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    setSaving(true);

    try {
      const response = await api.put(
        `/ideas/${id}`,
        {
          ...form,

          fundingRequired:
            Number(form.fundingRequired),

          minimumInvestment:
            Number(form.minimumInvestment),

          equityOffered:
            Number(form.equityOffered),
        }
      );

      setSuccess(
        response.data.message ||
          "Business idea updated successfully."
      );

      setTimeout(() => {
        navigate("/entrepreneur");
      }, 1500);
    } catch (err) {
      console.error(
        "Failed to update idea:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Could not update business idea."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f5ef] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />

          <p className="mt-4 text-gray-500">
            Loading business idea...
          </p>
        </div>
      </div>
    );
  }

  if (error && !idea) {
    return (
      <div className="min-h-screen bg-[#f8f5ef] flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl p-8 max-w-lg w-full text-center">
          <AlertCircle
            className="mx-auto text-red-500"
            size={40}
          />

          <h2 className="text-xl font-black mt-4">
            Unable to load idea
          </h2>

          <p className="text-gray-500 mt-2">
            {error}
          </p>

          <button
            onClick={() =>
              navigate("/entrepreneur")
            }
            className="mt-6 bg-black text-white px-5 py-3 rounded-xl font-bold"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f5ef]">

      <main className="max-w-5xl mx-auto px-5 py-12">

        {/* BACK */}

        <button
          onClick={() =>
            navigate("/entrepreneur")
          }
          className="mb-6 flex items-center gap-2 text-sm font-bold text-black/50 hover:text-black"
        >
          <ArrowLeft size={16} />

          Back to dashboard
        </button>


        {/* HEADER */}

        <div className="mb-8">

          <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
            Entrepreneur workspace
          </p>

          <h1 className="mt-2 text-4xl md:text-5xl font-black">
            Edit your business idea
          </h1>

          <p className="mt-3 max-w-2xl text-black/55 leading-7">
            Update your startup information,
            funding requirements and business
            details.
          </p>

        </div>


        {/* VERIFICATION WARNING */}

        {idea?.verificationStatus ===
          "VERIFIED" && (
          <div className="mb-6 rounded-2xl border border-orange-200 bg-orange-50 p-5">

            <div className="flex gap-3">

              <AlertCircle
                className="text-orange-600 shrink-0"
              />

              <div>

                <p className="font-black text-gray-900">
                  Editing will require verification again
                </p>

                <p className="text-sm text-gray-600 mt-1">
                  After you update this idea,
                  its verification status will
                  return to Pending and an admin
                  will need to review it again.
                </p>

              </div>

            </div>

          </div>
        )}


        {/* FORM */}

        <motion.form
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          onSubmit={handleSubmit}
          className="space-y-7 rounded-[2rem] border border-black/10 bg-white p-7 shadow-sm md:p-9"
        >

          {/* BUSINESS INFORMATION */}

          <section>

            <div className="mb-5 flex items-center gap-3">

              <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-100 text-orange-500">
                <Building2 size={19} />
              </div>

              <div>
                <h2 className="font-black">
                  Business information
                </h2>

                <p className="text-xs text-black/45">
                  Update your startup details.
                </p>
              </div>

            </div>


            <div className="grid gap-4 md:grid-cols-2">

              <input
                className="input"
                placeholder="Business idea title"
                value={form.title}
                onChange={(e) =>
                  updateField(
                    "title",
                    e.target.value
                  )
                }
                required
              />

              <input
                className="input"
                placeholder="Company / startup name"
                value={form.companyName}
                onChange={(e) =>
                  updateField(
                    "companyName",
                    e.target.value
                  )
                }
                required
              />

              <input
                className="input"
                placeholder="Category"
                value={form.category}
                onChange={(e) =>
                  updateField(
                    "category",
                    e.target.value
                  )
                }
                required
              />

              <input
                className="input"
                placeholder="Sub-category"
                value={form.subCategory}
                onChange={(e) =>
                  updateField(
                    "subCategory",
                    e.target.value
                  )
                }
              />

            </div>

          </section>


          {/* DESCRIPTION */}

          <section>

            <label className="mb-2 block text-sm font-black">
              Business description
            </label>

            <textarea
              className="input min-h-40 resize-y"
              placeholder="Explain the problem, solution and customers..."
              value={form.description}
              onChange={(e) =>
                updateField(
                  "description",
                  e.target.value
                )
              }
              minLength={30}
              required
            />

          </section>


          {/* STAGE */}

          <section>

            <label className="mb-2 block text-sm font-black">
              Business stage
            </label>

            <select
              className="input"
              value={form.businessStage}
              onChange={(e) =>
                updateField(
                  "businessStage",
                  e.target.value
                )
              }
            >

              {[
                "Idea",
                "Prototype",
                "MVP",
                "Early Revenue",
                "Growth",
              ].map((stage) => (
                <option
                  key={stage}
                  value={stage}
                >
                  {stage}
                </option>
              ))}

            </select>

          </section>


          {/* FUNDING */}

          <section>

            <div className="mb-5 flex items-center gap-3">

              <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-100 text-orange-500">
                <IndianRupee size={19} />
              </div>

              <div>

                <h2 className="font-black">
                  Funding requirement
                </h2>

                <p className="text-xs text-black/45">
                  Update your funding target and equity.
                </p>

              </div>

            </div>


            <div className="grid gap-4 md:grid-cols-3">

              <input
                className="input"
                type="number"
                min="1"
                placeholder="Funding required ₹"
                value={form.fundingRequired}
                onChange={(e) =>
                  updateField(
                    "fundingRequired",
                    e.target.value
                  )
                }
                required
              />

              <input
                className="input"
                type="number"
                min="1"
                placeholder="Minimum investment ₹"
                value={form.minimumInvestment}
                onChange={(e) =>
                  updateField(
                    "minimumInvestment",
                    e.target.value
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
                value={form.equityOffered}
                onChange={(e) =>
                  updateField(
                    "equityOffered",
                    e.target.value
                  )
                }
                required
              />

            </div>

          </section>


          {/* LOCATION */}

          <section>

            <div className="mb-5 flex items-center gap-3">

              <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-100 text-orange-500">
                <MapPin size={19} />
              </div>

              <div>

                <h2 className="font-black">
                  Business location
                </h2>

              </div>

            </div>


            <div className="grid gap-4 md:grid-cols-3">

              <input
                className="input"
                placeholder="City"
                value={form.city}
                onChange={(e) =>
                  updateField(
                    "city",
                    e.target.value
                  )
                }
                required
              />

              <input
                className="input"
                placeholder="State"
                value={form.state}
                onChange={(e) =>
                  updateField(
                    "state",
                    e.target.value
                  )
                }
                required
              />

              <input
                className="input"
                placeholder="Country"
                value={form.country}
                onChange={(e) =>
                  updateField(
                    "country",
                    e.target.value
                  )
                }
              />

            </div>

          </section>


          {/* BUSINESS MODEL */}

          <section>

            <div className="mb-5 flex items-center gap-3">

              <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-100 text-orange-500">
                <Target size={19} />
              </div>

              <div>

                <h2 className="font-black">
                  Market & business model
                </h2>

              </div>

            </div>


            <div className="space-y-4">

              <textarea
                className="input min-h-28"
                placeholder="Explain how your business makes money..."
                value={form.businessModel}
                onChange={(e) =>
                  updateField(
                    "businessModel",
                    e.target.value
                  )
                }
              />

              <textarea
                className="input min-h-28"
                placeholder="Describe your target customers and market..."
                value={form.targetMarket}
                onChange={(e) =>
                  updateField(
                    "targetMarket",
                    e.target.value
                  )
                }
              />

            </div>

          </section>


          {/* ERROR */}

          {error && (
            <div className="rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}


          {/* SUCCESS */}

          {success && (
            <div className="rounded-2xl bg-green-50 p-4 text-sm font-semibold text-green-700">
              {success}
            </div>
          )}


          {/* BUTTONS */}

          <div className="flex flex-col sm:flex-row gap-3">

            <button
              type="button"
              onClick={() =>
                navigate("/entrepreneur")
              }
              className="w-full rounded-2xl border border-gray-200 px-6 py-4 font-black text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>


            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-black px-6 py-4 font-black text-white hover:bg-orange-500 hover:text-black disabled:opacity-50"
            >

              <Save size={18} />

              {saving
                ? "Saving..."
                : "Save Changes"}

            </button>

          </div>


          <p className="text-center text-xs leading-5 text-black/40">

            Changes to your business idea may
            require administrator verification again.

          </p>

        </motion.form>

      </main>

    </div>
  );
}