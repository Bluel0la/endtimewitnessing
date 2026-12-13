import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tracts — Ideas worth sitting with",
  description:
    "Thoughtful publications for a more considered life. Read deeply, find a new perspective, and pass good ideas along.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
