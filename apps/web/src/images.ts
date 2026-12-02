/**
 * Sample photographs, hotlinked from Unsplash (free to use under the Unsplash License) while the academy's own
 * photos are not uploaded yet. Once the R2 gallery has photos, the website uses those first and these are only
 * the fallback. Each entry keeps its photographer for the credit line in the footer.
 */
export type Sample = { id: string; sport: string; alt: string; by: string; pos?: string }

export const photo = (id: string, w = 1200, q = 70) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`

export const SAMPLES: Sample[] = [
  { id: '1505619656705-59ebc350b547', sport: 'Fencing', alt: 'Two fencers duelling in a gym', by: 'Eugene Lim' },
  { id: '1518928286447-dc161b7cd6fb', sport: 'Table Tennis', alt: 'A table tennis player serving', by: 'Marcus Clark' },
  { id: '1708268418738-4863baa9cf72', sport: 'Table Tennis', alt: 'Racket and ball on a table tennis table', by: 'Katja Ano' },
  { id: '1652558973276-365360d5024a', sport: 'Carrom', alt: 'Carrom board with coins and striker', by: 'Shamoil', pos: 'center 60%' },
  { id: '1763635031729-b3db264dd8c0', sport: 'Chess', alt: 'A child moving a chess piece', by: 'Bayern Lens' },
  { id: '1741790009218-d0cc7440a3c2', sport: 'Chess', alt: 'Two people playing chess by a window', by: 'Elijah Crouch' },
  { id: '1485802240079-a8245c843b95', sport: 'Archery', alt: 'Arrows in a shooting target', by: 'Quilia' },
  { id: '1510925751334-0fe90906839b', sport: 'Archery', alt: 'Children learning archery', by: 'Annie Spratt' },
  { id: '1620188467120-5042ed1eb5da', sport: 'Physical Fitness', alt: 'Barbell and weight plates in a gym', by: 'Eduardo Cano Photo Co.' },
  { id: '1761839258420-5c3e2f2e2a74', sport: 'Physical Fitness', alt: 'Lifting weights in a gym', by: 'Land O’Lakes, Inc.' },
]

export const samplesFor = (sport: string) => SAMPLES.filter((s) => s.sport === sport)
export const firstSample = (sport: string) => samplesFor(sport)[0] ?? SAMPLES[0]
export const CREDITS = Array.from(new Set(SAMPLES.map((s) => s.by)))
