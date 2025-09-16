import { connectDB } from "@/lib/mongodb";
import Friendship from "@/models/Friendship";

// ✅ View all friend requests
export async function GET() {
  await connectDB();
  const requests = await Friendship.find()
    .populate("requester", "name email")
    .populate("recipient", "name email");
  return Response.json(requests);
}

// ✅ Create new friend request
export async function POST(req) {
  await connectDB();
  const body = await req.json();
  const request = await Friendship.create(body);
  return Response.json(request);
}
