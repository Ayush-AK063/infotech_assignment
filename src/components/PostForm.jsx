'use client'
import { useState } from 'react'

export default function PostForm() {
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim()) {
      setError("Please write something before posting!")
      return
    }

    setLoading(true)
    setError("")

    try {
      // Check if user is authenticated by calling /api/auth/me
      // This will automatically use the HTTP-only cookie
      const userResponse = await fetch('/api/auth/me', {
        credentials: 'include' // Include cookies in the request
      })

      if (!userResponse.ok) {
        setError("Please log in to create a post")
        return
      }

      const userData = await userResponse.json()
      
      // Create the post
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include', // Include cookies in the request
        body: JSON.stringify({
          content: content.trim()
        })
      })

      if (response.ok) {
        setContent("")
        // Refresh the page to show the new post
        window.location.reload()
      } else {
        const errorData = await response.json()
        setError(errorData.error || "Failed to create post")
      }
    } catch (err) {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded-xl shadow-md">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-3">
          {error}
        </div>
      )}
      <textarea 
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's on your mind?"
        className="w-full border rounded p-2 mb-2 min-h-[100px]"
        disabled={loading}
      />
      <button 
        type="submit" 
        disabled={loading || !content.trim()}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Posting...' : 'Post'}
      </button>
    </form>
  )
}
