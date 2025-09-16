import { connectDB } from "@/lib/mongodb";
import Message from "@/models/Message";
import jwt from 'jsonwebtoken';

// GET messages for a specific conversation
export async function GET(request, { params }) {
  try {
    await connectDB();
    
    // Check authentication
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;
    
    const { conversationId } = await params;

    // Verify user is part of this conversation
    const [user1Id, user2Id] = conversationId.split('-');
    if (userId !== user1Id && userId !== user2Id) {
      return Response.json({ error: 'Unauthorized access to conversation' }, { status: 403 });
    }

    // Get messages for this conversation
    const messages = await Message.find({ conversationId })
      .populate('sender', 'name email')
      .populate('recipient', 'name email')
      .sort({ createdAt: 1 }); // Oldest first for chat display

    // Mark messages as read for the current user
    await Message.updateMany(
      { 
        conversationId, 
        recipient: userId, 
        isRead: false 
      },
      { isRead: true }
    );

    return Response.json(messages);
    
  } catch (error) {
    console.error('Get conversation messages error:', error);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}