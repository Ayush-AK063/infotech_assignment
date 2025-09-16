import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Post from "@/models/Post";

export async function GET() {
  await connectDB();

  const totalUsers = await User.countDocuments();
  const totalPosts = await Post.countDocuments();

  // Example engagement: avg posts per user
  const avgPostsPerUser = totalUsers ? (totalPosts / totalUsers).toFixed(2) : 0;

  // Example active users: last 7 days
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const activeUsers = await User.countDocuments({ updatedAt: { $gte: oneWeekAgo } });

  return Response.json({
    totalUsers,
    totalPosts,
    avgPostsPerUser,
    activeUsersLast7Days: activeUsers,
  });
}
