import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  IndianRupee,
  CalendarDays,
  Receipt,
  User,
  MapPin,
  ShieldCheck,
  Printer,
  CreditCard,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function InvestmentDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [investment, setInvestment] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    fetchInvestment();
  }, [id]);

  async function fetchInvestment() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/investments/${id}`
      );

      setInvestment(response.data.investment);
    } catch (error) {
      console.error(
        "Failed to load investment:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Unable to load investment details."
      );
    } finally {
      setLoading(false);
    }
  }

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

  function formatDate(date) {
    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }
    );
  }

  function formatDateTime(date) {
    return new Date(date).toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  }

  function handlePrint() {
    window.print();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mx-auto" />

          <p className="text-gray-500 mt-4">
            Loading deal details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !investment) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center px-5">
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-10 text-center max-w-md">
          <Receipt
            size={40}
            className="mx-auto text-gray-400"
          />

          <h1 className="text-xl font-black mt-5">
            Deal not found
          </h1>

          <p className="text-gray-500 mt-2">
            {error ||
              "This investment could not be found."}
          </p>

          <Link
            to={
              user?.role === "investor"
                ? "/investments"
                : "/entrepreneur/deals"
            }
            className="inline-flex mt-6 px-5 py-3 bg-black text-white rounded-xl font-bold"
          >
            Back to Deals
          </Link>
        </div>
      </div>
    );
  }

  const idea = investment.businessIdea;
  const investor = investment.investor;
  const entrepreneur =
    investment.entrepreneur;

  const isConfirmed =
    investment.status === "CONFIRMED";

  const isCaptured =
    investment.paymentStatus === "CAPTURED";

  const isInvestor =
    user?.role === "investor";

  const otherParty = isInvestor
    ? entrepreneur
    : investor;

  return (
    <>
      {/* =====================================================
          NORMAL PAGE
      ====================================================== */}

      <div className="min-h-screen bg-[#faf9f6] px-4 sm:px-6 py-10">

        <div className="max-w-5xl mx-auto">

          {/* Back + Actions */}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7 print:hidden">

            <Link
              to={
                isInvestor
                  ? "/investments"
                  : "/entrepreneur/deals"
              }
              className="inline-flex items-center gap-2 text-gray-600 hover:text-black font-semibold"
            >
              <ArrowLeft size={18} />
              Back to Deals
            </Link>

            <button
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-black text-white font-bold hover:bg-gray-800 transition"
            >
              <Printer size={18} />
              Print / Save PDF
            </button>

          </div>


          {/* =================================================
              RECEIPT
          ================================================== */}

          <div
            id="investment-receipt"
            className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
          >

            {/* Receipt Header */}

            <div className="bg-black text-white px-7 sm:px-10 py-8">

              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">

                <div>

                  <div className="flex items-center gap-3">

                    <div className="w-11 h-11 rounded-xl bg-orange-500 text-black flex items-center justify-center">
                      <Receipt size={23} />
                    </div>

                    <div>
                      <p className="text-orange-400 text-xs font-black uppercase tracking-wider">
                        CONNECTFUND
                      </p>

                      <h1 className="text-2xl font-black">
                        Investment Receipt
                      </h1>
                    </div>

                  </div>

                </div>


                {/* Status */}

                <div>

                  <div
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-black ${
                      isConfirmed
                        ? "bg-green-500 text-black"
                        : "bg-yellow-400 text-black"
                    }`}
                  >
                    {isConfirmed ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <Clock3 size={17} />
                    )}

                    {investment.status}
                  </div>

                </div>

              </div>

            </div>


            {/* Investment Summary */}

            <div className="p-7 sm:p-10">

              <div className="grid md:grid-cols-2 gap-8">

                {/* Startup */}

                <div>

                  <p className="text-xs text-gray-400 uppercase font-black tracking-wider">
                    Investment Opportunity
                  </p>

                  <div className="flex items-start gap-4 mt-4">

                    <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
                      <Building2
                        size={21}
                        className="text-gray-700"
                      />
                    </div>

                    <div>

                      <h2 className="text-xl font-black">
                        {idea?.companyName ||
                          idea?.title ||
                          "Startup"}
                      </h2>

                      {idea?.companyName &&
                        idea?.title && (
                          <p className="text-gray-500 text-sm mt-1">
                            {idea.title}
                          </p>
                        )}

                      {idea?.category && (
                        <span className="inline-block mt-2 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold">
                          {idea.category}
                        </span>
                      )}

                    </div>

                  </div>

                </div>


                {/* Amount */}

                <div className="md:text-right">

                  <p className="text-xs text-gray-400 uppercase font-black tracking-wider">
                    Investment Amount
                  </p>

                  <p className="text-4xl font-black text-gray-900 mt-3">
                    {formatCurrency(
                      investment.amount
                    )}
                  </p>

                  <p className="text-gray-500 text-sm mt-1">
                    Equity acquired:{" "}
                    <span className="font-black text-gray-900">
                      {Number(
                        investment.equityPercentage ||
                          0
                      ).toFixed(2)}
                      %
                    </span>
                  </p>

                </div>

              </div>


              {/* Divider */}

              <div className="border-t border-gray-100 my-8" />


              {/* Parties */}

              <div className="grid md:grid-cols-2 gap-5">

                {/* Investor */}

                <div className="bg-[#faf9f6] rounded-2xl p-5">

                  <div className="flex items-center gap-2">

                    <User
                      size={18}
                      className="text-orange-500"
                    />

                    <h3 className="font-black">
                      Investor
                    </h3>

                  </div>

                  <p className="font-bold mt-4">
                    {investor?.name ||
                      "Investor"}
                  </p>

                  {isInvestor &&
                    investor?.email && (
                      <p className="text-sm text-gray-500 mt-1">
                        {investor.email}
                      </p>
                    )}

                </div>


                {/* Entrepreneur */}

                <div className="bg-[#faf9f6] rounded-2xl p-5">

                  <div className="flex items-center gap-2">

                    <Building2
                      size={18}
                      className="text-orange-500"
                    />

                    <h3 className="font-black">
                      Entrepreneur
                    </h3>

                  </div>

                  <p className="font-bold mt-4">
                    {entrepreneur?.name ||
                      "Entrepreneur"}
                  </p>

                  {!isInvestor &&
                    entrepreneur?.email && (
                      <p className="text-sm text-gray-500 mt-1">
                        {entrepreneur.email}
                      </p>
                    )}

                </div>

              </div>


              {/* Location */}

              {idea?.city && (
                <div className="mt-5 flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={16} />

                  {idea.city}
                  {idea.state
                    ? `, ${idea.state}`
                    : ""}
                </div>
              )}


              {/* Transaction Details */}

              <div className="border-t border-gray-100 my-8" />

              <h2 className="text-lg font-black">
                Transaction Details
              </h2>


              <div className="grid sm:grid-cols-2 gap-x-10 gap-y-5 mt-5">

                <DetailRow
                  label="Investment ID"
                  value={investment._id}
                  mono
                />

                <DetailRow
                  label="Investment Date"
                  value={formatDate(
                    investment.createdAt
                  )}
                  icon={<CalendarDays size={15} />}
                />

                <DetailRow
                  label="Payment Status"
                  value={investment.paymentStatus}
                  icon={
                    isCaptured ? (
                      <CheckCircle2
                        size={15}
                        className="text-green-600"
                      />
                    ) : (
                      <Clock3
                        size={15}
                        className="text-yellow-600"
                      />
                    )
                  }
                />

                <DetailRow
                  label="Investment Status"
                  value={investment.status}
                  icon={
                    isConfirmed ? (
                      <CheckCircle2
                        size={15}
                        className="text-green-600"
                      />
                    ) : (
                      <Clock3
                        size={15}
                        className="text-yellow-600"
                      />
                    )
                  }
                />

                <DetailRow
                  label="Razorpay Order ID"
                  value={
                    investment.razorpayOrderId ||
                    "Not available"
                  }
                  mono
                />

                <DetailRow
                  label="Razorpay Payment ID"
                  value={
                    investment.razorpayPaymentId ||
                    "Not available"
                  }
                  mono
                />

              </div>


              {/* Security Verification */}

              <div className="mt-8 p-5 rounded-2xl bg-green-50 border border-green-100">

                <div className="flex gap-3">

                  <ShieldCheck
                    size={22}
                    className="text-green-600 flex-shrink-0"
                  />

                  <div>

                    <p className="font-black text-green-800">
                      Payment Verification
                    </p>

                    <p className="text-sm text-green-700 mt-1">
                      This transaction was processed through CONNECTFUND's
                      payment verification system.
                    </p>

                  </div>

                </div>

              </div>


              {/* Disclaimer */}

              <div className="mt-8 p-5 rounded-2xl bg-gray-50 border border-gray-100">

                <p className="text-xs text-gray-500 leading-6">
                  <strong className="text-gray-700">
                    CONNECTFUND Disclaimer:
                  </strong>{" "}
                  CONNECTFUND is a platform that facilitates
                  connections between entrepreneurs and potential
                  investors. This receipt confirms the payment and
                  investment transaction recorded on the platform.
                  CONNECTFUND does not guarantee business success,
                  investment returns, profitability, or future
                  performance. Investment decisions should be made
                  independently after appropriate evaluation.
                </p>

              </div>


              {/* Footer */}

              <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                <div className="flex items-center gap-2 text-gray-400 text-xs">
                  <CreditCard size={14} />
                  CONNECTFUND Secure Transaction
                </div>

                <p className="text-xs text-gray-400">
                  Generated on{" "}
                  {formatDateTime(
                    new Date()
                  )}
                </p>

              </div>

            </div>

          </div>

        </div>
      </div>


      {/* =====================================================
          PRINT STYLES
      ====================================================== */}

      <style>
        {`
          @media print {
            body {
              background: white !important;
            }

            nav,
            header,
            footer {
              display: none !important;
            }

            .print\\:hidden {
              display: none !important;
            }

            #investment-receipt {
              box-shadow: none !important;
              border: none !important;
              border-radius: 0 !important;
              width: 100% !important;
            }

            @page {
              size: A4;
              margin: 12mm;
            }
          }
        `}
      </style>
    </>
  );
}


/*
|--------------------------------------------------------------------------
| Reusable detail row
|--------------------------------------------------------------------------
*/

function DetailRow({
  label,
  value,
  icon,
  mono = false,
}) {
  return (
    <div>

      <p className="text-xs text-gray-400 uppercase font-bold">
        {label}
      </p>

      <p
        className={`mt-2 font-bold text-gray-800 flex items-center gap-2 ${
          mono
            ? "font-mono text-xs break-all"
            : ""
        }`}
      >
        {icon}
        {value}
      </p>

    </div>
  );
}