"use client";

import useAuthGuard from "@/hooks/useAuthGuard";

// Renders nothing until the session is confirmed, so private pages never flash for signed-out users.
export default function AuthGuard({ children }) {
  const isAuthed = useAuthGuard();
  if (!isAuthed) return null;
  return children;
}