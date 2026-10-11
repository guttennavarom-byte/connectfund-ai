import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Building2,
  MapPin,
  IndianRupee,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Brain,
  AlertTriangle,
  ClipboardCheck,
  HelpCircle,
  RefreshCw,
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";


export default function IdeaDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [idea, setIdea] = useState(null);
  const [loading, setLoading] = useState(true);

  // ======================================
  // INVESTMENT MODAL
  // ======================================

  const [showInvestModal, setShowInvestModal] =
    useState(false);

  const [amount, setAmount] = useState("");

  const [investmentLoading, setInvestmentLoading] =
    useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] =
    useState("");


  // ======================================
  // AI INVESTMENT ANALYSIS
  // ======================================

  const [aiAnalysis, setAiAnalysis] =
    useState(null);

  const [aiLoading, setAiLoading] =
    useState(false);

  const [aiError, setAiError] =
    useState("");

  const [aiHasRun, setAiHasRun] =
    useState(false);


  // ======================================
  // FETCH IDEA
  // ======================================

  useEffect(() => {
    fetchIdea();
  }, [id]);


  async function fetchIdea() {
    try {
      setLoading(true);

      const response =
        await api.get(`/ideas/${id}`);

      setIdea(response.data.idea);
    } catch (error) {
      console.error(
        "Failed to fetch idea:",
        error
      );

      setMessage(
        error.response?.data?.message ||
          "Unable to load this business idea."
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }


  // ======================================
  // AI INVESTMENT ANALYSIS
  // ======================================

  async function generateAIAnalysis() {
    if (!idea) return;

    if (idea.verificationStatus !== "VERIFIED") {
      setAiError(
        "AI analysis is available only for verified business opportunities."
      );

      return;
    }

    try {
      setAiLoading(true);
      setAiError("");

      const response =
        await api.post(
          `/investment-analysis/${idea._id}`
        );

      setAiAnalysis(
        response.data.analysis || null
      );

      setAiHasRun(true);

    } catch (error) {
      console.error(
        "AI investment analysis error:",
        error
      );

      setAiError(
        error.response?.data?.message ||
          "Unable to generate AI investment analysis. Please try again."
      );
    } finally {
      setAiLoading(false);
    }
  }


  // ======================================
  // INVESTMENT MODAL
  // ======================================

  function openInvestModal() {
    setMessage("");
    setMessageType("");
    setAmount("");
    setShowInvestModal(true);
  }


  function closeInvestModal() {
    if (investmentLoading) return;

    setShowInvestModal(false);
    setAmount("");
    setMessage("");
    setMessageType("");
  }


  // ======================================
  // CURRENCY
  // ======================================

  function formatCurrency(value) {
    return Number(value || 0).toLocaleString(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }
    );
  }


  // ======================================
  // FUNDING CALCULATIONS
  // ======================================

  const amountRaised =
    idea?.amountRaised || 0;


  const remainingAmount = Math.max(
    0,
    (idea?.fundingRequired || 0) -
      amountRaised
  );


  const enteredAmount =
    Number(amount || 0);


  let estimatedEquity = 0;


  if (
    idea &&
    idea.fundingRequired > 0 &&
    enteredAmount > 0
  ) {
    estimatedEquity =
      (enteredAmount /
        idea.fundingRequired) *
      idea.equityOffered;
  }


  // ======================================
  // START INVESTMENT
  // ======================================

  async function startInvestment() {
    setMessage("");
    setMessageType("");

    if (!idea) return;

    if (
      idea.verificationStatus !==
      "VERIFIED"
    ) {
      setMessage(
        "This startup has not been verified for investment yet."
      );

      setMessageType("error");

      return;
    }


    if (
      idea.fundingStatus !==
      "OPEN"
    ) {
      setMessage(
        "This funding opportunity is no longer open."
      );

      setMessageType("error");

      return;
    }


    if (
      !enteredAmount ||
      enteredAmount <= 0
    ) {
      setMessage(
        "Please enter a valid investment amount."
      );

      setMessageType("error");

      return;
    }


    if (
      enteredAmount <
      idea.minimumInvestment
    ) {
      setMessage(
        `Minimum investment is ${formatCurrency(
          idea.minimumInvestment
        )}.`
      );

      setMessageType("error");

      return;
    }


    if (
      enteredAmount >
      remainingAmount
    ) {
      setMessage(
        `Only ${formatCurrency(
          remainingAmount
        )} is available for this funding round.`
      );

      setMessageType("error");

      return;
    }


    try {
      setInvestmentLoading(true);


      /*
      |--------------------------------------------------------------------------
      | STEP 1
      | CREATE RAZORPAY ORDER
      |--------------------------------------------------------------------------
      */

      const response =
        await api.post(
          "/payments/create-order",
          {
            ideaId: idea._id,
            amount: enteredAmount,
          }
        );


      const {
        investment,
        razorpay,
      } = response.data;


      /*
      |--------------------------------------------------------------------------
      | STEP 2
      | CHECK RAZORPAY
      |--------------------------------------------------------------------------
      */

      if (!window.Razorpay) {
        throw new Error(
          "Razorpay Checkout is not loaded. Please refresh the page."
        );
      }


      /*
      |--------------------------------------------------------------------------
      | STEP 3
      | RAZORPAY OPTIONS
      |--------------------------------------------------------------------------
      */

      const options = {
        key: razorpay.keyId,

        amount: razorpay.amount,

        currency:
          razorpay.currency,

        name: "CONNECTFUND",

        description:
          `Investment in ${
            idea.companyName ||
            idea.title
          }`,

        order_id:
          razorpay.orderId,

        prefill: {
          name:
            user?.name || "",

          email:
            user?.email || "",

          contact:
            user?.phone || "",
        },

        notes: {
          investmentId:
            investment.id,

          ideaId:
            idea._id,
        },

        theme: {
          color: "#f97316",
        },


        handler:
          async function (
            paymentResponse
          ) {
            await verifyPayment(
              paymentResponse,
              investment.id
            );
          },


        modal: {
          ondismiss:
            function () {
              setInvestmentLoading(
                false
              );

              setMessage(
                "Payment window was closed. Your investment has not been confirmed."
              );

              setMessageType(
                "error"
              );
            },
        },
      };


      const razorpayCheckout =
        new window.Razorpay(
          options
        );


      razorpayCheckout.on(
        "payment.failed",
        function (response) {
          console.error(
            "Razorpay payment failed:",
            response
          );

          setInvestmentLoading(
            false
          );

          setMessage(
            "Payment failed. No investment has been confirmed."
          );

          setMessageType(
            "error"
          );
        }
      );


      razorpayCheckout.open();

    } catch (error) {
      console.error(
        "Investment payment error:",
        error
      );

      setInvestmentLoading(
        false
      );

      setMessage(
        error.response?.data
          ?.message ||
          error.message ||
          "Unable to start payment."
      );

      setMessageType(
        "error"
      );
    }
  }


  // ======================================
  // VERIFY PAYMENT
  // ======================================

  async function verifyPayment(
    paymentResponse,
    investmentId
  ) {
    try {
      const response =
        await api.post(
          "/payments/verify",
          {
            investmentId,

            razorpay_order_id:
              paymentResponse.razorpay_order_id,

            razorpay_payment_id:
              paymentResponse.razorpay_payment_id,

            razorpay_signature:
              paymentResponse.razorpay_signature,
          }
        );


      setInvestmentLoading(
        false
      );


      setMessage(
        response.data?.message ||
          "Investment payment verified successfully!"
      );


      setMessageType(
        "success"
      );


      /*
      |--------------------------------------------------------------------------
      | REFRESH STARTUP DETAILS
      |--------------------------------------------------------------------------
      */

      await fetchIdea();


      setTimeout(() => {
        setShowInvestModal(
          false
        );

        setAmount("");

        setMessage("");

        setMessageType("");
      }, 2500);

    } catch (error) {
      console.error(
        "Payment verification error:",
        error
      );

      setInvestmentLoading(
        false
      );


      setMessage(
        error.response?.data
          ?.message ||
          "Payment was received but verification failed. Please contact CONNECTFUND support."
      );


      setMessageType(
        "error"
      );
    }
  }


  // ======================================
  // LOADING
  // ======================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center">

        <div className="text-center">

          <div className="w-12 h-12 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-4" />

          <p className="text-gray-500">
            Loading startup...
          </p>

        </div>

      </div>
    );
  }


  // ======================================
  // NOT FOUND
  // ======================================

  if (!idea) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center px-6">

        <div className="bg-white rounded-3xl p-8 shadow-sm text-center max-w-md">

          <AlertCircle
            className="mx-auto text-red-500 mb-4"
            size={40}
          />

          <h2 className="text-xl font-black text-gray-900">
            Startup not found
          </h2>

          <p className="text-gray-500 mt-2">
            {message ||
              "This business idea could not be found."}
          </p>

          <button
            onClick={() =>
              navigate("/investor")
            }
            className="mt-6 px-5 py-3 rounded-xl bg-black text-white font-bold"
          >
            Back to Opportunities
          </button>

        </div>

      </div>
    );
  }


  // ======================================
  // IDEA STATUS
  // ======================================

  const isVerified =
    idea.verificationStatus ===
    "VERIFIED";


  const isOpen =
    idea.fundingStatus ===
    "OPEN";


  const canInvest =
    user?.role === "investor" &&
    isVerified &&
    isOpen &&
    remainingAmount > 0;


  const progress =
    idea.fundingRequired > 0
      ? Math.min(
          100,
          (amountRaised /
            idea.fundingRequired) *
            100
        )
      : 0;


  return (
    <>
      <div className="min-h-screen bg-[#faf9f6] py-10 px-4 sm:px-6">

        <div className="max-w-6xl mx-auto">

          {/* ======================================
              BACK
          ====================================== */}

          <button
            onClick={() =>
              navigate(-1)
            }
            className="flex items-center gap-2 text-gray-600 hover:text-black font-semibold mb-6"
          >
            <ArrowLeft size={18} />

            Back
          </button>


          {/* ======================================
              MAIN CARD
          ====================================== */}

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">

            {/* ======================================
                HEADER
            ====================================== */}

            <div className="bg-black text-white p-8 sm:p-10">

              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">

                <div>

                  <div className="flex flex-wrap gap-2 mb-4">

                    <span className="px-3 py-1 rounded-full bg-orange-500 text-black text-xs font-black">
                      {idea.category}
                    </span>


                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black ${
                        isVerified
                          ? "bg-green-500 text-black"
                          : "bg-yellow-400 text-black"
                      }`}
                    >
                      {isVerified
                        ? "✓ Verified"
                        : "Verification Pending"}
                    </span>

                  </div>


                  <h1 className="text-3xl sm:text-4xl font-black">
                    {idea.title}
                  </h1>


                  {idea.companyName && (
                    <p className="text-gray-400 mt-2 text-lg">
                      {idea.companyName}
                    </p>
                  )}


                  <div className="flex flex-wrap gap-4 mt-5 text-sm text-gray-300">

                    {idea.city && (
                      <span className="flex items-center gap-1.5">

                        <MapPin size={16} />

                        {idea.city}

                        {idea.state
                          ? `, ${idea.state}`
                          : ""}

                      </span>
                    )}


                    {idea.businessStage && (
                      <span className="flex items-center gap-1.5">

                        <TrendingUp size={16} />

                        {idea.businessStage}

                      </span>
                    )}

                  </div>

                </div>


                {/* ======================================
                    INVESTMENT CTA
                ====================================== */}

                <div className="md:text-right">

                  <p className="text-gray-400 text-sm">
                    Funding Required
                  </p>


                  <p className="text-3xl font-black mt-1">
                    {formatCurrency(
                      idea.fundingRequired
                    )}
                  </p>


                  {canInvest && (
                    <button
                      onClick={
                        openInvestModal
                      }
                      className="mt-5 w-full md:w-auto px-7 py-3.5 rounded-xl bg-orange-500 text-black font-black hover:bg-orange-400 transition shadow-lg"
                    >
                      <span className="flex items-center justify-center gap-2">

                        <CreditCard
                          size={19}
                        />

                        Invest Now

                      </span>
                    </button>
                  )}


                  {!isVerified && (
                    <p className="mt-4 text-yellow-400 text-sm font-semibold">
                      Investment available after verification
                    </p>
                  )}


                  {isVerified &&
                    !isOpen && (
                      <p className="mt-4 text-gray-400 text-sm font-semibold">
                        This funding round is closed
                      </p>
                    )}

                </div>

              </div>

            </div>


            {/* ======================================
                FUNDING PROGRESS
            ====================================== */}

            <div className="p-6 sm:p-8 border-b border-gray-100">

              <div className="flex justify-between items-end mb-3">

                <div>

                  <p className="text-sm text-gray-500">
                    Funding Progress
                  </p>


                  <p className="text-2xl font-black text-gray-900 mt-1">
                    {formatCurrency(
                      amountRaised
                    )}
                  </p>

                </div>


                <p className="text-sm font-bold text-gray-500">
                  {Math.round(progress)}%
                </p>

              </div>


              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">

                <div
                  className="h-full bg-orange-500 rounded-full transition-all"
                  style={{
                    width: `${progress}%`,
                  }}
                />

              </div>


              <div className="flex justify-between mt-2 text-xs text-gray-400">

                <span>
                  {formatCurrency(
                    amountRaised
                  )}{" "}
                  raised
                </span>


                <span>
                  {formatCurrency(
                    idea.fundingRequired
                  )}{" "}
                  goal
                </span>

              </div>

            </div>


            {/* ======================================
                STATS
            ====================================== */}

            <div className="grid grid-cols-2 md:grid-cols-4 border-b border-gray-100">

              <div className="p-6 border-r border-gray-100">

                <p className="text-xs text-gray-400 uppercase font-bold">
                  Minimum
                </p>

                <p className="text-lg font-black mt-1">
                  {formatCurrency(
                    idea.minimumInvestment
                  )}
                </p>

              </div>


              <div className="p-6 md:border-r border-gray-100">

                <p className="text-xs text-gray-400 uppercase font-bold">
                  Equity Offered
                </p>

                <p className="text-lg font-black mt-1">
                  {idea.equityOffered}%
                </p>

              </div>


              <div className="p-6 border-r border-gray-100">

                <p className="text-xs text-gray-400 uppercase font-bold">
                  Stage
                </p>

                <p className="text-lg font-black mt-1">
                  {idea.businessStage}
                </p>

              </div>


              <div className="p-6">

                <p className="text-xs text-gray-400 uppercase font-bold">
                  Remaining
                </p>

                <p className="text-lg font-black mt-1">
                  {formatCurrency(
                    remainingAmount
                  )}
                </p>

              </div>

            </div>


            {/* ======================================
                DESCRIPTION
            ====================================== */}

            <div className="p-6 sm:p-10">

              <div className="max-w-4xl">

                <h2 className="text-2xl font-black text-gray-900">
                  About the Business
                </h2>


                <p className="text-gray-600 leading-8 mt-4 whitespace-pre-line">
                  {idea.description}
                </p>

              </div>


              {/* ======================================
                  BUSINESS DETAILS
              ====================================== */}

              <div className="grid md:grid-cols-2 gap-6 mt-10">

                {idea.businessModel && (
                  <div className="p-6 bg-[#faf9f6] rounded-2xl">

                    <div className="flex items-center gap-2">

                      <Building2
                        size={19}
                        className="text-orange-500"
                      />

                      <h3 className="font-black">
                        Business Model
                      </h3>

                    </div>


                    <p className="text-gray-600 mt-3">
                      {idea.businessModel}
                    </p>

                  </div>
                )}


                {idea.targetMarket && (
                  <div className="p-6 bg-[#faf9f6] rounded-2xl">

                    <div className="flex items-center gap-2">

                      <Users
                        size={19}
                        className="text-orange-500"
                      />

                      <h3 className="font-black">
                        Target Market
                      </h3>

                    </div>


                    <p className="text-gray-600 mt-3">
                      {idea.targetMarket}
                    </p>

                  </div>
                )}

              </div>


              {/* ======================================
                  AI INVESTMENT ANALYSIS
              ====================================== */}

              {user?.role ===
                "investor" &&
                isVerified && (

                <section className="mt-12">

                  {/* AI HEADER */}

                  <div
                    className="
                      rounded-3xl
                      overflow-hidden
                      border
                      border-orange-200
                      shadow-sm
                    "
                  >

                    <div
                      className="
                        bg-gradient-to-r
                        from-black
                        to-gray-900
                        text-white
                        p-6
                        sm:p-8
                      "
                    >

                      <div
                        className="
                          flex
                          flex-col
                          md:flex-row
                          md:items-center
                          md:justify-between
                          gap-5
                        "
                      >

                        <div>

                          <div
                            className="
                              flex
                              items-center
                              gap-2
                              text-orange-400
                              text-sm
                              font-black
                              uppercase
                              tracking-wider
                            "
                          >

                            <Brain
                              size={19}
                            />

                            CONNECTFUND AI

                          </div>


                          <h2
                            className="
                              text-2xl
                              sm:text-3xl
                              font-black
                              mt-2
                            "
                          >
                            AI Investment Analysis
                          </h2>


                          <p
                            className="
                              text-gray-400
                              mt-2
                              max-w-2xl
                              text-sm
                              leading-6
                            "
                          >
                            Get a preliminary,
                            data-based analysis
                            of this opportunity,
                            including business
                            fit, funding
                            compatibility,
                            potential strengths,
                            risks and questions
                            for due diligence.
                          </p>

                        </div>


                        {/* ANALYZE BUTTON */}

                        <button
                          type="button"
                          onClick={
                            generateAIAnalysis
                          }
                          disabled={
                            aiLoading
                          }
                          className="
                            shrink-0
                            px-6
                            py-3.5
                            rounded-xl
                            bg-orange-500
                            text-black
                            font-black
                            hover:bg-orange-400
                            transition
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                            flex
                            items-center
                            justify-center
                            gap-2
                          "
                        >

                          {aiLoading ? (
                            <>
                              <RefreshCw
                                size={18}
                                className="animate-spin"
                              />

                              Analyzing...

                            </>
                          ) : aiHasRun ? (
                            <>
                              <RefreshCw
                                size={18}
                              />

                              Analyze Again

                            </>
                          ) : (
                            <>
                              <Sparkles
                                size={18}
                              />

                              Analyze Opportunity

                            </>
                          )}

                        </button>

                      </div>

                    </div>


                    {/* AI ERROR */}

                    {aiError && (
                      <div
                        className="
                          p-5
                          bg-red-50
                          border-t
                          border-red-100
                          text-red-700
                          text-sm
                          font-semibold
                          flex
                          gap-3
                        "
                      >

                        <AlertCircle
                          size={19}
                          className="shrink-0"
                        />

                        <span>
                          {aiError}
                        </span>

                      </div>
                    )}


                    {/* AI LOADING */}

                    {aiLoading && (
                      <div className="p-8 bg-white">

                        <div className="flex items-center gap-4">

                          <div
                            className="
                              w-11
                              h-11
                              rounded-xl
                              bg-orange-50
                              flex
                              items-center
                              justify-center
                            "
                          >

                            <Brain
                              className="
                                text-orange-500
                              "
                              size={23}
                            />

                          </div>


                          <div className="flex-1">

                            <p
                              className="
                                font-black
                                text-gray-900
                              "
                            >
                              Gemini is analyzing this opportunity...
                            </p>

                            <p
                              className="
                                text-sm
                                text-gray-500
                                mt-1
                              "
                            >
                              This may take a few
                              seconds.
                            </p>

                          </div>

                        </div>


                        <div className="grid md:grid-cols-5 gap-3 mt-7">

                          {[1, 2, 3, 4, 5].map(
                            (item) => (
                              <div
                                key={item}
                                className="
                                  h-20
                                  rounded-xl
                                  bg-gray-100
                                  animate-pulse
                                "
                              />
                            )
                          )}

                        </div>

                      </div>
                    )}


                    {/* ======================================
                        AI RESULTS
                    ====================================== */}

                    {aiAnalysis &&
                      !aiLoading && (

                      <div className="p-6 sm:p-8 bg-white">

                        {/* SCORE DISCLAIMER */}

                        <div
                          className="
                            p-4
                            rounded-2xl
                            bg-orange-50
                            border
                            border-orange-100
                            flex
                            gap-3
                            mb-7
                          "
                        >

                          <AlertCircle
                            size={19}
                            className="
                              text-orange-500
                              shrink-0
                              mt-0.5
                            "
                          />

                          <p
                            className="
                              text-sm
                              text-gray-600
                              leading-6
                            "
                          >
                            AI scores are analytical
                            indicators based on the
                            information available to
                            CONNECTFUND. They are not
                            predictions of returns,
                            financial advice, or a
                            guarantee of investment
                            success.
                          </p>

                        </div>


                        {/* SCORE CARDS */}

                        <div
                          className="
                            grid
                            sm:grid-cols-2
                            lg:grid-cols-5
                            gap-4
                          "
                        >

                          <AIScoreCard
                            title="Overall"
                            score={
                              aiAnalysis.overallScore
                            }
                            icon={
                              <Sparkles
                                size={19}
                              />
                            }
                          />


                          <AIScoreCard
                            title="Business Fit"
                            score={
                              aiAnalysis.businessFitScore
                            }
                            icon={
                              <Building2
                                size={19}
                              />
                            }
                          />


                          <AIScoreCard
                            title="Market Potential"
                            score={
                              aiAnalysis.marketPotentialScore
                            }
                            icon={
                              <TrendingUp
                                size={19}
                              />
                            }
                          />


                          <AIScoreCard
                            title="Investment Fit"
                            score={
                              aiAnalysis.investmentCompatibilityScore
                            }
                            icon={
                              <IndianRupee
                                size={19}
                              />
                            }
                          />


                          <AIScoreCard
                            title="Risk Indicator"
                            score={
                              aiAnalysis.riskScore
                            }
                            risk
                            icon={
                              <AlertTriangle
                                size={19}
                              />
                            }
                          />

                        </div>


                        {/* SUMMARY */}

                        <AIAnalysisBlock
                          icon={
                            <Sparkles
                              size={19}
                            />
                          }
                          title="AI Summary"
                        >

                          <p>
                            {aiAnalysis.summary ||
                              "No summary was provided."}
                          </p>

                        </AIAnalysisBlock>


                        {/* BUSINESS STAGE */}

                        <AIAnalysisBlock
                          icon={
                            <TrendingUp
                              size={19}
                            />
                          }
                          title="Business Stage Analysis"
                        >

                          <p>
                            {aiAnalysis.businessStageAnalysis ||
                              "No business-stage analysis was provided."}
                          </p>

                        </AIAnalysisBlock>


                        {/* FUNDING */}

                        <AIAnalysisBlock
                          icon={
                            <IndianRupee
                              size={19}
                            />
                          }
                          title="Funding Analysis"
                        >

                          <p>
                            {aiAnalysis.fundingAnalysis ||
                              "No funding analysis was provided."}
                          </p>

                        </AIAnalysisBlock>


                        {/* MARKET */}

                        <AIAnalysisBlock
                          icon={
                            <Users
                              size={19}
                            />
                          }
                          title="Market Analysis"
                        >

                          <p>
                            {aiAnalysis.marketAnalysis ||
                              "No market analysis was provided."}
                          </p>

                        </AIAnalysisBlock>


                        {/* STRENGTHS */}

                        <AIListBlock
                          icon={
                            <CheckCircle2
                              size={19}
                            />
                          }
                          title="Potential Strengths"
                          items={
                            aiAnalysis.strengths
                          }
                          type="strength"
                        />


                        {/* RISKS */}

                        <AIListBlock
                          icon={
                            <AlertTriangle
                              size={19}
                            />
                          }
                          title="Potential Risks & Uncertainties"
                          items={
                            aiAnalysis.risks
                          }
                          type="risk"
                        />


                        {/* QUESTIONS */}

                        <AIListBlock
                          icon={
                            <HelpCircle
                              size={19}
                            />
                          }
                          title="Questions for the Entrepreneur"
                          items={
                            aiAnalysis.questionsForEntrepreneur
                          }
                          type="question"
                        />


                        {/* DUE DILIGENCE */}

                        <AIListBlock
                          icon={
                            <ClipboardCheck
                              size={19}
                            />
                          }
                          title="Due Diligence Suggestions"
                          items={
                            aiAnalysis.dueDiligenceSuggestions
                          }
                          type="due"
                        />


                        {/* DISCLAIMER */}

                        {aiAnalysis.disclaimer && (
                          <div
                            className="
                              mt-7
                              p-5
                              rounded-2xl
                              bg-gray-50
                              border
                              border-gray-200
                              text-sm
                              text-gray-500
                              leading-6
                            "
                          >

                            <p className="font-black text-gray-700 mb-1">
                              AI Analysis Disclaimer
                            </p>

                            <p>
                              {
                                aiAnalysis.disclaimer
                              }
                            </p>

                          </div>
                        )}

                      </div>
                    )}


                    {/* BEFORE ANALYSIS */}

                    {!aiAnalysis &&
                      !aiLoading &&
                      !aiError && (

                      <div
                        className="
                          p-8
                          text-center
                          bg-white
                        "
                      >

                        <div
                          className="
                            w-14
                            h-14
                            rounded-2xl
                            bg-orange-50
                            text-orange-500
                            flex
                            items-center
                            justify-center
                            mx-auto
                          "
                        >

                          <Brain
                            size={27}
                          />

                        </div>


                        <h3
                          className="
                            text-lg
                            font-black
                            text-gray-900
                            mt-4
                          "
                        >
                          Get an AI-powered
                          opportunity analysis
                        </h3>


                        <p
                          className="
                            max-w-xl
                            mx-auto
                            text-sm
                            text-gray-500
                            mt-2
                            leading-6
                          "
                        >
                          CONNECTFUND AI will examine
                          the available business,
                          funding, equity, stage and
                          market information and
                          highlight areas you may want
                          to investigate further.
                        </p>

                      </div>
                    )}

                  </div>

                </section>
              )}


              {/* ======================================
                  VERIFICATION NOTICE
              ====================================== */}

              <div className="mt-8 p-5 rounded-2xl bg-orange-50 border border-orange-100 flex gap-3">

                <ShieldCheck
                  className="text-orange-500 flex-shrink-0"
                  size={22}
                />


                <div>

                  <p className="font-black text-gray-900">
                    CONNECTFUND Verification
                  </p>


                  <p className="text-sm text-gray-600 mt-1">

                    {isVerified
                      ? "This opportunity has been verified by CONNECTFUND and is currently eligible for investment."
                      : "This opportunity is currently under verification. Investment cannot be made until verification is completed."}

                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>


      {/* ======================================
          INVESTMENT MODAL
      ====================================== */}

      <AnimatePresence>

        {showInvestModal && (

          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="fixed inset-0 z-[10000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onMouseDown={(
              event
            ) => {

              if (
                event.target ===
                  event.currentTarget &&
                !investmentLoading
              ) {
                closeInvestModal();
              }

            }}
          >

            <motion.div
              initial={{
                opacity: 0,
                y: 30,
                scale: 0.96,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 30,
                scale: 0.96,
              }}
              className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >

              {/* MODAL HEADER */}

              <div className="bg-black text-white p-6 flex items-center justify-between">

                <div>

                  <p className="text-xs text-orange-400 font-bold uppercase">
                    Investment
                  </p>


                  <h2 className="text-xl font-black mt-1">
                    Invest in{" "}
                    {idea.companyName ||
                      idea.title}
                  </h2>

                </div>


                <button
                  onClick={
                    closeInvestModal
                  }
                  disabled={
                    investmentLoading
                  }
                  className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center disabled:opacity-40"
                >

                  <X size={19} />

                </button>

              </div>


              <div className="p-6">

                {/* FUNDING SUMMARY */}

                <div className="grid grid-cols-2 gap-3 mb-5">

                  <div className="bg-gray-50 rounded-xl p-4">

                    <p className="text-xs text-gray-400">
                      Minimum
                    </p>


                    <p className="font-black mt-1">
                      {formatCurrency(
                        idea.minimumInvestment
                      )}
                    </p>

                  </div>


                  <div className="bg-gray-50 rounded-xl p-4">

                    <p className="text-xs text-gray-400">
                      Remaining
                    </p>


                    <p className="font-black mt-1">
                      {formatCurrency(
                        remainingAmount
                      )}
                    </p>

                  </div>

                </div>


                {/* AMOUNT */}

                <label className="block text-sm font-black text-gray-700 mb-2">
                  Investment Amount
                </label>


                <div className="relative">

                  <IndianRupee
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />


                  <input
                    type="number"
                    min={
                      idea.minimumInvestment
                    }
                    max={
                      remainingAmount
                    }
                    value={amount}
                    onChange={(
                      event
                    ) =>
                      setAmount(
                        event.target.value
                      )
                    }
                    disabled={
                      investmentLoading
                    }
                    placeholder="Enter amount"
                    className="w-full border border-gray-200 rounded-xl py-4 pl-11 pr-4 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 text-lg font-bold"
                  />

                </div>


                {/* EQUITY */}

                <div className="mt-4 p-4 rounded-xl bg-orange-50 border border-orange-100">

                  <div className="flex justify-between">

                    <span className="text-sm text-gray-600">
                      Estimated Equity
                    </span>


                    <span className="font-black text-orange-600">

                      {estimatedEquity >
                      0
                        ? `${estimatedEquity.toFixed(
                            2
                          )}%`
                        : "—"}

                    </span>

                  </div>


                  <p className="text-xs text-gray-500 mt-2">
                    Based on the funding and equity offered by this startup.
                  </p>

                </div>


                {/* MESSAGE */}

                {message && (

                  <div
                    className={`mt-4 p-4 rounded-xl text-sm font-semibold flex gap-2 ${
                      messageType ===
                      "success"
                        ? "bg-green-50 text-green-700 border border-green-100"
                        : "bg-red-50 text-red-700 border border-red-100"
                    }`}
                  >

                    {messageType ===
                    "success" ? (

                      <CheckCircle2
                        size={18}
                        className="flex-shrink-0"
                      />

                    ) : (

                      <AlertCircle
                        size={18}
                        className="flex-shrink-0"
                      />

                    )}


                    <span>
                      {message}
                    </span>

                  </div>
                )}


                {/* PAY BUTTON */}

                <button
                  onClick={
                    startInvestment
                  }
                  disabled={
                    investmentLoading ||
                    !amount ||
                    Number(amount) <= 0
                  }
                  className="w-full mt-5 py-4 rounded-xl bg-orange-500 text-black font-black hover:bg-orange-400 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >

                  {investmentLoading
                    ? "Processing..."
                    : "Continue to Payment"}

                </button>


                <p className="text-[11px] text-gray-400 text-center mt-3">
                  You will be redirected to Razorpay's secure checkout.
                </p>

              </div>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>

    </>
  );
}


/* ============================================================
   AI SCORE CARD
============================================================ */

function AIScoreCard({
  title,
  score,
  icon,
  risk = false,
}) {
  const safeScore =
    Math.min(
      100,
      Math.max(
        0,
        Number(score || 0)
      )
    );


  function getScoreLabel() {
    if (risk) {
      if (safeScore >= 70)
        return "Higher indicators";

      if (safeScore >= 40)
        return "Moderate indicators";

      return "Lower indicators";
    }


    if (safeScore >= 80)
      return "Strong";

    if (safeScore >= 60)
      return "Moderate";

    return "Limited";
  }


  return (
    <div
      className={`
        rounded-2xl
        border
        p-5
        ${
          risk
            ? "border-red-100 bg-red-50/50"
            : "border-gray-100 bg-gray-50"
        }
      `}
    >

      <div
        className={`
          w-10
          h-10
          rounded-xl
          flex
          items-center
          justify-center
          ${
            risk
              ? "bg-red-100 text-red-600"
              : "bg-orange-100 text-orange-600"
          }
        `}
      >
        {icon}
      </div>


      <p className="text-xs text-gray-500 font-bold mt-4">
        {title}
      </p>


      <div className="flex items-end gap-1 mt-1">

        <p className="text-2xl font-black text-gray-900">
          {safeScore}
        </p>

        <span className="text-xs text-gray-400 mb-1">
          /100
        </span>

      </div>


      <div className="h-2 bg-white rounded-full overflow-hidden mt-3">

        <div
          className={`h-full rounded-full ${
            risk
              ? "bg-red-500"
              : "bg-orange-500"
          }`}
          style={{
            width: `${safeScore}%`,
          }}
        />

      </div>


      <p
        className={`
          text-[11px]
          font-bold
          mt-2
          ${
            risk
              ? "text-red-600"
              : "text-orange-600"
          }
        `}
      >
        {getScoreLabel()}
      </p>

    </div>
  );
}


/* ============================================================
   AI TEXT ANALYSIS BLOCK
============================================================ */

function AIAnalysisBlock({
  icon,
  title,
  children,
}) {
  return (
    <div className="mt-7">

      <div className="flex items-center gap-2 mb-3">

        <div className="text-orange-500">
          {icon}
        </div>


        <h3 className="font-black text-gray-900">
          {title}
        </h3>

      </div>


      <div className="bg-[#faf9f6] rounded-2xl p-5 text-sm text-gray-600 leading-7">
        {children}
      </div>

    </div>
  );
}


/* ============================================================
   AI LIST BLOCK
============================================================ */

function AIListBlock({
  icon,
  title,
  items,
  type,
}) {
  const list =
    Array.isArray(items)
      ? items
      : [];


  const styles = {
    strength: {
      wrapper:
        "bg-green-50 border-green-100",
      icon:
        "bg-green-100 text-green-600",
      bullet:
        "bg-green-500",
    },

    risk: {
      wrapper:
        "bg-red-50 border-red-100",
      icon:
        "bg-red-100 text-red-600",
      bullet:
        "bg-red-500",
    },

    question: {
      wrapper:
        "bg-blue-50 border-blue-100",
      icon:
        "bg-blue-100 text-blue-600",
      bullet:
        "bg-blue-500",
    },

    due: {
      wrapper:
        "bg-purple-50 border-purple-100",
      icon:
        "bg-purple-100 text-purple-600",
      bullet:
        "bg-purple-500",
    },
  };


  const style =
    styles[type] ||
    styles.question;


  return (
    <div className="mt-7">

      <div className="flex items-center gap-2 mb-3">

        <div
          className={`
            w-8
            h-8
            rounded-lg
            flex
            items-center
            justify-center
            ${style.icon}
          `}
        >
          {icon}
        </div>


        <h3 className="font-black text-gray-900">
          {title}
        </h3>

      </div>


      {list.length > 0 ? (

        <div
          className={`
            rounded-2xl
            border
            p-5
            ${style.wrapper}
          `}
        >

          <div className="space-y-4">

            {list.map(
              (item, index) => (

                <div
                  key={index}
                  className="flex items-start gap-3"
                >

                  <span
                    className={`
                      w-2
                      h-2
                      rounded-full
                      mt-2.5
                      shrink-0
                      ${style.bullet}
                    `}
                  />


                  <p
                    className="
                      text-sm
                      text-gray-700
                      leading-6
                    "
                  >
                    {item}
                  </p>

                </div>

              )
            )}

          </div>

        </div>

      ) : (

        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5">

          <p className="text-sm text-gray-500">
            No items were returned by the AI analysis.
          </p>

        </div>

      )}

    </div>
  );
}