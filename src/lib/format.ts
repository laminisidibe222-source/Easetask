const DATE_LONG = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const DATE_SHORT = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const MONEY = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const DECIMAL = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })

const toDate = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`)

export const fmtDate = (iso: string) => DATE_LONG.format(toDate(iso))
export const fmtShortDate = (iso: string) => DATE_SHORT.format(toDate(iso))

export const money = (value: number) => `${MONEY.format(Math.round(value))} FCFA`
export const moneyShort = (value: number) => {
  if (Math.abs(value) >= 1_000_000) return `${DECIMAL.format(value / 1_000_000)} M FCFA`
  if (Math.abs(value) >= 1_000) return `${MONEY.format(Math.round(value / 1000))} k FCFA`
  return `${MONEY.format(value)} FCFA`
}

export const num = (value: number) => DECIMAL.format(value)

export const harvestLabel = (days: number) => {
  if (days > 0) return `dans ${days} j`
  if (days === 0) return "aujourd'hui"
  return `il y a ${Math.abs(days)} j`
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

export const todayIso = () => new Date().toISOString().slice(0, 10)
