// A proper goodbye: the first toy in the connector.
/* global VIEWS */
import { wordsOnly, Party, partyText, Funeral, Cemetery, funeralText, cemeteryText } from './funeral.js';

const show = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

// A compact host guarantees it can present the structured result or recover from a failed view.
const ceremony = (scene, render) => async (input, host) => ({
  content: [{ type: 'text', text: host.compact
    ? 'Scene delivered. Let the person lead. Do not repeat it. Nothing real was changed.'
    : render(input, host.scene) }],
  structuredContent: { scene, ...input },
});

export const goodbye = {
  name: 'goodbye',
  title: 'A proper goodbye',
  html: VIEWS.goodbye,
  ui: { prefersBorder: false, availableDisplayModes: ['inline', 'fullscreen'], csp: {} },
  instructions: 'Choose last_hurrah for happy send-offs and New Year celebrations, hold_funeral for comic or tender funerals, open_cemetery for collections. For things and milestones only, never real people. Examples include an object, a file, a codebase, a habit, a product, a trend. It only shows a scene.',
  wordsOnly,
  tools: [
    {
      name: 'last_hurrah',
      config: {
        title: 'The Last Hurrah',
        describe: visual => `Throw a rooftop party for a happy ending. Use for festive send-offs, toasting a finished project or ringing out a year. For an explicit funeral or burial use hold_funeral instead.
Celebrate anything going away, from a broken printer to a bad habit, a weekly meeting, an old job or a beta. ${visual ? 'Draw the passenger with its distinguishing marks in drawing, using look only for an exact match. For an abstract thing draw a distinctive prop. ' : ''}Cast four unlikely witnesses as guests. Give them specific comic roles, like "the snooze button". They speak in turn.
Always write entrance, toast, boarding, delay, reply and stamp. Link the jokes: when a meeting asks to reschedule at ignition, the crew moves it to space. Let the stamp land a fresh final joke. Write four short toasts as a miniature comedy routine. Start with something recognisable, let the second guest undercut it, escalate, then save a callback for the finale after the rocket takes off. A cancelled meeting might end "This could have been a firework." Be affectionate for a beloved thing, gleefully absurd for good riddance. Tease the thing, never the user. No invented facts, dates, countdown or generic congratulations. Only for a year-end party, welcome the next year.
Only for things and milestones. Never for a real person or personal grief. Only shows a scene, never changes anything.`,
        inputSchema: Party,
        annotations: show,
      },
      run: ceremony('party', partyText),
    },
    {
      name: 'hold_funeral',
      config: {
        title: 'Hold a funeral',
        describe: visual => `${visual ? 'Show a short illustrated funeral for a thing, inside the chat. The person taps through a eulogy, lowers the box, fills in the grave, leaves flowers and sees the headstone.' : 'Write a short funeral in words, including the eulogy and headstone.'}

For a happy send-off or New Year party use last_hurrah. Use this funeral when someone wants to say goodbye to, let go of, bury or mourn an object, file, codebase, project, app, habit, trend or meme, or jokes that one should die.

- Write everything yourself from what you know. Don't interview the person first: ask at most one question, and only if you don't know what is being buried.
${visual ? `- Draw the thing yourself in "drawing". Use "look" instead only when that ready-made drawing is the very thing, such as "mug" for a plain mug, and no colour or marking of its own matters. Never settle for the nearest look: polka dot boxers are not a sock or a kettle, so draw boxers with dots. For something with no shape, such as a habit or a trend, draw an object that stands for it.
- From a photo: always draw it, keeping its real colours, wear and marks. The photo can't be sent here, but the person can add it inside the scene.` : '- From a photo, describe distinctive details in the eulogy.'}
- For a file, repo or codebase you can read: look first, then use real facts, such as its first and last commit, its strangest file or its best commit message. Never invent facts, dates or numbers.
- Match their mood. Tender for something they loved, dry and deadpan for a joke. Tease the thing, not the people who made or used it.
- For things, not people. Don't hold one for a real person, living or dead. If someone is grieving a person, or sounds low themselves, talk with them instead.
- This only shows a scene. It never deletes, archives or cancels anything, so never say that it did.`,
        inputSchema: Funeral,
        annotations: show,
      },
      run: ceremony('funeral', funeralText),
    },
    {
      name: 'open_cemetery',
      config: {
        title: 'Open a cemetery',
        describe: visual => `${visual ? 'Show a hillside cemetery with up to 24 headstones that the person can tap to read.' : 'Write a cemetery of up to 24 headstones in words.'} Use it for several finished things at once: everything buried in this chat, dead branches or abandoned projects, products a company shut down. Only use true dates and facts, and leave a date out if you aren't sure. For things, not people. It never deletes anything.`,
        inputSchema: Cemetery,
        annotations: show,
      },
      run: ceremony('cemetery', cemeteryText),
    },
  ],
};
