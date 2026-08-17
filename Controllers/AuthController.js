const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const UserModel = require("../Models/User");
const ResultModel = require("../Models/TestResult");
const transporter = require("../Utils/transporter");
const sendOtpMail = require("../Utils/sendOtpMail");
const cloudinary = require("../Utils/cloudinary");
const otpStore = {};


const profile = async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id).select("role");
    res.status(200).json({ role: user.role });
  } catch (error) {
    //res.status(500).json({ error: "Failed to fetch profile" });

    res.status(500).json({ error: "Failed to fetch profile" })
  }
};

const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await UserModel.findOne({ email });
    if (existing) {
      return res
        .status(409)
        .json({ message: "User already exists", success: false });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000); // 6-digit OTP

    otpStore[email] = {
      otp: otp.toString(),
      userData: { name, email, password: hashedPassword },
      expires: Date.now() + 10 * 60 * 1000, // expires in 10 minutes
    };

    await sendOtpMail(email, otp);

    res.status(200).json({
      message: "OTP sent to your email. Please verify.",
      success: true,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", success: false });
  }
};

const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;
  const record = otpStore[email];

  if (!record) {
    return res
      .status(400)
      .json({ message: "No OTP found for this email", success: false });
  }

  if (Date.now() > record.expires) {
    delete otpStore[email];
    return res.status(400).json({ message: "OTP expired", success: false });
  }

  if (record.otp !== otp) {
    return res.status(400).json({ message: " OTP", success: false });
  }

  // Save user
  try {
    const userDatas = record.userData;
    const newUser = new UserModel(userDatas);
    await newUser.save();
    delete otpStore[email];

    res
      .status(201)
      .json({ message: "Signup verified successfully", success: true });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error. Please try again." });
  }
};

const resendOtp = async (req, res) => {
  const { email } = req.body;
  const existingOtpData = otpStore[email];
  if (!existingOtpData) {
    return res
      .status(400)
      .json({ message: "No OTP request found. Please register first." });
  }
  try {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    existingOtpData.otp = otp;
    existingOtpData.expires = Date.now() + 10 * 60 * 1000; // expires in 10 minutes
    otpStore[email] = existingOtpData;

    await transporter.sendMail({
      to: email,
      subject: "Test Paper OTP Resend",
      html: `<p>Your new OTP for Test Paper registration is <strong>${otp}</strong>. It expires in 10 minutes.</p>`,
    });
    return res.status(200).json({ message: "OTP resent to your email" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to resend OTP. Please try again." });
  }
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "❗ Email is required" });
  }

  try {
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ message: "❗ User not found with this email address" });
    }

    // Generate token valid for 15 minutes
    const token = jwt.sign(
      { email: user.email, _id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    const resetLink = `${process.env.CLIENT_URL}/reset-password/${token}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "🔐 Password Reset Request",
      html: `
        <h3>Password Reset</h3>
        <p>Hello ${user.name},</p>
        <p>You requested to reset your password. Please click the link below:</p>
        <a href="${resetLink}" target="_blank">Reset Password</a>
        <p>This link is valid for 15 minutes.</p>
      `,
    });

    res
      .status(200)
      .json({ message: " Reset password link has been sent to your email" });
  } catch (error) {
    console.error(" Forgot password error:", error);

    if (error.response && error.response.status) {
      // Nodemailer-related error
      return res
        .status(500)
        .json({ message: `Email service error: ${error.response.status}` });
    }

    res.status(500).json({ message: ` Server error: ${error.message}` });
  }
};

const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ message: "Password is required" });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters",
      receivedLength: password.length, // For debugging
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await UserModel.findById(decoded._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Password reset error:", {
      error: error.message,
      stack: error.stack,
      token: token,
      body: req.body,
    });

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Reset link has expired" });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid token" });
    }

    return res.status(500).json({
      message: "Password reset failed",
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findOne({ email });

    const errorMsg = "Auth failed email or password is wrong";
    if (!user) {
      return res.status(403).json({ message: errorMsg, success: false });
    }
    const isPassEqual = await bcrypt.compare(password, user.password);
    if (!isPassEqual) {
      return res.status(403).json({ message: errorMsg, success: false });
    }
    const jwtToken = jwt.sign(
      { email: user.email, _id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.status(200).json({
      message: "Login Success",
      success: true,
      jwtToken,
      email,
      role: user.role,
      name: user.name,
      _id: user._id,
      profilePic: user.profilePic
    });
  } catch (err) {
    res.status(500).json({
      message: "Internal server errror",
      success: false,
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { email, name } = req.body;
    const user = await UserModel.findOne({ email });
    if (!user) {
      res.status(404).json({ message: "User Not Found...", success: false });
    }
    user.name = name;
    await user.save();
    res
      .status(200)
      .json({ message: "Profile updated", success: true, name: user.name });
  } catch (err) {
    res.status(500).json({ message: "Server error", success: false });
  }
};

const updateProfilePic = async (req, res) => {
  try {
    const userId = req.user._id;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        message: "Image required",
      });
    }
    console.log("file is : ", req.file)

    const base64 = `data:${file.mimetype};base64,${file.buffer.toString(
      "base64"
    )}`;


    const result = await cloudinary.uploader.upload(
      base64,
      {
        folder: "profile-images",
      }
    );

    const user = await UserModel.findByIdAndUpdate(
      userId,
      {
        $set: {
          profilePic: result.secure_url
        }
      },
      { new: true }
    );

    // const user = await UserModel.findByIdAndUpdate(
    //   userId,
    //   {
    //     profilePic: result.secure_url,
    //   },
    //   { new: true }
    // );

    res.status(200).json({
      success: true,
      imageUrl: result.secure_url,
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }

};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userEmail = req.user.email;

    const user = await UserModel.findOne({ email: userEmail });
    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found", success: false });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Old password is incorrect", success: false });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res
      .status(200)
      .json({ message: "Password changed successfully", success: true });
  } catch (err) {
    res.status(500).json({ message: "Server error", success: false });
  }
};

const deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id;
    await UserModel.findByIdAndDelete(userId);
    await ResultModel.deleteMany({ userId });
    res.status(200).json({
      success: true,
      message: "Account and all related results deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting account:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete account. Try again later.",
    });
  }
};

module.exports = {
  signup,
  login,
  updateProfile,
  changePassword,
  verifyOtp,
  resendOtp,
  forgotPassword,
  resetPassword,
  deleteAccount,
  profile,
  updateProfilePic,
};
