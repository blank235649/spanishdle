import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import styles from "./header.module.css";

export const metadata: Metadata = {
  title: "Palabra — little words, big adventures",
  description: "Learn Spanish vocabulary one playful word at a time.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className={styles.header}>
          <h1><Link href="/" aria-label="Spanishle home">Spanishle</Link></h1>
        </header>
        {children}
      </body>
    </html>
  );
}
