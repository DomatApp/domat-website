import { callApi, FOREIGN, isForeign, relay, saveStudent } from "@/lib/school/session";

export async function POST(request: Request) {
  if (isForeign(request)) return FOREIGN();
  const { classCode, alias, pin } = await request.json().catch(() => ({}));
  const response = await callApi("/api/school/student/login", {
    method: "POST", body: JSON.stringify({ classCode, alias, pin }),
  });
  if (!response.ok) return relay(response);
  await saveStudent((await response.json()).token);
  return Response.json({ home: "/szkola/zadania" });
}
