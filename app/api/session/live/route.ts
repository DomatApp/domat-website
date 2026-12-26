import { API_URL, callApi, FOREIGN, isForeign, readSession, relay } from "@/lib/school/session";

/** Jednorazowy bilet do pokoju na żywo: WebSocket łączy się prosto z API, a token zostaje w ciasteczku. */
export async function POST(request: Request) {
  if (isForeign(request)) return FOREIGN();
  const { token } = await readSession();
  const { code } = await request.json().catch(() => ({}));
  const response = await callApi("/api/school/live/ticket", { method: "POST", token, body: JSON.stringify({ code }) });
  if (!response.ok) return relay(response);
  const { ticket } = await response.json();
  return Response.json(
    { ticket, url: `${API_URL.replace(/^http/, "ws")}/api/school/live/ws` },
    { headers: { "Cache-Control": "no-store" } },
  );
}
