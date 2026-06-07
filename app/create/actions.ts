"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CreateRoomInput = {
  title: string;
  dates: string[];
  startTime: number;
  endTime: number;
};

export async function createRoomAction(input: CreateRoomInput) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rooms")
    .insert({
      title: input.title,
      dates: input.dates,
      start_time: input.startTime,
      end_time: input.endTime,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to create room");
  }

  redirect(`/room/${data.id}`);
}
