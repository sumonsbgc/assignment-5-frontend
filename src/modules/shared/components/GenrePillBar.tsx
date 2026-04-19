import Link from "next/link";
import { getGenres } from "@/services/genres.service";

const GENRE_ICONS: Record<string, string> = {
  action: "💥",
  drama: "🎭",
  comedy: "😂",
  thriller: "🔪",
  "sci-fi": "🛸",
  horror: "👻",
  romance: "💘",
  documentary: "📽️",
  animation: "🎨",
  noir: "🕵️",
};

export async function GenrePillBar() {
  const genres = await getGenres();

  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2" style={{ scrollbarWidth: "none" }}>
      <Link
        href="/movies"
        className="shrink-0 px-4 py-2 rounded-full bg-accent text-bg text-sm font-semibold hover:bg-accent-hover transition-colors"
      >
        All
      </Link>
      {genres.map((g) => (
        <Link
          key={g.id}
          href={`/movies?genre=${g.slug}`}
          className="shrink-0 px-4 py-2 rounded-full bg-bg-secondary border border-border text-text-secondary text-sm font-medium hover:border-accent hover:text-accent transition-colors flex items-center gap-1.5"
        >
          <span className="text-base leading-none">{GENRE_ICONS[g.slug] ?? "🎬"}</span>
          {g.name}
        </Link>
      ))}
    </div>
  );
}
