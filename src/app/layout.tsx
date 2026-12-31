import type { Metadata } from "next";
import { Noto_Sans_SC } from "next/font/google";
import { AppProviders } from "@/components/AppProviders";
import "./globals.css";
import "./ios.css";

const noto = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
  variable: "--font-noto",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover" as const,
};

export const metadata: Metadata = {
  title: "三角洲改枪码库 · Delta Force Loadout Codes",
  description:
    "三角洲行动改枪码数据库：烽火地带模式、黑潮爆破模式、全面战场模式，共 380 条改枪码，一键复制。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${noto.variable} antialiased`}>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
