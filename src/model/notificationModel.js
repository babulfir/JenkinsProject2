const mongoose = require("mongoose");
const { Schema } = mongoose;

const notificationSchema =  new mongoose.Schema ({
  userId: { type: mongoose.Schema.Types.ObjectId},
  notificationType: { type: String, enum: ["user", "admin"] ,default:"user"},
  date: { type: Date, default: null },
  message: { type: String, default: null },
  isRead: { type: Boolean, default: false },
  status: { type: String, enum: ["active", "inactive"], default: "active" },
  deleted: { type: Boolean, default: false },
} , { timestamps: true })



module.exports = mongoose.model("notification",notificationSchema)