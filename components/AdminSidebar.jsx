"use client";

import {
  LayoutDashboard,
  ImagePlus,
  Film,
  Images,
  Clapperboard,
  Tags,
  Mail,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { signOut } from "next-auth/react";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "site", label: "Site", icon: Settings },
  { id: "upload-photo", label: "Upload Photo", icon: ImagePlus },
  { id: "upload-video", label: "Upload Video", icon: Film },
  { id: "photos", label: "All Photos", icon: Images },
  { id: "videos", label: "All Videos", icon: Clapperboard },
  { id: "categories", label: "Categories", icon: Tags },
  { id: "messages", label: "Messages", icon: Mail },
];

export default function AdminSidebar({ tab, onTab, collapsed, onToggleCollapse }) {
  return (
    <aside
      className={`sticky top-0 flex h-screen flex-col border-r border-white/10 bg-card/80 py-6 transition-[width] duration-200 ${
        collapsed ? "w-[72px]" : "w-64"
      }`}
    >
      <div className="flex items-center justify-between px-3">
        {!collapsed && (
          <p className="font-serif text-lg text-accent">Studio</p>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="rounded-md p-2 text-foreground/70 hover:bg-white/5 hover:text-foreground"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
      <nav className="mt-8 flex flex-1 flex-col gap-1 px-2">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTab(item.id)}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-200 ${
                active
                  ? "bg-accent/15 text-accent"
                  : "text-foreground/70 hover:bg-white/5 hover:text-foreground"
              }`}
            >
              <Icon size={20} className="shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>
      <div className="px-2 pb-4">
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-foreground/70 transition-colors hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={20} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
