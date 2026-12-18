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
      letter: 'A',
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
      letter: 'N',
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
      letter: 'AF',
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
    { name: 'Tejas', initial: 'T', services: ['Air Force'], category: 'Aircraft', label: 'Light combat aircraft', description: 'An Indian light combat aircraft programme publicly associated with the Indian Air Force.', note: 'This overview intentionally omits operational and technical-use details.' },
    { name: 'ALH Dhruv', initial: 'D', services: ['Army', 'Air Force', 'Navy'], category: 'Helicopter', label: 'Utility helicopter', description: 'An indigenous helicopter family publicly associated with multiple Indian services.', note: 'Service variants and roles are described in public sources.' },
    { name: 'Arjun Mk1A', initial: 'A', services: ['Army'], category: 'Armoured system', label: 'Main battle tank', description: 'An Indian main battle tank programme referenced in public Ministry of Defence material.', note: 'This card is for general awareness only.' },
    { name: 'Pinaka', initial: 'P', services: ['Army'], category: 'Rocket system', label: 'Multi-barrel rocket launcher', description: 'An Indian multi-barrel rocket launcher system publicly documented in defence-industry and ministry information.', note: 'No operational parameters are presented here.' },
    { name: 'INS Vikrant', initial: 'V', services: ['Navy'], category: 'Naval platform', label: 'Aircraft carrier', description: 'India’s indigenously built aircraft carrier, publicly associated with the Indian Navy.', note: 'See official Navy and Ministry of Defence sources for public updates.' },
    { name: 'INS Kolkata', initial: 'K', services: ['Navy'], category: 'Naval platform', label: 'Guided-missile destroyer', description: 'A class of Indian Navy destroyers widely covered in public sources.', note: 'Platform information is kept intentionally high level.' },
    { name: 'Akash', initial: 'AK', services: ['Army', 'Air Force'], category: 'Air defence system', label: 'Surface-to-air missile system', description: 'An Indian air-defence missile system referenced in public sources.', note: 'This page does not provide operational specifications.' },
    { name: 'BrahMos', initial: 'B', services: ['Army', 'Navy', 'Air Force'], category: 'Missile system', label: 'Supersonic cruise missile', description: 'A missile system publicly associated with Indian service use in several domains.', note: 'Refer to official public sources for current programme information.' },
    { name: 'C-17 Globemaster III', initial: 'C17', services: ['Air Force'], category: 'Aircraft', label: 'Strategic airlift aircraft', description: 'A transport aircraft publicly operated by the Indian Air Force for strategic airlift roles.', note: 'This summary is introductory and non-operational.' }
  ],
  timeline: [
    { year: '1947–48', title: 'First Indo–Pakistan war', text: 'A conflict following the 1947 partition whose events shaped early security and military history in the region.' },
    { year: '1962', title: 'Sino–Indian War', text: 'A short but consequential conflict in the Himalayan border region that remains a significant part of modern Indian military history.' },
    { year: '1971', title: 'Indo–Pakistan war', text: 'A conflict in December 1971 associated with the creation of Bangladesh and an important chapter in the history of the Indian Armed Forces.' },
    { year: '1999', title: 'Kargil conflict', text: 'A conflict in the Kargil sector of Jammu and Kashmir remembered for operations in difficult high-altitude terrain.' },
    { year: '2004', title: 'Indian Ocean tsunami response', text: 'The armed forces contributed to humanitarian assistance and disaster-relief efforts after the Indian Ocean tsunami.' }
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

if (typeof module === 'object') module.exports = defenceCommandData;
else window.DC_DATA = defenceCommandData;
