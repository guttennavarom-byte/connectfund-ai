import express from "express";

import {
  createInvestmentOrder,
  verifyInvestmentPayment,
} from "../controllers/paymentController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();


/*
|--------------------------------------------------------------------------
| Create Razorpay Order
|--------------------------------------------------------------------------
*/

router.post(
  "/create-order",
  protect,
  createInvestmentOrder
);


/*
|--------------------------------------------------------------------------
| Verify Razorpay Payment
|--------------------------------------------------------------------------
*/

router.post(
  "/verify",
  protect,
  verifyInvestmentPayment
);


export default router;