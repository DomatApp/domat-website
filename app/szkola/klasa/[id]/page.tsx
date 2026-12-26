import { ClassScreen } from "@/components/school/ClassScreen";

export default async function ClassPage({ params }: { params: Promise<{ id: string }> }) {
  return <ClassScreen id={(await params).id} />;
}
