import { receiveReport } from "@/lib/reports";

// POST /api/photos/<id>/report (open to everyone)
export async function POST(request, { params }) {
  return receiveReport(request, "photo", (await params).id);
}
