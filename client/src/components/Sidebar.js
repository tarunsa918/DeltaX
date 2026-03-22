"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LayoutDashboard, FolderKanban, Users, Bug, LogOut, ChevronRight ,Calendar,CheckSquare} from "lucide-react";


const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects",  label: "Projects",  icon: FolderKanban    },
  { href: "/teams",     label: "Teams",     icon: Users            },
  { href: "/issues",    label: "Issues",    icon: Bug              },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/todos",     label: "My Todos",  icon: CheckSquare      },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside style={{
      width: 240,
      height: "100%",          /* fills the bounded parent, never overflows */
      flexShrink: 0,
      background: "#000000",
      borderRight: "1px solid rgba(255,255,255,0.06)",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    }} className="max-md:!fixed max-md:!bottom-0 max-md:!left-0 max-md:!w-full max-md:!h-[60px] max-md:!flex-row max-md:!border-r-0 max-md:!border-t max-md:!border-[rgba(255,255,255,0.06)] max-md:!z-50 max-md:!bg-black">

      

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }} className="max-md:!flex-row max-md:!overflow-x-auto max-md:!overflow-y-hidden max-md:!p-0 max-md:!items-center max-md:!justify-around max-md:flex-1 max-md:gap-0 max-md:w-full">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link key={href} href={href} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "9px 12px", borderRadius: 8,
              fontSize: 13, fontWeight: active ? 600 : 400,
              color: active ? "#fff" : "#64748b",
              background: active ? "rgba(255,255,255,0.08)" : "transparent",
              textDecoration: "none",
              transition: "all .15s",
            }} className="max-md:!flex-col max-md:!gap-1 max-md:!p-2 max-md:!text-[10px] max-md:!h-full max-md:!justify-center max-md:!w-16 max-md:!rounded-none max-md:!bg-transparent"
              onMouseEnter={e => { if (!active) { e.currentTarget.style.color = "#e2e8f0"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.color = "#64748b"; e.currentTarget.style.background = "transparent"; }}}
            >
              <Icon size={16} className="max-md:!w-5 max-md:!h-5" color={active ? "#7c8ff5" : "inherit"} />
              <span className="max-md:!block whitespace-nowrap">{label}</span>
              {active && <ChevronRight size={13} style={{ marginLeft: "auto" }} className="max-md:hidden" />}
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div style={{ padding: "12px", borderTop: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }} className="max-md:hidden">
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8, marginBottom: 4 }}>
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
          ) : (
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", color: "#000", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
          )}
          <div style={{ overflow: "hidden" }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.name}</p>
            <p style={{ margin: 0, fontSize: 11, color: "#475569", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 10px", borderRadius: 8, background: "none", border: "none", color: "#475569", fontSize: 13, cursor: "pointer", transition: "all .15s" }}
          onMouseEnter={e => { e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "#475569"; e.currentTarget.style.background = "none"; }}
        >
          <LogOut size={14} /> Logout
        </button>
      </div>
    </aside>
  );
}