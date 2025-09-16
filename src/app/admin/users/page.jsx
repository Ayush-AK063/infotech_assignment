"use client"
import { useEffect, useState } from "react"

export default function UsersPage() {
  const [users, setUsers] = useState([])

  useEffect(() => {
    fetch("/api/users").then(res => res.json()).then(setUsers)
  }, [])

  const handleDelete = async (id) => {
    await fetch(`/api/users/${id}`, { method: "DELETE" })
    setUsers(users.filter(u => u._id !== id))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Users</h1>
      <table className="w-full bg-white shadow rounded">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2">Name</th>
            <th>Email</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id} className="border-b">
              <td className="p-2">{u.name}</td>
              <td>{u.email}</td>
              <td>
                <button
                  onClick={() => handleDelete(u._id)}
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
