import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "متجر ليان | قرطاسية وألعاب",
  description: "متجر ليان للتسوق في بغداد - قرطاسية وألعاب أطفال ومستلزمات مناسبات آمنة"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}