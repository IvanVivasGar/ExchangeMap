import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, BookPlus, GraduationCap, History, Map as MapIcon, Search, X } from 'lucide-react';
import type { CountryCatalogEntry, DetailRoute } from '../types/catalog';

export type AppView = 'map' | 'directory';

interface NavbarProps {
  currentView: AppView;
  isDetailActive: boolean;
  onViewChange: (view: AppView) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  catalog: CountryCatalogEntry[];
  onSelectSearchMatch: (route: DetailRoute) => void;
  onOpenContribute: () => void;
  onOpenHistory: () => void;
  revisionCount: number;
}

interface QuickMatch {
  route: DetailRoute;
  label: string;
  sublabel: string;
  kind: 'País' | 'Universidad' | 'Máster';
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  isDetailActive,
  onViewChange,
  searchQuery,
  onSearchChange,
  catalog,
  onSelectSearchMatch,
  onOpenContribute,
  onOpenHistory,
  revisionCount,
}) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const stats = useMemo(() => {
    let universities = 0;
    let masters = 0;
    for (const country of catalog) {
      universities += country.universities.length;
      for (const uni of country.universities) {
        masters += uni.masters.length;
      }
    }
    return { countries: catalog.length, universities, masters };
  }, [catalog]);

  // Quick autocomplete suggestions from fixed catalog
  const quickMatches = useMemo<QuickMatch[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const results: QuickMatch[] = [];
    for (const country of catalog) {
      if (
        country.countryName.toLowerCase().includes(q) ||
        country.iso3.toLowerCase().includes(q)
      ) {
        results.push({
          route: { kind: 'country', iso3: country.iso3 },
          label: country.countryName,
          sublabel: `${country.universities.length} universidades`,
          kind: 'País',
        });
      }

      for (const uni of country.universities) {
        if (
          uni.name.toLowerCase().includes(q) ||
          uni.city.toLowerCase().includes(q)
        ) {
          results.push({
            route: { kind: 'university', iso3: country.iso3, universityId: uni.id },
            label: uni.name,
            sublabel: `${uni.city}, ${country.countryName}`,
            kind: 'Universidad',
          });
        }

        for (const master of uni.masters) {
          if (
            master.title.toLowerCase().includes(q) ||
            master.area.toLowerCase().includes(q)
          ) {
            results.push({
              route: {
                kind: 'master',
                iso3: country.iso3,
                universityId: uni.id,
                masterId: master.id,
              },
              label: master.title,
              sublabel: `${uni.name} · ${country.countryName}`,
              kind: 'Máster',
            });
          }
        }
      }
    }

    return results.slice(0, 7);
  }, [catalog, searchQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="manga-navbar">
      {/* Brand */}
      <div className="manga-nav-brand">
        <span className="manga-nav-logo" aria-hidden="true">
          <GraduationCap size={18} strokeWidth={2.4} />
        </span>
        <div className="manga-nav-title-group">
          <span className="manga-nav-title">AROS Exchange</span>
        </div>
      </div>

      {/* Center: View Tabs + Search */}
      <div className="manga-nav-center">
        <nav className="manga-nav-tabs" aria-label="Vistas principales">
          <button
            type="button"
            className={`manga-nav-tab ${!isDetailActive && currentView === 'map' ? 'is-active' : ''}`}
            onClick={() => onViewChange('map')}
          >
            <MapIcon size={15} strokeWidth={2.4} />
            <span>Mapa</span>
          </button>
          <button
            type="button"
            className={`manga-nav-tab ${!isDetailActive && currentView === 'directory' ? 'is-active' : ''}`}
            onClick={() => onViewChange('directory')}
          >
            <BookOpen size={15} strokeWidth={2.4} />
            <span>Directorio</span>
          </button>
        </nav>

        <div ref={searchBoxRef} className="manga-search-wrap">
          <div className="manga-search-box">
            <Search size={15} strokeWidth={2.4} className="manga-search-icon" />
            <input
              type="text"
              className="manga-search-input"
              placeholder="Buscar país, universidad o máster..."
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setIsSearchFocused(true);
              }}
              aria-label="Buscar país, universidad o máster"
            />
            {searchQuery && (
              <button
                type="button"
                className="manga-search-clear"
                onClick={() => onSearchChange('')}
                aria-label="Limpiar búsqueda"
              >
                <X size={14} strokeWidth={2.5} />
              </button>
            )}
          </div>

          {(currentView === 'map' || isDetailActive) && isSearchFocused && quickMatches.length > 0 && (
            <ul className="manga-search-dropdown" role="listbox">
              {quickMatches.map((match, idx) => (
                <li key={`${match.kind}-${idx}`}>
                  <button
                    type="button"
                    className="manga-search-item"
                    onClick={() => {
                      onSelectSearchMatch(match.route);
                      setIsSearchFocused(false);
                    }}
                  >
                    <div className="manga-search-item-main">
                      <span className="manga-search-item-label">{match.label}</span>
                      <span className="manga-search-item-sub">{match.sublabel}</span>
                    </div>
                    <span className="manga-search-item-kind">{match.kind}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Right: Wiki Actions + Catalog Summary */}
      <div className="manga-nav-right">
        <div className="manga-nav-wiki" role="group" aria-label="Colaboración Wiki">
          <button
            type="button"
            className="manga-nav-wiki-btn is-accent"
            onClick={onOpenContribute}
            title="Agregar universidad o máster al catálogo Wiki"
          >
            <BookPlus size={14} strokeWidth={2.5} />
            <span>Aportar</span>
          </button>
          <button
            type="button"
            className="manga-nav-wiki-btn"
            onClick={onOpenHistory}
            title="Ver historial de cambios y exportar JSON"
          >
            <History size={14} strokeWidth={2.4} />
            <span>Wiki{revisionCount > 0 ? ` (${revisionCount})` : ''}</span>
          </button>
        </div>

        <div className="manga-nav-stats" aria-label="Resumen del catálogo">
          <span>
            {stats.countries} países · {stats.universities} unis · {stats.masters} másteres
          </span>
        </div>
      </div>
    </header>
  );
};
