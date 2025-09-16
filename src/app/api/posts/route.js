import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";
import jwt from 'jsonwebtoken'

// ✅ GET all posts
export async function GET() {
  await connectDB();
  const posts = await Post.find()
    .populate("userId", "name email")
    .populate("likes", "name")
    .sort({ createdAt: -1 });
  
  // Calculate actual comment counts for posts that might not have commentsCount field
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
}

// ✅ CREATE new post
export async function POST(req) {
  try {
    await connectDB();
    
    // Check authentication
    const token = req.cookies.get('token')?.value
    
    if (!token) {
      return Response.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    const body = await req.json();
    
    // Use the authenticated user's ID from the token
    const postData = {
      ...body,
      userId: decoded.userId
    }
    
    const post = await Post.create(postData);
    return Response.json(post);
  } catch (error) {
    console.error('Post creation error:', error)
    return Response.json(
      { error: 'Failed to create post' },
      { status: 500 }
    )
  }
}
