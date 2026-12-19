const advertiserLabel = (id?: Advertiser) => id ? advertisers[id] : 'დამკვეთი მიუთითებელი'
let editorBrand: BrandId = deployment.brand
let editorId = ''

function editorialView() {
  const cards = articlesFor(editorBrand, false)
  const article = cards.find(item => item.id === editorId)
  const images = [...new Set([editorBrand, ...cards.map(item => item.image)])]
  return `<section class="dash-card"><div class="panel-head"><h2>სტატიის რედაქტირება</h2><span class="section-note">სადემონსტრაციო შინაარსი</span></div>
    <form id="editorial-form" class="padded-form content-editor">
    <div class="fields-grid">
      <label>სადგური<select id="editor-brand">${brandOptions(brandIds, editorBrand)}</select></label>
      <label>მასალა<select id="editor-article">${option('', 'ახალი სტატია', editorId)}${cards.map(item => option(item.id, item.title, editorId)).join('')}</select></label>
      <label>კატეგორია<select name="category">${Object.entries(categories).map(([key, value]) => option(key, value, article?.category)).join('')}</select></label>
      <label>ფოტო<select name="image">${images.map((name, i) => option(name, 'სადემონსტრაციო ფოტო ' + (i + 1), article?.image)).join('')}</select></label>
    </div>
    <label>სათაური<input name="title" required maxlength="90" value="${escapeHtml(article?.title ?? '')}"></label>
    <label>ტექსტი<textarea name="body" rows="5" required maxlength="1600">${escapeHtml(article?.body ?? '')}</textarea></label>
    <div class="inline-form"><label>ხილვადობა<select name="published">${option('draft','მონახაზი',article?.published ? 'live' : 'draft')}${option('live','გამოქვეყნებული დემო',article?.published ? 'live' : 'draft')}</select></label>
    <button class="button primary" type="submit">შენახვა</button>
    ${article ? `<a class="button button-outline" href="${deployment.pages[article.brand]}#editorial=${encodeURIComponent(JSON.stringify(article))}">სადგურზე ცვლილების ასახვა ${icon('diagonal', 15)}</a>` : ''}</div>
    <p class="dash-note">ცვლილება სადგურზე ამ ბრაუზერში აისახება. გამოიყენე მხოლოდ სატესტო ტექსტი.</p>
    </form></section>
    <section class="dash-card"><div class="panel-head"><h2>${brands[editorBrand].name} · მასალები</h2></div>
    <div class="table-scroll" tabindex="0" aria-label="სადემონსტრაციო სტატიები"><table><thead><tr><th>სათაური</th><th>კატეგორია</th><th>ხილვადობა</th></tr></thead><tbody>
      ${cards.map(item => `<tr><td><button class="text-link" type="button" data-edit-article="${item.id}">${escapeHtml(item.title)}</button></td><td>${categories[item.category]}</td><td>${item.published ? 'გამოქვეყნებული დემო' : 'მონახაზი'}</td></tr>`).join('')}
    </tbody></table></div></section>`
}
function engagementView() {
  const entries = editorialData().snapshots
  return `<section class="dash-card"><div class="panel-head"><div><h2>კონტენტის ჩართულობა</h2><p>ამ ბრაუზერიდან გაზიარებული სატესტო აქტივობა</p></div></div>
    <div class="table-scroll" tabindex="0" aria-label="ჩართულობა სადგურების მიხედვით"><table><thead><tr><th>სადგური</th><th>სტატიის გახსნა</th><th>ეთერის ჩართვა</th><th>ქვიზი</th><th>ხმის მიცემა</th></tr></thead><tbody>
    ${brandIds.map(brand => { const metrics = entries[brand]; return `<tr><td><span class="source"><i class="dot-${brand}"></i>${brands[brand].name}</span></td>
      ${[metrics?.views, metrics?.plays, metrics?.quizzes, metrics?.votes].map(n => `<td>${n ?? '—'}</td>`).join('')}</tr>` }).join('')}
    </tbody></table></div><p class="padded-form dash-note">სადგურის ზედა ზოლიდან მართვის პანელში გადასვლისას ამ ბრაუზერის აქტივობა განახლდება.</p></section>`
}
function contractsView(state: Demo) {
  const contracts = state.orders.filter(order => order.status === 'დადასტურებული' || order.status === 'დასრულებული')
  const ending = (order: Order) => {
    const start = (order.confirmedOn ?? order.created).slice(0, 10)
    const end = new Date(start + 'T00:00:00Z')
    end.setUTCDate(end.getUTCDate() + order.days - 1)
    const days = Math.round((end.getTime() - Date.parse(today())) / 86400000)
    const label = order.status === 'დასრულებული' ? 'დახურულია' : days < 0 ? 'ვადა გასულია' : days <= 7 ? 'განახლება განსახილველია' : 'მოქმედია'
    return { start, end: end.toISOString().slice(0, 10), label }
  }
  return `<section class="dash-card"><div class="panel-head"><h2>დამკვეთების ისტორია</h2><span class="section-note">სატესტო ორგანიზაციები</span></div>
    <div class="table-scroll" tabindex="0" aria-label="დამკვეთების ისტორია"><table><thead><tr><th>დამკვეთი</th><th>მოთხოვნები</th><th>შეთავაზებების ჯამი</th></tr></thead><tbody>
    ${Object.entries(advertisers).map(([id, name]) => { const items = state.orders.filter(order => order.advertiser === id); return `<tr><td>${name}</td><td>${items.length ? items.map(item => `<a class="order-link" href="#admin/requests/${item.id}">${item.id}</a>`).join(' · ') : '—'}</td><td>${money(items.reduce((sum,item) => sum + item.quote.cost, 0))}</td></tr>` }).join('')}
    </tbody></table></div></section>
    <section class="dash-card"><div class="panel-head"><h2>კონტრაქტების ვადები</h2><span class="section-note">სატესტო თარიღები</span></div>
    <div class="table-scroll" tabindex="0" aria-label="კონტრაქტების ვადები"><table><thead><tr><th>კამპანია</th><th>დამკვეთი</th><th>დაწყება</th><th>ბოლო დღე</th><th>განახლება</th></tr></thead><tbody>
    ${contracts.map(order => { const terms = ending(order); return `<tr><td><a class="order-link" href="#admin/requests/${order.id}">${order.id}</a></td><td>${advertiserLabel(order.advertiser)}</td><td>${fmtDate(terms.start)}</td><td>${fmtDate(terms.end)}</td><td>${terms.label}</td></tr>` }).join('')}
    </tbody></table></div></section>`
}
function campaignPerformance(order: Order) {
  const results = order.results ?? { impressions: 0, clicks: 0, spots: 0 }
  const ctr = results.impressions ? (results.clicks / results.impressions * 100).toLocaleString('ka-GE', { maximumFractionDigits: 2 }) + '%' : '—'
  return `<details class="performance"><summary>სატესტო შედეგების აღრიცხვა</summary><form data-performance-form class="inline-form">
    <input type="hidden" name="id" value="${order.id}">
    ${order.channels.includes('digital') ? `<label>ჩვენებები<input type="number" name="impressions" min="0" max="1000000000" step="1" value="${results.impressions}" required></label>
      <label>დაწკაპებები<input type="number" name="clicks" min="0" max="1000000000" step="1" value="${results.clicks}" required></label><p>დაწკაპების მაჩვენებელი <strong>${ctr}</strong></p>` : ''}
    ${order.channels.includes('fm') ? `<label>FM ეთერში გასული რგოლები<input type="number" name="spots" min="0" max="1000000000" step="1" value="${results.spots}" required></label>` : ''}
    <button class="button button-outline" type="submit">შედეგების შენახვა</button>
  </form></details>`
}
