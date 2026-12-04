import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { WARD_NAME } from "@/lib/config";
import { getMeetings } from "@/lib/meetings-db";
import { toISODateString } from "@/lib/format";

export const metadata: Metadata = {
  title: "This Sunday's Meeting",
  description: `View the current Sunday's sacrament meeting program for ${WARD_NAME}.`,
};

export default async function CurrentMeetingPage() {
  await connection();

  const today = new Date();
  const dayOfWeek = today.getDay();
  const sunday = new Date(today);
  sunday.setDate(today.getDate() - dayOfWeek);

  const [meeting] = await getMeetings("", 1, toISODateString(sunday));

  redirect(meeting ? `/meetings/${meeting.id}` : "/meetings");
}
