import { fetchTgjuSnapshot } from "@/lib/market/source";

export async function GET() {
  try {
    const snapshot = await fetchTgjuSnapshot();
    return Response.json(snapshot);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Market unavailable";
    return Response.json({ error: message }, { status: 502 });
  }
}
