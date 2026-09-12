"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminUsersPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/prospects");
  }, [router]);

  return (
    <div className="flex min-h-48 items-center justify-center text-slate-500">
      Chargement de la gestion des inscriptions...
    </div>
  );
}