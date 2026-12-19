const audienceDemo: Record<BrandId, [string, string, string]> = {
  hereti: ['18 400', 'კახეთი · საგარეჯო და ლაგოდეხი', '48%'],
  tbilisi: ['32 600', 'თბილისი · ქალაქის აუდიტორია', '54%'],
  citrus: ['15 200', 'საქართველო · ციფრული აუდიტორია', '72%'],
  relax: ['9 800', 'საქართველო · ციფრული აუდიტორია', '64%']
}
const adFormats = [
  ['banner', 'ვებბანერი', 'ბანერი სადგურის კონტენტის გვერდზე. ანგარიშში აისახება ჩვენებები და დაწკაპებები.'],
  ['audio', 'აუდიორგოლი', 'მოკლე რგოლი FM ეთერში ან ვებრადიოში. ანგარიშში აისახება განთავსებების რაოდენობა.'],
  ['sponsor', 'სპონსორობა', 'ბრენდის მოხსენიება გადაცემაში და სადემონსტრაციო ბარათი პროგრამის გვერდზე.']
] as const

function storyCard(card: Article) {
  return `<a class="story" href="${articleHref(card)}">
    <span class="story-image"><img src="${image(card.image)}" alt="" loading="lazy" width="480" height="303"></span>
    <span class="story-body"><span class="eyebrow">${categories[card.category]}</span><span class="story-title">${escapeHtml(card.title)}</span><span class="story-icon">${icon('diagonal', 18)}</span></span>
  </a>`
}
function discovery(brand: BrandId) {
  const cards = articlesFor(brand)
  const available = Array.from(new Set(cards.map(card => card.category)))
  return `<div class="discovery"><div class="category-nav" role="group" aria-label="კონტენტის კატეგორიები">
    <button type="button" data-category="" aria-pressed="true">ყველა</button>
    ${available.map(category => `<button type="button" data-category="${category}" aria-pressed="false">${categories[category]}</button>`).join('')}
    </div><label class="content-search"><span>მოძებნე სტატია ან გადაცემა</span><input id="content-search" type="search" placeholder="მაგ., მუსიკა" autocomplete="off"></label></div>
    <div id="discover-results">${discoverResults(brand, '', '')}</div>`
}
function discoverResults(brand: BrandId, category: string, query: string) {
  const search = query.trim().toLocaleLowerCase('ka')
  const articles = articlesFor(brand).filter(card => (!category || card.category === category) && `${card.title} ${categories[card.category]} ${card.body}`.toLocaleLowerCase('ka').includes(search))
  const shows = search && !category ? brands[brand].shows.map((show, i) => ({ show, i })).filter(({ show }) => `${show.title} ${show.description}`.toLocaleLowerCase('ka').includes(search)) : []
  return `${articles.length ? `<div class="story-grid">${(category || search ? articles : articles.slice(0, 3)).map(storyCard).join('')}</div>` : ''}${shows.length ? `<div class="show-list search-shows"><h3>გადაცემები</h3>${shows.map(({ show, i }) => `<button type="button" class="show-item" data-show="${i}"><span class="show-icon">${icon('radio', 20)}</span><span><b>${show.title}</b><small>${show.description}</small></span>${icon('diagonal', 17)}</button>`).join('')}</div>` : ''}
    ${articles.length || shows.length ? '' : '<p class="empty" role="status">ამ ძიებით მასალა ვერ მოიძებნა.</p>'}
    ${articles.length > 3 && !category && !search ? '<button type="button" class="text-link more-content" data-all-content>ყველა მასალის ნახვა →</button>' : ''}`
}
function refreshDiscovery(showAll = false) {
  const target = root.querySelector<HTMLElement>('#discover-results')
  if (!target) return
  const category = root.querySelector<HTMLElement>('[data-category][aria-pressed="true"]')?.dataset.category ?? ''
  const query = root.querySelector<HTMLInputElement>('#content-search')?.value ?? ''
  target.innerHTML = showAll ? `<div class="story-grid">${articlesFor(selectedBrand).map(storyCard).join('')}</div>` : discoverResults(selectedBrand, category, query)
}
function articlePage(brand: BrandId, id: string) {
  const article = articlesFor(brand).find(card => card.id === id)
  return `${publicHeader(brand)}<main id="main">
    <div class="shell subpage-player">${player(brand)}</div><div class="shell editorial-page">
    <a class="text-link" href="#${brand}/news">${icon('back', 16)} კონტენტზე დაბრუნება</a>
    ${article ? `<article class="article-detail">
      <div class="article-meta"><span class="eyebrow">${categories[article.category]}</span><span class="section-note">სადემონსტრაციო მასალა</span></div>
      <h1>${escapeHtml(article.title)}</h1>
      <img class="article-photo" src="${image(article.image)}" alt="">
      ${article.body.split(/\n+/).filter(Boolean).map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}
    </article>` : '<p class="empty">მასალა ვერ მოიძებნა.</p>'}</div></main>${bottom(brand)}`
}
function offerPage(brand: BrandId) {
  const [listeners, coverage, digitalShare] = audienceDemo[brand]
  return `${publicHeader(brand)}<main id="main">
    <div class="shell subpage-player">${player(brand)}</div>
    <section class="shell offer-page">
      <div class="offer-intro"><div>${demoTag()}<h1>სარეკლამო შეთავაზება</h1>
      <p>დაგეგმე კამპანია ერთი სადგურიდან და შეარჩიე შესაბამისი FM ან ციფრული განთავსება ჰერეთის ქსელში. ბიუჯეტსა და სატესტო ღირებულებას მოთხოვნის გაგზავნამდე ნახავ.</p></div>
      <button class="button primary" type="button" data-ad>კამპანიის აწყობა ${icon('arrows', 17)}</button></div>
      <section aria-labelledby="audience-title"><div class="section-title"><h2 id="audience-title">აუდიტორია და დაფარვა</h2><span class="section-note">ილუსტრაციული მონაცემები</span></div>
      <div class="offer-metrics"><div><strong>${listeners}</strong><span>კვირის მოდელირებული მსმენელი</span></div><div><strong>${digitalShare}</strong><span>ციფრული მოსმენის მაგალითი</span></div><div><strong>${coverage}</strong><span>დაფარვის სცენარი</span></div></div></section>
      <section aria-labelledby="formats-title"><div class="section-title"><h2 id="formats-title">ფორმატები და წინასწარი დათვალიერება</h2></div>
      <div class="format-grid">${adFormats.map(([key, label, info], i) => `<button class="format-option" type="button" data-format="${key}" aria-pressed="${i === 0}"><b>${label}</b><span>${info}</span></button>`).join('')}</div>
      <div id="format-preview">${formatPreview(brand, 'banner')}</div></section>
      <section aria-labelledby="measure-title"><div class="section-title"><h2 id="measure-title">როგორ გაიზომება კამპანია</h2><span class="section-note">სატესტო მაგალითი</span></div>
      <div class="offer-metrics"><div><strong>12 000</strong><span>ჩვენება</span></div><div><strong>240</strong><span>დაწკაპება</span></div><div><strong>2%</strong><span>დაწკაპების მაჩვენებელი</span></div></div>
      <p class="dash-note">FM კამპანიის ანგარიში მოიცავს დაგეგმილ და ეთერში გასულ რგოლებს. ციფრულ ანგარიშში აისახება ჩვენებები, დაწკაპებები და მათი თანაფარდობა.</p></section>
    </section></main>${bottom(brand)}`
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
      <form class="interaction-card" id="quiz-form"><h3>ქვიზი</h3><fieldset><legend>${data.question}</legend>
        ${data.answers.map((answer,i) => `<label><input type="radio" name="choice" value="${i}" required ${activity.quiz === i ? 'checked' : ''} ${activity.quiz !== undefined ? 'disabled' : ''}> ${answer}</label>`).join('')}</fieldset>
        ${activity.quiz === undefined ? '<button class="button button-outline" type="submit">პასუხის შემოწმება</button>' : `<p role="status"><strong>${activity.quiz === data.correct ? 'სწორია.' : 'სხვა პასუხია სწორი.'}</strong> ${data.reason}</p>`}</form>
      <form class="interaction-card" id="poll-form"><h3>გამოკითხვა</h3><fieldset><legend>${data.poll}</legend>
        ${data.choices.map((answer,i) => `<label><input type="radio" name="choice" value="${i}" required ${activity.vote === i ? 'checked' : ''} ${activity.vote !== undefined ? 'disabled' : ''}> ${answer}</label>`).join('')}</fieldset>
        ${activity.vote === undefined ? '<button class="button button-outline" type="submit">ხმის მიცემა</button>' : `<p role="status"><strong>ხმა ჩათვლილია.</strong> ამ ბრაუზერის არჩევანი — ${data.choices[activity.vote]}.</p>`}</form>
    </div>`
}
