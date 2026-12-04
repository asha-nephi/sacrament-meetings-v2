"use server";

import { AuthError } from "next-auth";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, signIn, signOut } from "@/auth";
import {
  addMeeting,
  updateMeeting as updateMeetingInDb,
  deleteMeeting as deleteMeetingInDb,
  type MeetingInput,
} from "@/lib/meetings-db";

async function requireBishopricSession() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Authentication required to manage sacrament meetings.");
  }
  return session;
}

function sanitizeRedirectPath(raw: FormDataEntryValue | null): string {
  if (typeof raw !== "string" || raw.trim() === "") {
    return "/meetings";
  }
  if (raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      parsed.pathname.startsWith("/") &&
      !parsed.pathname.startsWith("//")
    ) {
      return `${parsed.pathname}${parsed.search}`;
    }
  } catch {
    // ignore malformed URLs
  }
  return "/meetings";
}

export async function authenticate(
  _prevState: string | undefined,
  formData: FormData,
): Promise<string | undefined> {
  const email = formData.get("email");
  const password = formData.get("password");
  const redirectTo = sanitizeRedirectPath(formData.get("callbackUrl"));

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return "Invalid email or password.";
        default:
          return "Something went wrong. Please try again.";
      }
    }
    throw error;
  }
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

export type State = {
  message?: string | null;
  errors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};

// React clears uncontrolled fields after a form action, so we send the
// submitted values back and use them as each field's defaultValue.
function rawValues(formData: FormData): Record<string, string> {
  return Object.fromEntries(formData) as Record<string, string>;
}

const MEETING_TYPES = [
  "testimony",
  "regular",
  "stake",
  "general",
  "special",
] as const;

const MeetingFormSchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
    meetingType: z.enum(MEETING_TYPES, "Choose a meeting type."),
    presiding: z.string().trim().min(1, "Enter who is presiding."),
    conducting: z.string().trim(),
    announcements: z.string().trim(),
    openingHymnNumber: z.coerce
      .number()
      .int()
      .min(0, "Use 0 or a hymn number."),
    openingHymnTitle: z.string().trim(),
    openingPrayer: z.string().trim(),
    wardBusiness: z.string().trim(),
    stakeBusiness: z.string().optional(),
    sacramentHymnNumber: z.coerce
      .number()
      .int()
      .min(0, "Use 0 or a hymn number."),
    sacramentHymnTitle: z.string().trim(),
    speakers: z.string().trim(),
    closingHymnNumber: z.coerce
      .number()
      .int()
      .min(0, "Use 0 or a hymn number."),
    closingHymnTitle: z.string().trim(),
    closingPrayer: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    // Stake and general meetings have no local program, so only the other
    // meeting types need the full set of fields.
    if (data.meetingType === "stake" || data.meetingType === "general") {
      return;
    }

    const required: [keyof typeof data, string][] = [
      ["conducting", "Enter who is conducting."],
      ["openingHymnTitle", "Enter the opening hymn title."],
      ["openingPrayer", "Enter who gives the opening prayer."],
      ["sacramentHymnTitle", "Enter the sacrament hymn title."],
      ["closingHymnTitle", "Enter the closing hymn title."],
      ["closingPrayer", "Enter who gives the closing prayer."],
    ];

    for (const [field, message] of required) {
      if (!data[field]) {
        ctx.addIssue({ code: "custom", path: [field], message });
      }
    }
  });

type MeetingFormData = z.infer<typeof MeetingFormSchema>;

function lines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

// Speaker lines look like "Name | Topic" or "Name | Topic | musical-number".
function toMeetingInput(data: MeetingFormData): MeetingInput {
  return {
    date: data.date,
    meetingType: data.meetingType,
    presiding: data.presiding,
    conducting: data.conducting,
    announcements: lines(data.announcements),
    openingHymn: {
      number: data.openingHymnNumber,
      title: data.openingHymnTitle,
    },
    openingPrayer: data.openingPrayer,
    wardBusiness: lines(data.wardBusiness).map((description) => ({
      description,
    })),
    stakeBusiness: data.stakeBusiness === "on",
    sacramentHymn: {
      number: data.sacramentHymnNumber,
      title: data.sacramentHymnTitle,
    },
    speakers: lines(data.speakers).map((line) => {
      const [name, topic = "", type] = line
        .split("|")
        .map((part) => part.trim());
      return {
        name,
        topic,
        type: type === "musical-number" ? "musical-number" : "speaker",
      };
    }),
    closingHymn: {
      number: data.closingHymnNumber,
      title: data.closingHymnTitle,
    },
    closingPrayer: data.closingPrayer,
  };
}

function isDuplicateDate(error: unknown): boolean {
  return error instanceof Error && /duplicate key|unique/i.test(error.message);
}

export async function createMeeting(
  _prevState: State,
  formData: FormData,
): Promise<State> {
  await requireBishopricSession();

  const parsed = MeetingFormSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return {
      message: "Please fix the errors below.",
      errors: z.flattenError(parsed.error).fieldErrors,
      values: rawValues(formData),
    };
  }

  try {
    await addMeeting(toMeetingInput(parsed.data));
  } catch (error) {
    if (isDuplicateDate(error)) {
      return {
        message: "Please fix the errors below.",
        errors: { date: ["A meeting already exists for that date."] },
        values: rawValues(formData),
      };
    }

    console.error("createMeeting failed:", error);
    throw new Error("Could not create the meeting. Please try again.");
  }

  revalidatePath("/meetings");
  redirect("/meetings");
}

export async function updateMeeting(
  id: number,
  _prevState: State,
  formData: FormData,
): Promise<State> {
  await requireBishopricSession();

  const parsed = MeetingFormSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return {
      message: "Please fix the errors below.",
      errors: z.flattenError(parsed.error).fieldErrors,
      values: rawValues(formData),
    };
  }

  try {
    const updated = await updateMeetingInDb(id, toMeetingInput(parsed.data));

    if (!updated) {
      return { message: "That meeting no longer exists." };
    }
  } catch (error) {
    if (isDuplicateDate(error)) {
      return {
        message: "Please fix the errors below.",
        errors: { date: ["A meeting already exists for that date."] },
        values: rawValues(formData),
      };
    }

    console.error("updateMeeting failed:", error);
    throw new Error("Could not update the meeting. Please try again.");
  }

  revalidatePath("/meetings");
  revalidatePath(`/meetings/${id}`);
  redirect("/meetings");
}

export async function deleteMeeting(id: number): Promise<void> {
  await requireBishopricSession();

  try {
    await deleteMeetingInDb(id);
  } catch (error) {
    console.error("deleteMeeting failed:", error);
    throw new Error("Could not delete the meeting. Please try again.");
  }

  revalidatePath("/meetings");
  redirect("/meetings");
}
