import { StudentSignIn } from "@/components/school/SignInForm";

/** Link z kartki ucznia ma już kod klasy: /szkola/uczen?klasa=ABC123 */
export default async function StudentSignInPage({ searchParams }: { searchParams: Promise<{ klasa?: string | string[] }> }) {
  const { klasa } = await searchParams;
  return <StudentSignIn initialCode={typeof klasa === "string" ? klasa.slice(0, 12) : ""} />;
}
