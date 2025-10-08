const mongoose = require("mongoose");

const securitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    shift: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
  },
  { 
    timestamps: true,
    collection: 'Security' // ✅ Force collection name to 'Security'
  }
);

module.exports = mongoose.model("Security", securitySchema);