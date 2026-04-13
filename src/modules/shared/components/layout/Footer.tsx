import Link from "next/link";
import { Film } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Film size={20} className="text-accent" />
          <span className="font-semibold text-text-primary">CinePortal</span>
        </div>
        <nav className="flex items-center gap-4 text-sm text-text-secondary">
          <Link href="/movies" className="hover:text-text-primary transition-colors">Movies</Link>
          <Link href="/series" className="hover:text-text-primary transition-colors">Series</Link>
          <Link href="/search" className="hover:text-text-primary transition-colors">Search</Link>
        </nav>
        <p className="text-xs text-text-muted">
          © {new Date().getFullYear()} CinePortal. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
