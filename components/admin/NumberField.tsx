import React from "react";
import { Field } from "@/components/school/ui";

/** Puste pole to NaN; przeglądarka nie pozwoli go wysłać. */
export function NumberField({
  value, onChange, ...rest
}: Omit<React.ComponentProps<typeof Field>, "value" | "onChange" | "type"> & { value: number; onChange: (value: number) => void }) {
  return <Field type="number" required {...rest} value={Number.isFinite(value) ? value : ""} onChange={(e) => onChange(e.target.valueAsNumber)} />;
}
