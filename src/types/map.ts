import type { Feature, FeatureCollection, Geometry } from 'geojson';

/** Raw properties present in Natural Earth 50m/110m Admin 0 GeoJSON features. */
export interface NaturalEarthProperties {
  ADM0_A3?: string;
  NAME?: string;
  NAME_EN?: string;
  ADMIN?: string;
  FORMAL_EN?: string | null;
  ISO_A2?: string;
  ISO_A2_EH?: string;
  ISO_A3?: string;
  ISO_A3_EH?: string;
  CONTINENT?: string;
  SUBREGION?: string;
  POP_EST?: number;
}

export type GeoCountryFeature = Feature<Geometry, NaturalEarthProperties>;
export type GeoCountryCollection = FeatureCollection<Geometry, NaturalEarthProperties>;

/** Normalized metadata returned when hovering or selecting a country. */
export interface CountryMetadata {
  /** Guaranteed unique territory identifier (ADM0_A3 fallback). */
  id: string;
  /** Common display name. */
  name: string;
  /** Official formal name when available. */
  formalName: string;
  /** ISO 3166-1 alpha-2 code (with Natural Earth _EH fallback). */
  iso2: string;
  /** ISO 3166-1 alpha-3 code (with Natural Earth _EH fallback). */
  iso3: string;
  continent: string;
  subregion: string;
  population: number | null;
}

export interface MangaWorldMapProps {
  /** Path to local GeoJSON file (served from public/ for 100% offline usage). */
  geoJsonUrl?: string;
  /** Controlled selected country ID (ADM0_A3 or ISO3). */
  selectedCountryId?: string | null;
  /** Callback fired when a country is clicked (or null when deselected). */
  onSelectCountry?: (country: CountryMetadata | null) => void;
  /** Callback fired when the pointer enters or leaves a country. */
  onHoverCountry?: (country: CountryMetadata | null) => void;
  /** Whether to display the floating manga status panel on selection. */
  showStatusPanel?: boolean;
  /** Optional summary counts per ISO3/ADM0_A3 to annotate the hover tooltip. */
  catalogCountsByIso3?: Record<string, { universities: number; masters: number }>;
  className?: string;
}
