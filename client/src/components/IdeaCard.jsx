import {
  MapPin,
  WalletCards,
  ArrowUpRight
} from "lucide-react";

import {
  Link
} from "react-router-dom";


export default function IdeaCard({
  idea
}) {

  return (

    <article className="
      group
      rounded-3xl
      border
      border-black/10
      bg-white
      p-6
      shadow-sm
      transition
      hover:-translate-y-1
      hover:shadow-xl
    ">


      <div className="
        mb-5
        flex
        items-start
        justify-between
        gap-4
      ">

        <div>

          <p className="
            mb-2
            text-xs
            font-black
            uppercase
            tracking-[0.18em]
            text-cf-orange
          ">

            {idea.category}

          </p>


          <h3 className="
            text-xl
            font-black
          ">

            {idea.title}

          </h3>


          <p className="
            mt-1
            text-sm
            font-semibold
            text-black/60
          ">

            {idea.companyName}

          </p>

        </div>


        <span className="
          rounded-full
          bg-black
          px-3
          py-1
          text-xs
          font-bold
          text-white
        ">

          {idea.businessStage}

        </span>

      </div>


      <p className="
        line-clamp-3
        text-sm
        leading-6
        text-black/65
      ">

        {idea.description}

      </p>


      <div className="
        my-5
        grid
        grid-cols-2
        gap-3
      ">


        <div className="
          rounded-2xl
          bg-cf-cream
          p-3
        ">

          <div className="
            mb-1
            flex
            items-center
            gap-1
            text-xs
            text-black/50
          ">

            <WalletCards
              size={14}
            />

            Funding

          </div>


          <strong>

            ₹
            {Number(
              idea.fundingRequired
            ).toLocaleString(
              "en-IN"
            )}

          </strong>

        </div>


        <div className="
          rounded-2xl
          bg-cf-cream
          p-3
        ">

          <div className="
            mb-1
            text-xs
            text-black/50
          ">

            Equity offered

          </div>


          <strong>

            {idea.equityOffered}%

          </strong>

        </div>

      </div>


      <div className="
        mb-5
        flex
        items-center
        gap-2
        text-sm
        text-black/60
      ">

        <MapPin
          size={16}
        />

        {idea.city},

        {" "}

        {idea.state}

      </div>


      <Link
        to={`/ideas/${idea._id}`}
        className="
          flex
          items-center
          justify-center
          gap-2
          rounded-2xl
          bg-black
          px-4
          py-3
          text-center
          text-sm
          font-bold
          text-white
          transition
          group-hover:bg-cf-orange
          group-hover:text-black
        "
      >

        View Business

        <ArrowUpRight
          size={16}
        />

      </Link>

    </article>

  );

}