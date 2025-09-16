import { connectDB } from "@/lib/mongodb";
import Friendship from "@/models/Friendship";
import jwt from 'jsonwebtoken';

// GET pending friend requests for current user
export async function GET(request) {
  try {
    await connectDB();
    
    // Check authentication
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;

    // Get pending friend requests where current user is the recipient
    const pendingRequests = await Friendship.find({
      recipient: userId,
      status: 'pending'
    }).populate('requester', 'name email createdAt');

    return Response.json(pendingRequests);
    
  } catch (error) {
    console.error('Get pending requests error:', error);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}