/**
 * Where listings physically happen, for the globe.
 *
 * Only listings with a real venue get a place: a campus program, a hospital
 * volunteer role, a conference, a local grant. Canada-wide awards, online
 * contests and anything whose venue moves each year have none, on purpose.
 * A missing pin is better than a wrong one.
 */
export interface Place {
  /** Short label shown on the pin, e.g. "UBC, Vancouver". */
  name: string;
  lat: number;
  lng: number;
}

const P = (name: string, lat: number, lng: number): Place => ({ name, lat, lng });

export const PLACES = {
  // British Columbia
  vancouver: P("Vancouver, BC", 49.2827, -123.1207),
  ubc: P("UBC, Vancouver", 49.2606, -123.246),
  triumf: P("TRIUMF, Vancouver", 49.2476, -123.2305),
  scienceWorld: P("Science World, Vancouver", 49.2734, -123.1038),
  bcChildrens: P("BC Children's Hospital, Vancouver", 49.2446, -123.1257),
  rmhBc: P("Ronald McDonald House, Vancouver", 49.2437, -123.127),
  canuckPlace: P("Canuck Place, Vancouver", 49.252, -123.1437),
  vplCentral: P("Central Library, Vancouver", 49.2797, -123.1157),
  emilyCarr: P("Emily Carr University, Vancouver", 49.2676, -123.0922),
  burnaby: P("Burnaby, BC", 49.2558, -122.9366),
  sfu: P("SFU, Burnaby", 49.2781, -122.9199),
  tsawwassen: P("Tsawwassen, BC", 49.018, -123.081),
  victoria: P("Victoria, BC", 48.4284, -123.3656),
  bcLegislature: P("BC Legislature, Victoria", 48.4196, -123.3703),
  deeley: P("BC Cancer, Victoria", 48.4329, -123.3271),
  uvic: P("UVic, Victoria", 48.4634, -123.3117),
  pearson: P("Pearson College, Metchosin", 48.3447, -123.56),
  kelowna: P("Kelowna, BC", 49.888, -119.496),
  // Prairies
  calgary: P("Calgary, AB", 51.0447, -114.0719),
  ualberta: P("University of Alberta, Edmonton", 53.5232, -113.5263),
  edmonton: P("Edmonton, AB", 53.5461, -113.4938),
  banff: P("Banff Centre, Banff", 51.1784, -115.5708),
  usask: P("University of Saskatchewan, Saskatoon", 52.1332, -106.67),
  uregina: P("University of Regina, Regina", 50.4154, -104.5878),
  skLegislature: P("Saskatchewan Legislature, Regina", 50.4326, -104.615),
  winnipeg: P("Winnipeg, MB", 49.8951, -97.1384),
  // Ontario and Quebec
  toronto: P("Toronto, ON", 43.6532, -79.3832),
  uoft: P("University of Toronto, Toronto", 43.6629, -79.3957),
  sickKids: P("SickKids, Toronto", 43.6573, -79.3873),
  queensPark: P("Queen's Park, Toronto", 43.6625, -79.3916),
  waterloo: P("University of Waterloo, Waterloo", 43.4723, -80.5449),
  perimeter: P("Perimeter Institute, Waterloo", 43.4653, -80.5303),
  mcmaster: P("McMaster University, Hamilton", 43.2609, -79.9192),
  queens: P("Queen's University, Kingston", 44.2253, -76.4951),
  western: P("Western University, London", 43.0096, -81.2737),
  ottawa: P("Ottawa, ON", 45.4215, -75.6972),
  uottawa: P("University of Ottawa, Ottawa", 45.4231, -75.6831),
  algonquin: P("Algonquin College, Ottawa", 45.3499, -75.7549),
  mcgill: P("McGill University, Montreal", 45.5048, -73.5772),
  cosmodome: P("Cosmodome, Laval", 45.5601, -73.7424),
  // Atlantic
  unb: P("UNB, Fredericton", 45.9454, -66.6413),
  dalhousie: P("Dalhousie University, Halifax", 44.6366, -63.5917),
  iwk: P("IWK Health Centre, Halifax", 44.6377, -63.584),
  halifax: P("Halifax, NS", 44.6488, -63.5752),
  charlottetown: P("Charlottetown, PE", 46.2382, -63.1311),
  memorial: P("Memorial University, St. John's", 47.5738, -52.7329),
  geoCentre: P("Johnson Geo Centre, St. John's", 47.5727, -52.6841),
  // The North
  whitehorse: P("Whitehorse, YT", 60.7212, -135.0568),
  yellowknife: P("Yellowknife, NT", 62.454, -114.3718),
  // United States
  mit: P("MIT, Cambridge MA", 42.3601, -71.0942),
  harvard: P("Harvard, Cambridge MA", 42.377, -71.1167),
  bostonU: P("Boston University, Boston", 42.3505, -71.1054),
  brown: P("Brown University, Providence", 41.8268, -71.4025),
  yale: P("Yale, New Haven", 41.3163, -72.9223),
  cornell: P("Cornell, Ithaca NY", 42.4534, -76.4735),
  rit: P("RIT, Rochester NY", 43.0845, -77.6749),
  washington: P("Washington, DC", 38.9072, -77.0369),
  notreDame: P("Notre Dame, Indiana", 41.7052, -86.2353),
  interlochen: P("Interlochen, Michigan", 44.6447, -85.7673),
  stanford: P("Stanford, California", 37.4275, -122.1697),
  // Europe
  oxford: P("Oxford, UK", 51.752, -1.2577),
  cambridgeUk: P("Cambridge, UK", 52.2053, 0.1218),
  london: P("London, UK", 51.5072, -0.1276),
  vimy: P("Vimy Ridge, France", 50.3795, 2.7737),
  stockholm: P("Stockholm, Sweden", 59.3293, 18.0686),
  gottingen: P("Göttingen, Germany", 51.5413, 9.9158),
} satisfies Record<string, Place>;

export type PlaceKey = keyof typeof PLACES;

/** Listing id to venue. Ids match src/lib/opportunities.ts. */
export const PLACE_BY_ID: Record<number, PlaceKey> = {
  // Ontario
  7: "sickKids",
  8: "toronto",
  10: "toronto",
  15: "toronto",
  17: "sickKids",
  22: "waterloo",
  24: "mcmaster",
  25: "queens",
  26: "algonquin",
  84: "uoft",
  90: "ottawa",
  153: "uoft",
  154: "queens",
  155: "western",
  179: "ottawa",
  180: "perimeter",
  181: "waterloo",
  182: "queens",
  183: "uoft",
  186: "waterloo",
  236: "waterloo",
  249: "western",
  250: "uottawa",
  311: "ottawa",
  324: "sickKids",
  325: "ottawa",
  326: "queensPark",
  // British Columbia
  23: "ubc",
  35: "vancouver",
  36: "vancouver",
  37: "vancouver",
  38: "tsawwassen",
  39: "vancouver",
  40: "ubc",
  41: "vancouver",
  43: "vancouver",
  44: "vancouver",
  57: "bcChildrens",
  58: "vancouver",
  61: "burnaby",
  64: "rmhBc",
  82: "triumf",
  86: "ubc",
  91: "scienceWorld",
  93: "bcLegislature",
  127: "canuckPlace",
  129: "vplCentral",
  138: "sfu",
  139: "uvic",
  152: "ubc",
  157: "sfu",
  158: "uvic",
  187: "sfu",
  191: "pearson",
  192: "uvic",
  197: "scienceWorld",
  198: "bcChildrens",
  222: "kelowna",
  246: "emilyCarr",
  272: "deeley",
  // Prairies
  140: "ualberta",
  185: "banff",
  207: "ualberta",
  251: "ualberta",
  307: "calgary",
  308: "calgary",
  309: "edmonton",
  340: "skLegislature",
  341: "winnipeg",
  342: "winnipeg",
  343: "usask",
  344: "uregina",
  // Quebec and Atlantic
  156: "mcgill",
  184: "cosmodome",
  248: "mcgill",
  296: "unb",
  345: "memorial",
  346: "memorial",
  347: "geoCentre",
  348: "dalhousie",
  349: "dalhousie",
  351: "dalhousie",
  352: "dalhousie",
  353: "halifax",
  354: "iwk",
  355: "unb",
  356: "charlottetown",
  // The North
  357: "whitehorse",
  358: "yellowknife",
  // United States
  27: "mit",
  28: "stanford",
  88: "yale",
  111: "rit",
  136: "brown",
  137: "harvard",
  142: "notreDame",
  148: "mit",
  253: "bostonU",
  257: "interlochen",
  258: "washington",
  275: "mit",
  283: "cornell",
  // Europe
  92: "vimy",
  254: "oxford",
  255: "london",
  362: "cambridgeUk",
  365: "stockholm",
  366: "gottingen",
};

export const placeForId = (id: number): Place | undefined => {
  const key = PLACE_BY_ID[id];
  return key ? PLACES[key] : undefined;
};
