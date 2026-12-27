// One place for everything Google reads: page titles, descriptions and the text of the sport pages.
// Used by the website (Seo.tsx, SportPage.tsx) and by the build step that writes a ready HTML file per page (prerender.tsx).
import { SITE, fullAddress, mapsUrl } from './site'

export const ORIGIN = `https://${SITE.domain}`

export type SportInfo = {
  slug: string; sport: string; heading: string; title: string; description: string
  lead: string; about: string[]; learn: [string, string][]; faqs: [string, string][]
}

const call = `Call ${SITE.phone}.`
const place = `Global Sports Academy is at ${fullAddress()}.`

export const SPORT_PAGES: SportInfo[] = [
  {
    slug: 'fencing', sport: 'Fencing', heading: 'Fencing classes in Namakkal',
    title: 'Fencing Classes in Namakkal | Global Sports Academy',
    description: `Learn fencing in Namakkal: epee, foil and sabre coaching for beginners and competitors at Global Sports Academy, Mudhalaipatti. Book a trial. ${call}`,
    lead: 'Epee, foil and sabre coaching for children and young athletes, from the first lunge to competition bouts.',
    about: [
      'Fencing is an Olympic sport where two athletes try to score touches with a light, blunt-tipped weapon. It trains quick feet, sharp reactions and the habit of thinking one move ahead.',
      'Fencing has three weapons. In foil, only the torso counts as target. In epee, the whole body counts. In sabre, touches are scored above the waist with the edge as well as the point.',
    ],
    learn: [
      ['Stance and footwork', 'On guard position, advance, retreat and changes of pace.'],
      ['Attack', 'The lunge, extension and simple feints.'],
      ['Defence', 'Parries, ripostes and keeping the right distance.'],
      ['Bouts and rules', 'How touches are scored, and how to manage a bout.'],
    ],
    faqs: [
      ['Is fencing safe for children?', 'Fencers wear a mask, a protective jacket and a glove, and the weapons have a blunt tip. Safety rules and handling come before any bout.'],
      ['Which weapon should a beginner choose?', 'There is no single right answer. Tell the coach your child’s age and interest, and the coach will suggest epee, foil or sabre after a short assessment.'],
    ],
  },
  {
    slug: 'table-tennis', sport: 'Table Tennis', heading: 'Table tennis coaching in Namakkal',
    title: 'Table Tennis Coaching in Namakkal | Global Sports Academy',
    description: `Table tennis coaching in Namakkal for every age group: footwork, spin, serve and match play at Global Sports Academy, Mudhalaipatti. ${call}`,
    lead: 'Structured levels covering footwork, spin, serve and match play, with preparation for tournaments.',
    about: [
      'Table tennis rewards timing, touch and fast feet. It is easy to start, and there is always a new spin or serve to learn.',
      'Beginners first build a steady forehand and backhand. After that, training moves on to spin, serve and receive, and then to playing full matches.',
    ],
    learn: [
      ['Grip and basic strokes', 'Forehand and backhand drive and push, with a relaxed grip.'],
      ['Footwork', 'Side steps, recovery and balance between shots.'],
      ['Spin and serve', 'Topspin, backspin and sidespin, plus reading the other player’s serve.'],
      ['Match play', 'Point patterns, scoring and staying calm in close games.'],
    ],
    faqs: [
      ['Can a complete beginner join table tennis?', 'Yes. New players start with grip, basic strokes and footwork, and move up a level when they are ready.'],
      ['Do you prepare players for tournaments?', 'Yes. Match play and tournament preparation are part of the training as players progress.'],
    ],
  },
  {
    slug: 'carrom', sport: 'Carrom', heading: 'Carrom coaching in Namakkal',
    title: 'Carrom Coaching in Namakkal | Global Sports Academy',
    description: `Carrom coaching in Namakkal: striking control, cuts, rebounds and tournament routines for every age at Global Sports Academy, Mudhalaipatti. ${call}`,
    lead: 'Precision, striking control and tournament routines for every age group.',
    about: [
      'Most families know carrom as a home game. Played as a sport, it needs a steady hand, a clear plan for the board and real concentration.',
      'Coaching turns casual play into repeatable skill: the same strike, the same angle and the same result under match pressure.',
    ],
    learn: [
      ['Grip and strike', 'A comfortable grip and a clean, controlled release.'],
      ['Shots', 'Straight shots, cuts, doubles and rebounds.'],
      ['Board planning', 'Choosing the order of coins and covering the queen.'],
      ['Match routine', 'Fouls, scoring and concentration over a full board.'],
    ],
    faqs: [
      ['Is carrom a competitive sport?', 'Yes. Carrom has organised tournaments at district, state and national level in India.'],
      ['What age is right to start carrom?', 'Children can start in the Sub Junior group, as soon as they can sit comfortably at the board and handle the striker.'],
    ],
  },
  {
    slug: 'chess', sport: 'Chess', heading: 'Chess classes in Namakkal',
    title: 'Chess Classes in Namakkal | Global Sports Academy',
    description: `Chess classes in Namakkal for children and students: openings, tactics, endgames and rated-play coaching at Global Sports Academy, Mudhalaipatti. ${call}`,
    lead: 'Tactics, openings, endgames and rated-play coaching, with results tracked as your child improves.',
    about: [
      'Chess teaches a child to slow down, look at the whole board and take responsibility for each decision.',
      'Lessons start with how the pieces move and simple checkmates. Later, students study tactics, opening plans and endgames, and review their own games to see what to fix.',
    ],
    learn: [
      ['Basics', 'Piece movement, check, checkmate and good opening habits.'],
      ['Tactics', 'Forks, pins, skewers and calculating a few moves ahead.'],
      ['Openings and endgames', 'Sound plans for the first moves, and how to finish a winning position.'],
      ['Tournament play', 'Clock use, writing down moves and learning from each game.'],
    ],
    faqs: [
      ['Does my child need to know chess before joining?', 'No. Beginners start with the pieces and the rules. Players who already know the game are placed at a suitable level.'],
      ['Do you coach for rated tournaments?', 'Yes. Rated-play coaching is available, and results are recorded so you can follow progress.'],
    ],
  },
  {
    slug: 'archery', sport: 'Archery', heading: 'Archery training in Namakkal',
    title: 'Archery Training in Namakkal | Global Sports Academy',
    description: `Archery training in Namakkal for beginners and competitors: stance, release, scoring and safe range routines at Global Sports Academy, Mudhalaipatti. ${call}`,
    lead: 'Stance, release and scoring with safe range routines, for beginners and competitors.',
    about: [
      'Archery is a calm sport with a clear goal: repeat the same good shot again and again. It builds posture, patience and focus.',
      'New archers learn range safety first, then a simple shot routine at a short distance. Distance and scoring come once the routine is steady.',
    ],
    learn: [
      ['Range safety', 'When to shoot, when to wait and how to handle a bow and arrows.'],
      ['Stance and draw', 'Balanced posture, grip and a smooth draw.'],
      ['Aim and release', 'A steady anchor point, a clean release and follow-through.'],
      ['Scoring', 'Reading the target, grouping arrows and keeping score.'],
    ],
    faqs: [
      ['Is archery suitable for beginners?', 'Yes. Beginners start close to the target with a simple routine, and move back as their shots become consistent.'],
      ['How is safety handled in archery?', 'Every session follows range routines: a clear shooting line, and arrows collected only when everyone has finished shooting.'],
    ],
  },
  {
    slug: 'physical-fitness', sport: 'Physical Fitness', heading: 'Physical fitness training in Namakkal',
    title: 'Fitness Training in Namakkal | Global Sports Academy',
    description: `Physical fitness training in Namakkal for young athletes: strength, mobility and conditioning at Global Sports Academy, Mudhalaipatti. ${call}`,
    lead: 'Strength, mobility and conditioning built around each sport.',
    about: [
      'Every sport is easier with a stronger, more mobile body. Fitness training at the academy supports the sport a student plays and suits students who want to get active.',
      'Sessions look at how a student moves first. Work then builds step by step, with good form before heavier effort.',
    ],
    learn: [
      ['Mobility', 'Warm-up, flexibility and moving well through a full range.'],
      ['Strength', 'Bodyweight and basic strength work with correct form.'],
      ['Speed and agility', 'Quick starts, changes of direction and coordination.'],
      ['Conditioning', 'Stamina that matches the demands of the sport.'],
    ],
    faqs: [
      ['Can I join only for fitness?', 'Ask us when you call or send the form. Tell us your goal and age, and we will suggest a suitable batch.'],
      ['Is fitness training suitable for children?', 'Training for younger students focuses on movement, coordination and good form. Please tell us about any health condition before the first session.'],
    ],
  },
]

export const sportPath = (slug: string) => `/sports/${slug}`
export const sportByName = (name: string) => SPORT_PAGES.find((s) => s.sport === name)

export type PageMeta = { title: string; description: string }
export const PAGES: Record<string, PageMeta> = {
  '/': {
    title: 'Global Sports Academy | Indoor Sports Academy in Namakkal',
    description: `Indoor sports academy in Namakkal: fencing, table tennis, carrom, chess, archery and fitness coaching for every age category. Book a trial class. ${call}`,
  },
  ...Object.fromEntries(SPORT_PAGES.map((s) => [sportPath(s.slug), { title: s.title, description: s.description }])),
  '/privacy': {
    title: 'Privacy policy and terms | Global Sports Academy',
    description: 'How Global Sports Academy, Namakkal, handles student and parent information in its website and app.',
  },
}

const ACADEMY = `${ORIGIN}/#academy`

/** Structured data for one page, written into the HTML at build time. */
export function jsonLd(path: string) {
  const graph: object[] = [
    { '@type': 'WebSite', '@id': `${ORIGIN}/#website`, name: SITE.name, alternateName: ['GSA', 'Global Sports Academy Namakkal'], url: `${ORIGIN}/`, inLanguage: 'en-IN', publisher: { '@id': ACADEMY } },
    {
      '@type': 'SportsActivityLocation', '@id': ACADEMY, name: SITE.name, url: `${ORIGIN}/`,
      logo: `${ORIGIN}/logo.png`, image: [`${ORIGIN}/og.jpg`, `${ORIGIN}/logo.png`],
      description: 'Indoor sports academy in Namakkal offering fencing, table tennis, carrom, chess, archery and physical fitness training.',
      telephone: `+${SITE.phoneIntl}`, hasMap: mapsUrl(),
      address: { '@type': 'PostalAddress', streetAddress: SITE.addressLines[0], addressLocality: 'Namakkal', addressRegion: 'Tamil Nadu', postalCode: SITE.pincode, addressCountry: 'IN' },
      areaServed: { '@type': 'AdministrativeArea', name: 'Namakkal district, Tamil Nadu' },
      makesOffer: SPORT_PAGES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.heading, url: ORIGIN + sportPath(s.slug) } })),
    },
  ]
  const s = SPORT_PAGES.find((x) => sportPath(x.slug) === path)
  if (s) graph.push(
    { '@type': 'Service', '@id': `${ORIGIN + path}#service`, name: s.heading, serviceType: `${s.sport} coaching`, description: s.lead, url: ORIGIN + path, provider: { '@id': ACADEMY }, areaServed: { '@type': 'City', name: 'Namakkal' } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` }, { '@type': 'ListItem', position: 2, name: s.heading, item: ORIGIN + path }] },
  )
  return { '@context': 'https://schema.org', '@graph': graph }
}

export const whereAnswer = `${place} ${call.replace('Call', 'Call or WhatsApp')}`
