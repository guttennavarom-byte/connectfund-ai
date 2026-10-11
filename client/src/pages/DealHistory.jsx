import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  XCircle,
  IndianRupee,
  TrendingUp,
  Building2,
  CalendarDays,
  Receipt,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";


export default function DealHistory() {
  const { user } = useAuth();

  const [investments, setInvestments] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  useEffect(() => {
    fetchInvestments();
  }, []);


  async function fetchInvestments() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/investments/investor"
      );

      setInvestments(
        response.data.investments || []
      );
    } catch (error) {
      console.error(
        "Failed to load investments:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Unable to load your investment history."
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
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }


  function getStatusIcon(status) {
    if (status === "CONFIRMED") {
      return (
        <CheckCircle2
          size={17}
          className="text-green-600"
        />
      );
    }

    if (status === "REFUNDED") {
      return (
        <XCircle
          size={17}
          className="text-red-500"
        />
      );
    }

    return (
      <Clock3
        size={17}
        className="text-yellow-600"
      />
    );
  }


  function getStatusClass(status) {
    if (status === "CONFIRMED") {
      return "bg-green-50 text-green-700 border-green-100";
    }

    if (status === "REFUNDED") {
      return "bg-red-50 text-red-700 border-red-100";
    }

    return "bg-yellow-50 text-yellow-700 border-yellow-100";
  }


  const confirmedInvestments =
    investments.filter(
      (investment) =>
        investment.status === "CONFIRMED"
    );


  const totalInvested =
    confirmedInvestments.reduce(
      (total, investment) =>
        total + Number(investment.amount || 0),
      0
    );


  const totalEquity =
    confirmedInvestments.reduce(
      (total, investment) =>
        total +
        Number(
          investment.equityPercentage || 0
        ),
      0
    );


  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-4" />

          <p className="text-gray-500">
            Loading your deals...
          </p>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-[#faf9f6] px-4 sm:px-6 py-10">

      <div className="max-w-6xl mx-auto">

        {/* Header */}

        <Link
          to="/investor"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-black font-semibold mb-6"
        >
          <ArrowLeft size={18} />
          Back to Investor Dashboard
        </Link>


        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">

          <div>
            <p className="text-orange-500 text-sm font-black uppercase tracking-wider">
              CONNECTFUND
            </p>

            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 mt-1">
              My Deal History
            </h1>

            <p className="text-gray-500 mt-2">
              Track your investments and confirmed deals.
            </p>
          </div>

          <div className="text-sm text-gray-500">
            {user?.name && (
              <>
                Investor:{" "}
                <span className="font-bold text-gray-900">
                  {user.name}
                </span>
              </>
            )}
          </div>

        </div>


        {/* Stats */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <p className="text-sm text-gray-500">
                Total Invested
              </p>

              <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
                <IndianRupee
                  size={19}
                  className="text-orange-500"
                />
              </div>

            </div>

            <p className="text-2xl font-black mt-3">
              {formatCurrency(totalInvested)}
            </p>

          </div>


          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <p className="text-sm text-gray-500">
                Confirmed Deals
              </p>

              <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                <CheckCircle2
                  size={19}
                  className="text-green-600"
                />
              </div>

            </div>

            <p className="text-2xl font-black mt-3">
              {confirmedInvestments.length}
            </p>

          </div>


          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <p className="text-sm text-gray-500">
                Equity Acquired
              </p>

              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <TrendingUp
                  size={19}
                  className="text-blue-600"
                />
              </div>

            </div>

            <p className="text-2xl font-black mt-3">
              {totalEquity.toFixed(2)}%
            </p>

          </div>

        </div>


        {/* Error */}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 font-semibold">
            {error}
          </div>
        )}


        {/* Empty */}

        {!error &&
          investments.length === 0 && (
            <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center">

              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto">
                <Receipt
                  size={28}
                  className="text-gray-500"
                />
              </div>

              <h2 className="text-xl font-black mt-5">
                No investments yet
              </h2>

              <p className="text-gray-500 mt-2">
                Your confirmed and pending investments will appear here.
              </p>

              <Link
                to="/investor"
                className="inline-flex mt-6 px-5 py-3 rounded-xl bg-black text-white font-bold hover:bg-gray-800 transition"
              >
                Explore Opportunities
              </Link>

            </div>
          )}


        {/* Deals */}

        {investments.length > 0 && (
          <div className="space-y-5">

            {investments.map(
              (investment) => {

                const idea =
                  investment.businessIdea;

                return (
                  <div
                    key={investment._id}
                    className="bg-white border border-gray-100 rounded-3xl p-5 sm:p-7 shadow-sm hover:shadow-md transition"
                  >

                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">

                      {/* Startup */}

                      <div className="flex gap-4">

                        <div className="w-12 h-12 rounded-xl bg-black text-orange-400 flex items-center justify-center flex-shrink-0">
                          <Building2 size={21} />
                        </div>

                        <div>

                          <div className="flex flex-wrap items-center gap-2">

                            <h2 className="font-black text-lg">
                              {idea?.companyName ||
                                idea?.title ||
                                "Startup"}
                            </h2>

                            <span
                              className={`px-2.5 py-1 rounded-full border text-xs font-bold flex items-center gap-1 ${getStatusClass(
                                investment.status
                              )}`}
                            >
                              {getStatusIcon(
                                investment.status
                              )}

                              {investment.status}
                            </span>

                          </div>

                          <p className="text-gray-500 text-sm mt-1">
                            {idea?.title}
                          </p>

                          {idea?.city && (
                            <p className="text-xs text-gray-400 mt-2">
                              {idea.city}
                              {idea.state
                                ? `, ${idea.state}`
                                : ""}
                            </p>
                          )}

                        </div>

                      </div>


                      {/* Amount */}

                      <div className="lg:text-right">

                        <p className="text-xs text-gray-400 uppercase font-bold">
                          Investment
                        </p>

                        <p className="text-2xl font-black mt-1">
                          {formatCurrency(
                            investment.amount
                          )}
                        </p>

                      </div>

                    </div>


                    {/* Details */}

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">

                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">
                          Equity
                        </p>

                        <p className="font-black mt-1">
                          {Number(
                            investment.equityPercentage ||
                              0
                          ).toFixed(2)}
                          %
                        </p>
                      </div>


                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">
                          Payment
                        </p>

                        <p className="font-black mt-1">
                          {investment.paymentStatus}
                        </p>
                      </div>


                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">
                          Date
                        </p>

                        <p className="font-black mt-1 flex items-center gap-1">
                          <CalendarDays
                            size={14}
                          />

                          {formatDate(
                            investment.createdAt
                          )}
                        </p>
                      </div>


                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">
                          Transaction
                        </p>

                        <p className="font-mono text-xs mt-1 truncate">
                          {investment.razorpayPaymentId ||
                            investment.razorpayOrderId ||
                            "Pending"}
                        </p>
                      </div>

                    </div>


                    {/* View Deal */}

                    <div className="mt-6">

                      <Link
                        to={`/investments/${investment._id}`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black text-white text-sm font-bold hover:bg-gray-800 transition"
                      >
                        <Receipt size={16} />
                        View Deal
                      </Link>

                    </div>

                  </div>
                );
              }
            )}

          </div>
        )}

      </div>
    </div>
  );
}