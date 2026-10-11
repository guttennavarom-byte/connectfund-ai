import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Search,
  SlidersHorizontal,
  Sparkles,
  MapPin,
  Wallet,
  TrendingUp,
  Building2,
  ArrowRight,
  Heart,
  Brain,
  GitCompareArrows,
  Check,
} from "lucide-react";

import { motion } from "framer-motion";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function InvestorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [ideas, setIdeas] = useState([]);

  // ======================================
  // SAVED / BOOKMARK STATES
  // ======================================

  const [savedIdeaIds, setSavedIdeaIds] = useState([]);
  const [savingIdeaId, setSavingIdeaId] = useState(null);

  // ======================================
  // INVESTOR STATS STATES
  // ======================================

  const [investorStats, setInvestorStats] = useState({
    totalInvested: 0,
    investmentCount: 0,
    portfolioValue: 0,
  });

  const [statsLoading, setStatsLoading] = useState(true);

  // ======================================
  // STARTUP COMPARISON STATES
  // ======================================

  const [compareIdeaIds, setCompareIdeaIds] = useState([
    function toggleCompareIdea(ideaId) {
  setCompareIdeaIds((current) => {
    if (current.includes(ideaId)) {
      return current.filter((id) => id !== ideaId);
    }

    if (current.length >= 4) {
      alert("You can compare a maximum of 4 startups.");
      return current;
    }

    return [...current, ideaId];
  });
}
  ]);

  // ======================================
  // FILTER STATES
  // ======================================

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [businessStage, setBusinessStage] = useState("");
  const [minFunding, setMinFunding] = useState("");
  const [maxFunding, setMaxFunding] = useState("");
  const [maxInvestment, setMaxInvestment] = useState("");
  const [minEquity, setMinEquity] = useState("");
  const [sort, setSort] = useState("newest");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ======================================
  // INITIAL LOAD
  // ======================================

  useEffect(() => {
    loadIdeas();
    loadSavedIdeaIds();
    loadInvestorStats();
  }, []);

  // ======================================
  // LOAD IDEAS
  // ======================================

  async function loadIdeas(filters = {}) {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (filters.search)
        params.q = filters.search;

      if (filters.category)
        params.category = filters.category;

      if (filters.city)
        params.city = filters.city;

      if (filters.state)
        params.state = filters.state;

      if (filters.businessStage)
        params.businessStage = filters.businessStage;

      if (filters.minFunding)
        params.minFunding = filters.minFunding;

      if (filters.maxFunding)
        params.maxFunding = filters.maxFunding;

      if (filters.maxInvestment)
        params.maxInvestment = filters.maxInvestment;

      if (filters.minEquity)
        params.minEquity = filters.minEquity;

      if (filters.sort)
        params.sort = filters.sort;

      const response = await api.get("/ideas", {
        params,
      });

      setIdeas(response.data.ideas || []);
    } catch (error) {
      console.error(
        "Load investor ideas error:",
        error
      );

      setError(
        error?.response?.data?.message ||
          "Unable to load investment opportunities."
      );
    } finally {
      setLoading(false);
    }
  }

  // ======================================
  // LOAD SAVED IDEA IDS
  // ======================================

  async function loadSavedIdeaIds() {
    try {
      const response = await api.get(
        "/saved-ideas/ids"
      );

      setSavedIdeaIds(
        response.data.ideaIds || []
      );
    } catch (error) {
      console.error(
        "Load saved ideas error:",
        error
      );
    }
  }

  // ======================================
  // LOAD INVESTOR DASHBOARD STATS
  // ======================================

  async function loadInvestorStats() {
    try {
      setStatsLoading(true);

      const response = await api.get(
        "/investments/investor/stats"
      );

      setInvestorStats(
        response.data.stats || {
          totalInvested: 0,
          investmentCount: 0,
          portfolioValue: 0,
        }
      );
    } catch (error) {
      console.error(
        "Load investor stats error:",
        error
      );
    } finally {
      setStatsLoading(false);
    }
  }

  // ======================================
  // SAVE / REMOVE IDEA
  // ======================================

  async function toggleSaveIdea(ideaId) {
    try {
      setSavingIdeaId(ideaId);

      const isSaved =
        savedIdeaIds.includes(ideaId);

      if (isSaved) {
        await api.delete(
          `/saved-ideas/${ideaId}`
        );

        setSavedIdeaIds((previous) =>
          previous.filter(
            (id) => id !== ideaId
          )
        );
      } else {
        await api.post(
          `/saved-ideas/${ideaId}`
        );

        setSavedIdeaIds((previous) => [
          ...previous,
          ideaId,
        ]);
      }
    } catch (error) {
      console.error(
        "Toggle saved idea error:",
        error
      );

      alert(
        error?.response?.data?.message ||
          "Could not update saved idea."
      );
    } finally {
      setSavingIdeaId(null);
    }
  }

  // ======================================
  // STARTUP COMPARISON
  // ======================================

  function toggleCompareIdea(ideaId) {
    setCompareIdeaIds((previous) => {
      // Remove if already selected
      if (previous.includes(ideaId)) {
        return previous.filter(
          (id) => id !== ideaId
        );
      }

      // Maximum 4 startups
      if (previous.length >= 4) {
        alert(
          "You can compare a maximum of 4 startups at a time."
        );

        return previous;
      }

      return [
        ...previous,
        ideaId,
      ];
    });
  }

  function openComparison() {
    if (compareIdeaIds.length < 2) {
      alert(
        "Please select at least 2 startups to compare."
      );

      return;
    }

    const selectedIdeas =
      ideas.filter((idea) =>
        compareIdeaIds.includes(
          idea._id
        )
      );

    if (selectedIdeas.length < 2) {
      alert(
        "Unable to load the selected startups."
      );

      return;
    }

    // Keep comparison data available after navigation
    sessionStorage.setItem(
      "connectfund_comparison_ideas",
      JSON.stringify(selectedIdeas)
    );

    navigate(
      "/investor/compare",
      {
        state: {
          ideas: selectedIdeas,
        },
      }
    );
  }

  function clearComparisonSelection() {
    setCompareIdeaIds([]);
  }

  // ======================================
  // APPLY FILTERS
  // ======================================

  function handleSearch(event) {
    event.preventDefault();

    loadIdeas({
      search,
      category,
      city,
      state,
      businessStage,
      minFunding,
      maxFunding,
      maxInvestment,
      minEquity,
      sort,
    });
  }

  // ======================================
  // CLEAR FILTERS
  // ======================================

  function clearFilters() {
    setSearch("");
    setCategory("");
    setCity("");
    setState("");
    setBusinessStage("");
    setMinFunding("");
    setMaxFunding("");
    setMaxInvestment("");
    setMinEquity("");
    setSort("newest");

    loadIdeas({
      sort: "newest",
    });
  }

  return (
    <div className="min-h-screen bg-[#f8f5ef]">

      {/* ======================================
          HERO
      ====================================== */}

      <section className="bg-black text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">

          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
          >

            <div className="
              flex
              items-center
              gap-2
              text-orange-400
              font-bold
              text-sm
            ">
              <Sparkles size={17} />
              INVESTOR SPACE
            </div>

            <h1 className="
              text-4xl
              md:text-5xl
              font-black
              mt-3
            ">
              Discover ideas worth
              <span className="text-orange-500">
                {" "}exploring.
              </span>
            </h1>

            <p className="
              text-gray-400
              max-w-2xl
              mt-4
            ">
              Welcome, {user?.name}.
              Explore verified businesses,
              discover opportunities based on your
              interests and evaluate potential deals.
            </p>

          </motion.div>

        </div>
      </section>

      {/* ======================================
          MAIN
      ====================================== */}

      <main className="
        max-w-7xl
        mx-auto
        px-6
        py-10
      ">

        {/* ======================================
            INVESTOR STATS
        ====================================== */}

        <div className="
          grid
          sm:grid-cols-2
          lg:grid-cols-4
          gap-5
          mb-10
        ">

          <InvestorStat
            icon={<Building2 />}
            title="Opportunities"
            value={ideas.length}
          />

          <Link to="/investor/saved">
            <InvestorStat
              icon={<Heart />}
              title="Shortlisted"
              value={savedIdeaIds.length}
            />
          </Link>

          <InvestorStat
            icon={<Wallet />}
            title="Invested"
            value={
              statsLoading
                ? "..."
                : `₹${Number(
                    investorStats.totalInvested || 0
                  ).toLocaleString("en-IN")}`
            }
          />

          <InvestorStat
            icon={<TrendingUp />}
            title="Portfolio"
            value={
              statsLoading
                ? "..."
                : `₹${Number(
                    investorStats.portfolioValue || 0
                  ).toLocaleString("en-IN")}`
            }
          />

        </div>

        {/* ======================================
            AI MATCHING
        ====================================== */}

        <motion.div
          initial={{
            opacity: 0,
            y: 15,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="
            bg-gradient-to-r
            from-orange-500
            to-orange-600
            rounded-3xl
            p-7
            text-white
            mb-10
          "
        >

          <div className="
            flex
            flex-col
            lg:flex-row
            lg:items-center
            lg:justify-between
            gap-6
          ">

            <div>

              <div className="
                flex
                items-center
                gap-2
                font-black
              ">
                <Brain size={22} />
                CONNECTFUND AI MATCH
              </div>

              <h2 className="
                text-2xl
                font-black
                mt-2
              ">
                Find businesses matching
                your investment interests.
              </h2>

              <p className="
                text-orange-100
                mt-2
                max-w-2xl
              ">
                Our AI layer can analyse your selected
                interests, business sectors and
                opportunity details to help you discover
                relevant startups.
              </p>

            </div>

            <button
              type="button"
              className="
                bg-black
                text-white
                px-6
                py-3
                rounded-xl
                font-bold
                whitespace-nowrap
              "
            >
              <Sparkles
                size={18}
                className="inline mr-2"
              />

              AI Matching
            </button>

          </div>

        </motion.div>

        {/* ======================================
            ADVANCED FILTERS
        ====================================== */}

        <section className="
          bg-white
          rounded-3xl
          border
          border-gray-100
          shadow-sm
          p-6
          mb-10
        ">

          <div className="
            flex
            flex-col
            md:flex-row
            md:items-center
            md:justify-between
            gap-4
            mb-6
          ">

            <div>

              <div className="
                flex
                items-center
                gap-2
              ">

                <SlidersHorizontal
                  size={20}
                  className="text-orange-500"
                />

                <h2 className="
                  font-black
                  text-xl
                ">
                  Find opportunities
                </h2>

              </div>

              <p className="
                text-gray-500
                text-sm
                mt-1
              ">
                Search and filter verified businesses
                by your investment preferences.
              </p>

            </div>

            <button
              type="button"
              onClick={clearFilters}
              className="
                text-sm
                text-orange-600
                font-bold
                hover:text-orange-700
              "
            >
              Clear all filters
            </button>

          </div>

          <form
            onSubmit={handleSearch}
            className="space-y-5"
          >

            {/* SEARCH */}

            <div className="relative">

              <Search
                size={18}
                className="
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-gray-400
                "
              />

              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="
                  Search startup, company, sector,
                  business model...
                "
                className="
                  w-full
                  border
                  border-gray-200
                  rounded-xl
                  pl-11
                  pr-4
                  py-3
                  outline-none
                  focus:ring-2
                  focus:ring-orange-400
                "
              />

            </div>

            {/* BASIC FILTERS */}

            <div className="
              grid
              md:grid-cols-2
              lg:grid-cols-4
              gap-4
            ">

              {/* CATEGORY */}

              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value)
                }
                className="
                  border
                  border-gray-200
                  rounded-xl
                  px-4
                  py-3
                  outline-none
                "
              >

                <option value="">
                  All sectors
                </option>

                <option value="Technology">
                  Technology
                </option>

                <option value="Healthcare">
                  Healthcare
                </option>

                <option value="Education">
                  Education
                </option>

                <option value="Finance">
                  Finance
                </option>

                <option value="Food">
                  Food
                </option>

                <option value="Retail">
                  Retail
                </option>

              </select>

              {/* BUSINESS STAGE */}

              <select
                value={businessStage}
                onChange={(e) =>
                  setBusinessStage(e.target.value)
                }
                className="
                  border
                  border-gray-200
                  rounded-xl
                  px-4
                  py-3
                  outline-none
                "
              >

                <option value="">
                  All stages
                </option>

                <option value="Idea">
                  Idea
                </option>

                <option value="Prototype">
                  Prototype
                </option>

                <option value="MVP">
                  MVP
                </option>

                <option value="Early Revenue">
                  Early Revenue
                </option>

                <option value="Growth">
                  Growth
                </option>

              </select>

              {/* CITY */}

              <div className="relative">

                <MapPin
                  size={17}
                  className="
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2
                    text-gray-400
                  "
                />

                <input
                  value={city}
                  onChange={(e) =>
                    setCity(e.target.value)
                  }
                  placeholder="City"
                  className="
                    w-full
                    border
                    border-gray-200
                    rounded-xl
                    pl-10
                    pr-4
                    py-3
                    outline-none
                  "
                />

              </div>

              {/* STATE */}

              <input
                value={state}
                onChange={(e) =>
                  setState(e.target.value)
                }
                placeholder="State"
                className="
                  border
                  border-gray-200
                  rounded-xl
                  px-4
                  py-3
                  outline-none
                "
              />

            </div>

            {/* FUNDING RANGE */}

            <div>

              <p className="
                text-sm
                font-black
                mb-3
              ">
                Funding range
              </p>

              <div className="
                grid
                md:grid-cols-2
                gap-4
              ">

                {/* MIN FUNDING */}

                <div className="relative">

                  <Wallet
                    size={17}
                    className="
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      text-gray-400
                    "
                  />

                  <input
                    type="number"
                    min="0"
                    value={minFunding}
                    onChange={(e) =>
                      setMinFunding(e.target.value)
                    }
                    placeholder="Minimum funding ₹"
                    className="
                      w-full
                      border
                      border-gray-200
                      rounded-xl
                      pl-10
                      pr-4
                      py-3
                      outline-none
                    "
                  />

                </div>

                {/* MAX FUNDING */}

                <div className="relative">

                  <Wallet
                    size={17}
                    className="
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      text-gray-400
                    "
                  />

                  <input
                    type="number"
                    min="0"
                    value={maxFunding}
                    onChange={(e) =>
                      setMaxFunding(e.target.value)
                    }
                    placeholder="Maximum funding ₹"
                    className="
                      w-full
                      border
                      border-gray-200
                      rounded-xl
                      pl-10
                      pr-4
                      py-3
                      outline-none
                    "
                  />

                </div>

              </div>

            </div>

            {/* INVESTMENT + EQUITY */}

            <div className="
              grid
              md:grid-cols-2
              gap-4
            ">

              {/* MAX INVESTMENT */}

              <div>

                <label className="
                  text-sm
                  font-black
                  block
                  mb-2
                ">
                  Maximum minimum-investment
                </label>

                <input
                  type="number"
                  min="0"
                  value={maxInvestment}
                  onChange={(e) =>
                    setMaxInvestment(e.target.value)
                  }
                  placeholder="e.g. ₹100000"
                  className="
                    w-full
                    border
                    border-gray-200
                    rounded-xl
                    px-4
                    py-3
                    outline-none
                  "
                />

              </div>

              {/* MIN EQUITY */}

              <div>

                <label className="
                  text-sm
                  font-black
                  block
                  mb-2
                ">
                  Minimum equity offered
                </label>

                <input
                  type="number"
                  min="0"
                  max="100"
                  value={minEquity}
                  onChange={(e) =>
                    setMinEquity(e.target.value)
                  }
                  placeholder="e.g. 5%"
                  className="
                    w-full
                    border
                    border-gray-200
                    rounded-xl
                    px-4
                    py-3
                    outline-none
                  "
                />

              </div>

            </div>

            {/* SORT */}

            <div>

              <label className="
                text-sm
                font-black
                block
                mb-2
              ">
                Sort opportunities
              </label>

              <select
                value={sort}
                onChange={(e) =>
                  setSort(e.target.value)
                }
                className="
                  w-full
                  border
                  border-gray-200
                  rounded-xl
                  px-4
                  py-3
                  outline-none
                "
              >

                <option value="newest">
                  Newest first
                </option>

                <option value="oldest">
                  Oldest first
                </option>

                <option value="funding-low">
                  Lowest funding required
                </option>

                <option value="funding-high">
                  Highest funding required
                </option>

                <option value="equity-low">
                  Lowest equity offered
                </option>

                <option value="equity-high">
                  Highest equity offered
                </option>

                <option value="most-funded">
                  Most funded
                </option>

              </select>

            </div>

            {/* APPLY */}

            <button
              type="submit"
              className="
                w-full
                bg-black
                text-white
                rounded-xl
                py-3
                font-black
                flex
                items-center
                justify-center
                gap-2
                hover:bg-gray-800
                transition
              "
            >

              <Search size={18} />

              Apply Filters

            </button>

          </form>

        </section>

        {/* ======================================
            COMPARISON BAR
        ====================================== */}

        {compareIdeaIds.length > 0 && (
          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="
              sticky
              bottom-5
              z-30
              mb-8
              bg-black
              text-white
              rounded-2xl
              shadow-2xl
              p-4
              md:p-5
            "
          >

            <div className="
              flex
              flex-col
              md:flex-row
              md:items-center
              md:justify-between
              gap-4
            ">

              <div className="
                flex
                items-center
                gap-4
              ">

                <div className="
                  w-11
                  h-11
                  rounded-xl
                  bg-orange-500
                  flex
                  items-center
                  justify-center
                  shrink-0
                ">
                  <GitCompareArrows
                    size={21}
                  />
                </div>

                <div>

                  <p className="font-black">
                    {compareIdeaIds.length} startup
                    {compareIdeaIds.length !== 1
                      ? "s"
                      : ""} selected
                  </p>

                  <p className="
                    text-sm
                    text-gray-400
                  ">
                    Select 2–4 startups to compare.
                  </p>

                </div>

              </div>

              <div className="
                flex
                flex-col
                sm:flex-row
                gap-3
              ">

                <button
                  type="button"
                  onClick={
                    clearComparisonSelection
                  }
                  className="
                    px-5
                    py-3
                    rounded-xl
                    border
                    border-gray-700
                    text-gray-300
                    hover:text-white
                    font-bold
                  "
                >
                  Clear
                </button>

                <button
                  type="button"
                  onClick={openComparison}
                  disabled={
                    compareIdeaIds.length < 2
                  }
                  className={`
                    px-5
                    py-3
                    rounded-xl
                    font-black
                    flex
                    items-center
                    justify-center
                    gap-2
                    transition
                    ${
                      compareIdeaIds.length >= 2
                        ? "bg-orange-500 hover:bg-orange-600 text-white"
                        : "bg-gray-700 text-gray-400 cursor-not-allowed"
                    }
                  `}
                >

                  <GitCompareArrows
                    size={18}
                  />

                  Compare Selected

                </button>

              </div>

            </div>

          </motion.div>
        )}

        {/* ======================================
            RESULTS
        ====================================== */}

        <section>

          <div className="
            flex
            items-center
            justify-between
            mb-5
          ">

            <div>

              <h2 className="
                text-2xl
                font-black
              ">
                Verified opportunities
              </h2>

              <p className="text-gray-500">
                Businesses currently open for funding.
              </p>

            </div>

            <span className="
              text-sm
              font-bold
              text-gray-500
            ">
              {ideas.length} found
            </span>

          </div>

          {/* LOADING */}

          {loading ? (

            <div className="
              bg-white
              rounded-2xl
              p-12
              text-center
            ">

              <div className="
                w-9
                h-9
                border-4
                border-orange-500
                border-t-transparent
                rounded-full
                animate-spin
                mx-auto
              " />

              <p className="
                text-gray-500
                mt-4
              ">
                Finding opportunities...
              </p>

            </div>

          ) : error ? (

            <div className="
              bg-red-50
              border
              border-red-200
              text-red-700
              rounded-2xl
              p-6
            ">
              {error}
            </div>

          ) : ideas.length === 0 ? (

            <div className="
              bg-white
              rounded-2xl
              p-12
              text-center
              border
              border-dashed
            ">

              <Building2
                size={42}
                className="
                  mx-auto
                  text-gray-300
                "
              />

              <h3 className="
                text-xl
                font-black
                mt-4
              ">
                No opportunities found
              </h3>

              <p className="
                text-gray-500
                mt-2
              ">
                Try changing your filters or search
                criteria.
              </p>

            </div>

          ) : (

            <div className="
              grid
              md:grid-cols-2
              xl:grid-cols-3
              gap-6
            ">

              {ideas.map((idea) => (

                <InvestorIdeaCard
                  key={idea._id}
                  idea={idea}
                  isSaved={savedIdeaIds.includes(
                    idea._id
                  )}
                  saving={
                    savingIdeaId === idea._id
                  }
                  onToggleSave={
                    toggleSaveIdea
                  }
                  isCompared={
                    compareIdeaIds.includes(
                      idea._id
                    )
                  }
                  onToggleCompare={
                    toggleCompareIdea
                  }
                />

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}


// ======================================
// INVESTOR STAT
// ======================================

function InvestorStat({
  icon,
  title,
  value,
}) {
  return (
    <motion.div
      whileHover={{
        y: -3,
      }}
      className="
        bg-white
        rounded-2xl
        p-6
        border
        border-gray-100
        shadow-sm
      "
    >

      <div className="
        w-11
        h-11
        bg-orange-50
        text-orange-500
        rounded-xl
        flex
        items-center
        justify-center
      ">
        {icon}
      </div>

      <p className="
        text-sm
        text-gray-500
        mt-5
      ">
        {title}
      </p>

      <p className="
        text-2xl
        font-black
        mt-1
      ">
        {value}
      </p>

    </motion.div>
  );
}


// ======================================
// INVESTOR IDEA CARD
// ======================================

function InvestorIdeaCard({
  idea,
  isSaved,
  saving,
  onToggleSave,
  isCompared,
  onToggleCompare,
}) {
  const isVerified =
    idea.verificationStatus === "VERIFIED";

  return (
    <motion.div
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

        <div className="
          flex
          items-start
          justify-between
          gap-3
        ">

          <div>

            <div className="
              flex
              items-center
              gap-2
            ">

              <p className="
                text-xs
                uppercase
                tracking-wider
                text-orange-600
                font-black
              ">
                {idea.category}
              </p>

              {isVerified ? (

                <span className="
                  text-xs
                  font-bold
                  bg-green-100
                  text-green-700
                  px-2
                  py-1
                  rounded-full
                ">
                  ✓ Verified
                </span>

              ) : (

                <span className="
                  text-xs
                  font-bold
                  bg-orange-100
                  text-orange-700
                  px-2
                  py-1
                  rounded-full
                ">
                  Verification Pending
                </span>

              )}

            </div>

            <h3 className="
              text-xl
              font-black
              mt-1
            ">
              {idea.title}
            </h3>

            <p className="
              text-sm
              text-gray-500
            ">
              {idea.companyName}
            </p>

          </div>

          {/* SAVE / BOOKMARK BUTTON */}

          <button
            type="button"
            onClick={() =>
              onToggleSave(idea._id)
            }
            disabled={saving}
            title={
              isSaved
                ? "Remove from saved"
                : "Save opportunity"
            }
            className={`
              w-9
              h-9
              rounded-full
              border
              flex
              items-center
              justify-center
              transition
              ${
                isSaved
                  ? "bg-orange-50 border-orange-200"
                  : "hover:bg-orange-50"
              }
              ${
                saving
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }
            `}
          >

            <Heart
              size={17}
              className={
                isSaved
                  ? "text-orange-500 fill-orange-500"
                  : "text-gray-500"
              }
            />

          </button>

        </div>

        {/* ======================================
            COMPARE BUTTON
        ====================================== */}

        <button
          type="button"
          onClick={() =>
            onToggleCompare(
              idea._id
            )
          }
          className={`
            mt-4
            w-full
            py-2.5
            rounded-xl
            border
            text-sm
            font-black
            flex
            items-center
            justify-center
            gap-2
            transition
            ${
              isCompared
                ? "bg-orange-500 border-orange-500 text-white"
                : "border-gray-200 text-gray-700 hover:border-orange-300 hover:bg-orange-50"
            }
          `}
        >

          {isCompared ? (
            <>
              <Check size={16} />
              Selected for Comparison
            </>
          ) : (
            <>
              <GitCompareArrows size={16} />
              Compare Startup
            </>
          )}

        </button>

        {/* DESCRIPTION */}

        <p className="
          text-gray-600
          text-sm
          mt-5
          line-clamp-3
        ">
          {idea.description}
        </p>

        {/* FUNDING + EQUITY */}

        <div className="
          grid
          grid-cols-2
          gap-4
          mt-6
        ">

          <div>

            <p className="
              text-xs
              text-gray-400
            ">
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

            <p className="
              text-xs
              text-gray-400
            ">
              Equity
            </p>

            <p className="font-black">
              {idea.equityOffered || 0}%
            </p>

          </div>

        </div>

        {/* TAGS */}

        <div className="
          mt-5
          flex
          flex-wrap
          gap-2
        ">

          <span className="
            text-xs
            font-bold
            bg-gray-100
            px-3
            py-1.5
            rounded-full
          ">
            {idea.businessStage}
          </span>

          <span className="
            text-xs
            font-bold
            bg-gray-100
            px-3
            py-1.5
            rounded-full
            flex
            items-center
            gap-1
          ">

            <MapPin size={12} />

            {idea.city || "India"}

          </span>

        </div>

        {/* VIEW */}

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
          "
        >

          View Opportunity

          <ArrowRight size={17} />

        </Link>

      </div>

    </motion.div>
  );
}