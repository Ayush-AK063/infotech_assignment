import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req) {
  await connectDB();
  const { email, password } = await req.json();

  const user = await User.findOne({ email });
  if (!user) return Response.json({ error: "User not found" }, { status: 404 });

  // ✅ ensure only admins can login here
  if (!user.isAdmin) {
    return Response.json({ error: "Not authorized" }, { status: 403 });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return Response.json({ error: "Invalid credentials" }, { status: 401 });

  const token = jwt.sign(
    { userId: user._id, email: user.email, role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  // Set cookie and return response (consistent with regular login)
  const response = new Response(JSON.stringify({ 
    message: 'Admin login successful', 
    token,
    user: { id: user._id, name: user.name, email: user.email, isAdmin: true }
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });

  // Set HTTP-only cookie for better security
  response.headers.set('Set-Cookie', `token=${token}; HttpOnly; Path=/; Max-Age=86400; SameSite=Strict${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);

  return response;
}
