import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import SignOutButton from "@/components/SignOutButton";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3 text-sm">
        <p className="text-muted">
          Signed in as{" "}
          <span className="font-medium text-foreground">
            {session.user.name ?? session.user.email}
          </span>
        </p>
        <SignOutButton />
      </div>
      {children}
    </>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <Suspense
        fallback={
          <p role="status" className="text-sm text-muted">
            Checking bishopric session...
          </p>
        }
      >
        <AdminGuard>{children}</AdminGuard>
      </Suspense>
    </div>
  );
}
