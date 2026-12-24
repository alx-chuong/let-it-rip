// Every toy in the connector. To add one, make apps/<name>/ and put it in this list.
import { version } from '../package.json';
import { toyServer } from '../kit/server.js';
import { goodbye } from '../apps/goodbye/app.js';

export const createServer = toyServer({ name: 'chat-toys', title: 'Chat toys', version, apps: [goodbye] });
