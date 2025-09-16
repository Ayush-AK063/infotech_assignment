"use client"
import { useEffect, useState } from "react"

export default function DashboardPage() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    fetch("/api/analytics")
      .then(res => res.json())
      .then(data => setStats(data))
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      {stats ? (
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-white rounded shadow">Total Users: {stats.totalUsers}</div>
          <div className="p-4 bg-white rounded shadow">Total Posts: {stats.totalPosts}</div>
          <div className="p-4 bg-white rounded shadow">Avg Posts/User: {stats.avgPostsPerUser}</div>
          <div className="p-4 bg-white rounded shadow">Active (7d): {stats.activeUsersLast7Days}</div>
        </div>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  )
}
