require('@testing-library/jest-dom')

if (typeof globalThis.TextEncoder === 'undefined') {
  const { TextEncoder, TextDecoder } = require('node:util')

  globalThis.TextEncoder = TextEncoder
  globalThis.TextDecoder = TextDecoder
}
