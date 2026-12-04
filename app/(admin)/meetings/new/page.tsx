import type { Metadata } from "next";
import MeetingForm from "@/components/MeetingForm";
import { createMeeting } from "@/lib/actions";

export const metadata: Metadata = {
  title: "Create Meeting",
  description: "Schedule a new sacrament meeting program for the ward.",
};

export default function NewMeetingPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Create Meeting</h1>
      <div className="mt-6">
        <MeetingForm action={createMeeting} submitLabel="Create meeting" />
      </div>
    </div>
  );
}
