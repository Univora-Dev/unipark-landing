<script setup lang="ts">
import ReceiptPreview from '~/components/checks/ReceiptPreview.vue'
import { getSampleCheck } from '~/data/sampleChecks'

definePageMeta({
  layout: false
})

const route = useRoute()
const check = getSampleCheck(
  String(route.params.type ?? ''),
  String(route.params.uuid ?? '')
)

if (!check) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Sample check not found'
  })
}

useHead({
  title: `${check.title} | UniPark demo`
})
</script>

<template>
  <ReceiptPreview :check="check" />
</template>
