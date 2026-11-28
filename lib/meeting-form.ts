import type { SacramentMeeting } from "./types";

export type MeetingFormValues = Record<string, string>;

// Turns a saved meeting into the plain text values the form fields use.
export function meetingToFormValues(
  meeting: SacramentMeeting,
): MeetingFormValues {
  return {
    date: meeting.date,
    meetingType: meeting.meetingType,
    presiding: meeting.presiding,
    conducting: meeting.conducting,
    announcements: (meeting.announcements ?? []).join("\n"),
    openingHymnNumber: String(meeting.openingHymn.number),
    openingHymnTitle: meeting.openingHymn.title,
    openingPrayer: meeting.openingPrayer,
    wardBusiness: meeting.wardBusiness
      .map((item) => item.description)
      .join("\n"),
    stakeBusiness: meeting.stakeBusiness ? "on" : "",
    sacramentHymnNumber: String(meeting.sacramentHymn.number),
    sacramentHymnTitle: meeting.sacramentHymn.title,
    speakers: meeting.speakers
      .map((item) =>
        item.type === "musical-number"
          ? `${item.name} | ${item.topic} | musical-number`
          : `${item.name} | ${item.topic}`,
      )
      .join("\n"),
    closingHymnNumber: String(meeting.closingHymn.number),
    closingHymnTitle: meeting.closingHymn.title,
    closingPrayer: meeting.closingPrayer,
  };
}
