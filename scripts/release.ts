// Publishes the site in two steps, so that nobody meets a missing file while a release spreads.
//
// A release reaches Cloudflare's servers one after the other. A page from a server that has it may ask one that
// does not for a file. So first the site as it is goes out again with the new files added, and only when those
// answer do the new pages follow. The files of the last few releases stay too, for tabs that are still open.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs'
import { join } from 'node:path'

import { MCP, REPO, SITE } from '../src/docs/content.ts'

const BUILT = 'dist/client'
/** The last releases as they were published, one folder each. Not in git. */
const STORE = '.release'
const NEXT = join(STORE, 'next')
const KEEP = 3

const run = (command: string, ...args: string[]) => execFileSync(command, args, { stdio: 'inherit' })
const ask = (command: string, ...args: string[]) => execFileSync(command, args, { encoding: 'utf8' }).trim()
const wait = (seconds: number) => new Promise((done) => setTimeout(done, seconds * 1000))
const assetsIn = (folder: string) => readdirSync(join(folder, 'assets'), { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).slice(folder.length))

/** The addresses that do not answer as they should. */
async function missing(paths: string[]) {
  const left = [...paths]
  const bad: string[] = []
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      for (let path = left.pop(); path; path = left.pop()) {
        // Another address each time, so that nothing answers from a cache.
        const ok = await fetch(`${SITE}${path}?release=${Date.now()}`, { method: 'HEAD', signal: AbortSignal.timeout(15_000) }).then((r) => r.ok, () => false)
        if (!ok) bad.push(path)
      }
    }),
  )
  return bad
}

/** Waits until all of them have answered several times in a row, because each time another server may answer. */
async function settled(paths: string[], what: string) {
  const until = Date.now() + 6 * 60_000
  for (let good = 0; good < 6; ) {
    if (Date.now() > until) return false
    await wait(10)
    const bad = await missing(paths)
    good = bad.length ? 0 : good + 1
    console.log(bad.length ? `${what}: ${bad.length} of ${paths.length} not there yet` : `${what}: all there, ${good} of 6`)
  }
  return true
}

function publish(folder: string, from: string[]) {
  rmSync(NEXT, { recursive: true, force: true })
  cpSync(folder, NEXT, { recursive: true })
  for (const other of from) cpSync(join(other, 'assets'), join(NEXT, 'assets'), { recursive: true, force: false })
  run('npx', 'wrangler', 'deploy', '--assets', NEXT)
}

if (ask('git', 'status', '--porcelain')) throw new Error('Commit first: the dates in the sitemap come from git.')
// Only what the tests on GitHub have passed goes out.
const commit = ask('git', 'rev-parse', 'HEAD')
const checks: { status: string; conclusion: string }[] = JSON.parse(ask('gh', 'run', 'list', '-R', REPO, '--workflow', 'test.yml', '--commit', commit, '--json', 'status,conclusion'))
if (checks[0]?.conclusion !== 'success') throw new Error(`The tests on GitHub have not passed for ${commit.slice(0, 7)}: ${checks[0]?.conclusion || checks[0]?.status || 'not run, push first'}.`)
run('pnpm', 'build')

mkdirSync(STORE, { recursive: true })
const kept = readdirSync(STORE).filter((name) => /^\d{4}-/.test(name)).sort().map((name) => join(STORE, name))
const live = kept.at(-1)
const added = assetsIn(BUILT).filter((path) => !live || !existsSync(join(live, path)))

if (!live) console.warn('The last release is not on this computer, so files can be missing for a minute or two.')
else if (added.length) {
  console.log(`\nStep 1 of 2: ${added.length} new files, next to the site as it is`)
  publish(live, [...kept, BUILT])
  if (!(await settled(added, 'New files'))) throw new Error('The new files did not arrive. The site still shows the last release. Run this again.')
}

console.log('\nStep 2 of 2: the new pages')
publish(BUILT, kept)
const stamp = new Date().toISOString().slice(0, 16).replace(':', '-')
rmSync(NEXT, { recursive: true, force: true })
cpSync(BUILT, `${STORE}/part`, { recursive: true })
renameSync(`${STORE}/part`, join(STORE, `${stamp}-${ask('git', 'rev-parse', '--short', 'HEAD')}`))
for (const old of kept.slice(0, Math.max(0, kept.length + 1 - KEEP))) rmSync(old, { recursive: true })

const pages = [...readFileSync(`${BUILT}/sitemap.xml`, 'utf8').matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname)
if (!(await settled([...pages, ...assetsIn(BUILT)], 'Pages and files'))) throw new Error('Published, but some addresses do not answer.')
// The MCP server goes out with the pages, and has to be the new one too.
const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }
const until = Date.now() + 3 * 60_000
const said = () =>
  fetch(MCP, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'release', version } } }),
    signal: AbortSignal.timeout(15_000),
  }).then((r) => r.text(), String)
while (!(await said()).includes(`"version":"${version}"`)) {
  if (Date.now() > until) throw new Error(`Published, but ${MCP} does not answer as version ${version}.`)
  await wait(10)
}
console.log('Released.')
