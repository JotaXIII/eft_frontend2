import { setupWorker } from 'msw/browser'
import { handlers } from './backend'

const worker = setupWorker(...handlers)

export function startMocks() {
  return worker.start({
    serviceWorker: { url: './mockServiceWorker.js' },
    onUnhandledRequest: 'bypass',
    quiet: true,
  })
}
