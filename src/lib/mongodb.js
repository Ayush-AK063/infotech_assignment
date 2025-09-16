import mongoose from 'mongoose'

let isConnected = false

export const connectDB = async () => {
  if (isConnected) {
    return
  }

  try {
    // For development without cloud MongoDB, skip actual connection
    if (process.env.NODE_ENV === 'development' && process.env.MONGO_URI.includes('localhost')) {
      console.log("⚠️  Using mock database connection for development")
      isConnected = true
      return
    }
    
    await mongoose.connect(process.env.MONGO_URI)

    isConnected = true
    console.log("✅ MongoDB connected")
  } catch (error) {
    console.error("❌ MongoDB connection error:", error)
    // For development, continue without database
    if (process.env.NODE_ENV === 'development') {
      console.log("⚠️  Continuing without database connection in development mode")
      isConnected = true
      return
    }
    throw error
  }
}
