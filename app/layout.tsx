import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { DarkModeToggle } from "@/components/ui/DarkModeToggle";
import { UserModeProvider } from "@/lib/contexts/UserModeContext";
import { AgentDataProvider } from "@/lib/contexts/AgentDataContext";
import { AgenticStateProvider } from "@/lib/contexts/AgenticStateContext";
import { AuthProvider } from "@/lib/contexts/AuthContext";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ['400', '500', '600', '700'],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: "CX AgentVerse | Intelligent Agent Orchestration Platform",
  description: "Advanced AI agent orchestration platform for pharmaceutical omnichannel excellence",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} antialiased dark`}
      >
        <AuthProvider>
          <UserModeProvider>
            <AgentDataProvider>
              <AgenticStateProvider>
                {children}
                {/* <DarkModeToggle /> - Hidden for cleaner presentation */}
              </AgenticStateProvider>
            </AgentDataProvider>
          </UserModeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
