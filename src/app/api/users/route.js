import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

// ✅ GET all users
export async function GET() {
  await connectDB();
  const users = await User.find();
  return Response.json(users);
}

// ✅ CREATE new user
export async function POST(req) {
  await connectDB();
  const body = await req.json();

  // Hash password here if needed (bcrypt)
  const user = await User.create(body);
  return Response.json(user);
}
