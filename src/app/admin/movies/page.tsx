import type { Metadata } from "next";
import { MovieManager } from "./MovieManager";

export const metadata: Metadata = { title: "Movie Management" };

export default function AdminMoviesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary mb-6">Movie Management</h1>
      <MovieManager />
    </div>
  );
}
