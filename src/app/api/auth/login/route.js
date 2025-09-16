import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { connectDB } from '@/lib/mongodb'
import User from '@/models/User'

export async function POST(request) {
  try {
    await connectDB()
    
    const { email, password } = await request.json()

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // For development mode without database, use mock authentication
    if (process.env.NODE_ENV === 'development' && process.env.MONGO_URI.includes('localhost')) {
      // Mock user for demo purposes
      const mockUser = {
        _id: 'mock-user-id',
        name: 'Demo User',
        email: 'demo@example.com',
        password: await bcrypt.hash('password123', 12)
      }
      
      // Check if credentials match mock user
      if (email === mockUser.email && password === 'password123') {
        const token = jwt.sign(
          { userId: mockUser._id, email: mockUser.email },
          process.env.JWT_SECRET,
          { expiresIn: '7d' }
        )

        const response = NextResponse.json(
          { message: 'Login successful (mock)', user: { id: mockUser._id, name: mockUser.name, email: mockUser.email } },
          { status: 200 }
        )

        response.cookies.set('token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })

        return response
      } else {
        return NextResponse.json(
          { error: 'Invalid credentials (use demo@example.com / password123 for demo)' },
          { status: 401 }
        )
      }
    }

    // Find user by email
    const user = await User.findOne({ email })
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    // Set cookie and return response
    const response = NextResponse.json(
      { message: 'Login successful', user: { id: user._id, name: user.name, email: user.email } },
      { status: 200 }
    )

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    })

    return response

  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}