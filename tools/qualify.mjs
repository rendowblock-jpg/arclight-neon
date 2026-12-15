import { spawnSync } from 'node:child_process'
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'

function runStep(label, cmd, args) {
  const start = performance.now()
  console.log(`\n=== [${label}] ${cmd} ${args.join(' ')} ===`)
  const res = spawnSync(cmd, args, { stdio: 'inherit', shell: false })
  const ms = Math.round(performance.now() - start)
  if (res.status !== 0) {
    throw new Error(`Step "${label}" failed with exit code ${res.status} (${ms} ms)`)
  }
  return { label, status: 'pass', durationMs: ms }
}

async function sha256(path) {
  return createHash('sha256').update(await readFile(path)).digest('hex')
}

const startedAt = new Date().toISOString()
const steps = []

const testFiles = (await readdir('tests')).filter(f => f.endsWith('.test.mjs')).sort().map(f => `tests/${f}`)

steps.push(runStep('Reference Integrity', 'node', ['handoff/verify.mjs', '--reference-only']))
steps.push(runStep('Unit & Simulation Tests', 'node', ['--test', ...testFiles]))
steps.push(runStep('Build Offline Classic Bundle', 'node', ['tools/build.mjs']))
steps.push(runStep('Build Modular SW Pack', 'node', ['tools/build-modular.mjs']))

const candidateHash = await sha256('Arclight.html')
const referenceHash = await sha256('reference/Arclight.html')

steps.push(runStep('Touch Mobile QA (390x844)', 'node', ['tools/preview.mjs', 'touch', '390', '844']))
steps.push(runStep('Flight & Route QA (1366x768)', 'node', ['tools/preview.mjs', 'tour', '1366', '768']))
steps.push(runStep('Cinematic & Isolation QA (1600x900)', 'node', ['tools/preview.mjs', 'cinematic', '1600', '900']))
steps.push(runStep('B04/B06 Focus & Drift QA', 'node', ['tools/check-b04-b06.mjs', 'Arclight.html']))
steps.push(runStep('2027 Graphics, Echo, Holomap & Nacre QA', 'node', ['tools/check-2027-features.mjs', 'Arclight.html']))
steps.push(runStep('Deep Showcase & Modular SW Pack QA', 'node', ['tools/check-deep-showcase.mjs']))

steps.push(runStep('Planet, asteroid, stations, rings, surface and cockpit', 'node', ['tools/check-closeup-craft.mjs', 'Arclight.html']))
const afterHash = await sha256('Arclight.html')
if (afterHash !== candidateHash) {
  throw new Error('Candidate Arclight.html hash mutated during qualification!')
}

await mkdir('worklog', { recursive: true })
const report = {
  startedAt,
  finishedAt: new Date().toISOString(),
  referenceHash,
  candidateHash,
  immutableVerified: afterHash === candidateHash,
  steps
}
await writeFile('worklog/qualification-report.json', JSON.stringify(report, null, 2) + '\n')
console.log('\nQualification report written to worklog/qualification-report.json')
