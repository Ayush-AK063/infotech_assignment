import jwt from 'jsonwebtoken'
import { connectDB } from '@/lib/mongodb'
import Post from '@/models/Post'
import Comment from '@/models/Comment'

// GET comments for a post
export async function GET(request, { params }) {
  try {
    await connectDB()
    
    // Get the awaited params
    const { id } = await params
    
    const comments = await Comment.find({ postId: id })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
    
    return Response.json(comments)
  } catch (error) {
    console.error('Get comments error:', error)
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}

// POST a new comment
export async function POST(request, { params }) {
  try {
    await connectDB()
    
    // Get the awaited params
    const { id } = await params
    
    // Check for authentication token
    const token = request.cookies.get('token')?.value
    if (!token) {
      return Response.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const userId = decoded.userId
    const postId = id

    // Get comment content from request
    const { content } = await request.json()
    if (!content || content.trim() === '') {
      return Response.json({ error: 'Comment content is required' }, { status: 400 })
    }

    // Check if post exists
    const post = await Post.findById(postId)
    if (!post) {
      return Response.json({ error: 'Post not found' }, { status: 404 })
    }

    // Create new comment
    const comment = new Comment({
      postId,
      userId,
      content: content.trim()
    })

    await comment.save()

    // Update post's comments count
    await Post.findByIdAndUpdate(postId, {
      $inc: { commentsCount: 1 }
    })

    // Populate user data for response
    await comment.populate('userId', 'name')

    return Response.json(comment, { status: 201 })

  } catch (error) {
    console.error('Create comment error:', error)
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}