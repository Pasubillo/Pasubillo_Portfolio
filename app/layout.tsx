import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rod Ian Pasubillo — Freelancer & Programmer",
  description: "Personal portfolio of Rod Ian Pasubillo.",
};

export const viewport: Viewport = {
  themeColor: "#f2f0e9",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("rod-portfolio-intro-seen-v1")){document.documentElement.dataset.introSeen="true"}}catch{}` }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
