import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { connectDB } from '@/lib/mongodb'
import User from '@/models/User'

export async function GET(request) {
  try {
    await connectDB()

    const token = request.cookies.get('token')?.value

    if (!token) {
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      )
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // For development mode without database, return mock user
    if (process.env.NODE_ENV === 'development' && process.env.MONGO_URI.includes('localhost')) {
      const mockUser = {
        _id: decoded.userId,
        name: 'Demo User',
        email: decoded.email
      }
      
      return NextResponse.json(
        { user: { id: mockUser._id, name: mockUser.name, email: mockUser.email } },
        { status: 200 }
      )
    }

    // Find user in database
    const user = await User.findById(decoded.userId).select('-password')
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { user: { id: user._id, name: user.name, email: user.email } },
      { status: 200 }
    )

  } catch (error) {
    console.error('Auth check error:', error)
    return NextResponse.json(
      { error: 'Invalid token' },
      { status: 401 }
    )
  }
}