const brandIds = ['hereti', 'tbilisi', 'citrus', 'relax'] as const
type BrandId = typeof brandIds[number]
type Card = { title: string; label: string; image: string; description: string }
type Show = { time: string; title: string; description: string }
type Brand = {
  name: string; short: string; format: string; kicker: string; headline: string[]; intro: string
  section: string; cards: Card[]; shows: Show[]; weekend: Show[]; sound: string
}

const brands: Record<BrandId, Brand> = {
  hereti: {
    name: 'რადიო ჰერეთი', short: 'ჰერეთი', format: 'FM 102.8', kicker: 'ახალი ამბები რეგიონიდან',
    headline: ['რეგიონის ხმა', 'ყველგან ისმის.'],
    intro: 'ამბები კახეთიდან, საუბრები ადამიანებთან და დღის მთავარი თემები ერთ ეთერში.',
    section: 'დღის ამბები', sound: 'ჰერეთის მუსიკალური პაუზა',
    cards: [
      { title: 'ვენახიდან მარანამდე', label: 'კახეთი', image: 'vine', description: 'რა სამუშაო უძღვის წინ რთველს და როგორ იცვლება ვენახის მოვლა სეზონიდან სეზონამდე? ჰერეთის საველე რეპორტაჟის დემო წარმოგიდგენს თემებს, რომლებზეც ადგილობრივ მევენახეებთან შეიძლება საუბარი.' },
      { title: 'რას უსმენს რეგიონი?', label: 'რადიო და საზოგადოება', image: 'studio', description: 'ადგილობრივი რადიოს ეთერში მსმენელები ყოველდღიურ საკითხებს განიხილავენ. ამ სადემონსტრაციო ჩანაწერის თემებია რეგიონული კულტურა, საზოგადოებრივი ტრანსპორტი და მცირე ბიზნესის ამბები.' },
      { title: 'ერთი დღე კახეთში', label: 'მოგზაურობა', image: 'hereti', description: 'კახეთის სადემონსტრაციო მარშრუტი აერთიანებს სოფლის დილის ბაზარს, ვენახის ბილიკებსა და ადგილობრივ სახელოსნოს. დაგეგმეთ მოგზაურობა იმ თემების მიხედვით, რომლებიც ეთერში გაინტერესებთ.' }
    ],
    shows: [{ time: '08:00', title: 'დილის ჰერეთი', description: 'დილა რეგიონის ახალი ამბებით.' }, { time: '12:00', title: 'დღის მთავარი', description: 'ინტერვიუ დღის მნიშვნელოვან თემაზე.' }, { time: '17:00', title: 'რეგიონის ამბები', description: 'ადგილობრივი ისტორიები და რეპორტაჟები.' }, { time: '20:00', title: 'საღამოს ეთერი', description: 'საუბარი კულტურასა და მუსიკაზე.' }],
    weekend: [{ time: '10:00', title: 'შაბათ-კვირა ჰერეთზე', description: 'კვირის ამბები და მუსიკა.' }, { time: '15:00', title: 'კახეთის გზები', description: 'საუბარი მოგზაურობაზე.' }]
  },
  tbilisi: {
    name: 'რადიო თბილისი', short: 'თბილისი', format: 'FM · ვებრადიო', kicker: 'თბილისის ეთერი',
    headline: ['ქალაქს თავისი', 'რიტმი აქვს.'],
    intro: 'თბილისის ქუჩები, მუსიკა და ადამიანები, რომლებიც ქალაქის რიტმს ქმნიან.',
    section: 'ქალაქის დღიური', sound: 'თბილისის რიტმი',
    cards: [
      { title: 'თბილისი შებინდების შემდეგ', label: 'ურბანული ამბები', image: 'tbilisi', description: 'საღამოს ქალაქში განსხვავებული ხმები ისმის. ჩვენი სადემონსტრაციო მარშრუტი მიდის მდინარის სანაპიროდან ძველი თბილისის აღმართებამდე.' },
      { title: 'ქუჩები, რომლებსაც ვუსმენთ', label: 'ქალაქი', image: 'passage', description: 'როგორ გვამახსოვრდება ქუჩა ხმით? თბილისის ხმოვანი დღიურის საცდელი ეპიზოდი აერთიანებს ტრანსპორტის, ნაბიჯებისა და ქალაქის ფონურ ხმებს.' },
      { title: 'საღამოს სელექცია', label: 'მუსიკა', image: 'studio', description: 'საღამოს მუსიკალური გადაცემის საცდელი კონცეფცია აერთიანებს ელექტრონიკას, ჯაზსა და ინსტრუმენტულ ჩანაწერებს.' }
    ],
    shows: [{ time: '08:00', title: 'ქალაქი იღვიძებს', description: 'დღის ამბები და ქალაქის დილის მუსიკა.' }, { time: '13:00', title: 'თბილისის დღიური', description: 'საუბრები თბილისის კულტურაზე.' }, { time: '18:00', title: 'საღამოს მოძრაობა', description: 'ქალაქის ამბები გზაში.' }, { time: '22:00', title: 'ღამის სელექცია', description: 'ელექტრონული მუსიკის შერჩევა.' }],
    weekend: [{ time: '11:00', title: 'ქალაქის მარშრუტი', description: 'სად გავატაროთ შაბათ-კვირა.' }, { time: '20:00', title: 'გვიანი სეტები', description: 'ღამის მუსიკალური სელექცია.' }]
  },
  citrus: {
    name: 'ციტრუსი', short: 'ციტრუსი', format: 'ციფრული ეთერი', kicker: 'ციტრუსის მუსიკალური ეთერი',
    headline: ['დღეს ციტრუსის', 'გემო აქვს.'],
    intro: 'პოპი, ახალი მუსიკა და გადაცემები, რომლებიც დღეს ენერგიას შემატებს.',
    section: 'ციტრუსის სელექცია', sound: 'ციტრუსის მიქსი',
    cards: [
      { title: 'ახალი მუსიკის პარასკევი', label: 'პლეილისტი', image: 'vinyl', description: 'კვირის ახალი მუსიკის საცდელი სელექცია აერთიანებს ელექტრონულ პოპს, დისკოსა და დამოუკიდებელ არტისტებს.' },
      { title: 'დღის ენერგიული მიქსი', label: 'ეთერი', image: 'citrus', description: 'ციტრუსის დღის ფორმატი ცვლის ტემპს დილიდან საღამომდე. აქ შეგიძლიათ მოისმინოთ ციტრუსისთვის შექმნილი მოკლე დემო მიქსი.' },
      { title: 'ვინილის კვირა', label: 'კულტურა', image: 'studio', description: 'კვირის საცდელ ფორმატში წამყვანი ყვება, როგორ ცვლის მოსმენის გამოცდილებას ვინილის ჩანაწერი და როგორ შევადგინოთ პატარა კოლექცია.' }
    ],
    shows: [{ time: '09:00', title: 'ციტრუსის დილა', description: 'ენერგიული პოპი დღის დასაწყებად.' }, { time: '12:00', title: 'ახალი სელექცია', description: 'კვირის ახალი მუსიკა.' }, { time: '16:00', title: 'ციტრუსის მიქსი', description: 'პოპი და საცეკვაო რიტმები.' }, { time: '21:00', title: 'საღამოს სეტი', description: 'წამყვანის მუსიკალური არჩევანი.' }],
    weekend: [{ time: '11:00', title: 'ვინილის კვირა', description: 'ფირფიტების კოლექციიდან.' }, { time: '19:00', title: 'შაბათ-კვირის მიქსი', description: 'სელექცია მეგობრებისთვის.' }]
  },
  relax: {
    name: 'Relax Web Radio', short: 'Relax Web Radio', format: 'ვებრადიო', kicker: 'მშვიდი ონლაინ ეთერი',
    headline: ['დროა ტემპი', 'შეანელო.'],
    intro: 'რბილი ელექტრონიკა, გარემოს ხმები და მუსიკა მშვიდი მოსმენისთვის.',
    section: 'მოსასმენი ამბები', sound: 'წყნარი ტალღები',
    cards: [
      { title: 'წყნარი ტალღები', label: 'გარემოს ხმები', image: 'relax', description: 'წყლის თემაზე შექმნილი რბილი მუსიკალური კომპოზიცია. დემო ეთერში ხმოვანი ესკიზი მოკლე მარყუჟად უკრავს.' },
      { title: 'ფოკუსის საათი', label: 'სელექცია', image: 'passage', description: 'დაბალი ტემპის ინსტრუმენტული მუსიკის საცდელი სელექცია კითხვის, მუშაობის ან მშვიდი საღამოსთვის.' },
      { title: 'ნელა, საღამოსკენ', label: 'გადაცემა', image: 'vine', description: 'საღამოს მუსიკალური პროგრამის კონცეფცია ბუნების ხმებსა და რბილ აკუსტიკურ ბგერებს აერთიანებს.' }
    ],
    shows: [{ time: '07:00', title: 'რბილი დილა', description: 'მუსიკა მშვიდად გასაღვიძებლად.' }, { time: '11:00', title: 'ფოკუსის საათი', description: 'ინსტრუმენტული სელექცია სამუშაოდ.' }, { time: '18:00', title: 'წყნარი ტალღები', description: 'ატმოსფერული მუსიკა და გარემოს ხმები.' }, { time: '22:00', title: 'ღამის ჰორიზონტი', description: 'დაბალი ტემპის ღამის ეთერი.' }],
    weekend: [{ time: '10:00', title: 'ნელი დილა', description: 'რბილი კომპოზიციები დილისთვის.' }, { time: '21:00', title: 'სიჩუმის ზღვარზე', description: 'გარემოს ხმები და ატმოსფერული მუსიკა.' }]
  }
}

const regions = ['თბილისი', 'კახეთი', 'მთელი საქართველო'] as const
type Region = typeof regions[number]
const goals = ['ბრენდის ცნობადობა', 'ღონისძიების პოპულარიზაცია', 'გაყიდვების სტიმულირება'] as const
type Goal = typeof goals[number]
const channels = ['fm', 'digital'] as const
type Channel = typeof channels[number]
const channelLabels: Record<Channel, string> = { fm: 'FM ეთერი', digital: 'ციფრული არხები' }
const statuses = ['ახალი', 'განხილვაში', 'დადასტურებული', 'დასრულებული', 'გაუქმებული'] as const
type Status = typeof statuses[number]
const packageKeys = ['digital', 'fm', 'mix'] as const
type PackageKey = typeof packageKeys[number]
type Tariff = { name: string; daily: number; description: string }
const advertisers = {
  culture: 'სატესტო კულტურის სივრცე', market: 'სატესტო ადგილობრივი ბაზარი', studio: 'სატესტო შემოქმედებითი სტუდია'
} as const
type Advertiser = keyof typeof advertisers
type CampaignResults = { impressions: number; clicks: number; spots: number }
type Brief = { municipality?: Municipality; advertiser?: Advertiser; brand: BrandId; goal: Goal; region: Region; days: number; budget: number; channels: Channel[] }
type Quote = { key: PackageKey; name: string; cost: number; within: boolean; daily: number; regionFactor: number; goalFactor: number; fmBrands: BrandId[] }
type Order = Brief & { id: string; status: Status; created: string; confirmedOn?: string; results?: CampaignResults; quote: Quote }
type Placement = { id: string; orderId: string; brand: BrandId; channel: Channel; date: string; time: string }
type Partner = { id: string; name: string; region: Region; active: boolean }
type Demo = { orders: Order[]; tariffs: Record<PackageKey, Tariff>; placements: Placement[]; partners: Partner[] }

const localDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tbilisi', year: 'numeric', month: '2-digit', day: '2-digit' })
const months = ['იან', 'თებ', 'მარ', 'აპრ', 'მაი', 'ივნ', 'ივლ', 'აგვ', 'სექ', 'ოქტ', 'ნოე', 'დეკ']
const today = () => {
  const parts = localDate.formatToParts(new Date())
  return ['year', 'month', 'day'].map(part => parts.find(item => item.type === part)!.value).join('-')
}
const money = (value: number) => new Intl.NumberFormat('ka-GE').format(value) + ' ₾'
function fmtDate(s: string) {
  const parts = localDate.formatToParts(new Date(s))
  const month = Number(parts.find(part => part.type === 'month')?.value)
  const day = Number(parts.find(part => part.type === 'day')?.value)
  return `${day} ${months[month - 1]}`
}
const newId = (prefix: string) => prefix + '-' + (globalThis.crypto?.randomUUID?.() ?? (Date.now().toString(36) + Math.random().toString(36).slice(2))).replace(/-/g, '').slice(0, 8).toUpperCase()

const baseTariffs: Record<PackageKey, Tariff> = {
  digital: { name: 'ციფრული გაშვება', daily: 35, description: 'აუდიო განცხადება ვებეთერში და ბანერი სადგურის ვებსაიტზე.' },
  fm: { name: 'რეგიონის ეთერი', daily: 65, description: 'სარეკლამო აუდიო რგოლის განთავსება FM ეთერში.' },
  mix: { name: 'მრავალარხიანი კამპანია', daily: 85, description: 'FM ეთერი, ვებაუდიო და ბანერი სადგურის ვებსაიტზე.' }
}
const defaultBrief = (brand: BrandId): Brief => ({ brand, goal: goals[0], region: brand === 'hereti' ? regions[1] : regions[0], days: 7, budget: 900, channels: ['hereti', 'tbilisi'].includes(brand) ? ['fm', 'digital'] : ['digital'] })
function quoteFor(brief: Brief, tariffs: Demo['tariffs']): Quote {
  const key = brief.channels.length === 2 ? 'mix' : brief.channels[0]
  const tariff = tariffs[key]
  const regionFactor = brief.region === regions[2] ? 1.35 : brief.region === regions[1] ? .9 : 1
  const goalFactor = brief.goal === goals[1] ? 1.1 : brief.goal === goals[2] ? 1.15 : 1
  const cost = Math.round(tariff.daily * brief.days * regionFactor * goalFactor)
  const fmBrands: BrandId[] = !brief.channels.includes('fm') ? [] : brief.region === regions[1] ? ['hereti'] : brief.region === regions[0] ? ['tbilisi'] : ['hereti', 'tbilisi']
  return { key, name: tariff.name, cost, within: cost <= brief.budget, daily: tariff.daily, regionFactor, goalFactor, fmBrands }
}
function makeSeed(): Demo {
  const examples: { brand: BrandId; status: Status; days: number; goal: Goal }[] = [
    { brand: 'hereti', status: 'ახალი', days: 7, goal: goals[0] },
    { brand: 'tbilisi', status: 'განხილვაში', days: 14, goal: goals[1] },
    { brand: 'citrus', status: 'დადასტურებული', days: 7, goal: goals[2] },
    { brand: 'relax', status: 'დასრულებული', days: 14, goal: goals[0] },
    { brand: 'hereti', status: 'დადასტურებული', days: 14, goal: goals[2] },
    { brand: 'tbilisi', status: 'დადასტურებული', days: 9, goal: goals[0] },
    { brand: 'citrus', status: 'დასრულებული', days: 10, goal: goals[1] },
    { brand: 'hereti', status: 'დასრულებული', days: 11, goal: goals[1] },
    { brand: 'hereti', status: 'განხილვაში', days: 5, goal: goals[2] }
  ]
  const orders: Order[] = examples.map(({ brand, status, days, goal }, i) => {
    const brief = { ...defaultBrief(brand), days, goal, budget: 1500, advertiser: (['culture', 'market', 'studio'] as const)[i % 3] }
    const created = new Date()
    created.setDate(created.getDate() - i)
    return { ...brief, id: 'HR-' + (1009 - i), status, created: created.toISOString(), quote: quoteFor(brief, baseTariffs) }
  })
  return {
    orders, tariffs: structuredClone(baseTariffs),
    placements: [
      { id: 'PL-1001', orderId: 'HR-1007', brand: 'citrus', channel: 'digital', date: today(), time: '13:00' },
      { id: 'PL-1002', orderId: 'HR-1005', brand: 'hereti', channel: 'fm', date: today(), time: '10:30' },
      { id: 'PL-1003', orderId: 'HR-1004', brand: 'tbilisi', channel: 'fm', date: today(), time: '17:30' }
    ],
    partners: [{ id: 'PT-1001', name: 'კახეთის პარტნიორი A', region: regions[1], active: true }, { id: 'PT-1002', name: 'თბილისის პარტნიორი B', region: regions[0], active: false }]
  }
}

const storageKey = deployment.manager ? 'hereti-ads-manager:v1' : 'hereti-broadcast-demo:v1'
let memory: Demo | undefined
let storageAvailable = true
function loadDemo(): Demo {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) return JSON.parse(raw) as Demo
  } catch { storageAvailable = false }
  return memory ??= makeSeed()
}
function updateDemo(update: (draft: Demo) => void): Demo {
  const draft = structuredClone(loadDemo())
  update(draft)
  memory = draft
  try {
    localStorage.setItem(storageKey, JSON.stringify(draft))
    storageAvailable = true
  } catch { storageAvailable = false }
  return draft
}
