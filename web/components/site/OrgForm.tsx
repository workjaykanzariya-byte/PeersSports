'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, API_BASE_URL, getAuthToken } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';

const ALL_SPORTS = [
  'Cricket', 'Badminton', 'Football', 'Tennis', 'Pickleball', 'Table Tennis',
  'Squash', 'Kabaddi', 'Padel', 'Carrom', 'Volleyball', 'Basketball', 'Chess', 'Race Sports',
];

const ORG_TYPES = [
  'School',
  'College',
  'Sports Club / Academy',
  'Sports Turf / Arena',
  'Sports Association',
  'Independent Organizer',
  'Corporate Company',
  'Apartment Association',
  'Alumni Group',
  'Other',
];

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
  social_links?: {
    website?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
    x?: string;
    linkedin?: string;
    whatsapp?: string;
  };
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
  const [type, setType] = useState(initial?.type || ORG_TYPES[2]);
  const [city, setCity] = useState(initial?.city || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [sports, setSports] = useState<string[]>(initial?.sports || ['Cricket']);
  const [logoUrl, setLogoUrl] = useState(initial?.logo_url || '');
  const [bannerUrl, setBannerUrl] = useState(initial?.banner_url || '');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [contactEmail, setContactEmail] = useState(initial?.contacts?.email || '');
  const [contactPhone, setContactPhone] = useState(initial?.contacts?.phone || '');
  const [website, setWebsite] = useState(initial?.social_links?.website || '');
  const [instagram, setInstagram] = useState(initial?.social_links?.instagram || '');
  const [facebook, setFacebook] = useState(initial?.social_links?.facebook || '');
  const [youtube, setYoutube] = useState(initial?.social_links?.youtube || '');
  const [xHandle, setXHandle] = useState(initial?.social_links?.x || '');
  const [linkedin, setLinkedin] = useState(initial?.social_links?.linkedin || '');
  const [whatsapp, setWhatsapp] = useState(initial?.social_links?.whatsapp || '');
  const [err, setErr] = useState<string | null>(null);

  function toggleSport(s: string) {
    setSports((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  async function handleLogoUpload(file: File | null) {
    if (!file) return;
    setUploadingLogo(true);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'logos');
      const token = getAuthToken();
      const res = await fetch(`${API_BASE_URL}/uploads`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      if (!res.ok) throw new Error('Logo upload failed');
      const json = await res.json();
      setLogoUrl(json.url);
    } catch (e: any) {
      setErr(e?.message || 'Could not upload logo file.');
    } finally {
      setUploadingLogo(false);
    }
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
      social_links: {
        website: website || null,
        instagram: instagram || null,
        facebook: facebook || null,
        youtube: youtube || null,
        x: xHandle || null,
        linkedin: linkedin || null,
        whatsapp: whatsapp || null,
      },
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
          <select id="org-type" value={type} onChange={(e) => setType(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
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
          <label htmlFor="org-logo-file" className="block text-xs font-semibold text-[#0F172A]">
            Logo (optional image upload)
          </label>
          <input
            id="org-logo-file"
            type="file"
            accept="image/*"
            onChange={(e) => handleLogoUpload(e.target.files?.[0] ?? null)}
            className="mt-1 block w-full text-xs text-[#64748B] file:mr-3 file:rounded-full file:border-0 file:bg-[#F1F5F9] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#0F172A]"
          />
          {uploadingLogo && <p className="mt-1 text-xs text-[#1D4ED8]">Uploading logo...</p>}
          {logoUrl && <p className="mt-1 text-xs text-emerald-700 truncate">Uploaded: {logoUrl}</p>}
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

      <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]">Social Links</span>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="org-web" className="block text-xs font-semibold text-[#0F172A]">Website</label>
            <input id="org-web" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="org-ig" className="block text-xs font-semibold text-[#0F172A]">Instagram</label>
            <input id="org-ig" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="https://instagram.com/..." className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="org-fb" className="block text-xs font-semibold text-[#0F172A]">Facebook</label>
            <input id="org-fb" value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="https://facebook.com/..." className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="org-yt" className="block text-xs font-semibold text-[#0F172A]">YouTube</label>
            <input id="org-yt" value={youtube} onChange={(e) => setYoutube(e.target.value)} placeholder="https://youtube.com/..." className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="org-x" className="block text-xs font-semibold text-[#0F172A]">X (Twitter)</label>
            <input id="org-x" value={xHandle} onChange={(e) => setXHandle(e.target.value)} placeholder="https://x.com/..." className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="org-li" className="block text-xs font-semibold text-[#0F172A]">LinkedIn</label>
            <input id="org-li" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="https://linkedin.com/..." className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="org-wa" className="block text-xs font-semibold text-[#0F172A]">WhatsApp</label>
            <input id="org-wa" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="https://wa.me/..." className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
          </div>
        </div>
      </div>

      <GalaxyButton type="submit" variant="gradient" size="default" className="w-full" disabled={uploadingLogo}>
        {mode === 'create' ? 'Create Organisation' : 'Save Changes'}
      </GalaxyButton>
    </form>
  );
}
