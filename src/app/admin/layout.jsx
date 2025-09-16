"use client"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function AdminLayout({ children }) {
  const router = useRouter()

  const handleLogout = async () => {
    try {
      // Call the logout API to clear the HTTP-only cookie
      await fetch("/api/auth/logout", { method: "POST" })
      router.push("/admin/login")
    } catch (error) {
      console.error("Logout error:", error)
      // Even if API fails, redirect to login
      router.push("/admin/login")
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 text-white p-4 space-y-4">
        <h2 className="text-xl font-bold mb-6">Admin Panel</h2>
        <nav className="flex flex-col space-y-2">
          <Link href="/admin/dashboard" className="hover:underline">Dashboard</Link>
          <Link href="/admin/users" className="hover:underline">Users</Link>
          <Link href="/admin/posts" className="hover:underline">Posts</Link>
          <Link href="/admin/friendships" className="hover:underline">Friendships</Link>
          <Link href="/admin/reports" className="hover:underline">Reports</Link>
        </nav>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="mt-6 bg-red-600 px-3 py-2 rounded hover:bg-red-700 transition"
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 bg-gray-100">
        {children}
      </main>
    </div>
  )
}
