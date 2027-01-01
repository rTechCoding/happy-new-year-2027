/* ==========================================================================
   CURATED DATA FOR HAPPY NEW YEAR 2027 CELEBRATION 
   ========================================================================== */

const HNY_DATA = {
  quotes: [
    { text: '“A new year is not just a date, but a new chapter of life.”', author: '— Unknown' },
    { text: '“Write it on your heart that every day is the best day in the year.”', author: '— Ralph Waldo Emerson' },
    { text: '“Tomorrow is the first blank page of a 365-page book. Write a good one.”', author: '— Brad Paisley' },
    { text: '“Cheers to a new year and another chance for us to get it right.”', author: '— Oprah Winfrey' },
    { text: '“Your present circumstances don’t determine where you can go; they merely determine where you start.”', author: '— Nido Qubein' },
    { text: '“In 2027, dare to dream louder, shine brighter, and love deeper.”', author: '— Celebration 2027' }
  ],

  wheelSlices: [
    { label: 'Love', color: '#ec4899', icon: '💖', message: 'Deep connections, warm laughter, and heartfelt moments find you effortlessly in 2027!' },
    { label: 'Career', color: '#f59e0b', icon: '🚀', message: 'A bold breakthrough opportunity awaits — your creativity and dedication will open big doors!' },
    { label: 'Success', color: '#8b5cf6', icon: '🏆', message: 'The seeds you planted in 2026 bloom into proud milestones and celebrated victories!' },
    { label: 'Happiness', color: '#06b6d4', icon: '✨', message: 'Simple joys, peaceful mornings, and spontaneous smiles light up every season ahead!' },
    { label: 'Travel', color: '#10b981', icon: '✈️', message: 'New horizons, passport stamps, and unforgettable sunset views are calling your name!' },
    { label: 'Health', color: '#3b82f6', icon: '🌿', message: 'Renewed energy, restful sleep, and vibrant vitality power every adventure of 2027!' },
    { label: 'Wealth', color: '#eab308', icon: '💎', message: 'Smart decisions and generous spirits bring growing abundance and peace of mind!' },
    { label: 'Surprise', color: '#f43f5e', icon: '🎁', message: 'An unexpected happy twist arrives before spring and changes everything for the better!' }
  ],

  quizQuestions: [
    {
      q: 'Which island nation is among the very first places on Earth to welcome the New Year?',
      options: ['Kiribati (Line Islands)', 'Iceland', 'Brazil', 'Madagascar'],
      answer: 0,
      fact: 'Kiritimati (Christmas Island) in Kiribati sits in UTC+14 and rings in the New Year first!'
    },
    {
      q: 'In Spain, what lucky tradition takes place during the 12 midnight chimes?',
      options: ['Lighting lanterns', 'Eating 12 grapes', 'Ringing a brass bell', 'Jumping three times'],
      answer: 1,
      fact: 'Eating one grape per chime symbolizes good luck for each of the 12 months ahead.'
    },
    {
      q: 'Which country is famous for watching the giant crystal ball drop at Times Square?',
      options: ['United Kingdom', 'Canada', 'United States', 'Australia'],
      answer: 2,
      fact: 'The Times Square Ball Drop in New York City began on New Year’s Eve 1907!'
    },
    {
      q: 'What does the traditional Scottish song “Auld Lang Syne” roughly mean?',
      options: ['Bright New Morning', 'Times Gone By', 'Golden Future', 'Dance Together'],
      answer: 1,
      fact: 'Written by Robert Burns in 1788, it celebrates cherished memories and old friendships.'
    },
    {
      q: 'Which ancient civilization is credited with the earliest recorded New Year celebration ~4,000 years ago?',
      options: ['Ancient Babylonians', 'Vikings', 'Mayans', 'Spartans'],
      answer: 0,
      fact: 'The Babylonians celebrated Akitu around the spring equinox for 11 festive days.'
    },
    {
      q: 'In Denmark, people sometimes playfully smash old plates on friends’ doorsteps on New Year’s Eve to wish them what?',
      options: ['Loud music', 'Good luck & friendship', 'Endless travel', 'Extra snow'],
      answer: 1,
      fact: 'A bigger pile of friendly broken dishes means more loyal friends in the new year!'
    },
    {
      q: 'How many days are in the year 2027?',
      options: ['364 days', '365 days', '366 days', '360 days'],
      answer: 1,
      fact: '2027 is a common year (the next leap year is 2028) — 365 brand-new chances!'
    },
    {
      q: 'Which vibrant harbor city is world-famous for its early mega-fireworks over an Opera House?',
      options: ['Sydney', 'Lisbon', 'Dubai', 'Vancouver'],
      answer: 0,
      fact: 'Sydney Harbour hosts one of the first major global fireworks spectacles each year!'
    }
  ],

  surprises: [
    { icon: '🎟️', type: 'Golden Pass', title: '2027 Unstoppable Year Voucher', text: 'Redeemable for 365 days of courage, kindness, and bold leaps toward your biggest dream!' },
    { icon: '🌟', type: 'Lucky Prediction', title: 'A Starry Turning Point', text: 'Between March and June 2027, an inspiring conversation sparks a joyful new chapter.' },
    { icon: '📜', type: 'Midnight Blessing', title: 'Wish of Light & Peace', text: 'May your home stay warm, your laughter stay loud, and your worries stay wonderfully small.' },
    { icon: '🎉', type: 'Celebration Bonus', title: 'Confetti Shower Unlocked!', text: 'Extra fireworks & confetti burst across the screen just for you. Happy New Year 2027!' },
    { icon: '🧭', type: 'Adventure Token', title: 'Passport to Wonder', text: 'Plan one spontaneous weekend trip in 2027 — memories last far longer than things!' },
    { icon: '💎', type: 'Wisdom Gem', title: 'Golden Rule for 2027', text: 'Progress beats perfection every single day. Celebrate every tiny step forward!' }
  ],

  greetingTemplates: [
    { id: 'midnight', name: 'Midnight Gold', bg1: '#070720', bg2: '#2d1261', accent: '#ffe066', text: '#ffffff', sub: '#fde68a' },
    { id: 'aurora', name: 'Neon Aurora', bg1: '#061a3d', bg2: '#0f766e', accent: '#38bdf8', text: '#f0f9ff', sub: '#a7f3d0' },
    { id: 'rose', name: 'Royal Rose', bg1: '#3b0724', bg2: '#831843', accent: '#fbcfe8', text: '#fff1f2', sub: '#fde68a' },
    { id: 'emerald', name: 'Emerald Luxe', bg1: '#04261c', bg2: '#065f46', accent: '#6ee7b7', text: '#ecfdf5', sub: '#fde68a' },
    { id: 'sunset', name: 'Golden Dusk', bg1: '#431407', bg2: '#9a3412', accent: '#fde047', text: '#fff7ed', sub: '#fed7aa' },
    { id: 'silver', name: 'Silver Frost', bg1: '#0f172a', bg2: '#334155', accent: '#e2e8f0', text: '#f8fafc', sub: '#93c5fd' }
  ],

  globalWishesSeed: [
    { id: 'gw1', code: 'US', country: 'United States', city: 'New York', greeting: 'Happy New Year!', x: 29.2, y: 29.5, name: 'Maya R.', wish: 'Wishing bright lights, big laughter, and peace across the globe in 2027!', likes: 128 },
    { id: 'gw2', code: 'GB', country: 'United Kingdom', city: 'London', greeting: 'Cheers to 2027!', x: 49.0, y: 21.5, name: 'Oliver H.', wish: 'Cheers from the Thames! May 2027 bring warmth and brilliant adventures.', likes: 94 },
    { id: 'gw3', code: 'IN', country: 'India', city: 'Mumbai', greeting: 'Naya Saal Mubarak!', x: 70.8, y: 42.0, name: 'Aarav S.', wish: 'Sending prosperity, joy, and unity to everyone worldwide in 2027!', likes: 215 },
    { id: 'gw4', code: 'CA', country: 'Canada', city: 'Toronto', greeting: 'Bonne Année!', x: 26.8, y: 25.0, name: 'Chloe L.', wish: 'From snowy skies to golden hearts — Happy New Year 2027!', likes: 76 },
    { id: 'gw5', code: 'AU', country: 'Australia', city: 'Sydney', greeting: 'Happy 2027, Mate!', x: 89.2, y: 68.5, name: 'Liam K.', wish: 'Happy 2027 from Down Under! The harbor fireworks are magical tonight!', likes: 112 },
    { id: 'gw6', code: 'JP', country: 'Japan', city: 'Tokyo', greeting: 'Akemashite Omedetou!', x: 88.2, y: 30.8, name: 'Hana T.', wish: 'Wishing serenity, health, and dazzling dreams across every sunrise.', likes: 164 },
    { id: 'gw7', code: 'BR', country: 'Brazil', city: 'Rio de Janeiro', greeting: 'Feliz Ano Novo!', x: 37.5, y: 63.0, name: 'Lucas M.', wish: 'Dancing into 2027 with music, hope, and endless celebration!', likes: 89 },
    { id: 'gw8', code: 'FR', country: 'France', city: 'Paris', greeting: 'Bonne Année 2027!', x: 50.8, y: 25.0, name: 'Camille D.', wish: 'Sparkling nights, timeless love, and unforgettable memories ahead!', likes: 103 },
    { id: 'gw9', code: 'DE', country: 'Germany', city: 'Berlin', greeting: 'Frohes Neues Jahr!', x: 54.0, y: 21.2, name: 'Jonas W.', wish: 'May bold ideas and bright friendships illuminate your entire 2027!', likes: 68 },
    { id: 'gw10', code: 'AE', country: 'UAE', city: 'Dubai', greeting: 'Sana Saeedah!', x: 64.5, y: 38.0, name: 'Layla A.', wish: 'Wishing golden skies, harmony, and soaring ambitions to the world!', likes: 141 }
  ],

  timelineMilestones: [
    { side: 'left', icon: '🌱', tag: 'Early 2026', title: 'Seeds of Vision', desc: 'New intentions sparked, bold creative ideas sketched, and foundations built for the future.' },
    { side: 'right', icon: '🔥', tag: 'Mid 2026', title: 'Momentum & Growth', desc: 'Challenges turned into stepping stones, friendships deepened, and skills leveled up.' },
    { side: 'left', icon: '🎇', tag: 'Dec 31, 2026', title: 'The Grand Countdown', desc: 'Cities around the world gather under glowing skies as the final seconds tick toward midnight.' },
    { side: 'right', icon: '🥂', tag: '00:00 — Jan 1, 2027', title: 'Welcome 2027!', desc: 'A fresh 365-day canvas ignites with fireworks, music, laughter, and limitless hope.' },
    { side: 'left', icon: '🚀', tag: 'Spring–Winter 2027', title: 'Dream • Celebrate • Achieve', desc: 'Turn resolutions into realities, collect joyful memories, and make 2027 truly unforgettable.' }
  ],

  timezones: [
    { city: 'Sydney', flag: '🇦🇺', tz: 'Australia/Sydney' },
    { city: 'Tokyo', flag: '🇯🇵', tz: 'Asia/Tokyo' },
    { city: 'New Delhi', flag: '🇮🇳', tz: 'Asia/Kolkata' },
    { city: 'London', flag: '🇬🇧', tz: 'Europe/London' },
    { city: 'New York', flag: '🇺🇸', tz: 'America/New_York' }
  ],

  galleryItems: [
    { src: 'assets/hero-skyline.png', title: 'Midnight Skyline Fireworks', category: 'fireworks', tag: 'Fireworks' },
    { src: 'assets/gallery-lanterns.png', title: 'Golden Sky Lanterns', category: 'atmosphere', tag: 'Lanterns' },
    { src: 'assets/gallery-toast.png', title: 'Midnight Champagne Sparkle', category: 'celebration', tag: 'Celebration' },
    { src: 'assets/gallery-aurora.png', title: 'Cosmic Aurora Horizon', category: 'atmosphere', tag: 'Aurora' },
    { src: 'assets/quote-summit.png', title: 'Summit of New Dreams', category: 'celebration', tag: 'Inspiration' },
    { src: 'assets/surprise-box.png', title: 'Magical Midnight Gift', category: 'fireworks', tag: 'Wonders' }
  ],

  sampleMemories: [
    { id: 'mem-1', img: 'assets/gallery-lanterns.png', caption: 'Lantern wishes over the water', date: 'Dec 2026', sample: true },
    { id: 'mem-2', img: 'assets/gallery-toast.png', caption: 'Toasting to unforgettable nights', date: 'Dec 2026', sample: true },
    { id: 'mem-3', img: 'assets/gallery-aurora.png', caption: 'Northern lights & starry dreams', date: 'Jan 2026', sample: true }
  ],

  sampleResolutions: [
    { id: 'res-1', title: 'Learn a new creative skill or language', cat: 'Growth', done: false },
    { id: 'res-2', title: 'Take a morning walk 4 days a week', cat: 'Health', done: true },
    { id: 'res-3', title: 'Plan a memorable trip with loved ones', cat: 'Travel', done: false },
    { id: 'res-4', title: 'Read 12 inspiring books in 2027', cat: 'Mindset', done: false }
  ],

  boothStickers: ['🎆', '🥂', '🎉', '⭐', '👑', '🎊', '💖', '✨', '🎁', '🎈', '🌟', '🥳']
};
