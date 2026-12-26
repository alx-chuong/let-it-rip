// A proper goodbye: the first toy in the connector.
/* global VIEWS */
import { Funeral, Cemetery, funeralText, cemeteryText } from './funeral.js';

const show = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export const goodbye = {
  name: 'goodbye',
  title: 'A proper goodbye',
  html: VIEWS.goodbye,
  ui: { prefersBorder: false, availableDisplayModes: ['inline', 'fullscreen'], csp: {} },
  instructions: 'A proper goodbye holds a small, funny or tender funeral for anything that is finished: an object, a file, a codebase, a habit, a product, a trend. It only shows a scene.',
  tools: [
    {
      name: 'hold_funeral',
      config: {
        title: 'Hold a funeral',
        description: `Show a short illustrated funeral for a thing, inside the chat. The person taps through a eulogy, lowers the box, fills in the grave, leaves flowers and sees the headstone.

Use it when someone wants to say goodbye to, let go of, bury or mourn an object, file, codebase, project, app, habit, trend or meme, or jokes that one should die.

- Write everything yourself from what you know. Don't interview the person first: ask at most one question, and only if you don't know what is being buried.
- Draw the thing yourself in "drawing". Use "look" instead only when that ready-made drawing is the very thing, such as "mug" for a plain mug, and no colour or marking of its own matters. Never settle for the nearest look: polka dot boxers are not a sock or a kettle, so draw boxers with dots. For something with no shape, such as a habit or a trend, draw an object that stands for it.
- From a photo: always draw it, keeping its real colours, wear and marks. The photo can't be sent here, but the person can add it inside the scene.
- For a file, repo or codebase you can read: look first, then use real facts, such as its first and last commit, its strangest file or its best commit message. Never invent facts, dates or numbers.
- Match their mood. Tender for something they loved, dry and deadpan for a joke. Tease the thing, not the people who made or used it.
- For things, not people. Don't hold one for a real person, living or dead. If someone is grieving a person, or sounds low themselves, talk with them instead.
- This only shows a scene. It never deletes, archives or cancels anything, so never say that it did.`,
        inputSchema: Funeral,
        annotations: show,
      },
      run: async (f, { scene }) => ({ content: [{ type: 'text', text: funeralText(f, scene) }], structuredContent: { scene: 'funeral', ...f } }),
    },
    {
      name: 'open_cemetery',
      config: {
        title: 'Open a cemetery',
        description: `Show a hillside cemetery with up to 24 headstones that the person can tap to read. Use it for several finished things at once: everything buried in this chat, dead branches or abandoned projects, products a company shut down. Only use true dates and facts, and leave a date out if you aren't sure. For things, not people. It only shows a scene and never deletes anything.`,
        inputSchema: Cemetery,
        annotations: show,
      },
      run: async (c, { scene }) => ({ content: [{ type: 'text', text: cemeteryText(c, scene) }], structuredContent: { scene: 'cemetery', ...c } }),
    },
  ],
};
