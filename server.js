import {readEvents} from './server/env.js';
import {readConfig, configForLog} from './server/plain.js';
import {createApp} from './server/app.js';
import {createStore} from './server/routes.js';
import {installProcessGuards} from './server/errors.js';

const config = readConfig();
installProcessGuards();
const events = await readEvents();
const app = createApp(createStore(events),process.env.NODE_ENV === 'development');
app.listen(config.port,'127.0.0.1',() => console.log(configForLog(config)));
