import express from "express";

import {
  getInvestorInvestments,
  getEntrepreneurInvestments,
  getInvestmentById,
  getInvestorStats,
} from "../controllers/investmentController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();


/*
|--------------------------------------------------------------------------
| INVESTOR DEAL HISTORY
|--------------------------------------------------------------------------
*/

router.get(
  "/investor",
  protect,
  getInvestorInvestments
);


/*
|--------------------------------------------------------------------------
| INVESTOR DASHBOARD STATS
|--------------------------------------------------------------------------
*/

router.get(
  "/investor/stats",
  protect,
  getInvestorStats
);


/*
|--------------------------------------------------------------------------
| ENTREPRENEUR DEAL HISTORY
|--------------------------------------------------------------------------
*/

router.get(
  "/entrepreneur",
  protect,
  getEntrepreneurInvestments
);


/*
|--------------------------------------------------------------------------
| SINGLE INVESTMENT / DEAL
|--------------------------------------------------------------------------
*/

router.get(
  "/:id",
  protect,
  getInvestmentById
);


export default router;