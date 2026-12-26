/* Public, introductory information only. Verify changing recruitment details via the official links in the site. */
const defenceCommandData = {
  sources: {
    mod: { title: 'Ministry of Defence', url: 'https://www.mod.gov.in/' },
    upsc: { title: 'UPSC examination notices', url: 'https://www.upsc.gov.in/active-examinations/' },
    army: { title: 'Join Indian Army', url: 'https://www.joinindianarmy.nic.in/' },
    navy: { title: 'Join Indian Navy', url: 'https://www.joinindiannavy.gov.in/' },
    iaf: { title: 'Indian Air Force careers', url: 'https://www.careerairforce.gov.in/' }
  },
  services: {
    Army: {
      title: 'Indian Army',
      short: 'Land power and national service.',
      domain: 'Land',
      intro: 'The Indian Army is the land component of the Indian Armed Forces. This introductory view focuses on broad roles and institutions rather than operational detail.',
      facts: [
        ['Primary domain', 'Land-based military operations and support to national security.'],
        ['Public learning lens', 'Organisation, leadership, training traditions and career pathways.'],
        ['Explore next', 'Officer ranks, public equipment references and officially notified entry routes.']
      ]
    },
    Navy: {
      title: 'Indian Navy',
      short: 'Maritime security across the seas.',
      domain: 'Sea',
      intro: 'The Indian Navy is the maritime component of the Indian Armed Forces. Its public-facing story encompasses maritime security, sea-going capability, aviation and humanitarian roles.',
      facts: [
        ['Primary domain', 'Maritime operations, sea-lane security and naval presence.'],
        ['Public learning lens', 'Fleet categories, maritime traditions, naval aviation and training.'],
        ['Explore next', 'Naval ranks, public platform overviews and official officer-entry notices.']
      ]
    },
    'Air Force': {
      title: 'Indian Air Force',
      short: 'Air and aerospace power.',
      domain: 'Air',
      intro: 'The Indian Air Force is the air component of the Indian Armed Forces. Its broad public role includes air power, air defence, air mobility and assistance during emergencies.',
      facts: [
        ['Primary domain', 'Air and aerospace operations, mobility and support missions.'],
        ['Public learning lens', 'Aircraft categories, leadership, training and career options.'],
        ['Explore next', 'Air Force ranks, selected public platforms and current career notifications.']
      ]
    }
  },
  ranks: {
    Army: [
      ['General', 'Senior officer rank'], ['Lieutenant General', 'Senior officer rank'], ['Major General', 'Senior officer rank'], ['Brigadier', 'Senior officer rank'], ['Colonel', 'Officer rank'], ['Lieutenant Colonel', 'Officer rank'], ['Major', 'Officer rank'], ['Captain', 'Officer rank'], ['Lieutenant', 'Officer rank']
    ],
    Navy: [
      ['Admiral', 'Senior officer rank'], ['Vice Admiral', 'Senior officer rank'], ['Rear Admiral', 'Senior officer rank'], ['Commodore', 'Senior officer rank'], ['Captain', 'Officer rank'], ['Commander', 'Officer rank'], ['Lieutenant Commander', 'Officer rank'], ['Lieutenant', 'Officer rank'], ['Sub Lieutenant', 'Officer rank']
    ],
    'Air Force': [
      ['Air Chief Marshal', 'Senior officer rank'], ['Air Marshal', 'Senior officer rank'], ['Air Vice Marshal', 'Senior officer rank'], ['Air Commodore', 'Senior officer rank'], ['Group Captain', 'Officer rank'], ['Wing Commander', 'Officer rank'], ['Squadron Leader', 'Officer rank'], ['Flight Lieutenant', 'Officer rank'], ['Flying Officer', 'Officer rank']
    ]
  },
  equipment: [
    { id: 'tejas', name: 'Tejas', services: ['Air Force'], category: 'Aircraft', label: 'Light combat aircraft' },
    { id: 'alh-dhruv', name: 'ALH Dhruv', services: ['Army', 'Air Force', 'Navy'], category: 'Helicopter', label: 'Utility helicopter' },
    { id: 'arjun-mk1a', name: 'Arjun Mk1A', services: ['Army'], category: 'Armoured system', label: 'Main battle tank' },
    { id: 'pinaka', name: 'Pinaka', services: ['Army'], category: 'Rocket system', label: 'Multi-barrel rocket launcher' },
    { id: 'ins-vikrant', name: 'INS Vikrant', services: ['Navy'], category: 'Naval platform', label: 'Aircraft carrier' },
    { id: 'ins-kolkata', name: 'INS Kolkata', services: ['Navy'], category: 'Naval platform', label: 'Guided-missile destroyer' },
    { id: 'akash', name: 'Akash', services: ['Army', 'Air Force'], category: 'Air defence system', label: 'Surface-to-air missile system' },
    { id: 'brahmos', name: 'BrahMos', services: ['Army', 'Navy', 'Air Force'], category: 'Missile system', label: 'Supersonic cruise missile' },
    { id: 'c-17-globemaster-iii', name: 'C-17 Globemaster III', services: ['Air Force'], category: 'Aircraft', label: 'Strategic airlift aircraft' }
  ],
  timeline: [
    { id: 'first-indo-pakistan-war', year: '1947–48', title: 'First Indo–Pakistan war' },
    { id: 'sino-indian-war', year: '1962', title: 'Sino–Indian War' },
    { id: 'indo-pakistan-war-1971', year: '1971', title: 'Indo–Pakistan war' },
    { id: 'kargil-conflict', year: '1999', title: 'Kargil conflict' },
    { id: 'indian-ocean-tsunami-response', year: '2004', title: 'Indian Ocean tsunami response' }
  ],
  careers: [
    { id: 'nda', title: 'NDA & NA', type: 'After Class XII', route: 'UPSC examination → selection process → academy training', text: 'A widely known officer-entry route conducted through the Union Public Service Commission. Requirements and dates are defined by the current notification.', source: 'upsc' },
    { id: 'cds', title: 'CDS', type: 'After graduation', route: 'UPSC examination → selection process → service academy', text: 'The Combined Defence Services Examination is an officer-entry pathway for graduates. Check the current notification for programme-specific requirements.', source: 'upsc' },
    { id: 'afcat', title: 'AFCAT', type: 'Air Force route', route: 'Current notification → selection process → training', text: 'The Air Force Common Admission Test is a recruitment route presented on the official Indian Air Force careers portal. Details are notification-specific.', source: 'iaf' },
    { id: 'ncc', title: 'NCC special entry', type: 'NCC route', route: 'Current notice → selection process → training', text: 'Some services publish NCC-linked officer-entry opportunities. Their availability and criteria may change, so use official service notices.', source: 'army' },
    { id: 'navy', title: 'Navy officer entries', type: 'Navy route', route: 'Service notice → selection process → training', text: 'The Indian Navy publishes entry information and eligibility criteria through its official recruitment portal and notifications.', source: 'navy' },
    { id: 'army', title: 'Army officer entries', type: 'Army route', route: 'Service notice → selection process → training', text: 'The Indian Army recruitment portal provides current notices and official updates for applicable officer entries.', source: 'army' }
  ]
};

// Use the same fragments in the HTML generator and the search index.
defenceCommandData.anchor = (...parts) => parts
  .map(part => part.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
  .join('-');

if (typeof module === 'object') module.exports = defenceCommandData;
else window.DC_DATA = defenceCommandData;
