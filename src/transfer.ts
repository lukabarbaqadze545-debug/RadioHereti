type RequestTransfer = {
  version: 1
  engagement?: Snapshot
  request: Brief & { id: string; created: string; tariff: { name: string; daily: number } }
}

function exportRequest(order: Order): RequestTransfer {
  const { id, created, brand, goal, region, days, budget, channels, quote, advertiser, municipality } = order
  return {
    version: 1,
    request: { id, created, brand, advertiser, municipality, goal, region, days, budget, channels, tariff: { name: quote.name, daily: quote.daily } }
  }
}

function validateRequest(value: unknown): Order | undefined {
  const envelope = value as Partial<RequestTransfer> | null
  const item = envelope?.request
  if (envelope?.version !== 1 || !item || typeof item !== 'object') return
  const { id, created, brand, goal, region, days, budget, tariff, advertiser } = item
  const chosen = item.channels
  const integerWithin = (n: unknown, max: number) => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= max
  if (typeof id !== 'string' || !/^HR-(?:[0-9]{4}|[0-9A-Z]{8})$/.test(id)) return
  if (typeof created !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(created) || !Number.isFinite(Date.parse(created))) return
  if (!brandIds.includes(brand) || !goals.includes(goal) || !regions.includes(region)) return
  if (!integerWithin(days, 90) || !integerWithin(budget, 1000000)) return
  if (!Array.isArray(chosen) || !chosen.length || chosen.length > channels.length || new Set(chosen).size !== chosen.length || !chosen.every(channel => channels.includes(channel))) return
  if (!tariff || typeof tariff.name !== 'string' || !tariff.name.trim() || tariff.name.length > 60 || !integerWithin(tariff.daily, 10000)) return

  if (advertiser !== undefined && !Object.hasOwn(advertisers, advertiser)) return
  const brief: Brief = { brand, goal, region, days, budget, channels: chosen, advertiser }
  const key = chosen.length === 2 ? 'mix' : chosen[0]
  const quote = quoteFor(brief, { ...baseTariffs, [key]: { ...baseTariffs[key], name: tariff.name.trim(), daily: tariff.daily } })
  if (!quote.within) return
  return { ...brief, id, created, status: 'ახალი', quote }
}
