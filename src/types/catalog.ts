export type MasterArea =
  | 'Tecnología & IA'
  | 'Negocios & Finanzas'
  | 'Ingeniería'
  | 'Ciencias & Salud'
  | 'Diseño & Arquitectura'
  | 'Derecho & Políticas';

export type SourceVerificationStatus = 'official-verified' | 'community-edited' | 'reference';

export interface SourceAttribution {
  sourceCitation?: string;
  officialUrl?: string;
  lastVerifiedAt?: string;
  verificationStatus?: SourceVerificationStatus;
}

export interface ApplicationDeadlines {
  intakeTerm: string;
  earlyWindow: string;
  regularDeadline: string;
  decisionTimeline: string;
  applicationFee: string;
}

export interface AcademicAdmissionRequirements {
  requiredDegree: string;
  minGpa: string;
  languageTest: string;
  standardizedExam: string;
  documentsChecklist: string[];
}

export interface FinancialRequirements {
  tuitionLabel: string;
  applicationFee: string;
  monthlyLivingEstimate: string;
  visaProofOfFunds: string;
  healthInsurance: string;
  scholarships: string[];
}

export interface MasterProgram extends SourceAttribution {
  id: string;
  title: string;
  area: MasterArea;
  durationMonths: number;
  language: string;
  tuitionLabel: string;
  modality: 'Presencial' | 'Híbrido';
  creditsLabel?: string;
  description?: string;
  deadlines?: Partial<ApplicationDeadlines>;
  academicRequirements?: Partial<AcademicAdmissionRequirements>;
  financialOverrides?: Partial<FinancialRequirements>;
  curriculumTopics?: string[];
  careerPaths?: string[];
}

export interface UniversityEntry extends SourceAttribution {
  id: string;
  name: string;
  city: string;
  type: 'Pública' | 'Privada';
  worldRank?: number;
  foundedYear?: number;
  description?: string;
  masters: MasterProgram[];
}

export interface CountryCatalogEntry extends SourceAttribution {
  iso3: string;
  countryName: string;
  region: 'Europa' | 'Norteamérica' | 'Latinoamérica' | 'Asia' | 'Oceanía';
  universities: UniversityEntry[];
}

export interface CountryProfileOverrides extends SourceAttribution {
  capital?: string;
  currencyCode?: string;
  officialLanguages?: string;
  monthlyLivingCost?: string;
  workPermit?: string;
  visaSummary?: string;
  visaProofOfFunds?: string;
  healthInsurance?: string;
  typicalDeadlines?: Partial<ApplicationDeadlines>;
  highlights?: string[];
  scholarships?: string[];
}

export interface WikiRevision {
  id: string;
  timestamp: string;
  author: string;
  summary: string;
  sourceCitation: string;
  officialUrl?: string;
  targetType: 'country' | 'university' | 'master';
  targetIso3: string;
  targetUniversityId?: string;
  targetMasterId?: string;
  targetLabel: string;
  action: 'create' | 'edit' | 'restore';
}

export interface WikiStorageState {
  customCountries: CountryCatalogEntry[];
  countryOverrides: Record<string, CountryProfileOverrides>;
  customUniversities: Array<{ iso3: string; university: UniversityEntry }>;
  universityEdits: Record<string, Partial<UniversityEntry>>;
  customMasters: Array<{ iso3: string; universityId: string; master: MasterProgram }>;
  masterEdits: Record<string, Partial<MasterProgram>>;
  revisions: WikiRevision[];
}

export type DetailRoute =
  | { kind: 'country'; iso3: string }
  | { kind: 'university'; iso3: string; universityId: string }
  | { kind: 'master'; iso3: string; universityId: string; masterId: string };
