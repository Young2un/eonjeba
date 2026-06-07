import type { Database } from "@/lib/supabase/types";
import type { Room, User } from "@/lib/types";

type DbRoom = Database["public"]["Tables"]["rooms"]["Row"];

export const mapRoom = (r: DbRoom): Room => ({
  id: r.id,
  title: r.title,
  dates: r.dates,
  startTime: r.start_time,
  endTime: r.end_time,
});

// Accepts minimal shape so partial selects (e.g. "id, name") type-check.
export const mapUser = (u: { id: string; name: string }): User => ({
  id: u.id,
  name: u.name,
});
