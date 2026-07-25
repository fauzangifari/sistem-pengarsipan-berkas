"use client";

import { useState, useMemo, useEffect, useTransition } from "react";
import {
  Button,
  Avatar,
  Drawer,
  DrawerBackdrop,
  DrawerContent,
  DrawerDialog,
  DrawerBody,
  Tooltip,
} from "@/components/heroui-client";
import {
  LogOut,
  LayoutDashboard,
  Trash2,
  Menu,
  ShieldCheck,
  Archive,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  History,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AppRole } from "@/lib/authz";

type NavSession = {
  user?: {
    name?: string | null;
    role?: AppRole;
  };
};

interface NavClientProps {
  session: NavSession;
  signOutAction: () => Promise<void>;
}

export default function NavClient({ session, signOutAction }: NavClientProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [, startTransition] = useTransition();
  const pathname = usePathname();

  const handleSignOut = () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    startTransition(async () => {
      try {
        await signOutAction();
      } catch {
        // NextAuth signOut melempar NEXT_REDIRECT — ini normal dan diharapkan.
        // Jika ada error lain yang tidak terduga, reset state supaya user bisa coba lagi.
        setIsLoggingOut(false);
      }
    });
  };

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const menuGroups = useMemo(() => {
    const groups = [
      {
        label: "UTAMA",
        items: [
          { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
          { name: "Laporan", href: "/laporan", icon: BarChart3 },
        ],
      },
      {
        label: "MANAJEMEN ARSIP",
        items: [
          { name: "Arsip Lunas", href: "/arsip", icon: Archive },
          { name: "Arsip Terhapus", href: "/arsip/terhapus", icon: Trash2 },
        ],
      },
    ];

    if (session.user?.role === "ADMIN") {
      groups.push({
        label: "ADMINISTRATOR",
        items: [
          { name: "Kelola User", href: "/admin/users", icon: Users },
          { name: "Log Aktivitas", href: "/admin/audit", icon: History },
          { name: "Pengaturan", href: "/admin/settings", icon: Settings },
        ],
      });
    }

    return groups;
  }, [session.user?.role]);

  const initials = useMemo(() => (session.user?.name ?? "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2), [session.user?.name]);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white relative">
      {/* Brand */}
      <div className={`p-5 border-b border-neutral-200 flex items-center ${isCollapsed ? "justify-center px-2" : ""}`}>
        <Link
          href="/dashboard"
          className="flex items-center gap-3 group"
        >
          <div className="h-8 w-8 rounded-md bg-primary-500 flex items-center justify-center text-white shadow-sm shrink-0 group-hover:bg-primary-600 transition-colors">
            <ShieldCheck size={18} strokeWidth={2.5} />
          </div>
          {!isCollapsed && (
            <span className="font-semibold text-neutral-900 text-base group-hover:text-primary-600 transition-colors whitespace-nowrap overflow-hidden">
              BRI Archive
            </span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 overflow-y-auto overflow-x-hidden space-y-6">
        {menuGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            {!isCollapsed ? (
              <h3 className="px-3 text-xs font-bold text-neutral-400 mb-2 uppercase tracking-wider">
                {group.label}
              </h3>
            ) : (
              <div className="h-4 border-b border-neutral-100 mb-2 w-8 mx-auto" />
            )}
            
            {group.items.map((item) => {
              const isActive =
                item.href === "/arsip"
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(item.href + "/");
              
              const linkContent = (
                <Link
                  href={item.href}
                  className={`group flex items-center ${isCollapsed ? "justify-center" : "gap-3 px-3"} py-2.5 rounded-md font-medium text-sm transition-all duration-150 ${
                    isActive
                      ? "bg-primary-500 text-white shadow-sm"
                      : "text-neutral-600 hover:bg-primary-50 hover:text-primary-700"
                  }`}
                >
                  <item.icon
                    size={isCollapsed ? 20 : 17}
                    strokeWidth={isActive ? 2.5 : 2}
                    className={`shrink-0 transition-transform duration-150 ${
                      isActive ? "" : "group-hover:scale-110"
                    }`}
                  />
                  {!isCollapsed && (
                    <span className="whitespace-nowrap overflow-hidden text-ellipsis">
                      {item.name}
                    </span>
                  )}
                </Link>
              );

              return isCollapsed ? (
                <Tooltip key={item.name} content={item.name} placement="right" className="z-50">
                  <div>{linkContent}</div>
                </Tooltip>
              ) : (
                <div key={item.name}>{linkContent}</div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User card */}
      <div className={`p-4 border-t border-neutral-200 ${isCollapsed ? "px-2" : ""}`}>
        <div className={`bg-neutral-50 rounded-xl ${isCollapsed ? "p-1.5 bg-transparent border-transparent" : "p-3 border border-neutral-200"} flex flex-col gap-3 transition-all duration-300`}>
          <div className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"} min-w-0`}>
            {isCollapsed ? (
              <Tooltip content={session.user?.name || "User"} placement="right">
                <Avatar className="w-9 h-9 shrink-0 rounded-full ring-2 ring-primary-100 cursor-pointer">
                  <Avatar.Fallback className="text-white text-sm font-medium bg-primary-500 rounded-full">
                    {initials}
                  </Avatar.Fallback>
                  <span className="sr-only">{initials}</span>
                </Avatar>
              </Tooltip>
            ) : (
              <>
                <Avatar className="w-9 h-9 shrink-0 rounded-full ring-2 ring-primary-100">
                  <Avatar.Fallback className="text-white text-sm font-medium bg-primary-500 rounded-full">
                    {initials}
                  </Avatar.Fallback>
                  <span className="sr-only">{initials}</span>
                </Avatar>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium text-neutral-900 truncate leading-snug">
                    {session.user?.name}
                  </span>
                  <span className="text-xs text-neutral-400 leading-snug">
                    {session.user?.role === "ADMIN" ? "Administrator" : "Staff"}
                  </span>
                </div>
              </>
            )}
          </div>
          {!isCollapsed ? (
            <Button
              onPress={handleSignOut}
              isDisabled={isLoggingOut}
              className="w-full bg-white border border-neutral-200 text-danger font-medium text-sm rounded-md h-9 flex items-center justify-center gap-2 hover:bg-danger/5 hover:border-danger/30 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogOut
                size={15}
                className={isLoggingOut ? "animate-spin" : ""}
              />
              {isLoggingOut ? "Keluar..." : "Sign Out"}
            </Button>
          ) : (
            <Tooltip content={isLoggingOut ? "Keluar..." : "Sign Out"} placement="right">
              <button
                onClick={handleSignOut}
                disabled={isLoggingOut}
                className="w-full h-9 flex items-center justify-center rounded-md text-danger hover:bg-danger/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <LogOut
                  size={18}
                  className={isLoggingOut ? "animate-spin" : ""}
                />
              </button>
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-neutral-200 z-50 flex items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="h-7 w-7 rounded-md bg-primary-500 flex items-center justify-center text-white shadow-sm group-hover:bg-primary-600 transition-colors">
            <ShieldCheck size={16} strokeWidth={2.5} />
          </div>
          <span className="font-semibold text-sm text-neutral-900">
            BRI Archive
          </span>
        </Link>
        <button
          onClick={() => setIsOpen(true)}
          className="h-9 w-9 flex items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
        >
          <Menu size={20} />
        </button>
      </header>

      {/* Desktop sidebar */}
      <aside 
        className={`hidden lg:block border-r border-neutral-200 bg-white h-screen sticky top-0 shrink-0 z-40 transition-all duration-300 ease-in-out ${
          isCollapsed ? "w-20" : "w-60"
        }`}
      >
        {sidebarContent}
        
        {/* Toggle Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-12 w-6 h-6 bg-white border border-neutral-200 rounded-full flex items-center justify-center text-neutral-500 hover:text-primary-600 hover:border-primary-200 shadow-sm z-50 transition-transform"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </aside>

      {/* Mobile drawer */}
      <Drawer isOpen={isOpen} onOpenChange={setIsOpen}>
        <DrawerBackdrop
          isDismissable
          className="fixed inset-0 bg-neutral-950/20 backdrop-blur-sm z-50"
        >
          <DrawerContent
            placement="left"
            className="fixed top-0 bottom-0 left-0 w-60 bg-white z-50 outline-none"
          >
            <DrawerDialog className="h-full focus:outline-none">
              <DrawerBody className="p-0 overflow-hidden h-full">
                {/* On mobile, we never collapse the drawer content */}
                <div className="w-60 h-full">
                  {sidebarContent}
                </div>
              </DrawerBody>
            </DrawerDialog>
          </DrawerContent>
        </DrawerBackdrop>
      </Drawer>
    </>
  );
}

