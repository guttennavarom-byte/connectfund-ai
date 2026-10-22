import crypto from "crypto";
import Investment from "../models/Investment.js";
import BusinessIdea from "../models/BusinessIdea.js";

function verifyWebhookSignature(rawBody, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!secret) {
    throw new Error("RAZORPAY_WEBHOOK_SECRET is missing.");
  }

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(signature)
  );
}

async function handlePaymentCaptured(payment) {
  const orderId = payment.order_id;
  const paymentId = payment.id;

  if (!orderId || !paymentId) {
    return;
  }

  const investment = await Investment.findOne({
    razorpayOrderId: orderId,
  });

  if (!investment) {
    console.log("Webhook: Investment not found for order:", orderId);
    return;
  }

  // Already processed
  if (investment.status === "CONFIRMED") {
    console.log("Webhook: Investment already confirmed:", investment._id);
    return;
  }

  // Make sure payment amount matches investment amount
  const expectedAmount = Math.round(investment.amount * 100);

  if (payment.amount !== expectedAmount) {
    console.error(
      "Webhook: Payment amount mismatch",
      {
        paymentAmount: payment.amount,
        expectedAmount,
        investmentId: investment._id,
      }
    );

    return;
  }

  // Update investment
  investment.razorpayPaymentId = paymentId;
  investment.status = "CONFIRMED";
  investment.paymentStatus = "CAPTURED";

  await investment.save();

  // Update startup funding
  const idea = await BusinessIdea.findById(investment.businessIdea);

  if (!idea) {
    console.error(
      "Webhook: Business idea not found:",
      investment.businessIdea
    );
    return;
  }

  // Only add amount once
  const alreadyCounted = idea.amountRaised >= investment.amount;

  if (!alreadyCounted) {
    idea.amountRaised += investment.amount;
  }

  console.log("Funding calculation:", {
  ideaId: idea._id,
  amountRaised: idea.amountRaised,
  fundingRequired: idea.fundingRequired,
  fundingStatus: idea.fundingStatus,
  remaining:
    Number(idea.fundingRequired) -
    Number(idea.amountRaised),
});

  // Prevent amountRaised from exceeding required funding
  if (idea.amountRaised >= idea.fundingRequired) {
    idea.amountRaised = idea.fundingRequired;
    idea.fundingStatus = "FUNDED";
  }

  await idea.save();

  console.log(
    `Webhook: Payment captured successfully for investment ${investment._id}`
  );
}

async function handlePaymentFailed(payment) {
  const orderId = payment.order_id;

  if (!orderId) {
    return;
  }

  const investment = await Investment.findOne({
    razorpayOrderId: orderId,
  });

  if (!investment) {
    console.log(
      "Webhook: Investment not found for failed payment:",
      orderId
    );
    return;
  }

  // Don't overwrite a confirmed investment
  if (investment.status === "CONFIRMED") {
    return;
  }

  investment.paymentStatus = "FAILED";
  investment.status = "CANCELLED";

  await investment.save();

  console.log(
    `Webhook: Payment failed for investment ${investment._id}`
  );
}

async function handleRefund(payment) {
  const paymentId = payment.id;

  if (!paymentId) {
    return;
  }

  const investment = await Investment.findOne({
    razorpayPaymentId: paymentId,
  });

  if (!investment) {
    console.log(
      "Webhook: Investment not found for refund:",
      paymentId
    );
    return;
  }

  investment.status = "REFUNDED";
  investment.paymentStatus = "REFUNDED";

  await investment.save();

  // Return the investment amount back to available funding
  const idea = await BusinessIdea.findById(investment.businessIdea);

  if (idea) {
    idea.amountRaised = Math.max(
      0,
      idea.amountRaised - investment.amount
    );

    if (idea.amountRaised < idea.fundingRequired) {
      idea.fundingStatus = "OPEN";
    }

    await idea.save();
  }

  console.log(
    `Webhook: Refund processed for investment ${investment._id}`
  );
}

export async function razorpayWebhook(req, res) {
  try {
    const signature = req.headers["x-razorpay-signature"];

    if (!signature) {
      return res.status(400).json({
        message: "Missing Razorpay webhook signature.",
      });
    }

    const isValid = verifyWebhookSignature(
      req.body,
      signature
    );

    if (!isValid) {
      return res.status(400).json({
        message: "Invalid Razorpay webhook signature.",
      });
    }

    const event = JSON.parse(req.body.toString("utf8"));

    console.log("=================================");
    console.log("Razorpay webhook received:", event.event);
    console.log("=================================");

    switch (event.event) {
      case "payment.captured":
        await handlePaymentCaptured(
          event.payload.payment.entity
        );
        break;

      case "payment.failed":
        await handlePaymentFailed(
          event.payload.payment.entity
        );
        break;

      case "refund.created":
      case "refund.processed":
        await handleRefund(
          event.payload.payment.entity
        );
        break;

      default:
        console.log(
          "Webhook event ignored:",
          event.event
        );
    }

    return res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.error("Razorpay webhook error:");
    console.error(error);

    return res.status(500).json({
      message: "Webhook processing failed.",
    });
  }
}