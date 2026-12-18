import {readEvents} from './server/env.js';
import {readConfig, configForLog} from './server/plain.js';
import {createApp} from './server/app.js';
import {createStore} from './server/routes.js';
import {installProcessGuards} from './server/errors.js';

const config = readConfig();
installProcessGuards();
const events = await readEvents();
const app = createApp(createStore(events),process.env.NODE_ENV === 'development');
const host = process.env.WEBSITE_INSTANCE_ID ? '0.0.0.0' : '127.0.0.1';
app.listen(config.port,host,() => console.log(configForLog(config)));
