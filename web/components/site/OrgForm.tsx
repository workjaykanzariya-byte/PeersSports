'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';

const ALL_SPORTS = [
  'Cricket', 'Badminton', 'Football', 'Tennis', 'Pickleball', 'Table Tennis',
  'Squash', 'Kabaddi', 'Padel', 'Carrom', 'Volleyball', 'Basketball', 'Chess', 'Race Sports',
];

const ORG_TYPES = ['club', 'academy', 'school', 'association', 'community', 'corporate'];

export interface OrgFormInitial {
  name?: string;
  slug?: string;
  type?: string;
  city?: string;
  description?: string;
  sports?: string[];
  logo_url?: string;
  banner_url?: string;
  contacts?: { email?: string; phone?: string };
  social_links?: { instagram?: string; website?: string };
}

export function OrgForm({
  mode,
  slugParam,
  initial,
}: {
  mode: 'create' | 'edit';
  slugParam?: string;
  initial?: OrgFormInitial;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [type, setType] = useState(initial?.type || 'club');
  const [city, setCity] = useState(initial?.city || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [sports, setSports] = useState<string[]>(initial?.sports || ['Cricket']);
  const [logoUrl, setLogoUrl] = useState(initial?.logo_url || '');
  const [bannerUrl, setBannerUrl] = useState(initial?.banner_url || '');
  const [contactEmail, setContactEmail] = useState(initial?.contacts?.email || '');
  const [contactPhone, setContactPhone] = useState(initial?.contacts?.phone || '');
  const [instagram, setInstagram] = useState(initial?.social_links?.instagram || '');
  const [website, setWebsite] = useState(initial?.social_links?.website || '');
  const [err, setErr] = useState<string | null>(null);

  function toggleSport(s: string) {
    setSports((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!name.trim() || !city.trim()) return setErr('Name and city are required.');

    const payload = {
      name,
      slug: slug || undefined,
      type,
      city,
      description: description || undefined,
      sports,
      logo_url: logoUrl || null,
      banner_url: bannerUrl || null,
      contacts: { email: contactEmail || null, phone: contactPhone || null },
      social_links: { instagram: instagram || null, website: website || null },
    };

    try {
      if (mode === 'create') {
        const res = await api.post<{ data: { slug: string } }>('/organisations', payload);
        router.push(`/c/${res.data.slug}`);
      } else {
        const res = await api.patch<{ data: { slug: string } }>(`/organisations/${slugParam}`, payload);
        router.push(`/c/${res.data.slug}`);
      }
    } catch (e: any) {
      setErr(e?.message || 'Could not save organisation.');
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm space-y-4">
      {err && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-[#E11D48]">{err}</div>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="org-name" className="block text-xs font-semibold text-[#0F172A]">
            Organisation Name <span className="text-[#E11D48]">*</span>
          </label>
          <input id="org-name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
        </div>
        <div>
          <label htmlFor="org-slug" className="block text-xs font-semibold text-[#0F172A]">
            URL Slug {mode === 'edit' && <span className="text-[#E11D48]">*</span>}
          </label>
          <input id="org-slug" required={mode === 'edit'} value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated-if-empty" className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="org-type" className="block text-xs font-semibold text-[#0F172A]">
            Organisation Type <span className="text-[#E11D48]">*</span>
          </label>
          <select id="org-type" value={type} onChange={(e) => setType(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm capitalize">
            {ORG_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="org-city" className="block text-xs font-semibold text-[#0F172A]">
            City <span className="text-[#E11D48]">*</span>
          </label>
          <input id="org-city" required value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold text-[#0F172A]">Sports</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {ALL_SPORTS.map((s) => {
            const active = sports.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleSport(s)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active ? 'bg-[#1D4ED8] text-white' : 'border border-[#DDE3EE] bg-[#F8FAFC] text-[#64748B]'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="org-desc" className="block text-xs font-semibold text-[#0F172A]">Description</label>
        <textarea id="org-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-xl border border-[#8190A7] p-3.5 text-sm" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="org-logo" className="block text-xs font-semibold text-[#0F172A]">Logo URL</label>
          <input id="org-logo" type="url" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
        </div>
        <div>
          <label htmlFor="org-banner" className="block text-xs font-semibold text-[#0F172A]">Banner URL</label>
          <input id="org-banner" type="url" value={bannerUrl} onChange={(e) => setBannerUrl(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="org-cemail" className="block text-xs font-semibold text-[#0F172A]">Contact Email</label>
          <input id="org-cemail" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
        </div>
        <div>
          <label htmlFor="org-cphone" className="block text-xs font-semibold text-[#0F172A]">Contact Phone</label>
          <input id="org-cphone" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="org-ig" className="block text-xs font-semibold text-[#0F172A]">Instagram URL</label>
          <input id="org-ig" value={instagram} onChange={(e) => setInstagram(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
        </div>
        <div>
          <label htmlFor="org-web" className="block text-xs font-semibold text-[#0F172A]">Website URL</label>
          <input id="org-web" value={website} onChange={(e) => setWebsite(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
        </div>
      </div>

      <GalaxyButton type="submit" variant="gradient" size="default" className="w-full">
        {mode === 'create' ? 'Create Organisation' : 'Save Changes'}
      </GalaxyButton>
    </form>
  );
}
