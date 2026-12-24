<template>
  <div class="space-y-12">
    <!-- Header Section -->
    <div class="border-b border-slate-200 dark:border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">UiModal</h1>
        <span
          class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">
          &lt;UiModal /&gt;
        </span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-4xl leading-relaxed">
        A versatile modal &amp; slide-over drawer component supporting <code
          class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">center</code>, <code
          class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">right</code>, and <code
          class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">bottom</code> variants, 5 sizes, header
        tabs with count/pulse badges, header action buttons, expandable fullscreen toggle, and Cupertino slide-in <code
          class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">#stack</code> depth layers.
      </p>
    </div>

    <!-- ─── 1. Interactive Playground ──────────────────────────────────── -->
    <section class="space-y-4">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="sliders-horizontal" class="text-emerald-500" />
        <span>Interactive Playground</span>
      </h2>

      <div
        class="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card p-6 shadow-xs">
        <div class="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div class="space-y-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Component Preview</span>
            <div
              class="p-6 rounded-xl bg-slate-50 dark:bg-theme-app border border-slate-200/80 dark:border-theme-border flex flex-col items-center justify-center min-h-[160px] gap-3">
              <UiButton variant="primary" icon="modal" @click="playground.open = true">
                Open {{ playground.variant === 'right' ? 'Right Drawer' : playground.variant === 'bottom' ? 'Bottom Sheet' : 'Center Modal' }}
              </UiButton>
              <span class="text-xs text-slate-400">
                Size: <code class="font-mono text-emerald-500">{{ playground.size }}</code> · Variant: <code
                  class="font-mono text-emerald-500">{{ playground.variant }}</code>
              </span>
            </div>
          </div>

          <DocCodeBlock :code="generatedCode" title="UiModal.vue" />
        </div>

        <div
          class="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-theme-border pt-6 lg:pt-0 lg:pl-6 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Props Configuration</span>
            <UiButton variant="ghost" size="xs" icon="refresh" @click="resetPlayground">Reset</UiButton>
          </div>

          <div class="space-y-3">
            <FormInput v-model="playground.title" label="Title" />
            <FormInput v-model="playground.description" label="Description" />
            <div class="grid grid-cols-2 gap-3">
              <FormSelect v-model="playground.variant" label="Variant"
                :options="[{ label: 'Center Modal', value: 'center' }, { label: 'Right Drawer', value: 'right' }, { label: 'Bottom Sheet', value: 'bottom' }]" />
              <FormSelect v-model="playground.size" label="Size" :options="sizeOptions" />
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-theme-border/60 grid grid-cols-2 gap-3">
              <FormSwitch v-model="playground.expandable" label="Expandable" />
              <FormSwitch v-model="playground.showCloseButton" label="Close Button" />
              <FormSwitch v-model="playground.closeOnBackdrop" label="Close on Backdrop" />
              <FormSwitch v-model="playground.closeOnEsc" label="Close on Esc" />
            </div>
          </div>
        </div>
      </div>

      <!-- Playground Modal Instance -->
      <UiModal v-model:open="playground.open" :title="playground.title" :description="playground.description"
        :variant="playground.variant" :size="playground.size" :expandable="playground.expandable"
        :showCloseButton="playground.showCloseButton" :closeOnBackdrop="playground.closeOnBackdrop"
        :closeOnEsc="playground.closeOnEsc">
        <div class="space-y-4">
          <FormInput v-model="demoForm.name" label="Full Name" placeholder="John Doe" required />
          <FormInput v-model="demoForm.email" label="Email Address" type="email" placeholder="john.doe@example.com"
            required />
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormDatePicker v-model="demoForm.birthdate" label="Birthdate" placeholder="Select birthdate" />
            <FormSelect v-model="demoForm.gender" label="Gender" placeholder="Select gender" :options="[
              { label: 'Male', value: 'male' },
              { label: 'Female', value: 'female' },
              { label: 'Prefer not to say', value: 'other' }
            ]" />
          </div>
          <FormPhoneInput v-model="demoForm.phone" label="Phone Number" />
          <FormSelect v-model="demoForm.role" label="Role" searchable placeholder="Select role" :options="[
            { label: 'Frontend Engineer', value: 'frontend' },
            { label: 'Backend Engineer', value: 'backend' },
            { label: 'Product Designer', value: 'designer' },
            { label: 'Engineering Manager', value: 'manager' }
          ]" />
          <FormPassword v-model="demoForm.password" label="Password" placeholder="Create a strong password" generator />
          <FormCheckbox v-model="demoForm.agree" label="I agree to the Terms & Privacy Policy" />
        </div>
        <template #footer>
          <UiButton variant="ghost" class="flex-1 sm:flex-initial" @click="playground.open = false">Cancel</UiButton>
          <UiButton variant="primary" class="flex-1 sm:flex-initial" @click="playground.open = false">Save Changes
          </UiButton>
        </template>
      </UiModal>
    </section>

    <!-- ─── 2. Showcase Examples ────────────────────────────────────────── -->
    <section class="space-y-6">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="grid-view" class="text-emerald-500" />
        <span>Usage Examples</span>
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Example 1: Tabs & Header Actions -->
        <DocExampleCard title="1. Modal with Tabs & Header Actions"
          description="Integrated tab navigation with count & pulse badges plus custom header action buttons."
          :code="exampleCodes.tabs">
          <UiButton variant="secondary" icon="layout-01" @click="tabsModal.open = true">
            Open Tabbed Modal
          </UiButton>
        </DocExampleCard>

        <!-- Example 2: Cupertino #stack Depth Layer -->
        <DocExampleCard title="2. Cupertino #stack Slide-in Sheet"
          description="Push a secondary view on top of the modal using the #stack slot without opening a second modal."
          :code="exampleCodes.stack">
          <UiButton variant="secondary" icon="layers-01" @click="stackModal.open = true">
            Open Stacked Drawer
          </UiButton>
        </DocExampleCard>

        <!-- Example 3: Persistent, Loading Lock & Focus Trap -->
        <DocExampleCard title="3. Persistent, Loading Lock & Focus Trap"
          description="Try clicking the backdrop or pressing Esc when locked — the modal shakes subtly. Tab stays trapped inside and restores focus on close."
          :code="exampleCodes.persistent">
          <UiButton variant="secondary" icon="lock-key" @click="persistentModal.open = true">
            Open Persistent Modal
          </UiButton>
        </DocExampleCard>

        <!-- Example 4: Unlimited Nested Stacks (stacked prop) -->
        <DocExampleCard title="4. Unlimited Nested Stacks (stacked)"
          description="Nest <UiModal stacked> inside another <UiModal> for infinite Cupertino slide-in layers with full header, actions, and footer per level."
          :code="exampleCodes.nestedStack">
          <UiButton variant="secondary" icon="layers-02" @click="nestedStackModal.open = true">
            Open Multi-Stack (3 Levels)
          </UiButton>
        </DocExampleCard>
      </div>

      <!-- Tabbed Modal -->
      <UiModal v-model:open="tabsModal.open" v-model:activeTab="tabsModal.activeTab" title="Member Profile"
        description="Manage member details, activity logs, and permissions" size="lg" :tabs="[
          { id: 'overview', label: 'Overview', icon: 'user' },
          { id: 'activity', label: 'Activity', icon: 'clock-01', count: 12 },
          { id: 'alerts', label: 'Alerts', icon: 'notification-01', badge: true }
        ]" :actions="[
          { icon: 'pencil-edit-02', tooltip: 'Edit Profile', onClick: () => toast.info('Edit clicked') },
          {
            icon: 'menu-02',
            tooltip: 'More Actions',
            options: [
              { label: 'Export PDF', icon: 'file-export', onClick: () => toast.success('Exporting PDF...') },
              { label: 'Duplicate', icon: 'copy-01', onClick: () => toast.info('Duplicated') },
              {},
              { label: 'Delete Member', icon: 'delete-02', variant: 'danger', onClick: () => toast.error('Delete clicked') }
            ]
          }
        ]">
        <div v-if="tabsModal.activeTab === 'overview'" class="text-sm text-slate-600 dark:text-slate-300 space-y-2">
          <p><strong>Name:</strong> Ashta Developer</p>
          <p><strong>Role:</strong> Lead Engineer</p>
        </div>
        <div v-else-if="tabsModal.activeTab === 'activity'" class="text-sm text-slate-600 dark:text-slate-300">
          Showing 12 recent activity events...
        </div>
        <div v-else class="text-sm text-slate-600 dark:text-slate-300">
          1 unread security alert requires review.
        </div>
      </UiModal>

      <!-- Stacked Modal -->
      <UiModal v-model:open="stackModal.open" variant="right" title="Order #INV-2048"
        description="Click below to slide in a Cupertino #stack detail layer"
        :stack-title="stackModal.blank ? undefined : 'Payment Breakdown'"
        :stack-description="stackModal.blank ? undefined : 'Transaction #TRX-99412 · Paid via Virtual Account'"
        :stack-actions="stackModal.blank ? [] : stackModalActions" :stack-blank="stackModal.blank"
        @close-stack="stackModal.showStack = false">
        <div class="space-y-4">
          <p class="text-sm text-slate-600 dark:text-slate-300">
            Base layer content. Clicking a button below pushes a stacked sheet smoothly from the right.
          </p>
          <div class="flex flex-wrap gap-2">
            <UiButton variant="primary" size="sm" icon="layers-01"
              @click="stackModal.blank = false; stackModal.showStack = true">
              Structured Stack (Header & Actions)
            </UiButton>
            <UiButton variant="secondary" size="sm" icon="layout-01"
              @click="stackModal.blank = true; stackModal.showStack = true">
              Blank Stack (stackBlank)
            </UiButton>
          </div>
        </div>

        <template v-if="stackModal.showStack" #stack="{ close }">
          <template v-if="stackModal.blank">
            <div
              class="flex flex-col items-center justify-center flex-1 p-6 text-center space-y-3 bg-slate-50 dark:bg-theme-app">
              <div class="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <Icon name="layout-01" class="text-2xl" />
              </div>
              <h3 class="text-base font-bold text-slate-900 dark:text-white">Blank Stack Canvas</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                With <code>stack-blank</code> enabled, no default header, padding, or footer is rendered — you have 100%
                layout control.
              </p>
              <UiButton variant="secondary" size="sm" @click="close">Close Stack</UiButton>
            </div>
          </template>
          <template v-else>
            <div class="text-sm text-slate-600 dark:text-slate-300 space-y-3">
              <div class="flex justify-between py-2 border-b border-theme-border">
                <span class="text-slate-400">Subtotal</span>
                <span class="font-semibold text-slate-900 dark:text-white">Rp 1.250.000</span>
              </div>
              <div class="flex justify-between py-2 border-b border-theme-border">
                <span class="text-slate-400">Admin Fee</span>
                <span class="font-semibold text-slate-900 dark:text-white">Rp 4.500</span>
              </div>
              <div class="flex justify-between py-2">
                <span class="text-slate-400">Status</span>
                <span class="text-emerald-500 font-semibold">Paid</span>
              </div>
            </div>
          </template>
        </template>

        <template v-if="stackModal.showStack && !stackModal.blank" #stack-footer="{ close }">
          <UiButton variant="ghost" @click="close">Back</UiButton>
          <UiButton variant="primary" @click="toast.success('Receipt downloaded'); close()">Download Receipt</UiButton>
        </template>
      </UiModal>

      <!-- Persistent / Loading Modal -->
      <UiModal v-model:open="persistentModal.open" title="Confirm Production Deploy"
        description="Backdrop click & Esc are disabled. Try clicking outside to see the shake feedback." size="sm"
        :close-on-backdrop="false" :close-on-esc="false" :loading="persistentModal.loading">
        <div class="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <FormInput v-model="persistentModal.confirmText" label="Type DEPLOY to confirm" placeholder="DEPLOY" />
          <p class="text-xs text-slate-400">
            Press <kbd
              class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-theme-input border border-theme-border font-mono">Tab</kbd>
            to verify focus stays trapped inside this dialog.
          </p>
        </div>
        <template #footer>
          <UiButton variant="ghost" :disabled="persistentModal.loading" @click="persistentModal.open = false">Cancel</UiButton>
          <UiButton variant="primary" :loading="persistentModal.loading" :disabled="persistentModal.confirmText !== 'DEPLOY'" @click="simulateDeploy">
            Deploy Now
          </UiButton>
        </template>
      </UiModal>

      <!-- Unlimited Nested Stacks Modal -->
      <UiModal v-model:open="nestedStackModal.open" variant="right" title="Order #INV-2048"
        description="Root modal — open unlimited nested stack layers">
        <div class="space-y-4 text-sm text-slate-600 dark:text-slate-300">
          <p>Base layer content. Click below to push Level 1 on top.</p>
          <UiButton variant="primary" icon="layers-01" @click="nestedStackModal.level1 = true">
            Open Level 1 (Payment)
          </UiButton>
        </div>

        <!-- Level 1 -->
        <UiModal v-model:open="nestedStackModal.level1" stacked title="Level 1 · Payment Breakdown"
          description="Transaction #TRX-99412" :actions="stackModalActions">
          <div class="space-y-4 text-sm text-slate-600 dark:text-slate-300">
            <div class="flex justify-between py-2 border-b border-theme-border">
              <span class="text-slate-400">Subtotal</span>
              <span class="font-semibold text-slate-900 dark:text-white">Rp 1.250.000</span>
            </div>
            <UiButton variant="primary" icon="layers-01" @click="nestedStackModal.level2 = true">
              Open Level 2 (Receipt)
            </UiButton>
          </div>
          <template #footer="{ close }">
            <UiButton variant="ghost" @click="close">Back</UiButton>
          </template>

          <!-- Level 2 -->
          <UiModal v-model:open="nestedStackModal.level2" stacked title="Level 2 · Receipt #991"
            description="Verified Virtual Account payment">
            <div class="space-y-4 text-sm text-slate-600 dark:text-slate-300">
              <p>Each stacked level gets its own header, actions, body, and footer.</p>
              <UiButton variant="primary" icon="layers-01" @click="nestedStackModal.level3 = true">
                Open Level 3 (Audit Log)
              </UiButton>
            </div>
            <template #footer="{ close }">
              <UiButton variant="ghost" @click="close">Back</UiButton>
            </template>

            <!-- Level 3 -->
            <UiModal v-model:open="nestedStackModal.level3" stacked title="Level 3 · Audit Log"
              description="Press Esc or Back to unwind layer by layer">
              <div class="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <p>You can keep nesting &lt;UiModal stacked&gt; as deep as needed.</p>
              </div>
              <template #footer="{ close }">
                <UiButton variant="primary" @click="close">Done</UiButton>
              </template>
            </UiModal>
          </UiModal>
        </UiModal>
      </UiModal>
    </section>

    <!-- ─── 3. API Reference ────────────────────────────────────────────── -->
    <section class="space-y-4">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon name="code-circle" class="text-emerald-500" />
        <span>Props, Slots &amp; Events Reference</span>
      </h2>
      <div
        class="overflow-x-auto rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card">
        <table class="w-full text-left text-xs">
          <thead
            class="bg-slate-50 dark:bg-theme-app border-b border-slate-200 dark:border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3">Prop / Slot / Event</th>
              <th class="px-4 py-3">Type</th>
              <th class="px-4 py-3">Default</th>
              <th class="px-4 py-3">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr v-for="p in apiProps" :key="p.name">
              <td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ p.name }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ p.type }}</td>
              <td class="px-4 py-3 font-mono text-slate-500">{{ p.default }}</td>
              <td class="px-4 py-3">{{ p.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { toast } from 'vue-sonner'

definePageMeta({ title: 'UiModal Showcase' })

const sizeOptions = [
  { label: 'Small (sm)', value: 'sm' },
  { label: 'Medium (md)', value: 'md' },
  { label: 'Large (lg)', value: 'lg' },
  { label: 'Extra Large (xl)', value: 'xl' },
  { label: 'Full', value: 'full' }
]

const defaultPlayground = () => ({
  open: false,
  title: 'Edit Project Settings',
  description: 'Update your workspace configuration and save changes.',
  variant: 'center' as 'center' | 'right' | 'bottom',
  size: 'md' as 'sm' | 'md' | 'lg' | 'xl' | 'full',
  expandable: true,
  showCloseButton: true,
  closeOnBackdrop: true,
  closeOnEsc: true
})

const playground = reactive(defaultPlayground())
const resetPlayground = () => Object.assign(playground, defaultPlayground())
const demoForm = reactive({
  name: 'John Doe',
  email: 'john.doe@example.com',
  birthdate: '1995-06-15',
  gender: 'male',
  phone: '',
  role: 'frontend',
  password: '',
  agree: true
})

const tabsModal = reactive({ open: false, activeTab: 'overview' })
const stackModal = reactive({ open: false, showStack: false, blank: false })
const nestedStackModal = reactive({ open: false, level1: false, level2: false, level3: false })
const persistentModal = reactive({ open: false, loading: false, confirmText: '' })

const simulateDeploy = () => {
  persistentModal.loading = true
  setTimeout(() => {
    persistentModal.loading = false
    persistentModal.open = false
    persistentModal.confirmText = ''
    toast.success('Deployed to production!')
  }, 1800)
}

const stackModalActions = [
  { icon: 'printer', tooltip: 'Print Receipt', onClick: () => toast.info('Printing receipt...') },
  {
    icon: 'more-vertical',
    tooltip: 'More',
    children: [
      { label: 'Copy Transaction ID', icon: 'copy-01', onClick: () => toast.info('Copied #TRX-99412') },
      { label: 'Refund Payment', icon: 'rotate-left-01', variant: 'danger' as const, onClick: () => toast.error('Refund requested') }
    ]
  }
]

const generatedCode = computed(() => {
  const attrs = ['v-model:open="isOpen"']
  if (playground.title) attrs.push(`title="${playground.title}"`)
  if (playground.description) attrs.push(`description="${playground.description}"`)
  if (playground.variant !== 'center') attrs.push(`variant="${playground.variant}"`)
  if (playground.size !== 'md') attrs.push(`size="${playground.size}"`)
  if (playground.expandable) attrs.push('expandable')
  if (!playground.showCloseButton) attrs.push(':showCloseButton="false"')
  if (!playground.closeOnBackdrop) attrs.push(':closeOnBackdrop="false"')
  if (!playground.closeOnEsc) attrs.push(':closeOnEsc="false"')
  return `<UiModal\n  ${attrs.join('\n  ')}\n>\n  <p>Modal content here</p>\n  <template #footer>\n    <UiButton @click="isOpen = false">Done</UiButton>\n  </template>\n</UiModal>`
})

const exampleCodes = {
  tabs: `<UiModal\n  v-model:open="isOpen"\n  v-model:activeTab="activeTab"\n  title="Member Profile"\n  :tabs="[{ id: 'overview', label: 'Overview', icon: 'user' }, ...]"\n  :actions="[\n    { icon: 'pencil-edit-02', tooltip: 'Edit', onClick: handleEdit },\n    { icon: 'more-vertical', tooltip: 'More', options: [{ label: 'Export PDF', onClick: handleExport }] }\n  ]"\n>\n  ...\n</UiModal>`,
  stack: `<UiModal\n  v-model:open="isOpen"\n  variant="right"\n  title="Order #INV-2048"\n  stack-title="Payment Breakdown"\n  stack-description="Transaction #TRX-99412"\n  :stack-actions="[{ icon: 'printer', tooltip: 'Print', onClick: handlePrint }]"\n  :stack-blank="false"\n  @close-stack="showStack = false"\n>\n  <UiButton @click="showStack = true">Open Stack</UiButton>\n  <template v-if="showStack" #stack>\n    <!-- Focus purely on body content -->\n    <p>Subtotal: Rp 1.250.000</p>\n  </template>\n  <template v-if="showStack" #stack-footer="{ close }">\n    <UiButton @click="close">Back</UiButton>\n  </template>\n</UiModal>`,
  persistent: `<UiModal\n  v-model:open="isOpen"\n  title="Confirm Production Deploy"\n  :close-on-backdrop="false"\n  :close-on-esc="false"\n  :loading="isSaving"\n>\n  <FormInput v-model="confirmText" label="Type DEPLOY" />\n  <template #footer>\n    <UiButton variant="ghost" :disabled="isSaving" @click="isOpen = false">Cancel</UiButton>\n    <UiButton variant="primary" :loading="isSaving" @click="handleDeploy">Deploy Now</UiButton>\n  </template>\n</UiModal>`,
  nestedStack: `<UiModal v-model:open="isOpen" variant="right" title="Order #INV-2048">\n  <UiButton @click="level1 = true">Open Level 1</UiButton>\n\n  <UiModal v-model:open="level1" stacked title="Payment Breakdown">\n    <UiButton @click="level2 = true">Open Level 2</UiButton>\n\n    <UiModal v-model:open="level2" stacked title="Receipt #991">\n      <p>Unlimited nested levels...</p>\n    </UiModal>\n  </UiModal>\n</UiModal>`
}

const apiProps = [
  { name: 'v-model:open', type: 'boolean', default: 'false', description: 'Controls modal visibility.' },
  { name: 'v-model:activeTab', type: 'string', default: "''", description: 'Active tab ID when tabs prop is provided.' },
  { name: 'variant', type: "'center' | 'right' | 'bottom'", default: "'center'", description: 'Centered dialog, right-side slide-over drawer, or bottom sheet.' },
  { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl' | 'full'", default: "'md'", description: 'Maximum width of the modal panel.' },
  { name: 'tabs / actions', type: 'ModalTab[] / ModalAction[]', default: '[]', description: 'Header tab bar items and header action buttons (supports dropdown via children/options).' },
  { name: 'expandable / fullscreenOnMobile / expandFooterMobile', type: 'boolean', default: 'false / true / true', description: 'Enables header expand toggle, automatic mobile fullscreen, and full-width mobile footer buttons.' },
  { name: 'closeOnBackdrop / closeOnEsc', type: 'boolean', default: 'true', description: 'Allow dismissing via backdrop click or Escape key (triggers subtle shake when disabled).' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Locks closing (backdrop, Esc, and X button) while async work is in progress.' },
  { name: 'stackTitle / stackDescription', type: 'string', default: "''", description: 'Built-in header title and description for the #stack slide-in sheet.' },
  { name: 'stackActions / stackShowCloseButton', type: 'ModalAction[] / boolean', default: '[] / true', description: 'Header action buttons (including dropdowns) and X close button for #stack.' },
  { name: 'stackBlank', type: 'boolean', default: 'false', description: 'Renders #stack as a raw blank container without built-in header, body padding, or footer.' },
  { name: 'stacked', type: 'boolean', default: 'false', description: 'Renders this UiModal as an unlimited inner Cupertino slide-in stack layer inside an ancestor UiModal.' },
  { name: '#footer / #stack / #stack-footer', type: 'slots', default: '-', description: 'Sticky modal footer, Cupertino slide-in stacked sheet, and optional stack footer.' }
]
</script>
