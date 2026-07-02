"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { CommandPalette } from "./command-palette";
import {
  Sparkles,
  User,
  Users,
  Shield,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: "CANDIDATE" | "RECRUITER" | "ADMIN";
  subscription: {
    tier: "FREE" | "PREMIUM" | "PRO" | "ENTERPRISE";
    status: string;
  };
}

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Simulated session user (loads/saves to localStorage for easy persistence across page changes)
  const [user, setUser] = React.useState<SessionUser | null>(null);

  React.useEffect(() => {
    const savedUser = localStorage.getItem("saas_session_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        setMockDefaultUser();
      }
    } else {
      setMockDefaultUser();
    }
  }, []);

  const setMockDefaultUser = () => {
    const defaultUser: SessionUser = {
      id: "demo-candidate-123",
      email: "alex.dev@google.com",
      name: "Alex Rivera",
      role: "CANDIDATE",
      subscription: { tier: "PRO", status: "active" },
    };
    localStorage.setItem("saas_session_user", JSON.stringify(defaultUser));
    setUser(defaultUser);
  };

  const changeRole = (role: "CANDIDATE" | "RECRUITER" | "ADMIN") => {
    if (!user) return;
    const updated = {
      ...user,
      role,
      name: role === "CANDIDATE" ? "Alex Rivera" : role === "RECRUITER" ? "Jane Recruiting" : "Admin Director",
      email: role === "CANDIDATE" ? "alex.dev@google.com" : role === "RECRUITER" ? "jane@hirecorp.com" : "admin@resumify.ai",
    };
    localStorage.setItem("saas_session_user", JSON.stringify(updated));
    setUser(updated);
    // Reload page or navigate to reflect change
    window.location.reload();
  };

  const handleLogout = () => {
    localStorage.removeItem("saas_session_user");
    setUser(null);
    window.location.href = "/";
  };

  const handleLogin = () => {
    setMockDefaultUser();
    window.location.href = "/dashboard";
  };

  const navItems = [
    { name: "Dashboard", href: "/dashboard", role: "CANDIDATE" },
    { name: "ATS Scanner", href: "/scanner", role: "CANDIDATE" },
    { name: "Recruiter Portal", href: "/recruiter", role: "RECRUITER" },
    { name: "Admin Panel", href: "/admin", role: "ADMIN" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200/40 dark:border-zinc-800/40 bg-white/70 dark:bg-black/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <a href="/" className="flex items-center gap-2">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-black font-semibold">
              <Sparkles className="h-4 w-4 text-violet-400 dark:text-violet-600 animate-pulse" />
            </span>
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-zinc-950 via-zinc-800 to-zinc-950 dark:from-white dark:via-zinc-300 dark:to-white bg-clip-text text-transparent">
              Resumify<span className="text-violet-500 font-extrabold font-mono">.AI</span>
            </span>
          </a>

          {/* Desktop Nav Links */}
          {user && (
            <nav className="hidden md:flex items-center gap-1.5 text-sm font-medium">
              {navItems.map((item) => {
                // Show items if they match user role, or always show for Admin
                const isAllowed = 
                  item.role === "CANDIDATE" || 
                  user.role === "ADMIN" || 
                  (item.role === "RECRUITER" && user.role === "RECRUITER");

                if (!isAllowed) return null;

                const isActive = pathname === item.href;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className={`rounded-md px-3 py-1.5 transition-colors ${
                      isActive
                        ? "bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 font-semibold"
                        : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-950 hover:text-zinc-900 dark:hover:text-zinc-100"
                    }`}
                  >
                    {item.name}
                  </a>
                );
              })}
            </nav>
          )}
        </div>

        {/* Global actions & Auth Dropdown */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <CommandPalette />
          </div>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-9 px-3 gap-2 border border-zinc-200/50 dark:border-zinc-800/50 rounded-full">
                  <div className="h-5.5 w-5.5 rounded-full bg-gradient-to-tr from-violet-500 to-fuchsia-500 text-white flex items-center justify-center text-[10px] font-bold">
                    {user.name.charAt(0)}
                  </div>
                  <span className="hidden md:inline-block text-xs font-semibold max-w-[90px] truncate text-zinc-700 dark:text-zinc-300">
                    {user.name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 mt-1 rounded-xl">
                <DropdownMenuLabel className="flex flex-col">
                  <span className="font-semibold text-sm truncate">{user.name}</span>
                  <span className="text-[10px] text-zinc-400 truncate">{user.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {/* Simulated Role Selection for Debugging */}
                <DropdownMenuLabel className="text-[10px] font-medium text-zinc-400 px-2 py-1">
                  Active Demo Role
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={() => changeRole("CANDIDATE")} className="gap-2 cursor-pointer">
                  <User className={`h-3.5 w-3.5 ${user.role === "CANDIDATE" ? "text-violet-500" : ""}`} />
                  <span className={user.role === "CANDIDATE" ? "font-bold text-violet-500" : ""}>Candidate</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeRole("RECRUITER")} className="gap-2 cursor-pointer">
                  <Users className={`h-3.5 w-3.5 ${user.role === "RECRUITER" ? "text-violet-500" : ""}`} />
                  <span className={user.role === "RECRUITER" ? "font-bold text-violet-500" : ""}>Recruiter</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeRole("ADMIN")} className="gap-2 cursor-pointer">
                  <Shield className={`h-3.5 w-3.5 ${user.role === "ADMIN" ? "text-violet-500" : ""}`} />
                  <span className={user.role === "ADMIN" ? "font-bold text-violet-500" : ""}>System Admin</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-500 gap-2 cursor-pointer">
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={handleLogin} size="sm" className="bg-zinc-950 text-white dark:bg-white dark:text-black hover:opacity-90 rounded-full font-semibold px-4">
              Access Demo
            </Button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && user && (
        <div className="md:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-black px-4 py-4 flex flex-col gap-3">
          <div className="sm:hidden pb-2 border-b border-zinc-100 dark:border-zinc-900">
            <CommandPalette />
          </div>
          {navItems.map((item) => {
            const isAllowed = 
              item.role === "CANDIDATE" || 
              user.role === "ADMIN" || 
              (item.role === "RECRUITER" && user.role === "RECRUITER");

            if (!isAllowed) return null;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm font-semibold rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900"
              >
                {item.name}
              </a>
            );
          })}
        </div>
      )}
    </header>
  );
}
