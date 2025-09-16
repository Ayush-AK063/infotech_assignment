'use client'
import { useState, useEffect } from 'react'
import Banner from '@/components/Banner'
import PostForm from '@/components/PostForm'
import PostCard from '@/components/PostCard'
import TrendingTopics from '@/components/TrendingTopics'

export default function Home() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    checkAuthAndLoadPosts()
  }, [])

  const checkAuthAndLoadPosts = async () => {
    try {
      // Check if user is authenticated
      const authResponse = await fetch('/api/auth/me')
      if (authResponse.ok) {
        const userData = await authResponse.json()
        setUser(userData.user)
      }

      // Load posts
      const postsResponse = await fetch('/api/posts')
      if (postsResponse.ok) {
        const postsData = await postsResponse.json()
        setPosts(postsData)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Left: Banner + Feed */}
      <div className="md:col-span-2 space-y-6">
        <Banner />
        
        {/* Only show PostForm if user is authenticated */}
        {user && <PostForm />}
        
        {/* Posts Feed */}
        {loading ? (
          <div className="text-center py-8">Loading posts...</div>
        ) : posts.length > 0 ? (
          posts.map((post) => (
            <PostCard 
              key={post._id}
              post={post}
              currentUserId={user?._id || user?.id}
              onLikeUpdate={(postId, newLikesCount) => {
                setPosts(posts.map(p => 
                  p._id === postId 
                    ? { ...p, likes: Array(newLikesCount).fill(null) }
                    : p
                ))
              }}
            />
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            No posts yet. Be the first to post!
          </div>
        )}
      </div>

      {/* Right: Trending */}
      <TrendingTopics />
    </div>
  )
}
