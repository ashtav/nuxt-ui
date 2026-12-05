<template>
  <div class="doc-code-block rounded-xl bg-slate-50 dark:bg-theme-app border border-slate-200 dark:border-theme-border overflow-hidden">
    <div
      v-if="title || showCopy"
      class="flex items-center justify-between px-3.5 py-2 border-b border-slate-200 dark:border-theme-border bg-slate-100/80 dark:bg-theme-card"
    >
      <div class="flex items-center gap-2">
        <span class="flex items-center gap-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600/80" />
          <span class="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600/80" />
          <span class="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600/80" />
        </span>
        <span v-if="title" class="text-[11px] font-mono text-slate-500 dark:text-slate-400 ml-1">{{ title }}</span>
      </div>

      <button
        v-if="showCopy"
        type="button"
        @click="handleCopy"
        class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-theme-hover transition-colors cursor-pointer"
      >
        <Icon :name="copied ? 'tick-02' : 'copy-01'" class="text-xs" :class="copied && 'text-emerald-500 dark:text-emerald-400'" />
        <span>{{ copied ? 'Copied!' : 'Copy' }}</span>
      </button>
    </div>

    <pre class="p-4 text-xs font-mono overflow-x-auto leading-relaxed text-slate-800 dark:text-slate-200 scrollbar-thin"><code class="prism-code" v-html="highlightedCode"></code></pre>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Prism from 'prismjs'
import 'prismjs/components/prism-markup'
import 'prismjs/components/prism-javascript'
import 'prismjs/components/prism-typescript'
import { toast } from 'vue-sonner'

const props = withDefaults(defineProps<{
  code: string
  lang?: 'markup' | 'vue' | 'html' | 'js' | 'ts'
  title?: string
  showCopy?: boolean
}>(), {
  lang: 'markup',
  title: '',
  showCopy: true
})

const copied = ref(false)

const handleCopy = async () => {
  await copyToClipboard(props.code)
  copied.value = true
  toast.success('Code copied to clipboard!')
  setTimeout(() => { copied.value = false }, 2000)
}

const highlightedCode = computed(() => {
  const source = props.code.trim()
  const prismLang = props.lang === 'vue' || props.lang === 'html'
    ? 'markup'
    : props.lang === 'ts'
      ? 'typescript'
      : props.lang === 'js'
        ? 'javascript'
        : 'markup'

  const grammar = Prism.languages[prismLang] || Prism.languages.markup
  return grammar ? Prism.highlight(source, grammar, prismLang) : source
})
</script>

<style scoped>
/* Light Mode Prism Tokens */
.prism-code :deep(.token.comment),
.prism-code :deep(.token.prolog),
.prism-code :deep(.token.doctype),
.prism-code :deep(.token.cdata) {
  color: #64748b;
  font-style: italic;
}

.prism-code :deep(.token.punctuation) {
  color: #64748b;
}

.prism-code :deep(.token.tag) {
  color: #0284c7;
  font-weight: 600;
}

.prism-code :deep(.token.attr-name),
.prism-code :deep(.token.property) {
  color: #b45309;
  font-weight: 500;
}

.prism-code :deep(.token.attr-value),
.prism-code :deep(.token.string) {
  color: #059669;
  font-weight: 400;
}

.prism-code :deep(.token.keyword) {
  color: #7c3aed;
}

.prism-code :deep(.token.function) {
  color: #2563eb;
}

.prism-code :deep(.token.number),
.prism-code :deep(.token.boolean) {
  color: #d97706;
}

/* Dark Mode Prism Tokens (harmonized with #1e2128 / #22252e theme) */
:global(.dark) .prism-code :deep(.token.comment),
:global(.dark) .prism-code :deep(.token.prolog),
:global(.dark) .prism-code :deep(.token.doctype),
:global(.dark) .prism-code :deep(.token.cdata) {
  color: #64748b;
}

:global(.dark) .prism-code :deep(.token.punctuation) {
  color: #64748b;
}

:global(.dark) .prism-code :deep(.token.tag) {
  color: #38bdf8;
}

:global(.dark) .prism-code :deep(.token.attr-name),
:global(.dark) .prism-code :deep(.token.property) {
  color: #fbbf24;
}

:global(.dark) .prism-code :deep(.token.attr-value),
:global(.dark) .prism-code :deep(.token.string) {
  color: #34d399;
}

:global(.dark) .prism-code :deep(.token.keyword) {
  color: #c084fc;
}

:global(.dark) .prism-code :deep(.token.function) {
  color: #60a5fa;
}

:global(.dark) .prism-code :deep(.token.number),
:global(.dark) .prism-code :deep(.token.boolean) {
  color: #fb923c;
}
</style>
