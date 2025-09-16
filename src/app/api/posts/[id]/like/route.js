import { connectDB } from "@/lib/mongodb";
import jwt from 'jsonwebtoken'
import Post from '@/models/Post'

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

    // Find the post
    const post = await Post.findById(postId)
    if (!post) {
      return Response.json({ error: 'Post not found' }, { status: 404 })
    }

    // Check if user already liked the post
    const hasLiked = post.likes.includes(userId)
    
    if (hasLiked) {
      // Unlike the post
      post.likes = post.likes.filter(id => id.toString() !== userId)
    } else {
      // Like the post
      post.likes.push(userId)
    }

    await post.save()

    return Response.json({ 
      liked: !hasLiked,
      likesCount: post.likes.length 
    })

  } catch (error) {
    console.error('Like error:', error)
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}