"use client";

import React, { createContext, useContext } from "react";
import type { Role } from "@/lib/school/token";

const RolesContext = createContext<Role[]>([]);

/** Role z sesji dla ekranów panelu: tylko do wyboru zakładek, o dostępie do danych decyduje API. */
export function RolesProvider({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  return <RolesContext.Provider value={roles}>{children}</RolesContext.Provider>;
}

export const useRoles = () => useContext(RolesContext);
