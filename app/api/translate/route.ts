import { fetchWithTimeout } from "@/lib/http";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") || "";
  const langpair = url.searchParams.get("langpair") || "";
  if (!q || !langpair) {
    return Response.json({ error: "Missing q or langpair" }, { status: 400 });
  }

  const upstream = await fetchWithTimeout(
    "https://api.mymemory.translated.net/get?q=" +
      encodeURIComponent(q) +
      "&langpair=" +
      encodeURIComponent(langpair),
  );
  const body = await upstream.text();
  return new Response(body, {
    status: upstream.status,
    headers: { "Content-Type": "application/json" },
  });
}
