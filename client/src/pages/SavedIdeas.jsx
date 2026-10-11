import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Heart,
  MapPin,
} from "lucide-react";

import { motion } from "framer-motion";

import api from "../services/api";

export default function SavedIdeas() {
  const [savedIdeas, setSavedIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  // ======================================
  // LOAD SAVED IDEAS
  // ======================================

  useEffect(() => {
    loadSavedIdeas();
  }, []);

  async function loadSavedIdeas() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/saved-ideas");

      setSavedIdeas(response.data.savedIdeas || []);
    } catch (error) {
      console.error("Load saved ideas error:", error);

      setError(
        error?.response?.data?.message ||
          "Unable to load your saved opportunities."
      );
    } finally {
      setLoading(false);
    }
  }

  // ======================================
  // REMOVE SAVED IDEA
  // ======================================

  async function removeSavedIdea(ideaId) {
    try {
      setRemovingId(ideaId);

      await api.delete(`/saved-ideas/${ideaId}`);

      setSavedIdeas((previous) =>
        previous.filter(
          (item) => item.businessIdea?._id !== ideaId
        )
      );
    } catch (error) {
      console.error("Remove saved idea error:", error);

      alert(
        error?.response?.data?.message ||
          "Could not remove this opportunity."
      );
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f5ef]">

      {/* ======================================
          HEADER
      ====================================== */}

      <section className="bg-black text-white">
        <div className="max-w-7xl mx-auto px-6 py-10">

          <Link
            to="/investor"
            className="
              inline-flex
              items-center
              gap-2
              text-gray-400
              hover:text-white
              text-sm
              font-bold
              mb-6
              transition
            "
          >
            <ArrowLeft size={17} />
            Back to Investor Dashboard
          </Link>

          <div className="flex items-center gap-3">

            <div
              className="
                w-12
                h-12
                rounded-2xl
                bg-orange-500
                flex
                items-center
                justify-center
              "
            >
              <Heart
                size={24}
                className="fill-white"
              />
            </div>

            <div>

              <p
                className="
                  text-orange-400
                  text-sm
                  font-black
                  uppercase
                  tracking-wider
                "
              >
                Investor Space
              </p>

              <h1
                className="
                  text-3xl
                  md:text-4xl
                  font-black
                "
              >
                Saved Opportunities
              </h1>

            </div>

          </div>

          <p
            className="
              text-gray-400
              max-w-2xl
              mt-4
            "
          >
            Keep track of business opportunities
            you're interested in and revisit them
            whenever you're ready.
          </p>

        </div>
      </section>

      {/* ======================================
          MAIN
      ====================================== */}

      <main
        className="
          max-w-7xl
          mx-auto
          px-6
          py-10
        "
      >

        {/* ======================================
            TOP SECTION
        ====================================== */}

        {!loading && !error && (
          <div
            className="
              flex
              items-center
              justify-between
              mb-6
            "
          >

            <div>

              <h2
                className="
                  text-2xl
                  font-black
                "
              >
                Your shortlist
              </h2>

              <p className="text-gray-500 mt-1">
                {savedIdeas.length}{" "}
                {savedIdeas.length === 1
                  ? "opportunity"
                  : "opportunities"}{" "}
                saved
              </p>

            </div>

            <Link
              to="/investor"
              className="
                hidden
                sm:flex
                items-center
                gap-2
                bg-black
                text-white
                px-5
                py-3
                rounded-xl
                font-bold
                hover:bg-gray-800
                transition
              "
            >
              Discover More
              <ArrowRight size={17} />
            </Link>

          </div>
        )}

        {/* ======================================
            LOADING
        ====================================== */}

        {loading && (
          <div
            className="
              bg-white
              rounded-3xl
              p-14
              text-center
              shadow-sm
            "
          >

            <div
              className="
                w-10
                h-10
                border-4
                border-orange-500
                border-t-transparent
                rounded-full
                animate-spin
                mx-auto
              "
            />

            <p className="text-gray-500 mt-5">
              Loading your saved opportunities...
            </p>

          </div>
        )}

        {/* ======================================
            ERROR
        ====================================== */}

        {!loading && error && (
          <div
            className="
              bg-red-50
              border
              border-red-200
              rounded-2xl
              p-6
              text-red-700
            "
          >

            <p className="font-bold">
              {error}
            </p>

            <button
              type="button"
              onClick={loadSavedIdeas}
              className="
                mt-4
                bg-black
                text-white
                px-5
                py-2.5
                rounded-xl
                font-bold
              "
            >
              Try Again
            </button>

          </div>
        )}

        {/* ======================================
            EMPTY STATE
        ====================================== */}

        {!loading &&
          !error &&
          savedIdeas.length === 0 && (
            <div
              className="
                bg-white
                rounded-3xl
                p-14
                text-center
                border
                border-dashed
                border-gray-300
              "
            >

              <div
                className="
                  w-16
                  h-16
                  mx-auto
                  rounded-2xl
                  bg-orange-50
                  text-orange-500
                  flex
                  items-center
                  justify-center
                "
              >
                <Heart size={30} />
              </div>

              <h3
                className="
                  text-2xl
                  font-black
                  mt-6
                "
              >
                No saved opportunities yet
              </h3>

              <p
                className="
                  text-gray-500
                  max-w-md
                  mx-auto
                  mt-2
                "
              >
                When you find a startup you're
                interested in, click the heart icon
                to add it to your shortlist.
              </p>

              <Link
                to="/investor"
                className="
                  inline-flex
                  items-center
                  gap-2
                  bg-black
                  text-white
                  px-6
                  py-3
                  rounded-xl
                  font-bold
                  mt-6
                  hover:bg-gray-800
                  transition
                "
              >
                Explore Opportunities
                <ArrowRight size={17} />
              </Link>

            </div>
          )}

        {/* ======================================
            SAVED CARDS
        ====================================== */}

        {!loading &&
          !error &&
          savedIdeas.length > 0 && (
            <div
              className="
                grid
                md:grid-cols-2
                xl:grid-cols-3
                gap-6
              "
            >

              {savedIdeas.map((saved) => {
                const idea = saved.businessIdea;

                if (!idea) {
                  return null;
                }

                const isRemoving =
                  removingId === idea._id;

                return (
                  <motion.div
                    key={saved._id}
                    initial={{
                      opacity: 0,
                      y: 15,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    whileHover={{
                      y: -5,
                    }}
                    className="
                      bg-white
                      rounded-2xl
                      border
                      border-gray-100
                      shadow-sm
                      overflow-hidden
                    "
                  >

                    <div className="h-2 bg-orange-500" />

                    <div className="p-6">

                      {/* HEADER */}

                      <div
                        className="
                          flex
                          items-start
                          justify-between
                          gap-3
                        "
                      >

                        <div>

                          <div
                            className="
                              flex
                              items-center
                              gap-2
                              flex-wrap
                            "
                          >

                            <p
                              className="
                                text-xs
                                uppercase
                                tracking-wider
                                text-orange-600
                                font-black
                              "
                            >
                              {idea.category}
                            </p>

                            <span
                              className="
                                text-xs
                                font-bold
                                bg-green-100
                                text-green-700
                                px-2
                                py-1
                                rounded-full
                              "
                            >
                              ✓ Verified
                            </span>

                          </div>

                          <h3
                            className="
                              text-xl
                              font-black
                              mt-1
                            "
                          >
                            {idea.title}
                          </h3>

                          <p
                            className="
                              text-sm
                              text-gray-500
                            "
                          >
                            {idea.companyName}
                          </p>

                        </div>

                        {/* REMOVE BUTTON */}

                        <button
                          type="button"
                          onClick={() =>
                            removeSavedIdea(idea._id)
                          }
                          disabled={isRemoving}
                          title="Remove from saved"
                          className="
                            w-9
                            h-9
                            rounded-full
                            border
                            border-orange-200
                            bg-orange-50
                            flex
                            items-center
                            justify-center
                            hover:bg-orange-100
                            transition
                            disabled:opacity-50
                            flex-shrink-0
                          "
                        >

                          <Heart
                            size={17}
                            className="
                              text-orange-500
                              fill-orange-500
                            "
                          />

                        </button>

                      </div>

                      {/* DESCRIPTION */}

                      <p
                        className="
                          text-gray-600
                          text-sm
                          mt-5
                          line-clamp-3
                        "
                      >
                        {idea.description}
                      </p>

                      {/* FUNDING + EQUITY */}

                      <div
                        className="
                          grid
                          grid-cols-2
                          gap-4
                          mt-6
                        "
                      >

                        <div>

                          <p
                            className="
                              text-xs
                              text-gray-400
                            "
                          >
                            Seeking
                          </p>

                          <p className="font-black">
                            ₹
                            {Number(
                              idea.fundingRequired || 0
                            ).toLocaleString("en-IN")}
                          </p>

                        </div>

                        <div>

                          <p
                            className="
                              text-xs
                              text-gray-400
                            "
                          >
                            Equity
                          </p>

                          <p className="font-black">
                            {idea.equityOffered || 0}%
                          </p>

                        </div>

                      </div>

                      {/* TAGS */}

                      <div
                        className="
                          mt-5
                          flex
                          flex-wrap
                          gap-2
                        "
                      >

                        <span
                          className="
                            text-xs
                            font-bold
                            bg-gray-100
                            px-3
                            py-1.5
                            rounded-full
                          "
                        >
                          {idea.businessStage}
                        </span>

                        <span
                          className="
                            text-xs
                            font-bold
                            bg-gray-100
                            px-3
                            py-1.5
                            rounded-full
                            flex
                            items-center
                            gap-1
                          "
                        >
                          <MapPin size={12} />
                          {idea.city || "India"}
                        </span>

                      </div>

                      {/* VIEW OPPORTUNITY */}

                      <Link
                        to={`/ideas/${idea._id}`}
                        className="
                          mt-6
                          w-full
                          bg-black
                          text-white
                          py-3
                          rounded-xl
                          font-bold
                          flex
                          items-center
                          justify-center
                          gap-2
                          hover:bg-gray-800
                          transition
                        "
                      >
                        View Opportunity
                        <ArrowRight size={17} />
                      </Link>

                    </div>

                  </motion.div>
                );
              })}

            </div>
          )}

      </main>

    </div>
  );
}