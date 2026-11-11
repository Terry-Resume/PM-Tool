import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom'
import { TEAM } from '@kato8/core'

class Offline extends ResourceLoader { fetch() { return Promise.resolve(Buffer.from('')) } }
const IGNORED = /Not implemented: (window\.(scrollTo|scroll)|navigation|HTMLCanvasElement)/
const windows = []
after(() => windows.forEach(w => w.close()))

async function boot() {
  const errors = []
  const virtualConsole = new VirtualConsole()
  virtualConsole.on('jsdomError', e => { if (!IGNORED.test(e.message)) errors.push(e.stack || e.message) })
  const dom = new JSDOM(fs.readFileSync('index.html', 'utf8'), { url: 'http://localhost/', runScripts: 'dangerously', resources: new Offline(), pretendToBeVisual: true, virtualConsole })
  windows.push(dom.window)
  await new Promise(r => setTimeout(r, 300))
  const ev = code => dom.window.eval(code)
  return { dom, errors, ev, doc: dom.window.document }
}

async function demo() {
  const app = await boot()
  app.doc.querySelector('[data-act="load-demo"]').click()
  return app
}

test('first visit offers a demo project, and loading it opens a populated dashboard', async () => {
  const { doc, errors, ev } = await boot()
  assert.ok(doc.querySelector('[data-act="load-demo"]'), 'welcome screen has the demo button')
  doc.querySelector('[data-act="load-demo"]').click()
  assert.deepEqual(errors, [])
  assert.equal(ev('S.project.key'), 'LL')
  assert.equal(ev('Object.keys(T).length'), 35)
  assert.match(doc.body.textContent, /Last Light/)
  assert.match(doc.body.textContent, /fictional/i)
})

test('every view renders the demo project without errors', async () => {
  const { doc, errors, ev } = await demo()
  for (const view of ev('Object.keys(VIEWS)')) {
    ev(`UI.view=${JSON.stringify(view)};render()`)
    assert.ok(doc.getElementById('mainwrap').textContent.trim().length > 40, `${view} rendered something`)
  }
  assert.deepEqual(errors, [])
})

test('the demo data obeys the planner’s own rules', async () => {
  const { ev } = await demo()
  const s = JSON.parse(ev('JSON.stringify({S, T})'))
  const tickets = Object.values(s.T)
  const members = new Set(s.S.members.map(m => m.id))
  const epics = new Set(s.S.epics.map(e => e.id))
  const sprints = new Map(s.S.sprints.map(x => [x.id, x]))
  const sum = list => list.reduce((a, t) => a + t.points, 0)

  assert.equal(new Set(tickets.map(t => t.key)).size, tickets.length, 'ticket keys are unique')
  for (const t of tickets) {
    if (t.assignee) assert.ok(members.has(t.assignee), `${t.key} assignee exists`)
    if (t.epicId) assert.ok(epics.has(t.epicId), `${t.key} epic exists`)
    if (t.sprintId) assert.ok(sprints.has(t.sprintId), `${t.key} sprint exists`)
    if (t.start && t.due) assert.ok(t.due >= t.start, `${t.key} due is not before start`)
    assert.ok(t.createdAt <= (t.startedAt || t.createdAt), `${t.key} created before it started`)
    if (t.status === 'done') assert.ok(t.doneAt, `${t.key} is done and has a done date`)
    for (const dep of t.deps) assert.ok(s.T[dep], `${t.key} dependency exists`)
  }
  for (const sp of sprints.values()) {
    const inSprint = tickets.filter(t => t.sprintId === sp.id)
    if (sp.status === 'closed') {
      assert.equal(sum(inSprint.filter(t => t.status === 'done')), sp.completed, `${sp.name} completed points match its done tickets`)
      assert.ok(sp.completed <= sp.committed)
      assert.equal(sp.burn.length, 14)
    }
    if (sp.status === 'active') assert.equal(sum(inSprint), sp.committed, `${sp.name} committed equals its tickets`)
  }
  assert.equal(s.S.sprints.filter(x => x.status === 'active').length, 1, 'exactly one active sprint')
  assert.equal(s.S.nextNum, tickets.length + 1)
  assert.equal(ev('velocity()'), 34)
})

test('the demo shows a blocked ticket and an overbooked teammate', async () => {
  const { ev } = await demo()
  assert.ok(ev('tickets().some(t=>blockers(t).length>0)'), 'at least one ticket is blocked')
  const active = ev('activeSprint().id')
  assert.ok(ev(`S.members.some(m=>pts(sprintTickets(${JSON.stringify(active)}).filter(t=>t.assignee===m.id))>memberAvail(m,activeSprint()))`), 'someone is over capacity')
})

test('demo names come from the studio roster in @kato8/core', async () => {
  const { ev } = await demo()
  const roster = new Map(TEAM.map(m => [m.name, m]))
  for (const m of JSON.parse(ev('JSON.stringify(S.members)'))) {
    assert.ok(roster.has(m.name), `${m.name} is on the demo roster`)
    assert.equal(roster.get(m.name).role, m.role, `${m.name}'s role matches the roster`)
    assert.equal(roster.get(m.name).team, 'last-light', `${m.name} works on Last Light`)
  }
})

test('the demo project is saved to the browser so a reload keeps it', async () => {
  const { dom } = await demo()
  const saved = JSON.parse(dom.window.localStorage.getItem('throughline:v2'))
  assert.equal(Object.keys(saved.PS).length, 1)
  assert.equal(Object.values(saved.PS)[0].project.key, 'LL')
})

test('hostile ticket text renders as text everywhere it is shown', async () => {
  const { doc, errors, ev } = await demo()
  const payload = '<img src=x onerror="window.__pwned=1"><script>window.__pwned=1</script>'
  ev(`(()=>{const t=clone(tickets().find(x=>x.status==='inprogress'));t.title=${JSON.stringify(payload)};t.desc=${JSON.stringify(payload)};t.labels=${JSON.stringify(payload)};saveT(t)})()`)
  for (const view of ev('Object.keys(VIEWS)')) {
    ev(`UI.view=${JSON.stringify(view)};render()`)
    assert.equal(doc.querySelectorAll('img[src="x"], img[onerror]').length, 0, `${view} created no image element`)
  }
  ev('UI.view="board";render()')
  assert.ok(doc.getElementById('mainwrap').textContent.includes('<img src=x'), 'the payload is visible as plain text on the board (so this test is not vacuous)')
  assert.equal(ev('window.__pwned'), undefined)
  assert.deepEqual(errors, [])
})
