import { API_URL } from "@/lib/school/session";

/** Wgrany obrazek albo muzyka. Adres API zna tylko serwer strony. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  return Response.redirect(`${API_URL}/api/files/${encodeURIComponent((await params).id)}`);
}
