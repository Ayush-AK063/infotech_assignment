import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Friendship from "@/models/Friendship";
import jwt from 'jsonwebtoken';

// GET users who are not friends with the current user
export async function GET(request) {
  try {
    await connectDB();
    
    // Check authentication
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const currentUserId = decoded.userId;

    // Get all existing friendships (accepted, pending, rejected) for current user
    const existingFriendships = await Friendship.find({
      $or: [
        { requester: currentUserId },
        { recipient: currentUserId }
      ]
    });

    // Extract user IDs that are already connected (friends, pending, or rejected)
    const connectedUserIds = new Set();
    existingFriendships.forEach(friendship => {
      if (friendship.requester.toString() === currentUserId) {
        connectedUserIds.add(friendship.recipient.toString());
      } else {
        connectedUserIds.add(friendship.requester.toString());
      }
    });

    // Add current user to exclude from results
    connectedUserIds.add(currentUserId);

    // Get all users except those already connected and current user
    const availableUsers = await User.find({
      _id: { $nin: Array.from(connectedUserIds) }
    }).select('name email createdAt');

    return Response.json(availableUsers);
    
  } catch (error) {
    console.error('Discover users error:', error);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}