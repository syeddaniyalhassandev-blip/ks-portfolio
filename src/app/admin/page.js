"use client";

import { useEffect, useState } from "react";
import LoginScreen from "./LoginScreen";
import Dashboard from "./Dashboard";

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/auth")
      .then((r) => r.json())
      .then((d) => setAuthed(Boolean(d.authenticated)))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  let content;
  if (checking) {
    content = (
      <main className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </main>
    );
  } else {
    content = authed ? (
      <Dashboard onLogout={() => setAuthed(false)} />
    ) : (
      <LoginScreen onSuccess={() => setAuthed(true)} />
    );
  }

  return <div className="admin-root">{content}</div>;
}
