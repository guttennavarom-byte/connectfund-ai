import {
  motion
} from "framer-motion";

import {
  ArrowRight,
  BrainCircuit,
  Handshake,
  ShieldCheck
} from "lucide-react";

import {
  Link
} from "react-router-dom";

import Navbar
  from "../components/Navbar";


export default function About() {

  return (

    <>

      


      <main>

        <section className="
          mx-auto
          max-w-6xl
          px-5
          py-20
        ">

          <motion.div

            initial={{
              opacity: 0,
              y: 20
            }}

            animate={{
              opacity: 1,
              y: 0
            }}

          >

            <p className="
              text-xs
              font-black
              uppercase
              tracking-[0.2em]
              text-cf-orange
            ">

              About CONNECTFUND

            </p>


            <h1 className="
              mt-4
              max-w-4xl
              text-5xl
              font-black
              leading-tight
              md:text-7xl
            ">

              Ideas deserve a
              place to meet capital.

            </h1>


            <p className="
              mt-7
              max-w-3xl
              text-lg
              leading-8
              text-black/60
            ">

              CONNECTFUND is a platform concept designed
              to connect entrepreneurs seeking funding with
              investors exploring business opportunities.

            </p>

          </motion.div>


          <div className="
            mt-16
            grid
            gap-5
            md:grid-cols-3
          ">

            {[
              [
                ShieldCheck,
                "Verify"
              ],
              [
                BrainCircuit,
                "Analyze"
              ],
              [
                Handshake,
                "Connect"
              ]
            ].map(
              ([Icon, title]) => (

                <div
                  key={title}
                  className="card"
                >

                  <Icon
                    className="
                      text-cf-orange
                    "
                    size={28}
                  />


                  <h2 className="
                    mt-5
                    text-2xl
                    font-black
                  ">

                    {title}

                  </h2>


                  <p className="
                    mt-3
                    leading-7
                    text-black/55
                  ">

                    A future-ready workflow designed
                    around better information and
                    responsible connections.

                  </p>

                </div>

              )
            )}

          </div>


          <div className="
            mt-16
            rounded-[2rem]
            bg-black
            p-8
            text-white
            md:p-12
          ">

            <p className="
              max-w-3xl
              text-3xl
              font-black
              leading-tight
              md:text-4xl
            ">

              Discover.
              Verify.
              Analyze.
              Connect.
              Grow.

            </p>


            <Link
              to="/register/entrepreneur"
              className="
                mt-8
                inline-flex
                items-center
                gap-2
                rounded-full
                bg-cf-orange
                px-6
                py-3.5
                font-black
                text-black
              "
            >

              Join CONNECTFUND

              <ArrowRight
                size={17}
              />

            </Link>

          </div>

        </section>

      </main>

    </>

  );

}