/* global process */

/**
 * Terminal color switches shared by every TinyChat binary.
 *
 * The ANSI colors are rendered by `TinyDebugger` through `_color_` markers
 * (`_gray_`, `_reset_`, ...). When the colors are disabled the markers are
 * simply removed, so the log stays readable on terminals that do not support
 * them (CI, log files, `journalctl`, Docker, ...).
 *
 * The feature is enabled by default and can be toggled from the command line:
 *
 * ```bash
 * tiny-chat             # colors on (default)
 * tiny-chat --no-color  # plain text
 * tiny-chat --color     # force colors back on
 * ```
 *
 * @module logColors
 */

/** Flags that turn the colors on. */
export const COLOR_FLAGS = Object.freeze(['--color', '--colors', '--log-colors']);

/** Flags that turn the colors off. */
export const NO_COLOR_FLAGS = Object.freeze(['--no-color', '--no-colors', '--no-log-colors']);

/** Every flag understood by {@link isLogColorsEnabled}. */
export const LOG_COLOR_FLAGS = Object.freeze([...COLOR_FLAGS, ...NO_COLOR_FLAGS]);

/**
 * Removes the color flags from an argv list.
 *
 * The flags are read straight from `process.argv`, so the target module never
 * has to care about them. This helper exists for the code paths that forward
 * the arguments to another parser.
 *
 * @param {string[]} argv Arguments without the node/script prefix.
 * @returns {string[]} A new array without the color flags.
 * @throws {TypeError} If `argv` is not an array.
 */
export const stripLogColorFlags = (argv) => {
  if (!Array.isArray(argv)) {
    throw new TypeError('argv must be an array of strings.');
  }

  return argv.filter((arg) => !LOG_COLOR_FLAGS.includes(arg));
};

/**
 * Resolves whether the log colors should be used.
 *
 * Precedence: explicit CLI flag (last one wins) > `NO_COLOR` environment
 * variable > enabled. The default is `true`, so the colors are only disabled
 * when the user asks for it.
 *
 * @param {string[]} [argv=process.argv.slice(2)] Arguments without the node/script prefix.
 * @param {NodeJS.ProcessEnv} [env=process.env] Environment used to read `NO_COLOR`.
 * @returns {boolean} `true` when the ANSI colors must be used.
 * @throws {TypeError} If `argv` is not an array.
 */
export const isLogColorsEnabled = (argv = process.argv.slice(2), env = process.env) => {
  if (!Array.isArray(argv)) {
    throw new TypeError('argv must be an array of strings.');
  }

  const noColorEnv = typeof env?.NO_COLOR === 'string' && env.NO_COLOR.length > 0;
  let enabled = !noColorEnv;

  for (const arg of argv) {
    if (COLOR_FLAGS.includes(arg)) enabled = true;
    else if (NO_COLOR_FLAGS.includes(arg)) enabled = false;
  }

  return enabled;
};
