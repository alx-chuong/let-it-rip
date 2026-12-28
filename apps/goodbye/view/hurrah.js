// The crew speaks in seating order. Older calls can omit all the new lines.
export function script(p) {
  const cue = (act, main, sub, button, big = false, index = 0) =>
    ({ act, caption: [main, sub, big], button, index });
  return [
    cue('welcome', 'The Last Hurrah', 'Pull the gold cord to begin.', 'Open curtains', true),
    cue('entrance', p.entrance || 'A round of applause while we check the return policy.', 'Tap the mic to start the roast.', 'Pass the mic'),
    ...p.toasts.map((text, i) => cue('roast', text, p.guests[i % p.guests.length].label,
      i + 1 === p.toasts.length ? 'Raise a glass' : 'Pass the mic', false, i)),
    cue('toast', 'Glasses up!', 'Slide the glasses together or tap to clink.', 'Clink!', true),
    cue('clink', p.toast || 'To the good times. And to the exceptionally good timing of this exit.', '', 'Bring out the rocket'),
    cue('decorate', 'Give it some flair.', 'Tap the rocket to place stickers.', 'Pack cargo', true),
    cue('cargo', 'One carry-on.', '', 'Boarding', true),
    cue('board', p.boarding || 'Your ride is here.', 'Drag the passenger into the hatch.', 'All aboard'),
    cue('loaded', 'Window seat. No layovers.', 'Next stop, very far away.', 'Count down'),
    ...[3,2,1].map(n => cue('count', String(n),
      ['Tap the spark or trace the fuse.', 'Tray tables up.', 'Last call for emotional baggage.'][n-1],
      n === 1 ? 'Light the fuse' : 'Keep counting', true, n)),
    cue('fuse', 'Stand back…', 'Mind the eyebrows.', 'Skip launch', true),
    cue('stall', p.delay || 'Is it too late to change seats?', 'A word from the passenger', 'Skip launch'),
    cue('flight', p.reply || 'We have liftoff!', 'Please wave. This is the expensive bit.', 'Skip launch'),
    cue('show', 'Light up the sky!', 'Tap anywhere for fireworks and confetti.', 'See finale', true),
    cue('cheer', p.finale, 'Tap the sky for an encore.', 'Make poster', true),
    cue('photo', p.stamp || 'One way · No returns', 'The Last Hurrah · ' + p.name, '', true),
  ];
}

export const cargo = ['One tiny parachute', 'Emergency cake', 'A very long extension cord'];
export const duration = { fuse: 1.8, stall: 2.6, flight: 2.4, show: 6 };

