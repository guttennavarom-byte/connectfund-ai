import "dotenv/config";

import express from "express";

import cors from "cors";

import helmet from "helmet";

import morgan from "morgan";

import rateLimit from "express-rate-limit";

import { connectDB } from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";

import ideaRoutes from "./routes/ideaRoutes.js";

import chatbotRoutes from "./routes/chatbotRoutes.js";

import paymentRoutes from "./routes/paymentRoutes.js";

import investmentRoutes from "./routes/investmentRoutes.js";

import webhookRoutes from "./routes/webhookRoutes.js";

import verificationRoutes from "./routes/verificationRoutes.js";

import adminRoutes from "./routes/adminRoutes.js";

import notificationRoutes from "./routes/notificationRoutes.js";

import savedIdeaRoutes from "./routes/savedIdeaRoutes.js";

import investmentAnalysisRoutes from "./routes/investmentAnalysisRoutes.js";


import proposalRoutes from "./routes/proposalRoutes.js";

const app = express();

const PORT =
  process.env.PORT || 5000;


// ======================================
// SECURITY
// ======================================

app.use(
  helmet()
);



// ======================================
// CORS
// ======================================

app.use(
  cors({

    origin:
      process.env.CLIENT_URL ||
      "http://localhost:5173",

    credentials: true

  })
);


// ======================================
// BODY PARSER
// ======================================

app.use(
  express.json({
    limit: "1mb"
  })
);

app.use(
  express.urlencoded({
    extended: true
  })
);


// ======================================
// LOGGING
// ======================================

app.use(
  morgan("dev")
);
app.use("/api/webhooks", webhookRoutes);
app.use(express.json());
// ======================================
// RATE LIMIT
// ======================================

app.use(

  "/api",

  rateLimit({

    windowMs:
      15 * 60 * 1000,

    limit: 300,

    standardHeaders: true,

    legacyHeaders: false

  })

);


// ======================================
// HEALTH CHECK
// ======================================

app.get(
  "/api/health",
  (req, res) => {

    res.json({

      status: "ok",

      service:
        "CONNECTFUND API",

      message:
        "Server is running successfully."

    });

  }
);


// ======================================
// ROUTES
// ======================================

app.use(
  "/api/auth",
  authRoutes
);


app.use(
  "/api/ideas",
  ideaRoutes
);

app.use(
  "/api/chatbot",
  chatbotRoutes
);

app.use("/api/payments", paymentRoutes);

app.use(
  "/api/investments",
  investmentRoutes
);

app.use(
  "/api/verification",
  verificationRoutes
);
app.use("/api/admin", adminRoutes);

app.use("/api/notifications", notificationRoutes);

app.use("/api/proposals", proposalRoutes);

app.use("/api/saved-ideas", savedIdeaRoutes);

app.use(
  "/api/investment-analysis",
  investmentAnalysisRoutes
);

// ======================================
// 404
// ======================================

app.use(
  (req, res) => {

    res.status(404).json({

      message:
        "Route not found."

    });

  }
);


// ======================================
// ERROR HANDLER
// ======================================

app.use(
  (
    error,
    req,
    res,
    next
  ) => {

    console.error(
      "Server error:",
      error
    );

    res.status(500).json({

      message:
        "Internal server error."

    });

  }
);


// ======================================
// START SERVER
// ======================================

async function startServer() {

  try {

    await connectDB();


    app.listen(
      PORT,
      () => {

        console.log("");
        console.log(
          "================================="
        );

        console.log(
          "      CONNECTFUND SERVER"
        );

        console.log(
          "================================="
        );

        console.log(
          `Server: http://localhost:${PORT}`
        );

        console.log(
          `Health: http://localhost:${PORT}/api/health`
        );

        console.log(
          "================================="
        );

      }
    );


  } catch (error) {

    console.error(
      "Failed to start server:"
    );

    console.error(
      error.message
    );

    process.exit(1);

  }

}


startServer();