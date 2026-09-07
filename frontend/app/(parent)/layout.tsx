"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getAuthToken } from "@/lib/auth";
import { authApi } from "@/lib/services";
import { destroySession, useSessionUser } from "@/lib/session";
import { useI18n } from "@/lib/i18n";

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useSessionUser();
  const { t } = useI18n();
  

  useEffect(() => {
    
    if (!getAuthToken()) {
      router.replace("/auth/login");
    }
  }, [router]);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors
    } finally {
      destroySession();
      router.push("/auth/login");
    }
  };

  
  if (!user) return <div className="p-8 text-center text-gray-500">Chargement...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link href="/dashboard" className="text-xl font-bold text-blue-600 tracking-tight">
                  FrancoScience
                </Link>
                <span className="ml-3 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  Espace Parent
                </span>
              </div>
            </div>
            <div className="flex items-center">
              <div className="flex items-center space-x-6">
                <span className="text-sm text-gray-700 font-medium bg-gray-100 px-3 py-1 rounded-full">
                  {user.first_name} {user.last_name}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
                >
                  {t("logout") || "Deconnexion"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
