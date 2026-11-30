import TinyDebugger from 'tiny-essentials/libs/tools/TinyDebugger';

import { isLogColorsEnabled } from './logColors';

/** @returns {boolean} */
export function isDebug() {
  return process.env.NODE_ENV !== 'production' && !process.pkg && !process.__nexe;
}

export const formatLogTimestamp = (date, defaultFormatted) => `[_gray_${defaultFormatted}_reset_]`;

/**
 * Whether the ANSI colors are enabled for the current process.
 *
 * Controlled by `--color` / `--no-color` (see {@link isLogColorsEnabled}).
 *
 * @type {boolean}
 */
export const useLogColors = isLogColorsEnabled();

export const tdbApp = new TinyDebugger({
  id: '[_main_class_APP_reset_]',
  useLogColors,
  autoHideId: true,
  useLogTimestamp: true,
  debugMode: true,
  logger: {},
  formatLogTimestamp,
});

export const console = tdbApp.toConsole();
