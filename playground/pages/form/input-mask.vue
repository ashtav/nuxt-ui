<template>
  <div class="space-y-12 pb-20">
    <!-- Header -->
    <div class="border-b border-theme-border pb-6">
      <div class="flex items-center gap-3 mb-2">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">FormInputMask</h1>
        <span class="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 font-mono">
          &lt;FormInputMask /&gt;
        </span>
      </div>
      <p class="text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
        Zero-dependency masked input supporting <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">pattern</code> masks (phone, card, postal code, IPv4), smart <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">date</code> / <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">time</code> range clamping, and <code class="text-xs bg-slate-100 dark:bg-theme-input px-1.5 py-0.5 rounded">number</code> formatting (money, decimals, and units).
      </p>
    </div>

    <!-- Section 1: Dates, Time & Phone Numbers -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <UiCard title="Dates" subtitle="Smart range clamping where days fit the month.">
        <div class="space-y-4">
          <FormInputMask v-model="dates.dmy" type="date" format="DD/MM/YYYY" show-mask label="Date" hint="DD/MM/YYYY" />
          <FormInputMask v-model="dates.iso" type="date" format="YYYY-MM-DD" show-mask label="ISO date" hint="YYYY-MM-DD" />
          <FormInputMask v-model="dates.us" type="date" format="MM/DD/YYYY" label="US date" hint="MM/DD/YYYY" />
          <FormInputMask v-model="dates.expiry" type="date" format="MM/YY" label="Card expiry" hint="MM/YY" />
        </div>
      </UiCard>

      <UiCard title="Time" subtitle="Hours stop at 23, minutes and seconds at 59.">
        <div class="space-y-4">
          <FormInputMask v-model="times.hm" type="time" format="HH:mm" show-mask label="Hour and minute" hint="HH:mm" />
          <FormInputMask v-model="times.hms" type="time" format="HH:mm:ss" show-mask label="With seconds" hint="HH:mm:ss" />
          <FormInputMask v-model="times.dt" type="date" format="DD/MM/YYYY HH:mm" show-mask label="Date and time" hint="DD/MM/YYYY HH:mm" />
          <FormInputMask v-model="times.ts" type="date" format="YYYY-MM-DD HH:mm:ss" label="Timestamp" hint="YYYY-MM-DD HH:mm:ss" />
        </div>
      </UiCard>

      <UiCard title="Phone numbers" subtitle="0 is a digit; literal characters are inserted automatically.">
        <div class="space-y-4">
          <FormInputMask v-model="phones.us" mask="(000) 000-0000" show-mask label="US" hint="(000) 000-0000" />
          <FormInputMask v-model="phones.id" mask="+62 000-0000-0000" show-mask label="Indonesia" hint="+62 000-0000-0000" />
          <FormInputMask v-model="phones.br" mask="(00) 00000-0000" label="Brazil" hint="(00) 00000-0000" />
          <FormInputMask v-model="phones.landline" mask="(00) 0000-0000" label="Landline with area code" hint="(00) 0000-0000" />
        </div>
      </UiCard>
    </div>

    <!-- Section 2: Payments, Postal Codes & Network -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <UiCard title="Payments" subtitle="Digit groups for cards, expiry, CVC, and IBAN.">
        <div class="space-y-4">
          <FormInputMask v-model="payments.card" mask="0000 0000 0000 0000" show-mask label="Card number" hint="0000 0000 0000 0000" />
          <FormInputMask v-model="payments.expiry" type="date" format="MM/YY" show-mask label="Expiry date" hint="MM/YY" />
          <FormInputMask v-model="payments.cvc" mask="000" show-mask label="Security code" hint="000" />
          <FormInputMask v-model="payments.iban" mask="aa00 0000 0000 0000 0000 0000 00" uppercase label="IBAN" hint="aa00 0000 0000 0000 0000 0000 00" />
        </div>
      </UiCard>

      <UiCard title="Postal codes and IDs" subtitle="Use 'a' for letters and '*' for alphanumeric.">
        <div class="space-y-4">
          <FormInputMask v-model="ids.zip" mask="00000" label="ZIP code (US / ID)" hint="00000" />
          <FormInputMask v-model="ids.npwp" mask="00.000.000.0-000.000" show-mask label="NPWP (ID)" hint="00.000.000.0-000.000" />
          <FormInputMask v-model="ids.uk" mask="**** ***" uppercase label="Postal code (UK)" hint="**** ***" />
          <FormInputMask v-model="ids.plate" mask="aa-0000" show-mask uppercase label="License plate" hint="aa-0000" />
        </div>
      </UiCard>

      <UiCard title="Network" subtitle="Numeric ranges keep every octet within 0..255.">
        <div class="space-y-4">
          <FormInputMask
            v-model="network.ipv4"
            mask="000.000.000.000"
            show-mask
            :ranges="ipv4Ranges"
            label="IPv4 address"
            hint="000.000.000.000, every part 0 to 255"
          />
          <FormInputMask
            v-model="network.cidr"
            mask="000.000.000.000/00"
            :ranges="[...ipv4Ranges, { from: 0, to: 32 }]"
            label="IPv4 with CIDR mask"
            hint="000.000.000.000/00"
          />
          <FormInputMask
            v-model="network.port"
            type="number"
            thousands-separator=""
            :min="0"
            :max="65535"
            label="Port"
            placeholder="8080"
            hint="Whole number, 0 to 65535"
          />
        </div>
      </UiCard>
    </div>

    <!-- Section 3: Numbers, Money & Units -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <UiCard title="Numbers" subtitle="Thousands grouping, custom radix, scale, and min/max.">
        <div class="space-y-4">
          <FormInputMask v-model="numbers.whole" type="number" thousands-separator=" " label="Whole number" hint="scale 0, thousands separated by space" />
          <FormInputMask v-model="numbers.decimal" type="number" thousands-separator=" " radix="," :scale="3" label="Decimal" hint="scale 3, comma as radix" />
          <FormInputMask v-model="numbers.range" type="number" thousands-separator=" " :min="-10000" :max="10000" label="Range" hint="-10 000 to 10 000" />
          <FormInputMask v-model="numbers.positive" type="number" :min="0" :scale="2" pad-fractional-zeros label="Positive only" hint="min 0 removes the minus sign" />
        </div>
      </UiCard>

      <UiCard title="Money" subtitle="Prefix or suffix currency with padFractionalZeros on blur.">
        <div class="space-y-4">
          <FormInputMask v-model="money.idr" type="number" prefix="Rp " thousands-separator="." :scale="0" :min="0" label="Indonesian Rupiah" hint="Rp 1.250.000" />
          <FormInputMask v-model="money.usd" type="number" prefix="$" thousands-separator="," radix="." :scale="2" pad-fractional-zeros :min="0" label="US dollars" hint="$1,234.50" />
          <FormInputMask v-model="money.eur" type="number" suffix=" €" thousands-separator=" " radix="," :scale="2" pad-fractional-zeros :min="0" label="Euro" hint="1 234,50 €" />
          <FormInputMask v-model="money.jpy" type="number" prefix="¥" thousands-separator="," :scale="0" :min="0" label="Whole yen" hint="¥1,234" />
        </div>
      </UiCard>

      <UiCard title="Units" subtitle="Numbers with unit suffixes and optional bounds.">
        <div class="space-y-4">
          <FormInputMask v-model="units.percent" type="number" suffix=" %" :min="0" :max="100" :scale="1" label="Percent" hint="0 to 100, one decimal place" />
          <FormInputMask v-model="units.temp" type="number" suffix=" °C" thousands-separator="" label="Temperature" hint="Can be below zero" />
          <FormInputMask v-model="units.weight" type="number" suffix=" kg" :scale="3" pad-fractional-zeros :min="0" label="Weight" hint="Three decimal places" />
          <FormInputMask v-model="units.distance" type="number" suffix=" km" thousands-separator="," :min="0" label="Distance" hint="Whole kilometres" />
        </div>
      </UiCard>
    </div>

    <DocCodeBlock :code="exampleCode" title="FormInputMask Usage" />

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
              <th class="px-4 py-3 font-bold">Prop / Event</th>
              <th class="px-4 py-3 font-bold">Type</th>
              <th class="px-4 py-3 font-bold">Default</th>
              <th class="px-4 py-3 font-bold">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-theme-border text-slate-700 dark:text-slate-300">
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">type</td><td class="px-4 py-3 font-mono text-slate-500">'pattern' | 'date' | 'time' | 'number'</td><td class="px-4 py-3 font-mono text-slate-500">'pattern'</td><td class="px-4 py-3">Masking engine mode.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">mask</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">''</td><td class="px-4 py-3">Pattern using <code class="font-mono">0</code> (digit), <code class="font-mono">a</code> (letter), <code class="font-mono">*</code> (alphanumeric).</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">format</td><td class="px-4 py-3 font-mono text-slate-500">string</td><td class="px-4 py-3 font-mono text-slate-500">'DD/MM/YYYY'</td><td class="px-4 py-3">Date/time format string when <code class="font-mono">type="date"</code> or <code class="font-mono">type="time"</code>.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">showMask / slotChar</td><td class="px-4 py-3 font-mono text-slate-500">boolean / string</td><td class="px-4 py-3 font-mono text-slate-500">false / '_'</td><td class="px-4 py-3">Displays remaining guide slots (e.g. <code class="font-mono">__/__/____</code>) while typing.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">ranges / uppercase</td><td class="px-4 py-3 font-mono text-slate-500">MaskNumericRange[] / boolean</td><td class="px-4 py-3 font-mono text-slate-500">[] / false</td><td class="px-4 py-3">Clamps numeric groups in pattern mode (e.g. IPv4 0–255) or uppercases letters.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">thousandsSeparator / radix / scale / padFractionalZeros</td><td class="px-4 py-3 font-mono text-slate-500">string / string / number / boolean</td><td class="px-4 py-3 font-mono text-slate-500">',' / '.' / 0 / false</td><td class="px-4 py-3">Number &amp; currency formatting options when <code class="font-mono">type="number"</code>.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">prefix / suffix / min / max</td><td class="px-4 py-3 font-mono text-slate-500">string / string / number / number</td><td class="px-4 py-3 font-mono text-slate-500">'' / '' / undefined</td><td class="px-4 py-3">Currency/unit prefix &amp; suffix and numeric bounds.</td></tr>
            <tr><td class="px-4 py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">@update:unmasked / @complete</td><td class="px-4 py-3 font-mono text-slate-500">events</td><td class="px-4 py-3 font-mono text-slate-500">-</td><td class="px-4 py-3">Emits raw unmasked value and fires when a pattern mask is completely filled.</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'

definePageMeta({ title: 'FormInputMask Showcase' })

const ipv4Ranges = [
  { from: 0, to: 255 },
  { from: 0, to: 255 },
  { from: 0, to: 255 },
  { from: 0, to: 255 }
]

const dates = reactive({ dmy: '', iso: '', us: '', expiry: '' })
const times = reactive({ hm: '', hms: '', dt: '', ts: '' })
const phones = reactive({ us: '', id: '', br: '', landline: '' })
const payments = reactive({ card: '', expiry: '', cvc: '', iban: '' })
const ids = reactive({ zip: '', npwp: '', uk: '', plate: '' })
const network = reactive({ ipv4: '', cidr: '', port: '8080' })
const numbers = reactive({ whole: '1 234 567', decimal: '1 234,567', range: '0', positive: '0.00' })
const money = reactive({ idr: 'Rp 1.250.000', usd: '$1,234.50', eur: '0,00 €', jpy: '¥0' })
const units = reactive({ percent: '100 %', temp: '24 °C', weight: '0.000 kg', distance: '0 km' })

const exampleCode = `<!-- Date / Time -->
<FormInputMask v-model="date" type="date" format="DD/MM/YYYY" show-mask label="Date" />
<FormInputMask v-model="time" type="time" format="HH:mm:ss" show-mask label="Time" />

<!-- Pattern & Ranges -->
<FormInputMask v-model="card" mask="0000 0000 0000 0000" show-mask label="Card Number" />
<FormInputMask v-model="ipv4" mask="000.000.000.000" :ranges="[{ from: 0, to: 255 }, ...]" label="IPv4" />

<!-- Money & Units -->
<FormInputMask v-model="usd" type="number" prefix="$" :scale="2" pad-fractional-zeros :min="0" label="USD" />
<FormInputMask v-model="pct" type="number" suffix=" %" :min="0" :max="100" :scale="1" label="Percent" />`
</script>

