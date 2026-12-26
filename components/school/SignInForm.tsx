"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Shell } from "./Shell";
import { Button, Card, Field, Notice } from "./ui";
import { signIn, useAction } from "@/lib/school/api";

/** Po zalogowaniu wraca na stronę, z której wysłał nas proxy.ts, ale tylko w obrębie paneli. */
function destination(home: string) {
  const next = new URLSearchParams(location.search).get("dalej") ?? "";
  return /^\/(szkola|admin)\/[\w/-]+$/.test(next) ? next : home;
}

function useSignIn(path: "login" | "activate" | "student") {
  const { busy, error, run } = useAction();
  const submit = (body: Record<string, string>) =>
    run(async () => {
      const { home } = await signIn(path, body);
      location.assign(destination(home));
      // Przycisk zostaje zablokowany do otwarcia nowej strony.
      await new Promise(() => undefined);
    });
  return { busy, error, submit };
}

function Frame({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <Shell>
      <div className="mx-auto max-w-md py-4 sm:py-10">
        <h1 className="text-center text-3xl font-extrabold text-white">{title}</h1>
        <p className="mt-3 text-center text-sm leading-relaxed text-slate-300">{intro}</p>
        <Card className="mt-8">{children}</Card>
      </div>
    </Shell>
  );
}

const LINK = "font-semibold text-pink-300 hover:text-pink-200";

export function StaffSignIn() {
  const { busy, error, submit } = useSignIn("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <Frame title="Logowanie nauczyciela" intro="Użyj tego samego e-maila i hasła, co w aplikacji DoMat.">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void submit({ email: email.trim(), password });
        }}
      >
        <Field label="E-mail" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Hasło" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Loguję…" : "Zaloguj się"}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-400">
        Masz kod aktywacyjny? <Link href="/szkola/aktywacja" className={LINK}>Aktywuj konto</Link>
        <br />
        Masz kartkę z aliasem i PIN-em? <Link href="/szkola/uczen" className={LINK}>Logowanie ucznia</Link>
      </p>
    </Frame>
  );
}

export function TeacherActivation() {
  const { busy, error, submit } = useSignIn("activate");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <Frame title="Aktywacja konta nauczyciela" intro="Kod dostajesz od opiekuna DoMat w szkole. Działa tylko raz.">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void submit({ code, email: email.trim(), password });
        }}
      >
        <Field label="Kod aktywacyjny" autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="XXXX-XXXX-XXXX" required value={code} onChange={(e) => setCode(e.target.value)} />
        <Field label="E-mail" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field
          label="Hasło" type="password" autoComplete="new-password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)}
          hint="Co najmniej 6 znaków: mała i wielka litera, cyfra oraz znak specjalny. Jeśli masz już konto w aplikacji DoMat, wpisz jego obecne hasło."
        />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Aktywuję…" : "Aktywuj konto"}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-400">
        Konto jest już aktywne? <Link href="/szkola/logowanie" className={LINK}>Zaloguj się</Link>
      </p>
    </Frame>
  );
}

export function StudentSignIn({ initialCode }: { initialCode: string }) {
  const { busy, error, submit } = useSignIn("student");
  const [classCode, setClassCode] = useState(initialCode);
  const [alias, setAlias] = useState("");
  const [pin, setPin] = useState("");
  return (
    <Frame title="Logowanie ucznia" intro="Przepisz dane z kartki od nauczyciela. Wielkość liter nie ma znaczenia.">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void submit({ classCode, alias, pin });
        }}
      >
        <Field label="Kod klasy" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={12} required value={classCode} onChange={(e) => setClassCode(e.target.value)} />
        <Field label="Alias (klasa i numer z dziennika)" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="np. 5a19" maxLength={40} required value={alias} onChange={(e) => setAlias(e.target.value)} />
        <Field label="PIN" type="password" inputMode="numeric" autoComplete="off" maxLength={6} required value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Loguję…" : "Wchodzę"}</Button>
      </form>
      <p className="mt-6 text-center text-xs leading-relaxed text-slate-400">
        Nie podawaj tu imienia, nazwiska ani e-maila. Nie pamiętasz PIN-u? Nauczyciel nada Ci nowy.
      </p>
    </Frame>
  );
}
