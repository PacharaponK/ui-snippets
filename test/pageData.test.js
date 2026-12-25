import assert from 'node:assert/strict'
import { test } from 'node:test'
import { nextTick, reactive } from 'vue'
import { shortDateRange } from '../src/examples/customize/shared/dateUtils.js'
import { useActionRunner, useHydrate } from '../src/examples/customize/shared/usePageData.js'

test('useActionRunner reports pending, blocks double submits, and returns the action result', async () => {
  let release
  let calls = 0
  const actions = { save: () => { calls += 1; return new Promise(resolve => { release = resolve }) } }
  const { pending, runAction } = useActionRunner(() => actions, ['save'])

  const first = runAction('save', { id: 1 })
  assert.equal(pending.save, true)
  assert.deepEqual(await runAction('save', { id: 1 }), { ok: false, result: undefined })
  release({ id: 9 })
  assert.deepEqual(await first, { ok: true, result: { id: 9 } })
  assert.equal(pending.save, false)
  assert.equal(calls, 1)
})

test('useActionRunner reports a thrown error once and treats a missing action as success', async () => {
  const errors = []
  const failure = new Error('offline')
  const { pending, runAction } = useActionRunner(
    () => ({ save: async () => { throw failure } }), ['save', 'remove'], detail => errors.push(detail),
  )
  assert.equal((await runAction('save', { id: 1 })).ok, false)
  assert.deepEqual(errors, [{ action: 'save', payload: { id: 1 }, error: failure }])
  assert.equal(pending.save, false)
  assert.equal((await runAction('remove', {})).ok, true)
})

test('useHydrate waits for loading to finish and follows new data', async () => {
  const props = reactive({ loading: true, items: [] })
  let runs = 0
  useHydrate(props, ['items'], () => { runs += 1 })
  props.items = [1]
  await nextTick()
  assert.equal(runs, 0)
  props.loading = false
  await nextTick()
  assert.equal(runs, 1)
  props.items = [1, 2]
  await nextTick()
  assert.equal(runs, 2)
})

test('shortDateRange shortens ranges and collapses a single day', () => {
  assert.equal(shortDateRange('2026-11-23', '2026-11-27', 'th'), 'จ. 23 – ศ. 27 พ.ย.')
  assert.equal(shortDateRange('2026-11-23', '2026-11-27', 'ja'), '11月23日(月) – 27日(金)')
  assert.equal(shortDateRange('2026-11-24', undefined, 'en'), 'Tue, Nov 24, 2026')
})
