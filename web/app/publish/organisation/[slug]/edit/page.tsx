'use client';

import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { OrgForm, type OrgFormInitial } from '@/components/site/OrgForm';
import { RequireAuth } from '@/components/site/RequireAuth';
import { ErrorRetry } from '@/components/ui/StateViews';

export default function EditOrganisationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['edit-org', slug],
    queryFn: () => api.get<{ data: OrgFormInitial }>(`/organisations/${slug}`),
  });

  if (isLoading) return <div className="shell py-12"><div className="h-72 max-w-2xl animate-pulse rounded-2xl bg-slate-100" /></div>;
  if (isError || !data?.data) return <div className="shell max-w-2xl py-12"><ErrorRetry onRetry={() => refetch()} /></div>;

  return (
    <RequireAuth>
    <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
      <div className="mx-auto max-w-2xl space-y-5">
        <div>
          <span className="brand-pill">Edit Organisation</span>
          <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">Update Organisation</h1>
        </div>
        <OrgForm mode="edit" slugParam={slug} initial={data.data} />
      </div>
    </div>
    </RequireAuth>
  );
}
