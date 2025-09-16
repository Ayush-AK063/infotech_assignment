import { connectDB } from "@/lib/mongodb";
import Friendship from "@/models/Friendship";
import User from "@/models/User";
import jwt from 'jsonwebtoken';

// POST - Send a friend request
export async function POST(request) {
  try {
    await connectDB();
    
    // Check authentication
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const requesterId = decoded.userId;

    const { recipientId } = await request.json();

    if (!recipientId) {
      return Response.json({ error: 'Recipient ID is required' }, { status: 400 });
    }

    // Check if recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user is trying to send request to themselves
    if (requesterId === recipientId) {
      return Response.json({ error: 'Cannot send friend request to yourself' }, { status: 400 });
    }

    // Check if friendship already exists
    const existingFriendship = await Friendship.findOne({
      $or: [
        { requester: requesterId, recipient: recipientId },
        { requester: recipientId, recipient: requesterId }
      ]
    });

    if (existingFriendship) {
      if (existingFriendship.status === 'pending') {
        return Response.json({ error: 'Friend request already sent' }, { status: 400 });
      } else if (existingFriendship.status === 'accepted') {
        return Response.json({ error: 'You are already friends' }, { status: 400 });
      } else if (existingFriendship.status === 'rejected') {
        // Allow sending a new request if previous was rejected
        existingFriendship.status = 'pending';
        existingFriendship.requester = requesterId;
        existingFriendship.recipient = recipientId;
        await existingFriendship.save();
        
        await existingFriendship.populate('requester', 'name email');
        await existingFriendship.populate('recipient', 'name email');
        
        return Response.json(existingFriendship, { status: 201 });
      }
    }

    // Create new friend request
    const friendRequest = await Friendship.create({
      requester: requesterId,
      recipient: recipientId,
      status: 'pending'
    });

    // Populate user details
    await friendRequest.populate('requester', 'name email');
    await friendRequest.populate('recipient', 'name email');

    return Response.json(friendRequest, { status: 201 });
    
  } catch (error) {
    console.error('Friend request error:', error);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}