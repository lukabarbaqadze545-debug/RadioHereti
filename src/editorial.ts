const categories = {
  politics: 'პოლიტიკა', society: 'საზოგადოება', sport: 'სპორტი', music: 'მუსიკა',
  culture: 'კულტურა', pop: 'პოპკულტურა', region: 'რეგიონული ამბები', fun: 'გასართობი'
} as const
type Category = keyof typeof categories
type Article = { id: string; brand: BrandId; category: Category; title: string; image: string; body: string; published: boolean }

const featuredCategories: Record<BrandId, Category[]> = {
  hereti: ['region', 'society', 'region'], tbilisi: ['society', 'culture', 'music'],
  citrus: ['music', 'pop', 'culture'], relax: ['music', 'music', 'culture']
}
const extraArticles: Record<BrandId, [Category, string, string, string][]> = {
  hereti: [
    ['politics', 'როგორ იქმნება მუნიციპალიტეტის ბიუჯეტი?', 'studio', 'საბიუჯეტო განხილვის სცენარი წარმოიდგინე სოფლის გზის, სკოლისა და წყლის სისტემის მაგალითზე. დისკუსია იწყება კითხვით, რომელი საჭიროება უნდა დაფინანსდეს პირველად და ვინ უნდა იყოს გადაწყვეტილების მიღებაში ჩართული.\n\nინტერვიუს სავარჯიშო მკითხველს სთავაზობს, მოამზადოს კითხვები ადგილობრივი თვითმმართველობის წარმომადგენლისთვის.'],
    ['sport', 'სოფლის მოედანი', 'hereti', 'სპორტული რეპორტაჟის ესკიზი ადგილობრივი გუნდის ვარჯიშის ერთი დღისთვის. რეპორტაჟის თემებია ერთი მოედნის გაზიარება და ახალგაზრდების ჩართულობა.\n\nსიუჟეტის მეორე ნაწილი შეიძლება დაეთმოს მშობლების, მწვრთნელებისა და მოთამაშეების განსხვავებულ გამოცდილებას.'],
    ['culture', 'ოჯახური არქივის ხმები', 'vine', 'რა ინახება საოჯახო ფოტოალბომებში? რეგიონული ეთერისთვის შემოთავაზებული ფორმატი თითო ფოტოსა და მოგონებას მოკლე ხმოვან ისტორიად აქცევს.']
  ],
  tbilisi: [
    ['politics', 'ქალაქის ტრანსპორტის არჩევანი', 'tbilisi', 'ურბანული დისკუსიის ეს მონახაზი ადარებს ორი გამოგონილი უბნის საჭიროებებს. განხილვის მაგალითებია ავტობუსის სიხშირე, ფეხით გადაადგილება და უსაფრთხო გადასასვლელები.\n\nეს არის საჯარო დისკუსიის ფორმატის ნიმუში.'],
    ['sport', 'სირბილის ურბანული მარშრუტი', 'passage', 'ქალაქის ხმოვანი მარშრუტის ესკიზი ეძებს ადგილებს, სადაც მოძრაობასა და მოსმენას ერთად შეძლებ. მაგალითში წყნარი მონაკვეთები ხიდების და ხალხმრავალი ქუჩების ხმებს ენაცვლება.'],
    ['fun', 'შაბათის ქალაქური ქვიზი', 'passage', 'ქალაქის ამოსაცნობად ხშირად დეტალებიც კმარა. წამყვანი მონაცვლეობით კითხულობს აღწერასა და ხმოვან მინიშნებებს, მსმენელები კი პასუხს სთავაზობენ.']
  ],
  citrus: [
    ['pop', 'რატომ გვამახსოვრდება პოპჰიტი?', 'vinyl', 'მუსიკალური სელექციის ესკიზი უსმენს გამეორებულ მელოდიებს, მყარ რიტმსა და სიტყვებს, რომლებსაც ადვილად ვიმეორებთ.\n\nსცადე ერთი და იგივე სიმღერა სხვადასხვა გარემოში მოისმინო და დააკვირდე, რომელი ფრაგმენტი დაგამახსოვრდა.'],
    ['fun', 'სამი სიმღერა ერთი განწყობისთვის', 'citrus', 'აირჩიე სამი სხვადასხვა ტემპის სიმღერა ერთი თემისთვის. გადაცემაში მსმენელების არჩევანი სხვადასხვა ჟანრის გაცნობის საბაბი გახდება.'],
    ['sport', 'რიტმი მოძრაობისთვის', 'vinyl', 'მოძრაობისას მუსიკის არჩევის ფორმატი აერთიანებს დილის გასეირნების, მსუბუქი ვარჯიშისა და შესვენების მოსასმენ სიებს.']
  ],
  relax: [
    ['society', 'სად ვპოულობთ სიჩუმეს ქალაქში?', 'passage', 'დემო აუდიოდღიური გთავაზობს, ჩვეულ მარშრუტზე დააკვირდე ხმებს. როგორ განსხვავდება ქუჩის, სადარბაზოსა და ეზოს ბგერები?\n\nმოსმენის შემდეგ შეგიძლია ჩაინიშნო ერთი ხმა, რომელიც აქამდე შეუმჩნეველი გრჩებოდა.'],
    ['fun', 'ერთი წუთი გარემოს მოსასმენად', 'relax', 'აირჩიე ერთი ოთახი ან ეზო და ერთმანეთისგან გამოყავი ახლო და შორი ხმები. ამ მცირე ექსპერიმენტისთვის სპეციალური მოწყობილობა არ გჭირდება.']
  ]
}
const seedArticles: Article[] = brandIds.flatMap(brand => [
  ...brands[brand].cards.map((card, i) => ({
    id: brand + '-' + (i + 1), brand, category: featuredCategories[brand][i],
    title: card.title, image: card.image, body: card.description, published: true
  })),
  ...extraArticles[brand].map(([category, title, image, body], i) => ({ id: brand + '-' + (i + 4), brand, category, title, image, body, published: true }))
])
const articleHref = (article: Article) => '#' + article.brand + '/article/' + article.id
function articlesFor(brand: BrandId, published = true) {
  const overrides = editorialData().articles.filter(item => item.brand === brand)
  const merged = new Map(seedArticles.filter(item => item.brand === brand).map(item => [item.id, item]))
  for (const article of overrides) merged.set(article.id, article)
  return [...merged.values()].filter(item => !published || item.published)
}
