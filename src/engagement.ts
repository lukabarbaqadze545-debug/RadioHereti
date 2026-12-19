const activities = {
  hereti: { question: 'რომელი სამუშაო უძღვის წინ რთველს?', answers: ['გასხვლა და ვენახის მოვლა', 'ღვინის ბოთლებში ჩამოსხმა', 'მოსავლის დაწურვა'], correct: 0, reason: 'ვენახის მოვლა და გასხვლა მოსავლის აღებამდე ხდება.', poll: 'რომელ თემას მოუსმენდი ეთერში?', choices: ['სოფლის ამბები', 'ადგილობრივი კულტურა', 'სპორტული ამბები'] },
  tbilisi: { question: 'რომელი მდინარე კვეთს თბილისს?', answers: ['რიონი', 'მტკვარი', 'ალაზანი'], correct: 1, reason: 'თბილისს მტკვარი კვეთს.', poll: 'რა მოვისმინოთ ქალაქის დღიურში?', choices: ['უბნების ისტორიები', 'ქალაქის ხმები', 'კონცერტები'] },
  citrus: { question: 'რას ნიშნავს BPM მუსიკაში?', answers: ['ნოტებს ოქტავაში', 'ტრეკის ხანგრძლივობას', 'დარტყმებს წუთში'], correct: 2, reason: 'BPM წუთში დარტყმების რაოდენობას, ანუ ტემპს ასახავს.', poll: 'რა მოუხდება ციტრუსის შემდეგ მიქსს?', choices: ['პოპი', 'დისკო', 'ელექტრონიკა'] },
  relax: { question: 'რომელი ხმა გამოდგება წყლის თემაზე აუდიოესკიზისთვის?', answers: ['ტალღები', 'მატარებლის სიგნალი', 'კლავიატურის ხმა'], correct: 0, reason: 'ტალღების ხმა წყლის თემას პირდაპირ უკავშირდება.', poll: 'რის მოსმენას ამჯობინებ მშვიდ ეთერში?', choices: ['წყლის ხმები', 'რბილი ელექტრონიკა', 'აკუსტიკური მუსიკა'] }
} satisfies Record<BrandId, { question: string; answers: string[]; correct: number; reason: string; poll: string; choices: string[] }>

type Activity = { views: Record<string, number>; plays: number; quiz?: number; vote?: number }
type Snapshot = { brand: BrandId; views: number; plays: number; quizzes: number; votes: number }
type EditorialState = { activity: Partial<Record<BrandId, Activity>>; articles: Article[]; snapshots: Partial<Record<BrandId, Snapshot>> }
const editorialKey = 'hereti-editorial:v1:' + (deployment.manager ? 'manager' : 'station')
let editorialMemory: EditorialState = { activity: {}, articles: [], snapshots: {} }
function editorialData(): EditorialState {
  try { return JSON.parse(localStorage.getItem(editorialKey) ?? 'null') ?? editorialMemory }
  catch { return editorialMemory }
}
function updateEditorial(update: (state: EditorialState) => void) {
  const state = editorialData()
  update(state)
  editorialMemory = state
  try { localStorage.setItem(editorialKey, JSON.stringify(state)) } catch { /* Session-memory fallback. */ }
}
function activityFor(brand: BrandId): Activity {
  return editorialData().activity[brand] ?? { views: {}, plays: 0 }
}
function recordActivity(brand: BrandId, update: (entry: Activity) => void) {
  updateEditorial(state => {
    state.activity[brand] ??= { views: {}, plays: 0 }
    update(state.activity[brand]!)
  })
}
function snapshotFor(brand: BrandId): Snapshot {
  const activity = activityFor(brand)
  return { brand, views: Object.values(activity.views).reduce((a, b) => a + b, 0), plays: activity.plays, quizzes: Number(activity.quiz !== undefined), votes: Number(activity.vote !== undefined) }
}
function acceptSnapshot(value: unknown) {
  const data = value as Partial<Snapshot> | null
  if (!data?.brand || !brandIds.includes(data.brand)) return
  const { brand, views, plays, quizzes, votes } = data
  const isCount = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 1000000
  if (!isCount(views) || !isCount(plays) || !isCount(quizzes) || !isCount(votes) || quizzes > 1 || votes > 1) return
  updateEditorial(state => { state.snapshots[brand] = { brand, views, plays, quizzes, votes } })
}
function transferArticle(value: unknown): Article | undefined {
  const item = value as Partial<Article> | null
  if (!item?.brand || !brandIds.includes(item.brand) || !item.category || !Object.hasOwn(categories, item.category)) return
  const { id, brand, category, title, body, image, published } = item
  if (typeof id !== 'string' || !new RegExp('^' + brand + '-(?:[1-9]|[0-9a-z]{8})$').test(id)) return
  if (typeof title !== 'string' || !title.trim() || title.length > 90 || typeof body !== 'string' || !body.trim() || body.length > 1600) return
  if (!image || ![brand, ...brands[brand].cards.map(card => card.image), ...extraArticles[brand].map(item => item[3])].includes(image) || typeof published !== 'boolean') return
  return { id, brand, category, title: title.trim(), body: body.trim(), image, published }
}
function saveArticle(article: Article) {
  updateEditorial(state => {
    const existing = state.articles.findIndex(item => item.id === article.id)
    if (existing >= 0) state.articles[existing] = article
    else state.articles.unshift(article)
  })
}
