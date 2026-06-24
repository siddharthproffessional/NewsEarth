// ---------------------------------------------------------------------------
// Country centroids (ISO-2 -> name, lat, lng) used to place markers on the
// globe and to geocode articles from their text. Not exhaustive, but covers
// the countries that dominate global news coverage.
// ---------------------------------------------------------------------------

export interface CountryInfo {
  code: string;
  name: string;
  lat: number;
  lng: number;
  /** Extra strings that, if found in article text, map to this country. */
  aliases?: string[];
}

export const COUNTRIES: CountryInfo[] = [
  { code: "US", name: "United States", lat: 39.8, lng: -98.6, aliases: ["U.S.", "USA", "America", "Washington", "New York", "California", "Texas", "Silicon Valley"] },
  { code: "CA", name: "Canada", lat: 56.1, lng: -106.3, aliases: ["Toronto", "Ottawa", "Quebec"] },
  { code: "MX", name: "Mexico", lat: 23.6, lng: -102.5, aliases: ["Mexico City"] },
  { code: "BR", name: "Brazil", lat: -14.2, lng: -51.9, aliases: ["Brasilia", "Sao Paulo", "Rio de Janeiro"] },
  { code: "AR", name: "Argentina", lat: -38.4, lng: -63.6, aliases: ["Buenos Aires"] },
  { code: "CL", name: "Chile", lat: -35.7, lng: -71.5, aliases: ["Santiago"] },
  { code: "CO", name: "Colombia", lat: 4.6, lng: -74.3, aliases: ["Bogota"] },
  { code: "PE", name: "Peru", lat: -9.2, lng: -75.0, aliases: ["Lima"] },
  { code: "GB", name: "United Kingdom", lat: 55.4, lng: -3.4, aliases: ["UK", "Britain", "England", "London", "Scotland", "Wales"] },
  { code: "IE", name: "Ireland", lat: 53.4, lng: -8.2, aliases: ["Dublin"] },
  { code: "FR", name: "France", lat: 46.2, lng: 2.2, aliases: ["Paris"] },
  { code: "DE", name: "Germany", lat: 51.2, lng: 10.5, aliases: ["Berlin", "Munich", "Frankfurt"] },
  { code: "ES", name: "Spain", lat: 40.5, lng: -3.7, aliases: ["Madrid", "Barcelona"] },
  { code: "PT", name: "Portugal", lat: 39.4, lng: -8.2, aliases: ["Lisbon"] },
  { code: "IT", name: "Italy", lat: 41.9, lng: 12.6, aliases: ["Rome", "Milan"] },
  { code: "NL", name: "Netherlands", lat: 52.1, lng: 5.3, aliases: ["Amsterdam", "Holland"] },
  { code: "BE", name: "Belgium", lat: 50.5, lng: 4.5, aliases: ["Brussels"] },
  { code: "CH", name: "Switzerland", lat: 46.8, lng: 8.2, aliases: ["Zurich", "Geneva"] },
  { code: "AT", name: "Austria", lat: 47.5, lng: 14.6, aliases: ["Vienna"] },
  { code: "SE", name: "Sweden", lat: 60.1, lng: 18.6, aliases: ["Stockholm"] },
  { code: "NO", name: "Norway", lat: 60.5, lng: 8.5, aliases: ["Oslo"] },
  { code: "FI", name: "Finland", lat: 61.9, lng: 25.7, aliases: ["Helsinki"] },
  { code: "DK", name: "Denmark", lat: 56.3, lng: 9.5, aliases: ["Copenhagen"] },
  { code: "PL", name: "Poland", lat: 51.9, lng: 19.1, aliases: ["Warsaw"] },
  { code: "UA", name: "Ukraine", lat: 48.4, lng: 31.2, aliases: ["Kyiv", "Kiev"] },
  { code: "RU", name: "Russia", lat: 61.5, lng: 105.3, aliases: ["Moscow", "Kremlin"] },
  { code: "TR", name: "Turkey", lat: 39.0, lng: 35.2, aliases: ["Istanbul", "Ankara", "Turkiye"] },
  { code: "GR", name: "Greece", lat: 39.1, lng: 21.8, aliases: ["Athens"] },
  { code: "EG", name: "Egypt", lat: 26.8, lng: 30.8, aliases: ["Cairo"] },
  { code: "ZA", name: "South Africa", lat: -30.6, lng: 22.9, aliases: ["Johannesburg", "Cape Town"] },
  { code: "NG", name: "Nigeria", lat: 9.1, lng: 8.7, aliases: ["Lagos", "Abuja"] },
  { code: "KE", name: "Kenya", lat: -0.0, lng: 37.9, aliases: ["Nairobi"] },
  { code: "MA", name: "Morocco", lat: 31.8, lng: -7.1, aliases: ["Rabat", "Casablanca"] },
  { code: "SA", name: "Saudi Arabia", lat: 23.9, lng: 45.1, aliases: ["Riyadh", "Jeddah"] },
  { code: "AE", name: "United Arab Emirates", lat: 24.5, lng: 54.4, aliases: ["UAE", "Dubai", "Abu Dhabi"] },
  { code: "QA", name: "Qatar", lat: 25.4, lng: 51.2, aliases: ["Doha"] },
  { code: "IL", name: "Israel", lat: 31.5, lng: 34.9, aliases: ["Tel Aviv", "Jerusalem"] },
  { code: "IR", name: "Iran", lat: 32.4, lng: 53.7, aliases: ["Tehran"] },
  { code: "IQ", name: "Iraq", lat: 33.2, lng: 43.7, aliases: ["Baghdad"] },
  { code: "IN", name: "India", lat: 20.6, lng: 79.0, aliases: ["New Delhi", "Mumbai", "Bangalore", "Bengaluru"] },
  { code: "PK", name: "Pakistan", lat: 30.4, lng: 69.3, aliases: ["Islamabad", "Karachi"] },
  { code: "BD", name: "Bangladesh", lat: 23.7, lng: 90.4, aliases: ["Dhaka"] },
  { code: "CN", name: "China", lat: 35.9, lng: 104.2, aliases: ["Beijing", "Shanghai", "Shenzhen", "Hong Kong"] },
  { code: "JP", name: "Japan", lat: 36.2, lng: 138.3, aliases: ["Tokyo", "Osaka"] },
  { code: "KR", name: "South Korea", lat: 35.9, lng: 127.8, aliases: ["Seoul"] },
  { code: "KP", name: "North Korea", lat: 40.3, lng: 127.5, aliases: ["Pyongyang"] },
  { code: "TW", name: "Taiwan", lat: 23.7, lng: 121.0, aliases: ["Taipei"] },
  { code: "TH", name: "Thailand", lat: 15.9, lng: 100.9, aliases: ["Bangkok"] },
  { code: "VN", name: "Vietnam", lat: 14.1, lng: 108.3, aliases: ["Hanoi", "Ho Chi Minh"] },
  { code: "PH", name: "Philippines", lat: 12.9, lng: 121.8, aliases: ["Manila"] },
  { code: "ID", name: "Indonesia", lat: -0.8, lng: 113.9, aliases: ["Jakarta", "Bali"] },
  { code: "MY", name: "Malaysia", lat: 4.2, lng: 101.9, aliases: ["Kuala Lumpur"] },
  { code: "SG", name: "Singapore", lat: 1.35, lng: 103.8 },
  { code: "AU", name: "Australia", lat: -25.3, lng: 133.8, aliases: ["Sydney", "Melbourne", "Canberra"] },
  { code: "NZ", name: "New Zealand", lat: -40.9, lng: 174.9, aliases: ["Auckland", "Wellington"] },
];

const CODE_INDEX = new Map(COUNTRIES.map((c) => [c.code, c]));

export function countryByCode(code: string): CountryInfo | undefined {
  return CODE_INDEX.get(code.toUpperCase());
}

/**
 * Best-effort geocode of an article to a country by scanning its text for
 * country names / aliases. Returns the first (longest-name) match so that
 * "United Arab Emirates" wins over a stray "United".
 */
export function detectCountry(text: string): CountryInfo | undefined {
  if (!text) return undefined;
  const haystack = ` ${text} `;
  let best: { info: CountryInfo; len: number } | undefined;

  for (const c of COUNTRIES) {
    const needles = [c.name, ...(c.aliases ?? [])];
    for (const n of needles) {
      // word-ish boundary match, case-insensitive
      const re = new RegExp(`(^|[^A-Za-z])${escapeRegExp(n)}([^A-Za-z]|$)`, "i");
      if (re.test(haystack) && (!best || n.length > best.len)) {
        best = { info: c, len: n.length };
      }
    }
  }
  return best?.info;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
