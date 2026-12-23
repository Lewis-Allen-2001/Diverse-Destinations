import { errorResponse } from "@/lib/errors";
import { checkRateLimit } from "@/lib/rateLimit";
import { parseReport, saveReport } from "@/lib/reports";

// POST /api/reviews/<id>/report (open to everyone)
export async function POST(request, { params }) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  try {
    const report = parseReport(id, body);
    const limited = checkRateLimit(request, "report");
    if (limited) return limited;
    await saveReport(report);
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
