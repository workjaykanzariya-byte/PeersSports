import { SITE } from '@/lib/data/site';

export default function TermsPage() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-14">
      <div className="shell max-w-3xl space-y-6 rounded-2xl border border-[#DDE3EE] bg-white p-8 shadow-sm">
        <span className="brand-pill">Legal · Draft — Replace Address Before Launch</span>
        <h1 className="text-3xl font-semibold text-[#0F172A]">Terms of Service</h1>
        <p className="text-sm leading-relaxed text-[#64748B]">
          By accessing or using <strong>{SITE.name}</strong> ({SITE.domain}) and its companion
          mobile app, you agree to these Terms of Service.
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A]">1. Responsible Platform Use</h2>
          <p className="text-sm text-[#64748B]">
            Players, organizers, crew members, and team owners agree to use {SITE.name} responsibly,
            provide accurate registration details, avoid abuse of community or live scoring tools,
            and respect fellow participants.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A]">2. Tournament Registrations &amp; Razorpay Payments</h2>
          <p className="text-sm text-[#64748B]">
            Paid tournament entries and venue bookings are processed via Razorpay. Refund and
            cancellation eligibility for a specific event is governed by the tournament organizer’s
            published rules and schedule.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A]">3. Player Auctions</h2>
          <p className="text-sm text-[#64748B]">
            Live auction bidding on {SITE.name} uses virtual team purses and points only. No real
            money wagering takes place inside live auction rooms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A]">4. Evolving Platform &amp; Legal Contact</h2>
          <p className="text-sm text-[#64748B]">
            {SITE.name} features and workflows evolve continuously. For legal or compliance
            inquiries, contact <strong>{SITE.email}</strong> (Address: {SITE.address}).
          </p>
        </section>
      </div>
    </div>
  );
}
