export const EUROPEAN_COUNTRIES: Record<string, string> = {
  AT: "Austria",
  BE: "Belgium",
  BG: "Bulgaria",
  HR: "Croatia",
  CY: "Cyprus",
  CZ: "Czech Republic",
  DK: "Denmark",
  EE: "Estonia",
  FI: "Finland",
  FR: "France",
  DE: "Germany",
  GR: "Greece",
  HU: "Hungary",
  IE: "Ireland",
  IT: "Italy",
  LV: "Latvia",
  LT: "Lithuania",
  LU: "Luxembourg",
  MT: "Malta",
  NL: "Netherlands",
  PL: "Poland",
  PT: "Portugal",
  RO: "Romania",
  SK: "Slovakia",
  SI: "Slovenia",
  ES: "Spain",
  SE: "Sweden",
  GB: "United Kingdom",
  NO: "Norway",
  CH: "Switzerland",
  IS: "Iceland",
  LI: "Liechtenstein",
};

export const EUROPEAN_COUNTRY_NAMES = Object.values(EUROPEAN_COUNTRIES);
export const EUROPEAN_COUNTRY_CODES = Object.keys(EUROPEAN_COUNTRIES);

export const EUROPEAN_CITIES: Record<string, string> = {
  London: "GB",
  Berlin: "DE",
  Munich: "DE",
  Hamburg: "DE",
  Frankfurt: "DE",
  Paris: "FR",
  Lyon: "FR",
  Amsterdam: "NL",
  Rotterdam: "NL",
  Stockholm: "SE",
  Copenhagen: "DK",
  Oslo: "NO",
  Helsinki: "FI",
  Dublin: "IE",
  Madrid: "ES",
  Barcelona: "ES",
  Lisbon: "PT",
  Milan: "IT",
  Rome: "IT",
  Vienna: "AT",
  Zurich: "CH",
  Geneva: "CH",
  Brussels: "BE",
  Warsaw: "PL",
  Prague: "CZ",
  Budapest: "HU",
  Bucharest: "RO",
  Tallinn: "EE",
  Riga: "LV",
  Vilnius: "LT",
  Luxembourg: "LU",
  Edinburgh: "GB",
  Manchester: "GB",
  Bristol: "GB",
  Cambridge: "GB",
};

export function isEuropeanLocation(locationText: string): boolean {
  const text = locationText.toLowerCase();
  for (const country of EUROPEAN_COUNTRY_NAMES) {
    if (text.includes(country.toLowerCase())) return true;
  }
  for (const city of Object.keys(EUROPEAN_CITIES)) {
    if (text.includes(city.toLowerCase())) return true;
  }
  if (text.includes("europe") || text.includes("emea") || text.includes("eu ") || text.includes("(eu)")) {
    return true;
  }
  return false;
}
