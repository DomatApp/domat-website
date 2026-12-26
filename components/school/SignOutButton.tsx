"use client";

import { signOut } from "@/lib/school/api";
import { Button } from "./ui";

export function SignOutButton() {
  return <Button look="secondary" onClick={() => void signOut(false)}>Wyloguj</Button>;
}
