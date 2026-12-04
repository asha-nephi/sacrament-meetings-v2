import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MeetingDetail from "@/app/components/MeetingDetail";
import { WARD_NAME } from "@/lib/config";
import { formatDate, MEETING_TYPE_LABELS } from "@/lib/format";
import { getMeetingById } from "@/lib/meetings-db";

export async function generateMetadata({
  params,
}: PageProps<"/meetings/[id]">): Promise<Metadata> {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return {
      title: "Meeting Not Found",
      description: `The requested ${WARD_NAME} sacrament meeting could not be found.`,
    };
  }

  const meeting = await getMeetingById(Number(id));

  if (!meeting) {
    return {
      title: "Meeting Not Found",
      description: `The requested ${WARD_NAME} sacrament meeting could not be found.`,
    };
  }

  const formattedDate = formatDate(meeting.date);
  const typeLabel =
    MEETING_TYPE_LABELS[meeting.meetingType] ?? meeting.meetingType;
  const title = `${formattedDate} — ${typeLabel}`;
  const description = `${WARD_NAME} ${typeLabel.toLowerCase()} on ${formattedDate}, presided by ${meeting.presiding}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
  };
}

async function MeetingContent({
  params,
}: {
  params: PageProps<"/meetings/[id]">["params"];
}) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const meeting = await getMeetingById(Number(id));

  if (!meeting) {
    notFound();
  }

  return <MeetingDetail meeting={meeting} />;
}

export default function MeetingPage({
  params,
}: PageProps<"/meetings/[id]">) {
  return (
    <Suspense
      fallback={<p className="text-sm text-muted">Loading meeting...</p>}
    >
      <MeetingContent params={params} />
    </Suspense>
  );
}
