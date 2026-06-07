import { createClient } from "@/lib/supabase/server";
import { mapRoom } from "@/lib/db-mappers";
import { HomeView } from "@/components/views/home-view";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rooms")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="text-center py-20 text-zinc-500">
        <p className="font-semibold">방 목록을 불러오지 못했습니다.</p>
        <p className="text-sm mt-2 font-mono opacity-60">{error.message}</p>
      </div>
    );
  }

  const rooms = (data ?? []).map(mapRoom);
  return <HomeView rooms={rooms} />;
}
