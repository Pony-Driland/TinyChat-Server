import TinyDebugger from 'tiny-essentials/libs/tools/TinyDebugger';

/** @returns {boolean} */
export function isDebug() {
  return process.env.NODE_ENV !== 'production' && !process.pkg && !process.__nexe;
}

export const formatLogTimestamp = (date, defaultFormatted) =>
  `\x1b[90m[${defaultFormatted}]\x1b[0m`;

export const tdbApp = new TinyDebugger({
  id: '[APP]',
  useLogColors: true,
  autoHideId: true,
  useLogTimestamp: true,
  debugMode: true,
  logger: {},
  formatLogTimestamp,
});

export const console = tdbApp.toConsole();
