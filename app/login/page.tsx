import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import { WARD_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: "Bishopric Sign In",
  description: `Sign in with a ${WARD_NAME} bishopric account to create, edit, or delete sacrament meeting programs.`,
};

function sanitizeCallbackUrl(raw: string | string[] | undefined): string {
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

async function LoginFormWrapper({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(params?.callbackUrl);

  return <LoginForm callbackUrl={callbackUrl} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-6 py-14">
      <div className="rounded-card border border-border bg-surface p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Bishopric Access
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-primary">Sign In</h1>
        <p className="mt-2 text-sm text-muted">
          Sign in to manage {WARD_NAME} sacrament meeting schedules and
          programs.
        </p>

        <div className="mt-6">
          <Suspense
            fallback={
              <p className="text-sm text-muted">Loading sign-in form...</p>
            }
          >
            <LoginFormWrapper searchParams={searchParams} />
          </Suspense>
        </div>

        <p className="mt-6 border-t border-border pt-4 text-center text-xs text-muted">
          Looking for Sunday&apos;s program?{" "}
          <Link href="/meetings" className="text-primary underline">
            Browse public meetings
          </Link>
        </p>
      </div>
    </div>
  );
}
