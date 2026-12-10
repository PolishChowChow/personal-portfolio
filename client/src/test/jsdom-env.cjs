const { TestEnvironment } = require('jest-environment-jsdom')

module.exports = class JsdomWithFetch extends TestEnvironment {
  constructor(...args) {
    super(...args)
    for (const name of ['Request', 'Response', 'Headers', 'fetch', 'FormData', 'AbortController', 'AbortSignal', 'TextEncoder', 'TextDecoder', 'ReadableStream', 'structuredClone'])
      this.global[name] = globalThis[name]
  }
}
