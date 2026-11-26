import { MASTERS_CATALOG } from '../data/mastersCatalog';
import type {
  CountryCatalogEntry,
  CountryProfileOverrides,
  MasterProgram,
  SourceVerificationStatus,
  UniversityEntry,
  WikiRevision,
  WikiStorageState,
} from '../types/catalog';

const STORAGE_KEY = 'aros_exchange_wiki_v1';

export const EMPTY_WIKI_STATE: WikiStorageState = {
  customCountries: [],
  countryOverrides: {},
  customUniversities: [],
  universityEdits: {},
  customMasters: [],
  masterEdits: {},
  revisions: [],
};

export interface RevisionMetaInput {
  author: string;
  summary: string;
  sourceCitation: string;
  officialUrl?: string;
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function sanitizeOfficialUrl(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function makeWikiSlug(label: string): string {
  const slug = label
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  const suffix = Date.now().toString(36).slice(-4);
  return `${slug || 'item'}-${suffix}`;
}

export function loadWikiState(): WikiStorageState {
  if (typeof window === 'undefined') return EMPTY_WIKI_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_WIKI_STATE;
    const parsed = JSON.parse(raw) as Partial<WikiStorageState>;
    return {
      customCountries: Array.isArray(parsed.customCountries) ? parsed.customCountries : [],
      countryOverrides:
        parsed.countryOverrides && typeof parsed.countryOverrides === 'object'
          ? parsed.countryOverrides
          : {},
      customUniversities: Array.isArray(parsed.customUniversities) ? parsed.customUniversities : [],
      universityEdits:
        parsed.universityEdits && typeof parsed.universityEdits === 'object'
          ? parsed.universityEdits
          : {},
      customMasters: Array.isArray(parsed.customMasters) ? parsed.customMasters : [],
      masterEdits:
        parsed.masterEdits && typeof parsed.masterEdits === 'object' ? parsed.masterEdits : {},
      revisions: Array.isArray(parsed.revisions) ? parsed.revisions : [],
    };
  } catch {
    return EMPTY_WIKI_STATE;
  }
}

export function saveWikiState(state: WikiStorageState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function clearWikiStorage(): WikiStorageState {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return EMPTY_WIKI_STATE;
}

function universityKey(iso3: string, universityId: string): string {
  return `${iso3}::${universityId}`;
}

function masterKey(iso3: string, universityId: string, masterId: string): string {
  return `${iso3}::${universityId}::${masterId}`;
}

function mergeMaster(iso3: string, uniId: string, master: MasterProgram, state: WikiStorageState): MasterProgram {
  const edit = state.masterEdits[masterKey(iso3, uniId, master.id)];
  if (!edit) return master;
  return {
    ...master,
    ...edit,
    deadlines: { ...(master.deadlines || {}), ...(edit.deadlines || {}) },
    academicRequirements: {
      ...(master.academicRequirements || {}),
      ...(edit.academicRequirements || {}),
    },
    financialOverrides: {
      ...(master.financialOverrides || {}),
      ...(edit.financialOverrides || {}),
    },
  };
}

export function buildMergedCatalog(state: WikiStorageState): CountryCatalogEntry[] {
  const countryMap = new Map<string, CountryCatalogEntry>();

  for (const country of [...MASTERS_CATALOG, ...state.customCountries]) {
    if (!countryMap.has(country.iso3)) {
      countryMap.set(country.iso3, {
        ...country,
        universities: country.universities.map((uni) => ({
          ...uni,
          masters: [...uni.masters],
        })),
      });
    }
  }

  // Append custom universities
  for (const item of state.customUniversities) {
    const targetCountry = countryMap.get(item.iso3);
    if (!targetCountry) continue;
    if (!targetCountry.universities.some((u) => u.id === item.university.id)) {
      targetCountry.universities.push({
        ...item.university,
        masters: [...item.university.masters],
      });
    }
  }

  // Apply university edits, custom masters, and master edits
  const result: CountryCatalogEntry[] = [];
  for (const country of countryMap.values()) {
    const countryOverride = state.countryOverrides[country.iso3];
    const universities = country.universities.map((uni) => {
      const uniEdit = state.universityEdits[universityKey(country.iso3, uni.id)];
      const mergedUni: UniversityEntry = uniEdit ? { ...uni, ...uniEdit } : { ...uni };

      const extraMasters = state.customMasters
        .filter((cm) => cm.iso3 === country.iso3 && cm.universityId === uni.id)
        .map((cm) => cm.master);

      const combinedMasters = [...mergedUni.masters];
      for (const extra of extraMasters) {
        if (!combinedMasters.some((m) => m.id === extra.id)) {
          combinedMasters.push(extra);
        }
      }

      mergedUni.masters = combinedMasters.map((m) => mergeMaster(country.iso3, uni.id, m, state));
      return mergedUni;
    });

    result.push({
      ...country,
      sourceCitation: countryOverride?.sourceCitation || country.sourceCitation,
      officialUrl: countryOverride?.officialUrl || country.officialUrl,
      lastVerifiedAt: countryOverride?.lastVerifiedAt || country.lastVerifiedAt,
      verificationStatus: countryOverride?.verificationStatus || country.verificationStatus,
      universities,
    });
  }

  return result;
}

function buildVerificationAttribution(meta: RevisionMetaInput): {
  sourceCitation: string;
  officialUrl?: string;
  lastVerifiedAt: string;
  verificationStatus: SourceVerificationStatus;
} {
  const safeUrl = sanitizeOfficialUrl(meta.officialUrl);
  return {
    sourceCitation: meta.sourceCitation.trim() || 'Contribución de comunidad AROS Wiki',
    officialUrl: safeUrl,
    lastVerifiedAt: todayIsoDate(),
    verificationStatus: safeUrl ? 'official-verified' : 'community-edited',
  };
}

function prependRevision(
  revisions: WikiRevision[],
  input: Omit<WikiRevision, 'id' | 'timestamp'>
): WikiRevision[] {
  const next: WikiRevision = {
    ...input,
    id: `rev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  return [next, ...revisions].slice(0, 150);
}

export function applyCountryProfileEdit(
  state: WikiStorageState,
  iso3: string,
  countryName: string,
  patch: Omit<CountryProfileOverrides, 'sourceCitation' | 'officialUrl' | 'lastVerifiedAt' | 'verificationStatus'>,
  meta: RevisionMetaInput
): WikiStorageState {
  const attribution = buildVerificationAttribution(meta);
  const existing = state.countryOverrides[iso3] || {};
  return {
    ...state,
    countryOverrides: {
      ...state.countryOverrides,
      [iso3]: {
        ...existing,
        ...patch,
        typicalDeadlines: {
          ...(existing.typicalDeadlines || {}),
          ...(patch.typicalDeadlines || {}),
        },
        ...attribution,
      },
    },
    revisions: prependRevision(state.revisions, {
      author: meta.author.trim() || 'Colaborador AROS',
      summary: meta.summary.trim() || `Actualización de ficha país (${countryName})`,
      sourceCitation: attribution.sourceCitation,
      officialUrl: attribution.officialUrl,
      targetType: 'country',
      targetIso3: iso3,
      targetLabel: countryName,
      action: 'edit',
    }),
  };
}

export function applyUniversityEdit(
  state: WikiStorageState,
  iso3: string,
  universityId: string,
  patch: Partial<UniversityEntry>,
  meta: RevisionMetaInput
): WikiStorageState {
  const attribution = buildVerificationAttribution(meta);
  const key = universityKey(iso3, universityId);
  const existing = state.universityEdits[key] || {};
  const label = patch.name || existing.name || universityId;

  return {
    ...state,
    universityEdits: {
      ...state.universityEdits,
      [key]: {
        ...existing,
        ...patch,
        ...attribution,
      },
    },
    revisions: prependRevision(state.revisions, {
      author: meta.author.trim() || 'Colaborador AROS',
      summary: meta.summary.trim() || `Actualización de universidad (${label})`,
      sourceCitation: attribution.sourceCitation,
      officialUrl: attribution.officialUrl,
      targetType: 'university',
      targetIso3: iso3,
      targetUniversityId: universityId,
      targetLabel: label,
      action: 'edit',
    }),
  };
}

export function applyMasterEdit(
  state: WikiStorageState,
  iso3: string,
  universityId: string,
  masterId: string,
  patch: Partial<MasterProgram>,
  meta: RevisionMetaInput
): WikiStorageState {
  const attribution = buildVerificationAttribution(meta);
  const key = masterKey(iso3, universityId, masterId);
  const existing = state.masterEdits[key] || {};
  const label = patch.title || existing.title || masterId;

  return {
    ...state,
    masterEdits: {
      ...state.masterEdits,
      [key]: {
        ...existing,
        ...patch,
        deadlines: { ...(existing.deadlines || {}), ...(patch.deadlines || {}) },
        academicRequirements: {
          ...(existing.academicRequirements || {}),
          ...(patch.academicRequirements || {}),
        },
        financialOverrides: {
          ...(existing.financialOverrides || {}),
          ...(patch.financialOverrides || {}),
        },
        ...attribution,
      },
    },
    revisions: prependRevision(state.revisions, {
      author: meta.author.trim() || 'Colaborador AROS',
      summary: meta.summary.trim() || `Actualización de máster (${label})`,
      sourceCitation: attribution.sourceCitation,
      officialUrl: attribution.officialUrl,
      targetType: 'master',
      targetIso3: iso3,
      targetUniversityId: universityId,
      targetMasterId: masterId,
      targetLabel: label,
      action: 'edit',
    }),
  };
}

export function applyAddUniversity(
  state: WikiStorageState,
  countryInfo: {
    iso3: string;
    countryName: string;
    region: CountryCatalogEntry['region'];
    isNewCountry: boolean;
  },
  universityInput: Omit<UniversityEntry, 'id' | 'masters'>,
  firstMasterInput: Omit<MasterProgram, 'id'> | null,
  meta: RevisionMetaInput
): { nextState: WikiStorageState; universityId: string; masterId?: string } {
  const attribution = buildVerificationAttribution(meta);
  const universityId = makeWikiSlug(universityInput.name);
  const masterId = firstMasterInput ? makeWikiSlug(firstMasterInput.title) : undefined;

  const masters: MasterProgram[] = firstMasterInput && masterId
    ? [{ ...firstMasterInput, id: masterId, ...attribution }]
    : [];

  const newUniversity: UniversityEntry = {
    ...universityInput,
    id: universityId,
    masters,
    ...attribution,
  };

  let customCountries = state.customCountries;
  if (
    countryInfo.isNewCountry &&
    !MASTERS_CATALOG.some((c) => c.iso3 === countryInfo.iso3) &&
    !state.customCountries.some((c) => c.iso3 === countryInfo.iso3)
  ) {
    customCountries = [
      ...state.customCountries,
      {
        iso3: countryInfo.iso3.toUpperCase(),
        countryName: countryInfo.countryName.trim(),
        region: countryInfo.region,
        universities: [],
        ...attribution,
      },
    ];
  }

  let revisions = prependRevision(state.revisions, {
    author: meta.author.trim() || 'Colaborador AROS',
    summary: meta.summary.trim() || `Nueva universidad agregada en ${countryInfo.countryName}`,
    sourceCitation: attribution.sourceCitation,
    officialUrl: attribution.officialUrl,
    targetType: 'university',
    targetIso3: countryInfo.iso3.toUpperCase(),
    targetUniversityId: universityId,
    targetLabel: universityInput.name,
    action: 'create',
  });

  if (firstMasterInput && masterId) {
    revisions = prependRevision(revisions, {
      author: meta.author.trim() || 'Colaborador AROS',
      summary: meta.summary.trim() || `Nuevo máster agregado en ${universityInput.name}`,
      sourceCitation: attribution.sourceCitation,
      officialUrl: attribution.officialUrl,
      targetType: 'master',
      targetIso3: countryInfo.iso3.toUpperCase(),
      targetUniversityId: universityId,
      targetMasterId: masterId,
      targetLabel: firstMasterInput.title,
      action: 'create',
    });
  }

  return {
    universityId,
    masterId,
    nextState: {
      ...state,
      customCountries,
      customUniversities: [
        ...state.customUniversities,
        { iso3: countryInfo.iso3.toUpperCase(), university: newUniversity },
      ],
      revisions,
    },
  };
}

export function applyAddMaster(
  state: WikiStorageState,
  iso3: string,
  universityId: string,
  universityName: string,
  masterInput: Omit<MasterProgram, 'id'>,
  meta: RevisionMetaInput
): { nextState: WikiStorageState; masterId: string } {
  const attribution = buildVerificationAttribution(meta);
  const masterId = makeWikiSlug(masterInput.title);
  const newMaster: MasterProgram = {
    ...masterInput,
    id: masterId,
    ...attribution,
  };

  return {
    masterId,
    nextState: {
      ...state,
      customMasters: [
        ...state.customMasters,
        { iso3, universityId, master: newMaster },
      ],
      revisions: prependRevision(state.revisions, {
        author: meta.author.trim() || 'Colaborador AROS',
        summary: meta.summary.trim() || `Nuevo máster agregado en ${universityName}`,
        sourceCitation: attribution.sourceCitation,
        officialUrl: attribution.officialUrl,
        targetType: 'master',
        targetIso3: iso3,
        targetUniversityId: universityId,
        targetMasterId: masterId,
        targetLabel: masterInput.title,
        action: 'create',
      }),
    },
  };
}

export function parseImportedWikiJson(rawJson: string): WikiStorageState | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<WikiStorageState>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      customCountries: Array.isArray(parsed.customCountries) ? parsed.customCountries : [],
      countryOverrides:
        parsed.countryOverrides && typeof parsed.countryOverrides === 'object'
          ? parsed.countryOverrides
          : {},
      customUniversities: Array.isArray(parsed.customUniversities) ? parsed.customUniversities : [],
      universityEdits:
        parsed.universityEdits && typeof parsed.universityEdits === 'object'
          ? parsed.universityEdits
          : {},
      customMasters: Array.isArray(parsed.customMasters) ? parsed.customMasters : [],
      masterEdits:
        parsed.masterEdits && typeof parsed.masterEdits === 'object' ? parsed.masterEdits : {},
      revisions: Array.isArray(parsed.revisions) ? parsed.revisions : [],
    };
  } catch {
    return null;
  }
}
