import {
  initial,
  training,
  schedule,
  add,
  dark,
  elapsed,
  migrate,
} from '../src/pages/Study/services/plan.ts'
import { build, shift } from '../src/pages/Study/services/course.ts'
import { backup, merge } from '../src/pages/Study/services/backup.ts'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const data = initial()
const start = data.prefs.起日
const rows = Array.from({ length: 10 }, (_, i) =>
  JSON.parse(
    fs.readFileSync('src/pages/Study/data/stage' + i + '.json', 'utf8'),
  ),
).flat()
const lessons = rows
  .flatMap(([week, ...days]) => days)
  .map((day, index) => {
    const [title, test, question, practice] = day.split('/')
    assert(title && test && question && practice)
    return { title, test, question, practice, id: 'D' + (index + 1), index }
  })
assert.equal(new Set(lessons.map((l) => l.title)).size, 182)
assert.equal(lessons.length, 182)
const plan = build(data, lessons)
assert.equal(plan.end, '2027-07-04')
assert.equal(
  new Set(
    Object.values(plan.days)
      .flat()
      .map((task) => task.id),
  ).size,
  Object.values(plan.days).flat().length,
)
for (let n = 0; n < 182; n++) {
  const day = add(start, n)
  assert.equal(training(data, day), n % 6)
  assert(
    plan.days[day].reduce((s, t) => s + t.minutes, 0) <=
      schedule(data, day, true).available,
  )
}
console.log(
  'weeks',
  Array.from({ length: 26 }, (_, i) =>
    Object.values(plan.days)
      .slice(i * 7, i * 7 + 7)
      .flat()
      .reduce((s, t) => s + t.minutes, 0),
  ),
)
data.gym[start] = { type: 5, shift: true }
assert.equal(training(data, add(start, 1)), 0)
data.gym[start].shift = false
assert.equal(training(data, add(start, 1)), 1)
data.done['D1-0'] = start
data.dates = shift(data, plan, start, 2)
const moved = build(data, lessons)
assert.equal(moved.days[start][0].id, 'D1-0')
assert.equal(moved.days[add(start, 2)].length, 2)
assert.equal(moved.end, '2027-07-06')
for (const clock of ['06:59', '19:00', '00:00'])
  assert(dark(data.prefs, clock, false))
for (const clock of ['07:00', '18:59']) assert(!dark(data.prefs, clock, true))
assert.equal(elapsed({ day: start, start: 2000, elapsed: 3000 }, 8000), 9000)
assert.equal(merge(data, data, '保留本机').added, 0)
assert.equal(backup.safeParse({ data: { version: 9 } }).success, false)
assert.equal(migrate({ version: 0 }).version, 1)
console.log('passed')
