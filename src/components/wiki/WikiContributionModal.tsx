import React, { useEffect, useMemo, useState } from 'react';
import { BookPlus, Building2, Edit3, Globe2, GraduationCap, ShieldCheck, X } from 'lucide-react';
import type {
  CountryCatalogEntry,
  CountryProfileOverrides,
  MasterArea,
  MasterProgram,
  UniversityEntry,
} from '../../types/catalog';
import {
  getCountryProfileDetails,
  getEnrichedMasterDetails,
  getEnrichedUniversityDetails,
} from '../../utils/detailEnricher';
import type { RevisionMetaInput } from '../../utils/wikiCatalogStore';

export type WikiModalIntent =
  | { kind: 'edit-country'; iso3: string }
  | { kind: 'edit-university'; iso3: string; universityId: string }
  | { kind: 'edit-master'; iso3: string; universityId: string; masterId: string }
  | {
      kind: 'add-university';
      iso3?: string;
      countryName?: string;
      region?: CountryCatalogEntry['region'];
    }
  | { kind: 'add-master'; iso3?: string; universityId?: string };

interface WikiContributionModalProps {
  intent: WikiModalIntent | null;
  catalog: CountryCatalogEntry[];
  countryOverrides: Record<string, CountryProfileOverrides>;
  onClose: () => void;
  onSaveCountryEdit: (
    iso3: string,
    countryName: string,
    patch: Omit<
      CountryProfileOverrides,
      'sourceCitation' | 'officialUrl' | 'lastVerifiedAt' | 'verificationStatus'
    >,
    meta: RevisionMetaInput
  ) => void;
  onSaveUniversityEdit: (
    iso3: string,
    universityId: string,
    patch: Partial<UniversityEntry>,
    meta: RevisionMetaInput
  ) => void;
  onSaveMasterEdit: (
    iso3: string,
    universityId: string,
    masterId: string,
    patch: Partial<MasterProgram>,
    meta: RevisionMetaInput
  ) => void;
  onCreateUniversity: (
    countryInfo: {
      iso3: string;
      countryName: string;
      region: CountryCatalogEntry['region'];
      isNewCountry: boolean;
    },
    universityInput: Omit<UniversityEntry, 'id' | 'masters'>,
    firstMasterInput: Omit<MasterProgram, 'id'> | null,
    meta: RevisionMetaInput
  ) => void;
  onCreateMaster: (
    iso3: string,
    universityId: string,
    universityName: string,
    masterInput: Omit<MasterProgram, 'id'>,
    meta: RevisionMetaInput
  ) => void;
}

const ALL_AREAS: MasterArea[] = [
  'Tecnología & IA',
  'Negocios & Finanzas',
  'Ingeniería',
  'Ciencias & Salud',
  'Diseño & Arquitectura',
  'Derecho & Políticas',
];

const ALL_REGIONS: CountryCatalogEntry['region'][] = [
  'Europa',
  'Norteamérica',
  'Latinoamérica',
  'Asia',
  'Oceanía',
];

export const WikiContributionModal: React.FC<WikiContributionModalProps> = ({
  intent,
  catalog,
  countryOverrides,
  onClose,
  onSaveCountryEdit,
  onSaveUniversityEdit,
  onSaveMasterEdit,
  onCreateUniversity,
  onCreateMaster,
}) => {
  const [activeKind, setActiveKind] = useState<WikiModalIntent['kind']>('add-master');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Common Wikipedia attribution fields
  const [author, setAuthor] = useState('');
  const [changeSummary, setChangeSummary] = useState('');
  const [sourceCitation, setSourceCitation] = useState('');
  const [officialUrl, setOfficialUrl] = useState('');

  // Target selectors for adding
  const [targetIso3, setTargetIso3] = useState('ESP');
  const [targetUniId, setTargetUniId] = useState('');
  const [isNewCountryMode, setIsNewCountryMode] = useState(false);
  const [newCountryIso3, setNewCountryIso3] = useState('');
  const [newCountryName, setNewCountryName] = useState('');
  const [newCountryRegion, setNewCountryRegion] =
    useState<CountryCatalogEntry['region']>('Europa');

  // Country fields
  const [monthlyLivingCost, setMonthlyLivingCost] = useState('');
  const [workPermit, setWorkPermit] = useState('');
  const [visaSummary, setVisaSummary] = useState('');
  const [visaProofOfFunds, setVisaProofOfFunds] = useState('');
  const [healthInsurance, setHealthInsurance] = useState('');
  const [scholarshipsText, setScholarshipsText] = useState('');
  const [countryIntake, setCountryIntake] = useState('');
  const [countryEarlyWindow, setCountryEarlyWindow] = useState('');
  const [countryRegularDeadline, setCountryRegularDeadline] = useState('');
  const [countryAppFee, setCountryAppFee] = useState('');

  // University fields
  const [uniName, setUniName] = useState('');
  const [uniCity, setUniCity] = useState('');
  const [uniType, setUniType] = useState<'Pública' | 'Privada'>('Pública');
  const [uniRank, setUniRank] = useState('');
  const [uniDescription, setUniDescription] = useState('');
  const [includeInitialMaster, setIncludeInitialMaster] = useState(true);

  // Master fields
  const [masterTitle, setMasterTitle] = useState('');
  const [masterArea, setMasterArea] = useState<MasterArea>('Tecnología & IA');
  const [masterDuration, setMasterDuration] = useState('24');
  const [masterLanguage, setMasterLanguage] = useState('Inglés');
  const [masterModality, setMasterModality] = useState<'Presencial' | 'Híbrido'>('Presencial');
  const [masterTuition, setMasterTuition] = useState('');
  const [masterDescription, setMasterDescription] = useState('');
  const [masterIntake, setMasterIntake] = useState('');
  const [masterEarlyWindow, setMasterEarlyWindow] = useState('');
  const [masterRegularDeadline, setMasterRegularDeadline] = useState('');
  const [masterDecisionTimeline, setMasterDecisionTimeline] = useState('');
  const [masterAppFee, setMasterAppFee] = useState('');
  const [masterReqDegree, setMasterReqDegree] = useState('');
  const [masterMinGpa, setMasterMinGpa] = useState('');
  const [masterLangTest, setMasterLangTest] = useState('');
  const [masterStdExam, setMasterStdExam] = useState('');
  const [masterLivingEst, setMasterLivingEst] = useState('');
  const [masterVisaFunds, setMasterVisaFunds] = useState('');
  const [masterHealthIns, setMasterHealthIns] = useState('');
  const [masterDocsText, setMasterDocsText] = useState('');

  const selectedCountryForAdd = useMemo(
    () => catalog.find((c) => c.iso3 === targetIso3) || catalog[0],
    [catalog, targetIso3]
  );

  // Sync form fields whenever intent opens
  useEffect(() => {
    if (!intent) return;
    setErrorMsg(null);
    setActiveKind(intent.kind);
    setAuthor('');
    setChangeSummary('');

    if (intent.kind === 'edit-country') {
      const country = catalog.find((c) => c.iso3 === intent.iso3);
      const profile = getCountryProfileDetails(intent.iso3, countryOverrides[intent.iso3]);
      if (country && profile) {
        setMonthlyLivingCost(profile.monthlyLivingCost);
        setWorkPermit(profile.workPermit);
        setVisaSummary(profile.visaSummary);
        setVisaProofOfFunds(profile.visaProofOfFunds);
        setHealthInsurance(profile.healthInsurance);
        setScholarshipsText(profile.scholarships.join(', '));
        setCountryIntake(profile.typicalDeadlines.intakeTerm);
        setCountryEarlyWindow(profile.typicalDeadlines.earlyWindow);
        setCountryRegularDeadline(profile.typicalDeadlines.regularDeadline);
        setCountryAppFee(profile.typicalDeadlines.applicationFee);
        setSourceCitation(profile.sourceCitation);
        setOfficialUrl(profile.officialUrl || '');
      }
      return;
    }

    if (intent.kind === 'edit-university') {
      const country = catalog.find((c) => c.iso3 === intent.iso3);
      const uni = country?.universities.find((u) => u.id === intent.universityId);
      if (country && uni) {
        const enriched = getEnrichedUniversityDetails(uni, country);
        setUniName(uni.name);
        setUniCity(uni.city);
        setUniType(uni.type);
        setUniRank(uni.worldRank ? String(uni.worldRank) : '');
        setUniDescription(enriched.summary);
        setSourceCitation(enriched.sourceCitation);
        setOfficialUrl(enriched.officialUrl || '');
      }
      return;
    }

    if (intent.kind === 'edit-master') {
      const country = catalog.find((c) => c.iso3 === intent.iso3);
      const uni = country?.universities.find((u) => u.id === intent.universityId);
      const master = uni?.masters.find((m) => m.id === intent.masterId);
      if (country && uni && master) {
        const enriched = getEnrichedMasterDetails(
          master,
          country,
          uni,
          countryOverrides[country.iso3]
        );
        setMasterTitle(master.title);
        setMasterArea(master.area);
        setMasterDuration(String(master.durationMonths));
        setMasterLanguage(master.language);
        setMasterModality(master.modality);
        setMasterTuition(master.tuitionLabel);
        setMasterDescription(enriched.description);
        setMasterIntake(enriched.deadlines.intakeTerm);
        setMasterEarlyWindow(enriched.deadlines.earlyWindow);
        setMasterRegularDeadline(enriched.deadlines.regularDeadline);
        setMasterDecisionTimeline(enriched.deadlines.decisionTimeline);
        setMasterAppFee(enriched.financial.applicationFee);
        setMasterReqDegree(enriched.academic.requiredDegree);
        setMasterMinGpa(enriched.academic.minGpa);
        setMasterLangTest(enriched.academic.languageTest);
        setMasterStdExam(enriched.academic.standardizedExam);
        setMasterLivingEst(enriched.financial.monthlyLivingEstimate);
        setMasterVisaFunds(enriched.financial.visaProofOfFunds);
        setMasterHealthIns(enriched.financial.healthInsurance);
        setMasterDocsText(enriched.academic.documentsChecklist.join('\n'));
        setSourceCitation(enriched.sourceCitation);
        setOfficialUrl(enriched.officialUrl || '');
      }
      return;
    }

    if (intent.kind === 'add-university') {
      const existingCountry = intent.iso3
        ? catalog.find((c) => c.iso3 === intent.iso3)
        : undefined;
      if (intent.iso3 && !existingCountry) {
        setIsNewCountryMode(true);
        setNewCountryIso3(intent.iso3);
        setNewCountryName(intent.countryName || intent.iso3);
        setNewCountryRegion(intent.region || 'Europa');
      } else {
        setIsNewCountryMode(false);
        setTargetIso3(existingCountry?.iso3 || catalog[0]?.iso3 || 'ESP');
        setNewCountryIso3('');
        setNewCountryName('');
      }
      setUniName('');
      setUniCity('');
      setUniType('Pública');
      setUniRank('');
      setUniDescription('');
      setIncludeInitialMaster(true);
      resetNewMasterFields();
      setSourceCitation('');
      setOfficialUrl('');
      return;
    }

    if (intent.kind === 'add-master') {
      const initialCountry =
        (intent.iso3 && catalog.find((c) => c.iso3 === intent.iso3)) || catalog[0];
      const initialUni =
        (intent.universityId &&
          initialCountry?.universities.find((u) => u.id === intent.universityId)) ||
        initialCountry?.universities[0];
      setTargetIso3(initialCountry?.iso3 || 'ESP');
      setTargetUniId(initialUni?.id || '');
      resetNewMasterFields();
      setSourceCitation('');
      setOfficialUrl('');
    }
  }, [intent, catalog, countryOverrides]);

  function resetNewMasterFields() {
    setMasterTitle('');
    setMasterArea('Tecnología & IA');
    setMasterDuration('24');
    setMasterLanguage('Inglés');
    setMasterModality('Presencial');
    setMasterTuition('');
    setMasterDescription('');
    setMasterIntake('Septiembre');
    setMasterEarlyWindow('Nov – Ene');
    setMasterRegularDeadline('15 Mar');
    setMasterDecisionTimeline('4 – 8 semanas');
    setMasterAppFee('');
    setMasterReqDegree('');
    setMasterMinGpa('');
    setMasterLangTest('IELTS Academic 6.5 / TOEFL iBT 90+');
    setMasterStdExam('No requerido (GRE/GMAT opcional)');
    setMasterLivingEst('');
    setMasterVisaFunds('');
    setMasterHealthIns('');
    setMasterDocsText(
      [
        'Título universitario y certificado oficial de notas',
        'Certificado oficial de idioma',
        'CV académico y carta de motivación',
        '2 cartas de recomendación',
      ].join('\n')
    );
  }

  if (!intent) return null;

  const isAddMode = activeKind === 'add-university' || activeKind === 'add-master';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const meta: RevisionMetaInput = {
      author,
      summary: changeSummary,
      sourceCitation,
      officialUrl,
    };

    if (activeKind === 'edit-country' && intent.kind === 'edit-country') {
      const country = catalog.find((c) => c.iso3 === intent.iso3);
      if (!country) return;
      onSaveCountryEdit(
        intent.iso3,
        country.countryName,
        {
          monthlyLivingCost: monthlyLivingCost.trim(),
          workPermit: workPermit.trim(),
          visaSummary: visaSummary.trim(),
          visaProofOfFunds: visaProofOfFunds.trim(),
          healthInsurance: healthInsurance.trim(),
          scholarships: scholarshipsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          typicalDeadlines: {
            intakeTerm: countryIntake.trim(),
            earlyWindow: countryEarlyWindow.trim(),
            regularDeadline: countryRegularDeadline.trim(),
            applicationFee: countryAppFee.trim(),
          },
        },
        meta
      );
      onClose();
      return;
    }

    if (activeKind === 'edit-university' && intent.kind === 'edit-university') {
      if (!uniName.trim() || !uniCity.trim()) {
        setErrorMsg('El nombre y la ciudad de la universidad son obligatorios.');
        return;
      }
      const parsedRank = Number(uniRank);
      onSaveUniversityEdit(
        intent.iso3,
        intent.universityId,
        {
          name: uniName.trim(),
          city: uniCity.trim(),
          type: uniType,
          worldRank: Number.isFinite(parsedRank) && parsedRank > 0 ? parsedRank : undefined,
          description: uniDescription.trim() || undefined,
        },
        meta
      );
      onClose();
      return;
    }

    if (activeKind === 'edit-master' && intent.kind === 'edit-master') {
      if (!masterTitle.trim() || !masterTuition.trim()) {
        setErrorMsg('El título del máster y la matrícula con código de moneda son obligatorios.');
        return;
      }
      const docs = masterDocsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      onSaveMasterEdit(
        intent.iso3,
        intent.universityId,
        intent.masterId,
        {
          title: masterTitle.trim(),
          area: masterArea,
          durationMonths: Math.max(6, Number(masterDuration) || 24),
          language: masterLanguage.trim() || 'Inglés',
          modality: masterModality,
          tuitionLabel: masterTuition.trim(),
          description: masterDescription.trim() || undefined,
          deadlines: {
            intakeTerm: masterIntake.trim(),
            earlyWindow: masterEarlyWindow.trim(),
            regularDeadline: masterRegularDeadline.trim(),
            decisionTimeline: masterDecisionTimeline.trim(),
            applicationFee: masterAppFee.trim(),
          },
          academicRequirements: {
            requiredDegree: masterReqDegree.trim(),
            minGpa: masterMinGpa.trim(),
            languageTest: masterLangTest.trim(),
            standardizedExam: masterStdExam.trim(),
            documentsChecklist: docs.length > 0 ? docs : undefined,
          },
          financialOverrides: {
            applicationFee: masterAppFee.trim() || undefined,
            monthlyLivingEstimate: masterLivingEst.trim() || undefined,
            visaProofOfFunds: masterVisaFunds.trim() || undefined,
            healthInsurance: masterHealthIns.trim() || undefined,
          },
        },
        meta
      );
      onClose();
      return;
    }

    if (activeKind === 'add-university') {
      if (!uniName.trim() || !uniCity.trim()) {
        setErrorMsg('Ingresa el nombre y la ciudad de la nueva universidad.');
        return;
      }
      if (isNewCountryMode && (!newCountryIso3.trim() || !newCountryName.trim())) {
        setErrorMsg('Ingresa el código ISO-3 (ej. ITA) y el nombre del país.');
        return;
      }
      if (includeInitialMaster && (!masterTitle.trim() || !masterTuition.trim())) {
        setErrorMsg(
          'Completa el título y la matrícula del primer máster (o desmarca incluir máster inicial).'
        );
        return;
      }

      const targetCountryEntry = catalog.find((c) => c.iso3 === targetIso3);
      const parsedRank = Number(uniRank);
      const docs = masterDocsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const firstMaster: Omit<MasterProgram, 'id'> | null = includeInitialMaster
        ? {
            title: masterTitle.trim(),
            area: masterArea,
            durationMonths: Math.max(6, Number(masterDuration) || 24),
            language: masterLanguage.trim() || 'Inglés',
            modality: masterModality,
            tuitionLabel: masterTuition.trim(),
            description: masterDescription.trim() || undefined,
            deadlines: {
              intakeTerm: masterIntake.trim() || undefined,
              earlyWindow: masterEarlyWindow.trim() || undefined,
              regularDeadline: masterRegularDeadline.trim() || undefined,
              decisionTimeline: masterDecisionTimeline.trim() || undefined,
              applicationFee: masterAppFee.trim() || undefined,
            },
            academicRequirements: {
              requiredDegree: masterReqDegree.trim() || undefined,
              minGpa: masterMinGpa.trim() || undefined,
              languageTest: masterLangTest.trim() || undefined,
              standardizedExam: masterStdExam.trim() || undefined,
              documentsChecklist: docs.length > 0 ? docs : undefined,
            },
            financialOverrides: {
              applicationFee: masterAppFee.trim() || undefined,
              monthlyLivingEstimate: masterLivingEst.trim() || undefined,
              visaProofOfFunds: masterVisaFunds.trim() || undefined,
              healthInsurance: masterHealthIns.trim() || undefined,
            },
          }
        : null;

      onCreateUniversity(
        isNewCountryMode
          ? {
              iso3: newCountryIso3.trim().toUpperCase().slice(0, 3),
              countryName: newCountryName.trim(),
              region: newCountryRegion,
              isNewCountry: true,
            }
          : {
              iso3: targetCountryEntry?.iso3 || targetIso3,
              countryName: targetCountryEntry?.countryName || targetIso3,
              region: targetCountryEntry?.region || 'Europa',
              isNewCountry: false,
            },
        {
          name: uniName.trim(),
          city: uniCity.trim(),
          type: uniType,
          worldRank: Number.isFinite(parsedRank) && parsedRank > 0 ? parsedRank : undefined,
          description: uniDescription.trim() || undefined,
        },
        firstMaster,
        meta
      );
      onClose();
      return;
    }

    if (activeKind === 'add-master') {
      const country = catalog.find((c) => c.iso3 === targetIso3);
      const uni = country?.universities.find((u) => u.id === targetUniId) || country?.universities[0];
      if (!country || !uni) {
        setErrorMsg('Selecciona una universidad válida o crea primero la universidad.');
        return;
      }
      if (!masterTitle.trim() || !masterTuition.trim()) {
        setErrorMsg('Ingresa el título del máster y la matrícula (con código de moneda, ej. EUR o USD).');
        return;
      }

      const docs = masterDocsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      onCreateMaster(
        country.iso3,
        uni.id,
        uni.name,
        {
          title: masterTitle.trim(),
          area: masterArea,
          durationMonths: Math.max(6, Number(masterDuration) || 24),
          language: masterLanguage.trim() || 'Inglés',
          modality: masterModality,
          tuitionLabel: masterTuition.trim(),
          description: masterDescription.trim() || undefined,
          deadlines: {
            intakeTerm: masterIntake.trim() || undefined,
            earlyWindow: masterEarlyWindow.trim() || undefined,
            regularDeadline: masterRegularDeadline.trim() || undefined,
            decisionTimeline: masterDecisionTimeline.trim() || undefined,
            applicationFee: masterAppFee.trim() || undefined,
          },
          academicRequirements: {
            requiredDegree: masterReqDegree.trim() || undefined,
            minGpa: masterMinGpa.trim() || undefined,
            languageTest: masterLangTest.trim() || undefined,
            standardizedExam: masterStdExam.trim() || undefined,
            documentsChecklist: docs.length > 0 ? docs : undefined,
          },
          financialOverrides: {
            applicationFee: masterAppFee.trim() || undefined,
            monthlyLivingEstimate: masterLivingEst.trim() || undefined,
            visaProofOfFunds: masterVisaFunds.trim() || undefined,
            healthInsurance: masterHealthIns.trim() || undefined,
          },
        },
        meta
      );
      onClose();
    }
  };

  const renderMasterFieldsBlock = () => (
    <>
      <div className="manga-wiki-form-grid">
        <label className="manga-wiki-field is-span-2">
          <span>Nombre del máster *</span>
          <input
            type="text"
            value={masterTitle}
            onChange={(e) => setMasterTitle(e.target.value)}
            placeholder="Ej. MSc in Artificial Intelligence"
          />
        </label>

        <label className="manga-wiki-field">
          <span>Área</span>
          <select value={masterArea} onChange={(e) => setMasterArea(e.target.value as MasterArea)}>
            {ALL_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </label>

        <label className="manga-wiki-field">
          <span>Matrícula (incluir código ISO moneda) *</span>
          <input
            type="text"
            value={masterTuition}
            onChange={(e) => setMasterTuition(e.target.value)}
            placeholder="Ej. 18,500 EUR / año o 0 EUR tasas semestrales"
          />
        </label>

        <label className="manga-wiki-field">
          <span>Duración (meses)</span>
          <input
            type="number"
            min={6}
            max={48}
            value={masterDuration}
            onChange={(e) => setMasterDuration(e.target.value)}
          />
        </label>

        <label className="manga-wiki-field">
          <span>Idioma</span>
          <input
            type="text"
            value={masterLanguage}
            onChange={(e) => setMasterLanguage(e.target.value)}
            placeholder="Ej. Inglés o Inglés / Español"
          />
        </label>

        <label className="manga-wiki-field">
          <span>Modalidad</span>
          <select
            value={masterModality}
            onChange={(e) => setMasterModality(e.target.value as 'Presencial' | 'Híbrido')}
          >
            <option value="Presencial">Presencial</option>
            <option value="Híbrido">Híbrido</option>
          </select>
        </label>

        <label className="manga-wiki-field">
          <span>Tasa de postulación (Application Fee)</span>
          <input
            type="text"
            value={masterAppFee}
            onChange={(e) => setMasterAppFee(e.target.value)}
            placeholder="Ej. 75 EUR o 90 USD"
          />
        </label>
      </div>

      <h3 className="manga-wiki-section-label">Fechas de aplicación</h3>
      <div className="manga-wiki-form-grid">
        <label className="manga-wiki-field">
          <span>Inicio de clases</span>
          <input
            type="text"
            value={masterIntake}
            onChange={(e) => setMasterIntake(e.target.value)}
            placeholder="Ej. Septiembre 2027"
          />
        </label>
        <label className="manga-wiki-field">
          <span>Ronda temprana / becas</span>
          <input
            type="text"
            value={masterEarlyWindow}
            onChange={(e) => setMasterEarlyWindow(e.target.value)}
            placeholder="Ej. 01 Nov – 15 Dic"
          />
        </label>
        <label className="manga-wiki-field">
          <span>Cierre regular</span>
          <input
            type="text"
            value={masterRegularDeadline}
            onChange={(e) => setMasterRegularDeadline(e.target.value)}
            placeholder="Ej. 15 Mar"
          />
        </label>
        <label className="manga-wiki-field">
          <span>Tiempo de respuesta</span>
          <input
            type="text"
            value={masterDecisionTimeline}
            onChange={(e) => setMasterDecisionTimeline(e.target.value)}
            placeholder="Ej. 4 – 6 semanas"
          />
        </label>
      </div>

      <h3 className="manga-wiki-section-label">Requisitos educativos y monetarios</h3>
      <div className="manga-wiki-form-grid">
        <label className="manga-wiki-field">
          <span>Titulación previa requerida</span>
          <input
            type="text"
            value={masterReqDegree}
            onChange={(e) => setMasterReqDegree(e.target.value)}
            placeholder="Ej. Grado en Ingeniería / Ciencias"
          />
        </label>
        <label className="manga-wiki-field">
          <span>Promedio / GPA sugerido</span>
          <input
            type="text"
            value={masterMinGpa}
            onChange={(e) => setMasterMinGpa(e.target.value)}
            placeholder="Ej. 8.0 / 10 (3.2 GPA)"
          />
        </label>
        <label className="manga-wiki-field">
          <span>Certificado de idioma</span>
          <input
            type="text"
            value={masterLangTest}
            onChange={(e) => setMasterLangTest(e.target.value)}
            placeholder="Ej. IELTS 6.5 / TOEFL 90"
          />
        </label>
        <label className="manga-wiki-field">
          <span>Exámenes (GRE / GMAT / Portafolio)</span>
          <input
            type="text"
            value={masterStdExam}
            onChange={(e) => setMasterStdExam(e.target.value)}
            placeholder="Ej. GRE recomendado / No requerido"
          />
        </label>
        <label className="manga-wiki-field">
          <span>Costo de vida mensual est.</span>
          <input
            type="text"
            value={masterLivingEst}
            onChange={(e) => setMasterLivingEst(e.target.value)}
            placeholder="Ej. 1,100 – 1,450 EUR / mes"
          />
        </label>
        <label className="manga-wiki-field">
          <span>Solvencia bancaria visa</span>
          <input
            type="text"
            value={masterVisaFunds}
            onChange={(e) => setMasterVisaFunds(e.target.value)}
            placeholder="Ej. 11,904 EUR / año"
          />
        </label>
        <label className="manga-wiki-field is-span-2">
          <span>Seguro médico y descripción breve</span>
          <input
            type="text"
            value={masterHealthIns}
            onChange={(e) => setMasterHealthIns(e.target.value)}
            placeholder="Seguro médico requerido (ej. GKV / privado)"
          />
        </label>
        <label className="manga-wiki-field is-span-2">
          <span>Checklist de documentos (uno por línea)</span>
          <textarea
            rows={4}
            value={masterDocsText}
            onChange={(e) => setMasterDocsText(e.target.value)}
          />
        </label>
      </div>
    </>
  );

  const modalHeading =
    activeKind === 'edit-country'
      ? 'Editar ficha de país (Wiki)'
      : activeKind === 'edit-university'
        ? 'Editar universidad (Wiki)'
        : activeKind === 'edit-master'
          ? 'Editar requisitos y fechas del máster (Wiki)'
          : activeKind === 'add-university'
            ? 'Agregar universidad al catálogo Wiki'
            : 'Agregar máster al catálogo Wiki';

  return (
    <div className="manga-modal-backdrop" role="dialog" aria-modal="true" aria-label={modalHeading}>
      <div className="manga-modal-panel manga-modal-wide">
        <div className="manga-modal-header">
          <div className="manga-modal-title-wrap">
            {isAddMode ? <BookPlus size={18} strokeWidth={2.5} /> : <Edit3 size={18} strokeWidth={2.5} />}
            <div>
              <h2 className="manga-modal-title">{modalHeading}</h2>
              <p className="manga-modal-subtitle">
                Modelo colaborativo estilo Wikipedia: cita la fuente oficial y resume tu cambio.
              </p>
            </div>
          </div>
          <button type="button" className="manga-icon-btn" onClick={onClose} aria-label="Cerrar editor">
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        {isAddMode && (
          <div className="manga-wiki-filter-tabs">
            <button
              type="button"
              className={`manga-area-pill ${activeKind === 'add-master' ? 'is-active' : ''}`}
              onClick={() => setActiveKind('add-master')}
            >
              <GraduationCap size={13} strokeWidth={2.4} /> + Agregar Máster
            </button>
            <button
              type="button"
              className={`manga-area-pill ${activeKind === 'add-university' ? 'is-active' : ''}`}
              onClick={() => setActiveKind('add-university')}
            >
              <Building2 size={13} strokeWidth={2.4} /> + Agregar Universidad / País
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="manga-modal-form">
          <div className="manga-modal-body">
            {errorMsg && <div className="manga-wiki-error">{errorMsg}</div>}

            {activeKind === 'edit-country' && (
              <div className="manga-wiki-form-grid">
                <label className="manga-wiki-field">
                  <span>Costo de vida mensual</span>
                  <input
                    type="text"
                    value={monthlyLivingCost}
                    onChange={(e) => setMonthlyLivingCost(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>Permiso de trabajo estudiante</span>
                  <input
                    type="text"
                    value={workPermit}
                    onChange={(e) => setWorkPermit(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field is-span-2">
                  <span>Resumen de visado</span>
                  <input
                    type="text"
                    value={visaSummary}
                    onChange={(e) => setVisaSummary(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>Solvencia bancaria requerida</span>
                  <input
                    type="text"
                    value={visaProofOfFunds}
                    onChange={(e) => setVisaProofOfFunds(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>Seguro médico</span>
                  <input
                    type="text"
                    value={healthInsurance}
                    onChange={(e) => setHealthInsurance(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>Convocatoria principal</span>
                  <input
                    type="text"
                    value={countryIntake}
                    onChange={(e) => setCountryIntake(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>Ventana temprana</span>
                  <input
                    type="text"
                    value={countryEarlyWindow}
                    onChange={(e) => setCountryEarlyWindow(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>Cierre regular</span>
                  <input
                    type="text"
                    value={countryRegularDeadline}
                    onChange={(e) => setCountryRegularDeadline(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>Tasa de postulación típica</span>
                  <input
                    type="text"
                    value={countryAppFee}
                    onChange={(e) => setCountryAppFee(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field is-span-2">
                  <span>Becas frecuentes (separadas por coma)</span>
                  <input
                    type="text"
                    value={scholarshipsText}
                    onChange={(e) => setScholarshipsText(e.target.value)}
                  />
                </label>
              </div>
            )}

            {activeKind === 'edit-university' && (
              <div className="manga-wiki-form-grid">
                <label className="manga-wiki-field is-span-2">
                  <span>Nombre de la universidad *</span>
                  <input
                    type="text"
                    value={uniName}
                    onChange={(e) => setUniName(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>Ciudad *</span>
                  <input
                    type="text"
                    value={uniCity}
                    onChange={(e) => setUniCity(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>Tipo</span>
                  <select
                    value={uniType}
                    onChange={(e) => setUniType(e.target.value as 'Pública' | 'Privada')}
                  >
                    <option value="Pública">Pública</option>
                    <option value="Privada">Privada</option>
                  </select>
                </label>
                <label className="manga-wiki-field">
                  <span>Ranking mundial (opcional)</span>
                  <input
                    type="number"
                    min={1}
                    value={uniRank}
                    onChange={(e) => setUniRank(e.target.value)}
                  />
                </label>
                <label className="manga-wiki-field is-span-2">
                  <span>Descripción de la institución</span>
                  <textarea
                    rows={3}
                    value={uniDescription}
                    onChange={(e) => setUniDescription(e.target.value)}
                  />
                </label>
              </div>
            )}

            {activeKind === 'edit-master' && renderMasterFieldsBlock()}

            {activeKind === 'add-university' && (
              <>
                <div className="manga-wiki-form-grid">
                  <div className="manga-wiki-field is-span-2">
                    <div className="manga-wiki-toggle-row">
                      <span>Destino / País</span>
                      <button
                        type="button"
                        className="manga-wiki-inline-btn"
                        onClick={() => setIsNewCountryMode((prev) => !prev)}
                      >
                        <Globe2 size={12} strokeWidth={2.4} />
                        <span>
                          {isNewCountryMode ? 'Elegir país existente' : '+ Crear país nuevo'}
                        </span>
                      </button>
                    </div>

                    {!isNewCountryMode ? (
                      <select
                        value={targetIso3}
                        onChange={(e) => setTargetIso3(e.target.value)}
                      >
                        {catalog.map((c) => (
                          <option key={c.iso3} value={c.iso3}>
                            {c.countryName} ({c.iso3})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="manga-wiki-new-country-grid">
                        <input
                          type="text"
                          maxLength={3}
                          value={newCountryIso3}
                          onChange={(e) => setNewCountryIso3(e.target.value.toUpperCase())}
                          placeholder="ISO-3 (ej. ITA)"
                        />
                        <input
                          type="text"
                          value={newCountryName}
                          onChange={(e) => setNewCountryName(e.target.value)}
                          placeholder="Nombre país (ej. Italia)"
                        />
                        <select
                          value={newCountryRegion}
                          onChange={(e) =>
                            setNewCountryRegion(e.target.value as CountryCatalogEntry['region'])
                          }
                        >
                          {ALL_REGIONS.map((reg) => (
                            <option key={reg} value={reg}>
                              {reg}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <label className="manga-wiki-field is-span-2">
                    <span>Nombre de la universidad *</span>
                    <input
                      type="text"
                      value={uniName}
                      onChange={(e) => setUniName(e.target.value)}
                      placeholder="Ej. Politecnico di Milano"
                    />
                  </label>
                  <label className="manga-wiki-field">
                    <span>Ciudad *</span>
                    <input
                      type="text"
                      value={uniCity}
                      onChange={(e) => setUniCity(e.target.value)}
                      placeholder="Ej. Milán"
                    />
                  </label>
                  <label className="manga-wiki-field">
                    <span>Tipo</span>
                    <select
                      value={uniType}
                      onChange={(e) => setUniType(e.target.value as 'Pública' | 'Privada')}
                    >
                      <option value="Pública">Pública</option>
                      <option value="Privada">Privada</option>
                    </select>
                  </label>
                  <label className="manga-wiki-field">
                    <span>Ranking mundial (opcional)</span>
                    <input
                      type="number"
                      min={1}
                      value={uniRank}
                      onChange={(e) => setUniRank(e.target.value)}
                      placeholder="Ej. 111"
                    />
                  </label>
                  <label className="manga-wiki-field is-span-2">
                    <span>Resumen institucional (opcional)</span>
                    <textarea
                      rows={2}
                      value={uniDescription}
                      onChange={(e) => setUniDescription(e.target.value)}
                      placeholder="Enfoque académico, vínculos industriales o campus..."
                    />
                  </label>
                </div>

                <label className="manga-wiki-checkbox-row">
                  <input
                    type="checkbox"
                    checked={includeInitialMaster}
                    onChange={(e) => setIncludeInitialMaster(e.target.checked)}
                  />
                  <span>Incluir primer máster en esta universidad</span>
                </label>

                {includeInitialMaster && renderMasterFieldsBlock()}
              </>
            )}

            {activeKind === 'add-master' && (
              <>
                <div className="manga-wiki-form-grid">
                  <label className="manga-wiki-field">
                    <span>País</span>
                    <select
                      value={targetIso3}
                      onChange={(e) => {
                        const nextIso = e.target.value;
                        setTargetIso3(nextIso);
                        const nextCountry = catalog.find((c) => c.iso3 === nextIso);
                        setTargetUniId(nextCountry?.universities[0]?.id || '');
                      }}
                    >
                      {catalog.map((c) => (
                        <option key={c.iso3} value={c.iso3}>
                          {c.countryName} ({c.iso3})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="manga-wiki-field">
                    <span>Universidad</span>
                    <select
                      value={targetUniId}
                      onChange={(e) => setTargetUniId(e.target.value)}
                    >
                      {selectedCountryForAdd?.universities.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {renderMasterFieldsBlock()}
              </>
            )}

            <div className="manga-wiki-attribution-box">
              <h3 className="manga-wiki-section-label">
                <ShieldCheck size={14} strokeWidth={2.5} /> Verificación de fuente y registro Wiki
              </h3>
              <div className="manga-wiki-form-grid">
                <label className="manga-wiki-field">
                  <span>Fuente oficial citada (portal o agencia)</span>
                  <input
                    type="text"
                    value={sourceCitation}
                    onChange={(e) => setSourceCitation(e.target.value)}
                    placeholder="Ej. Portal oficial de admisiones 2027"
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>URL oficial de verificación (opcional)</span>
                  <input
                    type="url"
                    value={officialUrl}
                    onChange={(e) => setOfficialUrl(e.target.value)}
                    placeholder="https://..."
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>Tu alias / colaborador</span>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Ej. @ivan_vivas"
                  />
                </label>
                <label className="manga-wiki-field">
                  <span>Resumen del cambio (historial Wiki)</span>
                  <input
                    type="text"
                    value={changeSummary}
                    onChange={(e) => setChangeSummary(e.target.value)}
                    placeholder="Ej. Actualizada fecha límite y solvencia 2027"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="manga-modal-footer">
            <span className="manga-wiki-footer-hint">
              Los cambios se guardan localmente y pueden exportarse en JSON en el Historial.
            </span>
            <div className="manga-modal-footer-right">
              <button type="button" className="manga-wiki-inline-btn" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="manga-wiki-inline-btn is-primary">
                Guardar contribución
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
