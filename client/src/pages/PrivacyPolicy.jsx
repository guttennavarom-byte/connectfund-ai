import Navbar
  from "../components/Navbar";


export default function PrivacyPolicy() {

  return (

    <>

      


      <main className="
        mx-auto
        max-w-4xl
        px-5
        py-16
      ">


        <p className="
          text-xs
          font-black
          uppercase
          tracking-[0.2em]
          text-cf-orange
        ">

          Legal information

        </p>


        <h1 className="
          mt-3
          text-5xl
          font-black
        ">

          Privacy & platform disclaimer

        </h1>


        <div className="
          mt-10
          space-y-8
          rounded-[2rem]
          border
          border-black/10
          bg-white
          p-7
          leading-8
          text-black/65
          md:p-10
        ">


          <section>

            <h2 className="
              text-xl
              font-black
              text-black
            ">

              1. Platform role

            </h2>


            <p className="mt-3">

              CONNECTFUND is designed as a technology
              platform for discovering business
              opportunities and facilitating communication
              between entrepreneurs and investors.

              {" "}

              CONNECTFUND does not guarantee funding,
              business success, profitability or investment
              returns.

            </p>

          </section>


          <section>

            <h2 className="
              text-xl
              font-black
              text-black
            ">

              2. Investment risk

            </h2>


            <p className="mt-3">

              Business and startup investments may involve
              substantial risk, including partial or total
              loss of invested capital. Users should
              independently evaluate opportunities and seek
              appropriate professional advice before entering
              real transactions.

            </p>

          </section>


          <section>

            <h2 className="
              text-xl
              font-black
              text-black
            ">

              3. User submitted information

            </h2>


            <p className="mt-3">

              Information provided by entrepreneurs,
              investors or other users may require
              verification. A platform verification status
              should not be interpreted as a guarantee that
              a business will succeed or that an investment
              will produce a particular return.

            </p>

          </section>


          <section>

            <h2 className="
              text-xl
              font-black
              text-black
            ">

              4. Personal information

            </h2>


            <p className="mt-3">

              A production deployment should implement
              appropriate controls for account information,
              identity documents, financial information and
              other sensitive data. Data collection,
              retention, processing and deletion practices
              should be defined in a complete production
              privacy notice.

            </p>

          </section>


          <section>

            <h2 className="
              text-xl
              font-black
              text-black
            ">

              5. Legal and regulatory compliance

            </h2>


            <p className="mt-3">

              A real-world funding and equity marketplace
              may be subject to financial, securities,
              KYC/AML, payment, contractual and
              data-protection requirements. These must be
              reviewed by appropriately qualified legal and
              compliance professionals before commercial
              operation.

            </p>

          </section>


          <section>

            <h2 className="
              text-xl
              font-black
              text-black
            ">

              6. No guarantee

            </h2>


            <p className="mt-3">

              CONNECTFUND does not claim responsibility for
              business losses, investment losses, failed
              ventures, missed opportunities or other
              outcomes resulting from decisions made by
              platform users.

            </p>

          </section>

        </div>

      </main>

    </>

  );

}