import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isAdmin: { type: Boolean, default: false },
    profilePic: { type: String, default: "" },
  },
  { timestamps: true }
);

// Don't hash password in pre-save hook since we're doing it manually in the API
// UserSchema.pre("save", async function (next) {
//     if (!this.isModified("password")) return next();
//     this.password = await bcrypt.hash(this.password, 10);
//     next();
//   });

export default mongoose.models.User || mongoose.model("User", UserSchema);
