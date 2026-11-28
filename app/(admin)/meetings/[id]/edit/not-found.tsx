import Link from "next/link";

export default function EditMeetingNotFound() {
  return (
    <div
      role="alert"
      className="rounded-card border border-border bg-surface p-6"
    >
      <h2 className="text-xl font-semibold">Meeting not found</h2>
      <p className="mt-2 text-sm text-muted">
        We could not find that meeting. It may have been deleted, or the link
        may be wrong.
      </p>
      <Link
        href="/meetings"
        className="mt-4 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        Back to meetings
      </Link>
    </div>
  );
}
