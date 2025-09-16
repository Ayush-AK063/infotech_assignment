'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function FriendsPage() {
  const [friends, setFriends] = useState([])
  const [availableUsers, setAvailableUsers] = useState([])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sendingRequests, setSendingRequests] = useState(new Set())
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

      // Load friends and available users
      await Promise.all([
        loadFriends(),
        loadAvailableUsers()
      ])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadFriends = async () => {
    try {
      const response = await fetch('/api/friends')
      if (response.ok) {
        const friendsData = await response.json()
        setFriends(friendsData)
      }
    } catch (error) {
      console.error('Error loading friends:', error)
    }
  }

  const loadAvailableUsers = async () => {
    try {
      const response = await fetch('/api/users/discover')
      if (response.ok) {
        const usersData = await response.json()
        setAvailableUsers(usersData)
      }
    } catch (error) {
      console.error('Error loading available users:', error)
    }
  }

  const sendFriendRequest = async (userId) => {
    if (sendingRequests.has(userId)) return

    setSendingRequests(prev => new Set(prev).add(userId))
    
    try {
      const response = await fetch('/api/friend-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipientId: userId
        })
      })

      if (response.ok) {
        // Remove user from available users list
        setAvailableUsers(prev => prev.filter(user => user._id !== userId))
        alert('Friend request sent successfully!')
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to send friend request')
      }
    } catch (error) {
      console.error('Error sending friend request:', error)
      alert('Failed to send friend request')
    } finally {
      setSendingRequests(prev => {
        const newSet = new Set(prev)
        newSet.delete(userId)
        return newSet
      })
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading friends...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return (
    <div className="space-y-6">
      {/* Friends List Section */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-2xl font-bold mb-4">Friends List</h2>
        {friends.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p>No friends yet.</p>
            <p className="text-sm mt-2">Send friend requests to connect with other users!</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {friends.map((friend) => (
              <li key={friend.id} className="flex items-center justify-between p-3 border rounded">
                <div className="flex items-center space-x-3">
                  <img src="https://via.placeholder.com/50" alt="Friend" className="w-12 h-12 rounded-full"/>
                  <div>
                    <span className="font-semibold">{friend.name}</span>
                    <p className="text-sm text-gray-500">{friend.email}</p>
                  </div>
                </div>
                <span className="text-sm text-green-600 font-medium">Friends</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Add Friends Section */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-2xl font-bold mb-4">Add Friends</h2>
        <p className="text-gray-600 mb-4">Discover and connect with other users on the platform</p>
        
        {availableUsers.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p>No new users to connect with at the moment.</p>
            <p className="text-sm mt-2">Check back later for new members!</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {availableUsers.map((availableUser) => (
              <li key={availableUser._id} className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  <img src="https://via.placeholder.com/50" alt="User" className="w-12 h-12 rounded-full"/>
                  <div>
                    <span className="font-semibold">{availableUser.name}</span>
                    <p className="text-sm text-gray-500">{availableUser.email}</p>
                    <p className="text-xs text-gray-400">
                      Joined {new Date(availableUser.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => sendFriendRequest(availableUser._id)}
                  disabled={sendingRequests.has(availableUser._id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    sendingRequests.has(availableUser._id)
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  {sendingRequests.has(availableUser._id) ? 'Sending...' : 'Add Friend'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
  