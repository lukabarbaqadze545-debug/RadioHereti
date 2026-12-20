const audienceDemo: Record<Exclude<BrandId, 'hereti'>, [string, string, string]> = {
  tbilisi: ['32 600', 'თბილისი · ქალაქის აუდიტორია', '54%'],
  citrus: ['15 200', 'საქართველო · ციფრული აუდიტორია', '72%'],
  relax: ['9 800', 'საქართველო · ციფრული აუდიტორია', '64%']
}
const adFormats = [
  ['banner', 'ვებბანერი', 'ბანერი სადგურის კონტენტის გვერდზე. ანგარიშში აისახება ჩვენებები და დაწკაპებები.'],
  ['audio', 'აუდიორგოლი', 'მოკლე რგოლი FM ეთერში ან ვებრადიოში. ანგარიშში აისახება განთავსებების რაოდენობა.'],
  ['sponsor', 'სპონსორობა', 'ბრენდის მოხსენიება გადაცემაში და სადემონსტრაციო ბარათი პროგრამის გვერდზე.']
] as const

function storyCard(card: Article, lead = false) {
  const municipality = card.brand === 'hereti' ? heretiMetadata.get(card.id)?.municipality : undefined
  return `<a class="story${lead ? ' hereti-lead' : ''}" href="${articleHref(card)}">
    <span class="story-image"><img src="${image(card.image)}" alt="" ${lead ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} width="480" height="303"></span>
    <span class="story-body"><span class="eyebrow">${categories[card.category]}${municipality ? ' · ' + municipality : ''}</span><span class="story-title">${escapeHtml(card.title)}</span><span class="story-icon">${icon('diagonal', 18)}</span></span>
    ${lead ? `<span class="hereti-lead-summary">${escapeHtml(card.body.split('\n')[0])}</span>` : ''}
  </a>`
}
function discovery(brand: BrandId) {
  const cards = articlesFor(brand)
  const available = brand === 'hereti' ? heretiCategories : Array.from(new Set(cards.map(card => card.category)))
  return `<div class="discovery"><div class="category-nav" role="group" aria-label="კონტენტის კატეგორიები">
    <button type="button" data-category="" aria-pressed="true">ყველა</button>
    ${available.map(category => `<button type="button" data-category="${category}" aria-pressed="false">${categories[category]}</button>`).join('')}
    </div><div class="discovery-fields">
    ${brand === 'hereti' ? `<label class="content-search"><span>მუნიციპალიტეტი</span><select id="news-municipality">${option('', 'ყველა მუნიციპალიტეტი')}${municipalities.map(name => option(name)).join('')}</select></label>` : ''}
    <label class="content-search"><span>მოძებნე სტატია ან გადაცემა</span><input id="content-search" type="search" placeholder="${brand === 'hereti' ? 'მაგ., თელავი' : 'მაგ., მუსიკა'}" autocomplete="off"></label></div></div>
    <div id="discover-results">${discoverResults(brand, '', '')}</div>`
}
function discoverResults(brand: BrandId, category: string, query: string, municipality = '') {
  const search = query.trim().toLocaleLowerCase('ka')
  const articles = articlesFor(brand).filter(card => {
    const town = heretiMetadata.get(card.id)?.municipality ?? ''
    return (!category || card.category === category) && (!municipality || town === municipality) &&
      `${card.title} ${categories[card.category]} ${card.body} ${town}`.toLocaleLowerCase('ka').includes(search)
  })
  const filtered = Boolean(category || search || municipality)
  const shows = search && !category && !municipality ? brands[brand].shows.map((show, i) => ({ show, i })).filter(({ show }) => `${show.title} ${show.description}`.toLocaleLowerCase('ka').includes(search)) : []
  return `${articles.length ? `<div class="story-grid">${(filtered ? articles : articles.slice(0, 3)).map(card => storyCard(card)).join('')}</div>` : ''}${shows.length ? `<div class="show-list search-shows"><h3>გადაცემები</h3>${shows.map(({ show, i }) => `<button type="button" class="show-item" data-show="${i}"><span class="show-icon">${icon('radio', 20)}</span><span><b>${show.title}</b><small>${show.description}</small></span>${icon('diagonal', 17)}</button>`).join('')}</div>` : ''}
    ${articles.length || shows.length ? '' : '<p class="empty" role="status">ამ ძიებით მასალა ვერ მოიძებნა.</p>'}
    ${articles.length > 3 && !filtered ? '<button type="button" class="text-link more-content" data-all-content>ყველა მასალის ნახვა →</button>' : ''}`
}
function refreshDiscovery(showAll = false) {
  const target = root.querySelector<HTMLElement>('#discover-results')
  if (!target) return
  const category = root.querySelector<HTMLElement>('[data-category][aria-pressed="true"]')?.dataset.category ?? ''
  const query = root.querySelector<HTMLInputElement>('#content-search')?.value ?? ''
  const municipality = root.querySelector<HTMLSelectElement>('#news-municipality')?.value ?? ''
  target.innerHTML = showAll ? `<div class="story-grid">${articlesFor(selectedBrand).map(card => storyCard(card)).join('')}</div>` : discoverResults(selectedBrand, category, query, municipality)
}
function articlePage(brand: BrandId, id: string) {
  const article = articlesFor(brand).find(card => card.id === id)
  return `${publicHeader(brand)}<main id="main">
    ${brand === 'hereti' ? '' : `<div class="shell subpage-player">${player(brand)}</div>`}<div class="shell editorial-page">
    <a class="text-link" href="#${brand}/news">${icon('back', 16)} ${brand === 'hereti' ? 'ამბებზე დაბრუნება' : 'კონტენტზე დაბრუნება'}</a>
    ${article ? `<article class="article-detail">
      <div class="article-meta"><span class="eyebrow">${categories[article.category]}</span>${heretiMetadata.get(article.id)?.municipality ? `<span>${heretiMetadata.get(article.id)!.municipality}</span>` : ''}<span class="section-note">სადემონსტრაციო მასალა</span></div>
      <h1>${escapeHtml(article.title)}</h1>
      ${brand === 'hereti' ? heretiArticleCredits(article) : ''}
      <img class="article-photo" src="${image(article.image)}" alt="" width="960" height="440">
      ${article.body.split(/\n+/).filter(Boolean).map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}
    </article>${brand === 'hereti' ? heretiRelated(article) : ''}` : '<p class="empty">მასალა ვერ მოიძებნა.</p>'}</div></main>${bottom(brand)}${brand === 'hereti' ? heretiMiniPlayer() : ''}`
}
function offerPage(brand: BrandId) {
  return `${publicHeader(brand)}<main id="main">
    ${brand === 'hereti' ? '' : `<div class="shell subpage-player">${player(brand)}</div>`}
    <section class="shell offer-page">
      <div class="offer-intro"><div>${demoTag()}<h1>სარეკლამო შეთავაზება</h1>
      <p>${brand === 'hereti' ? 'აირჩიე კახეთის აუდიტორია, ჰერეთის FM 102.8-ის ეთერი ან ციფრული ფორმატი. გამოთვალე სავარაუდო ღირებულება და შეინახე სატესტო მოთხოვნა.' : 'დაგეგმე კამპანია ერთი სადგურიდან და შეარჩიე შესაბამისი FM ან ციფრული განთავსება ჰერეთის ქსელში. ბიუჯეტსა და სატესტო ღირებულებას მოთხოვნის გაგზავნამდე ნახავ.'}</p></div>
      <button class="button primary" type="button" data-ad>კამპანიის აწყობა ${icon('arrows', 17)}</button></div>
      ${brand === 'hereti' ? `<section class="hereti-ad-targets"><h2>კამპანია კახეთში</h2><p>${municipalities.join(', ')}.</p><p>მუნიციპალიტეტი კამპანიის სადემონსტრაციო დაგეგმვისთვისაა. FM ეთერის დაფარვა სადგურის მაუწყებლობის ზონას მიჰყვება.</p></section>` : illustrativeAudience(brand)}
      <section aria-labelledby="formats-title"><div class="section-title"><h2 id="formats-title">ფორმატები და წინასწარი დათვალიერება</h2></div>
      <div class="format-grid">${adFormats.map(([key, label, info], i) => `<button class="format-option" type="button" data-format="${key}" aria-pressed="${i === 0}"><b>${label}</b><span>${info}</span></button>`).join('')}</div>
      <div id="format-preview">${formatPreview(brand, 'banner')}</div></section>
      <section aria-labelledby="measure-title"><div class="section-title"><h2 id="measure-title">როგორ გაიზომება კამპანია</h2><span class="section-note">სატესტო მაგალითი</span></div>
      ${brand === 'hereti' ? '' : '<div class="offer-metrics"><div><strong>12 000</strong><span>ჩვენება</span></div><div><strong>240</strong><span>დაწკაპება</span></div><div><strong>2%</strong><span>დაწკაპების მაჩვენებელი</span></div></div>'}
      <p class="dash-note">FM კამპანიის ანგარიში მოიცავს დაგეგმილ და ეთერში გასულ რგოლებს. ციფრულ ანგარიშში აისახება ჩვენებები, დაწკაპებები და მათი თანაფარდობა.</p></section>
      ${brand === 'hereti' ? `<a class="text-link" href="${deployment.managerUrl}">Hereti Ads Manager ${icon('diagonal', 15)}</a>` : ''}
    </section></main>${bottom(brand)}${brand === 'hereti' ? heretiMiniPlayer() : ''}`
}
function illustrativeAudience(brand: Exclude<BrandId, 'hereti'>) {
  const [listeners, coverage, digitalShare] = audienceDemo[brand]
  return `<section aria-labelledby="audience-title"><div class="section-title"><h2 id="audience-title">აუდიტორია და დაფარვა</h2><span class="section-note">ილუსტრაციული მონაცემები</span></div>
    <div class="offer-metrics"><div><strong>${listeners}</strong><span>კვირის მოდელირებული მსმენელი</span></div><div><strong>${digitalShare}</strong><span>ციფრული მოსმენის მაგალითი</span></div><div><strong>${coverage}</strong><span>დაფარვის სცენარი</span></div></div></section>`
}
function formatPreview(brand: BrandId, format: string) {
  const label = adFormats.find(([key]) => key === format)?.[1] ?? adFormats[0][1]
  return `<div class="ad-preview preview-${format}"><div><span class="section-note">სატესტო მაკეტი · ${label}</span><strong>${format === 'audio' ? '15-წამიანი აუდიორგოლი' : format === 'sponsor' ? 'გადაცემის პარტნიორი' : 'აღმოაჩინე შენი ქალაქი'}</strong>
    <span>${format === 'audio' ? 'აუდიო განთავსება პროგრამებს შორის' : format === 'sponsor' ? 'სპონსორის მოხსენიება პროგრამის გვერდზე' : 'დემოკამპანიის ვიზუალური ბანერი'}</span></div>
    ${format === 'audio' ? waveform() : `<img src="${image(brand)}" alt="">`}</div>`
}

function engagementSection(brand: BrandId) {
  const data = activities[brand]
  const activity = activityFor(brand)
  const popular = [...articlesFor(brand)].sort((a,b) => (activity.views[b.id] ?? 0) - (activity.views[a.id] ?? 0)).slice(0,3)
  return `<div class="section-title"><h2>პოპულარული მასალები</h2><span class="section-note">${Object.values(activity.views).some(Boolean) ? 'ამ ბრაუზერში გახსნების მიხედვით' : 'სარედაქციო შერჩევა · დემო'}</span></div>
    <ol class="popular-list">${popular.map(article => `<li><a class="text-link" href="${articleHref(article)}">${escapeHtml(article.title)} ${icon('diagonal', 14)}</a>${activity.views[article.id] ? `<small>${activity.views[article.id]} გახსნა</small>` : ''}</li>`).join('')}</ol>
    <div class="engagement-grid">
      ${brand === 'hereti' ? heretiQuizCards() : `<form class="interaction-card" id="quiz-form"><h3>ქვიზი</h3><fieldset><legend>${data.question}</legend>
        ${data.answers.map((answer,i) => `<label><input type="radio" name="choice" value="${i}" required ${activity.quiz === i ? 'checked' : ''} ${activity.quiz !== undefined ? 'disabled' : ''}> ${answer}</label>`).join('')}</fieldset>
        ${activity.quiz === undefined ? '<button class="button button-outline" type="submit">პასუხის შემოწმება</button>' : `<p role="status"><strong>${activity.quiz === data.correct ? 'სწორია.' : 'სხვა პასუხია სწორი.'}</strong> ${data.reason}</p>`}</form>`}
      <form class="interaction-card" id="poll-form"><h3>გამოკითხვა</h3><fieldset><legend>${data.poll}</legend>
        ${data.choices.map((answer,i) => `<label><input type="radio" name="choice" value="${i}" required ${activity.vote === i ? 'checked' : ''} ${activity.vote !== undefined ? 'disabled' : ''}> ${answer}</label>`).join('')}</fieldset>
        ${activity.vote === undefined ? '<button class="button button-outline" type="submit">ხმის მიცემა</button>' : `<p role="status"><strong>ხმა ჩათვლილია.</strong> ამ ბრაუზერის არჩევანი — ${data.choices[activity.vote]}.</p>`}</form>
    </div>`
}
