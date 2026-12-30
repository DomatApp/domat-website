"use client";

import React, { useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button, Card, Confirm, Field, Loading, Notice, Pill } from "@/components/school/ui";
import { api, messageOf, useAction, useApi } from "@/lib/school/api";
import type { Admin } from "@/lib/school/types";

export default function AdminsPage() {
  const { data: admins, error, reload } = useApi<Admin[]>("admin/admins");
  const [email, setEmail] = useState("");
  const [added, setAdded] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<Admin | null>(null);
  const action = useAction();

  return (
    <AdminShell>
      <h1 className="text-3xl font-extrabold text-white">Administratorzy</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
        Admin może w panelu wszystko, także zmieniać karnet i sklep oraz banować i usuwać konta uczniów. Tylko SuperAdmin nadaje i odbiera rolę admina.
      </p>

      <Card className="mt-8">
        <form
          className="flex flex-col gap-4 sm:flex-row sm:items-start"
          onSubmit={(event) => {
            event.preventDefault();
            setAdded(null);
            void action.run(async () => {
              const admin = await api<Admin>("POST", "admin/admins", { email });
              setEmail("");
              setAdded(admin.email);
              await reload();
            });
          }}
        >
          <Field
            className="flex-1" label="E-mail nowego admina" type="email" autoComplete="off" required value={email} onChange={(e) => setEmail(e.target.value)}
            hint="Ta osoba musi mieć konto w aplikacji DoMat z e-mailem potwierdzonym kodem."
          />
          <Button type="submit" disabled={action.busy} className="sm:mt-7">Nadaj rolę admina</Button>
        </form>
        {action.error && <Notice tone="error" className="mt-4">{action.error}</Notice>}
        {added && (
          <Notice tone="success" className="mt-4">
            {added} ma już rolę admina. Loguje się na {location.host}/szkola/logowanie e-mailem i hasłem z aplikacji. Jeśli jest tam teraz na swoim koncie, musi się wylogować i zalogować ponownie.
          </Notice>
        )}
      </Card>

      <div className="mt-8">
        {!admins ? (
          <Loading error={error} retry={reload} />
        ) : (
          <ul className="space-y-3">
            {admins.map((admin) => (
              <li key={admin.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/70 px-5 py-4">
                <span className="min-w-0 break-all font-bold text-white">{admin.email ?? "konto bez e-maila"}</span>
                <span className="flex items-center gap-3">
                  <Pill tone={admin.isSuperAdmin ? "info" : "muted"}>{admin.isSuperAdmin ? "SuperAdmin" : "Admin"}</Pill>
                  {!admin.isSuperAdmin && <Button small look="quiet" onClick={() => setRevoking(admin)}>Odbierz rolę</Button>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {revoking && (
        <Confirm
          title="Odebrać rolę admina?"
          action="Odbierz rolę"
          onClose={() => setRevoking(null)}
          onConfirm={async () => {
            setAdded(null);
            action.setError(null);
            try {
              await api("POST", `admin/admins/${revoking.id}/revoke`);
            } catch (problem) {
              action.setError(messageOf(problem));
            }
            setRevoking(null);
            await reload();
          }}
        >
          {revoking.email ?? "Ta osoba"} od razu straci dostęp do panelu. Konto w aplikacji zostanie bez zmian.
        </Confirm>
      )}
    </AdminShell>
  );
}
