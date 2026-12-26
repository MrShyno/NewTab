import { fetchWithTimeout } from "@/lib/http";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const target = url.searchParams.get("url") || "";
  if (!/^https:\/\/open\.spotify\.com\//i.test(target)) {
    return Response.json({ error: "Invalid Spotify URL" }, { status: 400 });
  }

  const upstream = await fetchWithTimeout(
    "https://open.spotify.com/oembed?url=" + encodeURIComponent(target),
  );
  const body = await upstream.text();
  return new Response(body, {
    status: upstream.status,
    headers: { "Content-Type": "application/json" },
  });
}
