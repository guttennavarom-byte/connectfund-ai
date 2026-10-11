import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  IndianRupee,
  Building2,
  CalendarDays,
  Receipt,
} from "lucide-react";

import api from "../services/api";


export default function EntrepreneurDeals() {
  const [investments, setInvestments] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  useEffect(() => {
    fetchDeals();
  }, []);


  async function fetchDeals() {
    try {
      setLoading(true);

      const response = await api.get(
        "/investments/entrepreneur"
      );

      setInvestments(
        response.data.investments || []
      );
    } catch (error) {
      console.error(
        "Failed to load entrepreneur deals:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Unable to load your deals."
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


  const confirmedDeals =
    investments.filter(
      (investment) =>
        investment.status === "CONFIRMED"
    );


  const totalFunding =
    confirmedDeals.reduce(
      (total, investment) =>
        total +
        Number(investment.amount || 0),
      0
    );


  return (
    <div className="min-h-screen bg-[#faf9f6] px-4 sm:px-6 py-10">

      <div className="max-w-6xl mx-auto">

        <Link
          to="/entrepreneur"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-black font-semibold mb-6"
        >
          <ArrowLeft size={18} />
          Back to Entrepreneur Dashboard
        </Link>


        <div className="mb-8">

          <p className="text-orange-500 text-sm font-black uppercase tracking-wider">
            CONNECTFUND
          </p>

          <h1 className="text-3xl sm:text-4xl font-black mt-1">
            My Deals
          </h1>

          <p className="text-gray-500 mt-2">
            Track investors and confirmed funding received for your startups.
          </p>

        </div>


        {/* Stats */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">

            <p className="text-sm text-gray-500">
              Total Funding
            </p>

            <p className="text-2xl font-black mt-2">
              {formatCurrency(totalFunding)}
            </p>

          </div>


          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">

            <p className="text-sm text-gray-500">
              Confirmed Deals
            </p>

            <p className="text-2xl font-black mt-2">
              {confirmedDeals.length}
            </p>

          </div>


          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">

            <p className="text-sm text-gray-500">
              Total Transactions
            </p>

            <p className="text-2xl font-black mt-2">
              {investments.length}
            </p>

          </div>

        </div>


        {loading && (
          <div className="text-center py-16">

            <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mx-auto" />

            <p className="text-gray-500 mt-4">
              Loading deals...
            </p>

          </div>
        )}


        {error && (
          <div className="p-4 bg-red-50 text-red-700 rounded-2xl">
            {error}
          </div>
        )}


        {!loading &&
          !error &&
          investments.length === 0 && (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-100">

              <Receipt
                size={35}
                className="mx-auto text-gray-400"
              />

              <h2 className="font-black text-xl mt-4">
                No deals yet
              </h2>

              <p className="text-gray-500 mt-2">
                Investments in your verified startups will appear here.
              </p>

            </div>
          )}


        {!loading &&
          investments.length > 0 && (
            <div className="space-y-5">

              {investments.map(
                (investment) => {

                  const investor =
                    investment.investor;

                  const idea =
                    investment.businessIdea;

                  return (
                    <div
                      key={investment._id}
                      className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6"
                    >

                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

                        <div className="flex items-center gap-4">

                          <div className="w-12 h-12 rounded-xl bg-black text-orange-400 flex items-center justify-center">
                            <Building2 size={21} />
                          </div>

                          <div>

                            <h2 className="font-black text-lg">
                              {idea?.companyName ||
                                idea?.title ||
                                "Startup"}
                            </h2>

                            <p className="text-sm text-gray-500">
                              Investor:{" "}
                              <span className="font-bold text-gray-800">
                                {investor?.name ||
                                  "Investor"}
                              </span>
                            </p>

                          </div>

                        </div>


                        <div className="md:text-right">

                          <p className="text-xs text-gray-400 uppercase font-bold">
                            Funding Received
                          </p>

                          <p className="text-2xl font-black mt-1">
                            {formatCurrency(
                              investment.amount
                            )}
                          </p>

                        </div>

                      </div>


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
                            Status
                          </p>

                          <p className="font-black mt-1 flex items-center gap-1">

                            {investment.status ===
                            "CONFIRMED" ? (
                              <CheckCircle2
                                size={15}
                                className="text-green-600"
                              />
                            ) : (
                              <Clock3
                                size={15}
                                className="text-yellow-600"
                              />
                            )}

                            {investment.status}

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
                            <CalendarDays size={14} />

                            {formatDate(
                              investment.createdAt
                            )}
                          </p>
                        </div>

                      </div>


                      <div className="mt-5">

                        <Link
                          to={`/investments/${investment._id}`}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black text-white text-sm font-bold hover:bg-gray-800"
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