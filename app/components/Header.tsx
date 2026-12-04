import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/auth";
import SignOutButton from "@/components/SignOutButton";
import { WARD_NAME } from "@/lib/config";
import { formatDate } from "@/lib/format";
import { getToday } from "@/lib/today";
import NavLinks from "./NavLinks";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/meetings", label: "Meetings" },
];

async function HeaderAuthControls() {
  const session = await auth();

  if (session?.user) {
    return (
      <div className="flex items-center gap-2">
        <span className="hidden text-xs text-muted sm:inline">
          {session.user.name ?? session.user.email}
        </span>
        <SignOutButton />
      </div>
    );
  }

  return (
    <Link
      href="/login"
      className="rounded-full border border-primary px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      Sign In
    </Link>
  );
}

export default async function Header() {
  const today = await getToday();

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface/90 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-6 py-3">
        <div>
          <p className="font-heading text-lg font-semibold leading-tight text-primary">
            {WARD_NAME}
          </p>
          <p className="text-xs text-muted">{formatDate(today)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Suspense fallback={null}>
            <NavLinks links={NAV_LINKS} />
          </Suspense>
          <Suspense fallback={null}>
            <HeaderAuthControls />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
