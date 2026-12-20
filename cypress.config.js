import { mkdirSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'cypress'
import istanbul from 'istanbul-lib-coverage'

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5175',
    supportFile: false,
    setupNodeEvents(on) {
      const coverage = istanbul.createCoverageMap()
      on('task', {
        saveCoverage(data) {
          coverage.merge(data)
          mkdirSync('.nyc_output', { recursive: true })
          writeFileSync('.nyc_output/eft.json', JSON.stringify(coverage.toJSON()))
          return null
        },
      })
    },
  },
})
