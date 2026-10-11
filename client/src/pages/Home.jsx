import {
  motion
} from "framer-motion";

import {
  ArrowRight,
  BrainCircuit,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  ChevronDown
} from "lucide-react";

import {
  Link
} from "react-router-dom";



export default function Home() {

  return (

    <div className="
      min-h-screen
      bg-cf-cream
    ">

      


      {/* =================================
          HERO
      ================================= */}

      <section className="
        relative
        overflow-hidden
      ">

        {/* BACKGROUND ORBS */}

        <div className="
          pointer-events-none
          absolute
          -right-40
          top-10
          h-96
          w-96
          rounded-full
          bg-cf-orange/20
          blur-3xl
        " />


        <div className="
          pointer-events-none
          absolute
          -left-40
          top-80
          h-80
          w-80
          rounded-full
          bg-orange-300/20
          blur-3xl
        " />


        <div className="
          mx-auto
          grid
          max-w-7xl
          items-center
          gap-16
          px-5
          py-20
          md:grid-cols-2
          md:py-28
        ">


          {/* LEFT */}

          <motion.div

            initial={{
              opacity: 0,
              y: 30
            }}

            animate={{
              opacity: 1,
              y: 0
            }}

            transition={{
              duration: 0.7
            }}

          >

            <div className="
              mb-6
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-black/10
              bg-white
              px-4
              py-2
              text-xs
              font-black
              uppercase
              tracking-[0.15em]
            ">

              <Sparkles
                size={14}
                className="text-cf-orange"
              />

              Ideas meet capital

            </div>


            <h1 className="
              max-w-4xl
              text-5xl
              font-black
              leading-[0.94]
              tracking-[-0.05em]
              md:text-7xl
            ">

              We connect the

              {" "}

              <span className="text-cf-orange">

                idea

              </span>

              {" "}

              to the funds.

            </h1>


            <p className="
              mt-7
              max-w-xl
              text-lg
              leading-8
              text-black/65
            ">

              A platform concept where entrepreneurs
              can present business opportunities and
              investors can discover ideas aligned with
              their interests.

            </p>


            <div className="
              mt-8
              flex
              flex-wrap
              gap-3
            ">


              <Link
                to="/register/entrepreneur"
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  bg-black
                  px-6
                  py-3.5
                  font-black
                  text-white
                  transition
                  hover:bg-cf-orange
                  hover:text-black
                "
              >

                Raise Funding

                <ArrowRight
                  size={17}
                />

              </Link>


              <Link
                to="/register/investor"
                className="
                  rounded-full
                  border
                  border-black/15
                  bg-white
                  px-6
                  py-3.5
                  font-black
                  transition
                  hover:border-black
                  hover:-translate-y-0.5
                "
              >

                Explore as Investor

              </Link>

            </div>

          </motion.div>


          {/* RIGHT */}

          <motion.div

            initial={{
              opacity: 0,
              scale: 0.9
            }}

            animate={{
              opacity: 1,
              scale: 1
            }}

            transition={{
              duration: 0.8
            }}

            className="relative"
          >

            <div className="
              absolute
              -inset-10
              rounded-full
              bg-cf-orange/20
              blur-3xl
            " />


            <motion.div

              animate={{
                y: [0, -8, 0]
              }}

              transition={{
                duration: 5,
                repeat: Infinity
              }}

              className="
                relative
                rounded-[2rem]
                border
                border-black/10
                bg-black
                p-7
                text-white
                shadow-2xl
              "
            >

              <div className="
                flex
                items-center
                justify-between
              ">

                <div>

                  <p className="
                    text-xs
                    font-bold
                    uppercase
                    tracking-[0.2em]
                    text-cf-orange
                  ">

                    CONNECTFUND

                  </p>


                  <h2 className="
                    mt-2
                    text-2xl
                    font-black
                  ">

                    From idea to opportunity.

                  </h2>

                </div>


                <Sparkles
                  className="text-cf-orange"
                />

              </div>


              <div className="
                mt-8
                space-y-4
              ">

                {[
                  ["01", "Build your idea"],
                  ["02", "Verify your business"],
                  ["03", "Find aligned investors"],
                  ["04", "Pitch your vision"],
                  ["05", "Track your deal"]
                ].map(
                  ([number, text]) => (

                    <div
                      key={number}
                      className="
                        flex
                        items-center
                        gap-4
                        rounded-2xl
                        border
                        border-white/10
                        bg-white/5
                        p-4
                      "
                    >

                      <span className="
                        text-sm
                        font-black
                        text-cf-orange
                      ">

                        {number}

                      </span>


                      <span className="
                        font-semibold
                      ">

                        {text}

                      </span>

                    </div>

                  )
                )}

              </div>

            </motion.div>

          </motion.div>

        </div>


        <div className="
          flex
          justify-center
          pb-8
        ">

          <ChevronDown
            className="
              animate-bounce
              text-black/30
            "
          />

        </div>

      </section>


      {/* =================================
          STATS
      ================================= */}

      <section className="
        border-y
        border-black/10
        bg-white
      ">

        <div className="
          mx-auto
          grid
          max-w-7xl
          md:grid-cols-3
        ">

          {[
            [
              Users,
              "Entrepreneurs",
              "Present your next big idea."
            ],

            [
              TrendingUp,
              "Investors",
              "Discover opportunities."
            ],

            [
              BrainCircuit,
              "AI Assisted",
              "Smarter opportunity discovery."
            ]

          ].map(
            ([Icon, title, text]) => (

              <div
                key={title}
                className="
                  flex
                  gap-4
                  border-b
                  border-black/10
                  p-8
                  md:border-r
                  md:border-b-0
                  last:border-r-0
                "
              >

                <div className="
                  grid
                  h-12
                  w-12
                  shrink-0
                  place-items-center
                  rounded-2xl
                  bg-cf-orange/10
                  text-cf-orange
                ">

                  <Icon />

                </div>


                <div>

                  <h3 className="
                    font-black
                  ">

                    {title}

                  </h3>


                  <p className="
                    mt-1
                    text-sm
                    text-black/55
                  ">

                    {text}

                  </p>

                </div>

              </div>

            )
          )}

        </div>

      </section>


      {/* =================================
          HOW IT WORKS
      ================================= */}

      <section className="
        mx-auto
        max-w-7xl
        px-5
        py-24
      ">

        <div className="
          max-w-2xl
        ">

          <p className="
            text-xs
            font-black
            uppercase
            tracking-[0.2em]
            text-cf-orange
          ">

            How it works

          </p>


          <h2 className="
            mt-3
            text-4xl
            font-black
            tracking-tight
            md:text-5xl
          ">

            One platform.
            <br />
            Multiple possibilities.

          </h2>

        </div>


        <div className="
          mt-12
          grid
          gap-5
          md:grid-cols-3
        ">

          {[
            {
              number: "01",
              title: "Create your opportunity",
              text: "Entrepreneurs can describe their business, funding requirement, market and growth vision."
            },

            {
              number: "02",
              title: "Discover & analyze",
              text: "Investors can explore opportunities using categories, location, budget and future AI-assisted discovery."
            },

            {
              number: "03",
              title: "Connect & grow",
              text: "The platform is designed to support pitches, discussions, deals and investment history."
            }

          ].map(
            (item) => (

              <motion.div
                whileHover={{
                  y: -6
                }}

                key={item.number}

                className="card"
              >

                <span className="
                  text-4xl
                  font-black
                  text-cf-orange/30
                ">

                  {item.number}

                </span>


                <h3 className="
                  mt-6
                  text-xl
                  font-black
                ">

                  {item.title}

                </h3>


                <p className="
                  mt-3
                  leading-7
                  text-black/60
                ">

                  {item.text}

                </p>

              </motion.div>

            )
          )}

        </div>

      </section>


      {/* =================================
          AI SECTION
      ================================= */}

      <section className="
        bg-black
        px-5
        py-24
        text-white
      ">

        <div className="
          mx-auto
          grid
          max-w-7xl
          items-center
          gap-14
          md:grid-cols-2
        ">

          <div>

            <div className="
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-white/10
              bg-white/5
              px-4
              py-2
              text-xs
              font-bold
              text-cf-orange
            ">

              <BrainCircuit
                size={15}
              />

              AI POWERED

            </div>


            <h2 className="
              mt-6
              text-4xl
              font-black
              leading-tight
              md:text-5xl
            ">

              Smarter discovery
              for better conversations.

            </h2>


            <p className="
              mt-5
              max-w-xl
              leading-8
              text-white/55
            ">

              Future CONNECTFUND AI features can help
              summarize business plans, identify missing
              information, analyze pitch structure and
              match investor preferences with opportunities.

            </p>

          </div>


          <div className="
            rounded-[2rem]
            border
            border-white/10
            bg-white/5
            p-7
          ">

            {[
              ["Investor Match", "91%"],
              ["Market Potential", "82%"],
              ["Business Model", "76%"],
              ["Pitch Clarity", "88%"]
            ].map(
              ([label, value]) => (

                <div
                  key={label}
                  className="mb-6 last:mb-0"
                >

                  <div className="
                    mb-2
                    flex
                    justify-between
                    text-sm
                  ">

                    <span className="text-white/60">

                      {label}

                    </span>


                    <strong className="text-cf-orange">

                      {value}

                    </strong>

                  </div>


                  <div className="
                    h-2
                    overflow-hidden
                    rounded-full
                    bg-white/10
                  ">

                    <motion.div

                      initial={{
                        width: 0
                      }}

                      whileInView={{
                        width: value
                      }}

                      viewport={{
                        once: true
                      }}

                      transition={{
                        duration: 1
                      }}

                      className="
                        h-full
                        rounded-full
                        bg-cf-orange
                      "
                    />

                  </div>

                </div>

              )
            )}

            <p className="
              mt-7
              text-xs
              leading-5
              text-white/35
            ">

              Example interface only. AI-generated analysis
              should be treated as informational and should
              not be considered a guarantee of investment
              performance.

            </p>

          </div>

        </div>

      </section>


      {/* =================================
          QUOTE
      ================================= */}

      <section className="
        px-5
        py-24
      ">

        <div className="
          mx-auto
          max-w-4xl
          text-center
        ">

          <p className="
            text-3xl
            font-black
            leading-tight
            md:text-5xl
          ">

            “Great businesses often begin
            as ideas. The right people,
            resources and execution can
            help ideas grow.”

          </p>


          <p className="
            mx-auto
            mt-7
            max-w-2xl
            text-sm
            leading-7
            text-black/50
          ">

            CONNECTFUND does not guarantee funding,
            investment returns, business success or
            the accuracy of information submitted by
            users. Investment decisions remain the
            responsibility of the relevant parties.

          </p>

        </div>

      </section>


      {/* =================================
          CTA
      ================================= */}

      <section className="
        px-5
        pb-24
      ">

        <div className="
          mx-auto
          max-w-7xl
          overflow-hidden
          rounded-[2rem]
          bg-cf-orange
          p-8
          md:p-12
        ">

          <div className="
            flex
            flex-col
            items-start
            justify-between
            gap-8
            md:flex-row
            md:items-center
          ">

            <div>

              <h2 className="
                text-3xl
                font-black
                md:text-4xl
              ">

                Have an idea?
                <br />
                Let's connect it to opportunity.

              </h2>

            </div>


            <Link
              to="/register/entrepreneur"
              className="
                inline-flex
                items-center
                gap-2
                rounded-full
                bg-black
                px-7
                py-4
                font-black
                text-white
                transition
                hover:bg-white
                hover:text-black
              "
            >

              Start Building

              <ArrowRight
                size={18}
              />

            </Link>

          </div>

        </div>

      </section>

    </div>

  );

}