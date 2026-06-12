"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, FileText, Users, Tag, BarChart3, ScrollText, LogOut, Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/reports", label: "Denúncias", icon: FileText },
  { href: "/admin/users", label: "Usuários", icon: Users },
  { href: "/admin/categories", label: "Categorias", icon: Tag },
  { href: "/admin/audit", label: "Auditoria", icon: ScrollText },
];

function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    toast.success("Saiu com sucesso");
    router.push("/");
  }

  return (
    <aside className="flex flex-col w-64 border-r bg-card h-screen sticky top-0">
      <div className="p-6 border-b">
        <Link href="/" className="font-bold text-lg">
          📢 Voz do POVO
        </Link>
        <p className="text-xs text-muted-foreground mt-0.5">Painel Administrativo</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}>
            <Button
              variant={pathname === href ? "secondary" : "ghost"}
              className={cn("w-full justify-start gap-2", pathname === href && "font-semibold")}
            >
              <Icon className="w-4 h-4" /> {label}
            </Button>
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t">
        <p className="text-xs text-muted-foreground mb-2 truncate">{user?.name}</p>
        <Button variant="destructive" size="sm" className="w-full gap-2" onClick={handleLogout}>
          <LogOut className="w-4 h-4" /> Sair
        </Button>
      </div>
    </aside>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    if (user.role !== "ADMIN") { router.push("/"); return; }
  }, [user]);

  if (!user || user.role !== "ADMIN") return null;

  return (
    <div className="flex min-h-screen bg-muted/20">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Sheet>
          <SheetTrigger>
            <Button variant="outline" size="icon"><Menu className="w-4 h-4" /></Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar />
          </SheetContent>
        </Sheet>
      </div>

      <main className="flex-1 p-6 lg:p-8 overflow-auto">{children}</main>
    </div>
  );
}
