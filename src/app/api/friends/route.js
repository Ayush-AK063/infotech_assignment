import { connectDB } from "@/lib/mongodb";
import Friendship from "@/models/Friendship";
import User from "@/models/User";
import jwt from 'jsonwebtoken';

// GET user's friends list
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

    // Get accepted friendships where user is either requester or recipient
    const friendships = await Friendship.find({
      $or: [
        { requester: userId, status: 'accepted' },
        { recipient: userId, status: 'accepted' }
      ]
    }).populate('requester', 'name email')
      .populate('recipient', 'name email');

    // Extract friend information
    const friends = friendships.map(friendship => {
      // Return the other user (not the current user)
      if (friendship.requester._id.toString() === userId) {
        return {
          id: friendship.recipient._id,
          name: friendship.recipient.name,
          email: friendship.recipient.email
        };
      } else {
        return {
          id: friendship.requester._id,
          name: friendship.requester.name,
          email: friendship.requester.email
        };
      }
    });

    return Response.json(friends);
    
  } catch (error) {
    console.error('Get friends error:', error);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}