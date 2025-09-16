import { connectDB } from "@/lib/mongodb";
import Message from "@/models/Message";
import Friendship from "@/models/Friendship";
import jwt from 'jsonwebtoken';

// Helper function to generate conversation ID
function generateConversationId(userId1, userId2) {
  return [userId1, userId2].sort().join('-');
}

// GET all conversations for the authenticated user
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

    // Get all conversations where user is sender or recipient
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { sender: userId },
            { recipient: userId }
          ]
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: "$conversationId",
          lastMessage: { $first: "$$ROOT" },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ["$recipient", userId] }, { $eq: ["$isRead", false] }] },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "lastMessage.sender",
          foreignField: "_id",
          as: "senderInfo"
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "lastMessage.recipient",
          foreignField: "_id",
          as: "recipientInfo"
        }
      }
    ]);

    return Response.json(conversations);
    
  } catch (error) {
    console.error('Get conversations error:', error);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}

// POST - Send a new message
export async function POST(request) {
  try {
    await connectDB();
    
    // Check authentication
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const senderId = decoded.userId;

    const { recipientId, content } = await request.json();

    if (!recipientId || !content) {
      return Response.json({ error: 'Recipient and content are required' }, { status: 400 });
    }

    // Check if users are friends
    const friendship = await Friendship.findOne({
      $or: [
        { requester: senderId, recipient: recipientId, status: 'accepted' },
        { requester: recipientId, recipient: senderId, status: 'accepted' }
      ]
    });

    if (!friendship) {
      return Response.json({ error: 'You can only message friends' }, { status: 403 });
    }

    // Create conversation ID
    const conversationId = generateConversationId(senderId, recipientId);

    // Create message
    const message = await Message.create({
      sender: senderId,
      recipient: recipientId,
      content: content.trim(),
      conversationId
    });

    // Populate sender info
    await message.populate('sender', 'name email');
    await message.populate('recipient', 'name email');

    return Response.json(message, { status: 201 });
    
  } catch (error) {
    console.error('Send message error:', error);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}