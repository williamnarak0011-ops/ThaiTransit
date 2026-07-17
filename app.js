const screens = {
  menu: {
    title: "Menu",
    type: "menu"
  },
  trip: {
    title: "Route Selection",
    type: "routes"
  },
  journey: {
    title: "ThaiTransit",
    type: "booking"
  },
  activity: {
    title: "Activity",
    subtitle: "Recent autonomous travel updates",
    cards: [
      ["08:30 AM", "Walk from EmQuartier completed", "Arrived at BTS Phrom Phong on schedule."],
      ["08:42 AM", "MRT Blue Line transfer booked", "Seat availability checked with 99% confidence."],
      ["09:15 AM", "Grab/Bolt request queued", "Door-to-door segment ready after rail exit."]
    ],
    metrics: [["Today", "3 legs"], ["Saved", "฿52"]]
  },
  agent: {
    title: "AI Agent",
    subtitle: "Autonomous commute assistant",
    cards: [
      ["Live reasoning", "Balancing fare, time, walking distance, and customer wage impact."],
      ["Next action", "Confirm MRT Blue Line transfer at Asok Interchange."],
      ["Confidence", "99% likely to complete the route inside the budget target."]
    ],
    metrics: [["Fit", "92%"], ["Risk", "Low"]]
  },
  budget: {
    title: "Budget Manage",
    subtitle: "Deduction preview and savings control",
    cards: [
      ["Estimated total", "฿480.00 before AI optimization."],
      ["AI saving", "฿52.00 saved by combining rail and ride-share timing."],
      ["Total deduction", "฿428.00 after optimization."]
    ],
    metrics: [["Wallet", "฿1,250"], ["Limit", "฿500"]]
  },
  health: {
    title: "Health Campaign",
    subtitle: "Active travel incentives",
    cards: [
      ["Walk bonus", "520 meters counted toward today's movement goal."],
      ["Low emission route", "Rail-first routing keeps the trip inside the green profile."],
      ["Reward", "Earn 40 coins when the journey completes."]
    ],
    metrics: [["Steps", "740"], ["Coins", "+40"]]
  },
  help: {
    title: "Help",
    subtitle: "Prototype support",
    cards: [
      ["Trip Planner", "Compare routes by cheapest, fastest, or most balanced path."],
      ["Journey Planner", "Watch the autonomous booking flow leg by leg."],
      ["Authorize", "Review the final budget impact before confirming."]
    ],
    metrics: [["Version", "2.4"], ["Status", "Live"]]
  }
};

const menuItems = [
  ["trip", "tripPlanner", "TP"],
  ["activity", "activity", "AC"],
  ["agent", "aiAgent", "AI"],
  ["budget", "budgetManage", "฿"],
  ["health", "healthCampaign", "HC"],
  ["help", "help", "?"]
];

const routes = [
  {
    id: "mrt",
    name: "MRT Blue Line",
    detail: "Platform 1",
    tag: "Best Value",
    price: 42,
    minutes: 18,
    foot: "Departs in 3 mins • Every 5m",
    icon: "M"
  },
  {
    id: "bts",
    name: "BTS Sukhumvit",
    detail: "Transfer at Phaya Thai",
    price: 59,
    minutes: 25,
    foot: "Departs in 2 mins • Crowded",
    icon: "B"
  },
  {
    id: "arl",
    name: "Airport Rail Link",
    detail: "City Line",
    price: 45,
    minutes: 30,
    foot: "Airport rail connection",
    icon: "A"
  },
  {
    id: "grabcar",
    name: "GrabCar",
    detail: "",
    tag: "Door-to-door",
    price: 135,
    minutes: 16,
    foot: "Standard car pickup",
    icon: "G"
  },
  {
    id: "grab",
    name: "GrabCar Premium",
    detail: "",
    tag: "Fastest",
    price: 185,
    minutes: 12,
    foot: "Pickup in 5 mins • Door-to-Door",
    icon: "G"
  }
];

const SERPAPI_ENDPOINT = "/api/serpapi";
const BTS_FARE_ENDPOINT = "/api/bts-fare";
const OSRM_ROUTE_ENDPOINT = "https://router.project-osrm.org/route/v1/driving";
const SERPAPI_MAP_PARAMS = {
  q: "Siam Paragon",
  ll: "@13.7466,100.5347,14z"
};

const routeSourceCatalog = {
  openGovernment: {
    name: "Open Government Data of Thailand",
    category: "Catalogs and discovery",
    use: "Catalog discovery for transport and civic route datasets"
  },
  thaiGdc: {
    name: "Thai-GDC / Open-D agency catalogs",
    category: "Catalogs and discovery",
    use: "Agency catalog pattern for route-supporting public datasets"
  },
  bangkokOpenData: {
    name: "Bangkok Open Data",
    category: "Cities and civic",
    use: "Bangkok urban and local route context"
  },
  bangkokFlood: {
    name: "Bangkok Flood Monitoring System",
    category: "Cities and civic",
    use: "Bangkok flood and disruption context for surface travel"
  },
  tmd: {
    name: "Thai Meteorological Department",
    category: "Weather, environment, and disasters",
    use: "Weather and warning context for travel conditions"
  },
  air4thai: {
    name: "Air4Thai / Pollution Control Department",
    category: "Weather, environment, and disasters",
    use: "Air-quality context for outdoor walking segments"
  },
  thaiwater: {
    name: "Thaiwater / National Hydroinformatics Data Center",
    category: "Water and hydrology",
    use: "Rainfall and hydrology context for route friction"
  },
  hydroInstitute: {
    name: "Hydro-Informatics Institute",
    category: "Water and hydrology",
    use: "Institutional hydrology source supporting Thaiwater"
  },
  geofabrik: {
    name: "Geofabrik Thailand OSM Extract",
    category: "Geospatial and satellite",
    use: "Thailand OSM rail and road geometry"
  },
  osmThailand: {
    name: "OpenStreetMap Thailand",
    category: "Geospatial and satellite",
    use: "Roads, rail lines, POIs, and map geometry"
  }
};

const routeProfiles = [
  {
    id: "mrt",
    name: "MRT Metro",
    mode: "Rail",
    icon: "M",
    baseMinutes: 22,
    baseCost: 48,
    station: "Asok Interchange",
    next: "MRT Metro Transfer",
    detail: "Blue and interchange-ready MRT network route"
  },
  {
    id: "bts",
    name: "BTS SkyTrain",
    mode: "Rail",
    icon: "B",
    baseMinutes: 27,
    baseCost: 59,
    station: "Siam Interchange",
    next: "BTS SkyTrain Transfer",
    detail: "Sukhumvit, Silom, and Gold Line network route"
  },
  {
    id: "arl",
    name: "Airport Rail Link",
    mode: "Rail",
    icon: "A",
    baseMinutes: 31,
    baseCost: 45,
    station: "ARL Makkasan",
    next: "Airport Rail Link City Line",
    detail: "Airport rail route with city transfer access"
  },
  {
    id: "brt",
    name: "BRT",
    mode: "Rail",
    icon: "R",
    baseMinutes: 29,
    baseCost: 15,
    station: "BRT Sathorn",
    next: "BRT Line Transfer",
    detail: "Dedicated bus rapid transit corridor"
  },
  {
    id: "grabcar",
    name: "GrabCar",
    mode: "Ride",
    icon: "G",
    baseMinutes: 20,
    baseCost: 135,
    station: "Pickup Zone",
    next: "GrabCar Pickup",
    detail: "Standard door-to-door car route"
  },
  {
    id: "grab",
    name: "GrabCar Premium",
    mode: "Ride",
    icon: "G",
    baseMinutes: 18,
    baseCost: 185,
    station: "Pickup Zone",
    next: "GrabCar Premium Pickup",
    detail: "Fast door-to-door route with higher cost"
  }
];

const bangkokFareRules = {
  mrt: {
    label: "MRT Blue Line adult fare",
    min: 17,
    max: 45,
    stationKm: 1.1,
    perStation: 1.75
  },
  bts: {
    label: "BTS Skytrain adult fare",
    min: 16,
    max: 62,
    perKm: 4.2
  },
  brt: {
    label: "BRT flat fare",
    min: 15,
    max: 15,
    perStation: 0
  },
  arl: {
    label: "Airport Rail Link City Line adult fare",
    min: 15,
    max: 45,
    perStation: 5
  },
  grabcar: {
    label: "GrabCar estimate",
    min: 55,
    max: 750,
    base: 35,
    perKm: 10.5,
    perMinute: 2
  },
  grab: {
    label: "GrabCar Premium estimate",
    min: 65,
    max: 900,
    base: 45,
    perKm: 13,
    perMinute: 2.5
  }
};

const trainMapReference = {
  stations: {
    btsKhuKhot: { name: "BTS Khu Khot", line: "BTS Sukhumvit", lat: 13.9640, lng: 100.6265 },
    btsYaekKorPorAor: { name: "BTS Yaek Kor Por Aor", line: "BTS Sukhumvit", lat: 13.9553, lng: 100.6229 },
    btsRoyalThaiAirForceMuseum: { name: "BTS Royal Thai Air Force Museum", line: "BTS Sukhumvit", lat: 13.9462, lng: 100.6188 },
    btsBhumibolAdulyadejHospital: { name: "BTS Bhumibol Adulyadej Hospital", line: "BTS Sukhumvit", lat: 13.9368, lng: 100.6134 },
    btsSaphanMai: { name: "BTS Saphan Mai", line: "BTS Sukhumvit", lat: 13.9212, lng: 100.6027 },
    btsSaiYud: { name: "BTS Sai Yud", line: "BTS Sukhumvit", lat: 13.9085, lng: 100.5963 },
    btsPhahonYothin59: { name: "BTS Phahon Yothin 59", line: "BTS Sukhumvit", lat: 13.8961, lng: 100.5899 },
    btsWatPhraSriMahathat: { name: "BTS Wat Phra Sri Mahathat", line: "BTS Sukhumvit", lat: 13.8860, lng: 100.5820 },
    bts11thInfantryRegiment: { name: "BTS 11th Infantry Regiment", line: "BTS Sukhumvit", lat: 13.8758, lng: 100.5750 },
    btsBangBua: { name: "BTS Bang Bua", line: "BTS Sukhumvit", lat: 13.8667, lng: 100.5705 },
    btsRoyalForestDepartment: { name: "BTS Royal Forest Department", line: "BTS Sukhumvit", lat: 13.8576, lng: 100.5669 },
    btsKasetsartUniversity: { name: "BTS Kasetsart University", line: "BTS Sukhumvit", lat: 13.8487, lng: 100.5683 },
    btsSenaNikhom: { name: "BTS Sena Nikhom", line: "BTS Sukhumvit", lat: 13.8410, lng: 100.5731 },
    btsRatchayothin: { name: "BTS Ratchayothin", line: "BTS Sukhumvit", lat: 13.8301, lng: 100.5718 },
    btsPhahonYothin24: { name: "BTS Phahon Yothin 24", line: "BTS Sukhumvit", lat: 13.8241, lng: 100.5665 },
    btsHaYaekLatPhrao: { name: "BTS Ha Yaek Lat Phrao", line: "BTS Sukhumvit", lat: 13.8162, lng: 100.5615 },
    btsPhromPhong: { name: "BTS Phrom Phong", line: "BTS Sukhumvit", lat: 13.7306, lng: 100.5697 },
    btsAsok: { name: "BTS Asok", line: "BTS Sukhumvit", lat: 13.7370, lng: 100.5604 },
    btsNana: { name: "BTS Nana", line: "BTS Sukhumvit", lat: 13.7406, lng: 100.5553 },
    btsPhloenChit: { name: "BTS Phloen Chit", line: "BTS Sukhumvit", lat: 13.7431, lng: 100.5489 },
    btsChitLom: { name: "BTS Chit Lom", line: "BTS Sukhumvit", lat: 13.7442, lng: 100.5431 },
    btsSiam: { name: "BTS Siam", line: "BTS Sukhumvit / Silom", lat: 13.7456, lng: 100.5341 },
    btsRatchathewi: { name: "BTS Ratchathewi", line: "BTS Sukhumvit", lat: 13.7518, lng: 100.5316 },
    btsPhayaThai: { name: "BTS Phaya Thai", line: "BTS Sukhumvit", lat: 13.7568, lng: 100.5337 },
    btsNationalStadium: { name: "BTS National Stadium", line: "BTS Silom", lat: 13.7465, lng: 100.5290 },
    btsRatchadamri: { name: "BTS Ratchadamri", line: "BTS Silom", lat: 13.7394, lng: 100.5395 },
    btsSalaDaeng: { name: "BTS Sala Daeng", line: "BTS Silom", lat: 13.7286, lng: 100.5341 },
    btsChongNonsi: { name: "BTS Chong Nonsi", line: "BTS Silom", lat: 13.7237, lng: 100.5293 },
    btsSaintLouis: { name: "BTS Saint Louis", line: "BTS Silom", lat: 13.7209, lng: 100.5269 },
    btsSurasak: { name: "BTS Surasak", line: "BTS Silom", lat: 13.7188, lng: 100.5216 },
    btsSaphanTaksin: { name: "BTS Saphan Taksin", line: "BTS Silom", lat: 13.7180, lng: 100.5140 },
    btsKrungThonBuri: { name: "BTS Krung Thon Buri", line: "BTS Silom / Gold", lat: 13.7209, lng: 100.5036 },
    btsWongwianYai: { name: "BTS Wongwian Yai", line: "BTS Silom", lat: 13.7211, lng: 100.4956 },
    btsPhoNimit: { name: "BTS Pho Nimit", line: "BTS Silom", lat: 13.7192, lng: 100.4861 },
    btsTalatPhlu: { name: "BTS Talat Phlu", line: "BTS Silom", lat: 13.7141, lng: 100.4768 },
    btsWutthakat: { name: "BTS Wutthakat", line: "BTS Silom", lat: 13.7131, lng: 100.4693 },
    btsBangWa: { name: "BTS Bang Wa", line: "BTS Silom", lat: 13.7207, lng: 100.4570 },
    btsMoChit: { name: "BTS Mo Chit", line: "BTS Sukhumvit", lat: 13.8025, lng: 100.5538 },
    goldCharoenNakhon: { name: "Gold Line Charoen Nakhon", line: "Gold Line", lat: 13.7233, lng: 100.5093 },
    goldKhlongSan: { name: "Gold Line Khlong San", line: "Gold Line", lat: 13.7256, lng: 100.5048 },
    mrtSukhumvit: { name: "MRT Sukhumvit", line: "MRT Blue", lat: 13.7384, lng: 100.5615 },
    mrtPhetchaburi: { name: "MRT Phetchaburi", line: "MRT Blue", lat: 13.7488, lng: 100.5632 },
    mrtPhraRam9: { name: "MRT Phra Ram 9", line: "MRT Blue", lat: 13.7570, lng: 100.5656 },
    mrtThailandCulturalCentre: { name: "MRT Thailand Cultural Centre", line: "MRT Blue", lat: 13.7663, lng: 100.5702 },
    mrtChatuchakPark: { name: "MRT Chatuchak Park", line: "MRT Blue", lat: 13.8026, lng: 100.5537 },
    mrtPhahonYothin: { name: "MRT Phahon Yothin", line: "MRT Blue", lat: 13.8142, lng: 100.5601 },
    mrtSilom: { name: "MRT Si Lom", line: "MRT Blue", lat: 13.7293, lng: 100.5360 },
    mrtSamYan: { name: "MRT Sam Yan", line: "MRT Blue", lat: 13.7326, lng: 100.5297 },
    mrtHuaLamphong: { name: "MRT Hua Lamphong", line: "MRT Blue", lat: 13.7373, lng: 100.5168 },
    arlPhayaThai: { name: "ARL Phaya Thai", line: "Airport Rail Link", lat: 13.7569, lng: 100.5339 },
    arlRatchaprarop: { name: "ARL Ratchaprarop", line: "Airport Rail Link", lat: 13.7552, lng: 100.5423 },
    arlMakkasan: { name: "ARL Makkasan", line: "Airport Rail Link", lat: 13.7510, lng: 100.5612 },
    arlRamkhamhaeng: { name: "ARL Ramkhamhaeng", line: "Airport Rail Link", lat: 13.7429, lng: 100.6002 },
    arlHuaMak: { name: "ARL Hua Mak", line: "Airport Rail Link", lat: 13.7380, lng: 100.6454 },
    arlBanThapChang: { name: "ARL Ban Thap Chang", line: "Airport Rail Link", lat: 13.7328, lng: 100.6910 },
    arlLatKrabang: { name: "ARL Lat Krabang", line: "Airport Rail Link", lat: 13.7277, lng: 100.7487 },
    arlSuvarnabhumi: { name: "ARL Suvarnabhumi", line: "Airport Rail Link", lat: 13.6981, lng: 100.7520 },
    brtSathorn: { name: "BRT Sathorn", line: "BRT", lat: 13.7236, lng: 100.5292 },
    brtAkhanSongkhro: { name: "BRT Akhan Songkhro", line: "BRT", lat: 13.7140, lng: 100.5282 },
    brtWatDan: { name: "BRT Wat Dan", line: "BRT", lat: 13.7048, lng: 100.5302 },
    brtWatPariwat: { name: "BRT Wat Pariwat", line: "BRT", lat: 13.6967, lng: 100.5341 },
    brtRamaIII: { name: "BRT Rama III", line: "BRT", lat: 13.6908, lng: 100.5420 },
    brtNaraRam3: { name: "BRT Nara Ram 3", line: "BRT", lat: 13.6837, lng: 100.5466 },
    brtWatDokmai: { name: "BRT Wat Dokmai", line: "BRT", lat: 13.6778, lng: 100.5531 }
  },
  edges: [
    ["btsKhuKhot", "btsYaekKorPorAor", "bts"],
    ["btsYaekKorPorAor", "btsRoyalThaiAirForceMuseum", "bts"],
    ["btsRoyalThaiAirForceMuseum", "btsBhumibolAdulyadejHospital", "bts"],
    ["btsBhumibolAdulyadejHospital", "btsSaphanMai", "bts"],
    ["btsSaphanMai", "btsSaiYud", "bts"],
    ["btsSaiYud", "btsPhahonYothin59", "bts"],
    ["btsPhahonYothin59", "btsWatPhraSriMahathat", "bts"],
    ["btsWatPhraSriMahathat", "bts11thInfantryRegiment", "bts"],
    ["bts11thInfantryRegiment", "btsBangBua", "bts"],
    ["btsBangBua", "btsRoyalForestDepartment", "bts"],
    ["btsRoyalForestDepartment", "btsKasetsartUniversity", "bts"],
    ["btsKasetsartUniversity", "btsSenaNikhom", "bts"],
    ["btsSenaNikhom", "btsRatchayothin", "bts"],
    ["btsRatchayothin", "btsPhahonYothin24", "bts"],
    ["btsPhahonYothin24", "btsHaYaekLatPhrao", "bts"],
    ["btsHaYaekLatPhrao", "btsMoChit", "bts"],
    ["btsPhromPhong", "btsAsok", "bts"],
    ["btsAsok", "btsNana", "bts"],
    ["btsNana", "btsPhloenChit", "bts"],
    ["btsPhloenChit", "btsChitLom", "bts"],
    ["btsChitLom", "btsSiam", "bts"],
    ["btsSiam", "btsRatchathewi", "bts"],
    ["btsRatchathewi", "btsPhayaThai", "bts"],
    ["btsSiam", "btsNationalStadium", "bts"],
    ["btsSiam", "btsRatchadamri", "bts"],
    ["btsRatchadamri", "btsSalaDaeng", "bts"],
    ["btsSalaDaeng", "btsChongNonsi", "bts"],
    ["btsChongNonsi", "btsSaintLouis", "bts"],
    ["btsSaintLouis", "btsSurasak", "bts"],
    ["btsSurasak", "btsSaphanTaksin", "bts"],
    ["btsSaphanTaksin", "btsKrungThonBuri", "bts"],
    ["btsKrungThonBuri", "btsWongwianYai", "bts"],
    ["btsWongwianYai", "btsPhoNimit", "bts"],
    ["btsPhoNimit", "btsTalatPhlu", "bts"],
    ["btsTalatPhlu", "btsWutthakat", "bts"],
    ["btsWutthakat", "btsBangWa", "bts"],
    ["btsKrungThonBuri", "goldCharoenNakhon", "bts"],
    ["goldCharoenNakhon", "goldKhlongSan", "bts"],
    ["btsMoChit", "mrtChatuchakPark", "transfer"],
    ["btsAsok", "mrtSukhumvit", "transfer"],
    ["btsSalaDaeng", "mrtSilom", "transfer"],
    ["mrtSukhumvit", "mrtPhetchaburi", "mrt"],
    ["mrtPhetchaburi", "mrtPhraRam9", "mrt"],
    ["mrtPhraRam9", "mrtThailandCulturalCentre", "mrt"],
    ["mrtThailandCulturalCentre", "mrtChatuchakPark", "mrt"],
    ["mrtChatuchakPark", "mrtPhahonYothin", "mrt"],
    ["mrtSukhumvit", "mrtSilom", "mrt"],
    ["mrtSilom", "mrtSamYan", "mrt"],
    ["mrtSamYan", "mrtHuaLamphong", "mrt"],
    ["btsPhayaThai", "arlPhayaThai", "transfer"],
    ["mrtPhetchaburi", "arlMakkasan", "transfer"],
    ["arlPhayaThai", "arlRatchaprarop", "arl"],
    ["arlRatchaprarop", "arlMakkasan", "arl"],
    ["arlMakkasan", "arlRamkhamhaeng", "arl"],
    ["arlRamkhamhaeng", "arlHuaMak", "arl"],
    ["arlHuaMak", "arlBanThapChang", "arl"],
    ["arlBanThapChang", "arlLatKrabang", "arl"],
    ["arlLatKrabang", "arlSuvarnabhumi", "arl"],
    ["btsChongNonsi", "brtSathorn", "transfer"],
    ["brtSathorn", "brtAkhanSongkhro", "brt"],
    ["brtAkhanSongkhro", "brtWatDan", "brt"],
    ["brtWatDan", "brtWatPariwat", "brt"],
    ["brtWatPariwat", "brtRamaIII", "brt"],
    ["brtRamaIII", "brtNaraRam3", "brt"],
    ["brtNaraRam3", "brtWatDokmai", "brt"]
  ],
  places: [
    { match: /bang wa|บางหว้า/i, bts: "btsBangWa", mrt: "mrtHuaLamphong", btsWalkKm: 0.1, mrtWalkKm: 9.8 },
    { match: /talat phlu|ตลาดพลู/i, bts: "btsTalatPhlu", btsWalkKm: 0.1 },
    { match: /krung thon buri|กรุงธนบุรี/i, bts: "btsKrungThonBuri", btsWalkKm: 0.1 },
    { match: /charoen nakhon|เจริญนคร|iconsiam/i, bts: "goldCharoenNakhon", btsWalkKm: 0.2 },
    { match: /khlong san|คลองสาน/i, bts: "goldKhlongSan", btsWalkKm: 0.2 },
    { match: /emquartier|emporium|phrom phong|พร้อมพงษ์/i, bts: "btsPhromPhong", mrt: "mrtSukhumvit", arl: "arlMakkasan", btsWalkKm: 0.1, mrtWalkKm: 0.8, arlWalkKm: 2.7 },
    { match: /terminal 21|asok|อโศก|sukhumvit/i, bts: "btsAsok", mrt: "mrtSukhumvit", arl: "arlMakkasan", btsWalkKm: 0.1, mrtWalkKm: 0.1, arlWalkKm: 1.5 },
    { match: /siam paragon|siam|สยาม/i, bts: "btsSiam", mrt: "mrtSamYan", arl: "arlRatchaprarop", btsWalkKm: 0.1, mrtWalkKm: 1.2, arlWalkKm: 1.4 },
    { match: /central world|chit lom|ชิดลม/i, bts: "btsChitLom", mrt: "mrtSukhumvit", arl: "arlRatchaprarop", btsWalkKm: 0.2, mrtWalkKm: 1.1, arlWalkKm: 0.8 },
    { match: /silom|สีลม/i, bts: "btsSalaDaeng", mrt: "mrtSilom", btsWalkKm: 0.1, mrtWalkKm: 0.1 },
    { match: /sam yan|สามย่าน/i, bts: "btsSalaDaeng", mrt: "mrtSamYan", btsWalkKm: 0.7, mrtWalkKm: 0.1 },
    { match: /chatuchak|mo chit|หมอชิต|จตุจักร/i, bts: "btsMoChit", mrt: "mrtChatuchakPark", btsWalkKm: 0.1, mrtWalkKm: 0.1 },
    { match: /chong nonsi|สาทร|sathorn/i, bts: "btsChongNonsi", brt: "brtSathorn", btsWalkKm: 0.1, brtWalkKm: 0.1 },
    { match: /phaya thai|พญาไท/i, bts: "btsPhayaThai", arl: "arlPhayaThai", btsWalkKm: 0.1, arlWalkKm: 0.1 },
    { match: /makkasan|มักกะสัน/i, mrt: "mrtPhetchaburi", arl: "arlMakkasan", mrtWalkKm: 0.2, arlWalkKm: 0.1 },
    { match: /suvarnabhumi|airport|bkk|สุวรรณภูมิ/i, arl: "arlSuvarnabhumi", bts: "btsPhayaThai", mrt: "mrtPhetchaburi", arlWalkKm: 0.2, btsWalkKm: 26, mrtWalkKm: 23 },
    { match: /hua lamphong|หัวลำโพง/i, bts: "btsNationalStadium", mrt: "mrtHuaLamphong", btsWalkKm: 2.6, mrtWalkKm: 0.1 },
    { match: /bang sue|บางซื่อ/i, bts: "btsMoChit", mrt: "mrtChatuchakPark", btsWalkKm: 4.8, mrtWalkKm: 3.9 }
  ]
};

const app = document.querySelector("#app");
const OPENROUTER_ENDPOINT = "/api/openrouter";
const OPENROUTER_MODEL = "google/gemma-4-31b-it:free";
const translations = {
  en: {
    menu: "Menu",
    tripPlanner: "Trip Planner",
    journeyPlanner: "Journey Planner",
    activity: "Activity",
    aiAgent: "AI Agent",
    budgetManage: "Budget Manage",
    healthCampaign: "Health Campaign",
    map: "Map",
    help: "Help",
    changeLanguage: "Change language",
    backToMenu: "Back to menu",
    premiumMember: "Premium Member",
    coins: "Coins",
    allSystemsOperational: "All Systems Operational",
    version: "ThaiTransit Version 2.4.0",
    prototypePages: "Prototype pages",
    origin: "Origin",
    destination: "Destination",
    currentLocation: "Current location",
    whereTo: "Where to?",
    estimateWithOpenRouter: "Calculate Route",
    searchSerpApi: "Search SerpApi",
    serpApiDestination: "SerpApi destination",
    serpApiRouteSource: "SerpApi route source",
    recommended: "Recommended",
    route: "Route",
    aiPick: "AI Pick",
    recommendedRoute: "Recommended Route",
    aiRecommendedRoute: "AI Recommended Route",
    alternative: "Alternative",
    journeyLegs: "Journey Leg-by-Leg",
    walkToStation: "Walk to station",
    walk: "walk",
    trainRoute: "Train route",
    walkToDestination: "Walk to destination",
    edit: "Edit",
    legReady: "LEG 1 • READY",
    startFrom: "Start from",
    located: "Located",
    aiSelected: "AI SELECTED",
    autoBooked: "AUTO-BOOKED",
    station: "Station",
    eta: "ETA",
    finalLeg: "FINAL LEG",
    arriveAt: "Arrive at",
    autonomous: "AUTONOMOUS",
    fit: "Fit",
    budgetImpact: "Budget Impact",
    distanceEstimate: "Estimated distance",
    routeCost: "Estimated route cost",
    totalDeduction: "Total route costs",
    authorize: "Authorize",
    routeSelection: "Route Selection",
    live: "Live",
    cheapest: "Cheapest",
    fastest: "Fastest",
    mostBalanced: "Most Balanced",
    routeSorting: "Route sorting",
    routeOptions: "Route options",
    networkStatus: "Network Status",
    networkNormal: "MRT operating normally. Heavy traffic on Sukhumvit.",
    select: "Select",
    confirm: "Confirm",
    thaiTransit: "ThaiTransit",
    liveMap: "Live Map",
    syncedRoute: "Current route is synced across rail, walk, and ride-share segments.",
    minuteShort: "min",
    kmShort: "km"
  },
  th: {
    menu: "เมนู",
    tripPlanner: "วางแผนทริป",
    journeyPlanner: "วางแผนการเดินทาง",
    activity: "กิจกรรม",
    aiAgent: "ผู้ช่วย AI",
    budgetManage: "จัดการงบ",
    healthCampaign: "แคมเปญสุขภาพ",
    map: "แผนที่",
    help: "ช่วยเหลือ",
    changeLanguage: "เปลี่ยนภาษา",
    backToMenu: "กลับไปเมนู",
    premiumMember: "สมาชิกพรีเมียม",
    coins: "เหรียญ",
    allSystemsOperational: "ระบบทั้งหมดพร้อมใช้งาน",
    version: "ThaiTransit เวอร์ชัน 2.4.0",
    prototypePages: "หน้าต้นแบบ",
    origin: "ต้นทาง",
    destination: "ปลายทาง",
    currentLocation: "ตำแหน่งปัจจุบัน",
    whereTo: "จะไปที่ไหน?",
    estimateWithOpenRouter: "คำนวณเส้นทาง",
    searchSerpApi: "ค้นหา SerpApi",
    serpApiDestination: "ปลายทางจาก SerpApi",
    serpApiRouteSource: "แหล่งข้อมูลเส้นทาง SerpApi",
    recommended: "แนะนำ",
    route: "เส้นทาง",
    aiPick: "AI เลือก",
    recommendedRoute: "เส้นทางแนะนำ",
    aiRecommendedRoute: "เส้นทางที่ AI แนะนำ",
    alternative: "ทางเลือก",
    journeyLegs: "ขั้นตอนการเดินทาง",
    walkToStation: "เดินไปสถานี",
    walk: "เดิน",
    trainRoute: "เส้นทางรถไฟฟ้า",
    walkToDestination: "เดินไปปลายทาง",
    edit: "แก้ไข",
    legReady: "ช่วงที่ 1 • พร้อม",
    startFrom: "เริ่มจาก",
    located: "พบตำแหน่งแล้ว",
    aiSelected: "AI เลือกแล้ว",
    autoBooked: "จองอัตโนมัติ",
    station: "สถานี",
    eta: "เวลาถึง",
    finalLeg: "ช่วงสุดท้าย",
    arriveAt: "ถึง",
    autonomous: "อัตโนมัติ",
    fit: "เหมาะสม",
    budgetImpact: "ผลกระทบต่องบ",
    distanceEstimate: "ระยะทางโดยประมาณ",
    routeCost: "ค่าเดินทางโดยประมาณ",
    totalDeduction: "ค่าเส้นทางทั้งหมด",
    authorize: "ยืนยัน",
    routeSelection: "เลือกเส้นทาง",
    live: "สด",
    cheapest: "ถูกที่สุด",
    fastest: "เร็วที่สุด",
    mostBalanced: "สมดุลที่สุด",
    routeSorting: "การเรียงเส้นทาง",
    routeOptions: "ตัวเลือกเส้นทาง",
    networkStatus: "สถานะเครือข่าย",
    networkNormal: "MRT ให้บริการปกติ การจราจรหนาแน่นบนสุขุมวิท",
    select: "เลือก",
    confirm: "ยืนยัน",
    thaiTransit: "ThaiTransit",
    liveMap: "แผนที่สด",
    syncedRoute: "เส้นทางปัจจุบันซิงก์ทั้งรถไฟ เดิน และเรียกรถ",
    minuteShort: "นาที",
    kmShort: "กม."
  }
};
let activeScreen = "menu";
let currentLanguage = "en";
let routeMode = "balanced";
let selectedRoute = "mrt";
let shouldUseSelectedRouteRecommendation = false;
let mapsStatus = "SerpApi map search ready";
let openRouterStatus = "OpenRouter is ready for route reasoning.";
let openRouterInsight = "Tap OpenRouter to estimate route distance, time, and cost with the LLM.";
let openRouterMessages = [];
let llmRouteEstimates = null;
let llmRouteKey = "";
let btsFareEstimate = null;
let btsFareRequestKey = "";
let btsFareLoading = false;
let serpApiPlaceResult = null;
let journeyLeafletMap = null;
let journeyRouteLayer = null;
let journeyMapRenderId = 0;
let apiRouteDistanceKm = null;
let apiRouteDurationMinutes = null;
let apiRouteKey = "";
let journeyInputs = {
  origin: "EmQuartier",
  destination: "Siam Paragon",
  timeWeight: 0.55,
  costWeight: 0.45
};

function iconButton(label, iconClass, target = "menu") {
  return `<button class="icon-button" type="button" data-go="${target}" aria-label="${label}"><span class="${iconClass}" aria-hidden="true"></span></button>`;
}

function t(key) {
  return translations[currentLanguage]?.[key] || translations.en[key] || key;
}

function localizeScreenTitle(id) {
  const titleKeys = {
    menu: "menu",
    trip: "routeSelection",
    journey: "journeyPlanner",
    activity: "activity",
    agent: "aiAgent",
    budget: "budgetManage",
    health: "healthCampaign",
    map: "map",
    help: "help"
  };
  return t(titleKeys[id] || id);
}

function topbar(title, options = {}) {
  const nextLanguage = currentLanguage === "en" ? "TH" : "EN";
  const backTarget = options.backTarget || "menu";
  const left = options.back ? iconButton(t("backToMenu"), "back-icon", backTarget) : `<strong class="${title === t("menu") ? "title" : "brand"}">${title}</strong>`;
  const languageButton = `<button class="lang-button" type="button" data-change-language aria-label="${t("changeLanguage")}"><span class="globe" aria-hidden="true"></span>${nextLanguage}</button>`;
  const right = options.back
    ? `<div class="top-actions"><strong class="brand">ThaiTransit</strong>${languageButton}</div>`
    : `<div class="top-actions">${languageButton}</div>`;

  return `<header class="topbar">${left}${right}</header>`;
}

function money(value) {
  return `฿${Math.round(value).toLocaleString("en-US")}`;
}

function clampFare(value, min, max) {
  const numeric = Math.round(Number(value) || min);
  return Math.min(max, Math.max(min, numeric));
}

function estimateBangkokFare(routeId, distanceKm, minutes) {
  const distance = Math.max(0.8, Number(distanceKm) || 0.8);
  const duration = Math.max(1, Number(minutes) || 1);

  if (routeId === "mrt") {
    const rule = bangkokFareRules.mrt;
    const stations = Math.max(1, Math.round(distance / rule.stationKm));
    return clampFare(rule.min + (stations - 1) * rule.perStation, rule.min, rule.max);
  }

  if (routeId === "bts") {
    const rule = bangkokFareRules.bts;
    return clampFare(rule.min + distance * rule.perKm, rule.min, rule.max);
  }

  if (routeId === "brt") {
    return bangkokFareRules.brt.min;
  }

  if (routeId === "arl") {
    const rule = bangkokFareRules.arl;
    const stations = Math.max(1, Math.round(distance / 3.8));
    return clampFare(rule.min + (stations - 1) * rule.perStation, rule.min, rule.max);
  }

  const rule = bangkokFareRules[routeId] || bangkokFareRules.grab;
  return clampFare(rule.base + distance * rule.perKm + duration * rule.perMinute, rule.min, rule.max);
}

function buildTrainAdjacency() {
  const graph = {};
  trainMapReference.edges.forEach(([from, to, type]) => {
    graph[from] = graph[from] || [];
    graph[to] = graph[to] || [];
    graph[from].push({ id: to, type });
    graph[to].push({ id: from, type });
  });
  return graph;
}

const trainGraph = buildTrainAdjacency();

function calculateGeoDistanceKm(a, b) {
  if (!a || !b) return null;
  const toRad = (value) => (value * Math.PI) / 180;
  const earthKm = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return earthKm * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function findNearestStationByCoordinate(coord, mode) {
  if (!coord) return null;
  const stationPrefix = mode === "mrt"
    ? "mrt"
    : mode === "arl"
      ? "arl"
      : mode === "brt"
        ? "brt"
        : "bts";
  const candidates = Object.entries(trainMapReference.stations)
    .filter(([stationId]) => stationId.startsWith(stationPrefix))
    .map(([stationId, station]) => ({
      station: stationId,
      walkKm: calculateGeoDistanceKm(coord, station)
    }))
    .filter((entry) => Number.isFinite(entry.walkKm))
    .sort((a, b) => a.walkKm - b.walkKm);

  if (!candidates.length) return null;
  return {
    station: candidates[0].station,
    walkKm: Number(Math.max(0.1, candidates[0].walkKm * 1.18).toFixed(1))
  };
}

function findNearestTrainAccess(place, mode, coordinate = null) {
  const coordinateAccess = findNearestStationByCoordinate(coordinate, mode);
  if (coordinateAccess) return coordinateAccess;

  const normalized = String(place || "").trim();
  const match = trainMapReference.places.find((entry) => entry.match.test(normalized));
  if (match?.[mode]) {
    return {
      station: match[mode],
      walkKm: Number(match[`${mode}WalkKm`]) || 0.2
    };
  }
  if (match?.bts) return { station: match.bts, walkKm: Number(match.btsWalkKm) || 0.2 };
  if (match?.mrt) return { station: match.mrt, walkKm: Number(match.mrtWalkKm) || 0.2 };
  return {
    station: mode === "mrt" ? "mrtSukhumvit" : mode === "arl" ? "arlMakkasan" : mode === "brt" ? "brtSathorn" : "btsPhromPhong",
    walkKm: 0.6
  };
}

function isAllowedTrainEdge(routeId, edgeType) {
  if (routeId === "bts") return edgeType === "bts";
  if (routeId === "mrt") return edgeType === "mrt" || edgeType === "transfer" || edgeType === "bts";
  if (routeId === "brt") return edgeType === "brt" || edgeType === "transfer" || edgeType === "bts";
  if (routeId === "arl") return edgeType === "arl" || edgeType === "transfer" || edgeType === "bts" || edgeType === "mrt";
  return false;
}

function findTrainPath(start, end, routeId) {
  const queue = [{ id: start, path: [start], edgeTypes: [] }];
  const visited = new Set([start]);

  while (queue.length) {
    const current = queue.shift();
    if (current.id === end) return current;

    (trainGraph[current.id] || []).forEach((edge) => {
      if (visited.has(edge.id) || !isAllowedTrainEdge(routeId, edge.type)) return;
      visited.add(edge.id);
      queue.push({
        id: edge.id,
        path: [...current.path, edge.id],
        edgeTypes: [...current.edgeTypes, edge.type]
      });
    });
  }

  return null;
}

function calculateRailFare(routeId, edgeTypes) {
  const btsHops = edgeTypes.filter((type) => type === "bts").length;
  const mrtHops = edgeTypes.filter((type) => type === "mrt").length;
  const transfers = edgeTypes.filter((type) => type === "transfer").length;
  let fare = 0;

  if (btsHops) fare += clampFare(16 + btsHops * 4, bangkokFareRules.bts.min, bangkokFareRules.bts.max);
  if (mrtHops) fare += clampFare(17 + Math.max(0, mrtHops - 1) * 2, bangkokFareRules.mrt.min, bangkokFareRules.mrt.max);
  const brtHops = edgeTypes.filter((type) => type === "brt").length;
  if (brtHops) fare += bangkokFareRules.brt.min;
  const arlHops = edgeTypes.filter((type) => type === "arl").length;
  if (arlHops) fare += clampFare(15 + Math.max(0, arlHops - 1) * 5, bangkokFareRules.arl.min, bangkokFareRules.arl.max);
  if (routeId === "mrt" && btsHops && mrtHops) fare = Math.max(fare - 4, bangkokFareRules.mrt.min);
  return Math.round(fare + transfers * 0);
}

function getTrainMapRoute(routeId, origin, destination) {
  if (!["bts", "mrt", "arl", "brt"].includes(routeId)) return null;
  const mode = routeId === "mrt" ? "mrt" : routeId === "arl" ? "arl" : routeId === "brt" ? "brt" : "bts";
  const originCoordinate = getPlaceCoordinate(origin, -0.01);
  const destinationCoordinate = getSerpApiCoordinate(serpApiPlaceResult) || getPlaceCoordinate(destination, 0.01);
  const startAccess = findNearestTrainAccess(origin, mode, originCoordinate);
  const endAccess = findNearestTrainAccess(destination, mode, destinationCoordinate);
  const route = findTrainPath(startAccess.station, endAccess.station, routeId);
  if (!route) return null;

  const stationNames = route.path.map((stationId) => trainMapReference.stations[stationId]?.name || stationId);
  const railHops = route.edgeTypes.filter((type) => type !== "transfer").length;
  const transfers = route.edgeTypes.filter((type) => type === "transfer").length;
  const walkKm = startAccess.walkKm + endAccess.walkKm;
  const walkMinutes = Math.round(walkKm * 12);
  const railMinutes = route.edgeTypes.reduce((sum, type) => sum + (type === "arl" ? 5 : type === "brt" ? 4 : type === "transfer" ? 5 : 3), 0);
  const railDistanceKm = route.path.slice(1).reduce((sum, stationId, index) => {
    const previous = trainMapReference.stations[route.path[index]];
    const current = trainMapReference.stations[stationId];
    return sum + (calculateGeoDistanceKm(previous, current) || 0);
  }, 0);
  const minutes = Math.max(8, railMinutes + walkMinutes + 6);
  const distanceKm = Number(Math.max(1, railDistanceKm + walkKm).toFixed(1));
  const cost = calculateRailFare(routeId, route.edgeTypes);
  const destinationSource = getSerpApiCoordinate(serpApiPlaceResult) ? "API destination" : "destination text";

  return {
    cost,
    distanceKm,
    minutes,
    walkKm,
    railHops,
    transfers,
    stationIds: route.path,
    startWalkKm: startAccess.walkKm,
    endWalkKm: endAccess.walkKm,
    station: stationNames[0],
    destinationStation: stationNames[stationNames.length - 1],
    next: stationNames.length > 1 ? `${stationNames[0]} → ${stationNames[stationNames.length - 1]}` : stationNames[0],
    detail: `${railHops} station hops${transfers ? `, ${transfers} transfer` : ""}, ${walkKm.toFixed(1)} km walk using ${destinationSource} + Bangkok train map`,
    source: "BTS route map reference + Bangkok rail map + fare rules"
  };
}

function normalizeLlmFare(routeId, cost) {
  const rule = bangkokFareRules[routeId];
  if (!rule || !Number(cost)) return null;
  return clampFare(cost, rule.min, rule.max);
}

function getRouteSourceIds(routeId) {
  if (routeId === "bts") {
    return ["osmThailand", "geofabrik", "openGovernment", "thaiGdc", "bangkokOpenData"];
  }

  if (routeId === "brt") {
    return ["osmThailand", "geofabrik", "openGovernment", "thaiGdc", "bangkokOpenData", "bangkokFlood"];
  }

  if (routeId === "mrt" || routeId === "arl") {
    return ["osmThailand", "geofabrik", "openGovernment", "thaiGdc", "bangkokOpenData"];
  }

  return ["osmThailand", "geofabrik", "bangkokOpenData", "bangkokFlood", "tmd", "thaiwater", "hydroInstitute", "air4thai"];
}

function formatRouteSourceLabel(routeId, options = {}) {
  const { includesBtsFareApi = false, usesRouteGeometry = false, usesLlm = false } = options;
  const names = getRouteSourceIds(routeId)
    .map((id) => routeSourceCatalog[id]?.name)
    .filter(Boolean);

  if (usesRouteGeometry && isRailRoute(routeId)) names.unshift("BTS SkyTrain route map reference");
  if (includesBtsFareApi) names.push("BTS fare API");
  if (usesRouteGeometry) names.push("OpenStreetMap route geometry");
  if (usesLlm) names.push("OpenRouter");

  return [...new Set(names)].join(" + ");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatScore(value) {
  return value.toFixed(3);
}

function clampWeight(value) {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return 0;
  return Math.min(1, Math.max(0, numeric));
}

function getLocationFactor(origin, destination) {
  const text = `${origin.trim()} ${destination.trim()}`.toLowerCase();
  const charTotal = [...text].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return 0.88 + (charTotal % 31) / 100;
}

function getRouteApiKey(origin = journeyInputs.origin, destination = journeyInputs.destination) {
  return `${origin.trim().toLowerCase()}::${destination.trim().toLowerCase()}`;
}

function getApiRouteMetrics(origin, destination) {
  if (apiRouteKey !== getRouteApiKey(origin, destination)) return null;
  if (!apiRouteDistanceKm) return null;
  return {
    distanceKm: apiRouteDistanceKm,
    minutes: apiRouteDurationMinutes
  };
}

function getLlmRouteEstimate(routeId, origin, destination) {
  if (llmRouteKey !== getRouteApiKey(origin, destination)) return null;
  return llmRouteEstimates?.[routeId] || null;
}

function resetApiRouteMetrics() {
  apiRouteDistanceKm = null;
  apiRouteDurationMinutes = null;
  apiRouteKey = "";
}

function resetLlmRouteEstimates() {
  llmRouteEstimates = null;
  llmRouteKey = "";
}

function resetBtsFareEstimate() {
  btsFareEstimate = null;
  btsFareRequestKey = "";
}

function isRideRoute(routeId) {
  return routeId === "grab" || routeId === "grabcar";
}

function isRailRoute(routeId) {
  return routeId === "bts" || routeId === "mrt" || routeId === "arl" || routeId === "brt";
}

function getWeightedRoutes() {
  const origin = journeyInputs.origin.trim() || "Current location";
  const destination = journeyInputs.destination.trim() || "Destination";
  const locationFactor = getLocationFactor(origin, destination);
  const timeWeight = clampWeight(journeyInputs.timeWeight);
  const costWeight = clampWeight(journeyInputs.costWeight);
  const apiMetrics = getApiRouteMetrics(origin, destination);

  const measured = routeProfiles.map((route, index) => {
    const estimate = getLlmRouteEstimate(route.id, origin, destination);
    const trainMapRoute = getTrainMapRoute(route.id, origin, destination);
    const llmDistanceKm = Number(estimate?.distanceKm) > 0 ? Number(estimate.distanceKm) : null;
    const fallbackMinutes = Math.round(route.baseMinutes * locationFactor + index * 2);
    const minutes = trainMapRoute?.minutes || (isRideRoute(route.id) && apiMetrics?.minutes
      ? apiMetrics.minutes
      : estimate?.minutes || fallbackMinutes);
    const distanceKm = trainMapRoute?.distanceKm || llmDistanceKm || apiMetrics?.distanceKm || Number((minutes * (isRideRoute(route.id) ? 0.55 : 0.42)).toFixed(1));
    const llmFare = normalizeLlmFare(route.id, estimate?.cost);
    const btsApiFare = route.id === "bts" && btsFareEstimate?.routeKey === getRouteApiKey(origin, destination)
      ? Number(btsFareEstimate.fare)
      : null;
    const cost = llmFare || btsApiFare || trainMapRoute?.cost || estimateBangkokFare(route.id, distanceKm, minutes);
    const source = estimate
      ? formatRouteSourceLabel(route.id, {
          usesLlm: true,
          includesBtsFareApi: Boolean(btsApiFare),
          usesRouteGeometry: Boolean(trainMapRoute || apiMetrics)
        })
      : btsApiFare
        ? formatRouteSourceLabel(route.id, { includesBtsFareApi: true, usesRouteGeometry: true })
        : trainMapRoute
          ? formatRouteSourceLabel(route.id, { usesRouteGeometry: true })
          : apiMetrics
            ? formatRouteSourceLabel(route.id, { usesRouteGeometry: true })
            : formatRouteSourceLabel(route.id);
    return {
      ...route,
      minutes,
      cost,
      distanceKm,
      source,
      walkKm: trainMapRoute?.walkKm || 0,
      railHops: trainMapRoute?.railHops || 0,
      transfers: trainMapRoute?.transfers || 0,
      stationIds: trainMapRoute?.stationIds || [],
      startWalkKm: trainMapRoute?.startWalkKm || 0,
      endWalkKm: trainMapRoute?.endWalkKm || 0,
      station: trainMapRoute?.station || route.station,
      destinationStation: trainMapRoute?.destinationStation || route.station,
      next: trainMapRoute?.next || route.next,
      detail: trainMapRoute?.detail || route.detail
    };
  });

  const longestRouteTime = Math.max(...measured.map((route) => route.minutes));
  const highestRouteCost = Math.max(...measured.map((route) => route.cost));

  return measured
    .map((route) => {
      const normalizedTime = route.minutes / longestRouteTime;
      const normalizedCost = route.cost / highestRouteCost;
      const walkingPenalty = Math.max(0, Number(route.walkKm || 0) - 0.8) * 0.18;
      const score = normalizedTime * timeWeight + normalizedCost * costWeight + walkingPenalty;

      return {
        ...route,
        normalizedTime,
        normalizedCost,
        walkingPenalty,
        score,
        origin,
        destination
      };
    })
    .sort((a, b) => {
      if (shouldUseSelectedRouteRecommendation && selectedRoute && a.id !== b.id) {
        if (a.id === selectedRoute) return -1;
        if (b.id === selectedRoute) return 1;
      }

      if (shouldUseSelectedRouteRecommendation && routeMode === "fastest") return a.minutes - b.minutes || a.cost - b.cost;
      if (shouldUseSelectedRouteRecommendation && routeMode === "cheapest") return a.cost - b.cost || a.minutes - b.minutes;
      if (shouldUseSelectedRouteRecommendation && routeMode === "balanced") return a.score - b.score || a.cost - b.cost;
      return a.score - b.score;
    });
}

function calculateTotalRouteCost(route) {
  const fare = Math.max(0, Number(route.cost) || 0);
  if (isRideRoute(route.id)) {
    const bookingFee = route.id === "grab" ? 20 : 10;
    return Math.round(fare + bookingFee);
  }

  return Math.round(fare);
}

function getTotalRouteCostNote(route) {
  if (route.id === "grab") return "Premium fare + ฿20 booking fee";
  if (route.id === "grabcar") return "Standard fare + ฿10 booking fee";
  return "Fare only";
}

function calculateRouteValueScore(route) {
  const fare = calculateTotalRouteCost(route);
  const walkKm = Math.max(0, Number(route.walkKm) || 0);
  const longWalkPenalty = Math.max(0, walkKm - 0.8) * 35;
  const transferPenalty = Math.max(0, Number(route.transfers) || 0) * 8;
  return fare + longWalkPenalty + transferPenalty;
}

function getBestJourneyRoute() {
  return getWeightedRoutes()[0];
}

function getMapsUrl() {
  const params = new URLSearchParams({
    ...SERPAPI_MAP_PARAMS,
    q: journeyInputs.destination.trim() || SERPAPI_MAP_PARAMS.q
  });

  return `${SERPAPI_ENDPOINT}?${params.toString()}`;
}

function normalizeSerpApiResults(results) {
  if (Array.isArray(results.local_results) && results.local_results.length) {
    return results.local_results;
  }

  if (results.place_results) {
    const place = results.place_results;
    const nestedPlaces = Array.isArray(place.at_this_place?.places) ? place.at_this_place.places : [];
    return [place, ...nestedPlaces];
  }

  return [];
}

function getSerpApiCoordinate(result) {
  const coordinates = result?.gps_coordinates;
  if (!coordinates) return null;
  const lat = Number(coordinates.latitude);
  const lng = Number(coordinates.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

function getJourneyMapData() {
  const origin = getPlaceCoordinate(journeyInputs.origin, -0.01);
  const destination = getSerpApiCoordinate(serpApiPlaceResult) || getPlaceCoordinate(journeyInputs.destination, 0.01);

  return {
    origin,
    destination,
    destinationTitle: serpApiPlaceResult?.title || serpApiPlaceResult?.name || journeyInputs.destination,
    destinationType: Array.isArray(serpApiPlaceResult?.type) ? serpApiPlaceResult.type.join(", ") : serpApiPlaceResult?.type || "SerpApi place data"
  };
}

function updateMapStatusDom() {
  const status = document.querySelector(".location-card .api-status");
  if (status) status.textContent = mapsStatus;
}

function leafletNodeIcon(label, className) {
  const iconSvg = className === "origin-node"
    ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12.2a4.1 4.1 0 1 0 0-8.2 4.1 4.1 0 0 0 0 8.2Z"/><path d="M4.8 20.4c1.1-4 3.6-6.1 7.2-6.1s6.1 2.1 7.2 6.1"/></svg>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.6"/></svg>`;
  return L.divIcon({
    className: `leaflet-route-node ${className}`,
    html: `<span aria-label="${label}">${iconSvg}</span>`,
    iconSize: [42, 42],
    iconAnchor: [21, 21]
  });
}

async function getRoadRoute(origin, destination) {
  const url = `${OSRM_ROUTE_ENDPOINT}/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
  const response = await fetch(url);
  const data = await response.json();
  const route = data.routes?.[0];
  if (!response.ok || !route?.geometry?.coordinates?.length) {
    throw new Error(data.message || `OSRM route failed: ${response.status}`);
  }

  return {
    distanceMeters: route.distance,
    durationSeconds: route.duration,
    path: route.geometry.coordinates.map(([lng, lat]) => [lat, lng])
  };
}

function getDisplayedMapRoute() {
  if (activeScreen === "trip") {
    const routes = sortedTripRoutes();
    return shouldUseSelectedRouteRecommendation ? getSelectedTripRoute(routes) : routes[0] || getWeightedRoutes()[0];
  }
  if (shouldUseSelectedRouteRecommendation) return getWeightedRoutes()[0];
  return sortedTripRoutes()[0] || getWeightedRoutes()[0];
}

function getRailMapPath(route, origin, destination) {
  if (!route?.stationIds?.length) return null;
  const stationPath = route.stationIds
    .map((stationId) => trainMapReference.stations[stationId])
    .filter((station) => Number.isFinite(station?.lat) && Number.isFinite(station?.lng))
    .map((station) => [station.lat, station.lng]);
  if (!stationPath.length) return null;

  return [
    [origin.lat, origin.lng],
    ...stationPath,
    [destination.lat, destination.lng]
  ];
}

async function renderInteractiveJourneyMap() {
  const renderId = ++journeyMapRenderId;
  const mapElement = document.querySelector("#journeyInteractiveMap");
  if (!mapElement || (activeScreen !== "journey" && activeScreen !== "trip")) return;

  if (!window.L) {
    mapsStatus = "Interactive map library is still loading.";
    updateMapStatusDom();
    return;
  }

  const { origin, destination, destinationTitle } = getJourneyMapData();
  if (journeyLeafletMap) {
    journeyLeafletMap.remove();
    journeyLeafletMap = null;
    journeyRouteLayer = null;
  }
  mapElement.replaceChildren();

  journeyLeafletMap = L.map(mapElement, {
    zoomControl: true,
    attributionControl: false
  });

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19
  }).addTo(journeyLeafletMap);

  const originMarker = L.marker([origin.lat, origin.lng], {
    icon: leafletNodeIcon("A", "origin-node")
  }).addTo(journeyLeafletMap);
  const destinationMarker = L.marker([destination.lat, destination.lng], {
    icon: leafletNodeIcon("B", "destination-node")
  }).addTo(journeyLeafletMap);

  originMarker.bindPopup(journeyInputs.origin);
  destinationMarker.bindPopup(destinationTitle);

  const displayedRoute = getDisplayedMapRoute();
  const railPath = isRailRoute(displayedRoute?.id) ? getRailMapPath(displayedRoute, origin, destination) : null;
  if (railPath) {
    const routeColor = displayedRoute.id === "bts" ? "#28a745" : displayedRoute.id === "arl" ? "#d71920" : displayedRoute.id === "brt" ? "#f0d000" : "#2454d6";
    journeyRouteLayer = L.polyline(railPath, {
      color: routeColor,
      opacity: 0.94,
      weight: 6,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(journeyLeafletMap);
    journeyLeafletMap.fitBounds(journeyRouteLayer.getBounds(), { padding: [34, 34] });
    mapsStatus = `Transit route map: ${displayedRoute.name} · ${displayedRoute.detail}`;
    window.setTimeout(() => journeyLeafletMap?.invalidateSize(), 80);
    updateMapStatusDom();
    return;
  }

  try {
    const route = await getRoadRoute(origin, destination);
    if (renderId !== journeyMapRenderId || !journeyLeafletMap) return;
    journeyRouteLayer = L.polyline(route.path, {
      color: "#007aff",
      opacity: 0.94,
      weight: 6,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(journeyLeafletMap);
    journeyLeafletMap.fitBounds(journeyRouteLayer.getBounds(), { padding: [34, 34] });

    const km = Number((route.distanceMeters / 1000).toFixed(1));
    const minutes = Math.max(1, Math.round(route.durationSeconds / 60));
    const nextRouteKey = getRouteApiKey();
    const metricsChanged = apiRouteDistanceKm !== km || apiRouteDurationMinutes !== minutes || apiRouteKey !== nextRouteKey;
    apiRouteDistanceKm = km;
    apiRouteDurationMinutes = minutes;
    apiRouteKey = nextRouteKey;
    mapsStatus = `Interactive routed map: ${km} km · ${minutes} min road path to ${destinationTitle}`;
    if (metricsChanged) {
      window.setTimeout(render, 0);
      return;
    }
  } catch (error) {
    if (renderId !== journeyMapRenderId || !journeyLeafletMap) return;
    journeyRouteLayer = L.polyline(
      [
        [origin.lat, origin.lng],
        [destination.lat, destination.lng]
      ],
      {
        color: "#007aff",
        dashArray: "8 8",
        opacity: 0.85,
        weight: 5
      }
    ).addTo(journeyLeafletMap);
    journeyLeafletMap.fitBounds(journeyRouteLayer.getBounds(), { padding: [34, 34] });
    mapsStatus = `Interactive map loaded; routed path unavailable: ${error.message}`;
  }

  window.setTimeout(() => journeyLeafletMap?.invalidateSize(), 80);
  updateMapStatusDom();
}

function getPlaceCoordinate(place, fallbackOffset = 0) {
  const knownPlaces = [
    ["emquartier", { lat: 13.7302, lng: 100.5696 }],
    ["phrom phong", { lat: 13.7305, lng: 100.5698 }],
    ["siam paragon", { lat: 13.7466, lng: 100.5347 }],
    ["siam", { lat: 13.7456, lng: 100.5347 }],
    ["asok", { lat: 13.737, lng: 100.5604 }],
    ["makkasan", { lat: 13.7510, lng: 100.5612 }],
    ["phaya thai", { lat: 13.7568, lng: 100.5337 }],
    ["suvarnabhumi", { lat: 13.6981, lng: 100.7520 }],
    ["airport", { lat: 13.6981, lng: 100.7520 }],
    ["chatuchak", { lat: 13.7999, lng: 100.5502 }],
    ["bang sue", { lat: 13.8036, lng: 100.5394 }],
    ["silom", { lat: 13.7286, lng: 100.5331 }],
    ["iconsiam", { lat: 13.7266, lng: 100.5104 }]
  ];
  const normalized = place.toLowerCase();
  const match = knownPlaces.find(([name]) => normalized.includes(name));
  if (match) return match[1];

  const charTotal = [...normalized].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return {
    lat: 13.7563 + ((charTotal % 18) - 9) / 100 + fallbackOffset,
    lng: 100.5018 + ((charTotal % 22) - 11) / 100 - fallbackOffset
  };
}

async function syncMapsEndpoint() {
  mapsStatus = `Searching SerpApi for ${journeyInputs.destination || SERPAPI_MAP_PARAMS.q}...`;
  render();
}

async function syncSerpApiEndpoint() {
  mapsStatus = `Searching SerpApi for ${journeyInputs.destination || SERPAPI_MAP_PARAMS.q}...`;
  render();

  try {
    const response = await fetch(getMapsUrl(), { method: "GET" });
    const results = await response.json();
    const localResults = normalizeSerpApiResults(results);
    const firstResult = localResults[0]?.title || localResults[0]?.name;
    serpApiPlaceResult = localResults[0] || null;

    mapsStatus = response.ok
      ? `SerpApi results: ${localResults.length}${firstResult ? ` · First: ${firstResult}` : ""}`
      : `SerpApi exception-style response: ${results.error || response.status}`;
  } catch (error) {
    mapsStatus = `SerpApi browser request blocked: ${error.message}. Use a backend proxy for live browser requests.`;
  }

  render();
}

async function syncBtsFareApi() {
  const routeKey = getRouteApiKey();
  if (btsFareLoading || btsFareRequestKey === routeKey) return;

  const btsRoute = getTrainMapRoute("bts", journeyInputs.origin, journeyInputs.destination);
  if (!btsRoute?.stationIds?.length) return;

  btsFareLoading = true;
  btsFareRequestKey = routeKey;

  const params = new URLSearchParams({
    origin: btsRoute.stationIds[0],
    destination: btsRoute.stationIds[btsRoute.stationIds.length - 1],
    hops: String(btsRoute.railHops)
  });

  try {
    const response = await fetch(`${BTS_FARE_ENDPOINT}?${params.toString()}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `BTS fare API returned ${response.status}`);
    btsFareEstimate = { ...data, routeKey };
  } catch (error) {
    btsFareEstimate = null;
  } finally {
    btsFareLoading = false;
    if (activeScreen === "trip" || activeScreen === "journey") render();
  }
}

function buildRouteReasoningPrompt() {
  const scoredRoutes = getWeightedRoutes();
  const bestRoute = scoredRoutes[0];
  const apiMetrics = getApiRouteMetrics(journeyInputs.origin, journeyInputs.destination);
  const allowedSources = Array.from(new Set(routeProfiles.flatMap((route) => getRouteSourceIds(route.id))))
    .map((id) => routeSourceCatalog[id]?.name)
    .filter(Boolean)
    .join(", ");
  const routeSummary = scoredRoutes
    .map(
      (route) =>
        `${route.name}: ${route.distanceKm} km, ${route.minutes} minutes, ${money(route.cost)}, source ${route.source}, normalized time ${formatScore(route.normalizedTime)}, normalized cost ${formatScore(route.normalizedCost)}, score ${formatScore(route.score)}`
    )
    .join("\n");

  return `You are ThaiTransit's route estimation assistant for Bangkok transit.
Estimate distance, travel time, and customer fare for each route option between the origin and destination.
Return ONLY valid JSON with this shape:
{
  "routes": [
    {"id":"mrt","distanceKm":0,"minutes":0,"cost":0},
    {"id":"bts","distanceKm":0,"minutes":0,"cost":0},
    {"id":"arl","distanceKm":0,"minutes":0,"cost":0},
    {"id":"brt","distanceKm":0,"minutes":0,"cost":0},
    {"id":"grabcar","distanceKm":0,"minutes":0,"cost":0},
    {"id":"grab","distanceKm":0,"minutes":0,"cost":0}
  ],
  "recommendation": "two concise sentences"
}

Origin: ${journeyInputs.origin}
Destination: ${journeyInputs.destination}
Route options: MRT Metro, BTS SkyTrain, Airport Rail Link, BRT, GrabCar, GrabCar Premium.
Treat the real-life public transport options as: BTS SkyTrain network, MRT Metro, Airport Rail Link, BRT, GrabCar, and GrabCar Premium.
Only use these source families for reasoning: ${allowedSources}.
Use Thai baht for cost. Use realistic Bangkok public transportation prices.
Fare rules to respect:
- MRT Blue Line adult fares are distance/station based and should stay between ฿17 and ฿45 for a single Blue Line trip.
- BTS Skytrain adult fares are distance based; use ฿16 as a low-end fare and cap ordinary single-trip estimates at ฿62.
- BRT uses a low flat-fare structure around ฿15.
- Airport Rail Link City Line fares should stay between ฿15 and ฿45.
- GrabCar is a normal standard car ride; estimate lower than Premium for the same route.
- GrabCar Premium is not public transport; estimate it separately from distance and travel time.
${apiMetrics ? `Route API road distance reference: ${apiMetrics.distanceKm} km; road duration reference: ${apiMetrics.minutes} minutes.` : "No live route API distance is available yet; infer distance from Bangkok geography and station spacing."}
Current route estimates for context:
Routes:
${routeSummary}
Selected route: ${bestRoute.name}`;
}

function buildOpenRouterUserMessage(isFollowUp = false) {
  if (isFollowUp) return "Are you sure? Think carefully and verify the route choice using the available route scores.";
  return buildRouteReasoningPrompt();
}

function parseOpenRouterEstimate(content) {
  if (!content) return null;
  const trimmed = content.trim();
  const jsonText = trimmed.startsWith("{")
    ? trimmed
    : trimmed.match(/\{[\s\S]*\}/)?.[0];
  if (!jsonText) return null;

  try {
    const parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed.routes)) return null;

    const estimates = {};
    parsed.routes.forEach((route) => {
      if (!route.id) return;
      estimates[route.id] = {
        distanceKm: Number(route.distanceKm) || 0,
        minutes: Math.max(1, Math.round(Number(route.minutes) || 0)),
        cost: Math.max(1, Math.round(Number(route.cost) || 0))
      };
    });

    return {
      estimates,
      recommendation: parsed.recommendation || "OpenRouter updated the route distance, time, and cost estimates."
    };
  } catch (error) {
    return null;
  }
}

function syncJourneyInputsFromForm() {
  const form = document.querySelector("#journeyForm");
  if (!form) return false;
  const previousKey = getRouteApiKey();
  const formData = new FormData(form);
  journeyInputs = {
    ...journeyInputs,
    origin: String(formData.get("origin") || "Current location"),
    destination: String(formData.get("destination") || "Destination")
  };
  return previousKey !== getRouteApiKey();
}

async function callOpenRouter(messages) {
  const response = await fetch(OPENROUTER_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages,
      reasoning: { enabled: true }
    })
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || data.error || `OpenRouter returned ${response.status}`);
  }

  return data.choices?.[0]?.message || {};
}

async function askOpenRouter() {
  if (activeScreen === "trip") {
    const routeChanged = syncJourneyInputsFromForm();
    resetLlmRouteEstimates();
    if (routeChanged) {
      resetApiRouteMetrics();
      resetBtsFareEstimate();
    }

    mapsStatus = routeMode === "fastest"
      ? "Finding fastest route with SerpApi destination and live route time..."
      : routeMode === "cheapest"
        ? "Finding cheapest route with train map, walking, and BTS fare API..."
        : "Finding most balanced route with map data, time, cost, and walking tradeoffs...";
    render();

    await syncSerpApiEndpoint();
    if (routeMode === "cheapest") await syncBtsFareApi();
    if (routeMode === "fastest") window.setTimeout(renderInteractiveJourneyMap, 0);
    render();
    return;
  }

  syncJourneyInputsFromForm();
  const requestedRouteKey = getRouteApiKey();
  openRouterStatus = "Asking OpenRouter for route estimates...";
  render();

  try {
    const userMessage = { role: "user", content: buildRouteReasoningPrompt() };
    const messages = [userMessage];
    const assistantMessage = await callOpenRouter(messages);

    openRouterMessages = [
      ...messages,
      {
        role: "assistant",
        content: assistantMessage.content,
        reasoning_details: assistantMessage.reasoning_details
      }
    ];
    const parsedEstimate = parseOpenRouterEstimate(assistantMessage.content);
    if (parsedEstimate) {
      llmRouteEstimates = parsedEstimate.estimates;
      llmRouteKey = requestedRouteKey;
      openRouterInsight = parsedEstimate.recommendation;
    } else {
      openRouterInsight = assistantMessage.content || "OpenRouter responded, but did not return message content.";
    }
    openRouterStatus = assistantMessage.reasoning_details
      ? `OpenRouter estimated distance, time, and cost; reasoning_details preserved`
      : `OpenRouter estimated distance, time, and cost`;
  } catch (error) {
    openRouterStatus = `OpenRouter unavailable: ${error.message}`;
    openRouterInsight = "Check the key, model availability, browser CORS, or move this call behind a backend proxy for production.";
  }

  render();
}

function renderMenu() {
  return `
    <section class="screen active" data-screen="menu">
      ${topbar(t("menu"))}
      <div class="content">
        <article class="profile-card">
          <div class="avatar"><img src="assets/profile.jpg" alt="William Kittipanuwat" /></div>
          <div>
            <h2>William<br />Kittipanuwat</h2>
            <p>${t("premiumMember")} •<br />1,250 ${t("coins")}</p>
          </div>
          <span class="chevron" aria-hidden="true"></span>
        </article>

        <nav class="nav-card" aria-label="${t("prototypePages")}">
          ${menuItems
            .map(
              ([id, labelKey, icon]) => `
                <button class="nav-item" type="button" data-go="${id}">
                  <span class="nav-icon">${icon}</span>
                  <strong>${t(labelKey)}</strong>
                  <span class="chevron" aria-hidden="true"></span>
                </button>`
            )
            .join("")}
        </nav>

        <footer class="footer">
          <p class="system-pill"><span class="dot"></span>${t("allSystemsOperational")}</p>
          <p class="footer-version">${t("version")}</p>
        </footer>
      </div>
    </section>
  `;
}

function renderLocationForm() {
  return `
    <form class="location-card" id="journeyForm">
      <div class="location-grid">
        <label>
          ${t("origin")}
          <input name="origin" value="${escapeHtml(journeyInputs.origin)}" placeholder="${t("currentLocation")}" />
        </label>
        <label>
          ${t("destination")}
          <input name="destination" value="${escapeHtml(journeyInputs.destination)}" placeholder="${t("whereTo")}" />
        </label>
      </div>
      <div class="form-actions">
        <button class="primary-action compact" type="button" data-ask-openrouter>${t("estimateWithOpenRouter")}</button>
      </div>
      <p class="api-status">${escapeHtml(mapsStatus)}</p>
    </form>
  `;
}

function renderRouteMapPanel(bestRoute, mapData) {
  return `
    <article class="hero-map">
      <div id="journeyInteractiveMap" class="serpapi-map-panel interactive-map" aria-label="Interactive route map from origin to destination"></div>
      <div class="map-data-badge">
        <span class="label">${t("serpApiDestination")}</span>
        <strong>${escapeHtml(mapData.destinationTitle)}</strong>
        <small>${escapeHtml(mapData.destinationType)}</small>
      </div>
      <div class="segment-info">
        <div>
          <span class="label">${t("serpApiRouteSource")}</span>
          <h2>${bestRoute.name}</h2>
        </div>
        <div class="speed">
          <span class="label">${t("recommended")}</span>
          <div><strong>${t("route")}</strong></div>
        </div>
      </div>
    </article>
  `;
}

function renderBooking() {
  const scoredRoutes = getWeightedRoutes();
  const bestRoute = scoredRoutes[0];
  const totalDeduction = calculateTotalRouteCost(bestRoute);

  return `
    <section class="screen active" data-screen="journey">
      ${topbar(t("journeyPlanner"), { back: true, backTarget: "trip" })}
      <div class="content with-header">
        <article class="budget-card">
          <span class="label">${t("budgetImpact")}</span>
          <div class="money-row"><span>${t("distanceEstimate")}</span><strong>${bestRoute.distanceKm} ${t("kmShort")}</strong></div>
          <div class="money-row"><span>${t("routeCost")}</span><strong>${money(bestRoute.cost)}</strong></div>
          <div class="budget-total">
            <div>
              <span class="label">${t("totalDeduction")}</span>
              <div class="total-number">${money(totalDeduction)}<small>.00</small></div>
              <span class="label">${escapeHtml(getTotalRouteCostNote(bestRoute))}</span>
            </div>
            <button class="primary-action" type="button">${t("authorize")} →</button>
          </div>
        </article>
      </div>
    </section>
  `;
}

function sortedRoutes() {
  return [...routes].sort((a, b) => {
    if (routeMode === "fastest") return a.minutes - b.minutes;
    if (routeMode === "cheapest") return a.price - b.price;
    return a.minutes + a.price - (b.minutes + b.price);
  });
}

function sortedTripRoutes() {
  return [...getWeightedRoutes()].sort((a, b) => {
    if (routeMode === "fastest") return a.minutes - b.minutes || a.cost - b.cost;
    if (routeMode === "cheapest") return calculateRouteValueScore(a) - calculateRouteValueScore(b) || a.minutes - b.minutes;
    return a.score - b.score || a.cost - b.cost;
  });
}

function getSelectedTripRoute(routes) {
  return routes.find((route) => route.id === selectedRoute) || routes[0];
}

function renderRoutes() {
  const ordered = sortedTripRoutes();
  const origin = escapeHtml(journeyInputs.origin || t("currentLocation"));
  const destination = escapeHtml(journeyInputs.destination || t("destination"));
  const mapData = getJourneyMapData();
  const highlightedRoute = shouldUseSelectedRouteRecommendation ? getSelectedTripRoute(ordered) : ordered[0] || getWeightedRoutes()[0];
  return `
    <section class="screen active" data-screen="trip">
      ${topbar(t("tripPlanner"), { back: true })}
      <div class="content with-header">
        <section class="route-heading">
          <div class="route-heading-top">
            <span class="label">${t("routeSelection")}</span>
            <span class="live-pill"><span class="dot"></span>${t("live")}</span>
          </div>
          <h1>${origin} <span>→</span> ${destination}</h1>
        </section>

        ${renderLocationForm()}
        ${renderRouteMapPanel(highlightedRoute, mapData)}

        <div class="segmented" role="group" aria-label="${t("routeSorting")}">
          <button class="${routeMode === "balanced" ? "active" : ""}" type="button" data-mode="balanced">${t("mostBalanced")}</button>
          <button class="${routeMode === "cheapest" ? "active" : ""}" type="button" data-mode="cheapest">${t("cheapest")}</button>
          <button class="${routeMode === "fastest" ? "active" : ""}" type="button" data-mode="fastest">${t("fastest")}</button>
        </div>

        <section class="route-list" aria-label="${t("routeOptions")}">
          ${ordered.map(renderRouteCard).join("")}
        </section>

        <button class="primary-action" type="button" data-confirm-route>${t("confirm")} →</button>
      </div>
    </section>
  `;
}

function renderRouteCard(route, index) {
  const isSelected = shouldUseSelectedRouteRecommendation ? selectedRoute === route.id : index === 0;
  const totalRouteCost = calculateTotalRouteCost(route);
  return `
    <article class="route-card ${isSelected ? "selected" : ""}">
      <div class="route-summary">
        <span class="route-icon">${route.icon}</span>
        <div>
          <h3>${route.name}</h3>
          ${route.detail ? `<strong class="meta">${route.detail}</strong>` : ""}
          ${index === 0 ? `<span class="pill blue">${routeMode === "fastest" ? t("fastest") : routeMode === "cheapest" ? t("cheapest") : t("mostBalanced")}</span>` : ""}
        </div>
        <div class="route-price">
          <strong>${money(totalRouteCost)}</strong>
          <span>${route.distanceKm} ${t("kmShort")} · ${route.minutes} ${t("minuteShort")}</span>
        </div>
      </div>
      <footer>
        <span class="meta">${escapeHtml(route.source)}</span>
        <button class="select-route" type="button" data-select-route="${route.id}">${t("select")}</button>
      </footer>
    </article>
  `;
}

function renderGeneric(id) {
  const screen = screens[id];
  return `
    <section class="screen active" data-screen="${id}">
      ${topbar(localizeScreenTitle(id), { back: true })}
      <div class="content with-header">
        <section>
          <span class="label">${t("thaiTransit")}</span>
          <h1 class="screen-title">${screen.subtitle}</h1>
        </section>

        ${id === "map" ? `
          <article class="network-map">
            <img src="assets/network-map.png" alt="Network map" />
            <div class="network-caption">
              <span class="label">${t("liveMap")}</span>
              <p>${t("syncedRoute")}</p>
            </div>
          </article>` : ""}

        <section class="metric-grid">
          ${screen.metrics.map(([label, value]) => `<div class="metric"><span class="label">${label}</span><strong>${value}</strong></div>`).join("")}
        </section>

        <section class="feature-grid">
          ${screen.cards
            .map(
              ([label, title, text]) => `
                <article class="feature-card">
                  <span class="label">${label}</span>
                  <h3>${title}</h3>
                  ${text ? `<p>${text}</p>` : ""}
                </article>`
            )
            .join("")}
        </section>
      </div>
    </section>
  `;
}

function render() {
  if (activeScreen === "menu") {
    app.innerHTML = renderMenu();
  } else if (activeScreen === "trip") {
    app.innerHTML = renderRoutes();
  } else if (activeScreen === "journey") {
    app.innerHTML = renderBooking();
  } else {
    app.innerHTML = renderGeneric(activeScreen);
  }

  if (activeScreen === "journey" || activeScreen === "trip") {
    window.setTimeout(renderInteractiveJourneyMap, 0);
    window.setTimeout(syncBtsFareApi, 0);
  }
}

app.addEventListener("click", (event) => {
  const changeLanguage = event.target.closest("[data-change-language]");
  const go = event.target.closest("[data-go]");
  const mode = event.target.closest("[data-mode]");
  const route = event.target.closest("[data-select-route]");
  const confirmRoute = event.target.closest("[data-confirm-route]");
  const syncMaps = event.target.closest("[data-sync-maps]");
  const askOpenRouterButton = event.target.closest("[data-ask-openrouter]");

  if (changeLanguage) {
    currentLanguage = currentLanguage === "en" ? "th" : "en";
    render();
    return;
  }

  if (go) {
    if (activeScreen === "journey" && go.dataset.go !== "journey" && syncJourneyInputsFromForm()) {
      resetApiRouteMetrics();
      resetLlmRouteEstimates();
      resetBtsFareEstimate();
      shouldUseSelectedRouteRecommendation = false;
    }
    activeScreen = go.dataset.go;
    if (activeScreen === "journey") shouldUseSelectedRouteRecommendation = false;
    render();
    return;
  }

  if (mode) {
    routeMode = mode.dataset.mode;
    selectedRoute = sortedTripRoutes()[0].id;
    shouldUseSelectedRouteRecommendation = true;
    render();
    return;
  }

  if (route) {
    selectedRoute = route.dataset.selectRoute;
    shouldUseSelectedRouteRecommendation = true;
    render();
    return;
  }

  if (confirmRoute) {
    if (!shouldUseSelectedRouteRecommendation) {
      selectedRoute = sortedTripRoutes()[0].id;
    }
    shouldUseSelectedRouteRecommendation = true;
    activeScreen = "journey";
    render();
    return;
  }

  if (syncMaps) {
    const routeChanged = syncJourneyInputsFromForm();
    if (routeChanged) {
      resetApiRouteMetrics();
      resetLlmRouteEstimates();
      resetBtsFareEstimate();
    }
    syncSerpApiEndpoint();
    return;
  }

  if (askOpenRouterButton) {
    askOpenRouter(false);
  }
});

app.addEventListener("submit", (event) => {
  if (event.target.id !== "journeyForm") return;
  event.preventDefault();

  const routeChanged = syncJourneyInputsFromForm();
  if (routeChanged) {
    resetApiRouteMetrics();
    resetLlmRouteEstimates();
    resetBtsFareEstimate();
  }
  mapsStatus = "Route locations updated";
  render();
});

render();
