import TinyDebugger from 'tiny-essentials/libs/tools/TinyDebugger';

/** @returns {boolean} */
export function isDebug() {
  return process.env.NODE_ENV !== 'production' && !process.pkg && !process.__nexe;
}

export const formatLogTimestamp = (date, defaultFormatted) =>
  `[_gray_${defaultFormatted}_reset_]`;

export const tdbApp = new TinyDebugger({
  id: '[_main_class_APP_reset_]',
  useLogColors: true,
  autoHideId: true,
  useLogTimestamp: true,
  debugMode: true,
  logger: {},
  formatLogTimestamp,
});

export const console = tdbApp.toConsole();
