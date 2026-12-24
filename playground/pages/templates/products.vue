<template>
  <UiPageContainer @refresh="handleRefresh">
    <!-- 1. Page Header -->
    <UiPageHeader title="Product Management"
      subtitle="Manage catalog inventory, pricing, stock levels, and warehouse distribution." icon="package"
      :actions="headerActions" fab hide-title-on-mobile />

    <!-- 2. KPI Summary Cards (Tabler-style Compact Visual Metrics) -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-5">
      <!-- Card 1: Stock Utilization (Progress Bar) -->
      <div
        class="rounded-xl border border-theme-border bg-white dark:bg-theme-card p-4 flex flex-col justify-between gap-3 shadow-2xs">
        <div>
          <div class="flex items-center justify-between gap-2 text-[11px]">
            <span class="font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap">Stock
              Utilization</span>
            <span class="text-slate-400 whitespace-nowrap">3 Warehouses</span>
          </div>
          <div class="flex items-baseline gap-2 mt-1">
            <span class="text-2xl font-bold text-slate-900 dark:text-white leading-none">{{ stockUtilizationPct
            }}%</span>
            <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">7% ↑</span>
          </div>
        </div>
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs">
            <span class="text-slate-500 dark:text-slate-400">Capacity filled</span>
            <span class="font-semibold text-emerald-600 dark:text-emerald-400">{{ totalStockUnits }} pcs</span>
          </div>
          <div class="w-full h-1.5 rounded-full bg-slate-100 dark:bg-theme-app overflow-hidden">
            <div class="h-full rounded-full bg-emerald-500 transition-all duration-300"
              :style="{ width: `${stockUtilizationPct}%` }" />
          </div>
        </div>
      </div>

      <!-- Card 2: Inventory Value (Flush Area Sparkline) -->
      <div
        class="rounded-xl border border-theme-border bg-white dark:bg-theme-card flex flex-col justify-between overflow-hidden shadow-2xs">
        <div class="p-4 pb-2">
          <div class="flex items-center justify-between gap-2 text-[11px]">
            <span class="font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap">Inventory Value</span>
            <span class="text-slate-400 whitespace-nowrap">Last 7 days</span>
          </div>
          <div class="flex items-baseline gap-2 mt-1 min-w-0">
            <span
              class="text-xl sm:text-2xl font-bold font-mono tracking-tight text-slate-900 dark:text-white leading-none truncate">
              {{ formatIDR(totalInventoryValue) }}
            </span>
            <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">8% ↑</span>
          </div>
        </div>
        <div class="w-full h-10 -mb-1">
          <UiSparklineChart :data="[42, 48, 45, 58, 52, 69, 64, 78, 72, 85]" color="#10b981" :height="40"
            class="w-full" />
        </div>
      </div>

      <!-- Card 3: Total Products (Clean Line Sparkline) -->
      <div
        class="rounded-xl border border-theme-border bg-white dark:bg-theme-card flex flex-col justify-between overflow-hidden shadow-2xs">
        <div class="p-4 pb-2">
          <div class="flex items-center justify-between gap-2 text-[11px]">
            <span class="font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap">Total Products</span>
            <span class="text-slate-400 whitespace-nowrap">Last 7 days</span>
          </div>
          <div class="flex items-baseline gap-2 mt-1">
            <span class="text-2xl font-bold text-slate-900 dark:text-white leading-none">
              <UiCounter :value="products.length" />
            </span>
            <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">12% ↑</span>
          </div>
        </div>
        <div class="w-full h-10 px-2 pb-1">
          <UiSparklineChart :data="[18, 22, 20, 26, 24, 31, 29, 36, 35, 42]" color="#3b82f6" :height="36"
            :show-area="false" class="w-full" />
        </div>
      </div>

      <!-- Card 4: Low Stock Alert (Mini Bar Chart) -->
      <div
        class="rounded-xl border border-theme-border bg-white dark:bg-theme-card p-4 flex flex-col justify-between gap-3 shadow-2xs">
        <div>
          <div class="flex items-center justify-between gap-2 text-[11px]">
            <span class="font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap">Low Stock Alert</span>
            <span class="text-slate-400 whitespace-nowrap">Live</span>
          </div>
          <div class="flex items-baseline gap-2 mt-1">
            <span class="text-2xl font-bold text-slate-900 dark:text-white leading-none">
              <UiCounter :value="lowStockCount" />
            </span>
            <span class="text-xs font-semibold text-amber-500">Needs restock</span>
          </div>
        </div>
        <div class="flex items-end gap-1 h-8 pt-1">
          <span v-for="(h, i) in [35, 55, 40, 70, 45, 85, 60, 50, 90, 65, 45, 75, 55, 80, 60, 95]" :key="i"
            class="flex-1 rounded-t-xs transition-all" :class="i >= 13 ? 'bg-amber-500' : 'bg-emerald-500/75'"
            :style="{ height: `${h}%` }" />
        </div>
      </div>
    </div>

    <!-- 3. Unified Toolbar: Tabs (Desktop) + Search & Actions Dropdown (Mobile tabs auto-move to Navbar) -->
    <div class="space-y-2.5">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <NavbarTabs v-model="activeTab" :options="statusTabOptions" class="flex-1 min-w-0" />

        <div class="flex items-center gap-2 w-full lg:w-auto shrink-0">
          <div class="flex-1 lg:w-72">
            <FormSearch v-model="searchQuery" placeholder="Search product, SKU, brand..." />
          </div>

          <UiDropdownMenu :options="searchMenuActions" align="right" teleport>
            <UiButton variant="outline" size="icon" icon="more-vertical" title="Filter & Options" />
          </UiDropdownMenu>
        </div>
      </div>

      <!-- Active Filter Chips (only shown when filters are active) -->
      <UiActiveFilters v-if="activeFilterItems.length > 0" :items="activeFilterItems" @clear="clearFilter"
        @clear-all="resetFilters" />
    </div>

    <!-- 5. Enterprise Product Data Table -->
    <div class="mt-3">
      <Table fixed responsive selectable :columns="columns" :data="paginatedProducts" row-key="id" :loading="loading"
        :sort-by="sortBy" :sort-direction="sortDirection" :current-page="currentPage" :total-pages="totalPages"
        :hide-on-mobile="['index']" :row-actions="getProductActions" empty-title="No products found"
        empty-subtitle="Try adjusting your search query or clearing active filters." @sort="toggleSort"
        @paginate="currentPage = $event" @row-click="openDetailModal" @delete-selected="handleBulkDelete">
        <!-- Mobile Responsive Card (no expand on mobile; tap opens detail drawer) -->
        <template #responsive="{ item }">
          <div
            class="rounded-xl border border-theme-border bg-white dark:bg-theme-card p-3.5 space-y-2.5 cursor-pointer select-none active:scale-[0.99] transition-transform"
            @click="openDetailModal(item)"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-[11px] font-mono text-slate-400 truncate">{{ item.sku }}</span>
                <Icon v-if="item.is_featured" name="star" class="text-xs text-amber-500 shrink-0" title="Featured Product" />
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <UiBadge :color="statusColor(item.status)" size="xs">{{ item.status }}</UiBadge>
                <div data-no-row-click @click.stop>
                  <UiDropdownMenu :options="getProductActions(item)" align="right" teleport>
                    <button
                      type="button"
                      aria-label="Product actions"
                      class="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-theme-hover transition-colors cursor-pointer"
                    >
                      <Icon name="more-vertical" class="text-sm" />
                    </button>
                  </UiDropdownMenu>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-3 min-w-0">
              <img
                v-if="item.images && item.images.length > 0"
                :src="item.images[0]"
                :alt="item.name"
                class="w-11 h-11 rounded-lg object-cover border border-theme-border shrink-0 bg-slate-100 dark:bg-theme-app"
              />
              <div
                v-else
                class="w-11 h-11 rounded-lg border border-theme-border bg-slate-100 dark:bg-theme-app flex items-center justify-center text-slate-400 shrink-0"
              >
                <Icon name="package" class="text-base" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-sm font-semibold text-slate-900 dark:text-white truncate">{{ item.name }}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400 truncate">{{ item.brand }} • {{ item.category }} • {{ item.warehouse }}</p>
              </div>
            </div>

            <div class="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-theme-border text-xs">
              <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ formatIDR(item.price) }}</span>
              <span class="text-slate-500">Stock: <strong class="text-slate-800 dark:text-slate-200">{{ item.stock }}</strong>/{{ item.max_stock }}</span>
            </div>
          </div>
        </template>

        <!-- Expandable Sub-Row: Specs & Warehouse Breakdown -->
        <template #expand="{ item }">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pl-2">
            <div class="p-3 rounded-lg bg-white dark:bg-theme-card border border-theme-border space-y-1">
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Description</p>
              <p class="text-slate-700 dark:text-slate-300 leading-relaxed">{{ item.description }}</p>
            </div>
            <div class="p-3 rounded-lg bg-white dark:bg-theme-card border border-theme-border space-y-1">
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Variant &amp; Warehouse</p>
              <p class="font-medium text-slate-800 dark:text-slate-200">{{ item.variant }}</p>
              <p class="text-slate-500">Hub: {{ item.warehouse }}</p>
            </div>
            <div
              class="p-3 rounded-lg bg-white dark:bg-theme-card border border-theme-border flex items-center justify-between gap-2">
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Stock Value</p>
                <p class="text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {{ formatIDR(item.price * item.stock) }}
                </p>
              </div>
              <UiButton size="xs" variant="outline" icon="pencil-edit-02" @click="openEditModal(item)">Edit</UiButton>
            </div>
          </div>
        </template>

        <template #cell-name="{ item }">
          <div class="flex items-center gap-3 min-w-0 w-full overflow-hidden">
            <img v-if="item.images && item.images.length > 0" :src="item.images[0]" :alt="item.name"
              class="w-10 h-10 rounded-lg object-cover border border-theme-border shrink-0 bg-slate-100 dark:bg-theme-app" />
            <div v-else
              class="w-10 h-10 rounded-lg border border-theme-border bg-slate-100 dark:bg-theme-app flex items-center justify-center text-slate-400 shrink-0">
              <Icon name="package" class="text-base" />
            </div>
            <div class="flex flex-col gap-0.5 min-w-0 flex-1 overflow-hidden">
              <div class="flex items-center gap-1.5 min-w-0">
                <span
                  class="text-sm font-semibold text-slate-900 dark:text-white truncate hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                  {{ item.name }}
                </span>
                <Icon v-if="item.is_featured" name="star" class="text-xs text-amber-500 shrink-0"
                  title="Featured Product" />
              </div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <UiBadge :color="statusColor(item.status)" size="xs">{{ item.status }}</UiBadge>
                <span
                  class="px-1.5 py-0.5 rounded text-[11px] font-mono bg-slate-100 dark:bg-theme-app text-slate-600 dark:text-slate-300 border border-theme-border">
                  {{ item.sku }}
                </span>
                <span v-if="item.images && item.images.length > 1" class="text-[10px] text-slate-400 font-medium">
                  +{{ item.images.length - 1 }} img
                </span>
              </div>
              <span class="text-[11px] text-slate-400 truncate">{{ item.variant }}</span>
            </div>
          </div>
        </template>

        <template #cell-category="{ item }">
          <div class="flex flex-col gap-0.5 min-w-0">
            <span class="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">{{ item.category }}</span>
            <span class="text-[11px] text-slate-400 truncate">{{ item.brand }}</span>
          </div>
        </template>

        <template #cell-price="{ item }">
          <div class="flex flex-col gap-0.5 min-w-0">
            <span class="text-xs font-mono font-semibold text-slate-900 dark:text-white">{{ formatIDR(item.price)
              }}</span>
            <span class="text-[11px] text-slate-400 truncate">{{ item.warehouse }}</span>
          </div>
        </template>

        <template #cell-stock="{ item }">
          <div class="flex flex-col items-center gap-1 w-full">
            <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {{ item.stock }} / {{ item.max_stock }}
            </span>
            <div class="w-20 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div class="h-full rounded-full transition-all"
                :class="item.stock / item.max_stock < 0.25 ? 'bg-amber-500' : 'bg-emerald-500'"
                :style="{ width: `${Math.min(100, Math.round((item.stock / item.max_stock) * 100))}%` }" />
            </div>
          </div>
        </template>

        <template #cell-actions="{ item }">
          <div class="flex items-center justify-center" data-no-row-click @click.stop>
            <UiDropdownMenu :options="getProductActions(item)" align="right" teleport>
              <button type="button"
                class="p-1.5 rounded-lg border border-transparent hover:border-theme-border hover:bg-slate-50 dark:hover:bg-theme-hover text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer">
                <Icon name="menu-02" class="text-sm" />
              </button>
            </UiDropdownMenu>
          </div>
        </template>
      </Table>
    </div>

    <!-- Create / Edit Product Right Panel Drawer -->
    <UiModal v-model:open="formModalOpen" position="right" :loading="submitting"
      :title="editingId ? 'Edit Product' : 'Add New Product'"
      description="Fill in product details, pricing, warehouse stock, and upload product photos." size="lg">
      <div class="space-y-4">
        <!-- Multiple Product Images Upload -->
        <div class="space-y-2.5">
          <FormFile v-model="form.images" label="Product Images (Multiple)" accept="image/*" multiple
            hint="Upload one or more product photos (PNG, JPG, WebP)." @select="handleImageSelect" />
          <div v-if="form.images.length > 0" class="grid grid-cols-4 gap-2">
            <div v-for="(img, idx) in form.images" :key="idx"
              class="relative group rounded-lg overflow-hidden border border-theme-border aspect-square bg-slate-100 dark:bg-theme-app">
              <img :src="img" alt="Preview" class="w-full h-full object-cover" />
              <button type="button"
                class="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                title="Remove image" @click="form.images.splice(idx, 1)">
                <Icon name="cancel-01" class="text-[10px]" />
              </button>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="sm:col-span-2">
            <FormInput v-model="form.name" label="Product Name" placeholder="e.g. Keychron Q1 Pro"
              :error="formErrors.name" required />
          </div>
          <FormInput v-model="form.sku" label="SKU" formatters="code" placeholder="PRD-KB-001" :error="formErrors.sku"
            required />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormSelect v-model="form.category" label="Category" :options="categoryOptions" />
          <FormInput v-model="form.brand" label="Brand" placeholder="e.g. Keychron" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FormInput v-model="form.price" label="Unit Price (IDR)" formatters="currency" prefix="Rp"
            placeholder="2.899.000" :error="formErrors.price" />
          <FormNumber v-model="form.stock" label="Current Stock" :min="0" :max="9999" />
          <FormNumber v-model="form.max_stock" label="Max Capacity" :min="1" :max="9999" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormSelect v-model="form.status" label="Availability Status" :options="statusSelectOptions" />
          <FormSelect v-model="form.warehouse" label="Warehouse Hub" :options="warehouseOptions" />
        </div>

        <FormInput v-model="form.variant" label="Variant / Specification" placeholder="e.g. Carbon Black • Wireless" />

        <FormTextarea v-model="form.description" label="Product Description" placeholder="Short product overview..."
          :rows="3" />

        <div
          class="flex items-center justify-between p-3 rounded-xl border border-theme-border bg-slate-50/70 dark:bg-theme-app/50">
          <div>
            <p class="text-xs font-semibold text-slate-800 dark:text-slate-200">Featured Product</p>
            <p class="text-[11px] text-slate-400">Highlight this item with a star badge in the catalog table.</p>
          </div>
          <FormSwitch v-model="form.is_featured" size="sm" />
        </div>
      </div>

      <template #footer>
        <UiButton variant="outline" @click="formModalOpen = false">Cancel</UiButton>
        <UiButton variant="primary" icon="floppy-disk" :loading="submitting" @click="saveProduct">
          {{ editingId ? 'Save Changes' : 'Create Product' }}
        </UiButton>
      </template>
    </UiModal>

    <!-- Product Detail Drawer Modal (Premium Redesign + Icon-Only Header Actions) -->
    <UiModal v-model:open="detailModalOpen" position="right" :title="selectedProduct?.name || 'Product Details'"
      :description="selectedProduct ? `${selectedProduct.sku} • ${selectedProduct.brand}` : ''"
      :actions="detailModalActions" size="md">
      <div v-if="selectedProduct" class="space-y-5 text-xs">
        <!-- Hero Image Gallery / Placeholder -->
        <div class="space-y-2.5">
          <div
            class="relative rounded-2xl overflow-hidden border border-theme-border bg-gradient-to-br from-slate-100 to-slate-200/70 dark:from-theme-app dark:to-slate-900/80 h-52 flex items-center justify-center">
            <img v-if="selectedProduct.images && selectedProduct.images.length > 0"
              :src="selectedProduct.images[activeDetailImage] || selectedProduct.images[0]" :alt="selectedProduct.name"
              class="w-full h-full object-cover transition-all duration-300" />
            <div v-else class="flex flex-col items-center gap-2 text-slate-400">
              <div
                class="w-14 h-14 rounded-2xl bg-white/80 dark:bg-theme-card/80 border border-theme-border flex items-center justify-center shadow-xs">
                <Icon name="package" class="text-2xl text-emerald-500" />
              </div>
              <span class="text-[11px] font-medium">No product photos uploaded</span>
            </div>

            <!-- Floating Badges -->
            <div class="absolute top-3 left-3 flex items-center gap-1.5">
              <UiBadge :color="statusColor(selectedProduct.status)" size="xs">{{ selectedProduct.status }}</UiBadge>
              <UiBadge v-if="selectedProduct.is_featured" color="amber" icon="star" size="xs">Featured</UiBadge>
            </div>
            <span
              class="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-slate-900/75 text-white font-mono text-[10px] backdrop-blur-xs">
              {{ selectedProduct.sku }}
            </span>
          </div>

          <!-- Interactive Thumbnail Strip -->
          <div v-if="selectedProduct.images && selectedProduct.images.length > 1"
            class="flex items-center gap-2 overflow-x-auto pb-0.5">
            <button v-for="(img, idx) in selectedProduct.images" :key="idx" type="button"
              class="w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer"
              :class="activeDetailImage === idx ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-theme-border opacity-70 hover:opacity-100'"
              @click="activeDetailImage = idx">
              <img :src="img" :alt="selectedProduct.name" class="w-full h-full object-cover" />
            </button>
          </div>
        </div>

        <!-- Pricing & Asset Valuation Hero Card -->
        <div
          class="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20 flex items-center justify-between gap-4">
          <div>
            <p class="text-[10px] font-bold uppercase tracking-wider text-emerald-700/70 dark:text-emerald-400/80">Unit
              Price</p>
            <p class="text-2xl font-mono font-black text-emerald-600 dark:text-emerald-400 tracking-tight mt-0.5">
              {{ formatIDR(selectedProduct.price) }}
            </p>
          </div>
          <div class="text-right">
            <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Stock Value</p>
            <p class="text-sm font-mono font-bold text-slate-900 dark:text-white mt-0.5">
              {{ formatIDR(selectedProduct.price * selectedProduct.stock) }}
            </p>
          </div>
        </div>

        <!-- Stock Health Bar -->
        <div class="p-3.5 rounded-xl border border-theme-border bg-white dark:bg-theme-card space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Icon name="chart-bar-line" class="text-emerald-500 text-sm" />
              <span>Inventory Health</span>
            </span>
            <span class="font-mono font-bold text-slate-900 dark:text-white">
              {{ selectedProduct.stock }} <span class="text-slate-400 font-normal">/ {{ selectedProduct.max_stock }}
                pcs</span>
            </span>
          </div>
          <div class="w-full h-2 rounded-full bg-slate-100 dark:bg-theme-app overflow-hidden">
            <div class="h-full rounded-full transition-all duration-300"
              :class="selectedProduct.stock / selectedProduct.max_stock < 0.25 ? 'bg-amber-500' : 'bg-emerald-500'"
              :style="{ width: `${Math.min(100, Math.round((selectedProduct.stock / selectedProduct.max_stock) * 100))}%` }" />
          </div>
        </div>

        <!-- Structured Spec Grid -->
        <div class="grid grid-cols-2 gap-2.5">
          <div
            class="p-3 rounded-xl border border-theme-border bg-slate-50/50 dark:bg-theme-app/40 flex items-start gap-2.5">
            <div
              class="w-7 h-7 rounded-lg bg-white dark:bg-theme-card border border-theme-border flex items-center justify-center text-slate-500 shrink-0">
              <Icon name="tag-01" class="text-xs" />
            </div>
            <div class="min-w-0">
              <p class="text-[10px] uppercase tracking-wider text-slate-400">Category</p>
              <p class="font-semibold text-slate-900 dark:text-white truncate">{{ selectedProduct.category }}</p>
            </div>
          </div>

          <div
            class="p-3 rounded-xl border border-theme-border bg-slate-50/50 dark:bg-theme-app/40 flex items-start gap-2.5">
            <div
              class="w-7 h-7 rounded-lg bg-white dark:bg-theme-card border border-theme-border flex items-center justify-center text-slate-500 shrink-0">
              <Icon name="building-03" class="text-xs" />
            </div>
            <div class="min-w-0">
              <p class="text-[10px] uppercase tracking-wider text-slate-400">Warehouse Hub</p>
              <p class="font-semibold text-slate-900 dark:text-white truncate">{{ selectedProduct.warehouse }}</p>
            </div>
          </div>

          <div
            class="p-3 rounded-xl border border-theme-border bg-slate-50/50 dark:bg-theme-app/40 flex items-start gap-2.5">
            <div
              class="w-7 h-7 rounded-lg bg-white dark:bg-theme-card border border-theme-border flex items-center justify-center text-slate-500 shrink-0">
              <Icon name="star" class="text-xs" />
            </div>
            <div class="min-w-0">
              <p class="text-[10px] uppercase tracking-wider text-slate-400">Brand</p>
              <p class="font-semibold text-slate-900 dark:text-white truncate">{{ selectedProduct.brand }}</p>
            </div>
          </div>

          <div
            class="p-3 rounded-xl border border-theme-border bg-slate-50/50 dark:bg-theme-app/40 flex items-start gap-2.5">
            <div
              class="w-7 h-7 rounded-lg bg-white dark:bg-theme-card border border-theme-border flex items-center justify-center text-slate-500 shrink-0">
              <Icon name="layers-01" class="text-xs" />
            </div>
            <div class="min-w-0">
              <p class="text-[10px] uppercase tracking-wider text-slate-400">Variant / Spec</p>
              <p class="font-semibold text-slate-900 dark:text-white truncate">{{ selectedProduct.variant }}</p>
            </div>
          </div>
        </div>

        <!-- Description -->
        <div class="p-3.5 rounded-xl border border-theme-border bg-white dark:bg-theme-card space-y-1.5">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Product Overview</p>
          <p class="text-slate-600 dark:text-slate-300 leading-relaxed">{{ selectedProduct.description }}</p>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end w-full">
          <UiButton variant="outline" size="sm" @click="detailModalOpen = false">Close</UiButton>
        </div>
      </template>
    </UiModal>

    <!-- Filter Modal -->
    <UiModal v-model:open="filterModalOpen" title="Filter Products" size="sm">
      <div class="space-y-4">
        <FormSelect v-model="selectedCategory" label="Category"
          :options="[{ label: 'All Categories', value: '' }, ...categoryOptions]" />
        <FormSelect v-model="selectedWarehouse" label="Warehouse Hub"
          :options="[{ label: 'All Warehouses', value: '' }, ...warehouseOptions]" />
      </div>
      <template #footer>
        <div class="flex justify-between w-full">
          <UiButton variant="ghost" size="sm" @click="resetFilters(); filterModalOpen = false">Reset</UiButton>
          <UiButton variant="primary" size="sm" @click="filterModalOpen = false">Apply Filters</UiButton>
        </div>
      </template>
    </UiModal>

    <!-- Export Modal (PDF / CSV / Excel + Date Range) -->
    <UiModal v-model:open="exportModalOpen" title="Export Product Catalog"
      description="Choose file format and date range to export your product inventory." size="sm">
      <div class="space-y-4">
        <div class="space-y-1.5">
          <label class="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Export Format</label>
          <UiButtonGroup block>
            <UiButton v-for="fmt in (['pdf', 'csv', 'excel'] as const)" :key="fmt" size="sm"
              :icon="fmt === 'pdf' ? 'pdf-01' : fmt === 'excel' ? 'xls-01' : 'file-02'"
              :variant="exportForm.format === fmt ? 'primary' : 'outline'" class="uppercase"
              @click="exportForm.format = fmt">
              {{ fmt }}
            </UiButton>
          </UiButtonGroup>
        </div>

        <FormDateRange v-model:from="exportForm.from" v-model:to="exportForm.to" from-label="From Date"
          to-label="To Date" />

        <div
          class="p-3 rounded-xl bg-slate-50 dark:bg-theme-app border border-theme-border text-xs flex items-center justify-between">
          <span class="text-slate-500">Matched records to export</span>
          <UiBadge color="emerald" size="xs">{{ filteredProducts.length }} products</UiBadge>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <UiButton variant="outline" size="sm" @click="exportModalOpen = false">Cancel</UiButton>
          <UiButton variant="primary" size="sm" icon="download-01" @click="handleExportSubmit">
            Export {{ exportForm.format.toUpperCase() }}
          </UiButton>
        </div>
      </template>
    </UiModal>

    <!-- Quick Stock Adjustment Modal -->
    <UiModal v-model:open="stockModalOpen" title="Quick Stock Adjustment"
      :description="stockTarget ? `${stockTarget.name} (${stockTarget.sku})` : ''" size="sm">
      <div v-if="stockTarget" class="space-y-4">
        <div
          class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-theme-app border border-theme-border text-xs">
          <span class="text-slate-500">Current Stock</span>
          <span class="font-mono font-bold text-slate-900 dark:text-white">{{ stockTarget.stock }} / {{
            stockTarget.max_stock }} pcs</span>
        </div>

        <UiButtonGroup block>
          <UiButton size="sm" icon="plus-sign" :variant="stockForm.type === 'in' ? 'primary' : 'outline'"
            @click="stockForm.type = 'in'">
            Restock (+)
          </UiButton>
          <UiButton size="sm" icon="minus-sign" :variant="stockForm.type === 'out' ? 'danger' : 'outline'"
            @click="stockForm.type = 'out'">
            Deduct (-)
          </UiButton>
        </UiButtonGroup>

        <FormNumber v-model="stockForm.qty" label="Quantity (pcs)" :min="1" :max="999" />
        <FormInput v-model="stockForm.note" label="Reason / Note" placeholder="e.g. Monthly supplier restock" />
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <UiButton variant="outline" size="sm" @click="stockModalOpen = false">Cancel</UiButton>
          <UiButton variant="primary" size="sm" icon="checkmark-circle-02" @click="applyStockAdjustment">
            Update Stock
          </UiButton>
        </div>
      </template>
    </UiModal>
  </UiPageContainer>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { toast } from 'vue-sonner'
import { ui } from '../../../composables/ui'
import type { Column } from '../../../components/Table.vue'
import type { DropdownItem } from '../../../components/ui/DropdownMenu.vue'
import type { HeaderAction } from '../../../components/ui/PageHeader.vue'
import type { ActiveFilterItem } from '../../../components/ui/ActiveFilters.vue'

definePageMeta({ title: 'Product Management', layout: 'template' })

interface Product {
  id: number
  name: string
  sku: string
  category: string
  brand: string
  variant: string
  warehouse: string
  price: number
  stock: number
  max_stock: number
  status: 'In Stock' | 'Low Stock' | 'Pre-Order'
  description: string
  images?: string[]
  is_featured?: boolean
}

const products = ref<Product[]>([
  { id: 1, name: 'Keychron Q1 Pro Mechanical Keyboard', sku: 'PRD-KB-001', category: 'Peripherals', brand: 'Keychron', variant: 'Carbon Black • Banana Switch', warehouse: 'Jakarta Pusat Hub', price: 2899000, stock: 42, max_stock: 60, status: 'In Stock', description: 'Full CNC aluminum QMK/VIA wireless custom mechanical keyboard with hot-swappable PCB.' },
  { id: 2, name: 'Dell UltraSharp U2723QE 27" 4K', sku: 'PRD-MN-014', category: 'Monitors', brand: 'Dell', variant: 'IPS Black • USB-C 90W Hub', warehouse: 'Surabaya Warehouse', price: 9450000, stock: 6, max_stock: 30, status: 'Low Stock', description: '27-inch 4K UHD monitor featuring IPS Black technology with 2000:1 contrast ratio.' },
  { id: 3, name: 'Logitech MX Master 3S Wireless', sku: 'PRD-MS-008', category: 'Peripherals', brand: 'Logitech', variant: 'Graphite • Quiet Click', warehouse: 'Jakarta Pusat Hub', price: 1599000, stock: 85, max_stock: 100, status: 'In Stock', description: '8K DPI optical sensor productivity mouse with MagSpeed electromagnetic scroll wheel.' },
  { id: 4, name: 'CalDigit TS4 Thunderbolt 4 Dock', sku: 'PRD-DK-022', category: 'Accessories', brand: 'CalDigit', variant: '18 Ports • 98W Charging', warehouse: 'Bandung Fulfillment', price: 6250000, stock: 12, max_stock: 40, status: 'Pre-Order', description: 'Flagship 18-port Thunderbolt 4 docking station with 2.5GbE and dual 4K display support.' },
  { id: 5, name: 'Sony WH-1000XM5 Noise Canceling', sku: 'PRD-AU-031', category: 'Audio', brand: 'Sony', variant: 'Midnight Blue • Multipoint', warehouse: 'Jakarta Pusat Hub', price: 4999000, stock: 28, max_stock: 50, status: 'In Stock', description: 'Industry-leading ANC over-ear headphones with 8 microphones and 30-hour battery life.' },
  { id: 6, name: 'Apple Studio Display 27" 5K', sku: 'PRD-MN-019', category: 'Monitors', brand: 'Apple', variant: 'Standard Glass • Tilt Stand', warehouse: 'Surabaya Warehouse', price: 24999000, stock: 3, max_stock: 15, status: 'Low Stock', description: '27-inch 5K Retina display with 12MP Ultra Wide camera and six-speaker spatial audio.' },
  { id: 7, name: 'NuPhy Air75 V2 Low-Profile', sku: 'PRD-KB-045', category: 'Peripherals', brand: 'NuPhy', variant: 'Ionic White • Wisteria Switch', warehouse: 'Jakarta Pusat Hub', price: 2150000, stock: 34, max_stock: 50, status: 'In Stock', description: 'Ultra-slim 75% QMK/VIA wireless mechanical keyboard with 1000Hz 2.4GHz polling rate.' },
  { id: 8, name: 'LG UltraFine 32UN880 Ergo 4K', sku: 'PRD-MN-052', category: 'Monitors', brand: 'LG', variant: '32" IPS • C-Clamp Ergo Arm', warehouse: 'Bandung Fulfillment', price: 8750000, stock: 19, max_stock: 30, status: 'In Stock', description: '32-inch 4K UHD IPS display with ergonomic adjustable arm and single-cable USB-C 60W.' },
  { id: 9, name: 'Shure MV7+ Podcast Microphone', sku: 'PRD-AU-063', category: 'Audio', brand: 'Shure', variant: 'Matte Black • USB-C & XLR', warehouse: 'Jakarta Pusat Hub', price: 4650000, stock: 5, max_stock: 25, status: 'Low Stock', description: 'Hybrid dynamic microphone with real-time denoiser, digital popper stopper, and LED touch panel.' },
  { id: 10, name: 'Anker Prime 27,650mAh Power Bank', sku: 'PRD-AC-071', category: 'Accessories', brand: 'Anker', variant: '250W Total • Smart Display', warehouse: 'Surabaya Warehouse', price: 2499000, stock: 47, max_stock: 80, status: 'In Stock', description: 'Airline-safe 99.54Wh portable charger capable of fast-charging two laptops simultaneously.' },
  { id: 11, name: 'Elgato Stream Deck MK.2', sku: 'PRD-AC-078', category: 'Accessories', brand: 'Elgato', variant: '15 LCD Keys • Detachable Stand', warehouse: 'Bandung Fulfillment', price: 2350000, stock: 22, max_stock: 40, status: 'In Stock', description: 'Customizable tactile studio controller with 15 macro LCD keys for workflows and automation.' },
  { id: 12, name: 'Bose QuietComfort Ultra Earbuds', sku: 'PRD-AU-084', category: 'Audio', brand: 'Bose', variant: 'White Smoke • Immersive Audio', warehouse: 'Jakarta Pusat Hub', price: 4299000, stock: 11, max_stock: 35, status: 'Pre-Order', description: 'Spatialized immersive audio earbuds with CustomTune sound calibration and world-class ANC.' },
  { id: 13, name: 'Logitech MX Mechanical Mini', sku: 'PRD-KB-091', category: 'Peripherals', brand: 'Logitech', variant: 'Graphite • Tactile Quiet', warehouse: 'Surabaya Warehouse', price: 2299000, stock: 31, max_stock: 60, status: 'In Stock', description: 'Minimalist wireless illuminated keyboard with smart backlighting and Logi Bolt connectivity.' },
  { id: 14, name: 'Samsung Odyssey OLED G8 34"', sku: 'PRD-MN-096', category: 'Monitors', brand: 'Samsung', variant: 'UWQHD 175Hz • Curved OLED', warehouse: 'Jakarta Pusat Hub', price: 16999000, stock: 4, max_stock: 20, status: 'Low Stock', description: '34-inch curved Quantum Dot OLED ultrawide monitor with 0.03ms response time.' },
  { id: 15, name: 'Ugreen Nexode 300W GaN Charger', sku: 'PRD-AC-102', category: 'Accessories', brand: 'Ugreen', variant: '5 Ports • Dual 140W USB-C', warehouse: 'Bandung Fulfillment', price: 2799000, stock: 26, max_stock: 50, status: 'In Stock', description: 'Desktop GaN charging station powering up to 5 devices including two MacBook Pro 16" at once.' },
  { id: 16, name: 'Audio-Technica ATH-M50xBT2', sku: 'PRD-AU-109', category: 'Audio', brand: 'Audio-Technica', variant: 'Black • LDAC • 50h Battery', warehouse: 'Surabaya Warehouse', price: 3199000, stock: 16, max_stock: 40, status: 'Pre-Order', description: 'Wireless studio monitor headphones with AK4331 DAC and low-latency mode.' }
])

const loading = ref(false)
const activeTab = ref('all')
const searchQuery = ref('')
const selectedCategory = ref('')
const selectedWarehouse = ref('')
const currentPage = ref(1)
const perPage = ref(10)
const sortBy = ref('name')
const sortDirection = ref<'asc' | 'desc'>('asc')

// Auto-reset to page 1 whenever search, tab, or filters change
watch([activeTab, searchQuery, selectedCategory, selectedWarehouse], () => {
  currentPage.value = 1
})

const categoryOptions = [
  { label: 'Peripherals', value: 'Peripherals' },
  { label: 'Monitors', value: 'Monitors' },
  { label: 'Accessories', value: 'Accessories' },
  { label: 'Audio', value: 'Audio' }
]

const warehouseOptions = [
  { label: 'Jakarta Pusat Hub', value: 'Jakarta Pusat Hub' },
  { label: 'Surabaya Warehouse', value: 'Surabaya Warehouse' },
  { label: 'Bandung Fulfillment', value: 'Bandung Fulfillment' }
]

const statusSelectOptions = [
  { label: 'In Stock', value: 'In Stock' },
  { label: 'Low Stock', value: 'Low Stock' },
  { label: 'Pre-Order', value: 'Pre-Order' }
]

const statusColor = (status: Product['status']) =>
  status === 'In Stock' ? 'emerald' : status === 'Low Stock' ? 'amber' : 'blue'

const totalInventoryValue = computed(() =>
  products.value.reduce((sum, p) => sum + p.price * p.stock, 0)
)
const totalStockUnits = computed(() =>
  products.value.reduce((sum, p) => sum + p.stock, 0)
)
const stockUtilizationPct = computed(() => {
  const max = products.value.reduce((sum, p) => sum + p.max_stock, 0)
  return max > 0 ? Math.min(100, Math.round((totalStockUnits.value / max) * 100)) : 0
})
const lowStockCount = computed(() =>
  products.value.filter(p => p.status === 'Low Stock').length
)

const statusTabOptions = computed(() => [
  { label: 'All Products', value: 'all', icon: 'package', count: products.value.length },
  { label: 'In Stock', value: 'In Stock', icon: 'checkmark-circle-02', count: products.value.filter(p => p.status === 'In Stock').length },
  { label: 'Low Stock', value: 'Low Stock', icon: 'alert-02', count: products.value.filter(p => p.status === 'Low Stock').length },
  { label: 'Pre-Order', value: 'Pre-Order', icon: 'clock-01', count: products.value.filter(p => p.status === 'Pre-Order').length }
])

const filteredProducts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return products.value
    .filter(p => activeTab.value === 'all' || p.status === activeTab.value)
    .filter(p => !selectedCategory.value || p.category === selectedCategory.value)
    .filter(p => !selectedWarehouse.value || p.warehouse === selectedWarehouse.value)
    .filter(p => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.warehouse.toLowerCase().includes(q))
    .sort((a: any, b: any) => {
      const valA = a[sortBy.value]
      const valB = b[sortBy.value]
      const cmp = typeof valA === 'number' ? valA - valB : String(valA).localeCompare(String(valB))
      return sortDirection.value === 'asc' ? cmp : -cmp
    })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredProducts.value.length / perPage.value)))
const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * perPage.value
  return filteredProducts.value.slice(start, start + perPage.value)
})

const activeFilterItems = computed<ActiveFilterItem[]>(() => {
  const list: ActiveFilterItem[] = []
  if (selectedCategory.value) list.push({ key: 'category', label: `Category: ${selectedCategory.value}`, variant: 'emerald' })
  if (selectedWarehouse.value) list.push({ key: 'warehouse', label: `Hub: ${selectedWarehouse.value}`, variant: 'blue' })
  return list
})

const clearFilter = (key: string) => {
  if (key === 'category') selectedCategory.value = ''
  if (key === 'warehouse') selectedWarehouse.value = ''
}

const resetFilters = () => {
  selectedCategory.value = ''
  selectedWarehouse.value = ''
  searchQuery.value = ''
  activeTab.value = 'all'
}

const columns: Column<Product>[] = [
  { key: 'name', label: 'Product & SKU', sortable: true, width: 'minmax(0, 2.4fr)' },
  { key: 'category', label: 'Category & Brand', sortable: true, width: 'minmax(0, 1.2fr)' },
  { key: 'price', label: 'Price & Hub', sortable: true, width: 'minmax(0, 1.5fr)' },
  { key: 'stock', label: 'Stock Level', sortable: true, width: '150px' },
  { key: 'actions', label: 'Actions', align: 'center', width: '90px' }
]

const toggleSort = (col: Column<Product>) => {
  const key = String(col.key)
  if (sortBy.value === key) sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  else {
    sortBy.value = key
    sortDirection.value = 'asc'
  }
}

const handleRefresh = async (done?: () => void) => {
  loading.value = true
  await new Promise(r => setTimeout(r, 500))
  loading.value = false
  toast.success('Product catalog refreshed')
  done?.()
}

const exportModalOpen = ref(false)
const exportForm = ref({
  format: 'excel' as 'pdf' | 'csv' | 'excel',
  from: now(-30),
  to: now()
})

const handleExportSubmit = () => {
  exportModalOpen.value = false
  toast.success(`Exported ${filteredProducts.value.length} products as ${exportForm.value.format.toUpperCase()} (${exportForm.value.from} → ${exportForm.value.to})`)
}

const headerActions = computed<HeaderAction[]>(() => [
  { label: 'Export', icon: 'file-export', variant: 'secondary', onClick: () => { exportModalOpen.value = true } },
  { label: 'Add Product', icon: 'add-01', variant: 'primary', onClick: openCreateModal }
])

const filterModalOpen = ref(false)
const searchMenuActions = computed<DropdownItem[]>(() => [
  { label: 'Refresh', icon: 'refresh', onClick: () => handleRefresh(), shortcut: ['Alt', 'R'] },
  { label: 'Filter Catalog', icon: 'filter-horizontal', onClick: () => { filterModalOpen.value = true } }
])

// Create / Edit Modal (Right Panel with Auto-fill on Create except images)
const formModalOpen = ref(false)
const submitting = ref(false)
const editingId = ref<number | null>(null)
const formErrors = ref<{ name?: string; sku?: string; price?: string }>({})
const sampleIndex = ref(0)

const autoFillSamples = [
  { name: 'HHKB Professional Hybrid Type-S', sku: 'PRD-KB-099', category: 'Peripherals', brand: 'PFU', variant: 'Snow White • Topre 45g Silent', warehouse: 'Jakarta Pusat Hub', price: '5450000', stock: 18, max_stock: 40, status: 'In Stock' as const, description: 'Compact 60% electrostatic capacitive keyboard engineered for programmers with Bluetooth multi-host.', is_featured: true },
  { name: 'BenQ ScreenBar Halo LED Lamp', sku: 'PRD-AC-104', category: 'Accessories', brand: 'BenQ', variant: 'Wireless Controller • Backlight', warehouse: 'Bandung Fulfillment', price: '2699000', stock: 9, max_stock: 35, status: 'Low Stock' as const, description: 'Asymmetric optical monitor light bar with wireless puck controller and ambient backlight.', is_featured: false },
  { name: 'LG DualUp Monitor 28MQ780', sku: 'PRD-MN-208', category: 'Monitors', brand: 'LG', variant: '16:18 SDQHD • Ergo Stand', warehouse: 'Surabaya Warehouse', price: '9850000', stock: 14, max_stock: 25, status: 'In Stock' as const, description: '27.6-inch vertical 16:18 Nano IPS display with built-in Ergo C-clamp arm and USB-C 90W.', is_featured: true }
]

const form = ref({
  name: '',
  sku: '',
  category: 'Peripherals',
  brand: '',
  variant: '',
  warehouse: 'Jakarta Pusat Hub',
  price: '0',
  stock: 10,
  max_stock: 50,
  status: 'In Stock' as Product['status'],
  description: '',
  images: [] as string[],
  is_featured: false
})

const handleImageSelect = (files: File | File[] | null) => {
  if (!files) return
  const list = Array.isArray(files) ? files : [files]
  const urls = list.map(f => URL.createObjectURL(f))
  form.value.images = [...form.value.images, ...urls]
}

const openCreateModal = () => {
  editingId.value = null
  const sample = autoFillSamples[sampleIndex.value % autoFillSamples.length]!
  sampleIndex.value++
  form.value = {
    ...sample,
    price: thousandFormat(sample.price),
    sku: `${sample.sku.slice(0, 7)}${Math.floor(100 + Math.random() * 900)}`,
    images: [] // Always empty on open so user can test uploading images
  }
  formErrors.value = {}
  formModalOpen.value = true
}

const openEditModal = (item: Product) => {
  editingId.value = item.id
  formErrors.value = {}
  form.value = {
    name: item.name,
    sku: item.sku,
    category: item.category,
    brand: item.brand,
    variant: item.variant,
    warehouse: item.warehouse,
    price: thousandFormat(item.price),
    stock: item.stock,
    max_stock: item.max_stock,
    status: item.status,
    description: item.description,
    images: item.images ? [...item.images] : [],
    is_featured: Boolean(item.is_featured)
  }
  formModalOpen.value = true
}

const saveProduct = async () => {
  const errors: { name?: string; sku?: string; price?: string } = {}
  const cleanName = form.value.name.trim()
  const cleanSku = form.value.sku.trim()
  const numericPrice = parseCurrency(form.value.price) || 0

  if (!cleanName) errors.name = 'Product name is required'
  if (!cleanSku) {
    errors.sku = 'SKU is required'
  } else if (products.value.some(p => p.sku.toLowerCase() === cleanSku.toLowerCase() && p.id !== editingId.value)) {
    errors.sku = 'SKU already exists'
  }
  if (numericPrice <= 0) errors.price = 'Price must be greater than 0'

  formErrors.value = errors
  if (Object.keys(errors).length > 0) return

  submitting.value = true
  await new Promise(r => setTimeout(r, 350))

  const uploadedImages = Array.isArray(form.value.images)
    ? form.value.images.filter(Boolean)
    : form.value.images ? [form.value.images] : []

  const payload: Omit<Product, 'id'> = {
    name: cleanName,
    sku: cleanSku,
    category: form.value.category,
    brand: form.value.brand.trim() || 'Generic',
    variant: form.value.variant.trim() || 'Standard',
    warehouse: form.value.warehouse,
    price: numericPrice,
    stock: Math.max(0, Number(form.value.stock) || 0),
    max_stock: Math.max(1, Number(form.value.max_stock) || 50),
    status: form.value.status,
    description: form.value.description.trim() || 'No description provided.',
    images: uploadedImages,
    is_featured: form.value.is_featured
  }

  if (editingId.value) {
    const idx = products.value.findIndex(p => p.id === editingId.value)
    if (idx > -1) products.value[idx] = { id: editingId.value, ...payload }
    toast.success(`Updated "${payload.name}"`)
  } else {
    products.value.unshift({ id: Date.now(), ...payload })
    currentPage.value = 1
    toast.success(`Added "${payload.name}" to catalog`)
  }
  submitting.value = false
  formModalOpen.value = false
}

// Detail Modal & Delete
const detailModalOpen = ref(false)
const selectedProduct = ref<Product | null>(null)
const activeDetailImage = ref(0)

const openDetailModal = (item: Product) => {
  selectedProduct.value = item
  activeDetailImage.value = 0
  detailModalOpen.value = true
}

const detailModalActions = computed(() => {
  if (!selectedProduct.value) return []
  const item = selectedProduct.value
  return [
    {
      icon: 'pencil-edit-02',
      title: 'Edit Product',
      variant: 'secondary' as const,
      onClick: () => {
        detailModalOpen.value = false
        openEditModal(item)
      }
    },
    {
      icon: 'delete-02',
      title: 'Delete Product',
      variant: 'danger' as const,
      onClick: () => confirmDeleteProduct(item)
    }
  ]
})

const confirmDeleteProduct = async (item: Product) => {
  const confirmed = await ui.confirm({
    title: 'Delete Product',
    message: `Are you sure you want to delete "${item.name}" (${item.sku})? This action cannot be undone.`,
    textConfirm: 'Delete',
    textCancel: 'Cancel',
  })
  if (!confirmed) return
  products.value = products.value.filter(p => p.id !== item.id)
  detailModalOpen.value = false
  toast.success(`Deleted "${item.name}"`)
}

const handleBulkDelete = async (selected: Product[]) => {
  const confirmed = await ui.confirm({
    title: `Delete ${selected.length} Products`,
    message: `Are you sure you want to permanently remove ${selected.length} selected product(s) from the catalog?`,
    textCancel: `Delete ${selected.length} Items`,
    textConfirm: 'Cancel',
  })
  if (!confirmed) return
  const ids = new Set(selected.map(s => s.id))
  products.value = products.value.filter(p => !ids.has(p.id))
  toast.success(`Deleted ${selected.length} selected product(s)`)
}

// Quick Stock Adjustment Modal
const stockModalOpen = ref(false)
const stockTarget = ref<Product | null>(null)
const stockForm = ref({ type: 'in' as 'in' | 'out', qty: 5, note: '' })

const openStockModal = (item: Product) => {
  stockTarget.value = item
  stockForm.value = { type: 'in', qty: 5, note: '' }
  stockModalOpen.value = true
}

const applyStockAdjustment = () => {
  if (!stockTarget.value) return
  const delta = stockForm.value.type === 'in' ? stockForm.value.qty : -stockForm.value.qty
  const nextStock = Math.max(0, stockTarget.value.stock + delta)
  stockTarget.value.stock = nextStock
  if (nextStock / stockTarget.value.max_stock < 0.25) {
    stockTarget.value.status = 'Low Stock'
  } else if (stockTarget.value.status === 'Low Stock') {
    stockTarget.value.status = 'In Stock'
  }
  toast.success(`Updated stock for "${stockTarget.value.name}" to ${nextStock} pcs`)
  stockModalOpen.value = false
}

const getProductActions = (item: Product): DropdownItem[] => [
  { icon: 'view', label: 'View Details', onClick: () => openDetailModal(item) },
  { icon: 'pencil-edit-02', label: 'Edit Product', onClick: () => openEditModal(item) },
  { icon: 'package', label: 'Adjust Stock', onClick: () => openStockModal(item) },
  { icon: 'copy-01', label: 'Copy SKU', onClick: () => { copyToClipboard(item.sku); toast.success(`Copied ${item.sku}`) } },
  {},
  { icon: 'delete-02', label: 'Delete Product', danger: true, onClick: () => confirmDeleteProduct(item) }
]
</script>
