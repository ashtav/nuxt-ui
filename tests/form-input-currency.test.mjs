import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stripTypeScriptTypes } from 'node:module'
import { parse, compileScript } from '@vue/compiler-sfc'
import * as vue from 'vue'
import { renderToString } from '@vue/server-renderer'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const inputSfcPath = resolve(rootDir, 'components/form/Input.vue')

/**
 * Compiles `components/form/Input.vue` into an executable Vue component
 * so tests exercise the real component implementation.
 */
async function loadFormInputComponent() {
  const source = readFileSync(inputSfcPath, 'utf8')
  const { descriptor } = parse(source, { filename: inputSfcPath })
  const compiled = compileScript(descriptor, {
    id: 'form-input-test',
    inlineTemplate: true
  })

  // Strip TypeScript types using Node 22's built-in stripTypeScriptTypes and stub composable import
  let jsCode = stripTypeScriptTypes(compiled.content, { mode: 'transform' })

  const vueResolved = import.meta.resolve('vue')
  jsCode = jsCode
    .replace(/from\s+['"]vue['"]/g, `from ${JSON.stringify(vueResolved)}`)
    .replace(
      /import\s+\{\s*useFormAutofocus\s*\}\s+from\s+['"][^'"]+['"];?/,
      'const useFormAutofocus = () => {};'
    )
    .replace(
      '__expose({',
      '__expose({ handleKeyPress, applyFormat, isDecimalAllowed, effectiveDecimalSeparator, effectiveThousandsSeparator, effectiveAllowDecimal, inputMode,'
    )

  const dataUrl = `data:text/javascript;base64,${Buffer.from(jsCode, 'utf8').toString('base64')}`
  const mod = await import(dataUrl)
  return mod.default
}

const FormInput = await loadFormInputComponent()

async function mountWithSetup(props) {
  let exposed = null
  const modelUpdates = []

  const WrappedInput = vue.defineComponent({
    ...FormInput,
    setup(p, ctx) {
      return FormInput.setup(p, {
        ...ctx,
        expose: (obj) => {
          exposed = obj
          ctx.expose?.(obj)
        }
      })
    }
  })

  const Host = vue.defineComponent({
    setup() {
      const val = vue.ref(props.modelValue)
      return () =>
        vue.h(WrappedInput, {
          ...props,
          modelValue: val.value,
          'onUpdate:modelValue': (v) => {
            val.value = v
            modelUpdates.push(v)
          }
        })
    }
  })

  const app = vue.createSSRApp(Host)
  app.component('Icon', { render: () => null })
  const html = await renderToString(app)
  return {
    html,
    exposed: {
      handleKeyPress: (e) => exposed.handleKeyPress(e),
      applyFormat: (v, fromNum) => exposed.applyFormat(v, fromNum),
      get effectiveAllowDecimal() { return vue.unref(exposed.effectiveAllowDecimal) },
      get isDecimalAllowed() { return vue.unref(exposed.isDecimalAllowed) },
      get effectiveDecimalSeparator() { return vue.unref(exposed.effectiveDecimalSeparator) },
      get effectiveThousandsSeparator() { return vue.unref(exposed.effectiveThousandsSeparator) },
      get inputMode() { return vue.unref(exposed.inputMode) }
    },
    modelUpdates
  }
}

function makeKeyEvent(key) {
  let defaultPrevented = false
  return {
    key,
    ctrlKey: false,
    metaKey: false,
    preventDefault() {
      defaultPrevented = true
    },
    get defaultPrevented() {
      return defaultPrevented
    }
  }
}

test('formatters="currency" defaults to allowDecimal=false, rejects comma/dot decimals, and formats thousands with "."', async () => {
  delete globalThis.useAppConfig

  const { html, exposed } = await mountWithSetup({
    formatters: 'currency',
    modelValue: '1500'
  })

  assert.equal(exposed.effectiveAllowDecimal, false)
  assert.equal(exposed.isDecimalAllowed, false)
  assert.equal(exposed.effectiveThousandsSeparator, '.')
  assert.equal(exposed.effectiveDecimalSeparator, ',')
  assert.equal(exposed.inputMode, 'numeric')
  assert.match(html, /inputmode="numeric"/)

  // Rejects decimal separators ',' and '.' on keypress
  const commaEv = makeKeyEvent(',')
  const dotEv = makeKeyEvent('.')
  const digitEv = makeKeyEvent('5')
  exposed.handleKeyPress(commaEv)
  exposed.handleKeyPress(dotEv)
  exposed.handleKeyPress(digitEv)

  assert.equal(commaEv.defaultPrevented, true)
  assert.equal(dotEv.defaultPrevented, true)
  assert.equal(digitEv.defaultPrevented, false)

  // Strips non-digits and groups thousands with '.'
  assert.equal(exposed.applyFormat('13.000'), '13.000')
  assert.equal(exposed.applyFormat('1000000'), '1.000.000')
  assert.equal(exposed.applyFormat('13.000,2'), '130.002')
})

test('formatters="currency" with allowDecimal=true allows decimal input according to thousandsSeparator and decimalSeparator', async () => {
  delete globalThis.useAppConfig

  // Indonesian separators (default '.' thousands, ',' decimal)
  const idInstance = await mountWithSetup({
    formatters: 'currency',
    allowDecimal: true,
    modelValue: '13000,25'
  })

  assert.equal(idInstance.exposed.effectiveAllowDecimal, true)
  assert.equal(idInstance.exposed.isDecimalAllowed, true)
  assert.equal(idInstance.exposed.inputMode, 'decimal')
  assert.match(idInstance.html, /inputmode="decimal"/)
  assert.equal(idInstance.exposed.applyFormat('13000,25'), '13.000,25')

  const idCommaEv = makeKeyEvent(',')
  const idDotEv = makeKeyEvent('.')
  idInstance.exposed.handleKeyPress(idCommaEv)
  idInstance.exposed.handleKeyPress(idDotEv)
  assert.equal(idCommaEv.defaultPrevented, false)
  assert.equal(idDotEv.defaultPrevented, true)
  assert.equal(idInstance.exposed.applyFormat('13000,2'), '13.000,2')

  // US/EN separators (',' thousands, '.' decimal)
  const usInstance = await mountWithSetup({
    formatters: 'currency',
    allowDecimal: true,
    thousandsSeparator: ',',
    decimalSeparator: '.',
    modelValue: '13000.25'
  })

  assert.equal(usInstance.exposed.effectiveThousandsSeparator, ',')
  assert.equal(usInstance.exposed.effectiveDecimalSeparator, '.')
  assert.equal(usInstance.exposed.applyFormat('13000.25'), '13,000.25')

  const usDotEv = makeKeyEvent('.')
  const usCommaEv = makeKeyEvent(',')
  usInstance.exposed.handleKeyPress(usDotEv)
  usInstance.exposed.handleKeyPress(usCommaEv)
  assert.equal(usDotEv.defaultPrevented, false)
  assert.equal(usCommaEv.defaultPrevented, true)
  assert.equal(usInstance.exposed.applyFormat('1250000.5'), '1,250,000.5')
})

test('useAppConfig().nuxtUi?.currency provides global fallback while explicit props take precedence', async () => {
  globalThis.useAppConfig = () => ({
    nuxtUi: {
      currency: {
        allowDecimal: true,
        thousandsSeparator: ',',
        decimalSeparator: '.',
        decimalScale: 3
      }
    }
  })

  try {
    // Inherits global appConfig when props are omitted
    const inherited = await mountWithSetup({
      formatters: 'currency',
      modelValue: '12345.678'
    })
    assert.equal(inherited.exposed.effectiveAllowDecimal, true)
    assert.equal(inherited.exposed.effectiveThousandsSeparator, ',')
    assert.equal(inherited.exposed.effectiveDecimalSeparator, '.')
    assert.equal(inherited.exposed.applyFormat('12345.678'), '12,345.678')

    // Explicit props override global appConfig
    const overridden = await mountWithSetup({
      formatters: 'currency',
      allowDecimal: false,
      thousandsSeparator: '.',
      decimalSeparator: ',',
      modelValue: '12345'
    })
    assert.equal(overridden.exposed.effectiveAllowDecimal, false)
    assert.equal(overridden.exposed.effectiveThousandsSeparator, '.')
    assert.equal(overridden.exposed.effectiveDecimalSeparator, ',')
    assert.equal(overridden.exposed.applyFormat('12345'), '12.345')
    assert.equal(overridden.exposed.applyFormat('12345,67'), '1.234.567')
  } finally {
    delete globalThis.useAppConfig
  }
})
