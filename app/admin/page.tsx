"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Shield,
  Users,
  CreditCard,
  Activity,
  DollarSign,
  TrendingUp,
  Settings,
  Edit2,
  Trash2,
  FileText,
  Terminal,
  Layers,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "CANDIDATE" | "RECRUITER" | "ADMIN";
  subscription: "FREE" | "PRO" | "ENTERPRISE";
  joinedDate: string;
}

interface LogEntry {
  id: string;
  timestamp: string;
  service: string;
  action: string;
  status: "SUCCESS" | "FAILED" | "WARN";
}

const DEFAULT_USERS: AdminUser[] = [
  { id: "u-1", name: "Alex Rivera", email: "alex.dev@google.com", role: "CANDIDATE", subscription: "PRO", joinedDate: "Jan 12, 2026" },
  { id: "u-2", name: "Sarah Jenkins", email: "sarah@vercel.com", role: "RECRUITER", subscription: "ENTERPRISE", joinedDate: "Feb 05, 2026" },
  { id: "u-3", name: "Marcus Chen", email: "marcus@stripe.com", role: "CANDIDATE", subscription: "FREE", joinedDate: "Mar 19, 2026" },
  { id: "u-4", name: "Jane Recruiting", email: "jane@hirecorp.com", role: "RECRUITER", subscription: "PRO", joinedDate: "Apr 22, 2026" },
];

const DEFAULT_LOGS: LogEntry[] = [
  { id: "log-1", timestamp: "00:12:45", service: "AI_REWRITE", action: "Improved bullet point for u-1", status: "SUCCESS" },
  { id: "log-2", timestamp: "00:10:12", service: "STRIPE_HOOK", action: "Invoice paid subscription sub_190x", status: "SUCCESS" },
  { id: "log-3", timestamp: "00:08:55", service: "PDF_COMPILE", action: "Compiled layout Modern Executive for u-2", status: "SUCCESS" },
  { id: "log-4", timestamp: "00:04:12", service: "MFA_AUTH", action: "MFA challenge verified for u-4", status: "SUCCESS" },
  { id: "log-5", timestamp: "00:02:18", service: "AI_SUGGEST", action: "Recommended missing skills to u-3", status: "SUCCESS" },
];

export default function AdminPanel() {
  const [users, setUsers] = React.useState<AdminUser[]>(DEFAULT_USERS);
  const [logs] = React.useState<LogEntry[]>(DEFAULT_LOGS);

  const updateUserSubscription = (id: string, subscription: "FREE" | "PRO" | "ENTERPRISE") => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, subscription } : u))
    );
  };

  const removeUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full flex-1">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Shield className="h-6 w-6 text-violet-500" />
          <span>Admin Dashboard</span>
        </h1>
        <p className="text-xs text-zinc-500 mt-1">
          Complete platform metrics, database user records, system services, and CMS articles.
        </p>
      </div>

      {/* 1. STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <Card className="p-5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wide">MRR (Monthly Revenue)</span>
            <span className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1 block">$14,890</span>
            <span className="text-[9px] text-emerald-500 font-semibold flex items-center mt-2">
              <TrendingUp className="h-2.5 w-2.5 mr-0.5" /> +12.4% from last month
            </span>
          </div>
          <div className="h-10 w-10 bg-emerald-100 dark:bg-emerald-950/40 rounded-xl flex items-center justify-center">
            <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
        </Card>

        <Card className="p-5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wide">Total Accounts</span>
            <span className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1 block">1,824</span>
            <span className="text-[9px] text-zinc-400 block mt-2">142 registered this week</span>
          </div>
          <div className="h-10 w-10 bg-violet-100 dark:bg-violet-950/40 rounded-xl flex items-center justify-center">
            <Users className="h-5 w-5 text-violet-600 dark:text-violet-400" />
          </div>
        </Card>

        <Card className="p-5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wide">AI Requests / Day</span>
            <span className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1 block">8,912</span>
            <span className="text-[9px] text-zinc-400 block mt-2">Average latency: 840ms</span>
          </div>
          <div className="h-10 w-10 bg-blue-100 dark:bg-blue-950/40 rounded-xl flex items-center justify-center">
            <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
        </Card>

        <Card className="p-5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wide">Active Subscriptions</span>
            <span className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1 block">412</span>
            <span className="text-[9px] text-zinc-400 block mt-2">68% Pro Tier | 32% Enterprise</span>
          </div>
          <div className="h-10 w-10 bg-amber-100 dark:bg-amber-950/40 rounded-xl flex items-center justify-center">
            <CreditCard className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
        </Card>
      </div>

      {/* 2. TABS: USER DIRECTORY VS PLATFORM LOGS VS CMS ARTICLES */}
      <Tabs defaultValue="users" className="space-y-6">
        <TabsList className="bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl w-full sm:w-auto">
          <TabsTrigger value="users" className="rounded-lg text-xs font-semibold px-4 py-2 cursor-pointer">
            User Accounts
          </TabsTrigger>
          <TabsTrigger value="logs" className="rounded-lg text-xs font-semibold px-4 py-2 cursor-pointer">
            System logs
          </TabsTrigger>
          <TabsTrigger value="cms" className="rounded-lg text-xs font-semibold px-4 py-2 cursor-pointer">
            CMS Articles
          </TabsTrigger>
        </TabsList>

        {/* --- USERS TABLE TAB --- */}
        <TabsContent value="users" className="outline-none">
          <Card className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-zinc-100 dark:border-zinc-900 flex justify-between items-center">
              <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Registered Users ({users.length})</h3>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-zinc-100 dark:border-zinc-900">
                  <TableHead className="text-xs font-bold">User Name</TableHead>
                  <TableHead className="text-xs font-bold">Email Address</TableHead>
                  <TableHead className="text-xs font-bold">Role Account</TableHead>
                  <TableHead className="text-xs font-bold">Billing Tier</TableHead>
                  <TableHead className="text-xs font-bold">Joined</TableHead>
                  <TableHead className="text-xs font-bold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id} className="border-zinc-100 dark:border-zinc-900 text-xs">
                    <TableCell className="font-semibold text-zinc-900 dark:text-zinc-100">{u.name}</TableCell>
                    <TableCell className="font-mono text-zinc-500">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] font-bold">
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <select
                        value={u.subscription}
                        onChange={(e) => updateUserSubscription(u.id, e.target.value as any)}
                        className="bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 rounded border border-zinc-200 dark:border-zinc-800 text-[10px] font-medium px-2 py-0.5 outline-none cursor-pointer"
                      >
                        <option value="FREE">Free Access</option>
                        <option value="PRO">Pro Pack</option>
                        <option value="ENTERPRISE">Enterprise</option>
                      </select>
                    </TableCell>
                    <TableCell className="text-zinc-400">{u.joinedDate}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeUser(u.id)}
                        className="h-8 w-8 text-zinc-400 hover:text-red-500 rounded-lg p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* --- SYSTEM LOGS TAB --- */}
        <TabsContent value="logs" className="outline-none">
          <Card className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl space-y-4">
            <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Terminal className="h-4 w-4 text-violet-500" /> Platform Log Buffer
            </h3>
            
            <div className="space-y-2 font-mono text-[11px] text-zinc-400 bg-zinc-950 rounded-xl p-4 border border-zinc-900 leading-relaxed max-h-[300px] overflow-y-auto">
              {logs.map((log) => (
                <div key={log.id} className="flex gap-4">
                  <span className="text-zinc-600 shrink-0">[{log.timestamp}]</span>
                  <span className="text-violet-400 shrink-0 font-bold w-24">[{log.service}]</span>
                  <span className="text-zinc-300 flex-1">{log.action}</span>
                  <span className="text-emerald-500 font-bold shrink-0">{log.status}</span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* --- CMS ARTICLES TAB --- */}
        <TabsContent value="cms" className="outline-none">
          <Card className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-violet-500" /> Career Knowledge Articles
              </h3>
              <Button size="sm" className="h-8 text-[10px] font-semibold gap-1 rounded-lg">
                <Plus className="h-3.5 w-3.5" /> Create Guide
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: "Passing the ATS in 2026: The Ultimate Guide", author: "Admin Editor", views: "1,245 views", cat: "Strategy" },
                { title: "Structuring experience bullet points using XYZ formulas", author: "Admin Editor", views: "850 views", cat: "Writing" },
              ].map((article, index) => (
                <Card key={index} className="p-4 border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/10 rounded-xl flex justify-between items-start">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-violet-500 tracking-wider">{article.cat}</span>
                    <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200 mt-1 leading-snug">{article.title}</h4>
                    <span className="text-[10px] text-zinc-400 mt-2 block">{article.views} • By {article.author}</span>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 rounded">
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
