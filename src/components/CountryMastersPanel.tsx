import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookPlus,
  CalendarClock,
  Clock,
  Globe,
  GraduationCap,
  MapPin,
  X,
} from 'lucide-react';
import { CountryFlagBadge, getCountryTheme } from '../data/countryThemes';
import type {
  CountryCatalogEntry,
  CountryProfileOverrides,
  MasterArea,
} from '../types/catalog';
import type { CountryMetadata } from '../types/map';
import { getAreaBadgeClass } from '../utils/areaColors';
import { getMasterQuickSummary } from '../utils/detailEnricher';

interface CountryMastersPanelProps {
  country: CountryMetadata;
  catalogEntry?: CountryCatalogEntry;
  countryOverride?: CountryProfileOverrides;
  onClose: () => void;
  onOpenCountryDetail: (iso3: string) => void;
  onOpenUniversityDetail: (iso3: string, universityId: string) => void;
  onOpenMasterDetail: (iso3: string, universityId: string, masterId: string) => void;
  onContributeCountry: (iso3: string, countryName: string, continent: string) => void;
}

export const CountryMastersPanel: React.FC<CountryMastersPanelProps> = ({
  country,
  catalogEntry,
  countryOverride,
  onClose,
  onOpenCountryDetail,
  onOpenUniversityDetail,
  onOpenMasterDetail,
  onContributeCountry,
}) => {
  const [selectedArea, setSelectedArea] = useState<MasterArea | 'Todas'>('Todas');

  const availableAreas = useMemo<MasterArea[]>(() => {
    if (!catalogEntry) return [];
    const set = new Set<MasterArea>();
    for (const uni of catalogEntry.universities) {
      for (const m of uni.masters) {
        set.add(m.area);
      }
    }
    return Array.from(set);
  }, [catalogEntry]);

  const filteredUniversities = useMemo(() => {
    if (!catalogEntry) return [];
    if (selectedArea === 'Todas') return catalogEntry.universities;

    return catalogEntry.universities
      .map((uni) => ({
        ...uni,
        masters: uni.masters.filter((m) => m.area === selectedArea),
      }))
      .filter((uni) => uni.masters.length > 0);
  }, [catalogEntry, selectedArea]);

  const displayName = catalogEntry?.countryName || country.name;
  const theme = getCountryTheme(country.iso3, country.id);

  const panelThemeVars = theme
    ? ({
        '--country-accent': theme.primary,
        '--country-accent-secondary': theme.secondary,
        '--country-accent-text': theme.textOnPrimary,
      } as React.CSSProperties)
    : undefined;

  return (
    <aside className="manga-masters-panel" style={panelThemeVars} aria-live="polite">
      {theme && (
        <div className="manga-flag-ribbon" aria-hidden="true">
          {theme.stripeColors.map((color, idx) => (
            <span key={idx} style={{ backgroundColor: color }} />
          ))}
        </div>
      )}

      <div className="manga-masters-header">
        <div className="manga-masters-header-top">
          <div className="manga-iso-inline">
            <span className="manga-card-tag manga-card-tag-country">{country.iso3}</span>
            {country.iso2 !== 'N/A' && (
              <span className="manga-iso-mini">{country.iso2}</span>
            )}
            <span className="manga-continent-mini">{country.continent}</span>
          </div>

          <button
            type="button"
            className="manga-icon-btn"
            onClick={onClose}
            title="Cerrar panel (Esc)"
            aria-label="Cerrar panel de universidades y másteres"
          >
            <X size={15} strokeWidth={2.6} />
          </button>
        </div>

        <div className="manga-masters-title-row">
          <CountryFlagBadge iso3={country.iso3} id={country.id} label={displayName} />
          <h2 className="manga-masters-title">{displayName}</h2>
        </div>
        {country.formalName && (
          <p className="manga-masters-subtitle">{country.formalName}</p>
        )}

        {catalogEntry && (
          <button
            type="button"
            className="manga-panel-detail-btn"
            onClick={() => onOpenCountryDetail(catalogEntry.iso3)}
          >
            <span>Ver ficha completa del país</span>
            <ArrowRight size={13} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {catalogEntry ? (
        <div className="manga-masters-body">
          {availableAreas.length > 1 && (
            <div className="manga-area-pills" role="group" aria-label="Filtrar por área de máster">
              <button
                type="button"
                className={`manga-area-pill ${selectedArea === 'Todas' ? 'is-active' : ''}`}
                onClick={() => setSelectedArea('Todas')}
              >
                Todas
              </button>
              {availableAreas.map((area) => (
                <button
                  key={area}
                  type="button"
                  className={`manga-area-pill ${selectedArea === area ? 'is-active' : ''}`}
                  onClick={() => setSelectedArea(area)}
                >
                  {area}
                </button>
              ))}
            </div>
          )}

          <div className="manga-uni-list">
            {filteredUniversities.map((uni) => (
              <article key={uni.id} className="manga-uni-card">
                <div className="manga-uni-top">
                  <div>
                    <button
                      type="button"
                      className="manga-uni-name-btn"
                      onClick={() => onOpenUniversityDetail(catalogEntry.iso3, uni.id)}
                    >
                      <span>{uni.name}</span>
                      <ArrowRight size={13} strokeWidth={2.5} />
                    </button>
                    <div className="manga-uni-meta">
                      <span className="manga-uni-meta-item">
                        <MapPin size={12} strokeWidth={2.4} />
                        {uni.city}
                      </span>
                      <span className="manga-uni-type">{uni.type}</span>
                    </div>
                  </div>

                  {uni.worldRank && (
                    <span className="manga-rank-badge" title="Ranking mundial aproximado">
                      <Award size={12} strokeWidth={2.5} />
                      #{uni.worldRank}
                    </span>
                  )}
                </div>

                <ul className="manga-master-list">
                  {uni.masters.map((master) => {
                    const summary = getMasterQuickSummary(master, catalogEntry.iso3, countryOverride);
                    return (
                      <li key={master.id}>
                        <button
                          type="button"
                          className="manga-master-item manga-master-item-btn"
                          onClick={() =>
                            onOpenMasterDetail(catalogEntry.iso3, uni.id, master.id)
                          }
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
                          <div className="manga-master-specs">
                            <span>
                              <Clock size={11} strokeWidth={2.4} />
                              {master.durationMonths} meses
                            </span>
                            <span>
                              <Globe size={11} strokeWidth={2.4} />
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
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="manga-masters-empty">
          <p>
            Aún no hay universidades ni másteres cargados para{' '}
            <strong>{displayName}</strong> en el catálogo base.
          </p>
          <span>Puedes aportar la primera universidad o programa para este país en el Wiki.</span>
          <button
            type="button"
            className="manga-wiki-inline-btn is-primary"
            onClick={() =>
              onContributeCountry(
                country.iso3 !== 'N/A' ? country.iso3 : country.id,
                displayName,
                country.continent
              )
            }
          >
            <BookPlus size={13} strokeWidth={2.5} />
            <span>+ Aportar a {displayName}</span>
          </button>
        </div>
      )}
    </aside>
  );
};
