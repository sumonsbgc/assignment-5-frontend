"use client";

import Link from "next/link";
import {
	Search,
	Film,
	User,
	LogOut,
	LayoutDashboard,
	BookMarked,
	History,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useSession } from "@/providers/SessionProvider";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { logoutAction } from "@/app/actions/auth.action";
import { toast } from "sonner";

export function Header() {
	// `useSession()` reflects the SSR snapshot until the store hydrates,
	// so the very first paint after a refresh shows the correct user/CTA
	// state — no "Sign In / Sign Up" flash for already-signed-in users.
	const { user, isAuthenticated } = useSession();
	const clearUser = useAuthStore((s) => s.clearUser);
	const router = useRouter();
	const role = user?.role;

	async function handleLogout() {
		clearUser();
		toast.success("Signed out");
		try {
			await logoutAction();
		} catch {
			// server action handles redirect to /login; fallback below
			router.push("/login");
			router.refresh();
		}
	}

	return (
		<header className="sticky top-0 z-40 w-full bg-bg/95 backdrop-blur-md border-b border-border">
			<div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
				{/* Logo */}
				<Link href="/" className="flex items-center gap-2 shrink-0">
					<Film size={28} className="text-accent" />
					<span className="font-bold text-xl text-text-primary hidden sm:block">
						CinePortal
					</span>
				</Link>

				{/* Nav */}
				<nav className="hidden md:flex items-center gap-1">
					<Link
						href="/movies"
						className="px-3 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors rounded-lg hover:bg-bg-secondary"
					>
						Movies
					</Link>
					<Link
						href="/series"
						className="px-3 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors rounded-lg hover:bg-bg-secondary"
					>
						Series
					</Link>
				</nav>

				{/* Search + Auth */}
				<div className="flex items-center gap-2">
					<Link
						href="/search"
						className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-secondary rounded-lg transition-colors"
					>
						<Search size={20} />
					</Link>

					{isAuthenticated ? (
						<div className="flex items-center gap-1">
							<Link
								href="/watchlist"
								className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-secondary rounded-lg transition-colors"
								title="Watchlist"
							>
								<BookMarked size={20} />
							</Link>
							<Link
								href="/history"
								className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-secondary rounded-lg transition-colors"
								title="History"
							>
								<History size={20} />
							</Link>
							{(role === "ADMIN" || role === "MODERATOR") && (
								<Link
									href="/admin"
									className="p-2 text-accent hover:bg-accent/10 rounded-lg transition-colors"
									title="Admin"
								>
									<LayoutDashboard size={20} />
								</Link>
							)}
							<Link
								href="/profile"
								className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-secondary rounded-lg transition-colors"
								title="Profile"
							>
								<User size={20} />
							</Link>
							<button
								onClick={handleLogout}
								className="p-2 text-text-secondary hover:text-error hover:bg-error/10 rounded-lg transition-colors"
								title="Logout"
							>
								<LogOut size={20} />
							</button>
						</div>
					) : (
						<div className="flex items-center gap-2">
							<Button variant="ghost" size="sm" asChild>
								<Link href="/login">Sign In</Link>
							</Button>
							<Button size="sm" asChild>
								<Link href="/register">Sign Up</Link>
							</Button>
						</div>
					)}
				</div>
			</div>
		</header>
	);
}
