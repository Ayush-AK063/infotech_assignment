import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";

// ✅ GET a single post
export async function GET(req, { params }) {
  await connectDB();
  const post = await Post.findById(params.id).populate("userId", "name email");
  if (!post) return Response.json({ error: "Post not found" }, { status: 404 });
  return Response.json(post);
}

// ✅ UPDATE post
export async function PUT(req, { params }) {
  await connectDB();
  const body = await req.json();
  const updatedPost = await Post.findByIdAndUpdate(params.id, body, { new: true });
  return Response.json(updatedPost);
}

// ✅ DELETE post
export async function DELETE(req, { params }) {
  await connectDB();
  await Post.findByIdAndDelete(params.id);
  return Response.json({ message: "Post deleted successfully" });
}
