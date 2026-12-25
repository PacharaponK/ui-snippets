import assert from 'node:assert/strict'
import { test } from 'node:test'
import { nextTick, reactive } from 'vue'
import { useInterpreterEvaluation } from '../src/examples/customize/interpreter-evaluation/useInterpreterEvaluation.js'

const makeSession = (id, overrides = {}) => ({
  id, code: `#INT-${id}`, service: `Service ${id}`, staff: { id: 'maya', name: 'Maya Patel' }, evaluated: false, ...overrides,
})
const makePayload = (id, overrides = {}) => ({
  id, isUpdate: false, scores: { accuracy: 4 }, improvements: [], comment: '', commentEdited: true, anonymous: true, ...overrides,
})

function setup(overrides = {}) {
  const props = reactive({ initialSessions: [], today: '', actions: null, loading: false, ...overrides })
  const events = []
  const notices = []
  const page = useInterpreterEvaluation(props, {
    emit: (name, payload) => events.push([name, payload]),
    notify: (severity, message) => notices.push([severity, message]),
  })
  return { props, events, notices, ...page }
}

test('evaluation queue filters by tab and search text and falls back to an empty state', () => {
  assert.equal(setup().views.selectedSession.value, null)

  const { state, views, commands } = setup({
    initialSessions: [
      makeSession('a'),
      makeSession('b', { staff: { id: 'kai', name: 'Kai Tan' } }),
      makeSession('c', { evaluated: true }),
    ],
  })
  assert.equal(views.pendingCount.value, 2)
  assert.equal(views.evaluatedCount.value, 1)
  assert.equal(views.selectedSession.value.id, 'a')

  state.searchQuery.value = '  KAI '
  assert.deepEqual(views.visibleSessions.value.map(item => item.id), ['b'])

  state.searchQuery.value = ''
  commands.skipToNext()
  assert.equal(views.selectedSession.value.id, 'b')
  commands.skipToNext()
  assert.equal(views.selectedSession.value.id, 'a')

  commands.switchTab('evaluated')
  assert.deepEqual(views.visibleSessions.value.map(item => item.id), ['c'])
  assert.equal(views.selectedSession.value.id, 'c')
})

test('submitting moves on to the next pending meeting, while an update stays on the same one', async () => {
  const received = []
  const { state, views, commands, events, notices } = setup({
    initialSessions: [makeSession('a'), makeSession('b')],
    actions: { submitEvaluation: async payload => { received.push(payload) } },
  })

  await commands.submitEvaluation(makePayload('a', { comment: 'ดี' }))
  assert.equal('commentEdited' in received[0], false)
  assert.equal(views.selectedSession.value.id, 'b')
  assert.equal(events[0][0], 'submit')
  assert.equal(notices[0][0], 'success')

  commands.switchTab('evaluated')
  await commands.submitEvaluation(makePayload('a', { isUpdate: true, scores: { accuracy: 2 }, comment: '', commentEdited: false }))
  assert.equal(state.activeTab.value, 'evaluated')
  assert.equal(views.selectedSession.value.id, 'a')
  assert.equal(views.selectedSession.value.scores.accuracy, 2)
  assert.equal(views.selectedSession.value.comment, 'ดี')

  commands.switchTab('pending')
  await commands.submitEvaluation(makePayload('b'))
  assert.equal(state.activeTab.value, 'evaluated')
  assert.equal(views.selectedSession.value.id, 'b')
})

test('a failed submit keeps the meeting pending and reports action-error', async () => {
  const { views, commands, events, notices } = setup({
    initialSessions: [makeSession('a')],
    actions: { submitEvaluation: async () => { throw new Error('offline') } },
  })
  await commands.submitEvaluation(makePayload('a'))
  assert.equal(views.pendingCount.value, 1)
  assert.deepEqual(events.map(([name]) => name), ['action-error'])
  assert.equal(notices[0][0], 'error')
})

test('evaluation sessions follow new data once loading finishes', async () => {
  const { props, views } = setup({ loading: true })
  props.initialSessions = [makeSession('a')]
  await nextTick()
  assert.equal(views.selectedSession.value, null)
  props.loading = false
  await nextTick()
  assert.equal(views.selectedSession.value.id, 'a')
})
