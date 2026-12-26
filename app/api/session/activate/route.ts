import { callApi, FOREIGN, isForeign, relay, saveStaff } from "@/lib/school/session";

/** Jednorazowy kod zakłada konto nauczyciela albo dodaje rolę do istniejącego i od razu loguje. */
export async function POST(request: Request) {
  if (isForeign(request)) return FOREIGN();
  const { code, email, password } = await request.json().catch(() => ({}));
  const response = await callApi("/api/school/teacher/activate", {
    method: "POST", body: JSON.stringify({ code, email, password }),
  });
  if (!response.ok) return relay(response);
  await saveStaff(await response.json());
  return Response.json({ home: "/szkola/panel" });
}
