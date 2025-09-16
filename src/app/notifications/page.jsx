'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function NotificationsPage() {
  const [pendingRequests, setPendingRequests] = useState([])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processingRequests, setProcessingRequests] = useState(new Set())
  const router = useRouter()

  useEffect(() => {
    checkAuthAndLoadData()
  }, [])

  const checkAuthAndLoadData = async () => {
    try {
      // Check authentication
      const authResponse = await fetch('/api/auth/me')
      if (!authResponse.ok) {
        router.push('/login')
        return
      }

      const userData = await authResponse.json()
      setUser(userData.user)

      // Load pending friend requests
      await loadPendingRequests()
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadPendingRequests = async () => {
    try {
      const response = await fetch('/api/friend-requests/pending')
      if (response.ok) {
        const requestsData = await response.json()
        setPendingRequests(requestsData)
      }
    } catch (error) {
      console.error('Error loading pending requests:', error)
    }
  }

  const handleFriendRequest = async (requestId, action) => {
    if (processingRequests.has(requestId)) return

    setProcessingRequests(prev => new Set(prev).add(requestId))
    
    try {
      const response = await fetch(`/api/friend-requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action })
      })

      if (response.ok) {
        // Remove the request from pending list
        setPendingRequests(prev => prev.filter(req => req._id !== requestId))
        
        const actionText = action === 'accept' ? 'accepted' : 'rejected'
        alert(`Friend request ${actionText} successfully!`)
      } else {
        const error = await response.json()
        alert(error.error || `Failed to ${action} friend request`)
      }
    } catch (error) {
      console.error(`Error ${action}ing friend request:`, error)
      alert(`Failed to ${action} friend request`)
    } finally {
      setProcessingRequests(prev => {
        const newSet = new Set(prev)
        newSet.delete(requestId)
        return newSet
      })
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading notifications...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Notifications</h1>
      
      {/* Friend Requests Section */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-2xl font-bold mb-4">Friend Requests</h2>
        
        {pendingRequests.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p>No pending friend requests.</p>
            <p className="text-sm mt-2">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingRequests.map((request) => (
              <div key={request._id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-4">
                  <img 
                    src="https://via.placeholder.com/60" 
                    alt="User" 
                    className="w-15 h-15 rounded-full"
                  />
                  <div>
                    <h3 className="font-semibold text-lg">{request.requester.name}</h3>
                    <p className="text-gray-600">{request.requester.email}</p>
                    <p className="text-sm text-gray-500">
                      Sent {new Date(request.createdAt).toLocaleDateString()} at{' '}
                      {new Date(request.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => handleFriendRequest(request._id, 'accept')}
                    disabled={processingRequests.has(request._id)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      processingRequests.has(request._id)
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                  >
                    {processingRequests.has(request._id) ? 'Processing...' : 'Accept'}
                  </button>
                  
                  <button
                    onClick={() => handleFriendRequest(request._id, 'reject')}
                    disabled={processingRequests.has(request._id)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      processingRequests.has(request._id)
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-red-500 text-white hover:bg-red-600'
                    }`}
                  >
                    {processingRequests.has(request._id) ? 'Processing...' : 'Reject'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Future: Other notification types can be added here */}
      <div className="mt-6 text-center text-gray-500">
        <p className="text-sm">More notification types coming soon!</p>
      </div>
    </div>
  )
}
  