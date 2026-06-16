import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { PlannerProvider } from "./context/PlannerContext";
import { TopAppBar, BottomNavBar } from "@/components/Navigation";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "AI House Planner - Design Your Dream Home",
  description: "Optimized house layouts and floor plans generated in seconds. Leverage professional architectural intelligence to visualize your future space today.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geist.variable} h-full antialiased`}
    >
      <head>
        {/* Material Symbols Outlined stylesheet */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-on-background font-body-md text-body-md min-h-full flex flex-col overflow-x-hidden">
        <PlannerProvider>
          <TopAppBar />
          <main className="flex-1 w-full">{children}</main>
          <BottomNavBar />
        </PlannerProvider>
      </body>
    </html>
  );
}
