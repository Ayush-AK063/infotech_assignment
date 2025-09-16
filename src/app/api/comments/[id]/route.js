import jwt from 'jsonwebtoken'
import { connectDB } from '@/lib/mongodb'
import Comment from '@/models/Comment'
import Post from '@/models/Post'

// DELETE a comment
export async function DELETE(request, { params }) {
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

    // Find the comment
    const comment = await Comment.findById(id)
    if (!comment) {
      return Response.json({ error: 'Comment not found' }, { status: 404 })
    }

    // Check if user owns the comment
    if (comment.userId.toString() !== userId) {
      return Response.json({ error: 'Not authorized to delete this comment' }, { status: 403 })
    }

    // Delete the comment
    await Comment.findByIdAndDelete(id)

    // Update post's comments count
    await Post.findByIdAndUpdate(comment.postId, {
      $inc: { commentsCount: -1 }
    })

    return Response.json({ message: 'Comment deleted successfully' })

  } catch (error) {
    console.error('Delete comment error:', error)
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}