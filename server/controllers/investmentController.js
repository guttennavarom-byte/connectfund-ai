import Investment from "../models/Investment.js";

/*
|--------------------------------------------------------------------------
| GET INVESTOR DEAL HISTORY
|--------------------------------------------------------------------------
*/

export async function getInvestorInvestments(req, res) {
  try {
    const investments = await Investment.find({
      investor: req.user._id,
    })
      .populate({
        path: "businessIdea",
        select:
          "title companyName category city state fundingRequired amountRaised equityOffered",
      })
      .populate({
        path: "entrepreneur",
        select: "name email phone location",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      investments,
    });
  } catch (error) {
    console.error(
      "Get investor investments error:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to load your investment history.",
    });
  }
}


/*
|--------------------------------------------------------------------------
| GET ENTREPRENEUR DEAL HISTORY
|--------------------------------------------------------------------------
*/

export async function getEntrepreneurInvestments(req, res) {
  try {
    const investments = await Investment.find({
      entrepreneur: req.user._id,
    })
      .populate({
        path: "businessIdea",
        select:
          "title companyName category city state fundingRequired amountRaised equityOffered",
      })
      .populate({
        path: "investor",
        select: "name email phone location",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      investments,
    });
  } catch (error) {
    console.error(
      "Get entrepreneur investments error:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to load your deal history.",
    });
  }
}


/*
|--------------------------------------------------------------------------
| GET SINGLE INVESTMENT
|--------------------------------------------------------------------------
*/

export async function getInvestmentById(req, res) {
  try {
    const investment =
      await Investment.findById(req.params.id)
        .populate({
          path: "businessIdea",
          select:
            "title companyName category city state fundingRequired amountRaised equityOffered description",
        })
        .populate({
          path: "investor",
          select: "name email phone location",
        })
        .populate({
          path: "entrepreneur",
          select: "name email phone location",
        });

    if (!investment) {
      return res.status(404).json({
        message: "Investment not found.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | PRIVACY CHECK
    |--------------------------------------------------------------------------
    |
    | Only the investor or entrepreneur involved in the
    | investment can view it.
    |
    */

    const currentUserId =
      req.user._id.toString();

    const investorId =
      investment.investor._id.toString();

    const entrepreneurId =
      investment.entrepreneur._id.toString();

    if (
      currentUserId !== investorId &&
      currentUserId !== entrepreneurId
    ) {
      return res.status(403).json({
        message:
          "You are not authorized to view this investment.",
      });
    }

    return res.status(200).json({
      investment,
    });
  } catch (error) {
    console.error(
      "Get investment error:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to load investment details.",
    });
  }
}


/*
|--------------------------------------------------------------------------
| GET INVESTOR DASHBOARD STATS
|--------------------------------------------------------------------------
*/

export async function getInvestorStats(req, res) {
  try {
    /*
    |--------------------------------------------------------------------------
    | Only count successfully completed investments
    |--------------------------------------------------------------------------
    |
    | PENDING investments and unsuccessful payment attempts
    | should not appear as actual invested money.
    |
    */

    const investments = await Investment.find({
      investor: req.user._id,
      status: "CONFIRMED",
      paymentStatus: "CAPTURED",
    }).select(
      "amount businessIdea"
    );

    /*
    |--------------------------------------------------------------------------
    | TOTAL INVESTED
    |--------------------------------------------------------------------------
    */

    const totalInvested =
      investments.reduce(
        (total, investment) => {
          return (
            total +
            Number(investment.amount || 0)
          );
        },
        0
      );

    /*
    |--------------------------------------------------------------------------
    | NUMBER OF CONFIRMED INVESTMENTS
    |--------------------------------------------------------------------------
    */

    const investmentCount =
      investments.length;

    /*
    |--------------------------------------------------------------------------
    | PORTFOLIO VALUE
    |--------------------------------------------------------------------------
    |
    | For the current version of CONNECTFUND,
    | portfolio value represents the confirmed
    | capital invested.
    |
    | Later we can introduce proper startup
    | valuation / ownership / return calculations.
    |
    */

    const portfolioValue =
      totalInvested;

    return res.status(200).json({
      stats: {
        totalInvested,
        investmentCount,
        portfolioValue,
      },
    });
  } catch (error) {
    console.error(
      "Get investor stats error:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to load investor statistics.",
    });
  }
}