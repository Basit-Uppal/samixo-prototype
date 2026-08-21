"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { MemberHouseholdBookClient } from "./MemberHouseholdBookClient";

export default function MemberHouseholdBookPage() {
  const params = useParams();
  const memberId = typeof params?.memberId === "string" ? params.memberId : "";

  if (!memberId) {
    return (
      <div className="mx-auto max-w-[1400px] px-8 py-8">
        <p className="text-muted">Invalid member.</p>
        <Link href="/family/members" className="mt-4 inline-block text-primary hover:underline">← All Members</Link>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-[1400px] px-8 pt-4">
        <Link href="/family/members" className="text-sm text-muted hover:text-[var(--color-sidebar)]">← All Members</Link>
      </div>
      <MemberHouseholdBookClient memberId={memberId} />
    </>
  );
}
