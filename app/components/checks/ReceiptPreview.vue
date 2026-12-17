<script setup lang="ts">
import type { SampleCheck } from '~/data/sampleChecks'
import { SAMPLE_CHECK_PRODUCT } from '~/data/sampleChecks'
import QRCode from 'qrcode'

const props = defineProps<{
  check: SampleCheck
}>()

const detailsExpanded = ref(true)
const statusMessage = ref('')
const qrCodeCanvas = ref<HTMLCanvasElement | null>(null)

watch([detailsExpanded, () => props.check.type], async () => {
  await nextTick()
  await renderQrCode()
}, { immediate: true })

const formatAmount = (amount: number) => new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
}).format(amount)

const isSaleCheck = computed(() =>
  props.check.type === 'sale' || props.check.type === 'refund-sale'
)
const isCreditLike = computed(() =>
  props.check.type === 'credit' || props.check.type === 'refund-credit'
)
const isAvansLike = computed(() =>
  props.check.type === 'avans' || props.check.type === 'refund-avans'
)
const saleReceiptName = 'Комиссия сервиса ECW, шт'
const creditReceiptName = 'Погашение кредита, шт'
const itemPrice = computed(() => {
  if (isSaleCheck.value) return 3000
  if (isCreditLike.value) return 10000
  return SAMPLE_CHECK_PRODUCT.price
})
const cashTotal = computed(() => isSaleCheck.value ? 0 : SAMPLE_CHECK_PRODUCT.cashTotal)
const cardTotal = computed(() => {
  if (isSaleCheck.value) return 3000
  if (isCreditLike.value) return 10000
  return SAMPLE_CHECK_PRODUCT.cardTotal
})
const totalPayment = computed(() => cashTotal.value + cardTotal.value)

const renderQrCode = async () => {
  if (!qrCodeCanvas.value) return

  try {
    await QRCode.toCanvas(qrCodeCanvas.value, window.location.href, {
      width: 172,
      margin: 0,
      errorCorrectionLevel: 'M'
    })
  } catch (error) {
    console.error('Chek QR-kodini yaratib bo‘lmadi:', error)
    statusMessage.value = 'QR-kodni yaratib bo‘lmadi.'
  }
}

const shareCheck = async () => {
  const url = window.location.href
  const shareData = { title: props.check.title, url }

  try {
    if (navigator.share) {
      await navigator.share(shareData)
      return
    }

    if (!navigator.clipboard?.writeText) {
      throw new Error('Ushbu brauzer havolani ulashishni qo‘llab-quvvatlamaydi.')
    }

    await navigator.clipboard.writeText(url)
    statusMessage.value = 'Havola nusxalandi.'
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return

    console.error('Chek havolasini ulashib bo‘lmadi:', error)
    statusMessage.value = 'Havolani ulashib bo‘lmadi. Qayta urinib ko‘ring.'
  }
}

const downloadPdf = () => {
  window.print()
}
</script>

<template>
  <main class="receipt-page">
    <section class="receipt-card" aria-label="Namuna chek ko‘rinishi">
      <div class="receipt-actions" data-pdf-ignore="true">
        <button
          type="button"
          class="action-button"
          aria-label="PDF sifatida saqlash"
          title="PDF sifatida saqlash"
          @click="downloadPdf"
        >
          <Icon name="lucide:download" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="action-button"
          aria-label="Chek havolasini ulashish"
          title="Chek havolasini ulashish"
          @click="shareCheck"
        >
          <Icon name="lucide:share-2" aria-hidden="true" />
        </button>
      </div>

      <div class="receipt-body">
        <div
          class="receipt-badge"
          :class="{
            'sale-badge': isSaleCheck,
            'refund-avans-badge': check.type === 'refund-avans'
          }"
        >
          {{ check.title }}
          <span v-if="isSaleCheck" class="receipt-badge-subtitle">0</span>
        </div>
        <div class="receipt-metadata">
          <p class="receipt-id">EZ000000001223</p>
          <p class="receipt-meta">Chek raqami: {{ check.checkNumber }}</p>
          <p class="receipt-meta">{{ check.date }}</p>
        </div>

        <div class="toggle-wrap" data-pdf-ignore="true">
          <button
            type="button"
            class="details-toggle"
            :aria-expanded="detailsExpanded"
            @click="detailsExpanded = !detailsExpanded"
          >
            <Icon
              :name="detailsExpanded ? 'lucide:chevron-down' : 'lucide:chevron-up'"
              aria-hidden="true"
            />
            {{ detailsExpanded ? 'Soddalashtirilgan' : 'Batafsil' }}
          </button>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nomi</th>
                <th class="quantity-cell">Soni</th>
                <th class="price-cell">Narxi</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  {{ isSaleCheck ? saleReceiptName : isCreditLike ? creditReceiptName : isAvansLike ? 'Пополнение баланса ECW, шт' : SAMPLE_CHECK_PRODUCT.receiptName }}
                </td>
                <td class="quantity-cell">{{ SAMPLE_CHECK_PRODUCT.quantity }}</td>
                <td class="price-cell">{{ formatAmount(itemPrice) }}</td>
              </tr>
              <template v-if="detailsExpanded">
                <tr class="detail-row">
                  <td>QQS qiymati</td>
                  <td colspan="2">0</td>
                </tr>
                <tr class="detail-row">
                  <td>QQS foizi</td>
                  <td colspan="2">0 %</td>
                </tr>
                <tr class="detail-row">
                  <td>Chegirma/Boshqa</td>
                  <td colspan="2">0/0</td>
                </tr>
                <tr class="detail-row">
                  <td>Shtrix kodi</td>
                  <td colspan="2">—</td>
                </tr>
                <tr class="detail-row">
                  <td>MXIK kodi</td>
                  <td colspan="2">{{ SAMPLE_CHECK_PRODUCT.code }}</td>
                </tr>
                <tr class="detail-row">
                  <td>MXIK nomi</td>
                  <td colspan="2" class="long-value">{{ SAMPLE_CHECK_PRODUCT.name }}</td>
                </tr>
                <tr class="detail-row">
                  <td>O‘lchov birligi</td>
                  <td colspan="2">хизмат (сўм)</td>
                </tr>
                <tr class="detail-row">
                  <td>Markirovka kodi</td>
                  <td colspan="2">—</td>
                </tr>
                <tr class="detail-row last-detail-row">
                  <td>Komitent STIR/JSHSHIR</td>
                  <td colspan="2">{{ SAMPLE_CHECK_PRODUCT.companyTin }}</td>
                </tr>
              </template>
              <tr class="summary-row">
                <td colspan="2">
                  {{ check.isRefund && !['refund-avans', 'refund-credit', 'refund-sale'].includes(check.type) ? 'Naqd pul qaytarildi' : 'Naqd pul' }}
                </td>
                <td>{{ formatAmount(cashTotal) }}</td>
              </tr>
              <tr class="summary-row">
                <td colspan="2">
                  {{ check.isRefund && !['refund-avans', 'refund-credit', 'refund-sale'].includes(check.type) ? 'Karta orqali qaytarildi' : 'Bank kartalari' }}
                </td>
                <td>{{ formatAmount(cardTotal) }}</td>
              </tr>
              <tr class="summary-row total-row">
                <td colspan="2">
                  {{ check.isRefund && !['refund-avans', 'refund-credit', 'refund-sale'].includes(check.type) ? 'Jami qaytarildi' : "Jami to'lov" }}
                </td>
                <td>{{ formatAmount(totalPayment) }}</td>
              </tr>
              <tr v-if="detailsExpanded" class="summary-row">
                <td colspan="2">Umumiy QQS qiymati</td>
                <td>0.00</td>
              </tr>
              <tr class="summary-row fiscal-row">
                <td colspan="2">Fiskal belgi</td>
                <td>{{ check.isAdvanceOrCredit ? '' : check.fiscalSign }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p v-if="check.isAdvanceOrCredit" class="receipt-notice">
          To'lovning bo'nak, bo'lib to'lash, kredit turlari bo'yicha shakllantirilgan cheklarda
          QR-kod va fiskal belgi mavjud bo'lmaydi va xarid summasining 1 foizi (cashback)
          xaridorga qaytarilmaydi.
        </p>
        <div
          v-if="check.type === 'sale' || check.type === 'refund-sale' || !detailsExpanded"
          class="qr-code-wrap"
          aria-label="Namuna chek havolasi uchun QR-kod"
        >
          <canvas ref="qrCodeCanvas" class="qr-code" />
        </div>
        <p v-if="statusMessage" class="status-message" role="status" aria-live="polite">
          {{ statusMessage }}
        </p>
      </div>
    </section>
  </main>
</template>

<style scoped>
.receipt-page {
  min-height: 100vh;
  padding: 34px 16px 48px;
  background: #f5f6f7;
  color: #111827;
  font-family: Arial, Helvetica, sans-serif;
}

.receipt-card {
  width: min(100%, 774px);
  margin: 0 auto;
  overflow: hidden;
  border-radius: 16px;
  background: #fffdfa;
  box-shadow: 0 10px 32px rgb(0 0 0 / 10%);
}

.receipt-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  min-height: 51px;
  padding: 8px 12px;
  border-bottom: 1px solid #e5e7eb;
  background: #f8f9fa;
}

.action-button {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border: 1px solid #d8dde5;
  border-radius: 50%;
  background: #fff;
  color: #4b5563;
  cursor: pointer;
}

.action-button:hover {
  background: #f3f4f6;
}

.action-button :deep(svg) {
  width: 20px;
  height: 20px;
}

.receipt-body {
  padding: 20px 21px 18px;
}

.receipt-badge {
  width: min(246px, 100%);
  height: 35px;
  margin: 0 auto 2px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: #fff3dc;
  color: #f06c00;
  font-size: 20px;
  font-weight: 500;
  line-height: 1;
  text-align: center;
}

.receipt-badge.sale-badge {
  height: 54px;
  flex-direction: column;
  gap: 1px;
  background: transparent;
  border-radius: 0;
  color: #64748b;
  font-size: 14px;
}

.receipt-badge.refund-avans-badge {
  width: min(390px, 100%);
  white-space: nowrap;
  font-size: clamp(14px, 4vw, 20px);
}

.receipt-badge-subtitle {
  color: #64748b;
  font-size: 13px;
}

.receipt-metadata {
  margin-top: 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.15;
}

.receipt-id,
.receipt-meta {
  margin: 0;
}

.toggle-wrap {
  display: flex;
  justify-content: center;
  height: 0;
  margin: 24px 0 22px;
  border-top: 2px dotted #e5e7eb;
}

.details-toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  margin-top: -16px;
  padding: 0 13px;
  border: 1px solid #d8dde5;
  border-radius: 999px;
  background: #fff;
  color: #3974ee;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
  box-shadow: 0 1px 2px rgb(0 0 0 / 4%);
}

.details-toggle :deep(svg) {
  width: 16px;
  height: 16px;
}

.table-wrap {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 15px;
}

th,
td {
  padding: 3px 0;
  text-align: left;
  vertical-align: top;
}

th {
  font-weight: 400;
  padding-bottom: 7px;
  border-bottom: 1px solid #d6d3d1;
  text-align: center;
}

th:first-child,
td:first-child {
  width: 58%;
}

.quantity-cell {
  width: 14%;
  text-align: center;
  white-space: nowrap;
}

.price-cell {
  width: 28%;
  text-align: right;
  font-weight: 700;
  white-space: nowrap;
}

th.price-cell {
  font-weight: 400;
  text-align: center;
}

tbody tr:first-child td {
  color: #64748b;
}

tbody tr:first-child .price-cell {
  color: #111827;
}

.detail-row {
  color: #64748b;
  font-size: 13px;
}

.detail-row td:last-child {
  text-align: right;
}

.long-value {
  max-width: 310px;
  margin-left: auto;
  overflow-wrap: anywhere;
}

.summary-row {
  color: #64748b;
}

.last-detail-row td {
  border-bottom: 1px dashed #6b7280;
}

.summary-row td {
  padding-top: 1px;
  padding-bottom: 1px;
}

.summary-row td:last-child {
  text-align: right;
  white-space: nowrap;
}

.total-row td {
  padding-top: 2px;
  padding-bottom: 4px;
  color: #111827;
  font-size: 20px;
  font-weight: 700;
}

.fiscal-row td {
  padding-bottom: 6px;
  border-bottom: 1px dashed #6b7280;
}

.receipt-notice {
  margin: 10px 0 0;
  padding: 9px 14px;
  border-radius: 7px;
  background: #fff0ef;
  color: #ef7771;
  font-size: 13px;
  line-height: 1.35;
  text-align: center;
}

.qr-code-wrap {
  display: flex;
  justify-content: center;
  padding: 14px 0 0;
}

.qr-code {
  width: 172px;
  height: 172px;
}

.status-message {
  margin: 12px 0 0;
  color: #166534;
  font-size: 13px;
  text-align: center;
}

@media (max-width: 480px) {
  .receipt-body {
    padding: 18px 12px 16px;
  }

  table {
    font-size: 13px;
  }

  th,
  td {
    padding: 3px 2px;
  }

  .receipt-badge {
    font-size: 18px;
  }

  .total-row td {
    font-size: 18px;
  }
}

@media print {
  .receipt-page {
    min-height: 0;
    padding: 0;
    background: #fff;
  }

  .receipt-card {
    width: 100%;
    max-width: none;
    box-shadow: none;
  }

  .receipt-actions,
  .toggle-wrap,
  .status-message {
    display: none !important;
  }

}
</style>
