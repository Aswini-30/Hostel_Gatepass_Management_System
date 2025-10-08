require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const cors = require("cors");
const bcrypt = require("bcrypt");

const Otp = require("./models/Otp");
const Warden = require("./models/Warden");
const Security = require("./models/Security");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true, 
  useUnifiedTopology: true
})
.then(() => console.log("✅ MongoDB connected"))
.catch((err) => console.error("❌ MongoDB connection error:", err));

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone) => {
  const phoneRegex = /^[0-9]{10}$/;
  return phoneRegex.test(phone);
};

const validatePassword = (password) => {
  const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
  return passwordRegex.test(password);
};

// Send OTP
app.post("/send-otp", async (req, res) => {
  const { email } = req.body;
  if (email !== "aswiniganesan30@gmail.com") {
    return res.status(400).json({ message: "Invalid email" });
  }
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  await Otp.findOneAndDelete({ email });
  await Otp.create({ email, otp });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your Admin OTP",
    text: `Your OTP for admin login is: ${otp}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.json({ message: "OTP sent successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error sending OTP" });
  }
});

// Verify OTP
app.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body;
  const otpRecord = await Otp.findOne({ email, otp });
  if (otpRecord) {
    await Otp.deleteOne({ email });
    res.json({ success: true });
  } else {
    res.status(400).json({ success: false, message: "Invalid OTP" });
  }
});

// Add Warden
app.post("/api/wardens", async (req, res) => {
  try {
    const { name, gender, assignedHostel, phone, email, password } = req.body;
    if (!name || !gender || !assignedHostel || !phone || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }
    if (!validateEmail(email))
      return res.status(400).json({ success: false, message: "Invalid email format" });
    if (!validatePhone(phone))
      return res.status(400).json({ success: false, message: "Phone number must be 10 digits" });
    if (!validatePassword(password))
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters, include an uppercase letter, a number, and a special character",
      });
    const existing = await Warden.findOne({ email });
    if (existing)
      return res.status(400).json({ success: false, message: "Email already registered" });
    const hashedPassword = await bcrypt.hash(password, 10);
    const warden = new Warden({
      name,
      gender,
      assignedHostel,
      phone,
      email,
      password: hashedPassword,
    });
    await warden.save();
    res.status(201).json({ success: true, message: "Warden registered successfully", warden });
  } catch (err) {
    console.error("❌ Error adding warden:", err);
    res.status(500).json({ success: false, message: "Server error while adding warden" });
  }
});

app.get("/api/wardens", async (req, res) => {
  try {
    const wardens = await Warden.find();
    res.json(wardens);
  } catch (err) {
    res.status(500).json({ message: "Error fetching wardens" });
  }
});

// Add Security
app.post("/api/security", async (req, res) => {
  try {
    const { name, shift, phone, email, password } = req.body;
    if (!name || !shift || !phone || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }
    if (!validateEmail(email))
      return res.status(400).json({ success: false, message: "Invalid email format" });
    if (!validatePhone(phone))
      return res.status(400).json({ success: false, message: "Phone number must be 10 digits" });
    if (!validatePassword(password))
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters, include an uppercase letter, a number, and a special character",
      });
    const existing = await Security.findOne({ email });
    if (existing)
      return res.status(400).json({ success: false, message: "Email already registered" });
    const hashedPassword = await bcrypt.hash(password, 10);
    const security = new Security({
      name,
      shift,
      phone,
      email,
      password: hashedPassword,
    });
    await security.save();
    res.status(201).json({ success: true, message: "Security registered successfully", security });
  } catch (err) {
    console.error("❌ Error adding security:", err);
    res.status(500).json({ success: false, message: "Server error while adding security" });
  }
});

app.get("/api/security", async (req, res) => {
  try {
    const securityList = await Security.find();
    res.json(securityList);
  } catch (err) {
    res.status(500).json({ message: "Error fetching security list" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
