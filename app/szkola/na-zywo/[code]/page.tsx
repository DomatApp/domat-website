import { LiveTeacher } from "@/components/school/LiveTeacher";

/** Kod klasy trafia do kodu QR, żeby uczeń nie musiał go wpisywać przy logowaniu. */
export default async function LiveTeacherPage({
  params, searchParams,
}: { params: Promise<{ code: string }>; searchParams: Promise<{ klasa?: string | string[] }> }) {
  const { klasa } = await searchParams;
  return <LiveTeacher code={(await params).code} classCode={typeof klasa === "string" ? klasa : undefined} />;
}
