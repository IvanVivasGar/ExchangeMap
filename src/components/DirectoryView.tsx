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
  Navigation,
} from 'lucide-react';
import { CountryFlagBadge, getCountryTheme } from '../data/countryThemes';
import type {
  CountryCatalogEntry,
  CountryProfileOverrides,
  MasterArea,
} from '../types/catalog';
import { getAreaBadgeClass } from '../utils/areaColors';
import { getMasterQuickSummary } from '../utils/detailEnricher';

interface DirectoryViewProps {
  catalog: CountryCatalogEntry[];
  countryOverrides: Record<string, CountryProfileOverrides>;
  searchQuery: string;
  onSelectOnMap: (iso3: string) => void;
  onOpenCountryDetail: (iso3: string) => void;
  onOpenUniversityDetail: (iso3: string, universityId: string) => void;
  onOpenMasterDetail: (iso3: string, universityId: string, masterId: string) => void;
  onOpenContribute: () => void;
}

const ALL_AREAS: MasterArea[] = [
  'Tecnología & IA',
  'Negocios & Finanzas',
  'Ingeniería',
  'Ciencias & Salud',
  'Diseño & Arquitectura',
  'Derecho & Políticas',
];

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  catalog,
  countryOverrides,
  searchQuery,
  onSelectOnMap,
  onOpenCountryDetail,
  onOpenUniversityDetail,
  onOpenMasterDetail,
  onOpenContribute,
}) => {
  const [selectedArea, setSelectedArea] = useState<MasterArea | 'Todas'>('Todas');
  const [selectedRegion, setSelectedRegion] = useState<string>('Todas');
  const [selectedLanguage, setSelectedLanguage] = useState<
    'Todos' | 'Inglés' | 'Español' | 'Bilingüe / Otros'
  >('Todos');
  const [onlyNoExam, setOnlyNoExam] = useState<boolean>(false);

  const regions = useMemo(() => {
    return ['Todas', ...Array.from(new Set(catalog.map((c) => c.region)))];
  }, [catalog]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return catalog
      .filter((c) => selectedRegion === 'Todas' || c.region === selectedRegion)
      .map((country) => {
        const countryMatches =
          q !== '' &&
          (country.countryName.toLowerCase().includes(q) ||
            country.iso3.toLowerCase().includes(q));

        const universities = country.universities
          .map((uni) => {
            const uniMatches =
              q !== '' &&
              (uni.name.toLowerCase().includes(q) || uni.city.toLowerCase().includes(q));

            const masters = uni.masters.filter((m) => {
              const areaOk = selectedArea === 'Todas' || m.area === selectedArea;
              if (!areaOk) return false;

              const lang = m.language.toLowerCase();
              const langOk =
                selectedLanguage === 'Todos' ||
                (selectedLanguage === 'Inglés' && lang.includes('ingl')) ||
                (selectedLanguage === 'Español' && lang.includes('español')) ||
                (selectedLanguage === 'Bilingüe / Otros' &&
                  (m.language.includes('/') ||
                    (!lang.includes('ingl') && !lang.includes('español'))));
              if (!langOk) return false;

              if (onlyNoExam && getMasterQuickSummary(m, country.iso3, countryOverrides[country.iso3]).requiresExam) {
                return false;
              }

              if (q === '' || countryMatches || uniMatches) return true;
              return (
                m.title.toLowerCase().includes(q) ||
                m.area.toLowerCase().includes(q) ||
                m.language.toLowerCase().includes(q)
              );
            });

            return { ...uni, masters };
          })
          .filter((uni) => uni.masters.length > 0);

        return { ...country, universities };
      })
      .filter((country) => country.universities.length > 0);
  }, [catalog, searchQuery, selectedArea, selectedRegion, selectedLanguage, onlyNoExam]);

  return (
    <section className="manga-directory-page" aria-label="Directorio de universidades y másteres">
      <div className="manga-directory-filters">
        <div className="manga-filter-group">
          <span className="manga-filter-label">REGIÓN</span>
          <div className="manga-area-pills">
            {regions.map((region) => (
              <button
                key={region}
                type="button"
                className={`manga-area-pill ${selectedRegion === region ? 'is-active' : ''}`}
                onClick={() => setSelectedRegion(region)}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        <div className="manga-filter-group">
          <span className="manga-filter-label">ÁREA DE MÁSTER</span>
          <div className="manga-area-pills">
            <button
              type="button"
              className={`manga-area-pill ${selectedArea === 'Todas' ? 'is-active' : ''}`}
              onClick={() => setSelectedArea('Todas')}
            >
              Todas
            </button>
            {ALL_AREAS.map((area) => (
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
        </div>

        <div className="manga-filter-group">
          <span className="manga-filter-label">IDIOMA Y EXAMEN</span>
          <div className="manga-area-pills">
            {(['Todos', 'Inglés', 'Español', 'Bilingüe / Otros'] as const).map((langOption) => (
              <button
                key={langOption}
                type="button"
                className={`manga-area-pill ${selectedLanguage === langOption ? 'is-active' : ''}`}
                onClick={() => setSelectedLanguage(langOption)}
              >
                {langOption}
              </button>
            ))}
            <button
              type="button"
              className={`manga-area-pill ${onlyNoExam ? 'is-active' : ''}`}
              onClick={() => setOnlyNoExam((prev) => !prev)}
            >
              Sin GMAT/GRE obligatorio
            </button>
            <button
              type="button"
              className="manga-wiki-inline-btn is-primary"
              onClick={onOpenContribute}
            >
              <BookPlus size={13} strokeWidth={2.5} />
              <span>+ Aportar universidad o máster</span>
            </button>
          </div>
        </div>
      </div>

      {filteredCatalog.length === 0 ? (
        <div className="manga-directory-empty">
          <strong>Sin coincidencias en el catálogo fijo</strong>
          <p>Ajusta la búsqueda o los filtros de región y área.</p>
        </div>
      ) : (
        <div className="manga-directory-grid">
          {filteredCatalog.map((country) => {
            const theme = getCountryTheme(country.iso3, country.iso3);
            const cardVars = theme
              ? ({
                  '--country-accent': theme.primary,
                  '--country-accent-text': theme.textOnPrimary,
                } as React.CSSProperties)
              : undefined;

            return (
              <article key={country.iso3} className="manga-dir-country-card" style={cardVars}>
                <header className="manga-dir-country-head">
                  <div>
                    <div className="manga-iso-inline">
                      <span className="manga-card-tag manga-card-tag-country">{country.iso3}</span>
                      <span className="manga-continent-mini">{country.region}</span>
                    </div>
                    <button
                      type="button"
                      className="manga-dir-country-btn"
                      onClick={() => onOpenCountryDetail(country.iso3)}
                    >
                      <CountryFlagBadge iso3={country.iso3} id={country.iso3} label={country.countryName} />
                      <h2 className="manga-dir-country-name">{country.countryName}</h2>
                      <ArrowRight size={15} strokeWidth={2.5} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="manga-dir-map-btn"
                    onClick={() => onSelectOnMap(country.iso3)}
                  >
                    <Navigation size={13} strokeWidth={2.5} />
                    <span>Ver en mapa</span>
                  </button>
                </header>

                <div className="manga-uni-list">
                  {country.universities.map((uni) => (
                    <div key={uni.id} className="manga-uni-card">
                      <div className="manga-uni-top">
                        <div>
                          <button
                            type="button"
                            className="manga-uni-name-btn"
                            onClick={() => onOpenUniversityDetail(country.iso3, uni.id)}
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
                          <span className="manga-rank-badge">
                            <Award size={12} strokeWidth={2.5} />
                            #{uni.worldRank}
                          </span>
                        )}
                      </div>

                      <ul className="manga-master-list">
                        {uni.masters.map((master) => {
                          const summary = getMasterQuickSummary(
                            master,
                            country.iso3,
                            countryOverrides[country.iso3]
                          );
                          return (
                            <li key={master.id}>
                              <button
                                type="button"
                                className="manga-master-item manga-master-item-btn"
                                onClick={() => onOpenMasterDetail(country.iso3, uni.id, master.id)}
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
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
