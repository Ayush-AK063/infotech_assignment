'use client'
import { useState, useEffect } from 'react'
import PostCard from '@/components/PostCard'
import { useRouter } from 'next/navigation'

export default function ProfilePage() {
  const [bio, setBio] = useState("Web Developer | Tech Enthusiast")
  const [editing, setEditing] = useState(false)
  const [newBio, setNewBio] = useState(bio)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [userPosts, setUserPosts] = useState([])
  const router = useRouter()

  useEffect(() => {
    checkAuthAndLoadData()
  }, [])

  const checkAuthAndLoadData = async () => {
    try {
      // Check if user is authenticated
      const authResponse = await fetch('/api/auth/me')
      if (authResponse.ok) {
        const userData = await authResponse.json()
        setUser(userData.user)
        setBio(userData.user.bio || "Web Developer | Tech Enthusiast")
        setNewBio(userData.user.bio || "Web Developer | Tech Enthusiast")
        
        // Load user's actual posts
        try {
          const postsResponse = await fetch(`/api/posts/user/${userData.user.id}`)
          if (postsResponse.ok) {
            const postsData = await postsResponse.json()
            setUserPosts(postsData)
          } else {
            // If no posts found or error, use empty array
            setUserPosts([])
          }
        } catch (postsError) {
          console.error('Error loading user posts:', postsError)
          setUserPosts([])
        }
      } else {
        // User is not authenticated, redirect to login
        router.push('/login')
        return
      }
    } catch (error) {
      console.error('Error loading profile data:', error)
      router.push('/login')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = () => {
    setBio(newBio)
    setEditing(false)
    // TODO: Save bio to backend
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading profile...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  const friends = ["Alice", "Bob", "Charlie", "David"]

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-white p-6 rounded-xl shadow-md text-center">
        <img 
          src="https://via.placeholder.com/120" 
          alt="Profile" 
          className="w-28 h-28 rounded-full mx-auto"
        />
        <h2 className="text-2xl font-bold mt-3">{user.name}</h2>
        
        {editing ? (
          <div className="mt-3">
            <textarea 
              value={newBio}
              onChange={(e) => setNewBio(e.target.value)}
              className="border rounded w-full p-2"
            />
            <button 
              onClick={handleSave}
              className="bg-blue-600 text-white px-4 py-1 mt-2 rounded"
            >
              Save
            </button>
          </div>
        ) : (
          <p className="mt-2 text-gray-700">{bio}</p>
        )}

        <button 
          onClick={() => setEditing(!editing)}
          className="bg-gray-200 px-4 py-1 mt-3 rounded hover:bg-gray-300"
        >
          {editing ? "Cancel" : "Edit Profile"}
        </button>
      </div>

      {/* Friends List */}
      <div className="bg-white p-4 rounded-xl shadow-md">
        <h3 className="font-bold mb-3">Friends</h3>
        <ul className="grid grid-cols-2 gap-3">
          {friends.map((f, i) => (
            <li key={i} className="flex items-center space-x-2">
              <img src="https://via.placeholder.com/40" alt="Friend" className="w-10 h-10 rounded-full"/>
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* User Posts */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold">My Posts</h3>
        {userPosts.length > 0 ? (
          userPosts.map((post) => (
            <PostCard 
              key={post._id}
              post={post}
              currentUserId={user.id}
            />
          ))
        ) : (
          <div className="bg-white p-6 rounded-xl shadow-md text-center text-gray-500">
            <p>No posts yet. Create your first post!</p>
          </div>
        )}
      </div>
    </div>
  )
}
