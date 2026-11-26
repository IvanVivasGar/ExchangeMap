import React, { useEffect, useMemo, useState } from 'react';
import { CountryMastersPanel } from './components/CountryMastersPanel';
import { CountryDetailView } from './components/details/CountryDetailView';
import { MasterDetailView } from './components/details/MasterDetailView';
import { UniversityDetailView } from './components/details/UniversityDetailView';
import { DirectoryView } from './components/DirectoryView';
import { MangaWorldMap } from './components/MangaWorldMap';
import { Navbar, type AppView } from './components/Navbar';
import {
  WikiContributionModal,
  type WikiModalIntent,
} from './components/wiki/WikiContributionModal';
import { WikiHistoryModal } from './components/wiki/WikiHistoryModal';
import type { CountryCatalogEntry, DetailRoute, WikiStorageState } from './types/catalog';
import type { CountryMetadata } from './types/map';
import {
  applyAddMaster,
  applyAddUniversity,
  applyCountryProfileEdit,
  applyMasterEdit,
  applyUniversityEdit,
  buildMergedCatalog,
  clearWikiStorage,
  loadWikiState,
  parseImportedWikiJson,
  saveWikiState,
} from './utils/wikiCatalogStore';

function mapContinentToRegion(continent: string): CountryCatalogEntry['region'] {
  const lower = continent.toLowerCase();
  if (lower.includes('north america')) return 'Norteamérica';
  if (lower.includes('south america') || lower.includes('latin')) return 'Latinoamérica';
  if (lower.includes('asia')) return 'Asia';
  if (lower.includes('oceania')) return 'Oceanía';
  return 'Europa';
}

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('map');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<CountryMetadata | null>(null);
  const [detailRoute, setDetailRoute] = useState<DetailRoute | null>(null);

  const [wikiState, setWikiState] = useState<WikiStorageState>(() => loadWikiState());
  const [wikiModalIntent, setWikiModalIntent] = useState<WikiModalIntent | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  useEffect(() => {
    saveWikiState(wikiState);
  }, [wikiState]);

  const mergedCatalog = useMemo(() => buildMergedCatalog(wikiState), [wikiState]);

  const mergedCatalogByIso3 = useMemo(() => {
    const map = new Map<string, CountryCatalogEntry>();
    for (const entry of mergedCatalog) {
      map.set(entry.iso3, entry);
    }
    return map;
  }, [mergedCatalog]);

  const catalogCountsByIso3 = useMemo(() => {
    const map: Record<string, { universities: number; masters: number }> = {};
    for (const entry of mergedCatalog) {
      map[entry.iso3] = {
        universities: entry.universities.length,
        masters: entry.universities.reduce((sum, u) => sum + u.masters.length, 0),
      };
    }
    return map;
  }, [mergedCatalog]);

  const selectCountryOnMap = (iso3: string) => {
    const catalogEntry = mergedCatalogByIso3.get(iso3);
    setSelectedCountry({
      id: iso3,
      name: catalogEntry?.countryName ?? iso3,
      formalName: '',
      iso2: 'N/A',
      iso3,
      continent: catalogEntry?.region ?? '',
      subregion: '',
      population: null,
    });
    setDetailRoute(null);
    setCurrentView('map');
  };

  const openCountryDetail = (iso3: string) => {
    setDetailRoute({ kind: 'country', iso3 });
  };

  const openUniversityDetail = (iso3: string, universityId: string) => {
    setDetailRoute({ kind: 'university', iso3, universityId });
  };

  const openMasterDetail = (iso3: string, universityId: string, masterId: string) => {
    setDetailRoute({ kind: 'master', iso3, universityId, masterId });
  };

  const handleViewChange = (view: AppView) => {
    setDetailRoute(null);
    setCurrentView(view);
  };

  const handleSearchMatch = (route: DetailRoute) => {
    if (route.kind === 'country') {
      selectCountryOnMap(route.iso3);
      return;
    }
    setDetailRoute(route);
  };

  const selectedCatalogEntry = selectedCountry
    ? mergedCatalogByIso3.get(selectedCountry.id) ??
      mergedCatalogByIso3.get(selectedCountry.iso3)
    : undefined;

  const historyScope = useMemo(() => {
    if (!detailRoute) return {};
    const country = mergedCatalogByIso3.get(detailRoute.iso3);
    if (!country) return {};
    if (detailRoute.kind === 'country') {
      return { scopeLabel: country.countryName, scopeIso3: country.iso3 };
    }
    const uni = country.universities.find((u) => u.id === detailRoute.universityId);
    if (detailRoute.kind === 'university') {
      return {
        scopeLabel: uni?.name || country.countryName,
        scopeIso3: country.iso3,
        scopeUniversityId: detailRoute.universityId,
      };
    }
    const master = uni?.masters.find((m) => m.id === detailRoute.masterId);
    return {
      scopeLabel: master?.title || uni?.name || country.countryName,
      scopeIso3: country.iso3,
      scopeUniversityId: detailRoute.universityId,
      scopeMasterId: detailRoute.masterId,
    };
  }, [detailRoute, mergedCatalogByIso3]);

  const countRevisionsForTarget = (iso3: string, universityId?: string, masterId?: string) =>
    wikiState.revisions.filter((r) => {
      if (masterId) {
        return (
          r.targetIso3 === iso3 &&
          r.targetUniversityId === universityId &&
          r.targetMasterId === masterId
        );
      }
      if (universityId) {
        return r.targetIso3 === iso3 && r.targetUniversityId === universityId;
      }
      return r.targetIso3 === iso3;
    }).length;

  const renderDetailScreen = () => {
    if (!detailRoute) return null;
    const country = mergedCatalogByIso3.get(detailRoute.iso3);
    if (!country) return null;
    const countryOverride = wikiState.countryOverrides[country.iso3];

    if (detailRoute.kind === 'country') {
      return (
        <CountryDetailView
          country={country}
          countryOverride={countryOverride}
          onBack={() => setDetailRoute(null)}
          onShowOnMap={selectCountryOnMap}
          onOpenUniversity={openUniversityDetail}
          onOpenMaster={openMasterDetail}
          onEditCountry={() => setWikiModalIntent({ kind: 'edit-country', iso3: country.iso3 })}
          onAddUniversity={() => setWikiModalIntent({ kind: 'add-university', iso3: country.iso3 })}
          onOpenHistory={() => setIsHistoryOpen(true)}
          revisionCount={countRevisionsForTarget(country.iso3)}
        />
      );
    }

    const university = country.universities.find((u) => u.id === detailRoute.universityId);
    if (!university) return null;

    if (detailRoute.kind === 'university') {
      return (
        <UniversityDetailView
          country={country}
          university={university}
          countryOverride={countryOverride}
          onBack={() => setDetailRoute(null)}
          onOpenCountry={openCountryDetail}
          onOpenMaster={openMasterDetail}
          onEditUniversity={() =>
            setWikiModalIntent({
              kind: 'edit-university',
              iso3: country.iso3,
              universityId: university.id,
            })
          }
          onAddMaster={() =>
            setWikiModalIntent({
              kind: 'add-master',
              iso3: country.iso3,
              universityId: university.id,
            })
          }
          onOpenHistory={() => setIsHistoryOpen(true)}
          revisionCount={countRevisionsForTarget(country.iso3, university.id)}
        />
      );
    }

    const master = university.masters.find((m) => m.id === detailRoute.masterId);
    if (!master) return null;

    return (
      <MasterDetailView
        country={country}
        university={university}
        master={master}
        countryOverride={countryOverride}
        onBack={() => setDetailRoute(null)}
        onOpenCountry={openCountryDetail}
        onOpenUniversity={openUniversityDetail}
        onOpenMaster={openMasterDetail}
        onEditMaster={() =>
          setWikiModalIntent({
            kind: 'edit-master',
            iso3: country.iso3,
            universityId: university.id,
            masterId: master.id,
          })
        }
        onOpenHistory={() => setIsHistoryOpen(true)}
        revisionCount={countRevisionsForTarget(country.iso3, university.id, master.id)}
      />
    );
  };

  return (
    <div className="app-root">
      <Navbar
        currentView={currentView}
        isDetailActive={detailRoute !== null}
        onViewChange={handleViewChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        catalog={mergedCatalog}
        onSelectSearchMatch={handleSearchMatch}
        onOpenContribute={() => setWikiModalIntent({ kind: 'add-master' })}
        onOpenHistory={() => setIsHistoryOpen(true)}
        revisionCount={wikiState.revisions.length}
      />

      <main className="main-stage">
        {detailRoute ? (
          renderDetailScreen()
        ) : currentView === 'map' ? (
          <>
            <MangaWorldMap
              geoJsonUrl="/data/world-countries.geojson"
              selectedCountryId={selectedCountry?.id ?? null}
              onSelectCountry={setSelectedCountry}
              showStatusPanel={false}
              catalogCountsByIso3={catalogCountsByIso3}
            />

            {selectedCountry && (
              <CountryMastersPanel
                key={selectedCountry.id}
                country={selectedCountry}
                catalogEntry={selectedCatalogEntry}
                countryOverride={
                  selectedCatalogEntry
                    ? wikiState.countryOverrides[selectedCatalogEntry.iso3]
                    : undefined
                }
                onClose={() => setSelectedCountry(null)}
                onOpenCountryDetail={openCountryDetail}
                onOpenUniversityDetail={openUniversityDetail}
                onOpenMasterDetail={openMasterDetail}
                onContributeCountry={(iso3, countryName, continent) =>
                  setWikiModalIntent({
                    kind: 'add-university',
                    iso3,
                    countryName,
                    region: mapContinentToRegion(continent),
                  })
                }
              />
            )}
          </>
        ) : (
          <DirectoryView
            catalog={mergedCatalog}
            countryOverrides={wikiState.countryOverrides}
            searchQuery={searchQuery}
            onSelectOnMap={selectCountryOnMap}
            onOpenCountryDetail={openCountryDetail}
            onOpenUniversityDetail={openUniversityDetail}
            onOpenMasterDetail={openMasterDetail}
            onOpenContribute={() => setWikiModalIntent({ kind: 'add-master' })}
          />
        )}
      </main>

      <WikiContributionModal
        intent={wikiModalIntent}
        catalog={mergedCatalog}
        countryOverrides={wikiState.countryOverrides}
        onClose={() => setWikiModalIntent(null)}
        onSaveCountryEdit={(iso3, countryName, patch, meta) => {
          setWikiState((prev) => applyCountryProfileEdit(prev, iso3, countryName, patch, meta));
        }}
        onSaveUniversityEdit={(iso3, universityId, patch, meta) => {
          setWikiState((prev) => applyUniversityEdit(prev, iso3, universityId, patch, meta));
        }}
        onSaveMasterEdit={(iso3, universityId, masterId, patch, meta) => {
          setWikiState((prev) => applyMasterEdit(prev, iso3, universityId, masterId, patch, meta));
        }}
        onCreateUniversity={(countryInfo, universityInput, firstMasterInput, meta) => {
          const result = applyAddUniversity(
            wikiState,
            countryInfo,
            universityInput,
            firstMasterInput,
            meta
          );
          setWikiState(result.nextState);
          if (result.masterId) {
            openMasterDetail(countryInfo.iso3, result.universityId, result.masterId);
          } else {
            openUniversityDetail(countryInfo.iso3, result.universityId);
          }
        }}
        onCreateMaster={(iso3, universityId, universityName, masterInput, meta) => {
          const result = applyAddMaster(
            wikiState,
            iso3,
            universityId,
            universityName,
            masterInput,
            meta
          );
          setWikiState(result.nextState);
          openMasterDetail(iso3, universityId, result.masterId);
        }}
      />

      <WikiHistoryModal
        isOpen={isHistoryOpen}
        revisions={wikiState.revisions}
        scopeLabel={historyScope.scopeLabel}
        scopeIso3={historyScope.scopeIso3}
        scopeUniversityId={historyScope.scopeUniversityId}
        scopeMasterId={historyScope.scopeMasterId}
        onClose={() => setIsHistoryOpen(false)}
        onNavigate={(route) => setDetailRoute(route)}
        onExportJson={() => JSON.stringify(wikiState, null, 2)}
        onImportJson={(raw) => {
          const parsed = parseImportedWikiJson(raw);
          if (!parsed) return false;
          setWikiState(parsed);
          return true;
        }}
        onResetBase={() => setWikiState(clearWikiStorage())}
      />
    </div>
  );
};

export default App;
