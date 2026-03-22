"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/lib/auth-context";
import {
  ClipboardList,
  Users,
  MapPin,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const navItems = [
  { href: "/dashboard/registros", label: "Registros", icon: ClipboardList },
  { href: "/dashboard/localizaciones", label: "Localizaciones", icon: MapPin },
  { href: "/dashboard/usuarios", label: "Usuarios", icon: Users },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-background">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-surface shadow-lg transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-divider px-6 py-5">
          <div className="flex items-center gap-3">

            <Image src="/logo-red-certti.jpeg" alt="Logo empresa" width={150} height={40} className="w-auto h-auto object-cover" />

          </div>
          <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X size={20} className="text-text-secondary" />
          </button>
        </div>

        {/* User info */}
        <div className="flex items-center gap-3 border-b border-divider px-6 py-4">
          {user.foto ? (
            <Image
              src={user.foto}
              alt={user.nombre}
              width={40}
              height={40}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light text-white font-semibold text-sm">
              {user.nombre?.charAt(0)?.toUpperCase() || "A"}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-text-primary">{user.nombre}</p>
            <p className="text-xs text-text-hint">Administrador</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`mb-1 flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-text-secondary hover:bg-surface-variant"
                }`}
              >
                <item.icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="border-t border-divider px-3 py-4">
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-error transition hover:bg-error/10 cursor-pointer"
          >
            <LogOut size={20} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col ml-0 lg:ml-64">
        {/* Top bar mobile */}
        <header className="flex items-center justify-between border-b border-divider bg-surface px-4 py-3 lg:hidden">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu size={24} className="text-text-primary" />
          </button>
          <span className="text-lg font-bold text-primary-dark">Red Certti</span>
          <div className="w-6" />
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
