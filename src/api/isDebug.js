import TinyDebugger from 'tiny-essentials/libs/tools/TinyDebugger';

/** @returns {boolean} */
export function isDebug() {
  return process.env.NODE_ENV !== 'production' && !process.pkg && !process.__nexe;
}

export const tdbApp = new TinyDebugger({
  id: '[APP]',
  useLogColors: true,
  autoHideId: true,
  useLogTimestamp: true,
  debugMode: true,
  logger: {},
});

export const console = tdbApp.toConsole();
