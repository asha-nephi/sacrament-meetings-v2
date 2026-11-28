import { Suspense } from "react";
import Link from "next/link";
import MeetingCard from "@/app/components/MeetingCard";
import DeleteMeetingButton from "@/components/DeleteMeetingButton";
import { MeetingSearch } from "@/components/MeetingSearch";
import { Pagination } from "@/components/Pagination";
import { formatDate } from "@/lib/format";
import { getMeetings, getMeetingsTotalPages } from "@/lib/meetings-db";

type MeetingsPageProps = PageProps<"/meetings">;

async function MeetingsList({
  searchParams,
}: {
  searchParams: MeetingsPageProps["searchParams"];
}) {
  const params = await searchParams;
  const rawQuery = params?.query;
  const query = typeof rawQuery === "string" ? rawQuery : "";
  const currentPage = Math.max(1, Math.trunc(Number(params?.page)) || 1);

  const [meetings, totalPages] = await Promise.all([
    getMeetings(query, currentPage),
    getMeetingsTotalPages(query),
  ]);

  return (
    <>
      {meetings.length === 0 ? (
        <p className="mt-6 text-sm text-muted">No meetings found.</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {meetings.map((meeting) => (
            <div key={meeting.id} className="flex flex-col gap-2">
              <MeetingCard meeting={meeting} />
              <div className="flex items-center gap-4 px-1 text-sm print:hidden">
                <Link
                  href={`/meetings/${meeting.id}/edit`}
                  aria-label={`Edit meeting on ${formatDate(meeting.date)}`}
                  className="text-primary underline hover:opacity-80"
                >
                  Edit
                </Link>
                <DeleteMeetingButton
                  id={meeting.id}
                  dateLabel={formatDate(meeting.date)}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6">
        <Suspense fallback={null}>
          <Pagination totalPages={totalPages} />
        </Suspense>
      </div>
    </>
  );
}

export default function MeetingsPage(props: MeetingsPageProps) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Sacrament Meetings</h1>
        <Link
          href="/meetings/new"
          className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 print:hidden"
        >
          Create meeting
        </Link>
      </div>
      <div className="mt-4 print:hidden">
        <Suspense fallback={null}>
          <MeetingSearch />
        </Suspense>
      </div>

      <Suspense
        fallback={
          <p className="mt-6 text-sm text-muted">Loading meetings...</p>
        }
      >
        <MeetingsList searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
