import { AttemptScreen } from "@/components/school/AttemptScreen";

export default async function AttemptPage({ params }: { params: Promise<{ id: string }> }) {
  return <AttemptScreen assignmentId={(await params).id} />;
}
