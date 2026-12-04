import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MeetingForm from "@/components/MeetingForm";
import { updateMeeting } from "@/lib/actions";
import { getMeetingById } from "@/lib/meetings-db";
import { meetingToFormValues } from "@/lib/meeting-form";

export const metadata: Metadata = {
  title: "Edit Meeting",
  description: "Update an existing ward sacrament meeting program.",
};

async function EditMeetingContent({
  params,
}: {
  params: PageProps<"/meetings/[id]/edit">["params"];
}) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const meeting = await getMeetingById(Number(id));

  if (!meeting) {
    notFound();
  }

  return (
    <MeetingForm
      action={updateMeeting.bind(null, meeting.id)}
      initialValues={meetingToFormValues(meeting)}
      submitLabel="Save changes"
    />
  );
}

export default function EditMeetingPage({
  params,
}: PageProps<"/meetings/[id]/edit">) {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Edit Meeting</h1>
      <div className="mt-6">
        <Suspense
          fallback={<p className="text-sm text-muted">Loading meeting...</p>}
        >
          <EditMeetingContent params={params} />
        </Suspense>
      </div>
    </div>
  );
}
