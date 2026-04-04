import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";
import { SessionProvider } from "@/providers/SessionProvider";
import { Header } from "@/modules/shared/components/layout/Header";
import { Footer } from "@/modules/shared/components/layout/Footer";
import { getSession } from "@/lib/auth/server";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: { default: "CinePortal", template: "%s | CinePortal" },
	description: "Discover, rate, and stream movies and series",
	keywords: ["movies", "series", "streaming", "reviews", "ratings"],
};

export default async function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const user = await getSession();

	return (
		<html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
			<body className="flex flex-col min-h-screen bg-bg text-text-primary antialiased">
				<QueryProvider>
					<SessionProvider initialUser={user}>
						<Header />
						<main className="flex-1">{children}</main>
						<Footer />
						<Toaster theme="dark" position="top-right" richColors closeButton />
					</SessionProvider>
				</QueryProvider>
			</body>
		</html>
	);
}
