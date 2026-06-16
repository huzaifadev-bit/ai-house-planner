"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function TopAppBar() {
  const pathname = usePathname();

  const isLinkActive = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(path);
  };

  return (
    <header className="fixed top-0 w-full z-50 flex justify-between items-center px-margin-mobile md:px-margin-desktop h-16 bg-background/80 backdrop-blur-md border-b border-outline-variant dark:border-outline">
      <Link href="/" className="flex items-center gap-2 cursor-pointer active:opacity-80 decoration-none">
        <span className="material-symbols-outlined text-primary text-headline-md" data-icon="architecture">
          architecture
        </span>
        <span className="font-headline-md text-headline-md font-bold text-primary">
          AI House Planner
        </span>
      </Link>
      
      <nav className="hidden md:flex items-center gap-8">
        <Link
          href="/"
          className={`font-label-md text-label-md px-3 py-2 rounded-lg transition-colors ${
            isLinkActive("/")
              ? "text-secondary font-semibold hover:bg-surface-container-low"
              : "text-on-surface-variant hover:bg-surface-container-low"
          }`}
        >
          Home
        </Link>
        <Link
          href="/planner"
          className={`font-label-md text-label-md px-3 py-2 rounded-lg transition-colors ${
            isLinkActive("/planner")
              ? "text-secondary font-semibold hover:bg-surface-container-low"
              : "text-on-surface-variant hover:bg-surface-container-low"
          }`}
        >
          Planner
        </Link>
        <Link
          href="/dashboard"
          className={`font-label-md text-label-md px-3 py-2 rounded-lg transition-colors ${
            isLinkActive("/dashboard")
              ? "text-secondary font-semibold hover:bg-surface-container-low"
              : "text-on-surface-variant hover:bg-surface-container-low"
          }`}
        >
          Dashboard
        </Link>
      </nav>

      <div className="flex items-center gap-4">
        <span className="material-symbols-outlined text-on-surface-variant cursor-pointer active:opacity-80 p-2 hover:bg-surface-container-low rounded-full transition-colors" data-icon="notifications">
          notifications
        </span>
        <Link href="/planner" className="hidden md:block bg-primary text-on-primary px-6 py-2 rounded-lg font-label-md text-label-md hover:opacity-90 transition-opacity decoration-none">
          Get Started
        </Link>
      </div>
    </header>
  );
}

export function BottomNavBar() {
  const pathname = usePathname();

  const isLinkActive = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(path);
  };

  return (
    <>
      {/* Bottom Nav for Mobile */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center py-2 px-margin-mobile md:hidden bg-surface-container-lowest border-t border-outline-variant shadow-lg rounded-t-xl">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
            isLinkActive("/")
              ? "text-secondary font-bold bg-secondary-fixed px-4 py-1"
              : "text-on-surface-variant hover:bg-surface-container"
          }`}
        >
          <span className="material-symbols-outlined" data-icon="home">
            home
          </span>
          <span className="font-label-sm text-label-sm">Home</span>
        </Link>

        <Link
          href="/planner"
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
            isLinkActive("/planner")
              ? "text-secondary font-bold bg-secondary-fixed px-4 py-1"
              : "text-on-surface-variant hover:bg-surface-container"
          }`}
        >
          <span className="material-symbols-outlined" data-icon="edit_document">
            edit_document
          </span>
          <span className="font-label-sm text-label-sm">Planner</span>
        </Link>

        <Link
          href="/dashboard"
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
            isLinkActive("/dashboard")
              ? "text-secondary font-bold bg-secondary-fixed px-4 py-1"
              : "text-on-surface-variant hover:bg-surface-container"
          }`}
        >
          <span className="material-symbols-outlined" data-icon="person">
            person
          </span>
          <span className="font-label-sm text-label-sm">Dashboard</span>
        </Link>
      </nav>

      {/* Floating Action Button (Mobile Only) on planner pages to add quick navigation */}
      {pathname === "/planner" && (
        <Link href="/planner/results" className="md:hidden fixed bottom-24 right-margin-mobile z-40 bg-secondary text-on-secondary w-14 h-14 rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-transform decoration-none">
          <span className="material-symbols-outlined" data-icon="arrow_forward">
            arrow_forward
          </span>
        </Link>
      )}
    </>
  );
}
