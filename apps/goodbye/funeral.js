// What a funeral is: the shapes the AI may send, and a plain text version for apps that can't show the scene.
import { z } from 'zod';
import { years } from './years.js';

export const LOOKS = ['sock', 'mug', 'toaster', 'phone', 'shoe', 'jacket', 'plant', 'bear', 'kettle', 'document', 'folder', 'laptop', 'app', 'robot'];
export const SKIES = ['dusk', 'rain', 'night', 'snow', 'noon'];
export const STATUS = ['gone', 'leaving', 'dying', 'should_go'];
const text = (max, about) => z.string().trim().min(1).max(max).describe(about + " (max " + max + " characters)");
const at = z.number().min(-50).max(150);
const colour = z.string().max(32).describe('CSS colour, max 32 characters, such as #d8465e');

const shape = z.object({
  repeat: z.number().int().min(2).max(8).optional().describe('2 to 8 copies including original. Set dx or dy for spacing. Up to 40 shapes overall'),
  dx: z.number().min(-100).max(100).optional().describe('Horizontal step per copy'),
  dy: z.number().min(-100).max(100).optional().describe('Vertical step per copy'),
  kind: z.enum(['rect', 'ellipse', 'line', 'polygon', 'path', 'text']),
  x: at.optional().describe('rect: left edge. ellipse and text: centre. line: start'),
  y: at.optional().describe('rect: top edge. ellipse and text: centre. line: start'),
  w: z.number().min(0).max(200).optional().describe('width of a rect or ellipse'),
  h: z.number().min(0).max(200).optional().describe('height of a rect or ellipse'),
  r: z.number().min(0).max(100).optional().describe('rect: corner radius'),
  x2: at.optional().describe('line: end'),
  y2: at.optional().describe('line: end'),
  points: z.string().max(600).optional().describe('polygon, max 600 characters: "x,y x,y x,y"'),
  d: z.string().max(1200).optional().describe('path: SVG path data, max 1200 characters'),
  text: z.string().max(14).optional().describe('Up to 14 characters'),
  size: z.number().min(3).max(60).optional().describe('text: size'),
  fill: colour.optional(),
  stroke: colour.optional(),
  width: z.number().min(0).max(20).optional().describe('stroke width'),
});
const drawing = z.object({
  shapes: z.array(shape).min(1).max(40).refine(items => items.reduce((n, s) => n + (s.repeat ?? 1), 0) <= 40, 'At most 40 shapes including copies').describe('1 to 40 shapes including copies. Painted in order, back to front. Give each one its position, its size and a fill or stroke'),
  face: z.object({ x: at, y: at, light: z.boolean().optional().describe('true for pale ink, when the spot behind it is dark') }).optional().describe('Centre of its sad little face, which is about 30 wide and 25 high. Leave out for just below the middle. Keep that spot plain'),
}).describe('Your own flat drawing of it. Send this unless a look is that very thing. It goes in a square 100 wide and 100 high, stands on y=100, and x=50 is the middle. Big simple shapes in 3 to 6 colours, no background, one darker shade down the right side. Show a pattern with a few big marks, such as 8 polka dots rather than 30');

const dated = {
  name: text(48, 'What it was called, as people would say it'),
  born: z.string().trim().max(14).optional().describe('Year or short date (max 14 characters) it was made or came into their life, only if known. Never guess'),
  died: z.string().trim().max(14).optional().describe('Year or short date (max 14 characters) it ended. Leave out if it has not ended yet'),
  epitaph: text(90, 'One line for the headstone'),
  status: z.enum(STATUS).optional().describe('gone (default), leaving for something being given away or moving on, dying, or should_go for something still running that ought to stop'),
  // drawing comes first: an AI tends to fill in fields in this order, and should think of drawing before it sees the list of looks
  drawing: drawing.optional(),
  look: z.enum(LOOKS).optional().describe('A ready-made drawing in fixed colours, only when the thing is exactly this. For a near match, leave it out and send drawing. Ignored if you send a drawing'),
};

export const Party = z.object({
  name: text(48, 'The year, thing or milestone getting a happy send-off'),
  drawing: drawing.optional().describe('Draw the guest of honour in a 100 by 100 square, standing on y=100. Leave room for a smile.'),
  entrance: text(100, 'The MC introduces this particular passenger').optional(),
  toast: text(100, 'A short toast to what we get back').optional(),
  boarding: text(100, 'An absurd boarding announcement').optional(),
  delay: text(90, 'A last objection from the passenger when the engine stalls').optional(),
  reply: text(90, 'The crew answers the objection at ignition').optional(),
  stamp: text(36, 'One final comic stamp for the souvenir').optional(),
  look: z.enum(LOOKS).optional().describe('Guest of honour. Pick a symbol for an abstract thing.'),
  guests: z.array(z.object({ look: z.enum(LOOKS), label: text(24, 'Comic role in the story') })).min(2).max(4).optional().describe('2 to 4 guests'),
  toasts: z.array(text(180, 'A short roast line. Alternate speakers. Build to a punchline.')).min(2).max(6).describe('2 to 6 lines'),
  finale: text(90, 'A cheering last joke that calls back to the roast as the thing flies away'),
});

export const partyText = (p, scene) => [
  scene ? 'The Last Hurrah is on screen. Let the person lead the countdown.'
    : UNSEEN + ' Give the party in your reply instead, including every toast, countdown and cheer.',
  '', 'Cheers to ' + p.name + '!', ...(p.entrance ? [p.entrance] : []), ...p.toasts.map((t, i) => p.guests ? p.guests[i % p.guests.length].label + ': ' + t : t),
  p.toast || 'Glasses up!', p.boarding || 'One passenger. One way.', '3… 2… 1…',
  p.delay, p.reply, p.name + ' blasts off in a shower of confetti!', p.finale, p.stamp,
].filter(line => line !== undefined).join('\n');

export const Funeral = z.object({
  ...dated,
  eulogy: z.array(text(180, 'One eulogy line')).min(2).max(6).describe('2 to 6 lines. Read out one line at a time. Specific, true and short, with the best line last'),
  mourners: z.array(z.object({ look: z.enum(LOOKS), label: z.string().trim().max(24).optional().describe('Who they are (max 24 characters), such as "the last user"') })).max(4).optional().describe('Up to 4 who came. Pick looks that suit the story'),
  sky: z.enum(SKIES).optional().describe('dusk (default), rain, night, snow or noon'),
});
export const Cemetery = z.object({
  title: text(48, 'Name of the cemetery'),
  graves: z.array(z.object(dated)).min(1).max(24).describe('1 to 24 graves, oldest first. When there are more than 8, keep each drawing to a few shapes'),
  sky: z.enum(SKIES).optional(),
});

// Discovery only. Full schemas still validate calls from clients with cached tools.
export const wordsOnly = {
  last_hurrah: Party.omit({ drawing: true, look: true }),
  hold_funeral: Funeral.omit({ drawing: true, look: true, mourners: true, sky: true }),
  open_cemetery: Cemetery.omit({ sky: true }).extend({
    graves: z.array(Cemetery.shape.graves.element.omit({ drawing: true, look: true })).min(1).max(24).describe('1 to 24 graves, oldest first'),
  }),
};

// An app that shows scenes should say so when it connects. Some that can't show them are terminals, where "it is on screen" would leave the person with nothing.
const UNSEEN = 'If you know the person can see the scene, do not repeat it. Otherwise, do not claim it is on screen. Give the following in words:';
export const funeralText = (f, scene) => [
  scene ? `The funeral for ${f.name} is on screen, and the person taps through it. Don't repeat the eulogy unless they can't see it. Nothing real was deleted or changed.`
    : `${UNSEEN} Hold the funeral for ${f.name} in your reply instead: the name, every line of the eulogy word for word, each on its own line, and then what is on the stone. Nothing real was deleted or changed.`,
  '', `${f.name}${years(f) ? ` (${years(f)})` : ''}`, ...f.eulogy, `On the stone: ${f.epitaph}`].join('\n');
export const cemeteryText = (c, scene) => [
  scene ? `${c.title} is on screen with ${c.graves.length} ${c.graves.length === 1 ? 'grave' : 'graves'}. Don't list them again unless the person can't see it.`
    : `${UNSEEN} Show ${c.title} in your reply instead: every grave below, with its dates and its words.`,
  '', ...c.graves.map(g => `${g.name}${years(g) ? ` (${years(g)})` : ''}: ${g.epitaph}`)].join('\n');
