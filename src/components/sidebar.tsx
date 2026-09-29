"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: "~" },
  { href: "/experiments", label: "Experiments", icon: "E" },
  { href: "/skills", label: "Skill Map", icon: "S" },
  { href: "/queue", label: "Queue", icon: "Q" },
  { href: "/insights", label: "Insights", icon: "I" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="fixed left-0 top-0 h-screen w-56 border-r border-gray-800 bg-gray-950 flex flex-col z-40">
      <div className="p-4 border-b border-gray-800">
        <h1 className="text-lg font-bold tracking-tight text-gray-100">AI Coding Lab</h1>
        <p className="text-xs text-gray-500">Experiment Tracker</p>
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              (pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href)))
                ? "bg-gray-800 text-gray-100"
                : "text-gray-400 hover:bg-gray-900 hover:text-gray-100"
            )}
          >
            <span className="w-6 h-6 rounded bg-gray-800 flex items-center justify-center text-xs font-bold">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
