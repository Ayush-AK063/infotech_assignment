import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

// ✅ GET a single user
export async function GET(req, { params }) {
  await connectDB();
  const user = await User.findById(params.id);
  if (!user) return Response.json({ error: "User not found" }, { status: 404 });
  return Response.json(user);
}

// ✅ UPDATE user
export async function PUT(req, { params }) {
  await connectDB();
  const body = await req.json();
  const updatedUser = await User.findByIdAndUpdate(params.id, body, { new: true });
  return Response.json(updatedUser);
}

// ✅ DELETE user
export async function DELETE(req, { params }) {
  await connectDB();
  await User.findByIdAndDelete(params.id);
  return Response.json({ message: "User deleted successfully" });
}
