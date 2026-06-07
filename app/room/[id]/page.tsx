import { notFound } from "next/navigation";
import { RoomView } from "@/components/views/room-view";
import { mapRoom, mapUser } from "@/lib/db-mappers";
import { createClient } from "@/lib/supabase/server";
import type { User } from "@/lib/types";

export const dynamic = "force-dynamic";

type EmbeddedAvailability = {
  user_id: string;
  time_slots: string[];
  user: { id: string; name: string; email: string | null } | null;
};

export default async function RoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: roomRow, error: roomError } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (roomError) {
    return (
      <div className="text-center py-20 text-zinc-500">
        <p className="font-semibold">방을 불러오지 못했습니다.</p>
        <p className="text-sm mt-2 font-mono opacity-60">{roomError.message}</p>
      </div>
    );
  }
  if (!roomRow) notFound();

  const { data: availRows, error: availError } = await supabase
    .from("availabilities")
    .select("user_id, time_slots, user:users(id, name, email)")
    .eq("room_id", id);

  if (availError) {
    return (
      <div className="text-center py-20 text-zinc-500">
        <p className="font-semibold">참여자 정보를 불러오지 못했습니다.</p>
        <p className="text-sm mt-2 font-mono opacity-60">{availError.message}</p>
      </div>
    );
  }

  const embedded = (availRows ?? []) as unknown as EmbeddedAvailability[];

  const initialAvailabilities: Record<string, string[]> = {};
  const participantsMap = new Map<string, User>();

  embedded.forEach((row) => {
    initialAvailabilities[row.user_id] = row.time_slots;
    if (row.user) {
      participantsMap.set(row.user_id, mapUser(row.user));
    }
  });

  return (
    <RoomView
      room={mapRoom(roomRow)}
      initialAvailabilities={initialAvailabilities}
      initialParticipants={Array.from(participantsMap.values())}
    />
  );
}
