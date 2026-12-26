import { callApi, clearSession, FOREIGN, isForeign, readSession } from "@/lib/school/session";

export async function POST(request: Request) {
  if (isForeign(request)) return FOREIGN();
  const { token, refreshToken } = await readSession();
  if (token && refreshToken) {
    await callApi("/api/auth/logout", { method: "POST", token, body: JSON.stringify({ refreshToken }) });
  }
  await clearSession();
  return Response.json({});
}
