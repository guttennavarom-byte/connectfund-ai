import Razorpay from "razorpay";

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

if (!keyId) {
  throw new Error(
    "RAZORPAY_KEY_ID is missing. Check server/.env"
  );
}

if (!keySecret) {
  throw new Error(
    "RAZORPAY_KEY_SECRET is missing. Check server/.env"
  );
}

const razorpay = new Razorpay({
  key_id: keyId,
  key_secret: keySecret,
});

export default razorpay;