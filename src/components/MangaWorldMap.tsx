import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { X } from 'lucide-react';
import type {
  CountryMetadata,
  GeoCountryCollection,
  GeoCountryFeature,
  MangaWorldMapProps,
} from '../types/map';

const VIEWBOX_WIDTH = 1200;
const VIEWBOX_HEIGHT = 540;

interface PreparedCountry {
  id: string;
  pathD: string;
  metadata: CountryMetadata;
}

function cleanIsoCode(primary?: string, fallback?: string): string {
  if (primary && primary !== '-99') return primary;
  if (fallback && fallback !== '-99') return fallback;
  return 'N/A';
}

function isAntarctica(feature: GeoCountryFeature): boolean {
  const props = feature.properties ?? {};
  return (
    props.ADM0_A3 === 'ATA' ||
    props.ISO_A3 === 'ATA' ||
    props.ISO_A3_EH === 'ATA' ||
    props.NAME === 'Antarctica'
  );
}

function extractCountryMetadata(feature: GeoCountryFeature, index: number): CountryMetadata {
  const props = feature.properties ?? {};
  const iso2 = cleanIsoCode(props.ISO_A2, props.ISO_A2_EH);
  const iso3 = cleanIsoCode(props.ISO_A3, props.ISO_A3_EH);
  const id = props.ADM0_A3 && props.ADM0_A3 !== '-99' ? props.ADM0_A3 : `${iso3}-${index}`;
  const name = props.NAME || props.NAME_EN || props.ADMIN || 'Territorio sin nombre';
  const formalName = props.FORMAL_EN && props.FORMAL_EN !== name ? props.FORMAL_EN : '';

  return {
    id,
    name,
    formalName,
    iso2,
    iso3,
    continent: props.CONTINENT || 'Desconocido',
    subregion: props.SUBREGION || '—',
    population: typeof props.POP_EST === 'number' && props.POP_EST > 0 ? props.POP_EST : null,
  };
}

function formatPopulation(pop: number | null): string {
  if (pop === null) return '—';
  return new Intl.NumberFormat('es-ES').format(pop);
}

interface BaseCountriesLayerProps {
  countries: PreparedCountry[];
  catalogCountsByIso3?: Record<string, { universities: number; masters: number }>;
  onEnter: (item: PreparedCountry, event: React.MouseEvent<SVGPathElement>) => void;
  onMove: (event: React.MouseEvent<SVGPathElement>) => void;
  onLeave: (id: string) => void;
  onSelect: (item: PreparedCountry, event: React.MouseEvent<SVGPathElement>) => void;
  onKeyDown: (item: PreparedCountry, event: React.KeyboardEvent<SVGPathElement>) => void;
}

const BaseCountriesLayer = React.memo<BaseCountriesLayerProps>(
  ({ countries, catalogCountsByIso3, onEnter, onMove, onLeave, onSelect, onKeyDown }) => {
    return (
      <g className="manga-countries-base">
        {countries.map((item) => {
          const hasCatalog = Boolean(
            catalogCountsByIso3?.[item.id] ?? catalogCountsByIso3?.[item.metadata.iso3]
          );
          return (
            <path
              key={item.id}
              d={item.pathD}
              className={hasCatalog ? 'manga-country-path has-catalog' : 'manga-country-path'}
              tabIndex={0}
              role="button"
              aria-label={`${item.metadata.name} (${item.metadata.iso3})`}
              onMouseEnter={(e) => onEnter(item, e)}
              onMouseMove={onMove}
              onMouseLeave={() => onLeave(item.id)}
              onClick={(e) => onSelect(item, e)}
              onKeyDown={(e) => onKeyDown(item, e)}
            />
          );
        })}
      </g>
    );
  }
);

BaseCountriesLayer.displayName = 'BaseCountriesLayer';

export const MangaWorldMap: React.FC<MangaWorldMapProps> = ({
  geoJsonUrl = '/data/world-countries.geojson',
  selectedCountryId: controlledSelectedId,
  onSelectCountry,
  onHoverCountry,
  showStatusPanel = true,
  catalogCountsByIso3,
  className = '',
}) => {
  const uniqueId = useId().replace(/:/g, '');
  const halftoneId = `manga-halftone-${uniqueId}`;

  const containerRef = useRef<HTMLDivElement | null>(null);

  const [geoData, setGeoData] = useState<GeoCountryCollection | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [hoveredCountry, setHoveredCountry] = useState<PreparedCountry | null>(null);
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);

  const activeSelectedId =
    controlledSelectedId !== undefined ? controlledSelectedId : internalSelectedId;

  // Load local GeoJSON file (100% offline, served from public/data/)
  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setLoadError(null);

    fetch(geoJsonUrl, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} al cargar ${geoJsonUrl}`);
        }
        return res.json() as Promise<GeoCountryCollection>;
      })
      .then((data) => {
        if (!data || !Array.isArray(data.features)) {
          throw new Error('El archivo GeoJSON no contiene una FeatureCollection válida.');
        }
        setGeoData(data);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setLoadError(err instanceof Error ? err.message : 'Error cargando datos geográficos.');
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [geoJsonUrl]);

  // Project GeoJSON (excluding Antarctica) once into static SVG paths
  const preparedMap = useMemo(() => {
    if (!geoData) return null;

    const filteredFeatures = geoData.features.filter((f) => !isAntarctica(f));
    const filteredCollection: GeoCountryCollection = {
      type: 'FeatureCollection',
      features: filteredFeatures,
    };

    const projection = geoNaturalEarth1().fitExtent(
      [
        [18, 16],
        [VIEWBOX_WIDTH - 18, VIEWBOX_HEIGHT - 16],
      ],
      filteredCollection
    );
    const pathGenerator = geoPath(projection);

    const countries: PreparedCountry[] = [];
    const byId = new Map<string, PreparedCountry>();

    filteredFeatures.forEach((feature, index) => {
      const pathD = pathGenerator(feature);
      if (!pathD) return;
      const metadata = extractCountryMetadata(feature, index);
      const item: PreparedCountry = {
        id: metadata.id,
        pathD,
        metadata,
      };
      countries.push(item);
      byId.set(item.id, item);
      if (metadata.iso3 !== 'N/A' && !byId.has(metadata.iso3)) {
        byId.set(metadata.iso3, item);
      }
    });

    return {
      countries,
      byId,
    };
  }, [geoData]);

  const selectedCountry = useMemo(() => {
    if (!activeSelectedId || !preparedMap) return null;
    return preparedMap.byId.get(activeSelectedId) ?? null;
  }, [activeSelectedId, preparedMap]);

  // Escape key clears selection
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeSelectedId) {
        if (controlledSelectedId === undefined) {
          setInternalSelectedId(null);
        }
        onSelectCountry?.(null);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [activeSelectedId, controlledSelectedId, onSelectCountry]);

  const updateTooltipCoordinates = useCallback((clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    setCursorPos({
      x: clientX - rect.left,
      y: clientY - rect.top,
    });
  }, []);

  const handleCountryEnter = useCallback(
    (item: PreparedCountry, event: React.MouseEvent<SVGPathElement>) => {
      setHoveredCountry(item);
      updateTooltipCoordinates(event.clientX, event.clientY);
      onHoverCountry?.(item.metadata);
    },
    [onHoverCountry, updateTooltipCoordinates]
  );

  const handleCountryMove = useCallback(
    (event: React.MouseEvent<SVGPathElement>) => {
      updateTooltipCoordinates(event.clientX, event.clientY);
    },
    [updateTooltipCoordinates]
  );

  const handleCountryLeave = useCallback(
    (id: string) => {
      setHoveredCountry((prev) => (prev?.id === id ? null : prev));
      setCursorPos(null);
      onHoverCountry?.(null);
    },
    [onHoverCountry]
  );

  const selectCountryItem = useCallback(
    (item: PreparedCountry | null) => {
      const nextId = item ? item.id : null;
      if (controlledSelectedId === undefined) {
        setInternalSelectedId(nextId);
      }
      onSelectCountry?.(item ? item.metadata : null);
    },
    [controlledSelectedId, onSelectCountry]
  );

  const handleCountrySelect = useCallback(
    (item: PreparedCountry, event: React.MouseEvent<SVGPathElement>) => {
      event.stopPropagation();
      const isSame = activeSelectedId === item.id;
      selectCountryItem(isSame ? null : item);
    },
    [activeSelectedId, selectCountryItem]
  );

  const handleCountryKeyDown = useCallback(
    (item: PreparedCountry, event: React.KeyboardEvent<SVGPathElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        const isSame = activeSelectedId === item.id;
        selectCountryItem(isSame ? null : item);
      }
    },
    [activeSelectedId, selectCountryItem]
  );

  const tooltipStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (!cursorPos || !containerRef.current) return undefined;
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const flipX = cursorPos.x > width - 220;
    const flipY = cursorPos.y > height - 90;

    return {
      left: flipX ? cursorPos.x - 16 : cursorPos.x + 16,
      top: flipY ? cursorPos.y - 14 : cursorPos.y + 16,
      transform: `translate(${flipX ? '-100%' : '0'}, ${flipY ? '-100%' : '0'})`,
    };
  }, [cursorPos]);

  return (
    <section
      ref={containerRef}
      className={`manga-map-shell ${className}`.trim()}
      aria-label="Mapa mundial estático incrustado estilo Manga Ink"
    >
      {/* Loading & Error Overlays */}
      {isLoading && (
        <div className="manga-overlay-message" role="status">
          <span className="manga-spinner" aria-hidden="true" />
          <span>Entintando fronteras mundiales...</span>
        </div>
      )}

      {loadError && (
        <div className="manga-overlay-message manga-overlay-error" role="alert">
          <strong>No se pudo cargar el GeoJSON local</strong>
          <p>{loadError}</p>
          <code>Verifica que exista public/data/world-countries.geojson</code>
        </div>
      )}

      {/* Static Full-Background Vector SVG Map */}
      <svg
        className="manga-map-svg"
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            selectCountryItem(null);
          }
        }}
      >
        <defs>
          {/* Manga Ben-Day Halftone Screentone Pattern */}
          <pattern id={halftoneId} patternUnits="userSpaceOnUse" width={7} height={7}>
            <rect width="7" height="7" fill="#FF2A85" />
            <circle cx="1.75" cy="1.75" r="1.2" fill="#18000B" opacity="0.58" />
            <circle cx="5.25" cy="5.25" r="1.2" fill="#18000B" opacity="0.58" />
          </pattern>
        </defs>

        {preparedMap && (
          <g>
            {/* Base Countries Layer */}
            <BaseCountriesLayer
              countries={preparedMap.countries}
              catalogCountsByIso3={catalogCountsByIso3}
              onEnter={handleCountryEnter}
              onMove={handleCountryMove}
              onLeave={handleCountryLeave}
              onSelect={handleCountrySelect}
              onKeyDown={handleCountryKeyDown}
            />

            {/* Active Overlay Layer: keeps thick #000000 borders unclipped over neighbors */}
            <g className="manga-active-layer" pointerEvents="none">
              {selectedCountry && (
                <path
                  d={selectedCountry.pathD}
                  className="manga-country-selected"
                  fill={`url(#${halftoneId})`}
                />
              )}

              {hoveredCountry && (
                <path d={hoveredCountry.pathD} className="manga-country-hovered" />
              )}
            </g>
          </g>
        )}
      </svg>

      {/* Minimal Manga Legend */}
      {catalogCountsByIso3 && (
        <div className="manga-legend-bar" aria-label="Leyenda del mapa">
          <span className="manga-legend-item">
            <span className="manga-legend-swatch is-catalog" aria-hidden="true" />
            Con universidades y másteres
          </span>
          <span className="manga-legend-item">
            <span className="manga-legend-swatch is-default" aria-hidden="true" />
            Otros países
          </span>
          <span className="manga-legend-item">
            <span className="manga-legend-swatch is-active" aria-hidden="true" />
            Hover / Selección
          </span>
        </div>
      )}

      {/* Live Cursor Tooltip */}
      {hoveredCountry && tooltipStyle && (() => {
        const counts =
          catalogCountsByIso3?.[hoveredCountry.id] ??
          catalogCountsByIso3?.[hoveredCountry.metadata.iso3];
        return (
          <div className="manga-tooltip" style={tooltipStyle} role="tooltip">
            <span className="manga-tooltip-name">{hoveredCountry.metadata.name}</span>
            <span className="manga-tooltip-iso">
              {hoveredCountry.metadata.iso2 !== 'N/A'
                ? `${hoveredCountry.metadata.iso2} · ${hoveredCountry.metadata.iso3}`
                : hoveredCountry.metadata.iso3}
            </span>
            {counts && (
              <span className="manga-tooltip-count">
                {counts.universities} unis · {counts.masters} másteres
              </span>
            )}
          </div>
        );
      })()}

      {/* Floating Selected Country Status Panel */}
      {showStatusPanel && selectedCountry && (
        <aside className="manga-status-panel" aria-live="polite">
          <div className="manga-card">
            <div className="manga-card-header">
              <div className="manga-card-tag">PAÍS SELECCIONADO</div>
              <button
                type="button"
                className="manga-icon-btn"
                onClick={() => selectCountryItem(null)}
                title="Limpiar selección (Esc)"
                aria-label="Cerrar panel de país seleccionado"
              >
                <X size={15} strokeWidth={2.6} />
              </button>
            </div>

            <h2 className="manga-card-title">{selectedCountry.metadata.name}</h2>
            {selectedCountry.metadata.formalName && (
              <p className="manga-card-subtitle">{selectedCountry.metadata.formalName}</p>
            )}

            <div className="manga-iso-row">
              <div className="manga-iso-chip">
                <span className="manga-iso-label">ISO ALPHA-2</span>
                <span className="manga-iso-value">{selectedCountry.metadata.iso2}</span>
              </div>
              <div className="manga-iso-chip">
                <span className="manga-iso-label">ISO ALPHA-3</span>
                <span className="manga-iso-value">{selectedCountry.metadata.iso3}</span>
              </div>
            </div>

            <dl className="manga-meta-grid">
              <div>
                <dt>Continente</dt>
                <dd>{selectedCountry.metadata.continent}</dd>
              </div>
              <div>
                <dt>Subregión</dt>
                <dd>{selectedCountry.metadata.subregion}</dd>
              </div>
              <div>
                <dt>Población est.</dt>
                <dd>{formatPopulation(selectedCountry.metadata.population)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      )}
    </section>
  );
};
