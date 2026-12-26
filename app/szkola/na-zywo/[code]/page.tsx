import { LiveTeacher } from "@/components/school/LiveTeacher";

export default async function LiveTeacherPage({ params }: { params: Promise<{ code: string }> }) {
  return <LiveTeacher code={(await params).code} />;
}
