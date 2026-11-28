"use client";

import { deleteMeeting } from "@/lib/actions";

export default function DeleteMeetingButton({
  id,
  dateLabel,
}: {
  id: number;
  dateLabel: string;
}) {
  return (
    <form
      action={deleteMeeting.bind(null, id)}
      onSubmit={(event) => {
        if (
          !window.confirm(
            `Delete the meeting on ${dateLabel}? This cannot be undone.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        aria-label={`Delete meeting on ${dateLabel}`}
        className="text-red-700 underline hover:opacity-80"
      >
        Delete
      </button>
    </form>
  );
}
