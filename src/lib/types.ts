export interface User {
  id: string
  name: string
  email: string
}

export type DbMode = 'neon' | 'memory'

export interface CropInfo {
  key: string
  label: string
  emoji: string
  cycleDays: number
  yieldPerHa: number
  pricePerKg: number
  irrigation: 'pluvial' | 'irrigue' | 'mixte'
  season: string
  equipment: string[]
}

export interface PlanInput {
  name: string
  crop: string
  plot: string
  region: string
  soil: string
  irrigation: string
  areaHa: number
  plantingDate: string
  budget: number
  workers: number
  notes: string
}

export interface NeedItem {
  category: 'Semences' | 'Engrais' | 'Protection' | 'Main-d’œuvre' | 'Matériel' | 'Logistique'
  item: string
  quantity: number
  unit: string
  unitCost: number
  total: number
}

export interface TimelineStep {
  key: string
  label: string
  date: string
  dayOffset: number
  durationDays: number
  description: string
}

export interface ComputedPlan {
  crop: {
    key: string
    label: string
    emoji: string
    cycleDays: number
    season: string
    pricePerKg: number
    yieldPerHa: number
  }
  input: PlanInput
  harvestDate: string
  harvestWindow: { from: string; to: string }
  daysToHarvest: number
  timeline: TimelineStep[]
  needs: NeedItem[]
  budget: {
    seeds: number
    fertilizer: number
    protection: number
    labour: number
    equipment: number
    logistics: number
    total: number
    revenue: number
    margin: number
    roi: number
    declared: number
    gap: number
  }
  yieldEstimate: { tonnes: number; bags: number; pricePerKg: number }
  recommendations: string[]
  alerts: string[]
}

export interface PlanRow {
  id: string
  name: string
  crop: string
  plot: string
  region: string
  soil: string
  irrigation: string
  area_ha: number
  planting_date: string
  budget: number
  workers: number
  notes: string
  created_at: string
}

export interface PlanSummary {
  cropLabel: string
  emoji: string
  harvestDate: string
  daysToHarvest: number
  totalCost: number
  revenue: number
  margin: number
  tonnes: number
  alerts: number
}

export interface PlanWithSummary extends PlanRow {
  summary: PlanSummary
}
