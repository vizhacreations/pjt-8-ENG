/*
  Vintage Garden (engagement) – the couple's details.
  ---------------------------------------------------
  Tap the carved garden doors: they open onto the rose terrace, the couple dance, and from
  0:07 of the film their names are written into the sky above them, each with their family
  underneath, while the film finishes under the rose arch.

  Edit the text between the quotes. Keep the commas and brackets as they are.
  Anything left as '' is simply left out.
*/
window.INVITE = {
  couple: {
    bride: 'Trisha',
    groom: 'Madhan'
  },

  /* the page after the film: under the Mughal arch, above the names and families */
  invite: {
    heading: 'We Joyfully Invite You',
    intro: 'Together with our beloved families, we request the honour of your gracious presence as two hearts promise forever at the engagement ceremony of'
  },

  /* the names are written in this order (in the film and under the arch), with "&" between them */
  order: ['groom', 'bride'],

  /* the line under each name. relation: the words before the parents' names. */
  families: {
    bride: { relation: '', parents: '' },
    groom: { relation: '', parents: '' }
  },

  /* after the arch: the Save the Date glitter heart scratch card & Add to Calendar button */
  scratch: {
    eyebrow: 'Save the date',
    title: 'The Engagement Day',
    hint: 'Scratch the heart to reveal'
  },
  date: {
    weekday: 'Monday',
    day: '18',
    month: 'December',
    year: '2028',
    time: '6:00 PM Onwards'
  },

  /* after the date: the couple's portrait, with the day and time (from `date` above) and the place
     written in the empty arch above them. heading: a small line at the top ('' = none). */
  venue: {
    heading: 'When & Where',
    name: 'Dhanalakshmi Srinivasan Hotel',
    address: 'Perambalur',
    // what "Get directions" searches for in Google Maps ('' = the name and address above)
    mapsQuery: 'Dhanalakshmi Srinivasan Hotel, Perambalur',
    mapsUrl: 'https://share.google/LXV5YDXeyVF1Wt11l'
  },

  /* the countdown in the four hanging gold frames, after the portrait: to the start of the
     ceremony, in ISO format with the time zone ('' = no countdown). The labels (Days, Hours,
     Minutes, Seconds) are drawn in the picture. done: the line shown once the moment has come. */
  countdown: {
    to: '2028-12-18T18:00:00+05:30',
    done: 'Today is the day'
  },

  /* RSVP (after the countdown, behind the garden door, which swings open onto it).
     events / dateLong: also read by `npm run invite`, which sets up the couple's reply dashboard.
     endpoint: where replies are sent; `npm run invite` fills it in as '/api/rsvp/<slug>'. Left
     empty (the demo), a reply stays in the guest's own browser.
     turnstileSiteKey: Cloudflare Turnstile, a quiet "not a robot" check. */
  events: [{ key: 'ring-ceremony', name: 'Ring Ceremony' }],
  dateLong: 'Monday, 18 December 2028',
  rsvp: {
    eyebrow: 'Kindly respond',
    title: 'Will you join us?',
    deadline: '8 December 2028',
    maxGuests: 6,
    endpoint: '',
    turnstileSiteKey: ''
  },

  /* the ending: the thank-you in the sky above the garden terrace (the last picture on the page),
     then the couple's names, families and the date (from dateLong above) */
  closing: {
    heading: 'Thank You',
    text: 'Your presence, blessings and love will make our celebration truly special.',
    families: 'Along with our beloved families'
  },

  /* the song: starts with the tap that opens the doors (phones allow sound only from a tap).
     media/song.mp3 is "Ishq Bulaava" already cut to start at 0:35 of the song, with a 3-second
     fade-in and a soft fade-out at its end (so it loops gently). '' = no song. volume: 0 to 1
     (on iPhones the phone's own volume buttons decide). */
  music: {
    src: 'media/song.mp3',
    volume: 0.7
  }
};
