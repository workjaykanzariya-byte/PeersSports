import { OrgForm } from '@/components/site/OrgForm';
import { RequireAuth } from '@/components/site/RequireAuth';

export default function NewOrganisationPage() {
  return (
    <RequireAuth>
      <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
        <div className="mx-auto max-w-2xl space-y-5">
          <div>
            <span className="brand-pill">New Organisation</span>
            <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">Create Organisation</h1>
          </div>
          <OrgForm mode="create" />
        </div>
      </div>
    </RequireAuth>
  );
}
