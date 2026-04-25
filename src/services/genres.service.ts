import { api } from "@/lib/api/Api";
import type { Genre } from "@/types";

export async function getGenres(): Promise<Genre[]> {
  try {
    return await api.get<Genre[]>("/genres", { next: { revalidate: 3600 } });
  } catch {
    return [];
  }
}
