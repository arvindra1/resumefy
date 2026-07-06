import type { Metadata } from "next";
import "./globals.css";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/header";

export const metadata: Metadata = {
  title: "Resumify.AI - World-Class AI Resume Builder & Career Suite",
  description: "Build ATS-optimized, premium resumes, get AI-powered bullet points, track applications, and land your dream job.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", "dark")}
    >
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50 font-sans">
        <TooltipProvider>
          <Header />
          <div className="flex-1 flex flex-col">{children}</div>
        </TooltipProvider>
      </body>
    </html>
  );
}
