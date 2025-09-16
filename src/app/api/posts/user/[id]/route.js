import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";
import jwt from 'jsonwebtoken'

// GET posts by user ID
export async function GET(request, { params }) {
  try {
    await connectDB();
    
    const { id } = await params;
    
    // Check authentication
    const token = request.cookies.get('token')?.value
    if (!token) {
      return Response.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    // Find posts by user ID
    const posts = await Post.find({ userId: id })
      .populate("userId", "name email")
      .populate("likes", "name")
      .sort({ createdAt: -1 });
    
    // Calculate actual comment counts
    const Comment = (await import('@/models/Comment')).default;
    const postsWithCommentCounts = await Promise.all(
      posts.map(async (post) => {
        const actualCommentCount = await Comment.countDocuments({ postId: post._id });
        return {
          ...post.toObject(),
          commentsCount: actualCommentCount
        };
      })
    );
    
    return Response.json(postsWithCommentCounts);
    
  } catch (error) {
    console.error('Get user posts error:', error)
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}