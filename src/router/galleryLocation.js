import { categories, findFramework } from '../data/componentRegistry'
import { customizeCategoryId } from '../data/libraryAccess'

const CUSTOMIZE_VIEWS = new Set(['pages', 'components'])

export function readGalleryFilters(query) {
  const category = categories.find(item => item.id === query.category)?.id ?? ''
  const isCustomize = category === customizeCategoryId
  const view = isCustomize && typeof query.view === 'string' && CUSTOMIZE_VIEWS.has(query.view)
    ? query.view
    : 'pages'
  const page = isCustomize && view === 'pages' && typeof query.page === 'string'
    ? query.page
    : ''

  return {
    framework: findFramework(query.framework)?.id ?? 'all',
    category,
    search: typeof query.q === 'string' ? query.q : '',
    view,
    page,
  }
}

export function galleryLocation({ framework, category, search, view, page } = {}) {
  const query = {}
  if (framework && framework !== 'all') query.framework = framework
  if (category) query.category = category
  if (search) query.q = search
  if (category === customizeCategoryId) {
    if (view === 'components') {
      query.view = 'components'
    } else if (page) {
      query.page = page
    }
  }

  return { name: 'gallery', query }
}
