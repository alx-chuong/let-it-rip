// Made-up samples, used by the tests and the preview page.
export const RUNNERS = { name: 'My running shoes', born: '2020', died: '2026', epitaph: 'Went the distance.', status: 'gone', sky: 'dusk', look: 'shoe',
  eulogy: ['They came out of the box white. That lasted one puddle.', 'Six years, four half marathons, and one very fast walk away from a goose.', 'The left one went first. The right one never complained.', 'They got you home every single time.'],
  mourners: [{ look: 'sock', label: 'left sock' }, { look: 'mug', label: 'the coffee after' }, { look: 'bear', label: 'the goose’s lawyer' }] };
export const REPO = { name: 'todo-app-final-v2', born: 'Mar 2023', died: 'Mar 2023', epitaph: 'It is on the list.', status: 'gone', sky: 'rain',
  drawing: { face: { x: 47, y: 52 }, shapes: [{ kind: 'rect', x: 10, y: 14, w: 80, h: 86, r: 6, fill: '#f4efe2' }, { kind: 'rect', x: 74, y: 14, w: 16, h: 86, r: 6, fill: '#d9cfb8' }, { kind: 'rect', x: 10, y: 14, w: 80, h: 14, r: 6, fill: '#d8465e' }, { kind: 'rect', x: 17, y: 34, w: 9, h: 9, r: 2, stroke: '#4a3552', width: 2 }, { kind: 'path', d: 'M18 38l3 4 7-10', stroke: '#3f8f7a', width: 3 }, { kind: 'rect', x: 17, y: 72, w: 9, h: 9, r: 2, stroke: '#4a3552', width: 2 }, { kind: 'rect', x: 17, y: 86, w: 9, h: 9, r: 2, stroke: '#4a3552', width: 2 }, { kind: 'line', x: 32, y: 77, x2: 66, y2: 77, stroke: '#bfb198', width: 3 }, { kind: 'line', x: 32, y: 91, x2: 58, y2: 91, stroke: '#bfb198', width: 3 }] },
  eulogy: ['Eleven commits. Nine of them were called “fix”.', 'It had dark mode before it had a save button.', 'It leaves behind 41,000 files in node_modules, who never knew it well.', 'One box was ticked. Set up repo.'],
  mourners: [{ look: 'laptop', label: 'localhost:3000' }, { look: 'folder', label: 'node_modules' }, { look: 'document', label: 'empty README' }, { look: 'robot', label: 'Dependabot' }] };
export const MEETING = { name: 'The meeting that was an email', born: '2009', status: 'should_go', epitaph: 'Let’s circle back.', sky: 'noon',
  drawing: { face: { x: 50, y: 56 }, shapes: [{ kind: 'rect', x: 8, y: 22, w: 84, h: 78, r: 8, fill: '#ffffff' }, { kind: 'rect', x: 76, y: 22, w: 16, h: 78, r: 8, fill: '#dbe4ee' }, { kind: 'rect', x: 8, y: 22, w: 84, h: 20, r: 8, fill: '#3a86a8' }, { kind: 'rect', x: 24, y: 12, w: 7, h: 18, r: 3, fill: '#2b1436' }, { kind: 'rect', x: 68, y: 12, w: 7, h: 18, r: 3, fill: '#2b1436' }, { kind: 'text', x: 48, y: 87, size: 17, text: '60 min', fill: '#c43c5c' }] },
  eulogy: ['It took one hour, every week, from nine people.', 'It opened with the weather and closed with “let’s take this offline”.', 'Somebody was always on mute. Honestly, they won.', 'We are gathered here today. That is rather the problem.'],
  mourners: [{ look: 'mug', label: 'third coffee' }, { look: 'laptop', label: '“can you see it?”' }, { look: 'plant', label: 'office plant' }, { look: 'phone', label: 'dialled in' }] };
export const CEMETERY = { title: 'The junk drawer', sky: 'night', graves: [
  { name: 'Left sock', born: '2021', died: '2024', epitaph: 'Survived by right sock.', look: 'sock' }, { name: 'The good kettle', born: '2009', died: '2025', epitaph: 'It used to sing.', look: 'kettle' }, { name: 'Bread maker', born: '2020', died: '2020', epitaph: 'We meant to.', look: 'toaster' },
  { name: 'Phone, third of its name', born: '2019', died: '2022', epitaph: 'Face down, as it lived.', look: 'phone' }, { name: 'Fern', born: 'April', died: 'May', epitaph: 'We did water it. That was the issue.', look: 'plant' }, { name: 'Novel_draft_FINAL', born: '2018', status: 'dying', epitaph: 'Chapter one was strong.', look: 'document' }, { name: 'New folder (7)', epitaph: 'Nobody looked inside.', look: 'folder' }] };

export const NEW_YEAR = {
  name: '2026', drawing: { ...MEETING.drawing, shapes: [...MEETING.drawing.shapes.slice(0,-1), { kind: 'text', text: 'DEC 31', x: 50, y: 88, size: 16, fill: '#cc3848' }] },
  entrance: 'Give it up for the longest twelve months of the year.',
  toast: 'To the resolutions we faithfully recycled.', boarding: 'One carry-on. Leave the gym membership here.',
  delay: 'Wait! I still have a free trial running.', reply: 'We cancelled it in February. Probably.',
  stamp: 'Forwarded to next year',
  guests: [{ look: 'shoe', label: 'January’s shoe' }, { look: 'plant', label: 'the sole survivor' }, { look: 'mug', label: 'the fertiliser' }, { look: 'plant', label: 'the cutting' }],
  toasts: ['We started the year with a five-year plan.', 'By March we were watering me with leftover coffee.', 'And look at you. Absolutely thriving.', 'I can hear colours.'],
  finale: 'Hello, 2027! Decaf this time.',
};
export const LAUNCH = {
  name: 'The beta', look: 'app',
  entrance: 'A warm welcome to our most stable known issue.',
  toast: 'To the testers who clicked it twice, just to be sure.',
  boarding: 'Please accept the terms before leaving Earth.',
  delay: 'Installing update 1 of 947…', reply: 'Skip for now. We trained for this.',
  stamp: 'Works on the moon',
  guests: [{ look: 'robot', label: 'QA department' }, { look: 'laptop', label: 'the only laptop' }, { look: 'app', label: 'production' }, { look: 'laptop', label: 'same laptop' }],
  toasts: ['To the beta. We tested it on every machine.', 'There was one machine.', 'And it worked beautifully.', 'On me.'],
  finale: 'We’re live! Please all use the same laptop.',
};
export const CANCELLED = {
  name: 'The weekly meeting', drawing: MEETING.drawing,
  entrance: 'A big hand for the hour that somehow took all morning.',
  toast: 'To getting Tuesdays back. All nine of us.',
  boarding: 'Please board now. There will be no breakout rooms.',
  delay: 'Could we reschedule?', reply: 'Done. You’ve been moved to space.',
  stamp: 'Declined · All occurrences',
  guests: [{ look: 'mug', label: 'the third coffee' }, { look: 'phone', label: 'muted since May' }, { look: 'plant', label: 'the office plant' }, { look: 'laptop', label: 'screen share' }],
  toasts: ['It brought nine people together every Tuesday.', 'Against their will.', 'Its greatest achievement was occasionally being cancelled.', 'Can everyone see my rocket?'],
  finale: 'This could have been a firework.',
};
export const SNOOZE = {
  name: 'Hitting snooze',
  drawing: { face: { x: 50, y: 59 }, shapes: [
    { kind: 'line', x: 30, y: 85, x2: 20, y2: 99, stroke: '#311747', width: 7 },
    { kind: 'line', x: 70, y: 85, x2: 80, y2: 99, stroke: '#311747', width: 7 },
    ...[21,79].map(x => ({ kind: 'ellipse', x, y: 20, w: 34, h: 29, fill: '#ffbe4a' })),
    { kind: 'ellipse', x: 50, y: 55, w: 86, h: 86, fill: '#ef4059' },
    { kind: 'ellipse', x: 50, y: 55, w: 70, h: 70, fill: '#fff3ce' },
    { kind: 'text', x: 50, y: 35, size: 13, text: '7:09' },
  ] },
  entrance: 'Please welcome our guest. We woke it up specially.',
  toast: 'To breakfast at a table instead of over the sink.',
  boarding: 'The duvet has exceeded the baggage allowance.',
  delay: 'Just five more minutes?', reply: 'Objection overruled.',
  stamp: 'Case closed at 7:09',
  guests: [{ look: 'bear', label: 'pillow’s lawyer' }, { look: 'mug', label: 'the morning shift' }, { look: 'bear', label: 'the defence' }, { look: 'shoe', label: 'already out the door' }],
  toasts: ['My client requests nine more minutes.', 'You said that nine minutes ago.', 'I’d like to appeal.', 'You can do that from orbit.'],
  finale: 'For once, a launch right on time.',
};
