import { LiveStudent } from "@/components/school/LiveStudent";

export default async function LiveStudentPage({ params }: { params: Promise<{ code: string }> }) {
  return <LiveStudent code={(await params).code} />;
}
