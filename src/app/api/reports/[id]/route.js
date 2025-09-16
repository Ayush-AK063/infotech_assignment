import { connectDB } from "@/lib/mongodb";
import Report from "@/models/Report";

// ✅ Update report status
export async function PUT(req, { params }) {
  await connectDB();
  const body = await req.json();
  const updated = await Report.findByIdAndUpdate(params.id, body, { new: true });
  return Response.json(updated);
}

// ✅ Delete a report
export async function DELETE(req, { params }) {
  await connectDB();
  await Report.findByIdAndDelete(params.id);
  return Response.json({ message: "Report removed" });
}
