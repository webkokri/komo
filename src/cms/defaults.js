// Starting content for every page. It is used (a) as a fallback when the CMS has no record yet
// and (b) by `npm run seed` to fill the database the first time. After that the database wins.
// Images are served from server/uploads (see the media library in the admin).

const pic = (file, alt) => ({ src: `/uploads/${file}`, alt, label: alt });
const ph = (label) => ({ src: '', alt: '', label });
const section = (id, type, props) => ({ id, type, props });
const btn = (label, to) => ({ label, to });

const CONTACT_URL = '/contact-us';

const cta = (id, title, text, label = 'Start an enquiry') =>
  section(id, 'cta', { title, text, button: btn(label, CONTACT_URL) });

export const GLOBAL = {
  header: {
    logoWord: 'KOMOREBI',
    logoSub: '木漏れ日 · ELITE DÉCOR STUDIO',
    logoImage: '/uploads/komorebi-logo.png',
    nav: [
      { label: 'Home', to: '/' },
      { label: 'Services', to: '/services' },
      { label: 'Our Approach', to: '/about-us' },
      { label: 'Contact', to: CONTACT_URL },
    ],
    cta: btn('Inquire', CONTACT_URL),
  },
  footer: {
    wordmark: 'KOMOREBI',
    tagline: 'Every occasion, thoughtfully considered.',
    links: [
    { label: 'Home', to: '/' },
    { label: 'Services', to: '/services' },
    { label: 'Our Approach', to: '/about-us' },
    { label: 'Contact', to: CONTACT_URL },
  ],
    copyright: 'Komorebi Interiors Inc. All rights reserved.',
    legal: '',
  },
  contact: {
    phone: '+1 431 830 0002',
    email: 'info@komorebiinteriors.ca',
    address: '',
    hours: 'Mon–Fri, 10:00 AM – 6:00 PM',
    socials: [
      { label: 'Facebook', href: '#' },
      { label: 'Instagram', href: '#' },
    ],
  },
  // CSS variable overrides, e.g. { "--sun": "#D9A441" }. Empty = use the stylesheet values.
  theme: {},
  // Search, answer-engine (AEO), local (GEO) and AI (AIO) settings. Edited in Studio CMS → SEO & GEO.
  seo: {
    siteUrl: 'https://komorebiinteriors.ca',
    siteName: 'Komorebi Interiors',
    titleTemplate: '%s — Komorebi Interiors',
    defaultDescription: 'Elite event and interior décor: backdrops, florals and full venue styling for weddings, corporate events and luxury private occasions.',
    ogImage: '/uploads/design-wedding-arch.jpg',
    twitter: '',
    locale: 'en_CA',
    noindexSite: false,
    verification: { google: '', bing: '', yandex: '', pinterest: '', facebook: '' },
    business: {
      type: 'ProfessionalService',
      name: 'Komorebi Interiors',
      legalName: 'Komorebi Interiors Inc.',
      priceRange: '$$',
      foundingYear: '',
      street: '',
      city: 'Toronto',
      region: 'ON',
      postal: '',
      country: 'CA',
      lat: '',
      lng: '',
      serviceAreas: ['Toronto', 'Greater Toronto Area'],
      openingHours: 'Mo-Fr 10:00-18:00',
      languages: 'English',
      knowsAbout: 'event décor, interior décor, baptism décor, convocation décor, funeral and memorial décor, wedding décor, corporate event styling, floral design, backdrops, tablescapes',
      sameAs: '',
      services: [
        { name: 'Corporate event décor', description: 'Conferences, product launches and award nights styled to reflect your brand.' },
        { name: 'Wedding décor', description: 'Ceremony and reception styling, florals, arches and tablescapes.' },
        { name: 'Anniversary and engagement décor', description: 'Romantic styling for milestone celebrations and private gatherings.' },
        { name: 'VIP dinners and galas', description: 'Table settings and venue styling for upscale evenings.' },
        { name: 'Baptism décor', description: 'Soft florals, backdrops and table styling for christenings and baptism receptions.' },
        { name: 'Convocation event décor', description: 'Photo backdrops, stage and reception styling for graduation and convocation celebrations.' },
        { name: 'Funeral and memorial décor', description: 'Dignified floral tributes, memory tables and venue styling for funeral services and memorial gatherings.' },
        { name: 'Interior décor', description: 'Elevated styling for homes, offices and showrooms: furnishings, florals and finishing touches.' },
      ],
    },
    ai: {
      summary: 'Komorebi Interiors is an elite event décor studio. We design and install backdrops, florals and full venue décor for weddings, corporate events and luxury private occasions, and style interiors for homes, offices and showrooms.',
      facts: [
        'Komorebi (木漏れ日) is a Japanese word for sunlight filtering through leaves.',
        'Services: elite event décor (corporate events, weddings, anniversaries, engagements, VIP dinners, galas, baptisms, convocations and funerals or memorials) and interior décor.',
        'Every setup is customised to the occasion, venue and client; designs are never copied from a catalogue.',
      ],
      bots: Object.fromEntries(['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Meta-ExternalAgent', 'Amazonbot', 'CCBot', 'Bytespider'].map((n) => [n, 'allow'])),
    },
    robotsExtra: '',
    redirects: [],
    deployHook: '',
  },
  // Admin-only code injection (saved only when an admin publishes it).
  code: { gaId: '', gtmId: '', pixelId: '', head: '', bodyStart: '', footer: '', css: '', js: '' },
};

const HOME = {
  meta: {
    title: 'Home',
    seoTitle: 'KOMOREBI — Event Design, Styling & Atmosphere',
    seoDescription: 'Thoughtfully designed environments for weddings, corporate and government events and gatherings that deserve to be remembered.',
  },
  sections: [
    section('home-hero', 'splitHero', {
      eyebrow: 'Event design · Styling · Atmosphere',
      title: 'Where moments find their light.',
      lead: 'Thoughtfully designed environments for gatherings that deserve to be remembered.',
      primary: btn('Explore our services', '/services'),
      secondary: btn('Begin an inquiry', CONTACT_URL),
      image: pic('design-wedding-arch.jpg', 'A couple exchanging vows beneath a carved wooden arch lined with flowers'),
      caption: 'A setting made meaningful',
    }),
    section('home-meaning', 'meaning', {
      eyebrow: 'The meaning behind the name',
      title: 'Like sunlight passing through leaves.',
      text: 'Komorebi is the quiet beauty of light filtering through a canopy. It is a feeling rather than a formula — a reminder that atmosphere lives in the details, and that the most memorable moments are thoughtfully considered.',
    }),
    section('home-felt', 'featureSplit', {
      layout: 'inset', flip: false, asPageTitle: false,
      image: pic('design-piano-stage.jpg', 'A pianist and a double bass player in front of a glowing sculpted wooden wall'),
      eyebrow: 'Considered from the first detail',
      title: 'Designed to be felt.',
      lead: 'We bring spaces to life through considered styling, layered textures, light, and a sense of place.',
      body: 'From an intimate celebration to a large-scale gathering, each environment is shaped around its purpose, its people, and the feeling it should leave behind.',
      button: btn('Discover our approach', '/about-us'),
    }),
  ],
};

const ABOUT = {
  meta: {
    title: 'Our Approach',
    seoTitle: 'Our Approach — KOMOREBI',
    seoDescription: 'The Komorebi philosophy: every occasion is its own story, designed around its setting, people, purpose and smallest details.',
  },
  sections: [
    section('ap-philosophy', 'featureSplit', {
      layout: 'bleed', flip: false, asPageTitle: true,
      image: pic('design-tree-lounge.jpg', 'Two people in conversation in armchairs before a carved wooden tree screen lit from behind'),
      eyebrow: 'The Komorebi philosophy',
      title: 'Beauty in the in-between.',
      lead: 'An event is more than a date on a calendar. It is a space, a feeling, and a collection of moments.',
      body: 'Komorebi approaches each occasion as its own story. We consider the setting, the people, the purpose, and the small details that bring everything into harmony. The result is an environment that feels intentional, welcoming, and distinctly its own.',
      button: btn('Tell us what you’re imagining', CONTACT_URL),
    }),
    section('ap-guides', 'pillars', {
      eyebrow: 'What guides us',
      title: 'Thoughtful by nature.',
      lead: 'A consistent point of view, with room for every event to be different.',
      items: [
        { title: 'Purpose', text: 'Every design decision begins with the reason people are gathering and what the occasion should communicate.' },
        { title: 'Atmosphere', text: 'Light, texture, scale, and thoughtful composition work together to shape how a space feels.' },
        { title: 'Detail', text: 'The smallest elements matter. We bring them together with care so the whole experience feels considered.' },
      ],
    }),
  ],
};

const CORPORATE = {
  meta: {
    title: 'Corporate Events',
    theme: 'corporate',
    seoTitle: 'Corporate Event Décor — KOMOREBI',
    seoDescription: 'Luxury décor and event styling for conferences, product launches, award ceremonies and corporate celebrations.',
  },
  sections: [
    section('co-hero', 'pageHero', {
      variant: 'dark',
      eyebrow: 'Corporate excellence',
      title: 'Luxury décor for corporate events.',
      lead: 'Timeless, elegant design that builds your brand presence and keeps your audience engaged.',
      showChips: false,
    }),
    section('co-offer', 'featureGrid', {
      tone: 'light',
      eyebrow: 'Corporate event décor',
      title: 'Creating extraordinary events with elegant designs.',
      items: [
        { title: 'Brand-led design', text: 'Décor concepts that reflect your brand, from the entrance and stage to every table.' },
        { title: 'Venue styling', text: 'Themed décor that makes your venue look sophisticated and memorable.' },
        { title: 'Installation & finish', text: 'Our team installs and finishes every element on site, so the room is ready when guests arrive.' },
      ],
    }),
    section('co-intro', 'textBlock', {
      tone: 'default',
      align: 'left',
      eyebrow: 'Elevating corporate experiences with style',
      title: 'We design and transform corporate events.',
      body: 'Komorebi delivers sophisticated corporate events that strengthen your brand and engage your audience. We style conferences, product launches, award ceremonies, corporate celebrations and business gatherings, pairing creative design with careful installation.',
      button: btn('', '/'),
    }),
    section('co-launch', 'serviceBlock', {
      anchor: 'product-launch', num: '01', name: 'Product launch events', chip: 'Product launches',
      title: 'Create impactful brand experiences.',
      body: "A launch should showcase your brand's vision. We transform the venue, design the stage and build branded elements and styling that make the moment memorable.",
      includes: ['Venue transformation', 'Stage design', 'Branded elements', 'Photo-ready styling'],
      priceLabel: '', price: '', ctaLabel: 'Plan your launch', ctaTo: CONTACT_URL,
      image: pic('product-launch-stage.jpg', 'Large conference stage with branded lighting'), flip: false,
    }),
    section('co-conf', 'serviceBlock', {
      anchor: 'conferences', num: '02', name: 'Conferences & award ceremonies', chip: 'Conferences',
      title: 'Rooms that keep an audience engaged.',
      body: 'From keynote stages to networking lounges and gala dinners, we design the staging and décor so your programme flows and your guests feel looked after.',
      includes: ['Stage & backdrop design', 'Lounge & networking zones', 'Table styling & centrepieces', 'Floral arrangements'],
      priceLabel: '', price: '', ctaLabel: 'Plan your event', ctaTo: CONTACT_URL,
      image: pic('conference-hall.jpg', 'Conference hall set for a corporate event'), flip: true,
    }),
    cta('co-cta', 'Ready to elevate your next corporate event?', 'Share the date, venue and goals and we will come back with first ideas.', 'Contact us'),
  ],
};

const WEDDINGS = {
  meta: {
    title: 'Weddings',
    seoTitle: 'Wedding Décor & Styling — KOMOREBI',
    seoDescription: 'Tailored wedding décor and ceremony styling with personalised concepts and thoughtful details.',
  },
  sections: [
    section('wd-hero', 'pageHero', {
      variant: 'dark',
      eyebrow: 'Weddings',
      title: 'Your vision, our mission.',
      lead: 'Wedding décor and styling shaped around your story.',
      showChips: false,
    }),
    section('wd-intro', 'textBlock', {
      tone: 'default',
      align: 'left',
      eyebrow: 'Tailored elegance',
      title: 'Elevating weddings, creating unforgettable moments.',
      body: 'We design and style weddings with personalised concepts, elegant décor and thoughtful details, so the day feels like you.',
      button: btn('Start planning', CONTACT_URL),
    }),
    section('wd-services', 'cardGrid', {
      eyebrow: 'Wedding styling',
      title: 'Every moment, beautifully styled.',
      link: btn('', '/'),
      items: [
        { num: '01', title: 'Ceremony styling', text: 'Elegant ceremony décor designed around your wedding vision.', to: CONTACT_URL },
        { num: '02', title: 'Reception & tablescapes', text: 'Table settings, centrepieces and venue styling for the celebration that follows.', to: CONTACT_URL },
        { num: '03', title: 'Florals & arches', text: 'Arches, aisle florals and bouquets designed to match your palette.', to: CONTACT_URL },
        { num: '04', title: 'Cake & dessert styling', text: 'Cake displays styled to complement your wedding décor.', to: CONTACT_URL },
      ],
    }),
    section('wd-band', 'imageBand', { image: pic('royal-wedding-decor.jpg', 'Royal-style wedding décor'), height: 420 }),
    section('wd-story', 'textBlock', {
      tone: 'sand',
      align: 'left',
      eyebrow: 'Our story',
      title: 'Beautiful moments, thoughtfully created.',
      body: "We turn a couple's dream into a beautifully styled celebration, with décor designed around you, real passion for design and an installation that feels effortless.",
      button: btn('About us', '/about-us'),
    }),
    section('wd-love', 'textBlock', {
      tone: 'dark',
      align: 'center',
      eyebrow: 'Weddings',
      title: 'Love meets celebration.',
      body: 'We bring your wedding vision to life through décor and styling, from the first idea to the final detail.',
      button: btn('Contact us', CONTACT_URL),
    }),
  ],
};

const OTHER = {
  meta: {
    title: 'Elite Events',
    seoTitle: 'Elite Event Décor — KOMOREBI',
    seoDescription: 'Elegant décor for VIP dinners, anniversaries, engagements, galas, baptisms, convocations and memorials.',
  },
  sections: [
    section('ev-hero', 'pageHero', {
      variant: 'dark',
      eyebrow: 'Elite events',
      title: 'Your VIP lifestyle starts here.',
      lead: 'Elegant décor for the occasions that deserve more than ordinary.',
      showChips: false,
    }),
    section('ev-intro', 'textBlock', {
      tone: 'default',
      align: 'left',
      eyebrow: 'Elegant décor for every occasion',
      title: 'More ways to celebrate.',
      body: 'From VIP dinners and galas to anniversaries, baptisms, convocations and memorials, we style each event with personalised décor and careful installation.',
      button: btn('Plan your occasion', CONTACT_URL),
    }),
    section('ev-grid', 'workGrid', {
      eyebrow: 'Occasions we style',
      title: 'Six ways we style meaningful occasions.',
      link: btn('', '/'),
      items: [
        { cat: 'Dining', title: 'VIP lunch & dinner', meta: 'Table settings and styling for exclusive dining.', to: CONTACT_URL, image: pic('vip-dinner.jpg', 'VIP lunch table styled for an exclusive dinner') },
        { cat: 'Milestone', title: 'Anniversaries & engagements', meta: 'Romantic styling that marks the milestone and the announcement.', to: CONTACT_URL, image: pic('anniversary.webp', 'Anniversary celebration with romantic styling') },
        { cat: 'Gala', title: 'Gala & cocktail events', meta: 'Venue styling for upscale evenings.', to: CONTACT_URL, image: pic('gala-cocktail.webp', 'Gala and cocktail event venue styling') },
        { cat: 'Ceremony', title: 'Baptism décor', meta: 'Soft, reverent styling for christenings.', to: '/services#baptism', image: pic('baptism-ceremony.jpg', 'Priest pouring water over a baby\'s head during a baptism, with a gold dish and ornate vestments') },
        { cat: 'Celebration', title: 'Convocation event décor', meta: 'Backdrops and reception styling for graduations.', to: '/services#convocation', image: pic('convocation-graduation.jpg', 'Graduation celebration with a Congratulations Graduate banner, gold, black and purple balloons and a dessert table') },
        { cat: 'Remembrance', title: 'Funeral & memorial décor', meta: 'Dignified floral tributes and settings.', to: '/services#funeral', image: pic('memorial-floral-arch.jpg', 'White arched backdrop with cascading white roses and greenery') },
      ],
    }),
    section('ev-features', 'featureGrid', {
      tone: 'dark',
      eyebrow: 'Every celebration deserves an elite touch',
      title: 'Designed around your occasion.',
      items: [
        { title: 'Personalised styling', text: 'Décor concepts matched to the occasion and your preferences.' },
        { title: 'Venue transformation', text: 'Full styling that changes an ordinary space into something special.' },
        { title: 'Signature details', text: 'Finishing touches that guests notice and remember.' },
      ],
    }),
    cta('ev-cta', 'Your celebration, beautifully designed.', 'Share your vision with us and we will bring it to life.', 'Contact us'),
  ],
};

const CONTACT = {
  meta: {
    title: 'Contact Us',
    seoTitle: 'Contact — KOMOREBI Elite Décor Studio',
    seoDescription: 'Get in touch with Komorebi for wedding, corporate event, celebration and interior décor styling.',
  },
  sections: [
    section('ct-hero', 'pageHero', {
      variant: 'light',
      eyebrow: 'General inquiries',
      title: 'Have questions? Get in touch!',
      lead: "Tell us about your event. Not sure about something yet? Leave it blank and we'll work it out together.",
      showChips: false,
    }),
    section('ct-main', 'contactSection', {
      reachTitle: 'Reach the studio',
      nextTitle: 'What happens next',
      steps: [
        'We reply to confirm availability for your date.',
        'A short consultation call or studio visit.',
        'A concept and proposal tailored to your event.',
      ],
      fields: [
        { name: 'name', label: 'Full name', type: 'text', required: true, autocomplete: 'name' },
        { name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email' },
        { name: 'phone', label: 'Phone (optional)', type: 'tel', autocomplete: 'tel' },
        { name: 'type', label: 'Type of event', type: 'select', placeholder: 'Choose one', options: ['Corporate event', 'Wedding', 'Anniversary or engagement', 'VIP dinner or gala', 'Baptism', 'Convocation', 'Funeral or memorial', 'Government event', 'Interior décor', 'Something else'] },
        { name: 'date', label: 'Event date', type: 'date' },
        { name: 'guests', label: 'Approx. guests', type: 'number' },
        { name: 'venue', label: 'Venue or city', type: 'text' },
        { name: 'message', label: 'Tell us about the vision', type: 'textarea', full: true, placeholder: 'Colours, mood, must-haves, links to inspiration…' },
      ],
      submitLabel: 'Send enquiry',
      sendingLabel: 'Sending',
      note: "We'll only use your details to respond to this enquiry.",
      successTitle: "Thank you, we've got it.",
      successText: "We'll be in touch soon. In the meantime, have a look at our wedding and event décor for inspiration.",
      successButton: btn('See wedding décor', '/weddings'),
      resetLabel: 'Send another',
    }),
  ],
};

const NOT_FOUND = {
  meta: { title: 'Page not found', seoTitle: 'Page not found — KOMOREBI', seoDescription: '' },
  sections: [
    section('nf-main', 'notFound', {
      eyebrow: '404',
      title: "This room hasn't been decorated yet.",
      button: btn('Back to home', '/'),
    }),
  ],
};

const SERVICES = {
  meta: {
    title: 'Services',
    seoTitle: 'Event & Interior Décor Services — KOMOREBI',
    seoDescription: 'Elite décor for corporate events, weddings, anniversaries, VIP dinners, baptisms, convocations, funerals, government events and interiors.',
  },
  sections: [
    section('sv-mosaic', 'serviceMosaic', {
      title: 'Our Services',
      subtitle: 'Thoughtfully designed for every occasion.',
      items: [
        { title: 'Weddings', tagline: 'Where forever begins.', to: '/weddings', asIs: true, image: pic('design-card-weddings.jpg', 'A couple beneath a carved wedding arch') },
        { title: 'Corporate Events', tagline: 'Making every impression count.', to: '/corporate-events', asIs: true, image: pic('design-card-corporate.jpg', 'A carved ivory tree screen') },
        { title: 'Milestone Events', tagline: 'Honouring life’s meaningful moments.', to: '/other-events', image: pic('decorated-event-space.webp', 'A couple framed by a floral arch') },
        { title: 'Government Events', tagline: 'Purposeful settings. Lasting impressions.', to: '/services#government', image: pic('government-ceremony.jpg', 'An outdoor government ceremony with flags and a podium') },
        { title: 'Parties', tagline: 'Celebrate in style.', to: '/other-events', image: pic('vip-events.jpg', 'Guests laughing together at a warmly lit table') },
        { title: 'Experiential & Retail', tagline: 'Spaces that invite discovery.', to: '/services#interior', image: pic('interior-decor.jpg', 'A styled library interior with leather armchairs') },
        { title: 'Special Gatherings', tagline: 'Every detail has a place.', to: '/other-events', dark: true, image: pic('corporate-events.jpg', 'Guests seated at round tables at an evening event') },
      ],
    }),
    section('sv-baptism', 'serviceBlock', {
      anchor: 'baptism', num: '01', name: 'Baptism décor', chip: 'Baptism',
      title: 'A gentle, beautiful setting for a christening.',
      body: 'We style the ceremony space and the reception with soft florals, meaningful backdrops and elegant table details, so the day feels calm, warm and reverent.',
      includes: ['Church or hall styling', 'Backdrop & floral arrangements', 'Cake & dessert table', 'Guest table décor'],
      priceLabel: '', price: '', ctaLabel: 'Plan a baptism', ctaTo: CONTACT_URL,
      image: pic('baptism-ceremony.jpg', 'Priest pouring water over a baby\'s head during a baptism, with a gold dish and ornate vestments'), flip: false,
    }),
    section('sv-convocation', 'serviceBlock', {
      anchor: 'convocation', num: '02', name: 'Convocation event décor', chip: 'Convocation',
      title: 'Celebrate the milestone in style.',
      body: 'Graduation receptions, family dinners and institutional ceremonies styled with photo-ready backdrops, stage and table décor in your school or family colours.',
      includes: ['Photo backdrops & arches', 'Stage & entrance styling', 'Reception tables & centrepieces', 'Custom colour themes'],
      priceLabel: '', price: '', ctaLabel: 'Plan a convocation', ctaTo: CONTACT_URL,
      image: pic('convocation-graduation.jpg', 'Graduation celebration with a Congratulations Graduate banner, gold, black and purple balloons and a dessert table'), flip: true,
    }),
    section('sv-funeral', 'serviceBlock', {
      anchor: 'funeral', num: '03', name: 'Funeral & memorial décor', chip: 'Funeral',
      title: 'Dignified décor for remembrance.',
      body: 'With quiet care and respect, we style funeral services and memorial gatherings: floral tributes, memory tables and a calm setting that honours the person and comforts the family.',
      includes: ['Floral tributes & standing arrangements', 'Memory table & photo display', 'Chapel or hall styling', 'Reception tablescapes'],
      priceLabel: '', price: '', ctaLabel: 'Speak with us', ctaTo: CONTACT_URL,
      image: pic('memorial-floral-arch.jpg', 'White arched backdrop with cascading white roses and greenery'), flip: false,
    }),
    section('sv-interior', 'serviceBlock', {
      anchor: 'interior', num: '04', name: 'Interior décor', chip: 'Interior',
      title: 'Spaces styled with intention.',
      body: 'Elevated styling for homes, offices and showrooms: furnishings, florals and finishing touches chosen for your space and the way you live or work in it.',
      includes: ['Space & palette consultation', 'Furnishings & soft styling', 'Florals & accents', 'Final installation'],
      priceLabel: '', price: '', ctaLabel: 'Start a project', ctaTo: CONTACT_URL,
      image: { ...pic('interior-decor.jpg', 'Dark panelled library interior with leather armchairs, bookshelves and a brass chandelier'), frame: 'gallery' }, flip: true,
    }),
    section('sv-gov-grid', 'cardGrid', {
      eyebrow: 'Government events',
      title: 'Ceremony and commemoration, done with honour.',
      link: btn('', '/'),
      items: [
        { num: '01', title: 'Specialty government events', text: 'Official receptions, openings and civic ceremonies styled with dignity and precision.', to: '/services#government' },
        { num: '02', title: 'Military, police & first responder milestones', text: 'Promotions, graduations, retirements and recognition events that honour service.', to: '/services#first-responders' },
        { num: '03', title: 'Veterans memorials & remembrance', text: 'Respectful settings for memorials, wreath-laying and ceremonies of remembrance.', to: '/services#veterans' },
      ],
    }),
    section('sv-government', 'serviceBlock', {
      anchor: 'government', num: '05', name: 'Specialty government events', chip: 'Government',
      title: 'Official occasions, styled with precision.',
      body: 'We design and install décor for government receptions, openings, summits and civic ceremonies: protocol-aware staging, flags and floral work, and refined finishing that reflects the occasion.',
      includes: ['Stage, podium & backdrop styling', 'Flag and emblem presentation', 'Floral and greenery arrangements', 'Reception & VIP area design'],
      priceLabel: '', price: '', ctaLabel: 'Plan a government event', ctaTo: CONTACT_URL,
      image: pic('government-ceremony.jpg', 'Officials and guests at an outdoor government ceremony with national flags and a podium'), flip: false,
    }),
    section('sv-first-responders', 'serviceBlock', {
      anchor: 'first-responders', num: '06', name: 'Military, police & first responder milestone events', chip: 'First responders',
      title: 'Honour those who serve.',
      body: 'Promotions, graduations, retirements and awards for military, police, fire and paramedic services, styled with pride, tradition and a polished finish for families and colleagues.',
      includes: ['Ceremony stage & entrance styling', 'Colours, crests and insignia displays', 'Reception tables & centrepieces', 'Photo and presentation areas'],
      priceLabel: '', price: '', ctaLabel: 'Plan a milestone event', ctaTo: CONTACT_URL,
      image: pic('first-responders-ceremony.jpg', 'Fire and emergency services graduates saluting in a line in front of a ladder truck, with helmets and turnout gear displayed'), flip: true,
    }),
    section('sv-veterans', 'serviceBlock', {
      anchor: 'veterans', num: '07', name: 'Veterans memorials & remembrance ceremonial events', chip: 'Remembrance',
      title: 'A fitting tribute to those we remember.',
      body: 'We create respectful, moving settings for veterans memorials and remembrance ceremonies: wreath and floral tributes, memorial displays and calm, dignified staging for families and communities.',
      includes: ['Wreaths & floral tributes', 'Memorial and photo displays', 'Ceremony staging & seating', 'Reception and gathering spaces'],
      priceLabel: '', price: '', ctaLabel: 'Speak with us', ctaTo: CONTACT_URL,
      image: pic('veterans-memorial-wreaths.jpg', 'Memorial wreaths of white and red flowers with blue ribbons at a veterans memorial wall'), flip: false,
    }),
    cta('sv-cta', 'Tell us about your occasion.', 'Share the date, venue and what you have in mind, and we will come back with first ideas.', 'Contact us'),
  ],
};

export const PAGE_DEFAULTS = {
  home: HOME,
  'about-us': ABOUT,
  services: SERVICES,
  'corporate-events': CORPORATE,
  weddings: WEDDINGS,
  'other-events': OTHER,
  'contact-us': CONTACT,
  404: NOT_FOUND,
};

export const DEFAULTS = { ...PAGE_DEFAULTS, _global: GLOBAL };

export const pageTitleFor = (slug) => (slug === '_global' ? 'Site settings' : DEFAULTS[slug]?.meta?.title || slug);
