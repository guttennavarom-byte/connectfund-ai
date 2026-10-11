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
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function EntrepreneurDashboard() {
  const { user } = useAuth();

  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMyIdeas();
  }, []);

  async function loadMyIdeas() {
    try {
      setLoading(true);

      const response = await api.get("/ideas/my");

      setIdeas(response.data.ideas || []);
    } catch (error) {
      console.error(
        "Failed to load entrepreneur ideas:",
        error
      );

      setIdeas([]);
    } finally {
      setLoading(false);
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