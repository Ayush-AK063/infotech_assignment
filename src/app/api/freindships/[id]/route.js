import { connectDB } from "@/lib/mongodb";
import Friendship from "@/models/Friendship";

// ✅ Accept/Deny friend request
export async function PUT(req, { params }) {
  await connectDB();
  const body = await req.json();
  const updated = await Friendship.findByIdAndUpdate(params.id, body, { new: true });
  return Response.json(updated);
}

// ✅ Delete friendship
export async function DELETE(req, { params }) {
  await connectDB();
  await Friendship.findByIdAndDelete(params.id);
  return Response.json({ message: "Friendship removed" });
}
