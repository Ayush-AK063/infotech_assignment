import { connectDB } from "@/lib/mongodb";
import Report from "@/models/Report";

// ✅ View all reports
export async function GET() {
  await connectDB();
  const reports = await Report.find()
    .populate("reporter", "name email")
    .populate("reportedUser", "name email")
    .populate("post", "content");
  return Response.json(reports);
}

// ✅ Create a new report
export async function POST(req) {
  await connectDB();
  const body = await req.json();
  const report = await Report.create(body);
  return Response.json(report);
}
