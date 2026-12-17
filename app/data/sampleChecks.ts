export type SampleCheckType =
  | 'sale'
  | 'avans'
  | 'credit'
  | 'refund-sale'
  | 'refund-avans'
  | 'refund-credit'

export interface SampleCheck {
  type: SampleCheckType
  uuid: string
  title: string
  checkNumber: number
  date: string
  fiscalSign: string
  isRefund: boolean
  isAdvanceOrCredit: boolean
}

export const SAMPLE_CHECKS = [
  {
    type: 'sale',
    uuid: '5e5b7d30-9e7a-4b2c-8f31-000000000001',
    title: 'Savdo cheki/Sotuv',
    checkNumber: 2,
    date: '17.12.2026 11:23:50',
    fiscalSign: '',
    isRefund: false,
    isAdvanceOrCredit: false
  },
  {
    type: 'avans',
    uuid: '5e5b7d30-9e7a-4b2c-8f31-000000000002',
    title: 'Bo‘nak (Avans) chek',
    checkNumber: 3,
    date: '17.12.2026 11:25:02',
    fiscalSign: '035851005173',
    isRefund: false,
    isAdvanceOrCredit: true
  },
  {
    type: 'credit',
    uuid: '5e5b7d30-9e7a-4b2c-8f31-000000000003',
    title: 'Kredit cheki',
    checkNumber: 5,
    date: '17.12.2026 11:26:45',
    fiscalSign: '',
    isRefund: false,
    isAdvanceOrCredit: true
  },
  {
    type: 'refund-sale',
    uuid: '5e5b7d30-9e7a-4b2c-8f31-000000000004',
    title: 'Savdo cheki/Qaytarish',
    checkNumber: 7,
    date: '17.12.2026 11:27:29',
    fiscalSign: '',
    isRefund: true,
    isAdvanceOrCredit: false
  },
  {
    type: 'refund-avans',
    uuid: '5e5b7d30-9e7a-4b2c-8f31-000000000005',
    title: 'Bo‘nak (Avans) chek/Qaytarish',
    checkNumber: 8,
    date: '17.12.2026 11:28:49',
    fiscalSign: '513183106483',
    isRefund: true,
    isAdvanceOrCredit: true
  },
  {
    type: 'refund-credit',
    uuid: '5e5b7d30-9e7a-4b2c-8f31-000000000006',
    title: 'Kredit cheki/Qaytarish',
    checkNumber: 9,
    date: '17.12.2026 11:30:06',
    fiscalSign: '593712182585',
    isRefund: true,
    isAdvanceOrCredit: true
  }
] as const satisfies readonly SampleCheck[]

export const SAMPLE_CHECK_PRODUCT = {
  receiptName: 'Пополнение баланса ECW, шт',
  name: 'Axborot va boshqaruv tizimlari va har qanday platformalar uchun dasturiy taminotni loyihalashtirish, ularning alohida bosqichlarini amalga oshirish, ishlab chiqish, joriy etish va/yoki realizatsiya qilish (sotish) xizmatlari',
  code: '10305001001000000',
  companyTin: '310256941',
  quantity: 1,
  price: 50000,
  cashTotal: 0,
  cardTotal: 50000
}

export function getSampleCheck(type: string, uuid: string) {
  return SAMPLE_CHECKS.find(check => check.type === type && check.uuid === uuid)
}
