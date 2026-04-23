"use client";

import { useState } from "react";
import {
  Button,
  Avatar,
  Drawer,
  DrawerContent,
  DrawerBody,
} from "@/components/heroui-client";
import {
  LogOut,
  LayoutDashboard,
  FilePlus,
  Trash2,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Session } from "next-auth";

interface NavClientProps {
  session: Session;
  signOutAction: () => Promise<void>;
}

export default function NavClient({ session, signOutAction }: NavClientProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Tambah Arsip", href: "/arsip/baru", icon: FilePlus },
    { name: "Arsip Terhapus", href: "/arsip/terhapus", icon: Trash2 },
  ];

  const initials = (session.user?.name ?? "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white">
      {/* Brand */}
      <div className="p-5 border-b border-neutral-200">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 group"
          onClick={() => setIsOpen(false)}
        >
          <div className="h-8 w-8 rounded-md bg-primary-500 flex items-center justify-center text-white shadow-sm shrink-0 group-hover:bg-primary-600 transition-colors">
            <ShieldCheck size={18} strokeWidth={2.5} />
          </div>
          <span className="font-semibold text-neutral-900 text-base group-hover:text-primary-600 transition-colors">
            BAM Archive
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1">
        {menuItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-md font-medium text-sm transition-all duration-150 ${
                isActive
                  ? "bg-primary-500 text-white shadow-sm"
                  : "text-neutral-600 hover:bg-primary-50 hover:text-primary-700"
              }`}
            >
              <item.icon
                size={17}
                strokeWidth={isActive ? 2.5 : 2}
                className={`shrink-0 transition-transform duration-150 ${
                  isActive ? "" : "group-hover:scale-110"
                }`}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User card */}
      <div className="p-4 border-t border-neutral-200">
        <div className="bg-neutral-50 rounded-xl p-3 border border-neutral-200 flex flex-col gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar className="w-9 h-9 shrink-0 rounded-full ring-2 ring-primary-100">
              <Avatar.Fallback className="text-white text-sm font-medium bg-primary-500 rounded-full">
                {initials}
              </Avatar.Fallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-neutral-900 truncate leading-snug">
                {session.user?.name}
              </span>
              <span className="text-xs text-neutral-400 leading-snug">
                Administrator
              </span>
            </div>
          </div>
          <Button
            onPress={() => signOutAction()}
            className="w-full bg-white border border-neutral-200 text-danger font-medium text-sm rounded-md h-9 flex items-center justify-center gap-2 hover:bg-danger/5 hover:border-danger/30 transition-all duration-150"
          >
            <LogOut size={15} />
            Sign Out
          </Button>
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
            BAM Archive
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
      <aside className="hidden lg:block w-60 border-r border-neutral-200 bg-white h-screen sticky top-0 shrink-0 z-40">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <Drawer isOpen={isOpen} onOpenChange={setIsOpen}>
        <DrawerContent placement="left" className="p-0 border-none w-60">
          <DrawerBody className="p-0 overflow-hidden">
            <SidebarContent />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
