import UserModel from "../models/userModel.js";

const SENSITIVE_FIELDS =
  "-password -verifyOtp -verifyOtpExpiresAt -resetOtp -resetOtpExpires";

// Get Logged-in User's Data
export const getMe = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    return res.json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update User Details
export const updateUser = async (req, res) => {
  try {
    const userId = req.user._id;
    const updateData = {};

    if (typeof req.body.fName === "string" && req.body.fName.trim()) {
      updateData.fName = req.body.fName.trim();
    }
    if (typeof req.body.lName === "string" && req.body.lName.trim()) {
      updateData.lName = req.body.lName.trim();
    }
    if (typeof req.body.email === "string" && req.body.email.trim()) {
      updateData.email = req.body.email.trim().toLowerCase();
    }
    if (typeof req.body.phone === "string" && req.body.phone.trim()) {
      updateData.phone = req.body.phone.trim();
    }
    if (
      typeof req.body.profilePic === "string" &&
      /^https?:\/\//i.test(req.body.profilePic.trim())
    ) {
      updateData.profilePic = req.body.profilePic.trim();
    }

    if (Object.keys(updateData).length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No valid fields to update." });
    }

    const updatedUser = await UserModel.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .select(SENSITIVE_FIELDS)
      .lean();

    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.json({
      success: true,
      message: "Profile updated successfully!",
      user: updatedUser,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "Email is already in use." });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Upload profile picture
export const uploadProfilePic = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded." });
    }

    const userId = req.user._id;
    const profilePicUrl = req.file.path;

    const updatedUser = await UserModel.findByIdAndUpdate(
      userId,
      { profilePic: profilePicUrl },
      { new: true }
    )
      .select(SENSITIVE_FIELDS)
      .lean();

    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.json({
      success: true,
      message: "Profile picture updated!",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Profile picture upload error:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Error uploading image." });
  }
};
