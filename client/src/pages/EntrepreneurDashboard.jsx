import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import {
  Plus,
  Lightbulb,
  CheckCircle2,
  Clock3,
  XCircle,
  TrendingUp,
  Wallet,
  Users,
  ArrowRight,
  FileCheck2,
  Sparkles,
  Receipt,
  Pencil,
  Trash2,
  FileText,
  AlertCircle,
  Send,
  X,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function EntrepreneurDashboard() {
  const { user } = useAuth();

  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myProposals, setMyProposals] = useState([]);
const [proposalsLoading, setProposalsLoading] = useState(true);
const [proposalsError, setProposalsError] = useState("");

 
useEffect(() => {
  loadMyIdeas();
  loadMyProposals();
}, []);

async function loadMyIdeas() {
  try {
    setLoading(true);

    const response = await api.get("/ideas/my");
    setIdeas(response.data.ideas || []);
  } catch (error) {
    console.error("Failed to load entrepreneur ideas:", error);
    setIdeas([]);
  } finally {
    setLoading(false);
  }
}

async function loadMyProposals() {
  try {
    setProposalsLoading(true);
    setProposalsError("");

    const response = await api.get("/proposals/sent");
    const data = response.data;

    setMyProposals(
      Array.isArray(data)
        ? data
        : data.proposals || []
    );
  } catch (error) {
    console.error("Failed to load my proposals:", error);

    setProposalsError(
      error.response?.data?.message ||
        "Could not load your funding proposals."
    );
  } finally {
    setProposalsLoading(false);
  }
}


  const verifiedIdeas = ideas.filter(
    (idea) =>
      idea.verificationStatus === "VERIFIED"
  );

  const pendingIdeas = ideas.filter(
    (idea) =>
      idea.verificationStatus === "PENDING"
  );

  const rejectedIdeas = ideas.filter(
    (idea) =>
      idea.verificationStatus === "REJECTED"
  );

  const totalFunding = ideas.reduce(
    (total, idea) =>
      total +
      Number(idea.fundingRequired || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#f8f5ef]">

      {/* ================================================= */}
      {/* HERO */}
      {/* ================================================= */}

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
            transition={{
              duration: 0.5,
            }}
          >

            <p className="text-orange-400 font-semibold mb-2">
              ENTREPRENEUR DASHBOARD
            </p>

            <h1 className="text-4xl md:text-5xl font-black">

              Turn your idea into

              <span className="text-orange-500">
                {" "}opportunity.
              </span>

            </h1>

            <p className="text-gray-400 mt-4 max-w-2xl">

              Welcome back, {user?.name}.

              Manage your startup ideas, submit
              verification documents, track your
              verification status and connect with
              potential investors.

            </p>

          </motion.div>

        </div>

      </section>


      {/* ================================================= */}
      {/* MAIN */}
      {/* ================================================= */}

      <main className="max-w-7xl mx-auto px-6 py-10">


        {/* ================================================= */}
        {/* QUICK ACTIONS */}
        {/* ================================================= */}

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">

          <div>

            <h2 className="text-2xl font-black text-gray-900">
              Your startup workspace
            </h2>

            <p className="text-gray-500 mt-1">
              Manage everything related to your
              business ideas.
            </p>

          </div>


          <div className="flex flex-wrap gap-3">

            {/* MY DEALS */}

            <Link
              to="/entrepreneur/deals"
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                bg-black
                hover:bg-gray-800
                text-white
                px-5
                py-3
                rounded-xl
                font-bold
                transition
              "
            >

              <Receipt size={18} />

              My Deals

            </Link>


            {/* ADD BUSINESS IDEA */}

            <Link
              to="/entrepreneur/create-idea"
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                bg-orange-500
                hover:bg-orange-600
                text-white
                px-5
                py-3
                rounded-xl
                font-bold
                transition
              "
            >

              <Plus size={20} />

              Add Business Idea

            </Link>

          </div>

        </div>

        
{/* ================================================= */}
{/* MY FUNDING PROPOSALS */}
{/* ================================================= */}

<section className="mb-10 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="text-2xl font-black text-gray-900">
        My Funding Proposals
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        Track investor decisions and responses to your proposals.
      </p>
    </div>

    <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-bold text-orange-700">
      {myProposals.filter(
        (proposal) =>
          (proposal.status || "PENDING").toUpperCase() === "PENDING"
      ).length} Pending
    </span>
  </div>

  {proposalsLoading ? (
    <div className="flex items-center gap-2 py-6 text-gray-500">
      <LoaderCircle size={20} className="animate-spin" />
      Loading your proposals...
    </div>
  ) : proposalsError ? (
    <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
      {proposalsError}
      <button
        type="button"
        onClick={loadMyProposals}
        className="ml-2 font-bold underline"
      >
        Try again
      </button>
    </div>
  ) : myProposals.length === 0 ? (
    <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center">
      <Send size={28} className="mx-auto text-gray-400" />
      <h3 className="mt-3 font-bold text-gray-900">
        No funding proposals yet
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        Send a funding proposal from one of your verified business ideas.
      </p>
    </div>
  ) : (
    <div className="space-y-4">
      {myProposals.map((proposal) => {
        const status = (
          proposal.status || "PENDING"
        ).toUpperCase();

        const idea =
          proposal.businessIdea &&
          typeof proposal.businessIdea === "object"
            ? proposal.businessIdea
            : {};

        const investor =
          proposal.investor &&
          typeof proposal.investor === "object"
            ? proposal.investor
            : {};

        const statusStyles = {
          PENDING: "bg-orange-100 text-orange-700",
          ACCEPTED: "bg-green-100 text-green-700",
          REJECTED: "bg-red-100 text-red-700",
          MORE_INFO_REQUIRED: "bg-blue-100 text-blue-700",
        };

        return (
          <div
            key={proposal._id}
            className="rounded-2xl border border-gray-200 p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-gray-900">
                  {idea.title || idea.companyName || "Funding proposal"}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Investor: {investor.name || "Investor"}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  statusStyles[status] ||
                  "bg-gray-100 text-gray-700"
                }`}
              >
                {status.replaceAll("_", " ")}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">
                  Requested Investment
                </p>
                <p className="mt-1 font-black text-gray-900">
                  ₹{Number(
                    proposal.requestedAmount || 0
                  ).toLocaleString("en-IN")}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Proposed Equity
                </p>
                <p className="mt-1 font-black text-gray-900">
                  {proposal.proposedEquity ?? 0}%
                </p>
              </div>
            </div>

            {proposal.message && (
              <div className="mt-4 rounded-xl bg-gray-50 p-3">
                <p className="text-xs font-bold text-gray-500">
                  Your message
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                  {proposal.message}
                </p>
              </div>
            )}

            {proposal.investorResponse && (
              <div
                className={`mt-4 rounded-xl border p-4 ${
                  status === "ACCEPTED"
                    ? "border-green-200 bg-green-50"
                    : status === "REJECTED"
                      ? "border-red-200 bg-red-50"
                      : "border-blue-200 bg-blue-50"
                }`}
              >
                <p className="font-bold text-gray-900">
                  Investor's response
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                  {proposal.investorResponse}
                </p>
              </div>
            )}

            {status === "ACCEPTED" && (
              <p className="mt-4 text-sm font-semibold text-green-700">
                Your proposal was accepted! Contact the investor to discuss
                due diligence and finalize the investment terms.
              </p>
            )}

            {status === "PENDING" && (
              <p className="mt-4 text-sm text-gray-500">
                Waiting for the investor to respond.
              </p>
            )}

            {status === "MORE_INFO_REQUIRED" && (
              <p className="mt-4 text-sm font-semibold text-blue-700">
                The investor needs more information. Review their response above.
              </p>
            )}
          </div>
        );
      })}
    </div>
  )}

  {!proposalsLoading && !proposalsError && myProposals.length > 0 && (
    <button
      type="button"
      onClick={loadMyProposals}
      className="mt-5 rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50"
    >
      Refresh proposal statuses
    </button>
  )}
</section>



        {/* ================================================= */}
        {/* STATISTICS */}
        {/* ================================================= */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">

          <StatCard
            icon={<Lightbulb />}
            title="Total Ideas"
            value={ideas.length}
          />


          <StatCard
            icon={<CheckCircle2 />}
            title="Verified"
            value={verifiedIdeas.length}
          />


          <StatCard
            icon={<Clock3 />}
            title="Pending"
            value={pendingIdeas.length}
          />


          <StatCard
            icon={<Wallet />}
            title="Funding Required"
            value={`₹${totalFunding.toLocaleString(
              "en-IN"
            )}`}
          />

        </div>


        {/* ================================================= */}
        {/* PENDING VERIFICATION NOTICE */}
        {/* ================================================= */}

        {pendingIdeas.length > 0 && (

          <motion.div
            initial={{
              opacity: 0,
              y: 10,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="
              bg-orange-50
              border
              border-orange-200
              rounded-2xl
              p-5
              mb-8
            "
          >

            <div className="flex gap-4">

              <div className="
                w-11
                h-11
                rounded-xl
                bg-orange-100
                flex
                items-center
                justify-center
                text-orange-600
                shrink-0
              ">

                <FileCheck2 />

              </div>


              <div className="flex-1">

                <h3 className="font-black text-gray-900">

                  Verification in progress

                </h3>


                <p className="text-gray-600 text-sm mt-1">

                  {pendingIdeas.length} of your ideas
                  {pendingIdeas.length === 1
                    ? " is"
                    : " are"}{" "}
                  waiting for verification.

                  Investors will only see verified
                  opportunities.

                </p>


                <div className="mt-4 flex flex-wrap gap-2">

                  {pendingIdeas.map((idea) => (

                    <Link
                      key={idea._id}
                      to={`/entrepreneur/verification/${idea._id}`}
                      className="
                        inline-flex
                        items-center
                        gap-2
                        rounded-lg
                        bg-white
                        border
                        border-orange-200
                        px-3
                        py-2
                        text-xs
                        font-bold
                        text-orange-700
                        hover:bg-orange-100
                        transition
                      "
                    >

                      <FileText size={14} />

                      Complete Verification:
                      {" "}
                      {idea.title}

                    </Link>

                  ))}

                </div>

              </div>

            </div>

          </motion.div>

        )}


        {/* ================================================= */}
        {/* IDEAS SECTION */}
        {/* ================================================= */}

        <section>

          <div className="
            flex
            flex-col
            sm:flex-row
            sm:items-center
            sm:justify-between
            gap-3
            mb-5
          ">

            <div>

              <h2 className="text-2xl font-black text-gray-900">

                My Business Ideas

              </h2>

              <p className="text-gray-500">

                Track and manage your submitted ideas.

              </p>

            </div>

          </div>


          {/* LOADING */}

          {loading ? (

            <div className="
              bg-white
              rounded-2xl
              p-12
              text-center
              border
              border-gray-100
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

              <p className="mt-4 text-gray-500">

                Loading your ideas...

              </p>

            </div>


          ) : ideas.length === 0 ? (

            <EmptyIdeas />


          ) : (

            <div className="
              grid
              md:grid-cols-2
              xl:grid-cols-3
              gap-6
            ">

              {ideas.map((idea) => (

                <EntrepreneurIdeaCard
                  key={idea._id}
                  idea={idea}
                  onDeleted={(deletedId) => {

                    setIdeas((current) =>
                      current.filter(
                        (item) =>
                          item._id !== deletedId
                      )
                    );

                  }}
                />

              ))}

            </div>

          )}

        </section>


        {/* ================================================= */}
        {/* REJECTED IDEAS */}
        {/* ================================================= */}

        {rejectedIdeas.length > 0 && (

          <section className="mt-10">

            <div className="
              bg-red-50
              border
              border-red-200
              rounded-2xl
              p-6
            ">

              <div className="flex gap-4">

                <div className="
                  w-11
                  h-11
                  rounded-xl
                  bg-red-100
                  flex
                  items-center
                  justify-center
                  shrink-0
                ">

                  <AlertCircle
                    className="text-red-600"
                  />

                </div>


                <div>

                  <h3 className="
                    font-black
                    text-gray-900
                  ">

                    Action required

                  </h3>


                  <p className="
                    text-sm
                    text-gray-600
                    mt-1
                  ">

                    Some of your submitted ideas were
                    rejected during verification. Review
                    the admin feedback, update your
                    business information or documents,
                    and resubmit them.

                  </p>


                  <div className="mt-4 space-y-3">

                    {rejectedIdeas.map(
                      (idea) => (

                        <div
                          key={idea._id}
                          className="
                            rounded-xl
                            bg-white
                            border
                            border-red-100
                            p-4
                          "
                        >

                          <div className="
                            flex
                            flex-col
                            sm:flex-row
                            sm:items-center
                            sm:justify-between
                            gap-3
                          ">

                            <div>

                              <p className="
                                font-black
                                text-gray-900
                              ">

                                {idea.title}

                              </p>


                              {idea.verificationComment && (

                                <p className="
                                  mt-1
                                  text-sm
                                  text-red-700
                                ">

                                  Admin feedback:{" "}
                                  {idea.verificationComment}

                                </p>

                              )}

                            </div>


                            <Link
                              to={`/entrepreneur/verification/${idea._id}`}
                              className="
                                inline-flex
                                items-center
                                justify-center
                                gap-2
                                rounded-lg
                                bg-red-600
                                px-4
                                py-2
                                text-sm
                                font-bold
                                text-white
                                hover:bg-red-700
                                transition
                              "
                            >

                              <FileText size={15} />

                              Review Documents

                            </Link>

                          </div>

                        </div>

                      )
                    )}

                  </div>

                </div>

              </div>

            </div>

          </section>

        )}

      </main>

    </div>
  );
}


/* ================================================= */
/* STAT CARD */
/* ================================================= */

function StatCard({
  icon,
  title,
  value,
}) {

  return (

    <motion.div
      whileHover={{
        y: -3,
      }}
      transition={{
        duration: 0.2,
      }}
      className="
        bg-white
        rounded-2xl
        p-6
        shadow-sm
        border
        border-gray-100
      "
    >

      <div className="
        flex
        items-center
        justify-between
      ">

        <div className="
          w-11
          h-11
          rounded-xl
          bg-orange-50
          text-orange-500
          flex
          items-center
          justify-center
        ">

          {icon}

        </div>


        <TrendingUp
          size={18}
          className="text-gray-300"
        />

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
        text-gray-900
        mt-1
      ">

        {value}

      </p>

    </motion.div>

  );
}


/* ================================================= */
/* IDEA CARD */
/* ================================================= */

function EntrepreneurIdeaCard({
  idea,
  onDeleted,
}) {

  const status =
    idea.verificationStatus;


  const statusConfig = {

    VERIFIED: {
      label: "Verified",
      icon: (
        <CheckCircle2 size={15} />
      ),
      className:
        "bg-green-50 text-green-700",
    },


    PENDING: {
      label: "Pending",
      icon: (
        <Clock3 size={15} />
      ),
      className:
        "bg-orange-50 text-orange-700",
    },


    REJECTED: {
      label: "Rejected",
      icon: (
        <XCircle size={15} />
      ),
      className:
        "bg-red-50 text-red-700",
    },

  };


  const current =
    statusConfig[status] ||
    statusConfig.PENDING;

    /*sending proppsal to investor states*/
const [showProposalForm, setShowProposalForm] = useState(false);
const [investors, setInvestors] = useState([]);
const [investorId, setInvestorId] = useState("");
const [requestedAmount, setRequestedAmount] = useState(
  String(idea.minimumInvestment || "")
);
const [proposedEquity, setProposedEquity] = useState("");
const [proposalMessage, setProposalMessage] = useState("");
const [loadingInvestors, setLoadingInvestors] = useState(false);
const [sendingProposal, setSendingProposal] = useState(false);
const [proposalError, setProposalError] = useState("");
const [proposalSuccess, setProposalSuccess] = useState("");

async function openProposalForm() {
  setShowProposalForm(true);
  setProposalError("");
  setProposalSuccess("");

  if (investors.length > 0) return;

  try {
    setLoadingInvestors(true);

    const response = await api.get("/proposals/investors");
    const investorList = response.data.investors || [];

    setInvestors(investorList);

    if (investorList.length === 0) {
      setProposalError("No active investors are available right now.");
    }
  } catch (error) {
    console.error("Failed to load investors:", error);
    setProposalError(
      error.response?.data?.message ||
        "Could not load investors. Please try again."
    );
  } finally {
    setLoadingInvestors(false);
  }
}

async function handleSendProposal(event) {
  event.preventDefault();

  setProposalError("");
  setProposalSuccess("");

  if (!investorId) {
    setProposalError("Please select an investor.");
    return;
  }

  const amount = Number(requestedAmount);
  const equity = Number(proposedEquity);

  if (!Number.isFinite(amount) || amount <= 0) {
    setProposalError("Enter a valid investment amount.");
    return;
  }

  if (
    !Number.isFinite(equity) ||
    equity <= 0 ||
    equity > Number(idea.equityOffered || 0)
  ) {
    setProposalError(
      `Enter equity greater than 0 and no more than ${idea.equityOffered || 0}%.`
    );
    return;
  }

  try {
    setSendingProposal(true);

    await api.post("/proposals", {
      businessIdeaId: idea._id,
      investorId,
      requestedAmount: amount,
      proposedEquity: equity,
      message: proposalMessage.trim(),
    });

    setProposalSuccess("Investment proposal sent successfully!");
    setInvestorId("");
    setRequestedAmount(String(idea.minimumInvestment || ""));
    setProposedEquity("");
    setProposalMessage("");
  } catch (error) {
    console.error("Failed to send proposal:", error);

    setProposalError(
      error.response?.data?.message ||
        "Could not send the proposal. Please try again."
    );
  } finally {
    setSendingProposal(false);
  }
}



  async function handleDelete() {

    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${idea.title}"?\n\nThis action cannot be undone.`
      );


    if (!confirmed) {
      return;
    }


    try {

      await api.delete(
        `/ideas/${idea._id}`
      );


      alert(
        "Business idea deleted successfully."
      );


      onDeleted(idea._id);

    } catch (error) {

      alert(
        error.response?.data?.message ||
        "Unable to delete business idea."
      );

    }

  }


  return (

    <motion.div
      whileHover={{
        y: -4,
      }}
      transition={{
        duration: 0.2,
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

      {/* TOP ACCENT */}

      <div className="h-2 bg-orange-500" />


      <div className="p-6">


        {/* HEADER */}

        <div className="
          flex
          items-start
          justify-between
          gap-3
        ">

          <div className="min-w-0">

            <h3 className="
              text-xl
              font-black
              text-gray-900
              break-words
            ">

              {idea.title}

            </h3>


            <p className="
              text-sm
              text-gray-500
              mt-1
            ">

              {idea.companyName}

            </p>

          </div>


          <span
            className={`
              shrink-0
              inline-flex
              items-center
              gap-1
              px-3
              py-1
              rounded-full
              text-xs
              font-bold
              ${current.className}
            `}
          >

            {current.icon}

            {current.label}

          </span>

        </div>


        {/* REJECTION MESSAGE */}

        {status === "REJECTED" &&
          idea.verificationComment && (

          <div className="
            mt-4
            rounded-xl
            bg-red-50
            border
            border-red-100
            p-3
          ">

            <p className="
              text-xs
              font-black
              text-red-700
            ">

              Admin feedback

            </p>

            <p className="
              text-sm
              text-red-700
              mt-1
            ">

              {idea.verificationComment}

            </p>

          </div>

        )}


        {/* DESCRIPTION */}

        <p className="
          text-gray-600
          text-sm
          mt-5
          line-clamp-3
        ">

          {idea.description}

        </p>


        {/* FUNDING / EQUITY */}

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

              Funding Required

            </p>


            <p className="
              font-black
              text-gray-900
            ">

              ₹
              {Number(
                idea.fundingRequired || 0
              ).toLocaleString(
                "en-IN"
              )}

            </p>

          </div>


          <div>

            <p className="
              text-xs
              text-gray-400
            ">

              Equity Offered

            </p>


            <p className="
              font-black
              text-gray-900
            ">

              {idea.equityOffered || 0}%

            </p>

          </div>

        </div>


        {/* LOCATION */}

        <div className="
          mt-5
          flex
          items-center
          gap-1
          text-sm
          text-gray-500
        ">

          <Users size={15} />

          {idea.city ||
            "Location not set"}

        </div>


        {/* ACTIONS */}

        <div className="
          mt-6
          pt-5
          border-t
          border-gray-100
        ">

         {/* REQUEST INVESTOR FUNDING BUTTON — PASTE STEP 3 HERE */}
{status === "VERIFIED" && (
  <button
    type="button"
    onClick={openProposalForm}
    className="
      w-full
      inline-flex
      items-center
      justify-center
      gap-2
      rounded-xl
      bg-orange-500
      px-4
      py-3
      mb-3
      text-sm
      font-bold
      text-white
      hover:bg-orange-600
      transition
    "
  >
    <Send size={17} />
    Request Investor Funding
  </button>
)}


{showProposalForm && (
  <form
    onSubmit={handleSendProposal}
    className="mb-5 rounded-xl border border-orange-200 bg-orange-50 p-4 space-y-4"
  >
    <div className="flex items-center justify-between gap-2">
      <h4 className="font-black text-gray-900">
        Send Investment Proposal
      </h4>

      <button
        type="button"
        onClick={() => setShowProposalForm(false)}
        className="rounded-lg p-1 text-gray-500 hover:bg-orange-100"
        aria-label="Close proposal form"
      >
        <X size={18} />
      </button>
    </div>

    <p className="text-sm text-gray-600">
      Startup: <strong>{idea.companyName || idea.title}</strong>
    </p>

    {loadingInvestors ? (
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <LoaderCircle size={18} className="animate-spin" />
        Loading investors...
      </div>
    ) : (
      <>
        <div>
          <label className="mb-1 block text-sm font-bold text-gray-700">
            Select Investor *
          </label>

          <select
            value={investorId}
            onChange={(event) => setInvestorId(event.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
          >
            <option value="">Choose an investor</option>

            {investors.map((investor) => (
              <option key={investor._id} value={investor._id}>
                {investor.name}
                {investor.location ? ` — ${investor.location}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-bold text-gray-700">
            Investment Amount (₹) *
          </label>

          <input
            type="number"
            min= "0"
            max= "10000000"
            step="1"
            value={requestedAmount}
            onChange={(event) => setRequestedAmount(event.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
            placeholder="Enter amount (₹0–₹10,00,000)"
          />

          <p className="mt-1 text-xs text-gray-500">
            Minimum: ₹{Number(idea.minimumInvestment || 0).toLocaleString("en-IN")}
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-bold text-gray-700">
            Proposed Equity (%) *
          </label>

          <input
            type="number"
            min="0.01"
            max={Number(idea.equityOffered || 0)}
            step="0.01"
            value={proposedEquity}
            onChange={(event) => setProposedEquity(event.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
            placeholder={`Maximum ${idea.equityOffered || 0}%`}
          />

          <p className="mt-1 text-xs text-gray-500">
            Equity offered for this idea: {idea.equityOffered || 0}%
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-bold text-gray-700">
            Message to Investor
          </label>

          <textarea
            value={proposalMessage}
            onChange={(event) => setProposalMessage(event.target.value)}
            maxLength={2000}
            rows={3}
            className="w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
            placeholder="Introduce your startup, explain the opportunity, and describe how the funding will be used."
          />
        </div>

        {investors.length > 0 && (
          <button
            type="submit"
            disabled={sendingProposal}
            className="w-full rounded-xl bg-black px-4 py-3 text-sm font-bold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sendingProposal ? "Sending Proposal..." : "Send Proposal"}
          </button>
        )}
      </>
    )}

    {proposalError && (
      <p role="alert" className="rounded-lg bg-red-100 p-3 text-sm text-red-700">
        {proposalError}
      </p>
    )}

    {proposalSuccess && (
      <p role="status" className="rounded-lg bg-green-100 p-3 text-sm text-green-700">
        {proposalSuccess}
      </p>
    )}
  </form>
)}


          {/* EDIT */}

          <Link
            to={`/entrepreneur/edit-idea/${idea._id}`}
            className="
              w-full
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-black
              px-4
              py-3
              text-sm
              font-bold
              text-white
              hover:bg-gray-800
              transition
            "
          >

            <Pencil size={16} />

            Edit Business Idea

          </Link>


          {/* DOCUMENTS + DELETE */}

          <div className="
            grid
            grid-cols-2
            gap-2
            mt-2
          ">

            <Link
              to={`/entrepreneur/verification/${idea._id}`}
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-orange-50
                px-3
                py-2.5
                text-sm
                font-bold
                text-orange-700
                hover:bg-orange-100
                transition
              "
            >

              <FileText size={16} />

              Documents

            </Link>


            <button
              onClick={handleDelete}
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-red-50
                px-3
                py-2.5
                text-sm
                font-bold
                text-red-700
                hover:bg-red-100
                transition
              "
            >

              <Trash2 size={16} />

              Delete

            </button>

          </div>


          {/* VIEW STATUS / VERIFICATION */}

          <Link
            to={`/entrepreneur/verification/${idea._id}`}
            className="
              mt-2
              inline-flex
              w-full
              items-center
              justify-center
              gap-2
              rounded-xl
              border
              border-gray-200
              bg-white
              px-4
              py-2.5
              text-sm
              font-bold
              text-gray-700
              hover:bg-gray-50
              transition
            "
          >

            <FileCheck2 size={16} />

            {status === "VERIFIED"
              ? "View Verification"
              : "Complete Verification"}

            <ArrowRight size={15} />

          </Link>

        </div>

      </div>

    </motion.div>

  );
}


/* ================================================= */
/* EMPTY STATE */
/* ================================================= */

function EmptyIdeas() {

  return (

    <div className="
      bg-white
      rounded-2xl
      border
      border-dashed
      border-gray-300
      p-12
      text-center
    ">

      <div className="
        w-16
        h-16
        bg-orange-50
        text-orange-500
        rounded-2xl
        flex
        items-center
        justify-center
        mx-auto
      ">

        <Lightbulb size={30} />

      </div>


      <h3 className="
        text-xl
        font-black
        mt-5
      ">

        No business ideas yet

      </h3>


      <p className="
        text-gray-500
        mt-2
        max-w-md
        mx-auto
      ">

        Have an idea that can become the next big
        business? Submit it and start your funding
        journey.

      </p>


      <Link
        to="/entrepreneur/create-idea"
        className="
          inline-flex
          items-center
          gap-2
          mt-6
          bg-orange-500
          hover:bg-orange-600
          text-white
          px-5
          py-3
          rounded-xl
          font-bold
          transition
        "
      >

        <Sparkles size={18} />

        Submit Your Idea

      </Link>

    </div>

  );
}