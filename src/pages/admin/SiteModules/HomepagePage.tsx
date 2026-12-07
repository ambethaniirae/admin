import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Save, ArrowUp, ArrowDown } from 'lucide-react';
import { createSiteModuleService } from '../../../services/siteModuleService';
import { useToast } from '../../../context/ToastContext';
import { Loading } from '../../../components/shared/Loading';
import { ImageUploader } from '../../../components/shared/ImageUploader';

interface HomepageRecord {
  _id: string;
  title: string;
  subtitle?: string;
  brandName?: string;
  heroImage?: { url?: string; filename?: string; alt?: string; caption?: string };
  introduction?: { heading?: string; subheading?: string; body?: string; portraitImage?: string };
  profileSummary?: { heading?: string; location?: string; availability?: string };
  depositPreview?: { heading?: string; summary?: string };
  contactSection?: { heading?: string; description?: string; email?: string; phone?: string; preferredMethod?: string };
  footer?: { tagline?: string; disclaimer?: string; copyright?: string };
  sectionsOrder?: string[];
  sectionVisibility?: Record<string, boolean>;
  status?: 'draft' | 'published';
}

const DEFAULT_ORDER = [
  'hero',
  'introduction',
  'featuredGallery',
  'profileSummary',
  'featuredRates',
  'depositPreview',
  'contact',
];

const SECTION_LABELS: Record<string, string> = {
  hero: 'Hero Banner',
  introduction: 'Introduction',
  featuredGallery: 'Featured Gallery',
  profileSummary: 'Profile Summary',
  featuredRates: 'Featured Rates',
  depositPreview: 'Deposit Policy Preview',
  contact: 'Contact Section',
};

export function HomepagePage() {
  const { showToast } = useToast();
  const service = useMemo(() => createSiteModuleService<HomepageRecord>('homepage'), []);

  const [recordId, setRecordId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('Timeless Elegance & Refined Companionship');
  const [subtitle, setSubtitle] = useState('An editorial sanctuary of warmth, poise, and unhurried connection.');
  const [brandName, setBrandName] = useState('Ayah Bella');
  const [status, setStatus] = useState<'draft' | 'published'>('published');

  const [heroUrl, setHeroUrl] = useState('');
  const [heroFilename, setHeroFilename] = useState('');
  const [heroAlt, setHeroAlt] = useState('');

  const [introHeading, setIntroHeading] = useState('Welcome');
  const [introSubheading, setIntroSubheading] = useState('A Quiet Invitation');
  const [introBody, setIntroBody] = useState('');
  const [introPortrait, setIntroPortrait] = useState('');

  const [location, setLocation] = useState('');
  const [availability, setAvailability] = useState('');
  const [depositSummary, setDepositSummary] = useState('');

  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactDescription, setContactDescription] = useState('');
  const [footerTagline, setFooterTagline] = useState('');
  const [footerDisclaimer, setFooterDisclaimer] = useState('');
  const [footerCopyright, setFooterCopyright] = useState('');

  const [sectionsOrder, setSectionsOrder] = useState<string[]>(DEFAULT_ORDER);
  const [visibility, setVisibility] = useState<Record<string, boolean>>({
    hero: true,
    introduction: true,
    featuredGallery: true,
    profileSummary: true,
    featuredRates: true,
    depositPreview: true,
    contact: true,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await service.getAll();
      const doc = res.data[0];
      if (doc) {
        setRecordId(doc._id);
        setTitle(doc.title || '');
        setSubtitle(doc.subtitle || '');
        setBrandName(doc.brandName || 'Ayah Bella');
        setStatus(doc.status || 'published');
        setHeroUrl(doc.heroImage?.url || '');
        setHeroFilename(doc.heroImage?.filename || '');
        setHeroAlt(doc.heroImage?.alt || '');
        setIntroHeading(doc.introduction?.heading || '');
        setIntroSubheading(doc.introduction?.subheading || '');
        setIntroBody(doc.introduction?.body || '');
        setIntroPortrait(doc.introduction?.portraitImage || '');
        setLocation(doc.profileSummary?.location || '');
        setAvailability(doc.profileSummary?.availability || '');
        setDepositSummary(doc.depositPreview?.summary || '');
        setContactEmail(doc.contactSection?.email || '');
        setContactPhone(doc.contactSection?.phone || '');
        setContactDescription(doc.contactSection?.description || '');
        setFooterTagline(doc.footer?.tagline || '');
        setFooterDisclaimer(doc.footer?.disclaimer || '');
        setFooterCopyright(doc.footer?.copyright || '');
        if (doc.sectionsOrder && doc.sectionsOrder.length > 0) setSectionsOrder(doc.sectionsOrder);
        if (doc.sectionVisibility) setVisibility((prev) => ({ ...prev, ...doc.sectionVisibility }));
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load homepage settings', 'error');
    } finally {
      setLoading(false);
    }
  }, [service, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const moveSection = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= sectionsOrder.length) return;
    setSectionsOrder((prev) => {
      const copy = [...prev];
      [copy[index], copy[nextIndex]] = [copy[nextIndex], copy[index]];
      return copy;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      brandName: brandName.trim(),
      status,
      heroImage: { url: heroUrl.trim(), filename: heroFilename, alt: heroAlt.trim() },
      introduction: {
        heading: introHeading.trim(),
        subheading: introSubheading.trim(),
        body: introBody.trim(),
        portraitImage: introPortrait.trim(),
      },
      profileSummary: { location: location.trim(), availability: availability.trim() },
      depositPreview: { summary: depositSummary.trim() },
      contactSection: {
        email: contactEmail.trim(),
        phone: contactPhone.trim(),
        description: contactDescription.trim(),
      },
      footer: {
        tagline: footerTagline.trim(),
        disclaimer: footerDisclaimer.trim(),
        copyright: footerCopyright.trim(),
      },
      sectionsOrder,
      sectionVisibility: visibility,
    };

    try {
      if (recordId) {
        await service.update(recordId, payload);
      } else {
        const created = await service.create(payload);
        setRecordId(created.data._id);
      }
      showToast('Homepage content saved', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save homepage', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading label="Loading homepage manager..." />;

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Homepage Hero &amp; Branding</h2>
            <p className="text-xs text-slate-500">Published homepage content takes priority over demo fallback data.</p>
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Brand Name</label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Hero Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">Hero Subtitle</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <ImageUploader
          label="Hero Banner Image"
          value={{ url: heroUrl, filename: heroFilename }}
          onUploaded={(files) => {
            setHeroUrl(files[0].url);
            setHeroFilename(files[0].filename);
          }}
          onRemoved={() => {
            setHeroUrl('');
            setHeroFilename('');
          }}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Introduction, Contact &amp; Footer</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Introduction Heading</label>
            <input
              type="text"
              value={introHeading}
              onChange={(e) => setIntroHeading(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Introduction Subheading</label>
            <input
              type="text"
              value={introSubheading}
              onChange={(e) => setIntroSubheading(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">Introduction Body</label>
            <textarea
              rows={4}
              value={introBody}
              onChange={(e) => setIntroBody(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Availability</label>
            <input
              type="text"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Contact Email</label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Contact Phone</label>
            <input
              type="text"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">Deposit Policy Preview Summary</label>
            <textarea
              rows={2}
              value={depositSummary}
              onChange={(e) => setDepositSummary(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">Footer Disclaimer</label>
            <input
              type="text"
              value={footerDisclaimer}
              onChange={(e) => setFooterDisclaimer(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Section ordering & visibility */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Section Order &amp; Visibility</h2>
        <p className="mt-0.5 text-xs text-slate-500">Toggle sections on/off or reorder how they appear on the homepage.</p>
        <ul className="mt-4 divide-y divide-slate-100">
          {sectionsOrder.map((key, idx) => (
            <li key={key} className="flex items-center justify-between py-2.5">
              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={visibility[key] ?? true}
                  onChange={(e) => setVisibility((prev) => ({ ...prev, [key]: e.target.checked }))}
                />
                {SECTION_LABELS[key] || key}
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === sectionsOrder.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Homepage'}
        </button>
      </div>
    </form>
  );
}
