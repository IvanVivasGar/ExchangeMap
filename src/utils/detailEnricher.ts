import type {
  AcademicAdmissionRequirements,
  ApplicationDeadlines,
  CountryCatalogEntry,
  CountryProfileOverrides,
  FinancialRequirements,
  MasterArea,
  MasterProgram,
  SourceVerificationStatus,
  UniversityEntry,
} from '../types/catalog';

export interface CountryProfileDetails {
  capital: string;
  currencyCode: string;
  officialLanguages: string;
  monthlyLivingCost: string;
  workPermit: string;
  visaSummary: string;
  visaProofOfFunds: string;
  healthInsurance: string;
  typicalDeadlines: ApplicationDeadlines;
  highlights: string[];
  scholarships: string[];
  sourceCitation: string;
  officialUrl?: string;
  lastVerifiedAt: string;
  verificationStatus: SourceVerificationStatus;
}

export interface EnrichedUniversityDetails {
  foundedLabel: string;
  summary: string;
  campusHighlights: string[];
  sourceCitation: string;
  officialUrl?: string;
  lastVerifiedAt: string;
  verificationStatus: SourceVerificationStatus;
}

export interface EnrichedMasterDetails {
  creditsLabel: string;
  description: string;
  deadlines: ApplicationDeadlines;
  academic: AcademicAdmissionRequirements;
  financial: FinancialRequirements;
  curriculumTopics: string[];
  careerPaths: string[];
  sourceCitation: string;
  officialUrl?: string;
  lastVerifiedAt: string;
  verificationStatus: SourceVerificationStatus;
}

type BaseCountryProfile = Omit<
  CountryProfileDetails,
  'sourceCitation' | 'officialUrl' | 'lastVerifiedAt' | 'verificationStatus'
>;

const DEFAULT_VERIFIED_DATE = '2026-10-01';

const COUNTRY_SOURCE_CITATIONS: Record<string, string> = {
  ESP: 'SEPIE / Ministerio de Universidades / Portal de Extranjería',
  DEU: 'DAAD (Study in Germany) / Auswärtiges Amt',
  FRA: 'Campus France / Études en France / France-Visas',
  GBR: 'Study UK (British Council) / UKVI Gov',
  USA: 'EducationUSA / U.S. Department of State (F-1)',
  CAN: 'EduCanada / IRCC Study Permit',
  NLD: 'Study in NL (Nuffic) / IND Netherlands',
  CHE: 'swissuniversities / SEM Switzerland',
  SWE: 'Study in Sweden / Migrationsverket',
  JPN: 'JASSO (Study in Japan) / Immigration Services Agency',
  SGP: 'Singapore MOE / ICA Student Pass',
  MEX: 'ANUIES / SRE / INM México',
  CHL: 'Learn Chile / Servicio Nacional de Migraciones',
  AUS: 'Study Australia / Dept. of Home Affairs',
};

const COUNTRY_DETAILS_MAP: Record<string, BaseCountryProfile> = {
  ESP: {
    capital: 'Madrid',
    currencyCode: 'EUR',
    officialLanguages: 'Español (y lenguas cooficiales regionales)',
    monthlyLivingCost: '850 – 1,250 EUR / mes',
    workPermit: 'Hasta 30 h/semana con visado de estudiante',
    visaSummary: 'Visado de Estudiante Tipo D + TIE al llegar para estancias mayores a 6 meses.',
    visaProofOfFunds: '600 EUR / mes (100% IPREM · ~7,200 EUR / año)',
    healthInsurance: 'Seguro médico privado sin copagos ni carencias válido en España',
    typicalDeadlines: {
      intakeTerm: 'Septiembre / Octubre',
      earlyWindow: '15 Ene – 15 Mar (1ª fase)',
      regularDeadline: '15 Abr – 30 Jun (2ª/3ª fase)',
      decisionTimeline: '3 – 6 semanas tras cada fase',
      applicationFee: '0 – 50 EUR según universidad',
    },
    highlights: [
      'Matrículas públicas accesibles frente al resto de Europa Occidental.',
      'Integración directa con el Espacio Europeo de Educación Superior (ECTS).',
      'Fuerte ecosistema de másteres bilingües español/inglés.',
    ],
    scholarships: ['Becas MAEC-AECID', 'Fundación Carolina', 'Becas Santander Posgrado', 'Erasmus Mundus'],
  },
  DEU: {
    capital: 'Berlín',
    currencyCode: 'EUR',
    officialLanguages: 'Alemán (amplia oferta de másteres en inglés)',
    monthlyLivingCost: '950 – 1,350 EUR / mes',
    workPermit: '140 días completos o 280 medios días al año',
    visaSummary: 'Visado nacional de estudiante + cuenta bloqueada (~11,904 EUR/año).',
    visaProofOfFunds: '11,904 EUR / año (992 EUR/mes en Sperrkonto)',
    healthInsurance: 'Seguro público alemán (GKV, ~125 EUR/mes para menores de 30)',
    typicalDeadlines: {
      intakeTerm: 'Octubre (Wintersemester)',
      earlyWindow: '01 Dic – 15 Ene (becas DAAD)',
      regularDeadline: '31 Mar – 31 May (No UE) / 15 Jul (UE)',
      decisionTimeline: '6 – 10 semanas vía uni-assist / portal',
      applicationFee: '0 – 75 EUR (uni-assist)',
    },
    highlights: [
      'Universidades públicas con matrícula gratuita o tasas semestrales muy bajas.',
      'Vínculo directo con industria automotriz, ingeniería e investigación Fraunhofer.',
      'Visa de búsqueda de empleo de 18 meses tras graduarse.',
    ],
    scholarships: ['DAAD Scholarships', 'Deutschlandstipendium', 'Heinrich Böll Foundation'],
  },
  FRA: {
    capital: 'París',
    currencyCode: 'EUR',
    officialLanguages: 'Francés (programas internacionales en inglés)',
    monthlyLivingCost: '1,000 – 1,500 EUR / mes',
    workPermit: 'Hasta 964 horas al año (~20 h/semana)',
    visaSummary: 'Trámite Études en France + Visa VLS-TS de estudiante.',
    visaProofOfFunds: '615 EUR / mes (~7,380 EUR / año)',
    healthInsurance: 'Afiliación gratuita a Sécurité Sociale estudiantil + mutuelle opcional',
    typicalDeadlines: {
      intakeTerm: 'Septiembre',
      earlyWindow: '15 Oct – 15 Dic (beca Eiffel)',
      regularDeadline: '15 Ene – 31 Mar (Études en France / Mon Master)',
      decisionTimeline: '4 – 8 semanas',
      applicationFee: '0 – 100 EUR (hasta 150 EUR Sciences Po)',
    },
    highlights: [
      'Subvenciones públicas de alojamiento estudiantil (CAF / APL) y comedores CROUS.',
      'Excelencia reconocida en políticas públicas, matemáticas aplicadas y ciencias.',
      'Acceso a visa de residencia post-estudio (RECE) de 12 meses.',
    ],
    scholarships: ['Becas Eiffel Excellence', 'Campus France', 'Beca Émile Boutmy (Sciences Po)'],
  },
  GBR: {
    capital: 'Londres',
    currencyCode: 'GBP',
    officialLanguages: 'Inglés',
    monthlyLivingCost: '1,250 – 1,900 GBP / mes',
    workPermit: 'Hasta 20 h/semana en periodo lectivo',
    visaSummary: 'Student Route Visa con CAS universitario y recargo sanitario IHS.',
    visaProofOfFunds: '1,483 GBP/mes en Londres o 1,136 GBP/mes fuera (máx. 9 meses) + matrícula 1er año',
    healthInsurance: 'Immigration Health Surcharge (IHS): 776 GBP / año pagado con la visa',
    typicalDeadlines: {
      intakeTerm: 'Septiembre',
      earlyWindow: '01 Oct – 15 Dic (ronda Chevening)',
      regularDeadline: '15 Ene – 30 Jun (cierre por cupo)',
      decisionTimeline: '4 – 8 semanas (admisión continua)',
      applicationFee: '50 – 90 GBP',
    },
    highlights: [
      'Másteres intensivos de 12 meses (ahorro de un año frente a programas de 2 años).',
      'Universidades top mundiales del Russell Group.',
      'Graduate Route Visa de 2 años tras completar el posgrado.',
    ],
    scholarships: ['Chevening Scholarships', 'GREAT Scholarships', 'Commonwealth Shared Scholarships'],
  },
  NLD: {
    capital: 'Ámsterdam',
    currencyCode: 'EUR',
    officialLanguages: 'Neerlandés (más de 2,000 programas en inglés)',
    monthlyLivingCost: '1,100 – 1,550 EUR / mes',
    workPermit: 'Hasta 16 h/semana (sin límite en verano con permiso)',
    visaSummary: 'La universidad gestiona directamente el visado MVV y permiso de residencia.',
    visaProofOfFunds: '1,095 EUR / mes (~13,140 EUR / año) exigidos por el IND',
    healthInsurance: 'Seguro médico privado internacional o holandés obligatorio (~60–130 EUR/mes)',
    typicalDeadlines: {
      intakeTerm: 'Septiembre',
      earlyWindow: '01 Oct – 01 Dic (becas institucionales)',
      regularDeadline: '15 Ene – 01 Abr (No UE) / 01 May (UE)',
      decisionTimeline: '4 – 8 semanas',
      applicationFee: '100 EUR (tasa estándar de evaluación)',
    },
    highlights: [
      'Mayor oferta de másteres 100% en inglés de Europa continental.',
      'Enfoque práctico y colaborativo con empresas tecnológicas europeas.',
      'Orientation Year Visa (zoekjaar) de 1 año tras graduarse.',
    ],
    scholarships: ['NL Scholarship (antes Holland Scholarship)', 'Orange Knowledge Programme', 'Justus & Louise van Effen'],
  },
  CHE: {
    capital: 'Berna',
    currencyCode: 'CHF',
    officialLanguages: 'Alemán, Francés e Italiano',
    monthlyLivingCost: '1,650 – 2,200 CHF / mes',
    workPermit: 'Hasta 15 h/semana después de los primeros 6 meses',
    visaSummary: 'Visado nacional D + permiso cantonal B de residencia estudiantil.',
    visaProofOfFunds: '21,000 CHF / año en cuenta bancaria reconocida',
    healthInsurance: 'Seguro médico suizo obligatorio (~90–250 CHF/mes según franquicia)',
    typicalDeadlines: {
      intakeTerm: 'Septiembre',
      earlyWindow: '01 Nov – 30 Nov (ETH ESOP / 1ª ventana)',
      regularDeadline: '15 Dic (ETH) / 31 Mar (EPFL 2ª ronda)',
      decisionTimeline: '8 – 12 semanas',
      applicationFee: '150 CHF',
    },
    highlights: [
      'Matrículas públicas sumamente bajas (~1,500 CHF/año) en ETH y EPFL.',
      'Liderazgo mundial en robótica, IA, ciencias exactas e innovación.',
      'Salarios de prácticas e investigación entre los más altos de Europa.',
    ],
    scholarships: ['Swiss Government Excellence Scholarships', 'ETH Excellence Scholarship (ESOP)'],
  },
  ITA: {
    capital: 'Roma',
    currencyCode: 'EUR',
    officialLanguages: 'Italiano (creciente oferta de másteres en inglés)',
    monthlyLivingCost: '850 – 1,300 EUR / mes',
    workPermit: 'Hasta 20 h/semana (máx. 1,040 h/año)',
    visaSummary: 'Preinscripción en Universitaly + Visado de estudio tipo D + Permesso di Soggiorno.',
    visaProofOfFunds: '467 EUR / mes (~6,080 EUR / año)',
    healthInsurance: 'Cobertura privada o inscripción voluntaria al SSN (~700 EUR/año)',
    typicalDeadlines: {
      intakeTerm: 'Septiembre / Octubre',
      earlyWindow: '15 Oct – 15 Dic (1ª convocatoria)',
      regularDeadline: '15 Ene – 31 Mar (No UE) / May (UE)',
      decisionTimeline: '4 – 8 semanas',
      applicationFee: '30 – 50 EUR',
    },
    highlights: [
      'Referente mundial en diseño industrial, arquitectura e ingeniería aplicada.',
      'Tasas universitarias proporcionales al ingreso familiar (ISEE).',
      'Becas regionales DSU que cubren alojamiento, comedor y matrícula.',
    ],
    scholarships: ['Invest Your Talent in Italy', 'Becas MAECI', 'Becas regionales DSU (EDISU / ER.GO)'],
  },
  USA: {
    capital: 'Washington D. C.',
    currencyCode: 'USD',
    officialLanguages: 'Inglés',
    monthlyLivingCost: '1,500 – 2,600 USD / mes',
    workPermit: 'Hasta 20 h/semana en campus (visa F-1) + OPT post-estudio',
    visaSummary: 'Formulario I-20 emitido por la universidad + Visa F-1 (o J-1).',
    visaProofOfFunds: 'Matrícula del 1er año + manutención (~85,000 – 115,000 USD según ciudad/universidad)',
    healthInsurance: 'Plan médico universitario obligatorio (SHIP, ~2,500 – 4,500 USD/año)',
    typicalDeadlines: {
      intakeTerm: 'Agosto / Septiembre (Fall)',
      earlyWindow: '15 Oct – 01 Dic (Early / R1)',
      regularDeadline: '15 Dic – 15 Ene (MS/PhD) / Mar (R2 MBA)',
      decisionTimeline: '8 – 14 semanas',
      applicationFee: '90 – 155 USD (250 USD en MBA)',
    },
    highlights: [
      'Programas STEM elegibles para hasta 36 meses de trabajo en EE. UU. (STEM OPT).',
      'Infraestructura de laboratorios, investigación y capital de riesgo líder global.',
      'Amplio sistema de ayudantías (TA / RA) con exención parcial o total de matrícula.',
    ],
    scholarships: ['Fulbright Foreign Student Program', 'Knight-Hennessy / Sloan Fellowships', 'Asistentías TA & RA'],
  },
  CAN: {
    capital: 'Ottawa',
    currencyCode: 'CAD',
    officialLanguages: 'Inglés y Francés',
    monthlyLivingCost: '1,400 – 2,100 CAD / mes',
    workPermit: 'Hasta 24 h/semana fuera del campus durante clases',
    visaSummary: 'Carta de aceptación (LOA) + PAL + Study Permit federal.',
    visaProofOfFunds: '20,635 CAD / año para manutención + 1er año de matrícula',
    healthInsurance: 'Seguro universitario obligatorio (UHIP en Ontario / iMED en BC, ~750 CAD/año)',
    typicalDeadlines: {
      intakeTerm: 'Septiembre (Fall)',
      earlyWindow: '15 Oct – 01 Dic',
      regularDeadline: '15 Ene – 15 Mar',
      decisionTimeline: '6 – 12 semanas',
      applicationFee: '125 – 170 CAD',
    },
    highlights: [
      'Post-Graduation Work Permit (PGWP) de hasta 3 años tras finalizar el máster.',
      'Centros de IA de clase mundial en Toronto, Montreal y Vancouver.',
      'Camino claro hacia residencia permanente para graduados de posgrado.',
    ],
    scholarships: ['Vanier Canada Graduate Scholarships', 'Ontario Graduate Scholarship', 'Mitacs Accelerate'],
  },
  MEX: {
    capital: 'Ciudad de México',
    currencyCode: 'MXN',
    officialLanguages: 'Español',
    monthlyLivingCost: '11,000 – 18,500 MXN / mes',
    workPermit: 'Posible solicitando permiso adicional ante el INM',
    visaSummary: 'Visa de Residente Temporal Estudiante en consulado + canje de tarjeta al llegar.',
    visaProofOfFunds: 'Solvencia mensual equivalente a ~100 UMAs (~11,300 MXN/mes) o carta de beca',
    healthInsurance: 'Seguro médico de gastos mayores o cobertura IMSS facultativa para estudiantes',
    typicalDeadlines: {
      intakeTerm: 'Agosto (Semestre 1) / Enero (Semestre 2)',
      earlyWindow: 'Ene – Mar (convocatoria otoño)',
      regularDeadline: 'Abr – Jun (otoño) / Oct (primavera)',
      decisionTimeline: '4 – 8 semanas',
      applicationFee: '0 – 1,500 MXN según institución',
    },
    highlights: [
      'Posgrados públicos de investigación (UNAM, IPN) sin colegiatura y con becas nacionales.',
      'Costo de vida muy competitivo respecto a Norteamérica y Europa.',
      'Fuerte vinculación con el ecosistema industrial y tecnológico latinoamericano.',
    ],
    scholarships: ['Becas SECIHTI (antes CONAHCYT)', 'Beca Excelencia AMEXCID', 'Becas de Talento Tec'],
  },
  CHL: {
    capital: 'Santiago',
    currencyCode: 'USD',
    officialLanguages: 'Español',
    monthlyLivingCost: '700 – 1,050 USD / mes',
    workPermit: 'Permite actividades remuneradas compatibles con permiso de estudiante',
    visaSummary: 'Permiso de Residencia Temporal para Estudiantes gestionado en línea antes de viajar.',
    visaProofOfFunds: 'Acreditación de ingresos o ahorros (~700–900 USD/mes) o carta de beca',
    healthInsurance: 'Seguro médico internacional con cobertura en Chile (o afiliación FONASA con RUT)',
    typicalDeadlines: {
      intakeTerm: 'Marzo (1er sem.) / Agosto (2do sem.)',
      earlyWindow: 'Ago – Oct (para inicio Marzo)',
      regularDeadline: 'Nov – Ene (Marzo) / May – Jun (Agosto)',
      decisionTimeline: '3 – 6 semanas',
      applicationFee: '0 – 65 USD',
    },
    highlights: [
      'Universidades líderes en Latinoamérica según rankings internacionales.',
      'Estabilidad institucional y hubs de astronomía, energía y ciencia de datos.',
      'Redes activas de investigación conjunta con Europa y Norteamérica.',
    ],
    scholarships: ['Becas ANID', 'Beca Alianza del Pacífico', 'Becas AGCID Chile'],
  },
  JPN: {
    capital: 'Tokio',
    currencyCode: 'JPY',
    officialLanguages: 'Japonés (programas G30/English-taught en inglés)',
    monthlyLivingCost: '120,000 – 170,000 JPY / mes',
    workPermit: 'Hasta 28 h/semana con permiso Shikakugai Katsudo',
    visaSummary: 'Certificate of Eligibility (COE) tramitado por la universidad + Visa de Estudiante.',
    visaProofOfFunds: '1.5M – 2.0M JPY demostrables para el 1er año (o beca MEXT)',
    healthInsurance: 'National Health Insurance (Kokumin Kenko Hoken, ~2,000 JPY/mes)',
    typicalDeadlines: {
      intakeTerm: 'Abril (primavera) / Septiembre (otoño)',
      earlyWindow: 'Abr – Jun (convocatoria Embajada MEXT)',
      regularDeadline: 'Oct – Ene (ingreso Sep) / Jul – Sep (ingreso Abr)',
      decisionTimeline: '6 – 12 semanas',
      applicationFee: '10,000 – 30,000 JPY',
    },
    highlights: [
      'Matrículas en universidades nacionales estandarizadas (~535,800 JPY/año).',
      'Investigación de frontera en robótica, materiales, arquitectura y electrónica.',
      'Alta seguridad urbana y calidad en transporte e infraestructura académica.',
    ],
    scholarships: ['Beca MEXT (Monbukagakusho)', 'JASSO Honors Scholarship', 'ADB-Japan Scholarship'],
  },
  KOR: {
    capital: 'Seúl',
    currencyCode: 'KRW',
    officialLanguages: 'Coreano (gran oferta de posgrados STEM en inglés)',
    monthlyLivingCost: '1.1M – 1.6M KRW / mes',
    workPermit: 'Hasta 20–30 h/semana según nivel de idioma y grado',
    visaSummary: 'Visa D-2 de estudios superiores con solvencia y carta de admisión.',
    visaProofOfFunds: '20,000 USD equivalentes en estado de cuenta (exento con beca completa)',
    healthInsurance: 'National Health Insurance Service (NHIS obligatorio, ~75,000 KRW/mes)',
    typicalDeadlines: {
      intakeTerm: 'Marzo (Spring) / Septiembre (Fall)',
      earlyWindow: 'Feb – Mar (GKS Embajada) / Ago – Sep (Fall)',
      regularDeadline: 'Mar – Abr (ingreso Sep) / Sep – Oct (ingreso Mar)',
      decisionTimeline: '6 – 10 semanas',
      applicationFee: '60,000 – 100,000 KRW (0 KRW en algunas vías KAIST)',
    },
    highlights: [
      'En KAIST y laboratorios de investigación las becas cubren con frecuencia el 100% de matrícula.',
      'Ecosistema tecnológico líder en semiconductores, IA y telecomunicaciones.',
      'Residencias universitarias modernas con tarifas muy accesibles.',
    ],
    scholarships: ['Global Korea Scholarship (GKS / KGSP)', 'KAIST Graduate Scholarship', 'SNU GSFS'],
  },
  AUS: {
    capital: 'Canberra',
    currencyCode: 'AUD',
    officialLanguages: 'Inglés',
    monthlyLivingCost: '1,900 – 2,600 AUD / mes',
    workPermit: 'Hasta 48 h quincenales durante el semestre académico',
    visaSummary: 'Confirmation of Enrolment (CoE) + Student Visa (Subclass 500) + seguro OSHC.',
    visaProofOfFunds: '29,710 AUD / año de manutención + 1er año de matrícula + vuelo',
    healthInsurance: 'Overseas Student Health Cover (OSHC obligatorio por toda la estancia)',
    typicalDeadlines: {
      intakeTerm: 'Febrero (Sem. 1) / Julio (Sem. 2)',
      earlyWindow: 'Abr – Jul (ronda becas RTP / Sem. 1)',
      regularDeadline: '31 Oct (ingreso Feb) / 30 Abr (ingreso Jul)',
      decisionTimeline: '4 – 8 semanas',
      applicationFee: '100 – 150 AUD',
    },
    highlights: [
      'Universidades del Group of Eight (Go8) ubicadas en el Top 20–50 global.',
      'Temporary Graduate Visa (Subclass 485) de 2 a 3 años tras graduarse.',
      'Ciudades multiculturales con alta demanda en tecnología, salud y finanzas.',
    ],
    scholarships: ['Australia Awards Scholarships', 'Research Training Program (RTP)', 'Destination Australia'],
  },
};

const AREA_DEFAULTS: Record<
  MasterArea,
  {
    description: string;
    requiredDegree: string;
    minGpa: string;
    standardizedExam: string;
    documents: string[];
    topics: string[];
    careers: string[];
  }
> = {
  'Tecnología & IA': {
    description:
      'Programa orientado a fundamentos teóricos sólidos, arquitectura de sistemas escalables y aprendizaje automático aplicado a problemas reales de industria e investigación.',
    requiredDegree: 'Grado en Informática, Ciencias de la Computación, Matemáticas, Física o Ingeniería.',
    minGpa: '8.0 / 10 (equiv. 3.2 / 4.0 GPA)',
    standardizedExam: 'GRE opcional o recomendado (obligatorio en programas selectivos de EE. UU.)',
    documents: [
      'Título universitario y certificado oficial de notas (transcript)',
      'Certificado oficial de idioma del programa',
      'CV técnico con proyectos, repositorios o publicaciones',
      'Carta de motivación (Statement of Purpose)',
      '2 cartas de recomendación académicas o técnicas',
    ],
    topics: [
      'Aprendizaje Profundo y Redes Neuronales',
      'Ingeniería de Datos y Sistemas Distribuidos',
      'Procesamiento de Lenguaje Natural y Visión',
      'Ética, Gobernanza y Despliegue de Modelos (MLOps)',
    ],
    careers: [
      'Machine Learning Engineer',
      'Data Scientist / AI Researcher',
      'Arquitecto de Plataformas Cloud & Datos',
      'Doctorado (PhD) en Ciencias de la Computación',
    ],
  },
  'Negocios & Finanzas': {
    description:
      'Formación ejecutiva y cuantitativa centrada en toma de decisiones estratégicas, valoración de activos, mercados internacionales y liderazgo organizacional.',
    requiredDegree: 'Grado en Economía, Finanzas, Administración, Ingeniería o disciplinas cuantitativas.',
    minGpa: '8.0 / 10 (equiv. 3.2 / 4.0 GPA) + experiencia previa en MBA',
    standardizedExam: 'GMAT (650+) o GRE requerido en MBA / Finanzas top',
    documents: [
      'Título universitario y expediente académico traducido',
      'Score oficial de GMAT/GRE (cuando aplique)',
      'Certificado oficial de idioma (IELTS / TOEFL)',
      'CV profesional y ensayos de admisión',
      '2 cartas de recomendación y entrevista personal',
    ],
    topics: [
      'Finanzas Corporativas y Valoración de Empresas',
      'Estrategia Competitiva y Mercados Globales',
      'Analítica de Negocio y Gestión de Riesgos',
      'Innovación, Emprendimiento y Liderazgo',
    ],
    careers: [
      'Banca de Inversión y Gestión de Portafolios',
      'Consultor Estratégico (Management Consulting)',
      'Director de Producto / Desarrollo Corporativo',
      'Analista Cuantitativo y Finanzas Corporativas',
    ],
  },
  Ingeniería: {
    description:
      'Especialización técnica de alto nivel enfocada en diseño, modelado físico, automatización e integración industrial mediante proyectos en laboratorio.',
    requiredDegree: 'Grado en Ingeniería (Mecánica, Eléctrica, Electrónica, Industrial o afín).',
    minGpa: '7.8 / 10 (equiv. 3.0+ / 4.0 GPA)',
    standardizedExam: 'No requerido en Europa/Latam; GRE en programas de EE. UU.',
    documents: [
      'Título de grado en Ingeniería y certificado de materias cursadas (syllabus)',
      'Certificado oficial de idioma',
      'CV con experiencia en laboratorio o prácticas industriales',
      'Carta de motivación técnica',
      '2 cartas de recomendación académicas',
    ],
    topics: [
      'Modelado Computacional y Simulación Avanzada',
      'Sistemas de Control, Robótica y Automatización',
      'Materiales Avanzados y Sostenibilidad Energética',
      'Gestión de Proyectos Tecnológicos e I+D',
    ],
    careers: [
      'Ingeniero de I+D y Diseño de Sistemas',
      'Especialista en Robótica y Manufactura Avanzada',
      'Líder Técnico en Energía e Infraestructura',
      'Investigador en Centros Tecnológicos',
    ],
  },
  'Ciencias & Salud': {
    description:
      'Programa intensivo en investigación biomédica y científica con rotaciones en laboratorio, bioestadística avanzada y metodologías traslacionales.',
    requiredDegree: 'Grado en Biología, Biomedicina, Medicina, Biotecnología, Química o Farmacia.',
    minGpa: '8.0 / 10 (equiv. 3.2 / 4.0 GPA)',
    standardizedExam: 'No requerido (se valora experiencia previa en laboratorio)',
    documents: [
      'Título y expediente académico con asignaturas experimentales',
      'Certificado oficial de idioma',
      'Resumen de trabajo de fin de grado / investigación previa',
      'Carta de motivación enfocada en línea de investigación',
      '2 cartas de recomendación de investigadores',
    ],
    topics: [
      'Biología Molecular, Genómica y Terapias Avanzadas',
      'Bioestadística y Diseño Experimental',
      'Metodología de Investigación Clínica y Traslacional',
      'Bioética y Regulación Sanitaria Internacional',
    ],
    careers: [
      'Investigador en Biotecnología y Farmacéutica',
      'Coordinador de Ensayos Clínicos',
      'Especialista en Bioinformática y Salud Pública',
      'Continuación a programas de Doctorado (PhD)',
    ],
  },
  'Diseño & Arquitectura': {
    description:
      'Estudio proyectual y crítico que combina fabricación digital, urbanismo sostenible, diseño de producto y representación espacial contemporánea.',
    requiredDegree: 'Grado en Arquitectura, Diseño Industrial, Urbanismo o Bellas Artes.',
    minGpa: '7.5 / 10 (equiv. 3.0 / 4.0 GPA)',
    standardizedExam: 'Portafolio de proyectos obligatorio (sin GMAT/GRE)',
    documents: [
      'Portafolio curado en PDF (10 – 20 proyectos clave)',
      'Título universitario y expediente académico',
      'Certificado oficial de idioma',
      'Carta de motivación / declaración proyectual',
      '2 cartas de recomendación (académica o estudio)',
    ],
    topics: [
      'Taller Avanzado de Proyecto Arquitectónico / Producto',
      'Urbanismo Sostenible y Resiliencia Climática',
      'Diseño Paramétrico y Fabricación Digital',
      'Teoría Crítica, Materialidad y Espacio Público',
    ],
    careers: [
      'Arquitecto Proyectista y Diseñador Urbano',
      'Lead Industrial / Product Designer',
      'Consultor en Sostenibilidad y Edificación',
      'Especialista en Diseño Computacional',
    ],
  },
  'Derecho & Políticas': {
    description:
      'Análisis interdisciplinario de gobernanza global, derecho internacional, economía política y evaluación rigurosa de políticas públicas.',
    requiredDegree: 'Grado en Derecho, Ciencia Política, Relaciones Internacionales, Economía o Sociología.',
    minGpa: '8.0 / 10 (equiv. 3.3 / 4.0 GPA)',
    standardizedExam: 'No requerido en Europa/Latam; GRE opcional en EE. UU.',
    documents: [
      'Título universitario y certificado oficial de notas',
      'Certificado oficial de idioma (nivel C1 frecuente: IELTS 7.0 / TOEFL 100)',
      'Muestra de escritura analítica / ensayo de políticas',
      'CV con trayectoria en sector público, ONG o investigación',
      '2 cartas de recomendación',
    ],
    topics: [
      'Gobernanza Global y Derecho Internacional',
      'Diseño y Evaluación Cuantitativa de Políticas Públicas',
      'Regulación Digital, Comercio y Derechos Humanos',
      'Negociación Diplomática y Análisis Institucional',
    ],
    careers: [
      'Analista de Políticas en Organismos Internacionales',
      'Asesor Jurídico y Regulación Corporativa',
      'Carrera Diplomática y Sector Público',
      'Investigador en Think Tanks y Consultoría Pública',
    ],
  },
};

function deriveLanguageTest(language: string): string {
  const lower = language.toLowerCase();
  if (lower.includes('inglés') && (lower.includes('español') || lower.includes('francés') || lower.includes('alemán') || lower.includes('japonés'))) {
    return `Programa bilingüe (${language}): IELTS 6.5 / TOEFL 90+ e idioma local B2`;
  }
  if (lower.includes('inglés')) {
    return 'IELTS Academic 6.5 – 7.0 o TOEFL iBT 90 – 100';
  }
  if (lower.includes('español')) {
    return 'Español nativo o certificado DELE B2 / C1';
  }
  return `Certificación B2/C1 en ${language}`;
}

export function getCountryProfileDetails(
  iso3: string,
  override?: CountryProfileOverrides
): CountryProfileDetails | null {
  const base = COUNTRY_DETAILS_MAP[iso3];
  if (!base && !override) {
    return null;
  }

  const fallback: BaseCountryProfile = {
    capital: 'Por definir',
    currencyCode: 'USD',
    officialLanguages: 'Consultar idioma local / Inglés',
    monthlyLivingCost: '1,000 – 1,500 USD / mes',
    workPermit: 'Consultar normativa estudiantil local',
    visaSummary: 'Revisar requisitos de visado de estudios ante embajada o portal migratorio oficial.',
    visaProofOfFunds: 'Acreditar solvencia para 1er año de matrícula y manutención',
    healthInsurance: 'Seguro médico internacional válido durante la estancia',
    typicalDeadlines: {
      intakeTerm: 'Septiembre / Enero',
      earlyWindow: 'Oct – Dic',
      regularDeadline: 'Ene – Abr',
      decisionTimeline: '4 – 8 semanas',
      applicationFee: 'Consultar portal oficial',
    },
    highlights: [
      'Ficha inicial abierta para contribuciones verificadas de la comunidad.',
    ],
    scholarships: ['Becas institucionales de mérito', 'Convocatorias gubernamentales vigentes'],
  };

  const mergedBase = base ?? fallback;
  const sourceCitation =
    override?.sourceCitation ||
    COUNTRY_SOURCE_CITATIONS[iso3] ||
    'Portal oficial gubernamental y admisiones';

  return {
    capital: override?.capital || mergedBase.capital,
    currencyCode: override?.currencyCode || mergedBase.currencyCode,
    officialLanguages: override?.officialLanguages || mergedBase.officialLanguages,
    monthlyLivingCost: override?.monthlyLivingCost || mergedBase.monthlyLivingCost,
    workPermit: override?.workPermit || mergedBase.workPermit,
    visaSummary: override?.visaSummary || mergedBase.visaSummary,
    visaProofOfFunds: override?.visaProofOfFunds || mergedBase.visaProofOfFunds,
    healthInsurance: override?.healthInsurance || mergedBase.healthInsurance,
    typicalDeadlines: {
      ...mergedBase.typicalDeadlines,
      ...(override?.typicalDeadlines || {}),
    },
    highlights:
      override?.highlights && override.highlights.length > 0
        ? override.highlights
        : mergedBase.highlights,
    scholarships:
      override?.scholarships && override.scholarships.length > 0
        ? override.scholarships
        : mergedBase.scholarships,
    sourceCitation,
    officialUrl: override?.officialUrl,
    lastVerifiedAt: override?.lastVerifiedAt || DEFAULT_VERIFIED_DATE,
    verificationStatus: override?.verificationStatus || 'reference',
  };
}

export function getEnrichedUniversityDetails(
  uni: UniversityEntry,
  country: CountryCatalogEntry
): EnrichedUniversityDetails {
  return {
    foundedLabel: uni.foundedYear ? `Fundada en ${uni.foundedYear}` : `Campus en ${uni.city}`,
    summary:
      uni.description ||
      `${uni.name} es una institución ${uni.type.toLowerCase()} ubicada en ${uni.city}, ${country.countryName}, reconocida internacionalmente por la calidad de sus programas de posgrado e investigación.`,
    campusHighlights: [
      `Ubicación estratégica en ${uni.city} (${country.region}).`,
      `${uni.masters.length} programas de máster registrados en el catálogo.`,
      uni.worldRank
        ? `Posicionada en el puesto #${uni.worldRank} del ranking mundial de referencia.`
        : 'Fuerte vinculación con redes académicas e industria local.',
    ],
    sourceCitation: uni.sourceCitation || `Portal oficial de admisiones · ${uni.name}`,
    officialUrl: uni.officialUrl,
    lastVerifiedAt: uni.lastVerifiedAt || DEFAULT_VERIFIED_DATE,
    verificationStatus: uni.verificationStatus || 'reference',
  };
}

export function getEnrichedMasterDetails(
  master: MasterProgram,
  country: CountryCatalogEntry,
  university: UniversityEntry,
  countryOverride?: CountryProfileOverrides
): EnrichedMasterDetails {
  const areaDefaults = AREA_DEFAULTS[master.area];
  const countryProfile = getCountryProfileDetails(country.iso3, countryOverride);
  const defaultCredits =
    country.region === 'Europa'
      ? `${master.durationMonths === 12 ? 60 : master.durationMonths === 18 ? 90 : 120} ECTS`
      : `${master.durationMonths <= 12 ? 32 : 48} créditos`;

  const deadlines: ApplicationDeadlines = {
    intakeTerm: master.deadlines?.intakeTerm || countryProfile?.typicalDeadlines.intakeTerm || 'Septiembre',
    earlyWindow: master.deadlines?.earlyWindow || countryProfile?.typicalDeadlines.earlyWindow || 'Oct – Dic',
    regularDeadline: master.deadlines?.regularDeadline || countryProfile?.typicalDeadlines.regularDeadline || 'Ene – Mar',
    decisionTimeline: master.deadlines?.decisionTimeline || countryProfile?.typicalDeadlines.decisionTimeline || '4 – 8 semanas',
    applicationFee: master.deadlines?.applicationFee || countryProfile?.typicalDeadlines.applicationFee || 'Consultar portal',
  };

  const academic: AcademicAdmissionRequirements = {
    requiredDegree: master.academicRequirements?.requiredDegree || areaDefaults.requiredDegree,
    minGpa: master.academicRequirements?.minGpa || areaDefaults.minGpa,
    languageTest: master.academicRequirements?.languageTest || deriveLanguageTest(master.language),
    standardizedExam: master.academicRequirements?.standardizedExam || areaDefaults.standardizedExam,
    documentsChecklist: master.academicRequirements?.documentsChecklist || areaDefaults.documents,
  };

  const financial: FinancialRequirements = {
    tuitionLabel: master.tuitionLabel,
    applicationFee: master.financialOverrides?.applicationFee || deadlines.applicationFee,
    monthlyLivingEstimate:
      master.financialOverrides?.monthlyLivingEstimate ||
      countryProfile?.monthlyLivingCost ||
      'Consultar costo local',
    visaProofOfFunds:
      master.financialOverrides?.visaProofOfFunds ||
      countryProfile?.visaProofOfFunds ||
      'Acreditar solvencia para 1er año',
    healthInsurance:
      master.financialOverrides?.healthInsurance ||
      countryProfile?.healthInsurance ||
      'Seguro médico internacional requerido',
    scholarships:
      master.financialOverrides?.scholarships ||
      countryProfile?.scholarships || ['Becas institucionales de mérito'],
  };

  return {
    creditsLabel: master.creditsLabel || defaultCredits,
    description:
      master.description ||
      `${master.title} en ${university.name} (${university.city}) — ${areaDefaults.description}`,
    deadlines,
    academic,
    financial,
    curriculumTopics: master.curriculumTopics || areaDefaults.topics,
    careerPaths: master.careerPaths || areaDefaults.careers,
    sourceCitation:
      master.sourceCitation ||
      university.sourceCitation ||
      `Admisiones de posgrado · ${university.name}`,
    officialUrl: master.officialUrl || university.officialUrl,
    lastVerifiedAt: master.lastVerifiedAt || university.lastVerifiedAt || DEFAULT_VERIFIED_DATE,
    verificationStatus: master.verificationStatus || 'reference',
  };
}

export function getMasterQuickSummary(
  master: MasterProgram,
  countryIso3: string,
  countryOverride?: CountryProfileOverrides
): {
  deadlineShort: string;
  requiresExam: boolean;
} {
  const profile = getCountryProfileDetails(countryIso3, countryOverride);
  const areaDefault = AREA_DEFAULTS[master.area];
  const examStr = (master.academicRequirements?.standardizedExam || areaDefault.standardizedExam).toLowerCase();
  const requiresExam =
    examStr.includes('gmat') ||
    (examStr.includes('gre') && !examStr.includes('no requerido') && !examStr.includes('opcional'));

  return {
    deadlineShort: master.deadlines?.regularDeadline || profile?.typicalDeadlines.regularDeadline || 'Ene – Mar',
    requiresExam,
  };
}
