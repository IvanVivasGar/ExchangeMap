import React from 'react';

export interface CountryTheme {
  primary: string;
  secondary: string;
  stripeColors: string[];
  textOnPrimary: string;
  renderFlagSvg: () => React.ReactNode;
}

const STAR_5_PATH =
  'M0,-1 L0.2245,-0.309 L0.9511,-0.309 L0.3633,0.118 L0.5878,0.809 L0,0.382 L-0.5878,0.809 L-0.3633,0.118 L-0.9511,-0.309 L-0.2245,-0.309 Z';

function hTriband(c1: string, c2: string, c3: string): () => React.ReactNode {
  return () => (
    <>
      <rect x="0" y="0" width="60" height="13.4" fill={c1} />
      <rect x="0" y="13.3" width="60" height="13.4" fill={c2} />
      <rect x="0" y="26.6" width="60" height="13.4" fill={c3} />
    </>
  );
}

function vTriband(c1: string, c2: string, c3: string): () => React.ReactNode {
  return () => (
    <>
      <rect x="0" y="0" width="20.2" height="40" fill={c1} />
      <rect x="20" y="0" width="20.2" height="40" fill={c2} />
      <rect x="40" y="0" width="20" height="40" fill={c3} />
    </>
  );
}

function nordicCross(bg: string, outerCross: string, innerCross?: string): () => React.ReactNode {
  return () => (
    <>
      <rect width="60" height="40" fill={bg} />
      <rect x="17" y="0" width="8" height="40" fill={outerCross} />
      <rect x="0" y="16" width="60" height="8" fill={outerCross} />
      {innerCross && (
        <>
          <rect x="19" y="0" width="4" height="40" fill={innerCross} />
          <rect x="0" y="18" width="60" height="4" fill={innerCross} />
        </>
      )}
    </>
  );
}

function unionJackPrimitives(): React.ReactNode {
  return (
    <>
      <rect width="60" height="40" fill="#012169" />
      <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="7" />
      <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="3.2" />
      <rect x="24" y="0" width="12" height="40" fill="#FFFFFF" />
      <rect x="0" y="14" width="60" height="12" fill="#FFFFFF" />
      <rect x="26.4" y="0" width="7.2" height="40" fill="#C8102E" />
      <rect x="0" y="16.4" width="60" height="7.2" fill="#C8102E" />
    </>
  );
}

export const COUNTRY_THEMES: Record<string, CountryTheme> = {
  ESP: {
    primary: '#AA151B',
    secondary: '#F1BF00',
    stripeColors: ['#AA151B', '#F1BF00', '#AA151B'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect x="0" y="0" width="60" height="10" fill="#AA151B" />
        <rect x="0" y="10" width="60" height="20" fill="#F1BF00" />
        <rect x="0" y="30" width="60" height="10" fill="#AA151B" />
        <rect x="14" y="15" width="7" height="10" rx="1.5" fill="#AA151B" stroke="#854D0E" strokeWidth="0.8" />
        <rect x="15.8" y="12.5" width="3.4" height="2.4" fill="#B45309" />
      </>
    ),
  },
  DEU: {
    primary: '#DD0000',
    secondary: '#FFCE00',
    stripeColors: ['#111111', '#DD0000', '#FFCE00'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: hTriband('#111111', '#DD0000', '#FFCE00'),
  },
  FRA: {
    primary: '#0055A4',
    secondary: '#EF4135',
    stripeColors: ['#0055A4', '#FFFFFF', '#EF4135'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: vTriband('#0055A4', '#FFFFFF', '#EF4135'),
  },
  GBR: {
    primary: '#012169',
    secondary: '#C8102E',
    stripeColors: ['#012169', '#FFFFFF', '#C8102E'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: unionJackPrimitives,
  },
  NLD: {
    primary: '#AE1C28',
    secondary: '#21468B',
    stripeColors: ['#AE1C28', '#FFFFFF', '#21468B'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: hTriband('#AE1C28', '#FFFFFF', '#21468B'),
  },
  CHE: {
    primary: '#D52B1E',
    secondary: '#FFFFFF',
    stripeColors: ['#D52B1E', '#FFFFFF', '#D52B1E'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect width="60" height="40" fill="#D52B1E" />
        <rect x="25.5" y="9" width="9" height="22" fill="#FFFFFF" />
        <rect x="19" y="15.5" width="22" height="9" fill="#FFFFFF" />
      </>
    ),
  },
  ITA: {
    primary: '#009246',
    secondary: '#CE2B37',
    stripeColors: ['#009246', '#FFFFFF', '#CE2B37'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: vTriband('#009246', '#FFFFFF', '#CE2B37'),
  },
  USA: {
    primary: '#B22234',
    secondary: '#3C3B6E',
    stripeColors: ['#B22234', '#FFFFFF', '#3C3B6E'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect width="60" height="40" fill="#FFFFFF" />
        {Array.from({ length: 7 }).map((_, idx) => (
          <rect key={idx} x="0" y={idx * (40 / 13) * 2} width="60" height={40 / 13} fill="#B22234" />
        ))}
        <rect x="0" y="0" width="26" height={(40 / 13) * 7} fill="#3C3B6E" />
        {[4, 10, 16, 22].map((cx) =>
          [4, 9.5, 15].map((cy) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1" fill="#FFFFFF" />
          ))
        )}
      </>
    ),
  },
  CAN: {
    primary: '#D80621',
    secondary: '#FFFFFF',
    stripeColors: ['#D80621', '#FFFFFF', '#D80621'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect x="0" y="0" width="15" height="40" fill="#D80621" />
        <rect x="15" y="0" width="30" height="40" fill="#FFFFFF" />
        <rect x="45" y="0" width="15" height="40" fill="#D80621" />
        <path
          d="M30,8 L32.2,14 L36,12.5 L34.5,18.2 L39,17 L37.5,20.5 L40.5,22.2 L34.8,24.8 L35.5,27.5 L30.8,26.8 L30.8,32.5 L29.2,32.5 L29.2,26.8 L24.5,27.5 L25.2,24.8 L19.5,22.2 L22.5,20.5 L21,17 L25.5,18.2 L24,12.5 L27.8,14 Z"
          fill="#D80621"
        />
      </>
    ),
  },
  MEX: {
    primary: '#006847',
    secondary: '#CE1126',
    stripeColors: ['#006847', '#FFFFFF', '#CE1126'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect x="0" y="0" width="20.2" height="40" fill="#006847" />
        <rect x="20" y="0" width="20.2" height="40" fill="#FFFFFF" />
        <rect x="40" y="0" width="20" height="40" fill="#CE1126" />
        <circle cx="30" cy="20" r="4.2" fill="#8B5A2B" />
        <path d="M26,22.5 Q30,26 34,22.5" stroke="#006847" strokeWidth="1.4" fill="none" />
      </>
    ),
  },
  CHL: {
    primary: '#0039A6',
    secondary: '#D52B1E',
    stripeColors: ['#0039A6', '#FFFFFF', '#D52B1E'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect x="0" y="0" width="60" height="20" fill="#FFFFFF" />
        <rect x="0" y="20" width="60" height="20" fill="#D52B1E" />
        <rect x="0" y="0" width="22" height="20" fill="#0039A6" />
        <path d={STAR_5_PATH} transform="translate(11, 10) scale(4.8)" fill="#FFFFFF" />
      </>
    ),
  },
  JPN: {
    primary: '#BC002D',
    secondary: '#FFFFFF',
    stripeColors: ['#FFFFFF', '#BC002D', '#FFFFFF'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect width="60" height="40" fill="#FFFFFF" />
        <circle cx="30" cy="20" r="11" fill="#BC002D" />
      </>
    ),
  },
  KOR: {
    primary: '#0047A0',
    secondary: '#CD2E3A',
    stripeColors: ['#0047A0', '#FFFFFF', '#CD2E3A'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect width="60" height="40" fill="#FFFFFF" />
        <g transform="translate(30, 20) rotate(-33)">
          <path d="M-9,0 A9,9 0 0,1 9,0 A4.5,4.5 0 0,1 0,0 A4.5,4.5 0 0,0 -9,0 Z" fill="#CD2E3A" />
          <path d="M9,0 A9,9 0 0,1 -9,0 A4.5,4.5 0 0,1 0,0 A4.5,4.5 0 0,0 9,0 Z" fill="#0047A0" />
        </g>
        <g stroke="#111111" strokeWidth="1.6">
          <line x1="12" y1="9" x2="17" y2="6" />
          <line x1="13.5" y1="11.2" x2="18.5" y2="8.2" />
          <line x1="43" y1="6" x2="48" y2="9" />
          <line x1="41.5" y1="8.2" x2="46.5" y2="11.2" />
          <line x1="12" y1="31" x2="17" y2="34" />
          <line x1="13.5" y1="28.8" x2="18.5" y2="31.8" />
          <line x1="43" y1="34" x2="48" y2="31" />
          <line x1="41.5" y1="31.8" x2="46.5" y2="28.8" />
        </g>
      </>
    ),
  },
  AUS: {
    primary: '#00008B',
    secondary: '#E4002B',
    stripeColors: ['#00008B', '#FFFFFF', '#E4002B'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect width="60" height="40" fill="#00008B" />
        <g transform="scale(0.5)">{unionJackPrimitives()}</g>
        <path d={STAR_5_PATH} transform="translate(15, 29.5) scale(4.2)" fill="#FFFFFF" />
        <path d={STAR_5_PATH} transform="translate(46, 11) scale(2.4)" fill="#FFFFFF" />
        <path d={STAR_5_PATH} transform="translate(39, 19) scale(2.4)" fill="#FFFFFF" />
        <path d={STAR_5_PATH} transform="translate(51, 18) scale(2.1)" fill="#FFFFFF" />
        <path d={STAR_5_PATH} transform="translate(45.5, 29) scale(2.6)" fill="#FFFFFF" />
      </>
    ),
  },
  // Additional popular world countries with crisp vector flags
  BRA: {
    primary: '#009C3B',
    secondary: '#FFDF00',
    stripeColors: ['#009C3B', '#FFDF00', '#002776'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect width="60" height="40" fill="#009C3B" />
        <polygon points="30,5 54,20 30,35 6,20" fill="#FFDF00" />
        <circle cx="30" cy="20" r="8.2" fill="#002776" />
        <path d="M22.2,18.8 Q30,21.5 37.8,20.8" stroke="#FFFFFF" strokeWidth="1.4" fill="none" />
      </>
    ),
  },
  ARG: {
    primary: '#74ACDF',
    secondary: '#F6B40E',
    stripeColors: ['#74ACDF', '#FFFFFF', '#74ACDF'],
    textOnPrimary: '#0B0B0B',
    renderFlagSvg: () => (
      <>
        <rect x="0" y="0" width="60" height="13.4" fill="#74ACDF" />
        <rect x="0" y="13.3" width="60" height="13.4" fill="#FFFFFF" />
        <rect x="0" y="26.6" width="60" height="13.4" fill="#74ACDF" />
        <circle cx="30" cy="20" r="4.2" fill="#F6B40E" stroke="#B45309" strokeWidth="0.6" />
      </>
    ),
  },
  COL: {
    primary: '#FCD116',
    secondary: '#003893',
    stripeColors: ['#FCD116', '#003893', '#CE1126'],
    textOnPrimary: '#0B0B0B',
    renderFlagSvg: () => (
      <>
        <rect x="0" y="0" width="60" height="20" fill="#FCD116" />
        <rect x="0" y="20" width="60" height="10" fill="#003893" />
        <rect x="0" y="30" width="60" height="10" fill="#CE1126" />
      </>
    ),
  },
  PER: {
    primary: '#D91023',
    secondary: '#FFFFFF',
    stripeColors: ['#D91023', '#FFFFFF', '#D91023'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: vTriband('#D91023', '#FFFFFF', '#D91023'),
  },
  PRT: {
    primary: '#006600',
    secondary: '#FF0000',
    stripeColors: ['#006600', '#FF0000', '#FFFF00'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect x="0" y="0" width="24" height="40" fill="#006600" />
        <rect x="24" y="0" width="36" height="40" fill="#FF0000" />
        <circle cx="24" cy="20" r="6.5" fill="#FFDF00" />
        <rect x="21" y="16.5" width="6" height="7" rx="1" fill="#FFFFFF" stroke="#003399" strokeWidth="1" />
      </>
    ),
  },
  SWE: {
    primary: '#006AA7',
    secondary: '#FECC02',
    stripeColors: ['#006AA7', '#FECC02', '#006AA7'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: nordicCross('#006AA7', '#FECC02'),
  },
  NOR: {
    primary: '#BA0C2F',
    secondary: '#00205B',
    stripeColors: ['#BA0C2F', '#FFFFFF', '#00205B'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: nordicCross('#BA0C2F', '#FFFFFF', '#00205B'),
  },
  DNK: {
    primary: '#C8102E',
    secondary: '#FFFFFF',
    stripeColors: ['#C8102E', '#FFFFFF', '#C8102E'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: nordicCross('#C8102E', '#FFFFFF'),
  },
  FIN: {
    primary: '#002F6C',
    secondary: '#FFFFFF',
    stripeColors: ['#FFFFFF', '#002F6C', '#FFFFFF'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: nordicCross('#FFFFFF', '#002F6C'),
  },
  BEL: {
    primary: '#111111',
    secondary: '#FDDA24',
    stripeColors: ['#111111', '#FDDA24', '#EF3340'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: vTriband('#111111', '#FDDA24', '#EF3340'),
  },
  AUT: {
    primary: '#ED2939',
    secondary: '#FFFFFF',
    stripeColors: ['#ED2939', '#FFFFFF', '#ED2939'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: hTriband('#ED2939', '#FFFFFF', '#ED2939'),
  },
  POL: {
    primary: '#DC143C',
    secondary: '#FFFFFF',
    stripeColors: ['#FFFFFF', '#DC143C'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect x="0" y="0" width="60" height="20" fill="#FFFFFF" />
        <rect x="0" y="20" width="60" height="20" fill="#DC143C" />
      </>
    ),
  },
  IRL: {
    primary: '#169B62',
    secondary: '#FF883E',
    stripeColors: ['#169B62', '#FFFFFF', '#FF883E'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: vTriband('#169B62', '#FFFFFF', '#FF883E'),
  },
  IND: {
    primary: '#FF9933',
    secondary: '#138808',
    stripeColors: ['#FF9933', '#FFFFFF', '#138808'],
    textOnPrimary: '#0B0B0B',
    renderFlagSvg: () => (
      <>
        <rect x="0" y="0" width="60" height="13.4" fill="#FF9933" />
        <rect x="0" y="13.3" width="60" height="13.4" fill="#FFFFFF" />
        <rect x="0" y="26.6" width="60" height="13.4" fill="#138808" />
        <circle cx="30" cy="20" r="4.6" fill="none" stroke="#000080" strokeWidth="1.2" />
        <circle cx="30" cy="20" r="1.2" fill="#000080" />
      </>
    ),
  },
  CHN: {
    primary: '#DE2910',
    secondary: '#FFDE00',
    stripeColors: ['#DE2910', '#FFDE00', '#DE2910'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect width="60" height="40" fill="#DE2910" />
        <path d={STAR_5_PATH} transform="translate(11, 11) scale(5)" fill="#FFDE00" />
        <path d={STAR_5_PATH} transform="translate(20, 6) scale(1.8)" fill="#FFDE00" />
        <path d={STAR_5_PATH} transform="translate(23, 10) scale(1.8)" fill="#FFDE00" />
        <path d={STAR_5_PATH} transform="translate(23, 15) scale(1.8)" fill="#FFDE00" />
        <path d={STAR_5_PATH} transform="translate(20, 19) scale(1.8)" fill="#FFDE00" />
      </>
    ),
  },
  SGP: {
    primary: '#EF3340',
    secondary: '#FFFFFF',
    stripeColors: ['#EF3340', '#FFFFFF'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect x="0" y="0" width="60" height="20" fill="#EF3340" />
        <rect x="0" y="20" width="60" height="20" fill="#FFFFFF" />
        <circle cx="12.5" cy="10" r="6" fill="#FFFFFF" />
        <circle cx="14.5" cy="10" r="5.2" fill="#EF3340" />
      </>
    ),
  },
  NZL: {
    primary: '#00247D',
    secondary: '#CC142B',
    stripeColors: ['#00247D', '#FFFFFF', '#CC142B'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect width="60" height="40" fill="#00247D" />
        <g transform="scale(0.5)">{unionJackPrimitives()}</g>
        <path d={STAR_5_PATH} transform="translate(46, 10) scale(2.6)" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.3" />
        <path d={STAR_5_PATH} transform="translate(40, 18) scale(2.4)" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.3" />
        <path d={STAR_5_PATH} transform="translate(51, 17) scale(2.2)" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.3" />
        <path d={STAR_5_PATH} transform="translate(46, 29) scale(2.8)" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.3" />
      </>
    ),
  },
  RUS: {
    primary: '#0039A6',
    secondary: '#D52B1E',
    stripeColors: ['#FFFFFF', '#0039A6', '#D52B1E'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: hTriband('#FFFFFF', '#0039A6', '#D52B1E'),
  },
  UKR: {
    primary: '#0057B7',
    secondary: '#FFD700',
    stripeColors: ['#0057B7', '#FFD700'],
    textOnPrimary: '#FFFFFF',
    renderFlagSvg: () => (
      <>
        <rect x="0" y="0" width="60" height="20" fill="#0057B7" />
        <rect x="0" y="20" width="60" height="20" fill="#FFD700" />
      </>
    ),
  },
};

export function getCountryTheme(iso3?: string | null, id?: string | null): CountryTheme | null {
  if (id && COUNTRY_THEMES[id]) return COUNTRY_THEMES[id];
  if (iso3 && COUNTRY_THEMES[iso3]) return COUNTRY_THEMES[iso3];
  return null;
}

export const CountryFlagBadge: React.FC<{
  iso3?: string | null;
  id?: string | null;
  label: string;
}> = ({ iso3, id, label }) => {
  const theme = getCountryTheme(iso3, id);
  if (!theme) return null;

  return (
    <svg
      className="manga-flag-mini"
      viewBox="0 0 60 40"
      role="img"
      aria-label={`Bandera de ${label}`}
    >
      {theme.renderFlagSvg()}
    </svg>
  );
};
