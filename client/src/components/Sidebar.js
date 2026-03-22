"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect } from "react";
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
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const toggle = () => setIsOpen(p => !p);
    window.addEventListener('toggle-mobile-sidebar', toggle);
    return () => window.removeEventListener('toggle-mobile-sidebar', toggle);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <>
      {isOpen && (
        <div 
          className="hidden max-md:block fixed top-[60px] inset-x-0 bottom-0 bg-black/60 backdrop-blur-sm z-[9998]"
          onClick={() => setIsOpen(false)}
        />
      )}
    <aside style={{
      width: 240,
      height: "100%",          /* fills the bounded parent, never overflows */
      flexShrink: 0,
      background: "#000000",
      borderRight: "1px solid rgba(255,255,255,0.06)",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    }} className={`bg-black !bg-black max-md:!fixed max-md:!top-[60px] max-md:!bottom-0 max-md:!left-0 max-md:!z-[9999] max-md:!w-[200px] max-md:!h-[calc(100dvh-60px)] max-md:!border-r max-md:!border-[rgba(255,255,255,0.06)] max-md:transition-transform max-md:duration-300 ${isOpen ? "max-md:!translate-x-0" : "max-md:!-translate-x-full"}`}>

      

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }}>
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
            }} className="max-md:!text-[15px] max-md:!py-3 max-md:!mb-1"
              onMouseEnter={e => { if (!active) { e.currentTarget.style.color = "#e2e8f0"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.color = "#64748b"; e.currentTarget.style.background = "transparent"; }}}
            >
              <Icon size={16} color={active ? "#7c8ff5" : "inherit"} className="max-md:!w-[18px] max-md:!h-[18px]" />
              <span className="whitespace-nowrap">{label}</span>
              {active && <ChevronRight size={13} style={{ marginLeft: "auto" }} />}
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div style={{ padding: "12px", borderTop: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8, marginBottom: 4 }}>
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
          ) : (
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", color: "#000", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
          )}
          <div style={{ overflow: "hidden" }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} className="max-md:!text-[15px]">{user?.name}</p>
            <p style={{ margin: 0, fontSize: 11, color: "#475569", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} className="max-md:!text-[12px]">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 10px", borderRadius: 8, background: "none", border: "none", color: "#475569", fontSize: 13, cursor: "pointer", transition: "all .15s" }}
          className="max-md:!text-[15px] max-md:!py-3"
          onMouseEnter={e => { e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "#475569"; e.currentTarget.style.background = "none"; }}
        >
          <LogOut size={14} /> Logout
        </button>
      </div>
    </aside>
    </>
  );
}