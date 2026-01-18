import type { Metadata, Viewport } from "next";
import { Orbitron, Rajdhani, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CyberTransition } from "@/components/effects/CyberTransition";
import { CyberBackground } from "@/components/effects/CyberBackground";
import { CyberMobileNav } from "@/components/ui/CyberMobileNav";

// Display font - Bold condensed headings
const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

// Body font - Tech / industrial sans-serif
const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

// Mono font - Data and code
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Urban Heat Island Mitigation Planner | Bhubaneswar",
  description:
    "Interactive planning dashboard for urban heat mitigation strategies. Visualize heat hotspots and simulate cooling interventions.",
  keywords: [
    "urban heat island",
    "city planning",
    "heat mitigation",
    "Bhubaneswar",
    "climate",
    "urban planning",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#050505",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${orbitron.variable} ${rajdhani.variable} ${jetbrainsMono.variable} antialiased cyber-crt-effect cyber-overflow-fix`}
        style={{
          fontFamily: "var(--font-rajdhani), sans-serif",
        }}
      >
        {/* Cyberpunk Background Effects */}
        <CyberBackground />
        
        {/* Mobile Navigation */}
        <CyberMobileNav />
        
        {/* Page Transition Wrapper */}
        <CyberTransition>
          {children}
        </CyberTransition>
      </body>
    </html>
  );
}
