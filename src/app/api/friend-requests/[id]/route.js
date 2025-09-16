import { connectDB } from "@/lib/mongodb";
import Friendship from "@/models/Friendship";
import jwt from 'jsonwebtoken';

// PUT - Accept or reject a friend request
export async function PUT(request, { params }) {
  try {
    await connectDB();
    
    // Check authentication
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;

    const { id } = await params;
    const { action } = await request.json(); // 'accept' or 'reject'

    if (!action || !['accept', 'reject'].includes(action)) {
      return Response.json({ error: 'Invalid action. Use "accept" or "reject"' }, { status: 400 });
    }

    // Find the friend request
    const friendRequest = await Friendship.findById(id);
    if (!friendRequest) {
      return Response.json({ error: 'Friend request not found' }, { status: 404 });
    }

    // Check if current user is the recipient of this request
    if (friendRequest.recipient.toString() !== userId) {
      return Response.json({ error: 'You can only respond to requests sent to you' }, { status: 403 });
    }

    // Check if request is still pending
    if (friendRequest.status !== 'pending') {
      return Response.json({ error: 'This request has already been responded to' }, { status: 400 });
    }

    // Update the status
    const newStatus = action === 'accept' ? 'accepted' : 'rejected';
    friendRequest.status = newStatus;
    await friendRequest.save();

    // Populate user details for response
    await friendRequest.populate('requester', 'name email');
    await friendRequest.populate('recipient', 'name email');

    return Response.json({
      message: `Friend request ${action}ed successfully`,
      friendship: friendRequest
    });
    
  } catch (error) {
    console.error('Friend request response error:', error);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}

// DELETE - Remove/cancel a friend request
export async function DELETE(request, { params }) {
  try {
    await connectDB();
    
    // Check authentication
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;

    const { id } = await params;

    // Find the friend request
    const friendRequest = await Friendship.findById(id);
    if (!friendRequest) {
      return Response.json({ error: 'Friend request not found' }, { status: 404 });
    }

    // Check if current user is either the requester or recipient
    if (friendRequest.requester.toString() !== userId && friendRequest.recipient.toString() !== userId) {
      return Response.json({ error: 'You can only delete your own requests' }, { status: 403 });
    }

    await Friendship.findByIdAndDelete(id);

    return Response.json({ message: 'Friend request deleted successfully' });
    
  } catch (error) {
    console.error('Delete friend request error:', error);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}