import mongoose from "mongoose";

const FriendshipSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // who sent request
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // who received
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Friendship || mongoose.model("Friendship", FriendshipSchema);
