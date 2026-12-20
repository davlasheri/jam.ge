import type { Metadata, Viewport } from "next";
import { Noto_Sans_Georgian } from "next/font/google";
import "./globals.css";

const georgian = Noto_Sans_Georgian({
  variable: "--font-georgian",
  subsets: ["georgian", "latin"],
});

export const metadata: Metadata = {
  title: "Jam.ge — ჯარიმები და ტექდათვალიერება",
  description: "თქვენი მანქანების ჯარიმები, ტექდათვალიერება, დაზღვევა და საბაზრო ფასი ერთ ადგილას",
  applicationName: "Jam.ge",
  manifest: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/manifest.webmanifest`,
  icons: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/favicon.ico`,
};

export const viewport: Viewport = {
  themeColor: "#059669",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ka" className={`${georgian.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-zinc-50 dark:bg-black">{children}</body>
    </html>
  );
}
