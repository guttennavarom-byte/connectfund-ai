import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  MapPin,
  Wallet,
  Percent,
  X,
  GitCompareArrows,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import { motion } from "framer-motion";

export default function StartupComparison() {
  const location = useLocation();
  const navigate = useNavigate();

  const [ideas, setIdeas] = useState([]);

  useEffect(() => {
    const passedIdeas =
      location.state?.ideas || [];

    if (passedIdeas.length > 0) {
      setIdeas(passedIdeas);

      sessionStorage.setItem(
        "connectfund_comparison_ideas",
        JSON.stringify(passedIdeas)
      );

      return;
    }

    try {
      const stored =
        sessionStorage.getItem(
          "connectfund_comparison_ideas"
        );

      if (stored) {
        const parsed = JSON.parse(stored);

        if (Array.isArray(parsed)) {
          setIdeas(parsed);
        }
      }
    } catch (error) {
      console.error(
        "Failed to restore comparison:",
        error
      );
    }
  }, [location.state]);

  function removeIdea(ideaId) {
    const updatedIdeas = ideas.filter(
      (idea) => idea._id !== ideaId
    );

    setIdeas(updatedIdeas);

    sessionStorage.setItem(
      "connectfund_comparison_ideas",
      JSON.stringify(updatedIdeas)
    );
  }

  function clearComparison() {
    setIdeas([]);

    sessionStorage.removeItem(
      "connectfund_comparison_ideas"
    );
  }

  function formatMoney(value) {
    if (
      value === undefined ||
      value === null ||
      value === ""
    ) {
      return "₹0";
    }

    return `₹${Number(value).toLocaleString("en-IN")}`;
  }

  if (ideas.length === 0) {
    return (
      <div className="min-h-screen bg-[#f8f5ef]">

        <section className="bg-black text-white">
          <div className="max-w-7xl mx-auto px-6 py-10">

            <button
              type="button"
              onClick={() =>
                navigate("/investor/dashboard")
              }
              className="
                flex
                items-center
                gap-2
                text-gray-400
                hover:text-white
                font-bold
                mb-8
              "
            >
              <ArrowLeft size={18} />
              Back to Opportunities
            </button>

            <div className="flex items-center gap-3">

              <GitCompareArrows
                size={30}
                className="text-orange-500"
              />

              <h1 className="text-4xl font-black">
                Startup Comparison
              </h1>

            </div>

          </div>
        </section>

        <main className="max-w-4xl mx-auto px-6 py-16">

          <div className="
            bg-white
            rounded-3xl
            border
            border-gray-100
            shadow-sm
            p-12
            text-center
          ">

            <div className="
              w-16
              h-16
              rounded-2xl
              bg-orange-50
              text-orange-500
              flex
              items-center
              justify-center
              mx-auto
            ">
              <GitCompareArrows size={32} />
            </div>

            <h2 className="
              text-2xl
              font-black
              mt-5
            ">
              No startups selected
            </h2>

            <p className="
              text-gray-500
              mt-2
              max-w-md
              mx-auto
            ">
              Select at least two verified
              opportunities from the investor
              dashboard to compare them.
            </p>

            <Link
              to="/investor/dashboard"
              className="
                inline-flex
                items-center
                gap-2
                mt-7
                bg-black
                text-white
                px-6
                py-3
                rounded-xl
                font-bold
                hover:bg-gray-800
              "
            >
              <ArrowLeft size={17} />
              Browse Opportunities
            </Link>

          </div>

        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f5ef]">

      {/* HEADER */}

      <section className="bg-black text-white">

        <div className="
          max-w-7xl
          mx-auto
          px-6
          py-10
        ">

          <div className="
            flex
            flex-col
            md:flex-row
            md:items-center
            md:justify-between
            gap-5
          ">

            <div>

              <button
                type="button"
                onClick={() =>
                  navigate("/investor/dashboard")
                }
                className="
                  flex
                  items-center
                  gap-2
                  text-gray-400
                  hover:text-white
                  font-bold
                  mb-6
                "
              >
                <ArrowLeft size={18} />
                Back to Opportunities
              </button>

              <div className="
                flex
                items-center
                gap-3
              ">

                <div className="
                  w-12
                  h-12
                  bg-orange-500
                  rounded-xl
                  flex
                  items-center
                  justify-center
                ">
                  <GitCompareArrows size={25} />
                </div>

                <div>

                  <p className="
                    text-orange-400
                    text-xs
                    font-black
                    uppercase
                    tracking-widest
                  ">
                    INVESTOR TOOL
                  </p>

                  <h1 className="
                    text-3xl
                    md:text-4xl
                    font-black
                  ">
                    Startup Comparison
                  </h1>

                </div>

              </div>

              <p className="
                text-gray-400
                mt-4
                max-w-2xl
              ">
                Compare verified business opportunities
                side-by-side using the information
                provided by each entrepreneur.
              </p>

            </div>

            <button
              type="button"
              onClick={clearComparison}
              className="
                flex
                items-center
                justify-center
                gap-2
                border
                border-gray-700
                text-gray-300
                hover:text-white
                hover:border-gray-500
                px-5
                py-3
                rounded-xl
                font-bold
              "
            >
              <X size={17} />
              Clear Comparison
            </button>

          </div>

        </div>

      </section>

      <main className="
        max-w-7xl
        mx-auto
        px-4
        md:px-6
        py-10
      ">

        {/* INFORMATION */}

        <div className="
          bg-orange-50
          border
          border-orange-100
          rounded-2xl
          p-5
          mb-8
          flex
          items-start
          gap-4
        ">

          <div className="
            w-10
            h-10
            rounded-xl
            bg-orange-500
            text-white
            flex
            items-center
            justify-center
            shrink-0
          ">
            <ShieldCheck size={20} />
          </div>

          <div>

            <p className="font-black text-gray-900">
              Factual side-by-side comparison
            </p>

            <p className="
              text-sm
              text-gray-600
              mt-1
            ">
              This comparison organizes information
              submitted for each verified opportunity.
              It does not guarantee investment returns
              or determine which opportunity is better.
            </p>

          </div>

        </div>

        {/* MOBILE */}

        <div className="
          grid
          md:hidden
          gap-5
        ">

          {ideas.map((idea, index) => (
            <MobileComparisonCard
              key={idea._id}
              idea={idea}
              index={index}
              onRemove={removeIdea}
              formatMoney={formatMoney}
            />
          ))}

        </div>

        {/* DESKTOP */}

        <div className="
          hidden
          md:block
          bg-white
          rounded-3xl
          border
          border-gray-100
          shadow-sm
          overflow-hidden
        ">

          <div className="overflow-x-auto">

            <table className="
              w-full
              min-w-[900px]
              border-collapse
            ">

              <thead>

                <tr className="
                  bg-gray-50
                  border-b
                  border-gray-200
                ">

                  <th className="
                    text-left
                    p-5
                    w-48
                    font-black
                    text-gray-500
                    text-sm
                    uppercase
                    tracking-wide
                  ">
                    Metric
                  </th>

                  {ideas.map((idea, index) => (

                    <th
                      key={idea._id}
                      className="
                        p-5
                        text-left
                        align-top
                        min-w-[250px]
                      "
                    >

                      <div className="
                        flex
                        items-start
                        justify-between
                        gap-3
                      ">

                        <div>

                          <div className="
                            text-xs
                            font-black
                            uppercase
                            tracking-wider
                            text-orange-600
                          ">
                            Startup {index + 1}
                          </div>

                          <h2 className="
                            text-xl
                            font-black
                            text-gray-900
                            mt-1
                          ">
                            {idea.title}
                          </h2>

                          <p className="
                            text-sm
                            text-gray-500
                            mt-1
                          ">
                            {idea.companyName}
                          </p>

                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeIdea(idea._id)
                          }
                          className="
                            w-8
                            h-8
                            rounded-full
                            border
                            border-gray-200
                            flex
                            items-center
                            justify-center
                            text-gray-400
                            hover:text-red-500
                            hover:border-red-200
                            shrink-0
                          "
                        >
                          <X size={15} />
                        </button>

                      </div>

                      <div className="
                        flex
                        flex-wrap
                        gap-2
                        mt-4
                      ">

                        <span className="
                          text-xs
                          font-bold
                          bg-green-100
                          text-green-700
                          px-2.5
                          py-1
                          rounded-full
                          inline-flex
                          items-center
                          gap-1
                        ">
                          <CheckCircle2 size={12} />
                          Verified
                        </span>

                        {idea.category && (
                          <span className="
                            text-xs
                            font-bold
                            bg-gray-100
                            text-gray-700
                            px-2.5
                            py-1
                            rounded-full
                          ">
                            {idea.category}
                          </span>
                        )}

                      </div>

                    </th>

                  ))}

                </tr>

              </thead>

              <tbody>

                <ComparisonRow
                  label="Category"
                  ideas={ideas}
                  render={(idea) =>
                    idea.category || "Not provided"
                  }
                />

                <ComparisonRow
                  label="Sub-category"
                  ideas={ideas}
                  render={(idea) =>
                    idea.subCategory || "Not provided"
                  }
                />

                <ComparisonRow
                  label="Business Stage"
                  ideas={ideas}
                  render={(idea) =>
                    idea.businessStage || "Not provided"
                  }
                />

                <ComparisonRow
                  label="Funding Required"
                  ideas={ideas}
                  render={(idea) =>
                    formatMoney(idea.fundingRequired)
                  }
                  icon={<Wallet size={15} />}
                />

                <ComparisonRow
                  label="Amount Raised"
                  ideas={ideas}
                  render={(idea) =>
                    formatMoney(idea.amountRaised)
                  }
                  icon={<TrendingUp size={15} />}
                />

                <ComparisonRow
                  label="Minimum Investment"
                  ideas={ideas}
                  render={(idea) =>
                    formatMoney(idea.minimumInvestment)
                  }
                  icon={<Wallet size={15} />}
                />

                <ComparisonRow
                  label="Equity Offered"
                  ideas={ideas}
                  render={(idea) =>
                    `${idea.equityOffered || 0}%`
                  }
                  icon={<Percent size={15} />}
                />

                <ComparisonRow
                  label="Location"
                  ideas={ideas}
                  render={(idea) => (
                    <span className="
                      inline-flex
                      items-center
                      gap-1.5
                    ">
                      <MapPin
                        size={14}
                        className="text-orange-500"
                      />

                      {[
                        idea.city,
                        idea.state,
                      ]
                        .filter(Boolean)
                        .join(", ") || "India"}
                    </span>
                  )}
                />

                <ComparisonRow
                  label="Business Model"
                  ideas={ideas}
                  render={(idea) =>
                    idea.businessModel ||
                    "Not provided"
                  }
                />

                <ComparisonRow
                  label="Target Market"
                  ideas={ideas}
                  render={(idea) =>
                    idea.targetMarket ||
                    "Not provided"
                  }
                />

                <ComparisonRow
                  label="Funding Status"
                  ideas={ideas}
                  render={(idea) =>
                    idea.fundingStatus ||
                    "Not provided"
                  }
                />

                <ComparisonRow
                  label="Verification"
                  ideas={ideas}
                  render={(idea) => (
                    <span className="
                      inline-flex
                      items-center
                      gap-1.5
                      text-green-700
                      font-bold
                    ">
                      <CheckCircle2 size={15} />
                      {idea.verificationStatus ||
                        "VERIFIED"}
                    </span>
                  )}
                />

                <ComparisonRow
                  label="Country"
                  ideas={ideas}
                  render={(idea) =>
                    idea.country || "India"
                  }
                />

              </tbody>

            </table>

          </div>

        </div>

        {/* DESCRIPTIONS */}

        <section className="mt-8">

          <div className="
            flex
            items-center
            gap-3
            mb-5
          ">

            <Building2
              size={21}
              className="text-orange-500"
            />

            <h2 className="text-2xl font-black">
              Business Descriptions
            </h2>

          </div>

          <div className="
            grid
            md:grid-cols-2
            xl:grid-cols-4
            gap-5
          ">

            {ideas.map((idea, index) => (

              <motion.div
                key={idea._id}
                initial={{
                  opacity: 0,
                  y: 10,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay: index * 0.05,
                }}
                className="
                  bg-white
                  rounded-2xl
                  border
                  border-gray-100
                  shadow-sm
                  p-5
                "
              >

                <div className="
                  flex
                  items-center
                  justify-between
                  gap-3
                ">

                  <div>

                    <p className="
                      text-xs
                      text-orange-600
                      font-black
                      uppercase
                      tracking-wider
                    ">
                      Startup {index + 1}
                    </p>

                    <h3 className="font-black mt-1">
                      {idea.companyName ||
                        idea.title}
                    </h3>

                  </div>

                  <div className="
                    w-9
                    h-9
                    rounded-xl
                    bg-orange-50
                    text-orange-500
                    flex
                    items-center
                    justify-center
                  ">
                    <Building2 size={17} />
                  </div>

                </div>

                <p className="
                  text-sm
                  text-gray-600
                  mt-4
                  leading-6
                ">
                  {idea.description ||
                    "No description provided."}
                </p>

                <Link
                  to={`/ideas/${idea._id}`}
                  className="
                    inline-flex
                    items-center
                    gap-2
                    text-sm
                    text-orange-600
                    font-black
                    mt-5
                    hover:text-orange-700
                  "
                >
                  View Opportunity →
                </Link>

              </motion.div>

            ))}

          </div>

        </section>

        <div className="
          mt-10
          bg-white
          rounded-2xl
          border
          border-gray-100
          p-5
          text-sm
          text-gray-500
          leading-6
        ">
          <strong className="text-gray-800">
            CONNECTFUND comparison:
          </strong>{" "}
          This tool organizes information submitted by
          entrepreneurs so investors can review multiple
          opportunities side-by-side. It does not guarantee
          returns, predict investment outcomes, or replace
          independent due diligence.
        </div>

      </main>

    </div>
  );
}

function ComparisonRow({
  label,
  ideas,
  render,
  icon,
}) {
  return (
    <tr className="
      border-b
      border-gray-100
      last:border-b-0
      hover:bg-gray-50/70
    ">

      <td className="
        p-5
        font-bold
        text-gray-600
        align-top
      ">

        <div className="
          flex
          items-center
          gap-2
        ">

          {icon && (
            <span className="text-orange-500">
              {icon}
            </span>
          )}

          {label}

        </div>

      </td>

      {ideas.map((idea) => (

        <td
          key={idea._id}
          className="
            p-5
            text-gray-900
            align-top
            text-sm
            font-semibold
          "
        >
          {render(idea)}
        </td>

      ))}

    </tr>
  );
}

function MobileComparisonCard({
  idea,
  index,
  onRemove,
  formatMoney,
}) {
  return (
    <div className="
      bg-white
      rounded-2xl
      border
      border-gray-100
      shadow-sm
      overflow-hidden
    ">

      <div className="h-2 bg-orange-500" />

      <div className="p-5">

        <div className="
          flex
          items-start
          justify-between
          gap-3
        ">

          <div>

            <p className="
              text-xs
              text-orange-600
              font-black
              uppercase
              tracking-wider
            ">
              Startup {index + 1}
            </p>

            <h2 className="
              text-xl
              font-black
              mt-1
            ">
              {idea.title}
            </h2>

            <p className="
              text-sm
              text-gray-500
            ">
              {idea.companyName}
            </p>

          </div>

          <button
            type="button"
            onClick={() => onRemove(idea._id)}
            className="
              w-8
              h-8
              rounded-full
              border
              border-gray-200
              flex
              items-center
              justify-center
              text-gray-400
              hover:text-red-500
            "
          >
            <X size={15} />
          </button>

        </div>

        <div className="
          flex
          flex-wrap
          gap-2
          mt-4
        ">

          <span className="
            text-xs
            font-bold
            bg-green-100
            text-green-700
            px-2.5
            py-1
            rounded-full
          ">
            ✓ Verified
          </span>

          <span className="
            text-xs
            font-bold
            bg-gray-100
            text-gray-700
            px-2.5
            py-1
            rounded-full
          ">
            {idea.category || "Uncategorized"}
          </span>

        </div>

        <div className="
          mt-6
          space-y-4
        ">

          <MobileRow
            label="Business Stage"
            value={
              idea.businessStage || "Not provided"
            }
          />

          <MobileRow
            label="Funding Required"
            value={formatMoney(
              idea.fundingRequired
            )}
          />

          <MobileRow
            label="Amount Raised"
            value={formatMoney(
              idea.amountRaised
            )}
          />

          <MobileRow
            label="Minimum Investment"
            value={formatMoney(
              idea.minimumInvestment
            )}
          />

          <MobileRow
            label="Equity Offered"
            value={`${idea.equityOffered || 0}%`}
          />

          <MobileRow
            label="Location"
            value={[
              idea.city,
              idea.state,
            ]
              .filter(Boolean)
              .join(", ") || "India"}
          />

          <MobileRow
            label="Business Model"
            value={
              idea.businessModel ||
              "Not provided"
            }
          />

          <MobileRow
            label="Target Market"
            value={
              idea.targetMarket ||
              "Not provided"
            }
          />

          <MobileRow
            label="Funding Status"
            value={
              idea.fundingStatus ||
              "Not provided"
            }
          />

        </div>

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
          "
        >
          View Opportunity
        </Link>

      </div>

    </div>
  );
}

function MobileRow({
  label,
  value,
}) {
  return (
    <div className="
      flex
      justify-between
      gap-4
      border-b
      border-gray-100
      pb-3
    ">

      <span className="
        text-sm
        text-gray-500
        font-medium
      ">
        {label}
      </span>

      <span className="
        text-sm
        font-bold
        text-gray-900
        text-right
        max-w-[55%]
      ">
        {value}
      </span>

    </div>
  );
}