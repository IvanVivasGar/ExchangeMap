import React from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CalendarClock,
  Clock,
  Globe,
  GraduationCap,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { CountryFlagBadge, getCountryTheme } from '../../data/countryThemes';
import type {
  CountryCatalogEntry,
  CountryProfileOverrides,
  UniversityEntry,
} from '../../types/catalog';
import { getAreaBadgeClass } from '../../utils/areaColors';
import { getEnrichedUniversityDetails, getMasterQuickSummary } from '../../utils/detailEnricher';
import { WikiSourceBanner } from '../wiki/WikiSourceBanner';
import { DetailBreadcrumb } from './DetailBreadcrumb';

interface UniversityDetailViewProps {
  country: CountryCatalogEntry;
  university: UniversityEntry;
  countryOverride?: CountryProfileOverrides;
  onBack: () => void;
  onOpenCountry: (iso3: string) => void;
  onOpenMaster: (iso3: string, universityId: string, masterId: string) => void;
  onEditUniversity: () => void;
  onAddMaster: () => void;
  onOpenHistory: () => void;
  revisionCount?: number;
}

export const UniversityDetailView: React.FC<UniversityDetailViewProps> = ({
  country,
  university,
  countryOverride,
  onBack,
  onOpenCountry,
  onOpenMaster,
  onEditUniversity,
  onAddMaster,
  onOpenHistory,
  revisionCount = 0,
}) => {
  const theme = getCountryTheme(country.iso3, country.iso3);
  const uniDetails = getEnrichedUniversityDetails(university, country);

  const themeVars = theme
    ? ({
        '--country-accent': theme.primary,
        '--country-accent-secondary': theme.secondary,
        '--country-accent-text': theme.textOnPrimary,
      } as React.CSSProperties)
    : undefined;

  return (
    <section className="manga-detail-page" style={themeVars} aria-label={`Detalle de ${university.name}`}>
      <div className="manga-detail-container">
        <DetailBreadcrumb
          onBack={onBack}
          items={[
            { label: 'Explorar', onClick: onBack },
            { label: country.countryName, onClick: () => onOpenCountry(country.iso3) },
            { label: university.name },
          ]}
        />

        {/* University Hero Card */}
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
                  <span className="manga-uni-type">{university.type}</span>
                  {university.worldRank && (
                    <span className="manga-rank-badge">
                      <Award size={12} strokeWidth={2.5} />
                      Ranking #{university.worldRank}
                    </span>
                  )}
                </div>

                <div className="manga-masters-title-row">
                  <CountryFlagBadge iso3={country.iso3} id={country.iso3} label={country.countryName} />
                  <h1 className="manga-detail-h1">{university.name}</h1>
                </div>

                <p className="manga-detail-location">
                  <MapPin size={14} strokeWidth={2.4} />
                  <span>
                    {university.city}, {country.countryName} · {uniDetails.foundedLabel}
                  </span>
                </p>
              </div>

              <button
                type="button"
                className="manga-back-btn"
                onClick={() => onOpenCountry(country.iso3)}
              >
                <span>Ver país: {country.countryName}</span>
                <ArrowRight size={14} strokeWidth={2.5} />
              </button>
            </div>

            <p className="manga-detail-lead">{uniDetails.summary}</p>
          </div>
        </article>

        <WikiSourceBanner
          verificationStatus={uniDetails.verificationStatus}
          lastVerifiedAt={uniDetails.lastVerifiedAt}
          sourceCitation={uniDetails.sourceCitation}
          officialUrl={uniDetails.officialUrl}
          onEdit={onEditUniversity}
          onOpenHistory={onOpenHistory}
          revisionCount={revisionCount}
        />

        {/* Campus Highlights */}
        <article className="manga-detail-section-card">
          <h2 className="manga-detail-h2">
            <Building2 size={15} strokeWidth={2.4} />
            <span>Perfil académico y campus</span>
          </h2>
          <ul className="manga-detail-bullets">
            {uniDetails.campusHighlights.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </article>

        {/* Master's / Carreras List */}
        <section className="manga-detail-subsection" aria-label="Carreras y másteres de la universidad">
          <div className="manga-detail-subhead">
            <h2 className="manga-detail-h2">
              <Sparkles size={16} strokeWidth={2.4} />
              <span>Másteres y carreras disponibles ({university.masters.length})</span>
            </h2>
            <button type="button" className="manga-wiki-inline-btn is-primary" onClick={onAddMaster}>
              <GraduationCap size={13} strokeWidth={2.4} />
              <span>+ Agregar máster</span>
            </button>
          </div>

          <div className="manga-detail-masters-grid">
            {university.masters.map((master) => {
              const summary = getMasterQuickSummary(master, country.iso3, countryOverride);
              return (
                <article key={master.id} className="manga-uni-card manga-uni-card-interactive">
                  <div className="manga-master-head">
                    <span className={`manga-master-area ${getAreaBadgeClass(master.area)}`}>
                      {master.area}
                    </span>
                    <span className="manga-master-tuition">{master.tuitionLabel}</span>
                  </div>

                  <h3 className="manga-detail-program-title">
                    <GraduationCap size={16} strokeWidth={2.4} className="manga-master-icon" />
                    <span>{master.title}</span>
                  </h3>

                  <div className="manga-master-specs">
                    <span>
                      <Clock size={12} strokeWidth={2.4} />
                      {master.durationMonths} meses
                    </span>
                    <span>
                      <Globe size={12} strokeWidth={2.4} />
                      {master.language}
                    </span>
                    <span>{master.modality}</span>
                  </div>

                  <div className="manga-master-deadline-row">
                    <span className="manga-master-deadline-badge">
                      <CalendarClock size={11} strokeWidth={2.4} />
                      Cierre: {summary.deadlineShort}
                    </span>
                    {summary.requiresExam && (
                      <span className="manga-master-exam-badge">Requiere examen</span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="manga-detail-card-cta"
                    onClick={() => onOpenMaster(country.iso3, university.id, master.id)}
                  >
                    <span>Ver detalle de carrera</span>
                    <ArrowRight size={14} strokeWidth={2.5} />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </section>
  );
};
