import { receiveReport } from "@/lib/reports";

// POST /api/reviews/<id>/report (open to everyone)
export async function POST(request, { params }) {
  return receiveReport(request, "review", (await params).id);
}
