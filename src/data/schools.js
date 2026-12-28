// Invented school directory used by the school picker in the data
// verification step. Names are fictional; cities only give the list
// a familiar shape.
export const schoolDirectory = [
  { name: 'Wattle Flat Primary School', city: 'Ballarat', type: 'Primary school' },
  { name: 'Sovereign Ridge Primary School', city: 'Ballarat', type: 'Primary school' },
  { name: 'Goldfields Junior Secondary', city: 'Ballarat', type: 'Junior secondary' },
  { name: 'Eureka Park Secondary College', city: 'Ballarat', type: 'Secondary college' },
  { name: 'Ballarat Works Technical College', city: 'Ballarat', type: 'Technical college' },

  { name: 'Fig Tree Lane Primary School', city: 'Melbourne', type: 'Primary school' },
  { name: 'Yarra Bend Primary School', city: 'Melbourne', type: 'Primary school' },
  { name: 'Laneway Junior Secondary', city: 'Melbourne', type: 'Junior secondary' },
  { name: 'Southbank Secondary College', city: 'Melbourne', type: 'Secondary college' },
  { name: 'Flagstaff Hill Secondary College', city: 'Melbourne', type: 'Secondary college' },
  { name: 'Olive Grove Boarding School', city: 'Melbourne', type: 'Boarding school' },
  { name: 'Stonebridge Boarding School', city: 'Melbourne', type: 'Boarding school' },
  { name: 'Horizon Technical College', city: 'Melbourne', type: 'Technical college' },
  { name: 'Science Gate Foundation Studies', city: 'Melbourne', type: 'Foundation program' },

  { name: 'Orchard Road Primary School', city: 'Brunswick', type: 'Primary school' },
  { name: 'Wheatsheaf Primary School', city: 'Brunswick', type: 'Primary school' },
  { name: 'Citrus Park Junior Secondary', city: 'Brunswick', type: 'Junior secondary' },
  { name: 'Merri Creek Secondary College', city: 'Brunswick', type: 'Secondary college' },
  { name: 'Sydney Road Secondary College', city: 'Brunswick', type: 'Secondary college' },
  { name: 'Morning Field Boarding School', city: 'Brunswick', type: 'Boarding school' },
  { name: 'Northern Reach Foundation Studies', city: 'Brunswick', type: 'Foundation program' },

  { name: 'Seabreeze Primary School', city: 'St Kilda', type: 'Primary school' },
  { name: 'Cypress Avenue Primary School', city: 'St Kilda', type: 'Primary school' },
  { name: 'Lighthouse Junior Secondary', city: 'St Kilda', type: 'Junior secondary' },
  { name: 'Bluewater Secondary College', city: 'St Kilda', type: 'Secondary college' },
  { name: 'Artists Square Secondary College', city: 'St Kilda', type: 'Secondary college' },
  { name: 'Garden Gate Boarding School', city: 'St Kilda', type: 'Boarding school' },

  { name: 'Creekside Primary School', city: 'Geelong', type: 'Primary school' },
  { name: 'Bayline Junior Secondary', city: 'Geelong', type: 'Junior secondary' },
  { name: 'You Yangs Secondary College', city: 'Geelong', type: 'Secondary college' },
  { name: 'Corio Bay Boarding School', city: 'Geelong', type: 'Boarding school' },
  { name: 'Portside Technical College', city: 'Geelong', type: 'Technical college' },

  { name: 'Sandhills Primary School', city: 'Frankston', type: 'Primary school' },
  { name: 'Seagull Point Junior Secondary', city: 'Frankston', type: 'Junior secondary' },
  { name: 'Pier Road Secondary College', city: 'Frankston', type: 'Secondary college' },
  { name: 'Dune View Boarding School', city: 'Frankston', type: 'Boarding school' },

  { name: 'Shellgrove Primary School', city: 'Torquay', type: 'Primary school' },
  { name: 'Coast Lily Junior Secondary', city: 'Torquay', type: 'Junior secondary' },
  { name: 'Cliff Top Secondary College', city: 'Torquay', type: 'Secondary college' },

  { name: 'Lakeshore Primary School', city: 'Bendigo', type: 'Primary school' },
  { name: 'Anglers Bay Secondary College', city: 'Bendigo', type: 'Secondary college' },

  { name: 'Reef Street Primary School', city: 'Mildura', type: 'Primary school' },
  { name: 'Copper Range Secondary College', city: 'Mildura', type: 'Secondary college' },

  { name: 'Hillcrest Foundation Studies', city: 'Wodonga', type: 'Foundation program' },
  { name: 'Riverbed Foundation Studies', city: 'Echuca', type: 'Foundation program' },
];

export const cities = [...new Set([
  ...schoolDirectory.map((s) => s.city),
  'Albury', 'Box Hill', 'Dandenong', 'Footscray', 'Glen Waverley', 'Hawthorn', 'Heidelberg',
  'Horsham', 'Preston', 'Richmond', 'Sale', 'Shepparton', 'Sunbury', 'Traralgon', 'Warrnambool', 'Werribee',
])].sort((a, b) => a.localeCompare(b, 'en'));
