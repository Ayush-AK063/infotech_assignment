'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

export default function MessagesPage() {
  const [friends, setFriends] = useState([])
  const [selectedFriend, setSelectedFriend] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sendingMessage, setSendingMessage] = useState(false)
  const messagesEndRef = useRef(null)
  const router = useRouter()

  useEffect(() => {
    checkAuthAndLoadData()
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (selectedFriend) {
      loadConversation()
      // Set up polling for new messages
      const interval = setInterval(loadConversation, 3000)
      return () => clearInterval(interval)
    }
  }, [selectedFriend])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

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

      // Load friends list
      const friendsResponse = await fetch('/api/friends')
      if (friendsResponse.ok) {
        const friendsData = await friendsResponse.json()
        setFriends(friendsData)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadConversation = async () => {
    if (!selectedFriend || !user) return

    try {
      const conversationId = generateConversationId(user.id, selectedFriend.id)
      const response = await fetch(`/api/messages/${conversationId}`)
      
      if (response.ok) {
        const conversationMessages = await response.json()
        setMessages(conversationMessages)
      }
    } catch (error) {
      console.error('Error loading conversation:', error)
    }
  }

  const generateConversationId = (userId1, userId2) => {
    return [userId1, userId2].sort().join('-')
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || !selectedFriend || sendingMessage) return

    setSendingMessage(true)
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipientId: selectedFriend.id,
          content: input.trim()
        })
      })

      if (response.ok) {
        setInput("")
        // Reload conversation to show new message
        await loadConversation()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to send message')
      }
    } catch (error) {
      console.error('Error sending message:', error)
      alert('Failed to send message')
    } finally {
      setSendingMessage(false)
    }
  }

  const selectFriend = (friend) => {
    setSelectedFriend(friend)
    setMessages([])
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading messages...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
      {/* Friends List */}
      <div className="bg-white p-4 rounded-xl shadow-md">
        <h3 className="font-bold mb-3">Friends</h3>
        {friends.length === 0 ? (
          <div className="text-gray-500 text-center py-4">
            <p>No friends yet.</p>
            <p className="text-sm mt-2">Add friends to start messaging!</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {friends.map((friend) => (
              <li 
                key={friend.id}
                onClick={() => selectFriend(friend)}
                className={`p-3 rounded cursor-pointer transition-colors ${
                  selectedFriend?.id === friend.id 
                    ? "bg-blue-100 border-l-4 border-blue-500" 
                    : "hover:bg-gray-100"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <img 
                    src="https://via.placeholder.com/40" 
                    alt="Friend" 
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <div className="font-medium">{friend.name}</div>
                    <div className="text-sm text-gray-500">Click to chat</div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Chat Box */}
      <div className="md:col-span-2 bg-white p-4 rounded-xl shadow-md flex flex-col">
        {selectedFriend ? (
          <>
            {/* Chat Header */}
            <div className="border-b pb-3 mb-4">
              <div className="flex items-center space-x-3">
                <img 
                  src="https://via.placeholder.com/40" 
                  alt="Friend" 
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <h4 className="font-bold">{selectedFriend.name}</h4>
                  <p className="text-sm text-gray-500">Online</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto max-h-96 mb-4">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <p>No messages yet.</p>
                  <p className="text-sm mt-1">Start the conversation!</p>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`flex ${msg.sender._id === user.id ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`p-3 rounded-lg max-w-xs ${
                      msg.sender._id === user.id 
                        ? "bg-blue-500 text-white" 
                        : "bg-gray-200 text-gray-800"
                    }`}>
                      <p>{msg.content}</p>
                      <p className={`text-xs mt-1 ${
                        msg.sender._id === user.id ? "text-blue-100" : "text-gray-500"
                      }`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="flex">
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 border rounded-l p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={sendingMessage}
              />
              <button 
                type="submit" 
                disabled={sendingMessage || !input.trim()}
                className="bg-blue-600 text-white px-6 rounded-r hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {sendingMessage ? "..." : "Send"}
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <div className="text-6xl mb-4">💬</div>
              <h3 className="text-xl font-semibold mb-2">Select a friend to start chatting</h3>
              <p>Choose a friend from the list to begin your conversation</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
