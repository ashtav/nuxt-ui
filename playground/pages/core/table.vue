<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Table</h1>
        <span class="hidden sm:inline-block px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
          &lt;Table /&gt;
        </span>
      </div>
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl">
        Enterprise data table with CSS Grid column tracks (<code class="text-xs font-mono">minmax(0, Xfr)</code> &amp; fixed <code class="text-xs font-mono">px</code>),
        right-click row context menus, frozen/sticky columns, hold right-click drag-to-scroll, sticky headers, skeleton loading, and mobile card reflow.
      </p>
    </div>

    <!-- Demo 1: Proportional Fixed-Layout Product Table + Right-Click Context Menu -->
    <section class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <Icon name="grid-view" class="text-emerald-500 text-lg" />
            <h2 class="text-lg font-bold text-slate-900 dark:text-white">1. Fixed Proportional Columns &amp; Right-Click Menu</h2>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Uses <code class="font-mono">fixed</code> with <code class="font-mono">minmax(0, Xfr)</code> tracks and <code class="font-mono">:row-actions</code>. Try <strong>right-clicking any row</strong> or clicking the action menu.
          </p>
        </div>
        <div class="flex items-center gap-4">
          <FormSwitch v-model="loading" label="Loading Skeleton" size="sm" />
          <FormSwitch v-model="emptyMode" label="Empty State" size="sm" />
        </div>
      </div>

      <Table
        fixed
        responsive
        :columns="productColumns"
        :data="emptyMode ? [] : sortedProducts"
        row-key="id"
        :loading="loading"
        :skeleton-rows="4"
        :sort-by="sortBy"
        :sort-direction="sortDirection"
        :current-page="page"
        :total-pages="3"
        :hide-on-mobile="['index']"
        :row-actions="getProductActions"
        empty-title="No products found"
        empty-subtitle="We couldn't find any products matching your query."
        @sort="toggleSort"
        @paginate="page = $event"
        @row-click="handleProductRowClick"
      >
        <!-- Mobile Responsive Card -->
        <template #responsive="{ item, index }">
          <div class="space-y-2.5 cursor-pointer select-none" @click="handleProductRowClick(item)">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs text-slate-400 font-medium">#{{ index + 1 }} • {{ item.sku }}</span>
              <UiBadge :color="item.status === 'In Stock' ? 'emerald' : item.status === 'Low Stock' ? 'amber' : 'blue'" size="xs">
                {{ item.status }}
              </UiBadge>
            </div>
            <div>
              <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ item.name }}</p>
              <p class="text-xs text-slate-500 dark:text-slate-400">{{ item.brand }} • {{ item.category }}</p>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-theme-border text-xs text-slate-500">
              <span class="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ formatIDR(item.price) }}</span>
              <span>Stock: {{ item.stock }} / {{ item.max_stock }}</span>
            </div>
          </div>
        </template>

        <template #cell-index="{ index }">
          <span class="text-xs text-slate-400 dark:text-slate-500 font-medium">
            {{ (page - 1) * 10 + index + 1 }}
          </span>
        </template>

        <template #cell-name="{ item }">
          <div class="flex flex-col gap-1 min-w-0 w-full overflow-hidden">
            <span class="text-sm font-semibold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors truncate">
              {{ item.name }}
            </span>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span
                class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium border shrink-0"
                :class="item.status === 'In Stock'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70'
                  : item.status === 'Low Stock'
                    ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70'"
              >
                {{ item.status }}
              </span>
              <span class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-mono font-medium bg-slate-100 text-slate-700 border border-slate-200 dark:bg-theme-app dark:text-slate-300 dark:border-theme-border shrink-0">
                {{ item.sku }}
              </span>
              <button
                v-if="item.has_note"
                data-no-row-click
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70 hover:bg-amber-100 transition-colors cursor-pointer shrink-0"
                @click.stop="toast.info(`Note for ${item.name}: Restock batch arriving next Monday.`)"
              >
                <Icon name="note-01" class="w-3 h-3 shrink-0" />
                <span>Note</span>
              </button>
            </div>
            <span class="text-xs text-slate-500 dark:text-slate-400 truncate">{{ item.variant }}</span>
          </div>
        </template>

        <template #cell-category="{ item }">
          <div class="flex flex-col gap-0.5 min-w-0">
            <span class="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">{{ item.category }}</span>
            <span class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ item.brand }}</span>
          </div>
        </template>

        <template #cell-price="{ item }">
          <div class="flex flex-col gap-0.5 text-xs min-w-0">
            <span class="font-mono font-semibold text-slate-900 dark:text-white truncate">{{ formatIDR(item.price) }}</span>
            <span class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ item.warehouse }}</span>
          </div>
        </template>

        <template #cell-stock="{ item }">
          <div class="flex flex-col items-center gap-1 w-full">
            <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {{ item.stock }} / {{ item.max_stock }} pcs
            </span>
            <div class="w-20 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                class="h-full rounded-full"
                :class="item.stock / item.max_stock < 0.25 ? 'bg-amber-500' : 'bg-emerald-500'"
                :style="{ width: `${Math.round((item.stock / item.max_stock) * 100)}%` }"
              />
            </div>
          </div>
        </template>

        <template #cell-actions="{ item }">
          <div class="flex items-center justify-center" data-no-row-click @click.stop>
            <UiDropdownMenu :options="getProductActions(item)" align="right" teleport>
              <button
                type="button"
                class="p-1.5 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-theme-border hover:bg-slate-50 dark:hover:bg-theme-hover text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                title="Options"
              >
                <Icon name="menu-02" class="text-sm" />
              </button>
            </UiDropdownMenu>
          </div>
        </template>
      </Table>

      <DocCodeBlock :code="fixedExampleCode" title="Proportional Grid + Right-Click Context Menu" />
    </section>

    <!-- Demo 2: Frozen Columns + Sticky Header + Hold Right-Click Drag-Scroll -->
    <section class="space-y-4">
      <div>
        <div class="flex items-center gap-2">
          <Icon name="table-01" class="text-emerald-500 text-lg" />
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">2. Frozen Columns, Sticky Header &amp; Hold Right-Click Drag-Scroll</h2>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Spreadsheet-style payroll matrix using <code class="font-mono">:fixed="false"</code>, <code class="font-mono">drag-scroll</code>, <code class="font-mono">sticky-header</code>, <code class="font-mono">max-height="360px"</code>, and <code class="font-mono">frozen: 'left' | 'right'</code>.
        </p>
      </div>

      <UiAlert variant="info" title="Navigation Tips">
        <strong>Hold right-click &amp; drag</strong> anywhere inside the table to pan horizontally/vertically. A <strong>quick right-click</strong> on any row opens its context menu. You can also use <kbd class="px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-900/60 font-mono text-[11px]">Shift + Scroll</kbd>.
      </UiAlert>

      <Table
        :fixed="false"
        drag-scroll
        sticky-header
        responsive
        max-height="360px"
        :columns="payrollColumns"
        :data="payrollRows"
        row-key="id"
        :row-actions="getPayrollActions"
        @row-click="handlePayrollRowClick"
      >
        <template #responsive="{ item, index }">
          <div class="space-y-2 cursor-pointer select-none" @click="handlePayrollRowClick(item)">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-semibold text-slate-900 dark:text-white">#{{ index + 1 }} {{ item.staff_name }}</span>
              <UiBadge :color="item.status === 'Full Time' ? 'emerald' : 'slate'" size="xs">{{ item.status }}</UiBadge>
            </div>
            <div class="flex items-center justify-between text-xs text-slate-500">
              <span>{{ item.hours }} hrs • Gross {{ formatIDR(item.gross) }}</span>
              <span class="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ formatIDR(item.take_home) }}</span>
            </div>
          </div>
        </template>

        <template #cell-index="{ index }">
          <span class="text-xs text-slate-400 select-none">{{ index + 1 }}</span>
        </template>

        <template #cell-staff_name="{ item }">
          <div class="w-full flex flex-col min-w-0 select-none">
            <div class="flex items-center justify-between gap-2 min-w-0">
              <span class="text-xs font-semibold text-slate-900 dark:text-white truncate">{{ item.staff_name }}</span>
              <span
                class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border shrink-0"
                :class="item.status === 'Full Time'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-theme-app dark:text-slate-300 dark:border-theme-border'"
              >
                {{ item.status }}
              </span>
            </div>
            <span class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Total: {{ item.hours }} hrs</span>
          </div>
        </template>

        <template #cell-teaching_fee="{ item }">
          <span class="text-xs font-mono text-slate-700 dark:text-slate-300">{{ formatIDR(item.teaching_fee) }}</span>
        </template>
        <template #cell-overtime_fee="{ item }">
          <span class="text-xs font-mono text-slate-700 dark:text-slate-300">{{ formatIDR(item.overtime_fee) }}</span>
        </template>
        <template #cell-transport_fee="{ item }">
          <span class="text-xs font-mono text-slate-700 dark:text-slate-300">{{ formatIDR(item.transport_fee) }}</span>
        </template>
        <template #cell-daily_transport="{ item }">
          <span class="text-xs font-mono text-slate-700 dark:text-slate-300">{{ formatIDR(item.daily_transport) }}</span>
        </template>
        <template #cell-bonus="{ item }">
          <span class="text-xs font-mono text-slate-700 dark:text-slate-300">{{ formatIDR(item.bonus) }}</span>
        </template>
        <template #cell-additional_fees="{ item }">
          <span class="text-xs font-mono text-slate-700 dark:text-slate-300">{{ formatIDR(item.additional_fees) }}</span>
        </template>
        <template #cell-advance="{ item }">
          <span class="text-xs font-mono" :class="item.advance > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'">
            {{ item.advance > 0 ? `-${formatIDR(item.advance)}` : 'Rp 0' }}
          </span>
        </template>
        <template #cell-basic_salary="{ item }">
          <span class="text-xs font-mono text-slate-700 dark:text-slate-300">{{ formatIDR(item.basic_salary) }}</span>
        </template>
        <template #cell-gross="{ item }">
          <span class="text-xs font-mono font-semibold text-slate-900 dark:text-white">{{ formatIDR(item.gross) }}</span>
        </template>
        <template #cell-tax="{ item }">
          <span class="text-xs font-mono text-amber-600 dark:text-amber-400">{{ formatIDR(item.tax) }}</span>
        </template>
        <template #cell-take_home="{ item }">
          <span class="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ formatIDR(item.take_home) }}</span>
        </template>
      </Table>

      <DocCodeBlock :code="frozenExampleCode" title="Frozen Columns + Drag-Scroll + Sticky Header" />
    </section>

    <!-- Demo 3: Responsive Breakpoint Columns (hideOn) -->
    <section class="space-y-4">
      <div>
        <div class="flex items-center gap-2">
          <Icon name="responsive-design-01" class="text-emerald-500 text-lg" />
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">3. Responsive Breakpoint Columns (<code class="text-base font-mono">hideOn</code>)</h2>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Automatically hide or show columns based on viewport width using <code class="font-mono">hideOn: 'sm' | 'md' | 'lg' | 'xl' | '2xl'</code>. Resize your browser window to see columns dynamically adjust and refill the grid.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2 text-[11px]">
        <UiBadge color="slate">Always Visible: Product, Price</UiBadge>
        <UiBadge color="blue">hideOn: 'md' → SKU</UiBadge>
        <UiBadge color="amber">hideOn: 'lg' → Category</UiBadge>
        <UiBadge color="purple">hideOn: 'xl' → Warehouse</UiBadge>
        <UiBadge color="rose">hideOn: '2xl' → Updated At</UiBadge>
      </div>

      <Table
        fixed
        :columns="responsiveColumns"
        :data="productRows"
        row-key="id"
      >
        <template #cell-name="{ item }">
          <span class="text-xs font-semibold text-slate-900 dark:text-white truncate">{{ item.name }}</span>
        </template>
        <template #cell-sku="{ item }">
          <span class="text-xs font-mono text-slate-500 dark:text-slate-400">{{ item.sku }}</span>
        </template>
        <template #cell-price="{ item }">
          <span class="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ formatIDR(item.price) }}</span>
        </template>
        <template #cell-updated_at>
          <span class="text-xs text-slate-500 dark:text-slate-400">2026-12-05</span>
        </template>
      </Table>

      <DocCodeBlock :code="responsiveExampleCode" title="Responsive Breakpoint Columns (hideOn)" />
    </section>

    <!-- Demo 4: Mobile Card Reflow (responsive + #responsive) -->
    <section class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <Icon name="smart-phone-01" class="text-emerald-500 text-lg" />
            <h2 class="text-lg font-bold text-slate-900 dark:text-white">4. Mobile Card View (<code class="text-base font-mono">responsive</code> &amp; <code class="text-base font-mono">#responsive</code>)</h2>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            On viewports <code class="font-mono">&lt; 768px</code>, <code class="font-mono">responsive</code> automatically transforms rows into stacked cards using the <code class="font-mono">#responsive</code> slot (or auto-stacked key-value cards if no slot is provided).
          </p>
        </div>
        <FormSwitch v-model="mobileCardLoading" label="Card Skeleton" size="sm" />
      </div>

      <!-- Simulated Mobile Viewport Preview (Visible on Desktop) -->
      <div class="rounded-xl border border-theme-border bg-slate-50/70 dark:bg-theme-app/60 p-4 sm:p-6 flex flex-col items-center gap-3">
        <div class="flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <Icon name="smart-phone-01" class="text-sm text-emerald-500" />
          <span>Mobile Card Preview (375px viewport • automatically active at <code class="font-mono">&lt; 768px</code>)</span>
        </div>

        <div class="w-full max-w-[375px] rounded-2xl border border-slate-200 dark:border-theme-border bg-white dark:bg-theme-card shadow-sm overflow-hidden divide-y divide-slate-100 dark:divide-theme-border">
          <!-- Skeleton Preview -->
          <template v-if="mobileCardLoading">
            <div v-for="n in 3" :key="n" class="p-3.5 space-y-3">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-start gap-3 min-w-0 flex-1">
                  <div class="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-700/70 animate-pulse shrink-0" />
                  <div class="space-y-1.5 flex-1">
                    <div class="h-4 rounded bg-slate-200 dark:bg-slate-700/70 animate-pulse" :style="{ width: n % 2 === 0 ? '65%' : '82%' }" />
                    <div class="h-3 rounded bg-slate-200/80 dark:bg-slate-700/50 animate-pulse w-1/2" />
                  </div>
                </div>
                <div class="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-700/70 animate-pulse shrink-0" />
              </div>
              <div class="flex items-center gap-1.5">
                <div class="h-5 w-16 rounded-md bg-slate-200 dark:bg-slate-700/60 animate-pulse" />
                <div class="h-5 w-20 rounded-md bg-slate-200 dark:bg-slate-700/60 animate-pulse" />
              </div>
              <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-theme-border">
                <div class="h-3 w-24 rounded bg-slate-200/90 dark:bg-slate-700/60 animate-pulse" />
                <div class="h-3 w-16 rounded bg-slate-200/90 dark:bg-slate-700/60 animate-pulse" />
              </div>
            </div>
          </template>

          <!-- Rendered Mobile Cards -->
          <template v-else>
            <div
              v-for="(item, index) in productRows"
              :key="item.id"
              class="p-3.5 space-y-2.5 hover:bg-slate-50/80 dark:hover:bg-theme-hover/50 transition-colors cursor-pointer select-none"
              @click="handleProductRowClick(item)"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] text-slate-400 font-mono">#{{ index + 1 }} • {{ item.sku }}</span>
                <UiBadge :color="item.status === 'In Stock' ? 'emerald' : item.status === 'Low Stock' ? 'amber' : 'blue'" size="xs">
                  {{ item.status }}
                </UiBadge>
              </div>

              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <p class="text-sm font-semibold text-slate-900 dark:text-white truncate">{{ item.name }}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400 truncate">{{ item.brand }} • {{ item.variant }}</p>
                </div>
                <div class="shrink-0" @click.stop>
                  <UiDropdownMenu :options="getProductActions(item)" align="right" teleport>
                    <button
                      type="button"
                      class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-theme-hover text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      <Icon name="menu-02" class="text-sm" />
                    </button>
                  </UiDropdownMenu>
                </div>
              </div>

              <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-theme-border text-xs">
                <span class="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ formatIDR(item.price) }}</span>
                <span class="text-slate-500 dark:text-slate-400">Stock: <strong class="text-slate-700 dark:text-slate-200">{{ item.stock }}</strong>/{{ item.max_stock }}</span>
              </div>
            </div>
          </template>
        </div>
      </div>

      <DocCodeBlock :code="mobileCardExampleCode" title="Mobile Card Reflow (#responsive slot)" />
    </section>

    <!-- Demo 5: Expandable Rows & Column Resize -->
    <section class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <Icon name="arrow-expand" class="text-emerald-500 text-lg" />
            <h2 class="text-lg font-bold text-slate-900 dark:text-white">5. Expandable Sub-Rows (<code class="text-base font-mono">#expand</code>) &amp; Resizable Columns (<code class="text-base font-mono">resizable</code>)</h2>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Provide a <code class="font-mono">#expand</code> slot to reveal nested details under any row. Add <code class="font-mono">resizable</code> to drag column header edges (double-click a handle to reset width).
          </p>
        </div>

        <FormSwitch
          v-model="expandAccordion"
          :label="`Accordion Mode: ${expandAccordion ? 'Yes' : 'No'}`"
          size="sm"
        />
      </div>

      <Table
        :fixed="false"
        resizable
        responsive
        :expand-accordion="expandAccordion"
        :columns="orderColumns"
        :data="orderRows"
        row-key="id"
      >
        <template #responsive="{ item, isExpanded, toggleExpand }">
          <div class="space-y-2 cursor-pointer select-none" @click="toggleExpand">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <Icon name="arrow-right-01" class="text-xs text-slate-400 transition-transform duration-200" :class="{ 'rotate-90 text-emerald-500': isExpanded }" />
                <span class="text-xs font-mono font-semibold text-slate-900 dark:text-white">{{ item.order_no }}</span>
              </div>
              <UiBadge :color="item.status === 'Paid' ? 'emerald' : item.status === 'Processing' ? 'blue' : 'amber'" size="xs">
                {{ item.status }}
              </UiBadge>
            </div>
            <div class="flex items-center justify-between text-xs text-slate-500">
              <span>{{ item.warehouse }} • {{ item.date }}</span>
              <span class="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ formatIDR(item.total) }}</span>
            </div>
          </div>
        </template>
        <template #cell-order_no="{ item }">
          <span class="text-xs font-mono font-semibold text-slate-900 dark:text-white">{{ item.order_no }}</span>
        </template>
        <template #cell-status="{ item }">
          <UiBadge :color="item.status === 'Paid' ? 'emerald' : item.status === 'Processing' ? 'blue' : 'amber'" size="xs">
            {{ item.status }}
          </UiBadge>
        </template>
        <template #cell-total="{ item }">
          <span class="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">{{ formatIDR(item.total) }}</span>
        </template>

        <template #expand="{ item }">
          <div class="space-y-2.5 pl-2">
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold text-slate-700 dark:text-slate-200">Order Items ({{ item.items.length }})</span>
              <span class="text-slate-400">Shipping: {{ item.courier }}</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div
                v-for="(line, idx) in item.items"
                :key="idx"
                class="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-white dark:bg-theme-card border border-slate-200/80 dark:border-theme-border text-xs"
              >
                <div class="min-w-0">
                  <p class="font-medium text-slate-800 dark:text-slate-200 truncate">{{ line.product }}</p>
                  <p class="text-[11px] text-slate-400">{{ line.qty }} × {{ formatIDR(line.price) }}</p>
                </div>
                <span class="font-mono font-semibold text-slate-900 dark:text-white shrink-0">
                  {{ formatIDR(line.qty * line.price) }}
                </span>
              </div>
            </div>
          </div>
        </template>
      </Table>

      <DocCodeBlock :code="expandResizeExampleCode" title="Expandable Rows + Resizable Columns" />
    </section>

    <!-- API Reference -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <Icon name="book-open-01" class="text-emerald-500 text-lg" />
        <h2 class="text-lg font-bold text-slate-900 dark:text-white">API Reference</h2>
      </div>
      <div class="rounded-xl border border-theme-border bg-white dark:bg-theme-card overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-theme-app border-b border-theme-border text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="px-4 py-3 font-bold">Prop / Event / Slot</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">columns / data</td><td class="px-4 py-3 font-mono text-slate-500">Column[] / T[]</td><td class="px-4 py-3">Column definitions (<code class="font-mono">key, label, width, align, sortable, frozen</code>) and row items.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">fixed</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3">When <code class="font-mono">true</code>, fits 100% container width using proportional <code class="font-mono">minmax(0, Xfr)</code> tracks. Set <code class="font-mono">false</code> for wide horizontal spreadsheets.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">dragScroll</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3">Enables hold right-click and drag to pan horizontally/vertically without blocking quick right-click context menus.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">stickyHeader / maxHeight</td><td class="px-4 py-3 font-mono text-slate-500">boolean / string</td><td class="px-4 py-3">Keeps table header pinned while scrolling inside a fixed height container (e.g. <code class="font-mono">'360px'</code>).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">rowActions</td><td class="px-4 py-3 font-mono text-slate-500">(item: T) =&gt; DropdownItem[]</td><td class="px-4 py-3">Renders a floating right-click context menu on any row.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">responsive / #responsive</td><td class="px-4 py-3 font-mono text-slate-500">boolean / slot ({ item, index })</td><td class="px-4 py-3">Switches to a custom mobile card layout on small viewports.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">column.hideOn</td><td class="px-4 py-3 font-mono text-slate-500">'sm' | 'md' | 'lg' | 'xl' | '2xl'</td><td class="px-4 py-3">Automatically hides the column on viewports at or below the specified breakpoint and redistributes remaining tracks.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">expandable / #expand</td><td class="px-4 py-3 font-mono text-slate-500">boolean / slot ({ item, index, collapse })</td><td class="px-4 py-3">Adds an expand chevron column to reveal nested sub-row details. Auto-enabled when <code class="font-mono">#expand</code> is used.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">expandAccordion</td><td class="px-4 py-3 font-mono text-slate-500">boolean (default: false)</td><td class="px-4 py-3">When <code class="font-mono">true</code>, expanding a row automatically collapses any other expanded row (accordion behavior).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">resizable</td><td class="px-4 py-3 font-mono text-slate-500">boolean</td><td class="px-4 py-3">Enables drag-to-resize handles on column headers (double-click handle to reset column width).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@sort / @paginate / @row-click</td><td class="px-4 py-3 font-mono text-slate-500">events</td><td class="px-4 py-3">Header sort (<code class="font-mono">Column</code>), pagination page number, and row click (<code class="font-mono">data-no-row-click</code> skips).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">#cell-[key]</td><td class="px-4 py-3 font-mono text-slate-500">slot ({ item, value, index })</td><td class="px-4 py-3">Custom cell renderer for any column key.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import type { Column } from '../../../components/Table.vue'
import type { DropdownItem } from '../../../components/ui/DropdownMenu.vue'

definePageMeta({ title: 'Table Showcase' })

// --- Demo 1: Proportional Fixed Columns (Products) + Right-Click Context Menu ---
const loading = ref(false)
const emptyMode = ref(false)
const mobileCardLoading = ref(false)
const page = ref(1)
const sortBy = ref('name')
const sortDirection = ref<'asc' | 'desc'>('asc')

const productColumns: Column<any>[] = [
  { key: 'index', label: '#', align: 'center', width: '45px' },
  { key: 'name', label: 'Product & SKU', sortable: true, width: 'minmax(0, 2.5fr)' },
  { key: 'category', label: 'Category & Brand', width: 'minmax(0, 1.3fr)' },
  { key: 'price', label: 'Price & Warehouse', width: 'minmax(0, 1.6fr)' },
  { key: 'stock', label: 'Stock Level', align: 'center', width: 'minmax(0, 1.1fr)' },
  { key: 'actions', label: 'Actions', align: 'center', width: '90px' }
]

const productRows = [
  { id: 1, name: 'Keychron Q1 Pro Mechanical Keyboard', sku: 'PRD-KB-001', status: 'In Stock', has_note: true, variant: 'Carbon Black • Banana Switch', category: 'Peripherals', brand: 'Keychron', price: 2899000, warehouse: 'Jakarta Pusat Hub', stock: 42, max_stock: 60 },
  { id: 2, name: 'Dell UltraSharp U2723QE 27" 4K', sku: 'PRD-MN-014', status: 'Low Stock', has_note: true, variant: 'IPS Black • USB-C 90W Hub', category: 'Monitors', brand: 'Dell', price: 9450000, warehouse: 'Surabaya Warehouse', stock: 6, max_stock: 30 },
  { id: 3, name: 'Logitech MX Master 3S Wireless', sku: 'PRD-MS-008', status: 'In Stock', has_note: false, variant: 'Graphite • Quiet Click', category: 'Peripherals', brand: 'Logitech', price: 1599000, warehouse: 'Jakarta Pusat Hub', stock: 85, max_stock: 100 },
  { id: 4, name: 'CalDigit TS4 Thunderbolt 4 Dock', sku: 'PRD-DK-022', status: 'Pre-Order', has_note: false, variant: '18 Ports • 98W Charging', category: 'Accessories', brand: 'CalDigit', price: 6250000, warehouse: 'Bandung Fulfillment', stock: 12, max_stock: 40 }
]

const sortedProducts = computed(() => {
  return [...productRows].sort((a: any, b: any) => {
    const cmp = String(a[sortBy.value] ?? '').localeCompare(String(b[sortBy.value] ?? ''))
    return sortDirection.value === 'asc' ? cmp : -cmp
  })
})

const toggleSort = (column: Column<any>) => {
  const key = String(column.key)
  if (sortBy.value === key) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = key
    sortDirection.value = 'asc'
  }
}

const handleProductRowClick = (item: any) => {
  toast.info(`Opened product details: ${item.name}`)
}

const getProductActions = (item: any): DropdownItem[] => [
  { icon: 'information-circle', label: 'Product Details', onClick: () => toast.info(`Details: ${item.name}`) },
  { icon: 'package', label: 'Adjust Stock', onClick: () => toast.info(`Adjust stock for ${item.sku}`) },
  { icon: 'copy-01', label: 'Copy SKU', onClick: () => toast.success(`Copied ${item.sku}`) },
  {},
  { icon: 'pencil', label: 'Edit Product', onClick: () => toast.success(`Editing ${item.name}`) },
  { icon: 'archive', label: 'Archive Product', danger: true, onClick: () => toast.error(`Archived ${item.name}`) }
]

// --- Demo 2: Frozen Columns + Drag-Scroll Payroll Sheet ---
const payrollColumns: Column<any>[] = [
  { key: 'index', label: '#', align: 'center', width: '56px' },
  { key: 'staff_name', label: 'Staff Name', width: '260px', frozen: 'left' },
  { key: 'teaching_fee', label: 'Session Fee', align: 'right', width: '150px' },
  { key: 'overtime_fee', label: 'Overtime Fee', align: 'right', width: '140px' },
  { key: 'transport_fee', label: 'Transport Fee', align: 'right', width: '150px' },
  { key: 'daily_transport', label: 'Daily Transport', align: 'right', width: '150px' },
  { key: 'bonus', label: 'Total Bonus', align: 'right', width: '140px' },
  { key: 'additional_fees', label: 'Additional Fee', align: 'right', width: '140px' },
  { key: 'advance', label: 'Advance', align: 'right', width: '130px' },
  { key: 'basic_salary', label: 'Basic Salary', align: 'right', width: '150px' },
  { key: 'gross', label: 'Total Salary', align: 'right', width: '155px' },
  { key: 'tax', label: 'PPh 21 Tax', align: 'right', width: '135px' },
  { key: 'take_home', label: 'Take Home Pay', align: 'right', width: '165px', frozen: 'right' }
]

const payrollRows = [
  { id: 1, staff_name: 'Budi Santoso', status: 'Full Time', hours: 84, teaching_fee: 4200000, overtime_fee: 450000, transport_fee: 350000, daily_transport: 440000, bonus: 750000, additional_fees: 200000, advance: 0, basic_salary: 3500000, gross: 9890000, tax: 197800, take_home: 9692200 },
  { id: 2, staff_name: 'Siti Rahmawati', status: 'Full Time', hours: 76, teaching_fee: 3800000, overtime_fee: 300000, transport_fee: 250000, daily_transport: 440000, bonus: 500000, additional_fees: 0, advance: 500000, basic_salary: 3500000, gross: 8790000, tax: 175800, take_home: 8114200 },
  { id: 3, staff_name: 'Agus Pratama', status: 'Freelance', hours: 48, teaching_fee: 6400000, overtime_fee: 600000, transport_fee: 400000, daily_transport: 0, bonus: 300000, additional_fees: 150000, advance: 0, basic_salary: 0, gross: 7850000, tax: 196250, take_home: 7653750 },
  { id: 4, staff_name: 'Dewi Lestari', status: 'Full Time', hours: 92, teaching_fee: 4600000, overtime_fee: 750000, transport_fee: 300000, daily_transport: 440000, bonus: 1000000, additional_fees: 250000, advance: 0, basic_salary: 3500000, gross: 10840000, tax: 271000, take_home: 10569000 },
  { id: 5, staff_name: 'Rizky Ramadhan', status: 'Freelance', hours: 36, teaching_fee: 3240000, overtime_fee: 0, transport_fee: 180000, daily_transport: 0, bonus: 0, additional_fees: 100000, advance: 0, basic_salary: 0, gross: 3520000, tax: 0, take_home: 3520000 },
  { id: 6, staff_name: 'Putri Maharani', status: 'Full Time', hours: 68, teaching_fee: 3400000, overtime_fee: 200000, transport_fee: 200000, daily_transport: 440000, bonus: 400000, additional_fees: 0, advance: 300000, basic_salary: 3200000, gross: 7840000, tax: 117600, take_home: 7422400 },
  { id: 7, staff_name: 'Hendra Wijaya', status: 'Freelance', hours: 54, teaching_fee: 4860000, overtime_fee: 350000, transport_fee: 270000, daily_transport: 0, bonus: 250000, additional_fees: 0, advance: 0, basic_salary: 0, gross: 5730000, tax: 85950, take_home: 5644050 },
  { id: 8, staff_name: 'Nadia Kusuma', status: 'Full Time', hours: 80, teaching_fee: 4000000, overtime_fee: 500000, transport_fee: 320000, daily_transport: 440000, bonus: 600000, additional_fees: 150000, advance: 0, basic_salary: 3500000, gross: 9510000, tax: 190200, take_home: 9319800 }
]

const handlePayrollRowClick = (item: any) => {
  toast.info(`Opened salary slip for ${item.staff_name}`)
}

const getPayrollActions = (item: any): DropdownItem[] => [
  { icon: 'view', label: 'View Salary Details', onClick: () => toast.info(`Salary details: ${item.staff_name}`) },
  { icon: 'pencil', label: 'Adjust Compensation', onClick: () => toast.success(`Adjusting ${item.staff_name}`) },
  { icon: 'copy-01', label: 'Copy Bank Info', onClick: () => toast.success(`Copied bank info for ${item.staff_name}`) }
]

const responsiveColumns: Column<any>[] = [
  { key: 'name', label: 'Product', width: 'minmax(0, 2fr)' },
  { key: 'sku', label: 'SKU', width: '130px', hideOn: 'md' },
  { key: 'category', label: 'Category', width: '140px', hideOn: 'lg' },
  { key: 'warehouse', label: 'Warehouse', width: 'minmax(0, 1.2fr)', hideOn: 'xl' },
  { key: 'updated_at', label: 'Updated At', width: '120px', hideOn: '2xl' },
  { key: 'price', label: 'Price', align: 'right', width: '150px' }
]

const responsiveExampleCode = `<Table
  fixed
  :columns="[
    { key: 'name', label: 'Product', width: 'minmax(0, 2fr)' },
    { key: 'sku', label: 'SKU', width: '130px', hideOn: 'md' },
    { key: 'category', label: 'Category', width: '140px', hideOn: 'lg' },
    { key: 'warehouse', label: 'Warehouse', width: 'minmax(0, 1.2fr)', hideOn: 'xl' },
    { key: 'updated_at', label: 'Updated At', width: '120px', hideOn: '2xl' },
    { key: 'price', label: 'Price', align: 'right', width: '150px' }
  ]"
  :data="products"
/>`

const mobileCardExampleCode = `<Table
  fixed
  responsive
  skeleton-thumbnail
  :columns="productColumns"
  :data="products"
  :loading="loading"
  :hide-on-mobile="['index']"
  @row-click="handleProductRowClick"
>
  <template #responsive="{ item, index }">
    <div class="space-y-2.5 cursor-pointer" @click="handleProductRowClick(item)">
      <div class="flex items-center justify-between">
        <span class="text-xs text-slate-400 font-mono">#{{ index + 1 }} • {{ item.sku }}</span>
        <UiBadge color="emerald" size="xs">{{ item.status }}</UiBadge>
      </div>
      <div>
        <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ item.name }}</p>
        <p class="text-xs text-slate-500">{{ item.brand }} • {{ item.variant }}</p>
      </div>
      <div class="flex items-center justify-between pt-2 border-t border-theme-border text-xs">
        <span class="font-mono font-semibold text-emerald-600">{{ formatIDR(item.price) }}</span>
        <span>Stock: {{ item.stock }}/{{ item.max_stock }}</span>
      </div>
    </div>
  </template>
</Table>`

// --- Demo 5: Expandable Rows & Resizable Columns ---
const expandAccordion = ref(true)

const orderColumns: Column<any>[] = [
  { key: 'order_no', label: 'Order #', width: '140px' },
  { key: 'warehouse', label: 'Fulfillment Hub', width: '220px' },
  { key: 'date', label: 'Order Date', width: '140px' },
  { key: 'status', label: 'Status', width: '130px' },
  { key: 'total', label: 'Grand Total', align: 'right', width: '160px' }
]

const orderRows = [
  {
    id: 'ord-1',
    order_no: 'INV-2026-0841',
    warehouse: 'Jakarta Pusat Hub',
    date: '05 Dec 2026',
    status: 'Paid',
    courier: 'JNE YES (1 Day)',
    total: 12349000,
    items: [
      { product: 'Keychron Q1 Pro Mechanical Keyboard', qty: 1, price: 2899000 },
      { product: 'Dell UltraSharp U2723QE 27" 4K', qty: 1, price: 9450000 }
    ]
  },
  {
    id: 'ord-2',
    order_no: 'INV-2026-0842',
    warehouse: 'Surabaya Warehouse',
    date: '05 Dec 2026',
    status: 'Processing',
    courier: 'SiCepat Best',
    total: 9448000,
    items: [
      { product: 'Logitech MX Master 3S Wireless', qty: 2, price: 1599000 },
      { product: 'CalDigit TS4 Thunderbolt 4 Dock', qty: 1, price: 6250000 }
    ]
  },
  {
    id: 'ord-3',
    order_no: 'INV-2026-0843',
    warehouse: 'Bandung Fulfillment',
    date: '04 Dec 2026',
    status: 'Pending',
    courier: 'AnterAja Same Day',
    total: 5798000,
    items: [
      { product: 'Keychron Q1 Pro Mechanical Keyboard', qty: 2, price: 2899000 }
    ]
  }
]

const expandResizeExampleCode = computed(() => `<Table
  :fixed="false"
  resizable${expandAccordion.value ? '\n  expand-accordion' : ''}
  :columns="orderColumns"
  :data="orders"
  row-key="id"
>
  <template #expand="{ item }">
    <div v-for="line in item.items" :key="line.product">
      {{ line.product }} — {{ line.qty }} × {{ formatIDR(line.price) }}
    </div>
  </template>
</Table>`)

const fixedExampleCode = `<Table
  fixed
  responsive
  :columns="[
    { key: 'index', label: '#', align: 'center', width: '45px' },
    { key: 'name', label: 'Product & SKU', sortable: true, width: 'minmax(0, 2.5fr)' },
    { key: 'category', label: 'Category & Brand', width: 'minmax(0, 1.3fr)' },
    { key: 'actions', label: 'Actions', align: 'center', width: '90px' }
  ]"
  :data="products"
  :row-actions="getProductActions"
  @sort="toggleSort"
  @paginate="page = $event"
  @row-click="handleProductRowClick"
/>`

const frozenExampleCode = `<Table
  :fixed="false"
  drag-scroll
  sticky-header
  max-height="360px"
  :columns="[
    { key: 'index', label: '#', align: 'center', width: '56px' },
    { key: 'staff_name', label: 'Staff Name', width: '260px', frozen: 'left' },
    { key: 'teaching_fee', label: 'Session Fee', align: 'right', width: '150px' },
    // ...more wide columns...
    { key: 'take_home', label: 'Take Home Pay', align: 'right', width: '165px', frozen: 'right' }
  ]"
  :data="payrollRows"
  :row-actions="getPayrollActions"
/>`
</script>
