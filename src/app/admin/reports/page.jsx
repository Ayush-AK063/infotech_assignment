"use client"
import { useEffect, useState } from "react"

export default function ReportsPage() {
  const [reports, setReports] = useState([])

  useEffect(() => {
    fetch("/api/reports").then(res => res.json()).then(setReports)
  }, [])

  const handleUpdate = async (id, status) => {
    const res = await fetch(`/api/reports/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
      headers: { "Content-Type": "application/json" },
    })
    const updated = await res.json()
    setReports(reports.map(r => r._id === id ? updated : r))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Reports</h1>
      <ul className="space-y-2">
        {reports.map(r => (
          <li key={r._id} className="p-4 bg-white shadow rounded flex justify-between">
            <span>{r.reporter?.name} reported {r.reportedUser?.name} ({r.reason})</span>
            <div className="space-x-2">
              <button onClick={() => handleUpdate(r._id, "reviewed")} className="bg-yellow-500 text-white px-2 py-1 rounded">Mark Reviewed</button>
              <button onClick={() => handleUpdate(r._id, "action-taken")} className="bg-red-500 text-white px-2 py-1 rounded">Take Action</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
