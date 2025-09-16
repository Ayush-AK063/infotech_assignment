import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
  {
    sender: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    recipient: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    content: { 
      type: String, 
      required: true,
      trim: true 
    },
    isRead: { 
      type: Boolean, 
      default: false 
    },
    conversationId: {
      type: String,
      required: true,
      index: true
    }
  },
  { timestamps: true }
);

// Index for efficient querying
MessageSchema.index({ conversationId: 1, createdAt: -1 });
MessageSchema.index({ sender: 1, recipient: 1 });

export default mongoose.models.Message || mongoose.model("Message", MessageSchema);