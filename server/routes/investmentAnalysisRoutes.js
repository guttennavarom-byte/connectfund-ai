import express from "express";

import {
  analyzeInvestment,
} from "../controllers/investmentAnalysisController.js";

import { protect } from "../middleware/authMiddleware.js";

const router =
  express.Router();


/*
|--------------------------------------------------------------------------
| AI INVESTMENT ANALYSIS
|--------------------------------------------------------------------------
|
| POST /api/investment-analysis/:ideaId
|
*/

router.post(
  "/:ideaId",
  protect,
  analyzeInvestment
);


export default router;