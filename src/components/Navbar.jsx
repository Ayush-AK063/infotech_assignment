'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Navbar() {
  const [search, setSearch] = useState("")
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('/api/auth/me')
      if (response.ok) {
        const userData = await response.json()
        setUser(userData.user)
      } else {
        // User is not authenticated, which is fine
        setUser(null)
      }
    } catch (error) {
      // Network error or other issues, assume not authenticated
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setUser(null)
      router.push('/')
      router.refresh()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <header className="bg-blue-600 text-white shadow-md">
      <nav className="container mx-auto flex items-center justify-between p-4">
        {/* Logo */}
        <Link href="/" className="text-2xl font-bold">SocialWeb</Link>

        {/* Links - Only show if authenticated */}
        {user && (
          <div className="hidden md:flex space-x-6">
            <Link href="/" className="hover:underline">Home</Link>
            <Link href="/profile" className="hover:underline">Profile</Link>
            <Link href="/friends" className="hover:underline">Friends</Link>
            <Link href="/message" className="hover:underline">Messages</Link>
            <Link href="/notifications" className="hover:underline">Notifications</Link>
          </div>
        )}

        {/* Search Bar - Only show if authenticated */}
        {user && (
          <div className="flex items-center space-x-2">
            <input 
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-1 rounded text-black"
            />
            <button className="bg-white text-blue-600 px-3 py-1 rounded hover:bg-gray-100">Search</button>
          </div>
        )}

        {/* Authentication Buttons */}
        <div className="flex items-center space-x-2">
          {loading ? (
            <div className="text-sm">Loading...</div>
          ) : user ? (
            <div className="flex items-center space-x-3">
              <span className="text-sm">Welcome, {user.name}!</span>
              <button 
                onClick={handleLogout}
                className="bg-red-500 px-3 py-1 rounded hover:bg-red-600 transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex space-x-2">
              <Link 
                href="/login"
                className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-gray-100 transition-colors font-medium"
              >
                Login
              </Link>
              <Link 
                href="/signup"
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors font-medium"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}
