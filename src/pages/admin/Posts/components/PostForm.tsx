import { useState, type FormEvent } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import type { Post, PostAttribute, PostDonation, PostImage, PostScheduleItem } from '../../../../types';

interface PostFormProps {
  initialData?: Partial<Post>;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (payload: Partial<Post>) => Promise<void>;
}

const splitCommaList = (value: string): string[] =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export function PostForm({ initialData, submitLabel, submitting, onSubmit }: PostFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [category, setCategory] = useState(initialData?.category || 'general');
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>(initialData?.status || 'draft');
  const [description, setDescription] = useState(initialData?.description || '');

  // Header & Main image
  const [bannerTitle, setBannerTitle] = useState(initialData?.header?.bannerTitle || '');
  const [subtitle, setSubtitle] = useState(initialData?.header?.subtitle || '');
  const [mainImageUrl, setMainImageUrl] = useState(initialData?.mainImage?.url || '');
  const [mainImageCaption, setMainImageCaption] = useState(initialData?.mainImage?.caption || '');

  // Profile & Contact
  const [displayName, setDisplayName] = useState(initialData?.profile?.displayName || '');
  const [tagline, setTagline] = useState(initialData?.profile?.tagline || '');
  const [about, setAbout] = useState(initialData?.profile?.about || '');
  const [location, setLocation] = useState(initialData?.profile?.location || '');
  const [city, setCity] = useState(initialData?.profile?.city || '');
  const [stateName, setStateName] = useState(initialData?.profile?.state || '');
  const [country, setCountry] = useState(initialData?.profile?.country || '');
  const [contactEmail, setContactEmail] = useState(initialData?.profile?.contact?.email || '');
  const [contactPhone, setContactPhone] = useState(initialData?.profile?.contact?.phone || '');
  const [contactWebsite, setContactWebsite] = useState(initialData?.profile?.contact?.website || '');

  // Dynamic arrays
  const [gallery, setGallery] = useState<PostImage[]>(initialData?.gallery || []);
  const [attributes, setAttributes] = useState<PostAttribute[]>(
    initialData?.attributes || [
      { label: 'Eyes', value: '', order: 0 },
      { label: 'Hair', value: '', order: 1 },
      { label: 'Height', value: '', order: 2 },
    ]
  );
  const [donations, setDonations] = useState<PostDonation[]>(initialData?.donations || []);
  const [schedule, setSchedule] = useState<PostScheduleItem[]>(initialData?.schedule || []);

  // Additional info
  const [paymentTypesText, setPaymentTypesText] = useState((initialData?.paymentTypes || []).join(', '));
  const [availabilityStatus, setAvailabilityStatus] = useState(initialData?.availability?.status || '');
  const [availabilityNotes, setAvailabilityNotes] = useState(initialData?.availability?.notes || '');
  const [incall, setIncall] = useState(Boolean(initialData?.availability?.incall));
  const [outcall, setOutcall] = useState(Boolean(initialData?.availability?.outcall));

  const [screeningRequired, setScreeningRequired] = useState(initialData?.screening?.required ?? true);
  const [screeningInstructions, setScreeningInstructions] = useState(initialData?.screening?.instructions || '');
  const [screeningMethodsText, setScreeningMethodsText] = useState(
    (initialData?.screening?.acceptedMethods || []).join(', ')
  );

  const [restrictionsText, setRestrictionsText] = useState(
    (initialData?.restrictionsAndPreferences?.restrictions || []).join(', ')
  );
  const [preferencesText, setPreferencesText] = useState(
    (initialData?.restrictionsAndPreferences?.preferences || []).join(', ')
  );
  const [footerDisclaimer, setFooterDisclaimer] = useState(initialData?.footer?.disclaimer || '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const cleanAttributes = attributes
      .filter((a) => a.label.trim() && a.value.trim())
      .map((a, idx) => ({ label: a.label.trim(), value: a.value.trim(), order: idx }));

    const cleanGallery = gallery
      .filter((g) => g.url.trim())
      .map((g, idx) => ({
        url: g.url.trim(),
        alt: g.alt?.trim() || '',
        caption: g.caption?.trim() || '',
        order: idx,
      }));

    const cleanDonations = donations
      .filter((d) => d.duration.trim())
      .map((d) => ({
        duration: d.duration.trim(),
        amount: Number(d.amount) || 0,
        currency: d.currency?.trim() || 'USD',
        label: d.label?.trim() || '',
        notes: d.notes?.trim() || '',
      }));

    const cleanSchedule = schedule
      .filter((s) => s.day.trim())
      .map((s) => ({
        day: s.day.trim(),
        startTime: s.startTime?.trim() || '',
        endTime: s.endTime?.trim() || '',
        available: s.available ?? true,
        notes: s.notes?.trim() || '',
      }));

    const payload: Partial<Post> = {
      title: title.trim(),
      ...(slug.trim() ? { slug: slug.trim().toLowerCase() } : {}),
      category: category.trim() || 'general',
      status,
      description: description.trim(),
      header: {
        bannerTitle: bannerTitle.trim(),
        subtitle: subtitle.trim(),
      },
      mainImage: {
        url: mainImageUrl.trim(),
        caption: mainImageCaption.trim(),
      },
      gallery: cleanGallery,
      profile: {
        displayName: displayName.trim(),
        tagline: tagline.trim(),
        about: about.trim(),
        location: location.trim(),
        city: city.trim(),
        state: stateName.trim(),
        country: country.trim(),
        contact: {
          email: contactEmail.trim(),
          phone: contactPhone.trim(),
          website: contactWebsite.trim(),
        },
      },
      attributes: cleanAttributes,
      paymentTypes: splitCommaList(paymentTypesText),
      donations: cleanDonations,
      availability: {
        status: availabilityStatus.trim(),
        notes: availabilityNotes.trim(),
        incall,
        outcall,
      },
      schedule: cleanSchedule,
      screening: {
        required: screeningRequired,
        instructions: screeningInstructions.trim(),
        acceptedMethods: splitCommaList(screeningMethodsText),
      },
      restrictionsAndPreferences: {
        restrictions: splitCommaList(restrictionsText),
        preferences: splitCommaList(preferencesText),
      },
      footer: {
        disclaimer: footerDisclaimer.trim(),
      },
    };

    await onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-slate-900">Basic Information</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Post Title *</label>
            <input
              type="text"
              required
              minLength={2}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Slug (optional — auto-generated from title)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. post-one"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'draft' | 'published' | 'archived')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Header & Images */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Header &amp; Image Gallery</h2>
          <button
            type="button"
            onClick={() => setGallery((prev) => [...prev, { url: '', alt: '', caption: '' }])}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" /> Add Gallery Image
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Banner Title</label>
            <input
              type="text"
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Header Subtitle</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Main Image URL</label>
            <input
              type="url"
              value={mainImageUrl}
              onChange={(e) => setMainImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Main Image Caption</label>
            <input
              type="text"
              value={mainImageCaption}
              onChange={(e) => setMainImageCaption(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {gallery.length > 0 && (
          <div className="mt-4 space-y-2.5">
            {gallery.map((img, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-7">
                <input
                  type="url"
                  placeholder="Image URL"
                  value={img.url}
                  onChange={(e) =>
                    setGallery((prev) => prev.map((item, i) => (i === idx ? { ...item, url: e.target.value } : item)))
                  }
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm sm:col-span-3"
                />
                <input
                  type="text"
                  placeholder="Caption"
                  value={img.caption || ''}
                  onChange={(e) =>
                    setGallery((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, caption: e.target.value } : item))
                    )
                  }
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm sm:col-span-3"
                />
                <button
                  type="button"
                  onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                  className="inline-flex items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                  aria-label="Remove image"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Profile & Contact */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-slate-900">Profile &amp; Contact Information</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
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
            <label className="mb-1 block text-xs font-medium text-slate-700">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">State</label>
            <input
              type="text"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Country</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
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
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Website</label>
            <input
              type="url"
              value={contactWebsite}
              onChange={(e) => setContactWebsite(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1 block text-xs font-medium text-slate-700">About Tab Content</label>
            <textarea
              rows={3}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Dynamic Profile Attributes */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Dynamic Profile Attributes</h2>
            <p className="text-xs text-slate-500">Add any label/value pairs (Eyes, Hair, Height, Tattoos, etc.)</p>
          </div>
          <button
            type="button"
            onClick={() => setAttributes((prev) => [...prev, { label: '', value: '' }])}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" /> Add Attribute
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {attributes.map((attr, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-7">
              <input
                type="text"
                placeholder="Label (e.g. Eyes)"
                value={attr.label}
                onChange={(e) =>
                  setAttributes((prev) => prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)))
                }
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm sm:col-span-3"
              />
              <input
                type="text"
                placeholder="Value (e.g. Hazel)"
                value={attr.value}
                onChange={(e) =>
                  setAttributes((prev) => prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item)))
                }
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm sm:col-span-3"
              />
              <button
                type="button"
                onClick={() => setAttributes((prev) => prev.filter((_, i) => i !== idx))}
                className="inline-flex items-center justify-center rounded-lg border border-rose-200 py-1.5 text-rose-600 hover:bg-rose-50"
                aria-label="Remove attribute"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Donations & Schedule */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Donations / Rates</h2>
            <button
              type="button"
              onClick={() =>
                setDonations((prev) => [...prev, { duration: '', amount: 0, currency: 'USD', notes: '' }])
              }
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
          <div className="mt-4 space-y-2.5">
            {donations.map((don, idx) => (
              <div key={idx} className="grid grid-cols-7 gap-2">
                <input
                  type="text"
                  placeholder="Duration (1 hr)"
                  value={don.duration}
                  onChange={(e) =>
                    setDonations((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, duration: e.target.value } : item))
                    )
                  }
                  className="col-span-3 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Amount"
                  value={don.amount}
                  onChange={(e) =>
                    setDonations((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, amount: Number(e.target.value) } : item))
                    )
                  }
                  className="col-span-3 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setDonations((prev) => prev.filter((_, i) => i !== idx))}
                  className="inline-flex items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Schedule</h2>
            <button
              type="button"
              onClick={() =>
                setSchedule((prev) => [...prev, { day: 'Monday', startTime: '09:00', endTime: '18:00', available: true }])
              }
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
          <div className="mt-4 space-y-2.5">
            {schedule.map((sch, idx) => (
              <div key={idx} className="grid grid-cols-7 gap-2">
                <input
                  type="text"
                  placeholder="Day"
                  value={sch.day}
                  onChange={(e) =>
                    setSchedule((prev) => prev.map((item, i) => (i === idx ? { ...item, day: e.target.value } : item)))
                  }
                  className="col-span-2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
                <input
                  type="text"
                  placeholder="Start"
                  value={sch.startTime || ''}
                  onChange={(e) =>
                    setSchedule((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, startTime: e.target.value } : item))
                    )
                  }
                  className="col-span-2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
                <input
                  type="text"
                  placeholder="End"
                  value={sch.endTime || ''}
                  onChange={(e) =>
                    setSchedule((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, endTime: e.target.value } : item))
                    )
                  }
                  className="col-span-2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setSchedule((prev) => prev.filter((_, i) => i !== idx))}
                  className="inline-flex items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Screening, Payments & Policies */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-slate-900">Availability, Screening &amp; Policies</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Payment Types (comma-separated)</label>
            <input
              type="text"
              value={paymentTypesText}
              onChange={(e) => setPaymentTypesText(e.target.value)}
              placeholder="Cash, Card, Bank Transfer"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Availability Status</label>
            <input
              type="text"
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value)}
              placeholder="Available by appointment"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={incall} onChange={(e) => setIncall(e.target.checked)} />
              Incall
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={outcall} onChange={(e) => setOutcall(e.target.checked)} />
              Outcall
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={screeningRequired}
                onChange={(e) => setScreeningRequired(e.target.checked)}
              />
              Screening Required
            </label>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Availability Notes</label>
            <input
              type="text"
              value={availabilityNotes}
              onChange={(e) => setAvailabilityNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Screening Methods (comma-separated)
            </label>
            <input
              type="text"
              value={screeningMethodsText}
              onChange={(e) => setScreeningMethodsText(e.target.value)}
              placeholder="ID Verification, Reference"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Restrictions (comma-separated)</label>
            <input
              type="text"
              value={restrictionsText}
              onChange={(e) => setRestrictionsText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Preferences (comma-separated)</label>
            <input
              type="text"
              value={preferencesText}
              onChange={(e) => setPreferencesText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Footer Disclaimer</label>
            <input
              type="text"
              value={footerDisclaimer}
              onChange={(e) => setFooterDisclaimer(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">Screening Instructions</label>
            <textarea
              rows={2}
              value={screeningInstructions}
              onChange={(e) => setScreeningInstructions(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
