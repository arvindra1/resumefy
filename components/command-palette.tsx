"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Calculator,
  Calendar,
  CreditCard,
  FileText,
  FileCode,
  LayoutDashboard,
  Search,
  Settings,
  Sparkles,
  User,
  Users,
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";

export function CommandPalette() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 text-xs text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors w-40 md:w-64 justify-between"
      >
        <span className="flex items-center gap-1.5">
          <Search className="h-3 w-3" />
          <span>Quick actions...</span>
        </span>
        <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Navigation">
            <CommandItem
              onSelect={() => runCommand(() => router.push("/dashboard"))}
              className="flex items-center gap-2 px-3 py-2 cursor-pointer"
            >
              <LayoutDashboard className="mr-2 h-4 w-4" />
              <span>Go to Dashboard</span>
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/builder/new"))}
              className="flex items-center gap-2 px-3 py-2 cursor-pointer"
            >
              <FileText className="mr-2 h-4 w-4" />
              <span>Create New Resume</span>
              <CommandShortcut>⌘N</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/scanner"))}
              className="flex items-center gap-2 px-3 py-2 cursor-pointer"
            >
              <Calculator className="mr-2 h-4 w-4" />
              <span>ATS Resume Scanner</span>
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/recruiter"))}
              className="flex items-center gap-2 px-3 py-2 cursor-pointer"
            >
              <Users className="mr-2 h-4 w-4" />
              <span>Recruiter Search Portal</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="AI Tools & Career">
            <CommandItem
              onSelect={() => runCommand(() => router.push("/scanner?tab=matcher"))}
              className="flex items-center gap-2 px-3 py-2 cursor-pointer"
            >
              <Sparkles className="mr-2 h-4 w-4 text-violet-500" />
              <span>AI Job Fit Analysis</span>
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/dashboard?tab=applications"))}
              className="flex items-center gap-2 px-3 py-2 cursor-pointer"
            >
              <Calendar className="mr-2 h-4 w-4 text-emerald-500" />
              <span>Job Application Tracker</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="System">
            <CommandItem
              onSelect={() => runCommand(() => router.push("/admin"))}
              className="flex items-center gap-2 px-3 py-2 cursor-pointer"
            >
              <Settings className="mr-2 h-4 w-4" />
              <span>Admin Control Panel</span>
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/dashboard?tab=billing"))}
              className="flex items-center gap-2 px-3 py-2 cursor-pointer"
            >
              <CreditCard className="mr-2 h-4 w-4" />
              <span>Billing & Subscriptions</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
