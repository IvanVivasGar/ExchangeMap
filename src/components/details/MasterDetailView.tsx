import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  Circle,
  Clock,
  Coins,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CountryFlagBadge, getCountryTheme } from '../../data/countryThemes';
import type {
  CountryCatalogEntry,
  CountryProfileOverrides,
  MasterProgram,
  UniversityEntry,
} from '../../types/catalog';
import { getAreaBadgeClass } from '../../utils/areaColors';
import { getEnrichedMasterDetails } from '../../utils/detailEnricher';
import { WikiSourceBanner } from '../wiki/WikiSourceBanner';
import { DetailBreadcrumb } from './DetailBreadcrumb';

interface MasterDetailViewProps {
  country: CountryCatalogEntry;
  university: UniversityEntry;
  master: MasterProgram;
  countryOverride?: CountryProfileOverrides;
  onBack: () => void;
  onOpenCountry: (iso3: string) => void;
  onOpenUniversity: (iso3: string, universityId: string) => void;
  onOpenMaster: (iso3: string, universityId: string, masterId: string) => void;
  onEditMaster: () => void;
  onOpenHistory: () => void;
  revisionCount?: number;
}

export const MasterDetailView: React.FC<MasterDetailViewProps> = ({
  country,
  university,
  master,
  countryOverride,
  onBack,
  onOpenCountry,
  onOpenUniversity,
  onOpenMaster,
  onEditMaster,
  onOpenHistory,
  revisionCount = 0,
}) => {
  const theme = getCountryTheme(country.iso3, country.iso3);
  const details = getEnrichedMasterDetails(master, country, university, countryOverride);
  const siblingMasters = university.masters.filter((m) => m.id !== master.id);
  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>({});

  const toggleDoc = (idx: number) => {
    setCheckedDocs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedCount = details.academic.documentsChecklist.filter(
    (_, idx) => checkedDocs[idx]
  ).length;

  const themeVars = theme
    ? ({
        '--country-accent': theme.primary,
        '--country-accent-secondary': theme.secondary,
        '--country-accent-text': theme.textOnPrimary,
      } as React.CSSProperties)
    : undefined;

  return (
    <section className="manga-detail-page" style={themeVars} aria-label={`Detalle de ${master.title}`}>
      <div className="manga-detail-container">
        <DetailBreadcrumb
          onBack={onBack}
          items={[
            { label: 'Explorar', onClick: onBack },
            { label: country.countryName, onClick: () => onOpenCountry(country.iso3) },
            { label: university.name, onClick: () => onOpenUniversity(country.iso3, university.id) },
            { label: master.title },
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
                  <span className={`manga-master-area ${getAreaBadgeClass(master.area)}`}>
                    {master.area}
                  </span>
                  <span className="manga-card-tag manga-card-tag-country">{country.iso3}</span>
                  {university.worldRank && (
                    <span className="manga-rank-badge">
                      <Award size={12} strokeWidth={2.5} />#{university.worldRank}
                    </span>
                  )}
                </div>

                <div className="manga-masters-title-row">
                  <CountryFlagBadge iso3={country.iso3} id={country.iso3} label={country.countryName} />
                  <h1 className="manga-detail-h1">{master.title}</h1>
                </div>

                <p className="manga-detail-location">
                  <MapPin size={14} strokeWidth={2.4} />
                  <span>
                    {university.name} · {university.city}, {country.countryName}
                  </span>
                </p>
              </div>

              <button
                type="button"
                className="manga-back-btn"
                onClick={() => onOpenUniversity(country.iso3, university.id)}
              >
                <span>Ver universidad</span>
                <ArrowRight size={14} strokeWidth={2.5} />
              </button>
            </div>

            <p className="manga-detail-lead">{details.description}</p>

            <div className="manga-detail-kpi-grid">
              <div className="manga-kpi-box">
                <span className="manga-kpi-label">
                  <Coins size={12} strokeWidth={2.4} /> Matrícula estimada
                </span>
                <strong className="manga-kpi-val">{master.tuitionLabel}</strong>
              </div>
              <div className="manga-kpi-box">
                <span className="manga-kpi-label">
                  <Clock size={12} strokeWidth={2.4} /> Duración / Carga
                </span>
                <strong className="manga-kpi-val">
                  {master.durationMonths} meses ({details.creditsLabel})
                </strong>
              </div>
              <div className="manga-kpi-box">
                <span className="manga-kpi-label">
                  <Globe size={12} strokeWidth={2.4} /> Idioma
                </span>
                <strong className="manga-kpi-val">{master.language}</strong>
              </div>
              <div className="manga-kpi-box">
                <span className="manga-kpi-label">
                  <Layers size={12} strokeWidth={2.4} /> Modalidad
                </span>
                <strong className="manga-kpi-val">{master.modality}</strong>
              </div>
            </div>
          </div>
        </article>

        <WikiSourceBanner
          verificationStatus={details.verificationStatus}
          lastVerifiedAt={details.lastVerifiedAt}
          sourceCitation={details.sourceCitation}
          officialUrl={details.officialUrl}
          onEdit={onEditMaster}
          onOpenHistory={onOpenHistory}
          revisionCount={revisionCount}
        />

        {/* Application Deadlines Section */}
        <article className="manga-detail-section-card">
          <h2 className="manga-detail-h2">
            <CalendarClock size={16} strokeWidth={2.4} />
            <span>Fechas de aplicación y convocatoria (referencia)</span>
          </h2>
          <div className="manga-req-kv-grid">
            <div className="manga-req-kv-item">
              <span className="manga-req-label">Inicio de clases</span>
              <strong className="manga-req-value">{details.deadlines.intakeTerm}</strong>
            </div>
            <div className="manga-req-kv-item">
              <span className="manga-req-label">Ronda temprana / becas</span>
              <strong className="manga-req-value">{details.deadlines.earlyWindow}</strong>
            </div>
            <div className="manga-req-kv-item">
              <span className="manga-req-label">Cierre convocatoria regular</span>
              <strong className="manga-req-value">{details.deadlines.regularDeadline}</strong>
            </div>
            <div className="manga-req-kv-item">
              <span className="manga-req-label">Tiempo de respuesta</span>
              <strong className="manga-req-value">{details.deadlines.decisionTimeline}</strong>
            </div>
          </div>
        </article>

        {/* Academic & Financial Requirements Grid */}
        <div className="manga-detail-two-col">
          <article className="manga-detail-section-card">
            <h2 className="manga-detail-h2">
              <CheckSquare size={15} strokeWidth={2.4} />
              <span>Requisitos educativos</span>
            </h2>
            <dl className="manga-req-list">
              <div>
                <dt>Titulación previa</dt>
                <dd>{details.academic.requiredDegree}</dd>
              </div>
              <div>
                <dt>Promedio / GPA sugerido</dt>
                <dd>{details.academic.minGpa}</dd>
              </div>
              <div>
                <dt>Certificado de idioma</dt>
                <dd>{details.academic.languageTest}</dd>
              </div>
              <div>
                <dt>Exámenes / Portafolio</dt>
                <dd>{details.academic.standardizedExam}</dd>
              </div>
            </dl>
          </article>

          <article className="manga-detail-section-card">
            <h2 className="manga-detail-h2">
              <Coins size={15} strokeWidth={2.4} />
              <span>Requisitos monetarios y solvencia</span>
            </h2>
            <dl className="manga-req-list">
              <div>
                <dt>Matrícula del programa</dt>
                <dd>{details.financial.tuitionLabel}</dd>
              </div>
              <div>
                <dt>Tasa de solicitud (Application Fee)</dt>
                <dd>{details.financial.applicationFee}</dd>
              </div>
              <div>
                <dt>Costo de vida mensual est.</dt>
                <dd>{details.financial.monthlyLivingEstimate}</dd>
              </div>
              <div>
                <dt>Solvencia bancaria (Visa)</dt>
                <dd>{details.financial.visaProofOfFunds}</dd>
              </div>
              <div>
                <dt>Seguro médico</dt>
                <dd>{details.financial.healthInsurance}</dd>
              </div>
            </dl>
          </article>
        </div>

        {/* Interactive Checklist + Scholarships */}
        <div className="manga-detail-two-col">
          <article className="manga-detail-section-card">
            <div className="manga-checklist-head">
              <h2 className="manga-detail-h2">
                <FileText size={15} strokeWidth={2.4} />
                <span>Checklist de documentos</span>
              </h2>
              <span className="manga-checklist-progress">
                {completedCount}/{details.academic.documentsChecklist.length} listos
              </span>
            </div>

            <ul className="manga-checklist">
              {details.academic.documentsChecklist.map((doc, idx) => {
                const isDone = Boolean(checkedDocs[idx]);
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      className={`manga-checklist-btn ${isDone ? 'is-done' : ''}`}
                      onClick={() => toggleDoc(idx)}
                      aria-pressed={isDone}
                    >
                      {isDone ? (
                        <CheckCircle2 size={16} strokeWidth={2.4} className="manga-check-icon" />
                      ) : (
                        <Circle size={16} strokeWidth={2.2} className="manga-check-icon" />
                      )}
                      <span>{doc}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </article>

          <article className="manga-detail-section-card">
            <h2 className="manga-detail-h2">
              <Sparkles size={15} strokeWidth={2.4} />
              <span>Becas aplicables en {country.countryName}</span>
            </h2>
            <p className="manga-detail-paragraph">
              Opciones de financiamiento público e institucional frecuentemente elegibles para este destino:
            </p>
            <div className="manga-chip-cloud">
              {details.financial.scholarships.map((sch) => (
                <span key={sch} className="manga-chip-badge">
                  {sch}
                </span>
              ))}
            </div>

            <div className="manga-ref-note">
              <ShieldCheck size={14} strokeWidth={2.3} />
              <span>
                Valores de referencia fijos. Verifica fechas exactas de cada convocatoria en la web de admisiones de {university.name}.
              </span>
            </div>
          </article>
        </div>

        {/* Curriculum & Careers */}
        <div className="manga-detail-two-col">
          <article className="manga-detail-section-card">
            <h2 className="manga-detail-h2">
              <BookOpen size={15} strokeWidth={2.4} />
              <span>Plan de estudios y áreas clave</span>
            </h2>
            <ul className="manga-detail-bullets">
              {details.curriculumTopics.map((topic, idx) => (
                <li key={idx}>{topic}</li>
              ))}
            </ul>
          </article>

          <article className="manga-detail-section-card">
            <h2 className="manga-detail-h2">
              <Briefcase size={15} strokeWidth={2.4} />
              <span>Salidas profesionales</span>
            </h2>
            <ul className="manga-detail-bullets">
              {details.careerPaths.map((path, idx) => (
                <li key={idx}>{path}</li>
              ))}
            </ul>
          </article>
        </div>

        {/* Other Programs at Same University */}
        {siblingMasters.length > 0 && (
          <section className="manga-detail-subsection" aria-label="Otros másteres en la misma universidad">
            <div className="manga-detail-subhead">
              <h2 className="manga-detail-h2">
                <GraduationCap size={16} strokeWidth={2.4} />
                <span>Otros másteres en {university.name}</span>
              </h2>
            </div>

            <div className="manga-detail-masters-grid">
              {siblingMasters.map((other) => (
                <button
                  key={other.id}
                  type="button"
                  className="manga-master-item manga-master-item-btn"
                  onClick={() => onOpenMaster(country.iso3, university.id, other.id)}
                >
                  <div className="manga-master-head">
                    <span className={`manga-master-area ${getAreaBadgeClass(other.area)}`}>
                      {other.area}
                    </span>
                    <span className="manga-master-tuition">{other.tuitionLabel}</span>
                  </div>
                  <div className="manga-master-title">
                    <GraduationCap size={14} strokeWidth={2.4} className="manga-master-icon" />
                    <span>{other.title}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </section>
  );
};
