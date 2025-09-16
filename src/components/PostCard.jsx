'use client'
import { useState, useEffect } from 'react'

export default function PostCard({ post, currentUserId, onLikeUpdate }) {
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)
  const [submittingComment, setSubmittingComment] = useState(false)
  const [deletingComment, setDeletingComment] = useState(null)
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0)
  const [isLiked, setIsLiked] = useState(post.likes?.includes(currentUserId) || false)
  const [likingPost, setLikingPost] = useState(false)
  const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0)
  
  // Update commentsCount when post prop changes (e.g., on refresh)
  useEffect(() => {
    setCommentsCount(post.commentsCount || 0)
  }, [post.commentsCount])

  const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`
    return date.toLocaleDateString()
  }

  const handleLike = async () => {
    if (likingPost || !currentUserId) return
    
    setLikingPost(true)
    try {
      const response = await fetch(`/api/posts/${post._id}/like`, {
        method: 'POST',
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        setIsLiked(data.liked)
        setLikesCount(data.likesCount)
        if (onLikeUpdate) onLikeUpdate(post._id, data.likesCount)
      }
    } catch (error) {
      console.error('Error liking post:', error)
    } finally {
      setLikingPost(false)
    }
  }

  const loadComments = async () => {
    if (loadingComments) return
    
    setLoadingComments(true)
    try {
      const response = await fetch(`/api/posts/${post._id}/comments`, {
        credentials: 'include'
      })

      if (response.ok) {
        const commentsData = await response.json()
        setComments(commentsData)
      }
    } catch (error) {
      console.error('Error loading comments:', error)
    } finally {
      setLoadingComments(false)
    }
  }

  const handleShowComments = () => {
    setShowComments(!showComments)
    if (!showComments && comments.length === 0) {
      loadComments()
    }
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim() || submittingComment || !currentUserId) return

    setSubmittingComment(true)
    try {
      const response = await fetch(`/api/posts/${post._id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ content: newComment.trim() })
      })

      if (response.ok) {
        const comment = await response.json()
        setComments([comment, ...comments])
        setCommentsCount(commentsCount + 1)
        setNewComment('')
      }
    } catch (error) {
      console.error('Error adding comment:', error)
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    if (!currentUserId || deletingComment) return

    setDeletingComment(commentId)
    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      if (response.ok) {
        setComments(comments.filter(comment => comment._id !== commentId))
        setCommentsCount(commentsCount - 1)
      } else {
        const errorData = await response.json()
        console.error('Error deleting comment:', errorData.error)
      }
    } catch (error) {
      console.error('Error deleting comment:', error)
    } finally {
      setDeletingComment(null)
    }
  }

  return (
    <div className="bg-white p-4 rounded-xl shadow-md">
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-bold">{post.userId?.name || 'Unknown User'}</h3>
        {post.createdAt && (
          <span className="text-sm text-gray-500">{formatDate(post.createdAt)}</span>
        )}
      </div>
      <p className="mt-2">{post.content}</p>
      
      <div className="flex space-x-4 mt-3 text-gray-600">
        <button 
          onClick={handleLike}
          disabled={likingPost || !currentUserId}
          className={`hover:text-blue-600 transition-colors flex items-center space-x-1 ${
            isLiked ? 'text-blue-600' : ''
          } ${!currentUserId ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <span>{isLiked ? '❤️' : '👍'}</span>
          <span>{likesCount}</span>
        </button>
        
        <button 
          onClick={handleShowComments}
          className="hover:text-blue-600 transition-colors flex items-center space-x-1"
        >
          <span>💬</span>
          <span>{commentsCount}</span>
        </button>
        
        <button className="hover:text-blue-600 transition-colors">
          ↪ Share
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 border-t pt-4">
          {/* Add Comment Form */}
          {currentUserId && (
            <form onSubmit={handleAddComment} className="mb-4">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 border rounded-lg px-3 py-2 text-sm"
                  disabled={submittingComment}
                />
                <button
                  type="submit"
                  disabled={!newComment.trim() || submittingComment}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submittingComment ? '...' : 'Post'}
                </button>
              </div>
            </form>
          )}

          {/* Comments List */}
          {loadingComments ? (
            <div className="text-center text-gray-500 py-2">Loading comments...</div>
          ) : comments.length > 0 ? (
            <div className="space-y-3">
              {comments.map((comment) => (
                <div key={comment._id} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-semibold text-sm">{comment.userId?.name || 'Unknown User'}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500">{formatDate(comment.createdAt)}</span>
                      {currentUserId && comment.userId?._id === currentUserId && (
                        <button
                          onClick={() => handleDeleteComment(comment._id)}
                          disabled={deletingComment === comment._id}
                          className="text-red-500 hover:text-red-700 text-xs disabled:opacity-50"
                          title="Delete comment"
                        >
                          {deletingComment === comment._id ? '...' : '🗑️'}
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm">{comment.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-2">No comments yet</div>
          )}
        </div>
      )}
    </div>
  )
}
  