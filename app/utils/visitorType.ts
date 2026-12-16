import type { VisitorType } from '~/types'

// Backend value -> name shown in the UI.
export const visitorTypeLabels: Record<VisitorType, string> = {
  consumer: 'Consumer',
  consultant: 'Consultant',
  retailer: 'Retailer',
  project_partner: 'Project Partner',
  industrial_partner: 'Industrial Partner'
}
