import type { Metadata } from "next";
import "./globals.css";
import "./dark-theme.css";
import "./localization.css";

export const metadata: Metadata = {
  title: "Carpoli — Stories woven by hand",
  description: "An exhibition of Persian carpets. Discover the artistry, explore every detail, and find a story to bring home.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
