import { stegaClean } from 'next-sanity';
import Image from 'next/image';
import Link from 'next/link';
import { formatMxPhone, mapEmbedSrc, specialtyHref } from '@/lib/links';
import type { Branch, Doctor, Faq, Insurer, SiteContent, SiteCopy, Specialty } from '@/content/types';
import { fill, Rich, type CopyVars } from '@/components/text';

export function SectionHead({ title, meta, as: Tag = 'h2', tight = false }: { title: string; meta?: string; as?: 'h1' | 'h2'; tight?: boolean }) {
  return (
    <div className="sec-head" style={tight ? { marginBottom: 12 } : undefined}>
      <Tag data-reveal="wipe" className="sec-title">
        {title}
      </Tag>
      {meta && <span className="sec-meta">{meta}</span>}
    </div>
  );
}

export function SpecialtyCard({ s, more, showNumber = false, short = false }: { s: Specialty; more: string; showNumber?: boolean; short?: boolean }) {
  return (
    <article data-reveal="ink" className="card card-linked" id={showNumber ? `esp-${s.number}` : undefined}>
      <div className="media">
        <Image src={s.image.src} alt={s.image.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 400px" />
      </div>
      <div className="card-body">
        {showNumber && <div className="card-num">{s.number}</div>}
        <h3 className="card-title">
          <Link href={specialtyHref(s.slug)} className="card-link">
            {s.name}
          </Link>
        </h3>
        <p className="card-text">{short ? s.teaser : s.summary}</p>
        <span className="card-more" aria-hidden="true">
          {more}
        </span>
      </div>
    </article>
  );
}

export function BranchCards({
  branches,
  mapLabel,
  hoursLabel,
  showMap = false,
}: {
  branches: Branch[];
  mapLabel: string;
  hoursLabel: string;
  showMap?: boolean;
}) {
  return (
    <div className="grid-branches">
      {branches.map((b) => (
        <article key={b.slug} data-reveal="ink" className="branch" id={b.slug}>
          <div className="media">
            <Image src={b.photo.src} alt={b.photo.alt} fill sizes="(max-width: 900px) 100vw, 600px" />
          </div>
          <div className="branch-body">
            <h3 className="branch-name">{b.fullName}</h3>
            <p className="branch-addr">{b.addressLines.join(' ')}</p>
            {b.hours.length > 0 && <Hours label={hoursLabel} hours={b.hours} />}
            <p className="branch-note">{b.note}</p>
            {b.mapUrl && (
              <a className="link-arrow" href={stegaClean(b.mapUrl)} target="_blank" rel="noopener" style={{ alignSelf: 'flex-start', marginTop: 8 }}>
                {mapLabel}
              </a>
            )}
          </div>
          {showMap && (
            <div className="branch-map">
              <iframe
                title={stegaClean(`Mapa de ${b.fullName}`)}
                src={mapEmbedSrc(stegaClean(`${b.mapName || 'Diente8'}, ${b.addressLines.join(' ')}`))}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

export function Hours({ label, hours, light = false }: { label: string; hours: Branch['hours']; light?: boolean }) {
  return (
    <div className={light ? 'hours hours-light' : 'hours'}>
      <p className="hours-label">{label}</p>
      <dl>
        {hours.map((h, i) => (
          <div key={i}>
            <dt>{h.days}</dt>
            <dd>{h.time}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// Issuing institution and cédula numbers (stacked on team cards, inline on the featured block); nothing when the clinic hasn't provided the numbers.
export function Licenses({ doctor }: { doctor: Doctor }) {
  const line = (label: string, number: string | null, institution: string | null) =>
    number ? [institution, `${label} ${number}`.replaceAll(' ', '\u00a0')].filter(Boolean).join(' · ') : null;
  const parts = [
    line('Céd. Prof.', doctor.license, doctor.licenseInstitution),
    line('Céd. Esp.', doctor.specialtyLicense, doctor.specialtyInstitution),
  ].filter((p) => p !== null);
  return parts.length > 0 ? (
    <p className="doc-license">
      {parts.map((p) => (
        <span key={p}>{p} </span>
      ))}
    </p>
  ) : null;
}

// Highlighted specialist (the "Destacado" switch in the Studio): photo, bio and a link to their specialty.
// `compact` (home page) clamps the bio to a few lines.
export function FeaturedDoctor({
  doctor,
  specialty,
  label,
  linkLabel,
  compact = false,
}: {
  doctor: Doctor;
  specialty?: Specialty;
  label: string;
  linkLabel?: string;
  compact?: boolean;
}) {
  const bio = doctor.bio ?? `${doctor.specialtyLabel}. Valora y da seguimiento a tu caso dentro del mismo expediente de Diente8, en coordinación con el resto del equipo.`;
  return (
    <div data-reveal="ink" className={`featured-doc${compact ? ' compact' : ''}`}>
      <Image src={doctor.photo.src} alt={stegaClean(doctor.photo.alt)} width={168} height={168} />
      <div>
        <p className="eyebrow">{label}</p>
        <h3>
          {doctor.title} {doctor.name}
        </h3>
        <Licenses doctor={doctor} />
        <p className="featured-bio">{bio}</p>
        {specialty && linkLabel && (
          <Link href={specialtyHref(specialty.slug)} className="link-arrow">
            {linkLabel.replace('{especialidad}', specialty.name)}
          </Link>
        )}
      </div>
    </div>
  );
}

export function TeamFigure({ doctors }: { doctors: Doctor[] }) {
  const strip = [...doctors].sort((a, b) => a.stripOrder - b.stripOrder);
  return (
    <figure data-reveal="ink" style={{ margin: '0 0 clamp(36px, 4vw, 48px)' }}>
      <ul className="team-strip" aria-label="Equipo de Diente8">
        {strip.map((d) => (
          <li key={d.slug}>
            <Image src={d.photo.src} alt="" width={132} height={132} />
            <b>
              {d.title} {d.shortName}
            </b>
            <span>{d.specialtyLabel}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

// Answers can say {aseguradoras}: it becomes the current insurer list ("AUNA, Centauro, dentalia y Odontoprev").
export function FaqList({ faqs, insurers = [] }: { faqs: Faq[]; insurers?: Insurer[] }) {
  const names = insurers.map((i) => stegaClean(i.name));
  const aseguradoras = names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names.at(-1)}` : (names[0] ?? 'aseguradoras');
  return (
    <div>
      {faqs.map((f) => (
        <details key={f.question} data-reveal="ink" className="faq">
          <summary>
            {f.question}
            <span aria-hidden="true">+</span>
          </summary>
          <p>{fill(f.answer, { aseguradoras })}</p>
        </details>
      ))}
    </div>
  );
}

// "Empresas y seguros dentales": pitch for companies plus the insurer logos (home page).
export function CompaniesSection({
  copy,
  insurers,
  vars,
  whatsapp,
}: {
  copy: Pick<SiteCopy, 'companiesEyebrow' | 'companiesTitle' | 'companiesText' | 'insurersLabel' | 'insurersButton'>;
  insurers: Insurer[];
  vars: CopyVars;
  whatsapp: string;
}) {
  const ext = whatsapp.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {};
  return (
    <section id="empresas" className="contact">
      <div className="wrap companies">
        <div>
          <p className="eyebrow">{copy.companiesEyebrow}</p>
          <h2>
            <Rich text={copy.companiesTitle} vars={vars} />
          </h2>
          <p className="companies-lead">{fill(copy.companiesText, vars)}</p>
        </div>
        <div data-reveal="ink">
          <p className="ins-label">{copy.insurersLabel}</p>
          <div className="ins-grid">
            {insurers.map((i) => (
              <div key={i.name} className="ins">
                <Image src={i.logo.src} alt={stegaClean(i.logo.alt)} width={i.logo.width} height={i.logo.height} />
              </div>
            ))}
          </div>
          <a href={whatsapp} className="btn btn-gold" {...ext}>
            {copy.insurersButton}
          </a>
        </div>
      </div>
    </section>
  );
}

// schema.org data for local SEO: one Dentist entry per branch.
export function ClinicJsonLd({ content }: { content: SiteContent }) {
  const { settings, branches } = content;
  const abs = (src: string) => (src.startsWith('http') ? src : settings.siteUrl + src);
  const phone = settings.phone ?? settings.whatsapp;
  const data = stegaClean({
    '@context': 'https://schema.org',
    '@graph': branches.map((b) => ({
      '@type': 'Dentist',
      name: `Diente8 – ${b.name}`,
      url: settings.siteUrl,
      image: abs(b.photo.src),
      ...(b.phone || phone ? { telephone: formatMxPhone(b.phone ?? phone ?? '', { international: true }) } : {}),
      ...(settings.email ? { email: settings.email } : {}),
      address: {
        '@type': 'PostalAddress',
        ...(b.streetAddress ? { streetAddress: b.streetAddress } : {}),
        ...(b.postalCode ? { postalCode: b.postalCode } : {}),
        addressLocality: 'León',
        addressRegion: 'Guanajuato',
        addressCountry: 'MX',
      },
      ...(b.mapUrl ? { hasMap: b.mapUrl } : {}),
      ...(b.openingHours.length ? { openingHours: b.openingHours } : {}),
      sameAs: [settings.instagram, settings.facebook],
      medicalSpecialty: ['Dentistry'],
    })),
  });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
