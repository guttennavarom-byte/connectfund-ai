import { GoogleGenAI } from "@google/genai";

/*
|--------------------------------------------------------------------------
| GEMINI CLIENT
|--------------------------------------------------------------------------
*/

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

/*
|--------------------------------------------------------------------------
| GEMINI MODEL FALLBACK ORDER
|--------------------------------------------------------------------------
|
| If one model is temporarily unavailable, the service automatically
| tries the next available model.
|
*/

const GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
];

/*
|--------------------------------------------------------------------------
| INVESTMENT ANALYSIS SCHEMA
|--------------------------------------------------------------------------
*/

const investmentAnalysisSchema = {
  type: "object",

  properties: {
    overallScore: {
      type: "integer",
      description:
        "Overall opportunity analysis score from 0 to 100.",
    },

    businessFitScore: {
      type: "integer",
      description:
        "How well the business appears to fit a potential investor based on the supplied investor information, from 0 to 100.",
    },

    marketPotentialScore: {
      type: "integer",
      description:
        "Estimated market potential based only on the information supplied, from 0 to 100.",
    },

    investmentCompatibilityScore: {
      type: "integer",
      description:
        "Compatibility between the investment requirement and investor budget/preferences, from 0 to 100.",
    },

    riskScore: {
      type: "integer",
      description:
        "Risk indicator from 0 to 100, where higher means more risk indicators are present.",
    },

    summary: {
      type: "string",
      description:
        "A concise neutral summary of the business opportunity.",
    },

    businessStageAnalysis: {
      type: "string",
      description:
        "Analysis of the startup's current business stage and what that means for an investor.",
    },

    fundingAnalysis: {
      type: "string",
      description:
        "Analysis of the funding requirement, minimum investment and equity offered.",
    },

    marketAnalysis: {
      type: "string",
      description:
        "Analysis of the stated target market and business model using only supplied information.",
    },

    strengths: {
      type: "array",

      items: {
        type: "string",
      },

      description:
        "Potential strengths supported by the supplied opportunity information.",
    },

    risks: {
      type: "array",

      items: {
        type: "string",
      },

      description:
        "Potential risks or uncertainties supported by the supplied opportunity information.",
    },

    questionsForEntrepreneur: {
      type: "array",

      items: {
        type: "string",
      },

      description:
        "Important questions an investor could ask the entrepreneur before making a decision.",
    },

    dueDiligenceSuggestions: {
      type: "array",

      items: {
        type: "string",
      },

      description:
        "Practical due diligence areas the investor should independently verify.",
    },

    disclaimer: {
      type: "string",
      description:
        "Short disclaimer explaining that this is AI-generated informational analysis and not financial advice or a guarantee of returns.",
    },
  },

  required: [
    "overallScore",
    "businessFitScore",
    "marketPotentialScore",
    "investmentCompatibilityScore",
    "riskScore",
    "summary",
    "businessStageAnalysis",
    "fundingAnalysis",
    "marketAnalysis",
    "strengths",
    "risks",
    "questionsForEntrepreneur",
    "dueDiligenceSuggestions",
    "disclaimer",
  ],
};

/*
|--------------------------------------------------------------------------
| NORMALIZE SCORE
|--------------------------------------------------------------------------
*/

function normalizeScore(value) {
  const number = Number(value);

  if (Number.isNaN(number)) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(0, Math.round(number))
  );
}

/*
|--------------------------------------------------------------------------
| SLEEP
|--------------------------------------------------------------------------
*/

function sleep(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

/*
|--------------------------------------------------------------------------
| CHECK TEMPORARY GEMINI ERROR
|--------------------------------------------------------------------------
*/

function isTemporaryGeminiError(error) {
  const status = Number(error?.status);

  return (
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504
  );
}

/*
|--------------------------------------------------------------------------
| ANALYZE INVESTMENT OPPORTUNITY
|--------------------------------------------------------------------------
*/

export async function analyzeInvestmentOpportunity({
  idea,
  investor = null,
}) {
  try {
    /*
    |--------------------------------------------------------------------------
    | BASIC VALIDATION
    |--------------------------------------------------------------------------
    */

    if (!idea) {
      throw new Error(
        "Business idea data is required for AI analysis."
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      throw new Error(
        "GEMINI_API_KEY is not configured."
      );
    }

    /*
    |--------------------------------------------------------------------------
    | INVESTOR INFORMATION
    |--------------------------------------------------------------------------
    */

    const investorInformation = investor
      ? {
          name:
            investor.name || "",

          role:
            investor.role || "",

          location:
            investor.location || null,

          investmentBudget:
            investor.investmentBudget ??
            investor.budget ??
            null,

          interests:
            investor.interests || [],

          preferredCategories:
            investor.preferredCategories || [],

          preferredStages:
            investor.preferredStages || [],
        }
      : null;

    /*
    |--------------------------------------------------------------------------
    | BUSINESS INFORMATION
    |--------------------------------------------------------------------------
    */

    const businessInformation = {
      title:
        idea.title || "",

      companyName:
        idea.companyName || "",

      description:
        idea.description || "",

      category:
        idea.category || "",

      subCategory:
        idea.subCategory || "",

      businessStage:
        idea.businessStage || "",

      fundingRequired:
        Number(
          idea.fundingRequired || 0
        ),

      amountRaised:
        Number(
          idea.amountRaised || 0
        ),

      minimumInvestment:
        Number(
          idea.minimumInvestment || 0
        ),

      equityOffered:
        Number(
          idea.equityOffered || 0
        ),

      city:
        idea.city || "",

      state:
        idea.state || "",

      country:
        idea.country || "India",

      businessModel:
        idea.businessModel || "",

      targetMarket:
        idea.targetMarket || "",

      verificationStatus:
        idea.verificationStatus || "",

      fundingStatus:
        idea.fundingStatus || "",
    };

    /*
    |--------------------------------------------------------------------------
    | PROMPT
    |--------------------------------------------------------------------------
    */

    const prompt = `
You are the investment-analysis assistant for CONNECTFUND.

Your task is to provide a neutral, evidence-based preliminary analysis
of a startup/business opportunity using ONLY the information supplied
below.

IMPORTANT RULES:

1. Do not guarantee investment returns.
2. Do not claim that the business will succeed or fail.
3. Do not invent financial data, market size, revenue, customers,
   competitors, traction, valuation or other facts that were not supplied.
4. Clearly identify uncertainty when important information is missing.
5. Treat all scores as analytical indicators, NOT predictions of profit.
6. Do not provide personalized financial advice.
7. Do not tell the investor "invest", "do not invest", "buy", or "avoid".
8. Instead, explain factors the investor should investigate.
9. Higher riskScore means MORE risk indicators.
10. All other scores should be from 0 to 100 where higher means
    stronger compatibility/characteristics based on supplied information.
11. If investor information is missing, do not assume it.
12. If a claim cannot be supported by the supplied information,
    mention that it requires independent verification.

BUSINESS OPPORTUNITY:

${JSON.stringify(
  businessInformation,
  null,
  2
)}

INVESTOR INFORMATION:

${JSON.stringify(
  investorInformation,
  null,
  2
)}

Analyze the opportunity and return the requested structured JSON.

The analysis should cover:

- Overall opportunity characteristics
- Business stage
- Funding requirement
- Minimum investment
- Equity offered
- Business model
- Target market
- Location
- Investor compatibility when investor information exists
- Potential strengths
- Potential risks
- Missing information
- Questions an investor should ask
- Due diligence areas that should be independently verified

Remember:

This is an informational AI analysis for CONNECTFUND.

It is NOT financial advice and does NOT guarantee investment returns.
`;

    /*
    |--------------------------------------------------------------------------
    | GEMINI CONFIG
    |--------------------------------------------------------------------------
    */

    const geminiConfig = {
      responseMimeType:
        "application/json",

      responseSchema:
        investmentAnalysisSchema,

      systemInstruction: `
You are CONNECTFUND's neutral startup
investment-analysis assistant.

Analyze supplied startup information
without inventing facts.

Do not provide financial advice.
Do not guarantee returns.
Do not recommend or reject an investment.

Focus on:

- business characteristics
- funding compatibility
- equity
- business stage
- market information supplied
- potential strengths
- risks
- uncertainties
- questions
- due diligence

All scores must be between 0 and 100.
      `,
    };

    /*
    |--------------------------------------------------------------------------
    | GEMINI MODEL FALLBACK
    |--------------------------------------------------------------------------
    */

    let response = null;
    let successfulModel = null;
    let lastError = null;

    console.log("");
    console.log(
      "=============================================="
    );
    console.log(
      "CONNECTFUND AI INVESTMENT ANALYSIS"
    );
    console.log(
      "=============================================="
    );

    console.log(
      "Available Gemini models:",
      GEMINI_MODELS
    );

    console.log(
      "API key configured:",
      !!process.env.GEMINI_API_KEY
    );

    /*
    |--------------------------------------------------------------------------
    | TRY EACH MODEL
    |--------------------------------------------------------------------------
    */

    for (
      let modelIndex = 0;
      modelIndex < GEMINI_MODELS.length;
      modelIndex++
    ) {
      const model =
        GEMINI_MODELS[modelIndex];

      console.log("");
      console.log(
        `Trying Gemini model ${modelIndex + 1}/${GEMINI_MODELS.length}: ${model}`
      );

      /*
      |--------------------------------------------------------------------------
      | EACH MODEL GETS UP TO 2 ATTEMPTS
      |--------------------------------------------------------------------------
      */

      const attemptsPerModel = 2;

      for (
        let attempt = 1;
        attempt <= attemptsPerModel;
        attempt++
      ) {
        try {
          console.log(
            `Attempt ${attempt}/${attemptsPerModel} using ${model}`
          );

          response =
            await ai.models.generateContent({
              model:
                model,

              contents:
                prompt,

              config:
                geminiConfig,
            });

          successfulModel =
            model;

          console.log("");
          console.log(
            "=============================================="
          );

          console.log(
            "GEMINI ANALYSIS SUCCESS"
          );

          console.log(
            "Successful model:",
            successfulModel
          );

          console.log(
            "=============================================="
          );

          break;

        } catch (geminiError) {
          lastError =
            geminiError;

          console.error("");
          console.error(
            `Gemini ${model} attempt ${attempt} failed`
          );

          console.error(
            "Status:",
            geminiError?.status
          );

          console.error(
            "Code:",
            geminiError?.code
          );

          console.error(
            "Message:",
            geminiError?.message
          );

          /*
          |--------------------------------------------------------------------------
          | NON-TEMPORARY ERROR
          |--------------------------------------------------------------------------
          */

          if (
            !isTemporaryGeminiError(
              geminiError
            )
          ) {
            console.error(
              "This is not a temporary Gemini error."
            );

            throw geminiError;
          }

          /*
          |--------------------------------------------------------------------------
          | RETRY SAME MODEL
          |--------------------------------------------------------------------------
          */

          if (
            attempt <
            attemptsPerModel
          ) {
            const delay =
              attempt === 1
                ? 2000
                : 5000;

            console.log(
              `Temporary Gemini error. Retrying ${model} in ${delay / 1000} seconds...`
            );

            await sleep(
              delay
            );
          }
        }
      }

      /*
      |--------------------------------------------------------------------------
      | SUCCESS - STOP MODEL LOOP
      |--------------------------------------------------------------------------
      */

      if (response) {
        break;
      }

      /*
      |--------------------------------------------------------------------------
      | MOVE TO NEXT MODEL
      |--------------------------------------------------------------------------
      */

      if (
        modelIndex <
        GEMINI_MODELS.length - 1
      ) {
        console.log("");
        console.log(
          `Model ${model} unavailable.`
        );

        console.log(
          `Switching to ${GEMINI_MODELS[modelIndex + 1]}...`
        );

        await sleep(1500);
      }
    }

    /*
    |--------------------------------------------------------------------------
    | ALL MODELS FAILED
    |--------------------------------------------------------------------------
    */

    if (!response) {
      console.error("");
      console.error(
        "=============================================="
      );

      console.error(
        "ALL GEMINI MODELS FAILED"
      );

      console.error(
        "=============================================="
      );

      console.error(
        lastError
      );

      console.error(
        "=============================================="
      );

      throw lastError ||
        new Error(
          "All Gemini models are currently unavailable."
        );
    }

    /*
    |--------------------------------------------------------------------------
    | READ RESPONSE
    |--------------------------------------------------------------------------
    */

    const rawText =
      response?.text?.trim?.() || "";

    console.log(
      "Gemini response length:",
      rawText.length
    );

    if (!rawText) {
      throw new Error(
        "Gemini returned an empty analysis."
      );
    }

    /*
    |--------------------------------------------------------------------------
    | PARSE JSON
    |--------------------------------------------------------------------------
    */

    let analysis;

    try {
      analysis =
        JSON.parse(
          rawText
        );

    } catch (parseError) {
      console.error(
        "Gemini JSON parsing error:",
        parseError
      );

      console.error(
        "Raw Gemini response:",
        rawText
      );

      throw new Error(
        "Gemini returned invalid analysis data."
      );
    }

    /*
    |--------------------------------------------------------------------------
    | NORMALIZE SCORES
    |--------------------------------------------------------------------------
    */

    analysis.overallScore =
      normalizeScore(
        analysis.overallScore
      );

    analysis.businessFitScore =
      normalizeScore(
        analysis.businessFitScore
      );

    analysis.marketPotentialScore =
      normalizeScore(
        analysis.marketPotentialScore
      );

    analysis.investmentCompatibilityScore =
      normalizeScore(
        analysis.investmentCompatibilityScore
      );

    analysis.riskScore =
      normalizeScore(
        analysis.riskScore
      );

    /*
    |--------------------------------------------------------------------------
    | ENSURE ARRAYS
    |--------------------------------------------------------------------------
    */

    analysis.strengths =
      Array.isArray(
        analysis.strengths
      )
        ? analysis.strengths
        : [];

    analysis.risks =
      Array.isArray(
        analysis.risks
      )
        ? analysis.risks
        : [];

    analysis.questionsForEntrepreneur =
      Array.isArray(
        analysis.questionsForEntrepreneur
      )
        ? analysis.questionsForEntrepreneur
        : [];

    analysis.dueDiligenceSuggestions =
      Array.isArray(
        analysis.dueDiligenceSuggestions
      )
        ? analysis.dueDiligenceSuggestions
        : [];

    /*
    |--------------------------------------------------------------------------
    | DEFAULT TEXT
    |--------------------------------------------------------------------------
    */

    analysis.summary =
      analysis.summary ||
      "No summary was returned.";

    analysis.businessStageAnalysis =
      analysis.businessStageAnalysis ||
      "Business-stage analysis was not returned.";

    analysis.fundingAnalysis =
      analysis.fundingAnalysis ||
      "Funding analysis was not returned.";

    analysis.marketAnalysis =
      analysis.marketAnalysis ||
      "Market analysis was not returned.";

    analysis.disclaimer =
      analysis.disclaimer ||
      "This is AI-generated informational analysis only. It is not financial advice and does not guarantee investment returns.";

    /*
    |--------------------------------------------------------------------------
    | FINAL RESULT
    |--------------------------------------------------------------------------
    */

    return {
      ...analysis,

      generatedAt:
        new Date().toISOString(),

      model:
        successfulModel,
    };

  } catch (error) {
    /*
    |--------------------------------------------------------------------------
    | FINAL ERROR
    |--------------------------------------------------------------------------
    */

    console.error("");
    console.error(
      "=============================================="
    );

    console.error(
      "INVESTMENT ANALYSIS SERVICE ERROR"
    );

    console.error(
      "=============================================="
    );

    console.error(
      "Message:",
      error?.message
    );

    console.error(
      "Status:",
      error?.status
    );

    console.error(
      "Code:",
      error?.code
    );

    console.error(
      "Name:",
      error?.name
    );

    console.error(
      "Full error:",
      error
    );

    console.error(
      "=============================================="
    );

    throw error;
  }
}