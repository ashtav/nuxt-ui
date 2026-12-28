import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stripTypeScriptTypes } from 'node:module'
import { parse, compileScript } from '@vue/compiler-sfc'
import * as vue from 'vue'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const dropdownSfcPath = resolve(rootDir, 'components/ui/DropdownMenu.vue')

// Minimal browser globals so DropdownMenu's watch(isOpen) listeners & calculatePosition run in Node
if (typeof globalThis.window === 'undefined') {
  globalThis.window = {
    innerWidth: 1280,
    innerHeight: 800,
    addEventListener: () => {},
    removeEventListener: () => {}
  }
}
if (typeof globalThis.document === 'undefined') {
  globalThis.document = {
    activeElement: null,
    body: { style: { overflow: '', overscrollBehavior: '' } },
    documentElement: { style: { overflow: '', overscrollBehavior: '' } },
    addEventListener: () => {},
    removeEventListener: () => {}
  }
}

/**
 * Compiles `components/ui/DropdownMenu.vue` into an executable Vue component
 * so tests exercise the real component and module-level active-instance tracker.
 */
async function loadDropdownMenuComponent() {
  const source = readFileSync(dropdownSfcPath, 'utf8')
  const { descriptor } = parse(source, { filename: dropdownSfcPath })
  const compiled = compileScript(descriptor, {
    id: 'ui-dropdown-menu-test',
    inlineTemplate: true
  })

  const vueResolved = import.meta.resolve('vue')
  let jsCode = stripTypeScriptTypes(compiled.content, { mode: 'transform' })
    .replace(/from\s+['"]vue['"]/g, `from ${JSON.stringify(vueResolved)}`)
    .replace(
      /import\s+\{\s*useKeys\s*\}\s+from\s+['"][^'"]+['"];?/,
      'const useKeys = () => ({ register: () => {}, unregister: () => {} });'
    )
    .replace(
      /import\s+\{\s*useBottomSheetDrag\s*\}\s+from\s+['"][^'"]+['"];?/,
      `const useBottomSheetDrag = () => ({
        isDragging: ref(false),
        isDismissingByDrag: ref(false),
        sheetDragStyle: computed(() => ({})),
        backdropDragStyle: computed(() => ({})),
        onHandleTouchStart: () => {},
        onHandleMouseDown: () => {},
        onBodyTouchStart: () => {},
        onBodyTouchMove: () => {},
        onBodyTouchEnd: () => {}
      });`
    )
    .replace(/_resolveComponent\("Icon"\)/g, '(() => null)')
    .replace(/_renderSlot\([^)]*\)/g, 'null')

  const dataUrl = `data:text/javascript;base64,${Buffer.from(jsCode, 'utf8').toString('base64')}`
  const mod = await import(dataUrl)
  return mod.default
}

const DropdownMenu = await loadDropdownMenuComponent()

function createMockEvent() {
  let stopped = false
  let prevented = false
  return {
    stopPropagation() {
      stopped = true
    },
    preventDefault() {
      prevented = true
    },
    get stopped() {
      return stopped
    },
    get prevented() {
      return prevented
    }
  }
}

function findVNode(vnode, predicate) {
  if (!vnode || typeof vnode !== 'object') return null
  if (predicate(vnode)) return vnode
  if (Array.isArray(vnode.children)) {
    for (const child of vnode.children) {
      const found = findVNode(child, predicate)
      if (found) return found
    }
  } else if (typeof vnode.children?.default === 'function') {
    const slotChildren = vnode.children.default()
    if (Array.isArray(slotChildren)) {
      for (const child of slotChildren) {
        const found = findVNode(child, predicate)
        if (found) return found
      }
    } else {
      return findVNode(slotChildren, predicate)
    }
  }
  return null
}

function mountDropdown(props) {
  let exposed = null
  let renderFn = null
  const scope = vue.effectScope()

  scope.run(() => {
    renderFn = DropdownMenu.setup(
      {
        align: 'left',
        zIndex: 'z-[9999]',
        width: 'w-56',
        teleport: false,
        enableShortcuts: true,
        theme: 'auto',
        hold: false,
        holdDelay: 420,
        focusBackdrop: false,
        focusTarget: null,
        ...props
      },
      {
        attrs: {},
        slots: { default: () => [] },
        emit: () => {},
        expose: (obj) => {
          exposed = obj
        }
      }
    )
  })

  return {
    exposed,
    getVTree: () => renderFn({ $slots: {} }, []),
    unmount: () => scope.stop()
  }
}

test('opening a second UiDropdownMenu automatically closes the first open UiDropdownMenu', async () => {
  const options = [{ label: 'Edit', value: 'edit' }]
  const first = mountDropdown({ options })
  const second = mountDropdown({ options })

  try {
    assert.equal(first.exposed.isOpen.value, false)
    assert.equal(second.exposed.isOpen.value, false)

    first.exposed.open()
    await vue.nextTick()
    assert.equal(first.exposed.isOpen.value, true)
    assert.equal(second.exposed.isOpen.value, false)

    // Opening the second dropdown must automatically close the first
    second.exposed.open()
    await vue.nextTick()
    assert.equal(second.exposed.isOpen.value, true)
    assert.equal(first.exposed.isOpen.value, false)

    // Opening the first again must automatically close the second
    first.exposed.open()
    await vue.nextTick()
    assert.equal(first.exposed.isOpen.value, true)
    assert.equal(second.exposed.isOpen.value, false)

    first.exposed.close()
    await vue.nextTick()
  } finally {
    first.unmount()
    second.unmount()
  }
})

test('focusBackdrop stops pointerdown/mousedown/click propagation, closes dropdown, and uses pointer-events-none on leave', async () => {
  const options = [{ label: 'Reply', value: 'reply' }]
  const dropdown = mountDropdown({
    options,
    focusBackdrop: true
  })

  try {
    dropdown.exposed.open()
    await vue.nextTick()
    assert.equal(dropdown.exposed.isOpen.value, true)

    const vtree = dropdown.getVTree()

    // Verify Transition wrapping focusBackdrop includes pointer-events-none on leave-active-class
    const backdropTransition = findVNode(
      vtree,
      (node) => {
        const leaveClass = node.props?.['leave-active-class'] ?? node.props?.leaveActiveClass
        return node.type === vue.Transition && typeof leaveClass === 'string' && leaveClass.includes('pointer-events-none')
      }
    )
    assert.ok(backdropTransition, 'Expected focusBackdrop Transition to have pointer-events-none in leave-active-class')

    // Verify backdrop element has pointerdown.stop, mousedown.stop, and click.stop="close"
    const backdropEl = findVNode(
      vtree,
      (node) =>
        node.type === 'div' &&
        typeof node.props?.class === 'string' &&
        node.props.class.includes('z-[9990]')
    )
    assert.ok(backdropEl, 'Expected focusBackdrop overlay div to be rendered when isOpen=true')
  assert.ok('data-no-pull-refresh' in backdropEl.props, 'Expected focusBackdrop overlay to include data-no-pull-refresh')

    const pointerDownEv = createMockEvent()
    const mouseDownEv = createMockEvent()
    const clickEv = createMockEvent()

    backdropEl.props.onPointerdown(pointerDownEv)
    backdropEl.props.onMousedown(mouseDownEv)
    assert.equal(pointerDownEv.stopped, true, 'pointerdown must stop propagation')
    assert.equal(mouseDownEv.stopped, true, 'mousedown must stop propagation')
    assert.equal(dropdown.exposed.isOpen.value, true, 'dropdown stays open until click')

    backdropEl.props.onClick(clickEv)
    assert.equal(clickEv.stopped, true, 'click must stop propagation so underlying card/elements are not triggered')
    assert.equal(dropdown.exposed.isOpen.value, false, 'clicking focusBackdrop must close the dropdown')
  } finally {
    dropdown.unmount()
  }
})

test('mobileSheet=true renders modal bottom sheet with backdrop on mobile viewport (< 768px)', async () => {
  const prevWidth = globalThis.window.innerWidth
  globalThis.window.innerWidth = 375

  const dropdown = mountDropdown({
    options: [{ label: 'Action', value: 'action' }],
    mobileSheet: true
  })

  try {
    dropdown.exposed.open()
    await vue.nextTick()
    assert.equal(dropdown.exposed.isOpen.value, true)

    const vtree = dropdown.getVTree()
    const sheetBackdrop = findVNode(
      vtree,
      (node) =>
        node.type === 'div' &&
        typeof node.props?.class === 'string' &&
        node.props.class.includes('bg-slate-950/60')
    )
    assert.ok(sheetBackdrop, 'Expected mobile bottom sheet backdrop to render on < 768px viewport')
    assert.ok('data-no-pull-refresh' in sheetBackdrop.props, 'Expected mobile bottom sheet backdrop to have data-no-pull-refresh')

    const sheetPanel = findVNode(
      vtree,
      (node) =>
        node.type === 'div' &&
        node.props?.role === 'menu' &&
        typeof node.props?.class === 'string' &&
        node.props.class.includes('rounded-2xl')
    )
    assert.ok(sheetPanel, 'Expected menu panel to use rounded-2xl bottom sheet classes on mobile')
    assert.ok(sheetPanel.props.class.includes('overscroll-none'), 'Expected menu panel to include overscroll-none')
    assert.equal(sheetPanel.props['data-no-pull-refresh'], '', 'Expected mobile sheet menu panel to have data-no-pull-refresh')

    const clickEv = createMockEvent()
    sheetBackdrop.props.onClick(clickEv)
    await vue.nextTick()
    assert.equal(clickEv.stopped, true)
    assert.equal(dropdown.exposed.isOpen.value, false)
  } finally {
    dropdown.unmount()
    globalThis.window.innerWidth = prevWidth
  }
})

test('mobileSheet locks body/html scroll and __activeModalsCount when open and restores previous styles on close', async () => {
  const prevWidth = globalThis.window.innerWidth
  globalThis.window.innerWidth = 375
  globalThis.window.__activeModalsCount = 0
  globalThis.document.body.style.overflow = 'auto'
  globalThis.document.body.style.overscrollBehavior = 'contain'
  globalThis.document.documentElement.style.overflow = 'scroll'
  globalThis.document.documentElement.style.overscrollBehavior = 'auto'

  const dropdown = mountDropdown({
    options: [{ label: 'Action', value: 'action' }],
    mobileSheet: true
  })

  try {
    dropdown.exposed.open()
    await vue.nextTick()
    assert.equal(globalThis.document.body.style.overflow, 'hidden')
    assert.equal(globalThis.document.body.style.overscrollBehavior, 'none')
    assert.equal(globalThis.document.documentElement.style.overflow, 'hidden')
    assert.equal(globalThis.document.documentElement.style.overscrollBehavior, 'none')
    assert.equal(globalThis.window.__activeModalsCount, 1)

    dropdown.exposed.close()
    await vue.nextTick()
    assert.equal(globalThis.document.body.style.overflow, 'auto')
    assert.equal(globalThis.document.body.style.overscrollBehavior, 'contain')
    assert.equal(globalThis.document.documentElement.style.overflow, 'scroll')
    assert.equal(globalThis.document.documentElement.style.overscrollBehavior, 'auto')
    assert.equal(globalThis.window.__activeModalsCount, 0)
  } finally {
    dropdown.unmount()
    globalThis.window.innerWidth = prevWidth
    globalThis.document.body.style.overflow = ''
    globalThis.document.body.style.overscrollBehavior = ''
    globalThis.document.documentElement.style.overflow = ''
    globalThis.document.documentElement.style.overscrollBehavior = ''
  }
})

test('useBottomSheetDrag prevents default from first pixel when dragging from handle', async () => {
  const dragSource = readFileSync(resolve(rootDir, 'composables/useBottomSheetDrag.ts'), 'utf8')
  const vueResolved = import.meta.resolve('vue')
  const jsCode = stripTypeScriptTypes(dragSource, { mode: 'transform' })
    .replace(/from\s+['"]vue['"]/g, `from ${JSON.stringify(vueResolved)}`)
  const mod = await import(`data:text/javascript;base64,${Buffer.from(jsCode, 'utf8').toString('base64')}`)

  const scope = vue.effectScope()
  let dragApi = null
  scope.run(() => {
    dragApi = mod.useBottomSheetDrag({
      enabled: () => true,
      panelRef: vue.ref(null),
      onDismiss: () => {}
    })
  })

  try {
    dragApi.onHandleTouchStart({
      touches: [{ clientX: 100, clientY: 200 }],
      target: null
    })

    let prevented = false
    dragApi.onBodyTouchMove({
      touches: [{ clientX: 100, clientY: 202 }],
      cancelable: true,
      preventDefault() {
        prevented = true
      }
    })
    assert.equal(prevented, true, 'Expected preventDefault() on first 2px handle drag before 6px threshold')
  } finally {
    scope.stop()
  }
})
