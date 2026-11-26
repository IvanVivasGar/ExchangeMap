import React from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CalendarClock,
  Coins,
  FileCheck2,
  Globe,
  GraduationCap,
  Landmark,
  MapPin,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { CountryFlagBadge, getCountryTheme } from '../../data/countryThemes';
import type { CountryCatalogEntry, CountryProfileOverrides } from '../../types/catalog';
import { getAreaBadgeClass } from '../../utils/areaColors';
import { getCountryProfileDetails } from '../../utils/detailEnricher';
import { WikiSourceBanner } from '../wiki/WikiSourceBanner';
import { DetailBreadcrumb } from './DetailBreadcrumb';

interface CountryDetailViewProps {
  country: CountryCatalogEntry;
  countryOverride?: CountryProfileOverrides;
  onBack: () => void;
  onShowOnMap: (iso3: string) => void;
  onOpenUniversity: (iso3: string, universityId: string) => void;
  onOpenMaster: (iso3: string, universityId: string, masterId: string) => void;
  onEditCountry: () => void;
  onAddUniversity: () => void;
  onOpenHistory: () => void;
  revisionCount?: number;
}

export const CountryDetailView: React.FC<CountryDetailViewProps> = ({
  country,
  countryOverride,
  onBack,
  onShowOnMap,
  onOpenUniversity,
  onOpenMaster,
  onEditCountry,
  onAddUniversity,
  onOpenHistory,
  revisionCount = 0,
}) => {
  const theme = getCountryTheme(country.iso3, country.iso3);
  const profile = getCountryProfileDetails(country.iso3, countryOverride);
  const totalMasters = country.universities.reduce((sum, u) => sum + u.masters.length, 0);

  const themeVars = theme
    ? ({
        '--country-accent': theme.primary,
        '--country-accent-secondary': theme.secondary,
        '--country-accent-text': theme.textOnPrimary,
      } as React.CSSProperties)
    : undefined;

  return (
    <section className="manga-detail-page" style={themeVars} aria-label={`Detalle de ${country.countryName}`}>
      <div className="manga-detail-container">
        <DetailBreadcrumb
          onBack={onBack}
          items={[
            { label: 'Explorar', onClick: onBack },
            { label: country.countryName },
          ]}
        />

        {/* Hero Card */}
        <article className="manga-detail-hero">
          {theme && (
            <div className="manga-flag-ribbon" aria-hidden="true">
              {theme.stripeColors.map((color, idx) => (
                <span key={idx} style={{ backgroundColor: color }} />
              ))}
            </div>
          )}

          <div className="manga-detail-hero-body">
            <div className="manga-detail-hero-top">
              <div className="manga-detail-title-block">
                <div className="manga-iso-inline">
                  <span className="manga-card-tag manga-card-tag-country">{country.iso3}</span>
                  <span className="manga-continent-mini">{country.region}</span>
                </div>

                <div className="manga-masters-title-row">
                  <CountryFlagBadge iso3={country.iso3} id={country.iso3} label={country.countryName} />
                  <h1 className="manga-detail-h1">{country.countryName}</h1>
                </div>
              </div>

              <button
                type="button"
                className="manga-dir-map-btn"
                onClick={() => onShowOnMap(country.iso3)}
              >
                <Navigation size={13} strokeWidth={2.5} />
                <span>Ver país en el mapa</span>
              </button>
            </div>

            {profile && (
              <div className="manga-detail-kpi-grid">
                <div className="manga-kpi-box">
                  <span className="manga-kpi-label">
                    <Landmark size={12} strokeWidth={2.4} /> Capital
                  </span>
                  <strong className="manga-kpi-val">{profile.capital}</strong>
                </div>
                <div className="manga-kpi-box">
                  <span className="manga-kpi-label">
                    <Coins size={12} strokeWidth={2.4} /> Costo de vida est.
                  </span>
                  <strong className="manga-kpi-val">{profile.monthlyLivingCost}</strong>
                </div>
                <div className="manga-kpi-box">
                  <span className="manga-kpi-label">
                    <Globe size={12} strokeWidth={2.4} /> Idiomas
                  </span>
                  <strong className="manga-kpi-val">{profile.officialLanguages}</strong>
                </div>
                <div className="manga-kpi-box">
                  <span className="manga-kpi-label">
                    <Briefcase size={12} strokeWidth={2.4} /> Trabajo estudiante
                  </span>
                  <strong className="manga-kpi-val">{profile.workPermit}</strong>
                </div>
              </div>
            )}
          </div>
        </article>

        {/* Country Context Grid */}
        {profile && (
          <div className="manga-detail-two-col">
            <article className="manga-detail-section-card">
              <h2 className="manga-detail-h2">
                <Sparkles size={15} strokeWidth={2.4} />
                <span>Claves para estudiar aquí</span>
              </h2>
              <ul className="manga-detail-bullets">
                {profile.highlights.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </article>

            <article className="manga-detail-section-card">
              <h2 className="manga-detail-h2">
                <FileCheck2 size={15} strokeWidth={2.4} />
                <span>Visado y becas frecuentes</span>
              </h2>
              <p className="manga-detail-paragraph">{profile.visaSummary}</p>
              <div className="manga-chip-cloud">
                {profile.scholarships.map((sch) => (
                  <span key={sch} className="manga-chip-badge">
                    {sch}
                  </span>
                ))}
              </div>
            </article>
          </div>
        )}

        {profile && (
          <article className="manga-detail-section-card">
            <h2 className="manga-detail-h2">
              <CalendarClock size={15} strokeWidth={2.4} />
              <span>Calendario típico de aplicación y solvencia</span>
            </h2>
            <div className="manga-req-kv-grid">
              <div className="manga-req-kv-item">
                <span className="manga-req-label">Convocatoria principal</span>
                <strong className="manga-req-value">{profile.typicalDeadlines.intakeTerm}</strong>
              </div>
              <div className="manga-req-kv-item">
                <span className="manga-req-label">Ventana temprana / becas</span>
                <strong className="manga-req-value">{profile.typicalDeadlines.earlyWindow}</strong>
              </div>
              <div className="manga-req-kv-item">
                <span className="manga-req-label">Cierre general habitual</span>
                <strong className="manga-req-value">{profile.typicalDeadlines.regularDeadline}</strong>
              </div>
              <div className="manga-req-kv-item">
                <span className="manga-req-label">Tasa de postulación típica</span>
                <strong className="manga-req-value">{profile.typicalDeadlines.applicationFee}</strong>
              </div>
              <div className="manga-req-kv-item">
                <span className="manga-req-label">Solvencia bancaria visa</span>
                <strong className="manga-req-value">{profile.visaProofOfFunds}</strong>
              </div>
              <div className="manga-req-kv-item">
                <span className="manga-req-label">Seguro médico requerido</span>
                <strong className="manga-req-value">{profile.healthInsurance}</strong>
              </div>
            </div>
            <p className="manga-ref-note">
              Valores de referencia orientativos por país. Puedes actualizar solvencia, seguro médico
              o fechas con fuente oficial usando el editor Wiki.
            </p>
          </article>
        )}

        <WikiSourceBanner
          verificationStatus={profile?.verificationStatus || country.verificationStatus || 'reference'}
          lastVerifiedAt={profile?.lastVerifiedAt || country.lastVerifiedAt || '2026-10-01'}
          sourceCitation={profile?.sourceCitation || country.sourceCitation || 'Catálogo curado AROS'}
          officialUrl={profile?.officialUrl || country.officialUrl}
          onEdit={onEditCountry}
          onOpenHistory={onOpenHistory}
          revisionCount={revisionCount}
        />

        {/* Universities in this Country */}
        <section className="manga-detail-subsection" aria-label="Universidades del país">
          <div className="manga-detail-subhead">
            <h2 className="manga-detail-h2">
              <GraduationCap size={16} strokeWidth={2.4} />
              <span>
                Universidades en {country.countryName} ({country.universities.length} unis ·{' '}
                {totalMasters} másteres)
              </span>
            </h2>
            <button type="button" className="manga-wiki-inline-btn is-primary" onClick={onAddUniversity}>
              <Building2 size={13} strokeWidth={2.4} />
              <span>+ Agregar universidad</span>
            </button>
          </div>

          <div className="manga-detail-uni-grid">
            {country.universities.map((uni) => (
              <article key={uni.id} className="manga-uni-card manga-uni-card-interactive">
                <div className="manga-uni-top">
                  <div>
                    <h3 className="manga-uni-name">{uni.name}</h3>
                    <div className="manga-uni-meta">
                      <span className="manga-uni-meta-item">
                        <MapPin size={12} strokeWidth={2.4} />
                        {uni.city}
                      </span>
                      <span className="manga-uni-type">{uni.type}</span>
                    </div>
                  </div>
                  {uni.worldRank && (
                    <span className="manga-rank-badge">
                      <Award size={12} strokeWidth={2.5} />#{uni.worldRank}
                    </span>
                  )}
                </div>

                <ul className="manga-master-list">
                  {uni.masters.map((master) => (
                    <li key={master.id}>
                      <button
                        type="button"
                        className="manga-master-item manga-master-item-btn"
                        onClick={() => onOpenMaster(country.iso3, uni.id, master.id)}
                      >
                        <div className="manga-master-head">
                          <span className={`manga-master-area ${getAreaBadgeClass(master.area)}`}>
                            {master.area}
                          </span>
                          <span className="manga-master-tuition">{master.tuitionLabel}</span>
                        </div>
                        <div className="manga-master-title">
                          <GraduationCap size={14} strokeWidth={2.4} className="manga-master-icon" />
                          <span>{master.title}</span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className="manga-detail-card-cta"
                  onClick={() => onOpenUniversity(country.iso3, uni.id)}
                >
                  <span>Ver detalle de universidad</span>
                  <ArrowRight size={14} strokeWidth={2.5} />
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
};
