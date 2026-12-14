import { SITE } from '@/lib/data/site';

export default function PrivacyPage() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-14">
      <div className="shell max-w-3xl space-y-6 rounded-2xl border border-[#DDE3EE] bg-white p-8 shadow-sm">
        <span className="brand-pill">Legal · Draft — Replace Address Before Launch</span>
        <h1 className="text-3xl font-semibold text-[#0F172A]">Privacy Policy</h1>
        <p className="text-sm leading-relaxed text-[#64748B]">
          This Privacy Policy explains how <strong>{SITE.name}</strong> ({SITE.domain}) collects,
          uses, and safeguards information provided by players, organizers, crew members, and team
          owners.
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A]">1. Information We Collect</h2>
          <p className="text-sm text-[#64748B]">
            We collect account details (name, email, phone), tournament and auction registration
            information, contact/demo inquiry submissions, and standard usage analytics to operate and
            improve {SITE.name}.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A]">2. Payments via Razorpay</h2>
          <p className="text-sm text-[#64748B]">
            Online entry fees and venue bookings are processed through Razorpay. {SITE.name} does
            not store your raw card, UPI PIN, or netbanking credentials; we store only Razorpay
            order/payment identifiers and verification status.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A]">3. Crew Privacy</h2>
          <p className="text-sm text-[#64748B]">
            Crew member phone numbers remain private and are not exposed publicly until a booking
            request is accepted.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A]">4. Contact for Privacy Inquiries</h2>
          <p className="text-sm text-[#64748B]">
            Questions or deletion requests may be sent to <strong>{SITE.email}</strong> (Address:{' '}
            {SITE.address}).
          </p>
        </section>
      </div>
    </div>
  );
}
