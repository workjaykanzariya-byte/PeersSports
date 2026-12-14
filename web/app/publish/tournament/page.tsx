'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { RequireAuth } from '@/components/site/RequireAuth';
import { TournamentForm } from '@/components/site/TournamentForm';

function CreateTournamentInner() {
  const sp = useSearchParams();
  const orgId = sp.get('org') || undefined;
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <span className="brand-pill">Tournament Wizard</span>
          <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">Create a Tournament</h1>
        </div>
        <TournamentForm mode="create" initialOrgId={orgId} />
      </div>
    </div>
  );
}

export default function CreateTournamentWizardPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<div className="shell py-12 text-sm text-[#64748B]">Loading...</div>}>
        <CreateTournamentInner />
      </Suspense>
    </RequireAuth>
  );
}
