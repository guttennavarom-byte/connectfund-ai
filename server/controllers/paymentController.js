import crypto from "crypto";

import razorpay from "../services/razorpayService.js";
import Investment from "../models/Investment.js";
import BusinessIdea from "../models/BusinessIdea.js";

import { createNotification } from "./notificationController.js";


/*
|--------------------------------------------------------------------------
| CREATE INVESTMENT ORDER
|--------------------------------------------------------------------------
*/

export async function createInvestmentOrder(req, res) {
  try {
    const { ideaId, amount } = req.body;

    if (!ideaId || amount === undefined) {
      return res.status(400).json({
        message: "Idea ID and investment amount are required.",
      });
    }

    const investmentAmount = Number(amount);

    if (
      !Number.isFinite(investmentAmount) ||
      investmentAmount <= 0
    ) {
      return res.status(400).json({
        message: "Investment amount must be a valid positive number.",
      });
    }

    const idea = await BusinessIdea.findById(ideaId);

    if (!idea) {
      return res.status(404).json({
        message: "Business idea not found.",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | SECURITY CHECKS
    |--------------------------------------------------------------------------
    */

    if (idea.verificationStatus !== "VERIFIED") {
      return res.status(400).json({
        message:
          "This business idea has not been verified for investment yet.",
      });
    }

    if (idea.fundingStatus !== "OPEN") {
      return res.status(400).json({
        message: "This funding opportunity is no longer open.",
      });
    }

    if (investmentAmount < idea.minimumInvestment) {
      return res.status(400).json({
        message: `Minimum investment is ₹${idea.minimumInvestment.toLocaleString(
          "en-IN"
        )}.`,
      });
    }

    const amountRaised = idea.amountRaised || 0;

    const remainingAmount =
      idea.fundingRequired - amountRaised;

    if (investmentAmount > remainingAmount) {
      return res.status(400).json({
        message: `Only ₹${remainingAmount.toLocaleString(
          "en-IN"
        )} is remaining for this funding round.`,
      });
    }


    /*
    |--------------------------------------------------------------------------
    | EQUITY CALCULATION
    |--------------------------------------------------------------------------
    */

    const equityPercentage =
      (investmentAmount / idea.fundingRequired) *
      idea.equityOffered;


    /*
    |--------------------------------------------------------------------------
    | CREATE RAZORPAY ORDER
    |--------------------------------------------------------------------------
    */

    const options = {
      amount: Math.round(investmentAmount * 100),
      currency: "INR",
      receipt: `cf_${Date.now()}`,

      notes: {
        ideaId: idea._id.toString(),
        investorId: req.user._id.toString(),
        entrepreneurId: idea.entrepreneur.toString(),
      },
    };

    const order = await razorpay.orders.create(options);


    /*
    |--------------------------------------------------------------------------
    | CREATE PENDING INVESTMENT
    |--------------------------------------------------------------------------
    */

    const investment = await Investment.create({
      investor: req.user._id,
      entrepreneur: idea.entrepreneur,
      businessIdea: idea._id,

      amount: investmentAmount,

      equityPercentage,

      razorpayOrderId: order.id,

      status: "PENDING",

      paymentStatus: "CREATED",
    });


    /*
    |--------------------------------------------------------------------------
    | NOTIFY ENTREPRENEUR
    |--------------------------------------------------------------------------
    |
    | The investment is currently PENDING because payment has
    | not been verified yet.
    |
    | This notification tells the entrepreneur that an investor
    | has started an investment process.
    |
    */

    try {
      await createNotification({
        recipient: idea.entrepreneur,
        sender: req.user._id,
        type: "NEW_INVESTMENT",
        title: "New investment started",
        message: `An investor has started an investment of ₹${investmentAmount.toLocaleString(
          "en-IN"
        )} in your business idea "${idea.title}".`,
        relatedIdea: idea._id,
        relatedInvestment: investment._id,
        actionUrl: `/investments/${investment._id}`,
      });
    } catch (notificationError) {
      console.error(
        "New investment notification error:",
        notificationError
      );

      /*
      |----------------------------------------------------------------------
      | IMPORTANT
      |----------------------------------------------------------------------
      |
      | Notification failure should NOT break the investment order.
      |
      */
    }


    /*
    |--------------------------------------------------------------------------
    | RESPONSE
    |--------------------------------------------------------------------------
    */

    return res.status(201).json({
      message: "Investment order created successfully.",

      investment: {
        id: investment._id,
        amount: investment.amount,
        equityPercentage:
          investment.equityPercentage,
        status: investment.status,
        paymentStatus:
          investment.paymentStatus,
      },

      razorpay: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });

  } catch (error) {
    console.error(
      "Create investment order error:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to create investment payment order.",
    });
  }
}


/*
|--------------------------------------------------------------------------
| VERIFY RAZORPAY PAYMENT
|--------------------------------------------------------------------------
*/

export async function verifyInvestmentPayment(req, res) {
  try {
    const {
      investmentId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;


    /*
    |--------------------------------------------------------------------------
    | BASIC VALIDATION
    |--------------------------------------------------------------------------
    */

    if (
      !investmentId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        message:
          "Payment verification details are incomplete.",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | FIND INVESTMENT
    |--------------------------------------------------------------------------
    */

    const investment =
      await Investment.findById(investmentId);

    if (!investment) {
      return res.status(404).json({
        message: "Investment record not found.",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | MAKE SURE INVESTMENT BELONGS TO LOGGED-IN USER
    |--------------------------------------------------------------------------
    */

    if (
      investment.investor.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          "You are not authorized to verify this investment.",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | IDEMPOTENCY
    |--------------------------------------------------------------------------
    */

    if (investment.status === "CONFIRMED") {
      return res.status(200).json({
        message:
          "This investment has already been confirmed.",
        investment,
      });
    }


    /*
    |--------------------------------------------------------------------------
    | ORDER ID CHECK
    |--------------------------------------------------------------------------
    */

    if (
      investment.razorpayOrderId !==
      razorpay_order_id
    ) {
      return res.status(400).json({
        message:
          "Razorpay order does not match our investment record.",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | VERIFY RAZORPAY SIGNATURE
    |--------------------------------------------------------------------------
    */

    const body =
      `${investment.razorpayOrderId}|${razorpay_payment_id}`;

    const expectedSignature =
      crypto
        .createHmac(
          "sha256",
          process.env.RAZORPAY_KEY_SECRET
        )
        .update(body)
        .digest("hex");


    /*
    |--------------------------------------------------------------------------
    | TIMING-SAFE SIGNATURE COMPARISON
    |--------------------------------------------------------------------------
    */

    const expectedBuffer =
      Buffer.from(expectedSignature, "utf8");

    const receivedBuffer =
      Buffer.from(razorpay_signature, "utf8");

    if (
      expectedBuffer.length !==
      receivedBuffer.length
    ) {
      return res.status(400).json({
        message: "Invalid payment signature.",
      });
    }

    const signatureValid =
      crypto.timingSafeEqual(
        expectedBuffer,
        receivedBuffer
      );

    if (!signatureValid) {
      return res.status(400).json({
        message: "Invalid payment signature.",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | FETCH PAYMENT FROM RAZORPAY
    |--------------------------------------------------------------------------
    |
    | We don't blindly trust the browser.
    |
    */

    const payment =
      await razorpay.payments.fetch(
        razorpay_payment_id
      );


    /*
    |--------------------------------------------------------------------------
    | CHECK PAYMENT ORDER
    |--------------------------------------------------------------------------
    */

    if (
      payment.order_id !==
      investment.razorpayOrderId
    ) {
      return res.status(400).json({
        message:
          "Payment does not belong to this investment order.",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | CHECK PAYMENT AMOUNT
    |--------------------------------------------------------------------------
    */

    const expectedAmount =
      Math.round(investment.amount * 100);

    if (Number(payment.amount) !== expectedAmount) {
      return res.status(400).json({
        message:
          "Payment amount does not match the investment amount.",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | CHECK PAYMENT STATUS
    |--------------------------------------------------------------------------
    */

    if (payment.status !== "captured") {
      return res.status(400).json({
        message:
          `Payment is not captured yet. Current status: ${payment.status}.`,
      });
    }


    /*
    |--------------------------------------------------------------------------
    | UPDATE INVESTMENT
    |--------------------------------------------------------------------------
    */

    investment.razorpayPaymentId =
      razorpay_payment_id;

    investment.razorpaySignature =
      razorpay_signature;

    investment.status = "CONFIRMED";

    investment.paymentStatus = "CAPTURED";

    await investment.save();


    /*
    |--------------------------------------------------------------------------
    | UPDATE BUSINESS IDEA FUNDING
    |--------------------------------------------------------------------------
    */

    const idea =
      await BusinessIdea.findById(
        investment.businessIdea
      );

    if (!idea) {
      return res.status(404).json({
        message:
          "Business idea associated with this investment was not found.",
      });
    }

    idea.amountRaised =
      (idea.amountRaised || 0) +
      investment.amount;


    /*
    |--------------------------------------------------------------------------
    | AUTOMATICALLY CLOSE FUNDING
    |--------------------------------------------------------------------------
    */

    console.log("Funding calculation:", {
  ideaId: idea._id,
  amountRaised: idea.amountRaised,
  fundingRequired: idea.fundingRequired,
  fundingStatus: idea.fundingStatus,
  remaining:
    Number(idea.fundingRequired) -
    Number(idea.amountRaised),
});

    if (
      idea.amountRaised >=
      idea.fundingRequired
    ) {
      idea.amountRaised =
        idea.fundingRequired;

      idea.fundingStatus = "FUNDED";
    }

    await idea.save();


    /*
    |--------------------------------------------------------------------------
    | NOTIFY INVESTOR
    |--------------------------------------------------------------------------
    */

    try {
      await createNotification({
        recipient: investment.investor,
        sender: investment.entrepreneur,
        type: "INVESTMENT_CONFIRMED",
        title: "Investment confirmed",
        message: `Your investment of ₹${investment.amount.toLocaleString(
          "en-IN"
        )} in "${idea.title}" has been successfully confirmed.`,
        relatedIdea: idea._id,
        relatedInvestment: investment._id,
        actionUrl: `/investments/${investment._id}`,
      });
    } catch (notificationError) {
      console.error(
        "Investment confirmation notification error:",
        notificationError
      );

      /*
      |----------------------------------------------------------------------
      | IMPORTANT
      |----------------------------------------------------------------------
      |
      | Notification failure should NOT make a successful payment
      | appear unsuccessful.
      |
      */
    }


    /*
    |--------------------------------------------------------------------------
    | SUCCESS
    |--------------------------------------------------------------------------
    */

    return res.status(200).json({
      message:
        "Investment payment verified successfully!",

      investment: {
        id: investment._id,
        amount: investment.amount,
        equityPercentage:
          investment.equityPercentage,
        status: investment.status,
        paymentStatus:
          investment.paymentStatus,
        razorpayPaymentId:
          investment.razorpayPaymentId,
      },

      funding: {
        amountRaised:
          idea.amountRaised,
        fundingRequired:
          idea.fundingRequired,
        fundingStatus:
          idea.fundingStatus,
      },
    });

  } catch (error) {
    console.error(
      "Payment verification error:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to verify the payment.",
    });
  }
}