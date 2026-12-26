// What a funeral is: the shapes the AI may send, and a plain text version for apps that can't show the scene.
import { z } from 'zod';
import { years } from './years.js';

export const LOOKS = ['sock', 'mug', 'toaster', 'phone', 'shoe', 'jacket', 'plant', 'bear', 'kettle', 'document', 'folder', 'laptop', 'app', 'robot'];
export const SKIES = ['dusk', 'rain', 'night', 'snow', 'noon'];
export const STATUS = ['gone', 'leaving', 'dying', 'should_go'];
const text = (max, about) => z.string().trim().min(1).max(max).describe(about);
const at = z.number().min(-50).max(150);
const colour = z.string().max(32).describe('CSS colour, such as #d8465e');

const shape = z.object({
  kind: z.enum(['rect', 'ellipse', 'line', 'polygon', 'path', 'text']),
  x: at.optional().describe('rect: left edge. ellipse and text: centre. line: start'),
  y: at.optional().describe('rect: top edge. ellipse and text: centre. line: start'),
  w: z.number().min(0).max(200).optional().describe('width of a rect or ellipse'),
  h: z.number().min(0).max(200).optional().describe('height of a rect or ellipse'),
  r: z.number().min(0).max(100).optional().describe('rect: corner radius'),
  x2: at.optional().describe('line: end'),
  y2: at.optional().describe('line: end'),
  points: z.string().max(600).optional().describe('polygon: "x,y x,y x,y"'),
  d: z.string().max(1200).optional().describe('path: SVG path data'),
  text: z.string().max(14).optional(),
  size: z.number().min(3).max(60).optional().describe('text: size'),
  fill: colour.optional(),
  stroke: colour.optional(),
  width: z.number().min(0).max(20).optional().describe('stroke width'),
});
const drawing = z.object({
  shapes: z.array(shape).min(1).max(40).describe('Painted in order, back to front. Give each one its position, its size and a fill or stroke'),
  face: z.object({ x: at, y: at, light: z.boolean().optional().describe('true for pale ink, when the spot behind it is dark') }).optional().describe('Centre of its sad little face, which is about 30 wide and 25 high. Leave out for just below the middle. Keep that spot plain'),
}).describe('Your own flat drawing of it. Send this unless a look is that very thing. It goes in a square 100 wide and 100 high, stands on y=100, and x=50 is the middle. Big simple shapes in 3 to 6 colours, no background, one darker shade down the right side. Show a pattern with a few big marks, such as 8 polka dots rather than 30');

const dated = {
  name: text(48, 'What it was called, as people would say it'),
  born: z.string().trim().max(14).optional().describe('Year or short date it was made or came into their life, only if known. Never guess'),
  died: z.string().trim().max(14).optional().describe('Year or short date it ended. Leave out if it has not ended yet'),
  epitaph: text(90, 'One line for the headstone'),
  status: z.enum(STATUS).optional().describe('gone (default), leaving for something being given away or moving on, dying, or should_go for something still running that ought to stop'),
  // drawing comes first: an AI tends to fill in fields in this order, and should think of drawing before it sees the list of looks
  drawing: drawing.optional(),
  look: z.enum(LOOKS).optional().describe('A ready-made drawing in fixed colours, only when the thing is exactly this. For a near match, leave it out and send drawing. Ignored if you send a drawing'),
};

export const Funeral = z.object({
  ...dated,
  eulogy: z.array(text(180, 'One line, shown alone on screen')).min(2).max(6).describe('Read out one line at a time. Specific, true and short, with the best line last'),
  mourners: z.array(z.object({ look: z.enum(LOOKS), label: z.string().trim().max(24).optional().describe('Who they are, such as "the last user"') })).max(4).optional().describe('Up to 4 who came. Pick looks that suit the story'),
  sky: z.enum(SKIES).optional().describe('dusk (default), rain, night, snow or noon'),
});
export const Cemetery = z.object({
  title: text(48, 'Name of the cemetery'),
  graves: z.array(z.object(dated)).min(1).max(24).describe('Oldest first. When there are more than 8, keep each drawing to a few shapes'),
  sky: z.enum(SKIES).optional(),
});

// An app that shows scenes should say so when it connects. Some that can't show them are terminals, where "it is on screen" would leave the person with nothing.
const UNSEEN = 'This app has not said that it can show the scene. Unless you know that the person sees it, never say that it is on screen, above, or something to tap.';
export const funeralText = (f, scene) => [
  scene ? `The funeral for ${f.name} is on screen, and the person taps through it. Don't repeat the eulogy unless they can't see it. Nothing real was deleted or changed.`
    : `${UNSEEN} Hold the funeral for ${f.name} in your reply instead: the name, every line of the eulogy word for word, each on its own line, and then what is on the stone. Nothing real was deleted or changed.`,
  '', `${f.name}${years(f) ? ` (${years(f)})` : ''}`, ...f.eulogy, `On the stone: ${f.epitaph}`].join('\n');
export const cemeteryText = (c, scene) => [
  scene ? `${c.title} is on screen with ${c.graves.length} ${c.graves.length === 1 ? 'grave' : 'graves'}. Don't list them again unless the person can't see it.`
    : `${UNSEEN} Show ${c.title} in your reply instead: every grave below, with its dates and its words.`,
  '', ...c.graves.map(g => `${g.name}${years(g) ? ` (${years(g)})` : ''}: ${g.epitaph}`)].join('\n');
