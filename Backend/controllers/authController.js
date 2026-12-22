import crypto from "node:crypto";
import UserModel from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import transporter from "../config/nodemailer.js";

const isCrossSiteCookieEnv = () =>
  process.env.NODE_ENV === "production" || process.env.RENDER === "true";

const getCookieOptions = () => {
  const crossSite = isCrossSiteCookieEnv();
  return {
    httpOnly: true,
    secure: crossSite,
    sameSite: crossSite ? "none" : "lax",
  };
};

const sanitizeUser = (user) => ({
  _id: user._id,
  fName: user.fName,
  lName: user.lName,
  email: user.email,
  phone: user.phone,
  profilePic: user.profilePic || "",
  isAccountVerified: Boolean(user.isAccountVerified),
});

const generateOtp = () => String(crypto.randomInt(100000, 1000000));

export const signup = async (req, res) => {
  const { fName, lName, email, phone, password } = req.body;

  if (!fName || !lName || !email || !password || !phone) {
    return res.status(400).json({ success: false, message: "Missing Details" });
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  try {
    const existingUser = await UserModel.findOne({ email: normalizedEmail })
      .select("_id")
      .lean();
    if (existingUser) {
      return res
        .status(409)
        .json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    const user = await UserModel.create({
      fName: String(fName).trim(),
      lName: String(lName).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      password: hashedPassword,
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Send welcome email asynchronously so SMTP latency never blocks signup
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: normalizedEmail,
      subject: "Welcome To AI-Interview Preparation Platform",
      text: `Welcome to our Website. Your account has been created with email id: ${normalizedEmail}`,
    };
    transporter.sendMail(mailOptions).catch((mailError) => {
      console.error("Failed to send welcome email:", mailError.message);
    });

    return res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "User already exists" });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const signin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Email and password are required" });
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  try {
    const user = await UserModel.findOne({ email: normalizedEmail })
      .select("fName lName email phone password profilePic isAccountVerified")
      .lean();

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const logout = async (_req, res) => {
  try {
    res.clearCookie("token", getCookieOptions());
    return res.json({ success: true, message: "Logged Out" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Send Verification OTP to authenticated user's Email
export const sendVerifyOtp = async (req, res) => {
  try {
    const userId = req.user?._id;
    const user = await UserModel.findById(userId);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (user.isAccountVerified) {
      return res
        .status(400)
        .json({ success: false, message: "Account already verified" });
    }

    const otp = generateOtp();
    user.verifyOtp = otp;
    user.verifyOtpExpiresAt = Date.now() + 24 * 60 * 60 * 1000;
    await user.save();

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Account Verification OTP",
      text: `Your OTP is ${otp}. Verify your account using this OTP.`,
    };
    await transporter.sendMail(mailOptions);

    return res.json({
      success: true,
      message: "Verification OTP sent to email",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyEmail = async (req, res) => {
  const { userId, otp } = req.body;

  if (!userId || !otp) {
    return res
      .status(400)
      .json({ success: false, message: "Missing details" });
  }

  try {
    const user = await UserModel.findById(userId);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (!user.verifyOtp || user.verifyOtp !== String(otp).trim()) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    if (!user.verifyOtpExpiresAt || user.verifyOtpExpiresAt < Date.now()) {
      return res.status(400).json({ success: false, message: "OTP expired" });
    }

    user.isAccountVerified = true;
    user.verifyOtp = "";
    user.verifyOtpExpiresAt = 0;
    await user.save();

    return res.json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Is user Authenticated
export const isAuthenticated = async (_req, res) => {
  return res.json({ success: true });
};

export const sendResetOtp = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res
      .status(400)
      .json({ success: false, message: "Email is required" });
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  try {
    const user = await UserModel.findOne({ email: normalizedEmail });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const otp = generateOtp();
    user.resetOtp = otp;
    user.resetOtpExpires = Date.now() + 15 * 60 * 1000; // 15 minutes expiry
    await user.save();

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Password Reset OTP",
      text: `Your password reset OTP is ${otp}. It expires in 15 minutes.`,
    };
    await transporter.sendMail(mailOptions);

    return res.json({ success: true, message: "OTP sent to your email" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Reset Password
export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "Email, OTP, and new password are required",
    });
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  try {
    const user = await UserModel.findOne({ email: normalizedEmail });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (!user.resetOtp || user.resetOtp !== String(otp).trim()) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    if (!user.resetOtpExpires || user.resetOtpExpires < Date.now()) {
      return res.status(400).json({ success: false, message: "OTP expired" });
    }

    user.password = await bcrypt.hash(String(newPassword), 10);
    user.resetOtp = "";
    user.resetOtpExpires = 0;
    await user.save();

    return res.json({
      success: true,
      message: "Password has been reset successfully",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
