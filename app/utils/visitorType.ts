import type { VisitorType } from '~/types'

// Backend value -> name shown in the UI.
export const visitorTypeLabels: Record<VisitorType, string> = {
  customer: 'Customer',
  retailer: 'Retailer',
  trader: 'Trader',
  distributor: 'Distributor',
  premium_retailer: 'Premium Retailer'
}
