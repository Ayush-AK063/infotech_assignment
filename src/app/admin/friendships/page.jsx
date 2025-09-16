"use client"
import { useEffect, useState } from "react"

export default function FriendshipsPage() {
  const [requests, setRequests] = useState([])

  useEffect(() => {
    fetch("/api/freindships").then(res => res.json()).then(setRequests)
  }, [])

  const handleUpdate = async (id, status) => {
    const res = await fetch(`/api/freindships/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
      headers: { "Content-Type": "application/json" },
    })
    const updated = await res.json()
    setRequests(requests.map(r => r._id === id ? updated : r))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Friend Requests</h1>
      <ul className="space-y-2">
        {requests.map(r => (
          <li key={r._id} className="p-4 bg-white shadow rounded flex justify-between">
            <span>{r.requester?.name} → {r.recipient?.name} ({r.status})</span>
            <div className="space-x-2">
              <button onClick={() => handleUpdate(r._id, "accepted")} className="bg-green-500 text-white px-2 py-1 rounded">Accept</button>
              <button onClick={() => handleUpdate(r._id, "rejected")} className="bg-red-500 text-white px-2 py-1 rounded">Reject</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
