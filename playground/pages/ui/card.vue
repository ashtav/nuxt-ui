<template>
  <div class="space-y-12 pb-20">
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">UiCard</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">&lt;UiCard /&gt;</span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-3xl">
        Structured container card following global theme tokens (<code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">bg-theme-card</code>, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">border-theme-border</code>, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">rounded-theme-card</code>), with <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">UiModal</code>-style icon actions, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">#footer</code>, <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">stacked</code> &amp; <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">ribbon</code> variants, and bottom <code class="text-xs bg-slate-100 dark:bg-theme-card px-1.5 py-0.5 rounded">progress</code> bar.
      </p>
    </div>

    <!-- Ribbons & Progress (Tabler-style 3-column showcase) -->
    <DocExampleCard
      title="1. Ribbons & Progress"
      description="Flag content with a top bookmark ribbon (icon), a side text ribbon, or track progress right at the bottom edge of the card."
      :code="codes.ribbonsAndProgress"
    >
      <div class="w-full grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
        <UiCard
          variant="ribbon"
          ribbon-variant="top"
          ribbon-icon="star"
          ribbon-color="amber"
          title="Card with top ribbon"
          hoverable
        >
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Highlight featured or bookmarked content with a 3D folded top ribbon that supports any Hugeicons icon.
          </p>
        </UiCard>

        <UiCard
          variant="ribbon"
          ribbon-variant="end"
          ribbon-text="NEW"
          ribbon-color="rose"
          title="Card with text ribbon"
          hoverable
        >
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Display short status labels like NEW, BETA, or PROMO with an edge-anchored folded text ribbon.
          </p>
        </UiCard>

        <UiCard
          title="Card with progress bar"
          :progress="38"
          progress-color="blue"
          hoverable
        >
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Attach a sleek bottom progress bar flush inside the card edge that adapts to the global border radius.
          </p>
        </UiCard>
      </div>
    </DocExampleCard>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <DocExampleCard
        title="2. Header Icon Actions & Footer"
        description="Pass an actions array just like UiModal (supports icon buttons, tooltips, danger states, and dropdown menus) alongside #footer."
        :code="codes.actions"
      >
        <div class="w-full">
          <UiCard
            title="Workspace Billing"
            subtitle="Manage your subscription plan and invoices."
            :actions="billingActions"
            hoverable
          >
            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Your next billing cycle renews automatically on <strong>May 1, 2026</strong> for <strong>Rp 499.000/mo</strong>.
            </p>
            <template #footer>
              <UiButton size="xs" variant="ghost">Download Invoices</UiButton>
              <UiButton size="xs" variant="primary">Manage Plan</UiButton>
            </template>
          </UiCard>
        </div>
      </DocExampleCard>

      <DocExampleCard
        title="3. Stacked Variant"
        description="Set variant=&quot;stacked&quot; to render layered deck-style cards underneath the main surface."
        :code="codes.stacked"
      >
        <div class="w-full">
          <UiCard
            variant="stacked"
            title="Q4 Product Roadmap"
            subtitle="14 tasks queued in this sprint"
            :actions="stackedActions"
            hoverable
          >
            <div class="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
              <span>Completion Progress</span>
              <span class="font-bold text-emerald-600 dark:text-emerald-400">68%</span>
            </div>
            <UiProgress :value="68" class="mt-2" />
            <template #footer>
              <UiButton size="xs" variant="outline">View Backlog</UiButton>
              <UiButton size="xs" variant="primary">Open Sprint</UiButton>
            </template>
          </UiCard>
        </div>
      </DocExampleCard>

      <DocExampleCard
        title="4. Corner Ribbon Variant"
        description="Use ribbon-variant=&quot;corner&quot; for a diagonal corner banner on pricing or promo cards."
        :code="codes.cornerRibbon"
      >
        <div class="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
          <UiCard
            variant="ribbon"
            ribbon-variant="corner"
            ribbon-text="Popular"
            ribbon-color="primary"
            title="Pro Workspace"
            subtitle="Up to 25 team members"
            hoverable
          >
            <p class="text-2xl font-black text-slate-900 dark:text-white">
              Rp 499k <span class="text-xs font-medium text-slate-400">/mo</span>
            </p>
            <template #footer>
              <UiButton size="xs" variant="primary" block>Upgrade</UiButton>
            </template>
          </UiCard>

          <UiCard
            variant="ribbon"
            ribbon-variant="corner"
            ribbon-text="Sale"
            ribbon-color="amber"
            ribbon-position="top-left"
            title="Enterprise"
            subtitle="Custom SLA & SSO"
            :actions="[{ icon: 'settings-02', tooltip: 'Configure', onClick: () => toast.info('Configure Enterprise') }]"
            hoverable
          >
            <p class="text-2xl font-black text-slate-900 dark:text-white">
              Custom <span class="text-xs font-medium text-slate-400">pricing</span>
            </p>
            <template #footer>
              <UiButton size="xs" variant="outline" block>Contact Sales</UiButton>
            </template>
          </UiCard>
        </div>
      </DocExampleCard>

      <DocExampleCard
        title="5. Full-Bleed Image Card (no-padding)"
        description="Pass no-padding to let cover images or media stretch edge-to-edge."
        :code="codes.media"
      >
        <div class="w-full">
          <UiCard no-padding hoverable>
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80"
              alt="Course cover"
              class="w-full h-40 object-cover"
            />
            <div class="p-4 space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-bold text-slate-900 dark:text-white">IELTS Intensive Bootcamp</span>
                <UiBadge color="emerald" size="xs">Live</UiBadge>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                12 weeks interactive speaking, writing, and mock test preparation.
              </p>
            </div>
          </UiCard>
        </div>
      </DocExampleCard>
    </div>

    <!-- Split Footer Actions Showcase -->
    <DocExampleCard
      title="6. Split Footer Actions (footerActions &amp; footerVariant=&quot;split&quot;)"
      description="Render full-width divided footer buttons or links via the footer-actions prop (auto-renders <a>, <NuxtLink>, or <button>) or with #footer + footer-variant=&quot;split&quot;."
      :code="codes.splitFooter"
    >
      <div class="w-full grid grid-cols-1 md:grid-cols-3 gap-5">
        <!-- Data-driven with <a> links -->
        <UiCard
          hoverable
          :footer-actions="[
            { label: 'Email', icon: 'mail-01', href: 'mailto:dunn@example.com' },
            { label: 'Call', icon: 'call', href: 'tel:+6281234567890' }
          ]"
        >
          <div class="flex flex-col items-center text-center py-3">
            <UiAvatar
              name="Dunn Slane"
              src="https://i.pravatar.cc/160?img=12"
              size="xl"
              class="mb-3"
            />
            <h4 class="text-base font-bold text-slate-900 dark:text-white">Dunn Slane</h4>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Research Nurse</p>
            <UiBadge color="emerald" size="xs" class="mt-3">Admin</UiBadge>
          </div>
        </UiCard>

        <!-- Data-driven with <button> onClick & variants -->
        <UiCard
          hoverable
          :footer-actions="memberButtonActions"
        >
          <div class="flex flex-col items-center text-center py-3">
            <UiAvatar
              name="John Doe"
              src="https://i.pravatar.cc/160?img=32"
              size="xl"
              class="mb-3"
            />
            <h4 class="text-base font-bold text-slate-900 dark:text-white">John Doe</h4>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Product Designer</p>
            <UiBadge color="blue" size="xs" class="mt-3">Editor</UiBadge>
          </div>
        </UiCard>

        <!-- Slot-based with footer-variant="split" (3 actions example) -->
        <UiCard hoverable footer-variant="split">
          <div class="flex flex-col items-center text-center py-3">
            <UiAvatar
              name="Raka Wijaya"
              src="https://i.pravatar.cc/160?img=53"
              size="xl"
              class="mb-3"
            />
            <h4 class="text-base font-bold text-slate-900 dark:text-white">Raka Wijaya</h4>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Operations Lead</p>
            <UiBadge color="purple" size="xs" class="mt-3">Manager</UiBadge>
          </div>
          <template #footer>
            <a href="mailto:raka@example.com" class="text-slate-700 dark:text-slate-200">
              <Icon name="mail-01" class="text-[16px] text-slate-400" />
              <span>Email</span>
            </a>
            <a href="tel:+6281234567890" class="text-slate-700 dark:text-slate-200">
              <Icon name="call" class="text-[16px] text-slate-400" />
              <span>Call</span>
            </a>
            <button type="button" class="text-slate-700 dark:text-slate-200" @click="toast.info('Opening profile...')">
              <Icon name="user" class="text-[16px] text-slate-400" />
              <span>Profile</span>
            </button>
          </template>
        </UiCard>
      </div>
    </DocExampleCard>

    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">API Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Prop / Slot</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">title / subtitle</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Optional card header heading and subtitle.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">variant</td><td class="px-4 py-3 font-mono text-slate-500">'default' | 'stacked' | 'ribbon'</td><td class="px-4 py-3 font-mono text-slate-500">'default'</td><td class="px-4 py-3">Card visual style: standard, layered card stack, or ribbon.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">actions</td><td class="px-4 py-3 font-mono text-slate-500">CardAction[]</td><td class="px-4 py-3 font-mono text-slate-500">[]</td><td class="px-4 py-3">Header action buttons (supports icons, tooltips, labels, variants, and dropdown children/options).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">footerActions</td><td class="px-4 py-3 font-mono text-slate-500">CardFooterAction[]</td><td class="px-4 py-3 font-mono text-slate-500">[]</td><td class="px-4 py-3">Full-width split footer actions separated by vertical dividers. Automatically renders &lt;a&gt; (href), &lt;NuxtLink&gt; (to), or &lt;button&gt; (onClick).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">footerVariant</td><td class="px-4 py-3 font-mono text-slate-500">'default' | 'split'</td><td class="px-4 py-3 font-mono text-slate-500">'default'</td><td class="px-4 py-3">Set to 'split' to style custom &lt;a&gt; and &lt;button&gt; elements inside the #footer slot as equal-width divided footer buttons.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">ribbonVariant</td><td class="px-4 py-3 font-mono text-slate-500">'top' | 'end' | 'corner'</td><td class="px-4 py-3 font-mono text-slate-500">'end' / 'top'</td><td class="px-4 py-3">Top folded bookmark, right/left edge tag, or diagonal corner ribbon.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">ribbonText</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Text label displayed inside the ribbon (defaults to 'Featured' if no icon is set).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">ribbonIcon</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Hugeicons icon name string rendered via &lt;Icon /&gt; (e.g. 'star', 'sparkles', or 'hgi-star').</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">ribbonColor / ribbonPosition</td><td class="px-4 py-3 font-mono text-slate-500">CardAccentColor / 'top-right' | 'top-left'</td><td class="px-4 py-3 font-mono text-slate-500">'primary' / 'top-right'</td><td class="px-4 py-3">Ribbon color preset and side placement.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">progress / progressColor</td><td class="px-4 py-3 font-mono text-slate-500">number | null / CardAccentColor</td><td class="px-4 py-3 font-mono text-slate-500">null / 'primary'</td><td class="px-4 py-3">Renders a bottom edge progress bar (0–100) inside the card.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">hoverable / noPadding</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3 font-mono text-slate-500">false</td><td class="px-4 py-3">Adds subtle primary border highlight on hover or removes default body padding.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">bodyClass / footerClass</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Custom classes for body and footer containers.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">#header / #actions / #ribbon / #footer</td><td class="px-4 py-3 font-mono text-slate-500">slots</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Custom header, extra top-right actions, custom ribbon content, and bottom footer bar.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { CardAction, CardFooterAction } from '../../../components/ui/Card.vue'

definePageMeta({ title: 'UiCard Showcase' })

const billingActions: CardAction[] = [
  { icon: 'pencil-edit-02', tooltip: 'Edit Billing', onClick: () => toast.info('Edit Billing clicked') },
  {
    icon: 'more-vertical',
    tooltip: 'More Options',
    children: [
      { label: 'Export PDF', icon: 'file-02', onClick: () => toast.success('Exporting PDF...') },
      { label: 'Cancel Plan', icon: 'delete-02', danger: true, onClick: () => toast.error('Cancel Plan clicked') }
    ]
  }
]

const stackedActions: CardAction[] = [
  { icon: 'share-01', tooltip: 'Share Roadmap', onClick: () => toast.info('Link copied') },
  { icon: 'delete-02', tooltip: 'Archive', variant: 'danger', onClick: () => toast.warning('Archived sprint') }
]

const memberButtonActions: CardFooterAction[] = [
  { label: 'Message', icon: 'message-01', variant: 'primary', onClick: () => toast.info('Messaging John Doe...') },
  { label: 'Remove', icon: 'delete-02', variant: 'danger', onClick: () => toast.error('Remove member clicked') }
]

const codes = {
  ribbonsAndProgress: `<!-- Top Bookmark Ribbon -->
<UiCard variant="ribbon" ribbon-variant="top" ribbon-icon="star" ribbon-color="amber" title="Card with top ribbon">
  <p>...</p>
</UiCard>

<!-- Edge Text Ribbon -->
<UiCard variant="ribbon" ribbon-variant="end" ribbon-text="NEW" ribbon-color="rose" title="Card with text ribbon">
  <p>...</p>
</UiCard>

<!-- Bottom Progress Bar -->
<UiCard title="Card with progress bar" :progress="38" progress-color="blue">
  <p>...</p>
</UiCard>`,
  actions: `<UiCard
  title="Workspace Billing"
  subtitle="Manage your subscription plan and invoices."
  :actions="[
    { icon: 'pencil-edit-02', tooltip: 'Edit', onClick: handleEdit },
    { icon: 'more-vertical', tooltip: 'More', children: [{ label: 'Export PDF', onClick: handleExport }] }
  ]"
  hoverable
>
  <p>Card body content...</p>
  <template #footer>
    <UiButton size="xs" variant="ghost">Download Invoices</UiButton>
    <UiButton size="xs" variant="primary">Manage Plan</UiButton>
  </template>
</UiCard>`,
  stacked: `<UiCard
  variant="stacked"
  title="Q4 Product Roadmap"
  subtitle="14 tasks queued in this sprint"
  :actions="[{ icon: 'share-01', tooltip: 'Share', onClick: handleShare }]"
  hoverable
>
  <UiProgress :value="68" />
  <template #footer>
    <UiButton size="xs" variant="primary">Open Sprint</UiButton>
  </template>
</UiCard>`,
  cornerRibbon: `<UiCard
  variant="ribbon"
  ribbon-variant="corner"
  ribbon-text="Popular"
  ribbon-color="primary"
  title="Pro Workspace"
  hoverable
>
  <p>Rp 499k /mo</p>
  <template #footer>
    <UiButton size="xs" variant="primary" block>Upgrade</UiButton>
  </template>
</UiCard>`,
  media: `<UiCard no-padding hoverable>
  <img src="/cover.jpg" class="w-full h-40 object-cover" />
  <div class="p-4">
    <h3 class="font-bold">IELTS Intensive Bootcamp</h3>
  </div>
</UiCard>`,
  splitFooter: `<!-- 1. Data-driven footerActions (auto renders <a>, <NuxtLink>, or <button>) -->
<UiCard
  hoverable
  :footer-actions="[
    { label: 'Email', icon: 'mail-01', href: 'mailto:dunn@example.com' },
    { label: 'Call', icon: 'call', href: 'tel:+6281234567890' }
  ]"
>
  <div class="flex flex-col items-center text-center py-3">
    <UiAvatar name="Dunn Slane" size="xl" class="mb-3" />
    <h4 class="text-base font-bold">Dunn Slane</h4>
    <p class="text-xs text-slate-500">Research Nurse</p>
    <UiBadge color="emerald" size="xs" class="mt-3">Admin</UiBadge>
  </div>
</UiCard>

<!-- 2. Slot-based 3-action footer with footer-variant="split" -->
<UiCard hoverable footer-variant="split">
  <div class="flex flex-col items-center text-center py-3">...</div>
  <template #footer>
    <a href="mailto:raka@example.com">
      <Icon name="mail-01" />
      <span>Email</span>
    </a>
    <a href="tel:+6281234567890">
      <Icon name="call" />
      <span>Call</span>
    </a>
    <button type="button" @click="openProfile">
      <Icon name="user" />
      <span>Profile</span>
    </button>
  </template>
</UiCard>`
}
</script>
