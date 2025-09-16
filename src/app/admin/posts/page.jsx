"use client"
import { useEffect, useState } from "react"

export default function PostsPage() {
  const [posts, setPosts] = useState([])

  useEffect(() => {
    fetch("/api/posts").then(res => res.json()).then(setPosts)
  }, [])

  const handleDelete = async (id) => {
    await fetch(`/api/posts/${id}`, { method: "DELETE" })
    setPosts(posts.filter(p => p._id !== id))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Posts</h1>
      <table className="w-full bg-white shadow rounded">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2">Content</th>
            <th>User</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {posts.map(p => (
            <tr key={p._id} className="border-b">
              <td className="p-2">{p.content}</td>
              <td>{p.userId?.name}</td>
              <td>
                <button
                  onClick={() => handleDelete(p._id)}
                  className="bg-red-500 text-white px-2 py-1 rounded"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
