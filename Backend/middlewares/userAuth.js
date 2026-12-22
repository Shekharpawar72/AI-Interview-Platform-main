import jwt from "jsonwebtoken";
import UserModel from "../models/userModel.js";

const SENSITIVE_USER_FIELDS =
  "-password -verifyOtp -verifyOtpExpiresAt -resetOtp -resetOtpExpires";

const authMiddleware = async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized, no token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded?.id) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized, invalid token" });
    }

    const user = await UserModel.findById(decoded.id)
      .select(SENSITIVE_USER_FIELDS)
      .lean();

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User not found." });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth error:", error.message);
    return res
      .status(401)
      .json({ success: false, message: "Not authorized, token failed" });
  }
};

export default authMiddleware;
