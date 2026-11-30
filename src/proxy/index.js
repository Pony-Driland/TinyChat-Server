import path from 'path';
import { isJsonObject } from 'tiny-essentials/basics/objChecker';
import TinyDebugger from 'tiny-essentials/libs/tools/TinyDebugger';
import SocketIoProxyServer from 'tiny-server-essentials/proxy/server';

import { formatLogTimestamp, useLogColors } from '../api/isDebug';
import { applyOverrides, ConfigOverrideError, parseOverrides } from '../api/configOverrides';
import { VERSION, getProxyHelp } from '../api/help';

import { createAppDirectory, ensureIniFile, getIniBoolean, parseCorsOrigin } from '../api/ini';
import proxyTemplate from './proxy-config.ini';

const tdbProxy = new TinyDebugger({
  id: '[_main_class_PROXY_reset_]',
  useLogColors,
  autoHideId: true,
  useLogTimestamp: true,
  debugMode: true,
  logger: {},
  formatLogTimestamp,
});

const console = tdbProxy.toConsole();

/**
 * @typedef {{ server: { port: number; timeout: number; auth: string; debug: boolean } }} IniCfg
 */

const startServer = async () => {
  const cliArgs = process.argv.slice(2);

  if (cliArgs.includes('-h') || cliArgs.includes('--help')) {
    console.log(getProxyHelp());
    process.exit(0);
  }

  if (cliArgs.includes('-v') || cliArgs.includes('--version')) {
    console.log(VERSION);
    process.exit(0);
  }

  const appDir = createAppDirectory('tiny-chat_proxy', __dirname);
  const { newCfg, defaultCfg } = await ensureIniFile(
    path.join(appDir, `./proxy-config.ini`),
    proxyTemplate,
  );

  let applied;
  try {
    const overrides = parseOverrides(cliArgs);
    applied = applyOverrides(newCfg, overrides, defaultCfg);
  } catch (error) {
    if (error instanceof ConfigOverrideError) {
      console.error(`[CONFIG] ${error.message}`);
      process.exit(1);
    }
    throw error;
  }

  if (applied.length > 0) {
    console.log(`[CONFIG] Applied ${applied.length} override(s): ${applied.join(', ')}`);
  }

  /** @type {IniCfg} */
  const cfg = { server: { port: NaN, timeout: NaN, auth: '', debug: false } };

  /**
   * Insert Config
   *
   * @param {Partial<IniCfg>} newCfg
   */
  const loadTinyCfg = (newCfg) => {
    if (isJsonObject(newCfg.server)) {
      const port = parseInt(newCfg.server.port);
      if (typeof port === 'number' && !Number.isNaN(port)) cfg.server.port = port;
      const timeout = parseInt(newCfg.server.timeout);
      if (typeof timeout === 'number' && !Number.isNaN(timeout)) cfg.server.timeout = timeout;
      const isDebug = getIniBoolean(newCfg.server.debug);
      if (typeof isDebug === 'boolean') cfg.server.debug = isDebug;
      if (typeof newCfg.server.auth === 'string') cfg.server.auth = newCfg.server.auth;
    }
  };

  loadTinyCfg(defaultCfg);
  loadTinyCfg(newCfg);
  const { port: PROXY_PORT, auth: AUTH, debug: IS_DEBUG, timeout: CONNECTION_TIMEOUT } = cfg.server;

  /////////////////////////////////////////////////////////////////////

  const proxy = new SocketIoProxyServer({
    cors: { origin: parseCorsOrigin(process.env.CORS_ORIGIN) },
  });

  proxy.auth = AUTH;
  proxy.connTimeout = CONNECTION_TIMEOUT;
  proxy.listenAdapter('/');

  proxy.on('connection', (userSocket) => console.log('User connected:', userSocket.id));
  proxy.on('disconnect', (userSocket) => console.log('User disconnected:', userSocket.id));
  proxy.on('connection-timeout', (userSocket) => console.log('Timeout:', userSocket.id));

  proxy.on('user-update', (userSocket, type, room) => {
    if (IS_DEBUG) console.log(`User updated:`, userSocket.id, type, room);
  });

  proxy.on('user-event', (userSocket, eventName, args) => {
    if (IS_DEBUG) console.log('Debug:', eventName, args);
  });

  proxy.on('server-connection', (userSocket) => console.log('Server connected:', userSocket.id));
  proxy.on('server-disconnect', (userSocket) => console.log('Server disconnected:', userSocket.id));

  // Start
  proxy.server.listen(PROXY_PORT);
  console.log(`Using debug? ${IS_DEBUG ? 'Yes' : 'No'}`);
  console.log('Server Online:', PROXY_PORT);
};

// Run
startServer();
