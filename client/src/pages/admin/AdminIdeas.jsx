import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  RefreshCw,
  ArrowLeft,
  Eye,
  Building2,
  MapPin,
  IndianRupee,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";


export default function AdminIdeas() {

  const [ideas, setIdeas] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("ALL");


  async function loadIdeas() {

    try {

      setLoading(true);

      setError("");

      const response = await api.get("/admin/ideas", {
        params: {
          status:
            status === "ALL"
              ? undefined
              : status,
          search: search || undefined,
        },
      });

      setIdeas(
        response.data.ideas || []
      );

    } catch (err) {

      console.error(
        "Failed to load admin ideas:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Failed to load business ideas."
      );

    } finally {

      setLoading(false);

    }

  }


  useEffect(() => {

    loadIdeas();

  }, [status]);


  function handleSearchSubmit(event) {

    event.preventDefault();

    loadIdeas();

  }


  function formatMoney(amount) {

    if (
      amount === undefined ||
      amount === null
    ) {
      return "₹0";
    }

    return `₹${Number(amount).toLocaleString("en-IN")}`;

  }


  function getStatusStyle(value) {

    switch (value) {

      case "VERIFIED":

        return `
          bg-green-100
          text-green-700
          border-green-200
        `;

      case "REJECTED":

        return `
          bg-red-100
          text-red-700
          border-red-200
        `;

      default:

        return `
          bg-orange-100
          text-orange-700
          border-orange-200
        `;

    }

  }


  function getStatusIcon(value) {

    switch (value) {

      case "VERIFIED":

        return (
          <CheckCircle2 size={14} />
        );

      case "REJECTED":

        return (
          <XCircle size={14} />
        );

      default:

        return (
          <Clock3 size={14} />
        );

    }

  }


  return (

    <div className="
      min-h-screen
      bg-cf-cream
      text-black
    ">


      {/* HEADER */}

      <header className="
        sticky
        top-0
        z-30
        border-b
        border-black/10
        bg-cf-cream/95
        backdrop-blur
      ">

        <div className="
          mx-auto
          flex
          max-w-7xl
          items-center
          justify-between
          gap-4
          px-5
          py-4
        ">


          <div>

            <Link
              to="/admin"
              className="
                mb-2
                inline-flex
                items-center
                gap-2
                text-sm
                font-bold
                text-black/50
                hover:text-black
              "
            >

              <ArrowLeft size={16} />

              Admin Dashboard

            </Link>


            <h1 className="
              text-2xl
              font-black
              tracking-tight
              md:text-3xl
            ">

              Business Ideas

            </h1>


            <p className="
              mt-1
              text-sm
              text-black/50
            ">

              Review and manage startup ideas
              submitted by entrepreneurs.

            </p>

          </div>


          <button
            onClick={loadIdeas}
            disabled={loading}
            className="
              flex
              items-center
              gap-2
              rounded-2xl
              border
              border-black/10
              bg-white
              px-4
              py-3
              text-sm
              font-bold
              shadow-sm
              transition
              hover:border-black/20
              disabled:opacity-50
            "
          >

            <RefreshCw
              size={17}
              className={
                loading
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh

          </button>

        </div>

      </header>


      <main className="
        mx-auto
        max-w-7xl
        px-5
        py-7
      ">


        {/* FILTER BAR */}

        <div className="
          rounded-3xl
          border
          border-black/10
          bg-white
          p-4
          shadow-sm
        ">


          <div className="
            flex
            flex-col
            gap-4
            lg:flex-row
            lg:items-center
            lg:justify-between
          ">


            {/* SEARCH */}

            <form
              onSubmit={handleSearchSubmit}
              className="
                relative
                w-full
                lg:max-w-md
              "
            >

              <Search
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
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="
                  Search title, company or entrepreneur...
                "
                className="
                  input
                  w-full
                  pl-11
                  pr-4
                "
              />

            </form>


            {/* STATUS FILTER */}

            <div className="
              flex
              flex-wrap
              gap-2
            ">

              {[
                "ALL",
                "PENDING",
                "VERIFIED",
                "REJECTED",
              ].map((item) => (

                <button
                  key={item}
                  onClick={() =>
                    setStatus(item)
                  }
                  className={`
                    rounded-xl
                    px-4
                    py-2.5
                    text-xs
                    font-black
                    transition

                    ${
                      status === item
                        ? "bg-black text-white"
                        : "bg-cf-cream text-black/50 hover:text-black"
                    }
                  `}
                >

                  {item}

                </button>

              ))}

            </div>

          </div>

        </div>


        {/* ERROR */}

        {error && (

          <div className="
            mt-5
            flex
            items-center
            gap-3
            rounded-2xl
            border
            border-red-200
            bg-red-50
            p-4
            text-sm
            font-semibold
            text-red-700
          ">

            <AlertCircle size={19} />

            {error}

          </div>

        )}


        {/* LOADING */}

        {loading && (

          <div className="
            mt-6
            grid
            gap-5
            md:grid-cols-2
            xl:grid-cols-3
          ">

            {[1, 2, 3].map((item) => (

              <div
                key={item}
                className="
                  h-72
                  animate-pulse
                  rounded-3xl
                  bg-white
                "
              />

            ))}

          </div>

        )}


        {/* EMPTY */}

        {!loading &&
          !error &&
          ideas.length === 0 && (

          <div className="
            mt-6
            rounded-3xl
            border
            border-black/10
            bg-white
            px-6
            py-16
            text-center
          ">

            <Building2
              size={42}
              className="
                mx-auto
                text-black/20
              "
            />


            <h2 className="
              mt-4
              text-xl
              font-black
            ">

              No business ideas found

            </h2>


            <p className="
              mt-2
              text-sm
              text-black/50
            ">

              Try changing the search or
              status filter.

            </p>

          </div>

        )}


        {/* IDEAS */}

        {!loading &&
          !error &&
          ideas.length > 0 && (

          <div className="
            mt-6
            grid
            gap-5
            md:grid-cols-2
            xl:grid-cols-3
          ">

            {ideas.map((idea) => (

              <div
                key={idea._id}
                className="
                  overflow-hidden
                  rounded-3xl
                  border
                  border-black/10
                  bg-white
                  shadow-sm
                  transition
                  hover:-translate-y-1
                  hover:shadow-lg
                "
              >


                {/* CARD TOP */}

                <div className="
                  p-6
                ">


                  <div className="
                    flex
                    items-start
                    justify-between
                    gap-3
                  ">


                    <div className="
                      min-w-0
                    ">

                      <p className="
                        text-xs
                        font-black
                        uppercase
                        tracking-wider
                        text-cf-orange
                      ">

                        {idea.category ||
                          "Business"}

                      </p>


                      <h2 className="
                        mt-2
                        line-clamp-2
                        text-xl
                        font-black
                      ">

                        {idea.title}

                      </h2>

                    </div>


                    <span
                      className={`
                        flex
                        shrink-0
                        items-center
                        gap-1.5
                        rounded-full
                        border
                        px-3
                        py-1.5
                        text-[11px]
                        font-black
                        ${getStatusStyle(
                          idea.verificationStatus
                        )}
                      `}
                    >

                      {getStatusIcon(
                        idea.verificationStatus
                      )}

                      {idea.verificationStatus}

                    </span>

                  </div>


                  {/* COMPANY */}

                  <div className="
                    mt-5
                    flex
                    items-center
                    gap-2
                    text-sm
                    font-semibold
                    text-black/60
                  ">

                    <Building2 size={16} />

                    {idea.companyName ||
                      "Company not specified"}

                  </div>


                  {/* LOCATION */}

                  <div className="
                    mt-2
                    flex
                    items-center
                    gap-2
                    text-sm
                    text-black/50
                  ">

                    <MapPin size={16} />

                    {[
                      idea.city,
                      idea.state
                    ]
                      .filter(Boolean)
                      .join(", ") ||
                      "Location not specified"}

                  </div>


                  {/* FUNDING */}

                  <div className="
                    mt-5
                    grid
                    grid-cols-2
                    gap-3
                  ">


                    <div className="
                      rounded-2xl
                      bg-cf-cream
                      p-3
                    ">

                      <p className="
                        text-[10px]
                        font-black
                        uppercase
                        tracking-wider
                        text-black/40
                      ">

                        Funding Required

                      </p>


                      <div className="
                        mt-1
                        flex
                        items-center
                        gap-1
                        text-sm
                        font-black
                      ">

                        <IndianRupee size={14} />

                        {formatMoney(
                          idea.fundingRequired
                        ).replace("₹", "")}

                      </div>

                    </div>


                    <div className="
                      rounded-2xl
                      bg-cf-cream
                      p-3
                    ">

                      <p className="
                        text-[10px]
                        font-black
                        uppercase
                        tracking-wider
                        text-black/40
                      ">

                        Equity

                      </p>


                      <p className="
                        mt-1
                        text-sm
                        font-black
                      ">

                        {idea.equityOffered ?? 0}%

                      </p>

                    </div>

                  </div>


                  {/* ENTREPRENEUR */}

                  <div className="
                    mt-5
                    border-t
                    border-black/5
                    pt-4
                  ">

                    <p className="
                      text-[10px]
                      font-black
                      uppercase
                      tracking-wider
                      text-black/35
                    ">

                      Submitted By

                    </p>


                    <p className="
                      mt-1
                      text-sm
                      font-bold
                    ">

                      {idea.entrepreneur?.name ||
                        "Unknown entrepreneur"}

                    </p>


                    <p className="
                      mt-0.5
                      truncate
                      text-xs
                      text-black/45
                    ">

                      {idea.entrepreneur?.email ||
                        ""}

                    </p>

                  </div>

                </div>


                {/* ACTION */}

                <div className="
                  border-t
                  border-black/10
                  bg-black/[0.02]
                  p-4
                ">

                  <Link
                    to={`/admin/ideas/${idea._id}`}
                    className="
                      flex
                      w-full
                      items-center
                      justify-center
                      gap-2
                      rounded-2xl
                      bg-black
                      px-4
                      py-3
                      text-sm
                      font-black
                      text-white
                      transition
                      hover:bg-cf-orange
                      hover:text-black
                    "
                  >

                    <Eye size={17} />

                    Review Idea

                  </Link>

                </div>

              </div>

            ))}

          </div>

        )}

      </main>

    </div>

  );

}