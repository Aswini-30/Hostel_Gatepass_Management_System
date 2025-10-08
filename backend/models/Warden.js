const mongoose = require("mongoose");

const wardenSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    gender: { type: String, required: true },
    assignedHostel: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
  },
  { 
    timestamps: true,
    collection: 'Warden' // ✅ Force collection name to 'Warden'
  }
);

module.exports = mongoose.model("Warden", wardenSchema);