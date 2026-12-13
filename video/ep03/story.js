// Episode 03 – "POV: You're the radio operator on the Titanic". *word* = red keyword.
// Told as a real-time countdown: the HUD shows ship's time.
export const STORY = {
  en: {
    title: ["POV: You're the radio operator", 'on the *Titanic*'],
    hudLabel: 'SHIP TIME',
    captions: [
      [4.7, 7.4, 'A faint *shudder* runs through the ship.'],
      [7.6, 10.2, 'Nobody thinks it\'s *serious*.'],
      [10.4, 13.0, 'Then the Captain is at the *door*.'],
      [13.2, 15.8, '"Send the call for *assistance*."'],
      [16.0, 18.6, 'CQD. CQD. Position 41.46 N, 50.14 W.'],
      [18.8, 21.4, 'You suggest the new signal: *SOS*.'],
      [21.6, 24.2, 'A reply. The *Carpathia* is coming.'],
      [24.4, 27.0, 'She is four hours away.'],
      [27.2, 29.8, 'The Titanic has about *two*.'],
      [30.0, 32.6, 'The floor begins to *tilt*.'],
      [32.8, 35.4, 'The lights are *failing*.'],
      [35.6, 38.2, '"You can do no more. Save *yourselves*."'],
      [38.4, 41.0, 'Your partner keeps *sending*.'],
      [41.2, 43.8, 'You tie a lifebelt around *him*.'],
      [44.0, 46.4, 'Then the sea comes through the *door*.'],
      [46.8, 49.4, 'The water takes the *deck*.'],
      [49.6, 52.2, 'You cling to an overturned *lifeboat*.'],
      [52.4, 54.8, 'Then the ship is *gone*.'],
      [55.0, 57.0, 'At dawn: the *Carpathia*.'],
    ],
    sub: [
      [4.4, 10.4, 'NORTH ATLANTIC'],
      [10.4, 21.6, 'CQD · SOS'],
      [21.6, 30.0, 'CARPATHIA · 58 MILES'],
      [30.0, 35.6, 'LISTING TO PORT'],
      [35.6, 46.6, 'ABANDON SHIP'],
      [46.6, 55.0, 'WATER 28°F'],
      [55.0, 99, 'RESCUE'],
    ],
    end: {
      kicker: 'DRAMATIZATION',
      title: ['The Last', 'Distress Call'],
      body: [
        "The Titanic's two wireless operators sent",
        'distress calls for almost two hours.',
        'The junior operator survived on an',
        'overturned lifeboat. The senior did not.',
      ],
      question: 'Would *you* have stayed at the key?',
      brand: 'POINT OF NO RETURN',
    },
  },
};

// Morse transmissions: [start, end, text, unit seconds]. Shared with audio.py (keep in sync).
export const KEYING = [
  [5.2, 10.0, 'TR MSG CAPE RACE', 0.062],
  [16.1, 18.7, 'CQD CQD MGY', 0.066],
  [19.3, 21.5, 'SOS SOS MGY', 0.066],
  [32.9, 35.3, 'CQD SOS MGY', 0.07],
  [38.5, 41.1, 'SOS SOS CQD', 0.072],
];
