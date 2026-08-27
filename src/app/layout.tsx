import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TeamConnect — Find Your People. Build Your Team.",
  description:
    "Find the right people to build with. Match with developers, build teams, discover hackathons, and find collaborators—all in one place.",
  openGraph: {
    title: "TeamConnect — Find Your People. Build Your Team.",
    description:
      "Match with developers, build teams, discover hackathons, and find collaborators—all in one place.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TeamConnect — Find Your People. Build Your Team.",
    description:
      "Match with developers, build teams, discover hackathons, and find collaborators.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('tc-theme');if(!t||t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){document.documentElement.classList.add('dark');}})()`,
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${jetbrains.variable} font-sans antialiased bg-background text-foreground`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
