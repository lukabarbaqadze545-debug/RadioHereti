const iconPaths = {
  wave: '<path d="M2 12h3l2.5-7 3 14 3-16 3 17 2-8H22"/>',
  arrows: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M6 18 18 6M7 6h11v11"/>',
  play: '<path fill="currentColor" stroke="none" d="M8 4.9a1 1 0 0 0-1.5.86v12.48a1 1 0 0 0 1.5.86l10.2-6.24a1 1 0 0 0 0-1.72z"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="3"/>',
  volume: '<path d="M3 9h4l5-4v14l-5-4H3zm12-.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  admin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/>',
  inbox: '<path d="M4 4h16l2 10v5H2v-5zm-2 10h6l1 2h6l1-2h6"/>',
  rates: '<path d="M4 4h9l7 7-9 9-7-7z"/><circle cx="9" cy="9" r="1"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4m-8 8h.01m4 0h.01m4 0h.01"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m1-15a3 3 0 0 1 0 6m1 3a4 4 0 0 1 4 4v2"/>',
  chart: '<path d="M3 4v16h18M8 16v-4m5 4V8m5 8v-6"/>',
  radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="m5 8 14-5M13 12h5m-5 4h5"/><circle cx="8" cy="14" r="2"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18M8 8v13"/>',
  ad: '<path d="m4 10 15-5v14L4 14zM4 10H2v4h2m3 1 2 5h3l-2-4m11-4h1"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>'
} as const
type Icon = keyof typeof iconPaths
const icon = (name: Icon, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`
const escapeHtml = (value: string | number) => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
const root = document.querySelector<HTMLElement>('#app')!
const modal = document.querySelector<HTMLDialogElement>('#modal')!
const notice = document.querySelector<HTMLElement>('#notice')!
const audio = document.querySelector<HTMLAudioElement>('#audio')!
audio.volume = .64
let selectedBrand: BrandId = deployment.brand
let audioBrand: BrandId | undefined
let audioStarting = false
let audioIntent = 0
let previousVolume = .64
let weekend = false
let brief: Brief | undefined
let closeAfterModal: HTMLElement | null = null
let currentScreen = ''
let filterStatus = ''
let filterBrand = ''
let selectedPlacementOrder = ''
let noticeTimer: number | undefined
const bars = [12,19,26,17,31,42,22,31,48,28,40,19,30,44,51,29,38,23,46,34,21,34,47,24,30,16,39,27,20,12]
const waveform = () => `<span class="waveform" aria-hidden="true">${bars.map((bar, i) => `<i style="--h:${bar};--i:${i}"></i>`).join('')}</span>`
const image = (name: string) => assets[name] ?? ''
const option = (value: string | number, label = String(value), selected: string | number = '') => `<option value="${escapeHtml(value)}"${value === selected ? ' selected' : ''}>${escapeHtml(label)}</option>`
const brandOptions = (ids: readonly BrandId[], selected = '') => ids.map(id => option(id, brands[id].name, selected)).join('')
const statusBadge = (status: Status) => `<span class="status status-${statuses.indexOf(status)}">${status}</span>`
const demoTag = () => '<span class="demo-tag"><i></i> სადემონსტრაციო რეჟიმი</span>'
const logo = (brand: BrandId, size = 24) => `<span class="brand-mark mark-${brand}">${icon('wave', size)}</span>`
const onNetwork = Object.values(deployment.pages).some(url => url && new URL(url).origin === location.origin)
const adminHref = onNetwork && !deployment.manager ? deployment.managerUrl : '#admin'
const stationHref = (brand: BrandId) => {
  const page = deployment.pages[brand]
  return page && (deployment.manager || (onNetwork && brand !== deployment.brand)) ? page : '#' + brand
}
const topbar = (active: BrandId | 'admin') => `<div class="network"><div class="shell network-inner">
  <a class="network-home" href="${stationHref('hereti')}" aria-label="მედიაჰოლდინგ ჰერეთის მთავარი">${icon('wave', 17)} <span>მედიაჰოლდინგი ჰერეთი</span></a>
  <nav class="network-links" aria-label="სადგურები">${brandIds.map(id => `<a href="${stationHref(id)}" ${active === id ? 'aria-current="page"' : ''}><i class="dot-${id}"></i>${brands[id].short}</a>`).join('')}</nav>
  <a class="network-admin" href="${adminHref}" ${active !== 'admin' && onNetwork ? `data-metrics-link="${active}"` : ''} ${active === 'admin' ? 'aria-current="page"' : ''}>${icon('admin', 15)} <span>მართვის პანელი</span></a>
</div></div>`
const bottom = (brand: BrandId) => `<footer class="footer"><div class="shell footer-inner">
  <a class="station-brand" href="#${brand}">${logo(brand)} <span><b>${brands[brand].name}</b><small>მედიაჰოლდინგი ჰერეთი</small></span></a>
  <p>სადემონსტრაციო ეთერი და კონტენტი</p>
  <a class="text-link" href="${adminHref}" ${onNetwork ? `data-metrics-link="${brand}"` : ''}>მართვის პანელი ${icon('diagonal', 15)}</a>
</div></footer>`

function showNotice(message: string) {
  window.clearTimeout(noticeTimer)
  notice.textContent = message
  notice.classList.add('visible')
  noticeTimer = window.setTimeout(() => notice.classList.remove('visible'), 4400)
}

function schedule(brand: Brand) {
  const shows = weekend ? brand.weekend : brand.shows
  return `<div class="schedule-board"><div class="schedule-tabs" role="group" aria-label="დღეების კატეგორია">
    <button type="button" data-day="weekday" aria-pressed="${!weekend}">სამუშაო დღეები</button>
    <button type="button" data-day="weekend" aria-pressed="${weekend}">შაბათ-კვირა</button>
  </div><div class="schedule-rows">${shows.map(show => `<div class="schedule-row"><time>${show.time}</time><b>${show.title}</b><span>${show.description}</span></div>`).join('')}</div></div>`
}
function player(brand: BrandId) {
  return `<div class="player" id="player" aria-label="რადიოპლეერი">
    <button type="button" class="play-main" data-play aria-label="მოსმენა">${icon('play', 25)}</button>
    <div class="track"><span class="track-status"><i></i> ${brand === 'hereti' ? 'FM 102.8 · დემო პროგრამა' : 'სადემონსტრაციო ეთერი'}</span><strong>${brand === 'hereti' ? heretiCurrentProgramme() : brands[brand].sound}</strong></div>
    ${waveform()}
    <div class="volume"><button class="bare" type="button" data-mute aria-label="ხმის გამორთვა">${icon('volume', 20)}</button><input type="range" min="0" max="100" value="${audio.muted ? 0 : audio.volume * 100}" aria-label="ხმის დონე" id="volume"></div>
  </div>`
}
function publicHeader(id: BrandId) {
  const brand = brands[id]
  return `${topbar(id)}<header class="station-header"><div class="shell station-inner">
    <a class="station-brand" href="#${id}">${logo(id)} <span><b>${brand.name}</b><small>${brand.format}</small></span></a>
    <nav class="site-nav" id="station-navigation" aria-label="სადგურის მენიუ">
      ${id === 'hereti' ? '<a href="#hereti/latest">უახლესი</a><a href="#hereti/news">რეგიონები</a><a href="#hereti/shows">რადიო</a><a href="#hereti/engagement">ქვიზები</a>' : `<a href="#${id}/news">${brand.section}</a><a href="#${id}/shows">გადაცემები</a><a href="#${id}/schedule">განრიგი</a>`}
    </nav>
    <div class="station-actions"><a class="button button-outline station-ad" href="#${id}/advertise">${icon('ad', 17)} <span>განათავსე რეკლამა</span></a><button type="button" class="bare mobile-menu" data-menu aria-expanded="false" aria-controls="station-navigation" aria-label="მენიუ">${icon('menu')}</button></div>
  </div></header>`
}
function publicPage(id: BrandId) {
  const brand = brands[id]
  return `${publicHeader(id)}<main id="main">
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-art" aria-hidden="true"><img src="${image(id)}" alt="" fetchpriority="high"></div>
      <div class="shell hero-inner">
        <div class="hero-copy">
          <div class="eyebrow hero-kicker"><i></i> ${brand.kicker}</div>
          <h1 id="hero-title">${brand.headline[0]}<br><span>${brand.headline[1]}</span></h1>
          <p>${brand.intro}</p>
          <div class="hero-actions"><button type="button" class="button primary" data-play>${icon('play', 18)} <span>ეთერის მოსმენა</span></button><a href="#${id}/schedule" class="button hero-secondary">${icon('clock', 17)} განრიგი</a></div>
        </div>
      </div>
    </section>
    <div class="shell player-shell">${player(id)}</div>
    <section id="news" class="shell content-section">
      <div class="section-title"><h2>${brand.section}</h2><span class="section-note">სადემონსტრაციო მასალები</span></div>
      ${discovery(id)}
    </section>
    <section class="shell engagement-section" id="engagement">${engagementSection(id)}</section>
    ${broadcasting(id)}
    <section class="shell commercial-wrap"><div class="commercial"><div><h2>განათავსე რეკლამა</h2><p>აირჩიე აუდიტორია, არხები და ბიუჯეტი. მიიღე სატესტო შეთავაზება და გააგზავნე მოთხოვნა.</p></div><a class="button primary" href="#${id}/advertise">სარეკლამო შეთავაზება ${icon('arrows', 17)}</a></div></section>
  </main>${bottom(id)}`
}
function broadcasting(id: BrandId) {
  const brand = brands[id]
  return `<section class="schedule-area"><div class="shell broadcasting-grid">
      <div id="shows" class="broadcast-shows"><div class="section-title"><h2>გადაცემები</h2></div>
        <div class="show-list">${brand.shows.map((show, i) => `<button type="button" class="show-item" data-show="${i}"><span class="show-icon">${icon('radio', 20)}</span><span><b>${show.title}</b><small>${show.description}</small></span>${icon('diagonal', 17)}</button>`).join('')}</div>
        ${id === 'hereti' ? `<section class="hereti-audio-archive"><h3>აუდიოარქივი</h3><p>ჰერეთის მუსიკალური პაუზა · სადემონსტრაციო ჩანაწერი</p>
          <audio controls preload="none" src="${assets['audio-hereti']}" aria-label="ჰერეთის მუსიკალური პაუზის ჩანაწერი"></audio></section>` : ''}
      </div>
      <div id="schedule" class="broadcast-schedule"><div class="section-title"><h2>განრიგი</h2><span class="section-note">თბილისის დრო · დემო</span></div><div id="schedule-content">${schedule(brand)}</div></div>
    </div></section>`
}
function updatePlayer() {
  const playing = audioBrand === selectedBrand && (!audio.paused || audioStarting)
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-play]')) {
    const label = selectedBrand === 'hereti' ? (playing ? 'დემოს შეჩერება' : 'დემოს მოსმენა') : (playing ? 'ეთერის შეჩერება' : 'ეთერის მოსმენა')
    button.innerHTML = icon(playing ? 'pause' : 'play', button.classList.contains('play-main') ? 25 : 18) + (button.classList.contains('play-main') ? '' : `<span>${label}</span>`)
    button.setAttribute('aria-label', label)
    button.setAttribute('aria-pressed', String(playing))
  }
  root.querySelector('.player')?.classList.toggle('playing', playing)
  const volume = root.querySelector<HTMLInputElement>('#volume')
  if (volume) volume.value = String(audio.muted ? 0 : audio.volume * 100)
  const mute = root.querySelector<HTMLButtonElement>('[data-mute]')
  if (mute) {
    const silent = audio.muted || audio.volume === 0
    mute.innerHTML = icon(silent ? 'mute' : 'volume')
    mute.setAttribute('aria-label', silent ? 'ხმის ჩართვა' : 'ხმის გამორთვა')
  }
}
async function togglePlay() {
  const target = selectedBrand
  const intent = ++audioIntent
  if (audioBrand === target && (audioStarting || !audio.paused)) {
    audioStarting = false
    audio.pause()
    updatePlayer()
    return
  }
  if (audioBrand !== target) {
    audioBrand = target
    audio.src = assets[`audio-${target}`]
  }
  audioStarting = true
  updatePlayer()
  try {
    await audio.play()
    if (intent === audioIntent) recordActivity(target, entry => { entry.plays++ })
  }
  catch { if (intent === audioIntent) showNotice('აუდიოს ჩართვა ვერ მოხერხდა. სცადე ხელახლა.') }
  finally {
    if (intent === audioIntent) {
      audioStarting = false
      updatePlayer()
    }
  }
}
audio.addEventListener('play', () => {
  root.querySelector<HTMLAudioElement>('.hereti-audio-archive audio')?.pause()
  updatePlayer()
})
root.addEventListener('play', event => {
  if (event.target instanceof HTMLAudioElement && event.target.closest('.hereti-audio-archive')) audio.pause()
}, true)
audio.addEventListener('pause', updatePlayer)
audio.addEventListener('volumechange', updatePlayer)

function openModal(html: string) {
  if (!modal.open) closeAfterModal = document.activeElement as HTMLElement | null
  modal.innerHTML = html
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
modal.addEventListener('close', () => {
  brief = undefined
  closeAfterModal?.focus()
  closeAfterModal = null
})
modal.addEventListener('click', event => {
  if (event.target === modal && (event.clientX < modal.getBoundingClientRect().left || event.clientX > modal.getBoundingClientRect().right || event.clientY < modal.getBoundingClientRect().top || event.clientY > modal.getBoundingClientRect().bottom)) modal.close()
})
const modalClose = () => `<button type="button" class="bare modal-close" data-close aria-label="დახურვა">${icon('close')}</button>`

function adForm(brand: BrandId) {
  brief = defaultBrief(brand)
  openModal(`<div class="modal-head">${modalClose()}${demoTag()}<h2 id="modal-title">განათავსე რეკლამა</h2><p>მოთხოვნის წყარო — <strong>${brands[brand].name}</strong></p></div>
  <form id="ad-form" class="ad-form">
    <div class="fields-grid">
      <label>სატესტო დამკვეთი<select name="advertiser">${Object.entries(advertisers).map(([id, label]) => option(id, label)).join('')}</select></label>
      <label>კამპანიის მიზანი<select name="goal">${goals.map(goal => option(goal)).join('')}</select></label>
      <label>სამიზნე რეგიონი<select name="region">${regions.map(region => option(region, region, brief!.region)).join('')}</select></label>
      ${brand === 'hereti' ? `<label id="ad-municipality-field">მუნიციპალიტეტი<select name="municipality" aria-describedby="ad-municipality-note">${option('', 'მთელი კახეთი')}${municipalities.map(name => option(name)).join('')}</select>
        <small id="ad-municipality-note">მუნიციპალიტეტი ჩანს ამ წინასწარ შეთავაზებაში. Ads Manager-ში გადადის რეგიონი — კახეთი.</small></label>` : ''}
      <label>სატესტო ბიუჯეტი (₾)<input name="budget" type="number" min="1" max="1000000" step="1" value="${brief.budget}" required></label>
      <label>ხანგრძლივობა (დღე)<input name="days" type="number" min="1" max="90" step="1" value="${brief.days}" required></label>
    </div>
    <fieldset class="channel-field"><legend>განთავსების არხები</legend><div class="channel-choices">
      ${channels.map(channel => `<label class="channel-option"><input type="checkbox" name="channels" value="${channel}" ${brief!.channels.includes(channel) ? 'checked' : ''}> ${icon(channel === 'fm' ? 'radio' : 'grid', 19)} <span>${channelLabels[channel]}</span></label>`).join('')}
    </div></fieldset>
    <div id="quote" class="quote" aria-live="polite"></div>
    <div class="form-end"><button class="button primary" type="submit" id="send-request">სატესტო მოთხოვნის გაგზავნა ${icon('arrows', 17)}</button></div>
  </form>`)
  renderQuote()
}
function readBrief(form: HTMLFormElement, brand: BrandId): Brief | undefined {
  const fd = new FormData(form)
  const chosen = fd.getAll('channels') as Channel[]
  if (!chosen.length || Array.from(form.querySelectorAll('input')).some(input => !input.validity.valid)) return
  const advertiser = fd.get('advertiser') as Advertiser
  if (!Object.hasOwn(advertisers, advertiser)) return
  return { brand, advertiser, goal: fd.get('goal') as Goal, region: fd.get('region') as Region, days: Number(fd.get('days')), budget: Number(fd.get('budget')), channels: chosen }
}
function campaignSummary(current: Brief, form: HTMLFormElement) {
  const municipality = form.querySelector<HTMLSelectElement>('[name="municipality"]')?.value as Municipality | undefined
  const locality = current.region === 'კახეთი' && municipality && municipalities.includes(municipality) ? ' · ' + municipality : ''
  return `<dl class="campaign-summary"><div><dt>მიზანი</dt><dd>${current.goal}</dd></div>
    <div><dt>სამიზნე აუდიტორია</dt><dd>${current.region}${locality}</dd></div>
    <div><dt>პერიოდი · ბიუჯეტი</dt><dd>${current.days} დღე · ${money(current.budget)}</dd></div>
    <div><dt>არხები</dt><dd>${current.channels.map(channel => channelLabels[channel]).join(' + ')}</dd></div></dl>`
}
function renderQuote() {
  if (!brief) return
  const form = document.querySelector<HTMLFormElement>('#ad-form')
  if (!form) return
  const municipality = form.querySelector<HTMLSelectElement>('[name="municipality"]')
  if (municipality) {
    municipality.disabled = form.querySelector<HTMLSelectElement>('[name="region"]')?.value !== 'კახეთი'
    municipality.closest('label')!.hidden = municipality.disabled
  }
  const current = readBrief(form, brief.brand)
  const target = form.querySelector<HTMLElement>('#quote')!
  const submit = form.querySelector<HTMLButtonElement>('#send-request')!
  if (!current) {
    target.textContent = 'შეავსე ბიუჯეტი და ხანგრძლივობა და აირჩიე სულ მცირე ერთი არხი.'
    submit.disabled = true
    return
  }
  const { tariffs } = loadDemo()
  const quote = quoteFor(current, tariffs)
  target.innerHTML = `<div class="quote-title"><div><small>რეკომენდებული სატესტო პაკეტი</small><strong>${escapeHtml(quote.name)}</strong></div><b>${money(quote.cost)}</b></div>
    <p>${escapeHtml(tariffs[quote.key].description)}</p>
    <p class="quote-details">ილუსტრაციული ფასი · ${money(quote.daily)} დღეში × ${current.days} დღე × ${quote.regionFactor} (რეგიონი) × ${quote.goalFactor} (მიზანი)${quote.fmBrands.length ? ` · FM: ${quote.fmBrands.map(id => brands[id].short).join(', ')}` : ''}</p>
    ${current.brand === 'hereti' ? campaignSummary(current, form) : ''}
    <p class="${quote.within ? 'within' : 'over'}">${icon(quote.within ? 'check' : 'ad', 15)} ${quote.within ? 'შეესაბამება შენს ბიუჯეტს' : `ბიუჯეტს აჭარბებს ${money(quote.cost - current.budget)}-ით. შეცვალე ბიუჯეტი, დღეები ან არხები.`}</p>`
  submit.disabled = !quote.within
}
function sendRequest(form: HTMLFormElement) {
  if (!brief) return
  const current = readBrief(form, brief.brand)
  if (!current) return
  const quote = quoteFor(current, loadDemo().tariffs)
  if (!quote.within) { renderQuote(); return }
  const order: Order = { ...current, quote, id: newId('HR'), status: 'ახალი', created: new Date().toISOString() }
  updateDemo(draft => draft.orders.unshift(order))
  openModal(`<div class="modal-head success">${modalClose()}<div class="success-icon">${icon('check', 31)}</div>${demoTag()}
    <h2 id="modal-title">სატესტო მოთხოვნა შექმნილია</h2>
    <p><strong>${order.id}</strong> · ${brands[current.brand].name}<br>${escapeHtml(quote.name)} · ${money(quote.cost)} · სატესტო</p>
    ${current.brand === 'hereti' ? campaignSummary(current, form) : ''}
    ${!storageAvailable ? '<p>ბრაუზერის შენახვა მიუწვდომელია. ჩანაწერი ხელმისაწვდომია გვერდის განახლებამდე.</p>' : ''}
    <div class="form-end"><a class="button primary" href="${requestDestination(order)}" data-close>მოთხოვნის ნახვა პანელში ${icon('arrows', 17)}</a><button type="button" class="button button-outline" data-export="${order.id}">JSON ჩამოტვირთვა</button></div>
  </div>`)
}

const tabs = [
  ['overview', 'მიმოხილვა', 'chart'],
  ['requests', 'მოთხოვნები', 'inbox'],
  ['tariffs', 'პაკეტები და ტარიფები', 'rates'],
  ['placements', 'განთავსების გეგმა', 'calendar'],
  ['partners', 'რეგიონული პარტნიორები', 'people'],
  ['editorial', 'კონტენტის მართვა', 'grid'],
  ['engagement', 'ჩართულობა', 'wave'],
  ['contracts', 'დამკვეთები და კონტრაქტები', 'calendar']
] as const satisfies readonly (readonly [string, string, Icon])[]
type Tab = typeof tabs[number][0]
const descriptions: Record<Tab, string> = {
  overview: 'ოთხივე სადგურის სატესტო კომერციული აქტივობა ერთ სივრცეში.',
  requests: 'გაფილტრე სატესტო მოთხოვნები და განაახლე კამპანიის სტატუსი.',
  tariffs: 'დღიური სატესტო ტარიფები ვებსაიტების კალკულატორებში გამოიყენება.',
  placements: 'დაგეგმე FM და ციფრული განთავსებები სატესტო კამპანიებისთვის.',
  partners: 'რეგიონული პარტნიორების სატესტო სია და თანამშრომლობის სტატუსი.',
  editorial: 'შექმენი ან განაახლე სადემონსტრაციო სტატია და შეამოწმე შესაბამის სადგურზე.',
  engagement: 'გახსნები, მოსმენა, ქვიზები და გამოკითხვები ოთხი სადგურიდან.',
  contracts: 'სატესტო დამკვეთების კამპანიები, მოქმედების ვადები და განახლების საჭიროება.'
}

function orderTable(orders: Order[], detailId = '') {
  if (!orders.length) return '<div class="empty">ამ ფილტრებით მოთხოვნები ვერ მოიძებნა.</div>'
  return `<div class="table-scroll" tabindex="0" aria-label="სატესტო მოთხოვნების ცხრილი"><table><thead><tr><th>მოთხოვნა</th><th>წყარო</th><th>რეგიონი</th><th>სატესტო ფასი</th><th>სტატუსი</th><th>თარიღი</th></tr></thead><tbody>
    ${orders.map(order => `<tr ${detailId === order.id ? 'class="selected-row"' : ''}><td><a class="order-link" href="#admin/requests/${order.id}">${order.id}</a><small>${escapeHtml(order.quote.name)}</small></td><td><span class="source"><i class="dot-${order.brand}"></i>${brands[order.brand].short}</span></td><td>${order.region}</td><td class="currency">${money(order.quote.cost)}</td><td>${statusBadge(order.status)}</td><td>${fmtDate(order.created)}</td></tr>`).join('')}
  </tbody></table></div>`
}
function orderDetail(order: Order) {
  return `<section class="dash-card order-detail" id="order-detail" tabindex="-1">
    <div class="panel-head"><div><span class="section-note">სატესტო მოთხოვნა</span><h2>${order.id} · ${brands[order.brand].name}</h2></div><a class="bare" href="#admin/requests" aria-label="მოთხოვნის დახურვა">${icon('close')}</a></div>
    <dl class="detail-grid"><div><dt>დამკვეთი</dt><dd>${advertiserLabel(order.advertiser)}</dd></div><div><dt>მიზანი</dt><dd>${order.goal}</dd></div><div><dt>რეგიონი და პერიოდი</dt><dd>${order.region} · ${order.days} დღე</dd></div><div><dt>არხები</dt><dd>${order.channels.map(c => channelLabels[c]).join(' + ')}</dd></div><div><dt>ბიუჯეტი / შეთავაზება</dt><dd>${money(order.budget)} / ${money(order.quote.cost)}</dd></div>
    ${order.quote.fmBrands.length ? `<div><dt>FM სადგურები</dt><dd>${order.quote.fmBrands.map(id => brands[id].name).join(', ')}</dd></div>` : ''}<div><dt>პაკეტი</dt><dd>${escapeHtml(order.quote.name)}</dd></div></dl>
    <form data-status-form class="inline-form"><input type="hidden" name="id" value="${order.id}"><label>კამპანიის სტატუსი<select name="status">${statuses.map(s => option(s, s, order.status)).join('')}</select></label><button type="submit" class="button primary">სტატუსის შენახვა</button><a href="#admin/placements/${order.id}" class="button button-outline">განთავსების დაგეგმვა ${icon('arrows', 15)}</a><button type="button" class="button button-outline" data-export="${order.id}">JSON ჩამოტვირთვა</button></form>
    ${campaignPerformance(order)}
  </section>`
}
function ordersView(state: Demo, id: string) {
  const detail = state.orders.find(order => order.id === id)
  return `${deployment.manager ? `<section class="dash-card"><div class="panel-head"><div><h2>მოთხოვნის იმპორტი</h2><p>აირჩიე სადგურის დემოდან ჩამოტვირთული სატესტო JSON ფაილი.</p></div><button type="button" class="button button-outline" data-import>${icon('plus', 16)} ფაილის არჩევა</button><input type="file" id="request-import" accept=".json,application/json" hidden></div></section>` : ''}
    ${detail ? orderDetail(detail) : id ? '<div class="dash-card empty">მოთხოვნა ვერ მოიძებნა.</div>' : ''}
    <section class="dash-card"><div class="panel-head"><h2>შემოსული მოთხოვნები</h2><div class="filters"><select id="brand-filter" aria-label="წყაროს ფილტრი">${option('', 'ყველა სადგური', filterBrand)}${brandOptions(brandIds, filterBrand)}</select><select id="status-filter" aria-label="სტატუსის ფილტრი">${option('', 'ყველა სტატუსი', filterStatus)}${statuses.map(s => option(s, s, filterStatus)).join('')}</select></div></div><div id="order-table">${orderTable(filteredOrders(state), id)}</div></section>`
}
const filteredOrders = (state: Demo) => state.orders.filter(order => (!filterStatus || filterStatus === order.status) && (!filterBrand || filterBrand === order.brand))
function overview(state: Demo) {
  const active = state.orders.filter(order => order.status === 'დადასტურებული')
  const completed = state.orders.filter(order => order.status === 'დასრულებული')
  const revenue = completed.reduce((sum, order) => sum + order.quote.cost, 0)
  const open = state.orders.filter(order => ['ახალი', 'განხილვაში'].includes(order.status))
  const pipeline = open.reduce((sum, order) => sum + order.quote.cost, 0)
  const measures: { icon: Icon; title: string; value: string | number; note: string }[] = [
    { icon: 'inbox', title: 'სულ მოთხოვნები', value: state.orders.length, note: `${open.length} ახალი ან განხილვაში` },
    { icon: 'radio', title: 'აქტიური კამპანიები', value: active.length, note: 'დადასტურებული კამპანიები' },
    { icon: 'rates', title: 'ღია მოთხოვნების ღირებულება', value: money(pipeline), note: 'ახალი და განხილვაში მყოფი' },
    { icon: 'chart', title: 'სატესტო შემოსავალი', value: money(revenue), note: 'დასრულებული კამპანიების ჯამი' }
  ]
  const counts = brandIds.map(id => state.orders.filter(order => order.brand === id).length)
  const max = Math.max(1, ...counts)
  const placementCounts = channels.map(c => state.placements.filter(p => p.channel === c).length)
  return `<div class="stat-grid">${measures.map(m => `<div class="dash-card stat"><span class="stat-icon">${icon(m.icon, 20)}</span><span>${m.title}</span><strong>${m.value}</strong><small>${m.note}</small></div>`).join('')}</div>
    <div class="dash-columns"><section class="dash-card chart-card"><div class="panel-head"><div><h2>მოთხოვნები სადგურების მიხედვით</h2><p>სატესტო მონაცემები · ყველა სტატუსი</p></div></div><div class="chart-bars">${brandIds.map((id, i) => `<div class="chart-row"><span class="source"><i class="dot-${id}"></i>${brands[id].short}</span><div class="bar-track"><div class="bar-fill dot-${id}" style="width:${100 * counts[i] / max}%"></div></div><b>${counts[i]}</b></div>`).join('')}</div></section>
    <section class="dash-card channel-card"><div class="panel-head"><div><h2>განთავსებები</h2><p>დაგეგმილი სატესტო ჩანაწერები</p></div></div><div class="channel-metrics">${channels.map((c, i) => `<div><span class="stat-icon">${icon(c === 'fm' ? 'radio' : 'grid', 19)}</span><span>${channelLabels[c]}</span><b>${placementCounts[i]}</b></div>`).join('')}</div><a class="text-link" href="#admin/placements">გეგმის ნახვა ${icon('arrows', 16)}</a></section></div>
    <section class="dash-card"><div class="panel-head"><h2>ბოლო მოთხოვნები</h2><a class="text-link" href="#admin/requests">ყველა მოთხოვნა ${icon('arrows', 16)}</a></div>${orderTable(state.orders.slice(0, 5))}</section>`
}
function tariffsView(state: Demo) {
  return `<div class="tariff-grid">${packageKeys.map((key, i) => {
    const tariff = state.tariffs[key]
    return `<form class="dash-card tariff-card" data-tariff-form="${key}"><span class="stat-icon">${icon((['grid', 'radio', 'ad'] as const)[i], 23)}</span><h2>${escapeHtml(tariff.name)}</h2><span class="section-note">${i < 2 ? channelLabels[key as Channel] : 'FM + ციფრული არხები'} · სატესტო</span>
      <label>პაკეტის დასახელება<input name="name" required maxlength="60" value="${escapeHtml(tariff.name)}"></label>
      <label>დღიური ტარიფი (₾)<input name="daily" type="number" min="1" max="10000" step="1" required value="${tariff.daily}"></label>
      <label>აღწერა<textarea name="description" required rows="3" maxlength="220">${escapeHtml(tariff.description)}</textarea></label>
      <button class="button primary" type="submit">ცვლილების შენახვა</button></form>`
  }).join('')}</div><p class="dash-note">განახლებული ტარიფი ვრცელდება ახალ შეთავაზებებზე. გაგზავნილ მოთხოვნაში ფიქსირდება გაგზავნისას დათვლილი ფასი.</p>`
}

let editingPlacement = ''
function placementFields(state: Demo) {
  const order = state.orders.find(o => o.id === selectedPlacementOrder)
  const placed = state.placements.find(p => p.id === editingPlacement)
  const ids = order?.channels ?? []
  return `<div class="placement-selects"><label>არხი<select name="channel" id="placement-channel" required>${ids.map(c => option(c, channelLabels[c], placed?.channel)).join('')}</select></label><label>სადგური<select name="brand" id="placement-brand" required></select></label>
    <label>თარიღი<input name="date" type="date" required value="${placed?.date ?? today()}"></label>
    <label>დრო<input name="time" type="time" required value="${placed?.time ?? '13:00'}"></label>
    <div class="form-actions"><button type="submit" class="button primary" ${order ? '' : 'disabled'}>${icon(editingPlacement ? 'check' : 'plus', 16)} ${editingPlacement ? 'ცვლილების შენახვა' : 'დამატება'}</button>${editingPlacement ? '<button type="button" class="button button-outline" data-placement-cancel>გაუქმება</button>' : ''}</div></div>`
}
function placementView(state: Demo) {
  return `<section class="dash-card"><div class="panel-head"><div><h2>${editingPlacement ? 'განთავსების რედაქტირება' : 'ახალი განთავსება'}</h2><p>თბილისის დრო · სატესტო გეგმა</p></div></div>
    <form id="placement-form" class="placement-form"><label>სატესტო მოთხოვნა<select name="order" id="placement-order" required>
      ${state.orders.filter(o => o.status !== 'გაუქმებული' || o.id === selectedPlacementOrder).map(order => option(order.id, `${order.id} · ${brands[order.brand].name}`, selectedPlacementOrder)).join('')}
    </select></label><div id="placement-fields">${placementFields(state)}</div></form></section>
    <section class="dash-card"><div class="panel-head"><h2>დაგეგმილი განთავსებები</h2></div>
      ${state.placements.length ? `<div class="table-scroll" tabindex="0" aria-label="განთავსებების ცხრილი"><table><thead><tr><th>თარიღი და დრო</th><th>კამპანია</th><th>სადგური</th><th>არხი</th><th>მოქმედება</th></tr></thead><tbody>${[...state.placements].sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time)).map(p => {
        const order = state.orders.find(o => o.id === p.orderId)
        return `<tr><td class="currency">${fmtDate(p.date)} · ${p.time}</td><td><a class="order-link" href="#admin/requests/${p.orderId}">${p.orderId}</a>${order ? `<small>${order.status}</small>` : ''}</td><td>${brands[p.brand].name}</td><td>${channelLabels[p.channel]}</td><td><button type="button" class="text-link" data-placement-edit="${p.id}">რედაქტირება</button></td></tr>`
      }).join('')}</tbody></table></div>` : '<div class="empty">განთავსებები ჯერ არ არის დაგეგმილი.</div>'}</section>`
}
function placementBrands(state = loadDemo()) {
  const order = state.orders.find(o => o.id === selectedPlacementOrder)
  const select = root.querySelector<HTMLSelectElement>('#placement-brand')
  const channel = root.querySelector<HTMLSelectElement>('#placement-channel')?.value as Channel | undefined
  if (!select || !order || !channel) return
  const ids = channel === 'fm' ? order.quote.fmBrands : brandIds
  const previous = select.value || state.placements.find(p => p.id === editingPlacement)?.brand || order.brand
  select.innerHTML = brandOptions(ids, previous)
}
function partnersView(state: Demo) {
  return `<section class="dash-card"><div class="panel-head"><h2>პარტნიორის დამატება</h2></div><form id="partner-form" class="inline-form padded-form"><label>სატესტო ორგანიზაცია<input name="name" placeholder="მაგ., რეგიონული პარტნიორი C" maxlength="75" required></label><label>რეგიონი<select name="region">${regions.map(s => option(s)).join('')}</select></label><button type="submit" class="button primary">${icon('plus', 16)} დამატება</button></form></section>
  <section class="dash-card"><div class="panel-head"><h2>პარტნიორების სია</h2><span class="section-note">გამოგონილი ორგანიზაციები</span></div><div class="table-scroll" tabindex="0" aria-label="პარტნიორების ცხრილი"><table><thead><tr><th>ორგანიზაცია</th><th>რეგიონი</th><th>სტატუსი</th><th>მოქმედება</th></tr></thead><tbody>
  ${state.partners.map(p => `<tr><td><b>${escapeHtml(p.name)}</b></td><td>${p.region}</td><td><span class="status status-${p.active ? 2 : 1}">${p.active ? 'აქტიური' : 'განხილვაში'}</span></td><td><button type="button" class="text-link" data-partner="${p.id}">${p.active ? 'განხილვაში გადატანა' : 'გააქტიურება'}</button></td></tr>`).join('')}
  </tbody></table></div></section>`
}
function dashboard(tab: Tab, id: string) {
  const state = loadDemo()
  if (tab === 'placements' && !state.orders.some(o => o.id === selectedPlacementOrder)) {
    selectedPlacementOrder = state.orders.find(o => o.status !== 'გაუქმებული')?.id ?? ''
  }
  const sections = { overview, requests: (d: Demo) => ordersView(d, id), tariffs: tariffsView, placements: placementView, partners: partnersView, editorial: editorialView, engagement: engagementView, contracts: contractsView }
  return `${topbar('admin')}<div class="dashboard shell"><aside class="dash-side">
    <a href="#admin" class="dash-brand">${logo('hereti', 21)}<span><b>${deployment.manager ? 'Hereti Ads Manager' : 'ჰერეთის ქსელი'}</b><small>კომერციული მართვა</small></span></a>
    <nav aria-label="მართვის პანელის განყოფილებები">${tabs.map(([key, title, symbol]) => `<a href="#admin/${key}" ${tab === key ? 'aria-current="page"' : ''}>${icon(symbol, 19)} <span>${title}</span></a>`).join('')}</nav>
    <a class="text-link return-public" href="${stationHref(selectedBrand)}">${icon('back', 15)} სადგურზე დაბრუნება</a>
  </aside><main id="main" class="dash-main">
    <div class="dash-heading"><div><h1>${tabs.find(([key]) => key === tab)![1]}</h1><p>${descriptions[tab]}</p></div>${demoTag()}</div>
    ${storageAvailable ? '' : '<p class="dash-note">ბრაუზერის საცავი მიუწვდომელია. ცვლილებები ინახება გვერდის განახლებამდე.</p>'}
    <div class="dash-content">${sections[tab](state)}</div>
  </main></div>`
}

function currentRoute() {
  const [first, second, third] = location.hash.slice(1).split('/')
  return { first, second, third: third ?? '' }
}
function requestDestination(order: Order) {
  if (!onNetwork || deployment.manager) return '#admin/requests/' + order.id
  const packet = { ...exportRequest(order), engagement: snapshotFor(order.brand) }
  return deployment.managerUrl + '#handoff=' + encodeURIComponent(JSON.stringify(packet))
}
function acceptHandoff() {
  const hash = location.hash
  if (!deployment.manager) {
    if (!hash.startsWith('#editorial=')) return
    let article: Article | undefined
    try {
      if (hash.length < 18000) article = transferArticle(JSON.parse(decodeURIComponent(hash.slice(11))))
    } catch { /* A malformed transfer is rejected below. */ }
    if (article && article.brand === deployment.brand) {
      saveArticle(article)
      history.replaceState(null, '', article.published ? articleHref(article) : '#' + article.brand + '/news')
      showNotice('კონტენტის ცვლილება ამ ბრაუზერში აისახა.')
    } else {
      history.replaceState(null, '', '#' + deployment.brand + '/news')
      showNotice('კონტენტის მიღება ვერ მოხერხდა.')
    }
    return
  }
  if (hash.startsWith('#insights=')) {
    try {
      if (hash.length < 1500) acceptSnapshot(JSON.parse(decodeURIComponent(hash.slice(10))))
    } catch { /* Ignore a malformed analytics snapshot. */ }
    history.replaceState(null, '', '#admin')
    return
  }
  if (!hash.startsWith('#handoff=')) return
  let order: Order | undefined
  try {
    if (hash.length < 16000) {
      const packet = JSON.parse(decodeURIComponent(hash.slice(9))) as RequestTransfer | null
      order = validateRequest(packet)
      if (order && packet?.engagement?.brand === order.brand) acceptSnapshot(packet.engagement)
    }
  } catch { /* A malformed transfer is rejected below. */ }
  const incoming = order
  if (incoming && !loadDemo().orders.some(item => item.id === incoming.id)) {
    updateDemo(draft => draft.orders.unshift(incoming))
  }
  history.replaceState(null, '', incoming ? '#admin/requests/' + incoming.id : '#admin/requests')
  if (!incoming) showNotice('სატესტო მოთხოვნის მიღება ვერ მოხერხდა.')
}
function render(force = false) {
  acceptHandoff()
  const { first, second, third } = currentRoute()
  if (first === 'admin' || deployment.manager) {
    const tab = tabs.find(([key]) => key === second)?.[0] ?? 'overview'
    const screen = [first, tab, third].join('/')
    const changed = currentScreen !== screen
    if (!changed && !force) return
    if (changed && tab === 'placements') {
      editingPlacement = ''
      selectedPlacementOrder = loadDemo().orders.some(o => o.id === third) ? third : ''
    }
    if (changed && deployment.manager && tab === 'requests' && third) {
      selectedBrand = loadDemo().orders.find(order => order.id === third)?.brand ?? selectedBrand
    }
    if (changed && tab === 'requests' && third && filterBrand + filterStatus) {
      filterBrand = ''
      filterStatus = ''
    }
    document.body.dataset.theme = 'admin'
    document.title = deployment.manager ? 'Hereti Ads Manager · მართვის პანელი' : 'მართვის პანელი · ჰერეთის ქსელი'
    root.innerHTML = dashboard(tab, third)
    if (tab === 'placements') placementBrands()
    if (changed) window.scrollTo(0, 0)
    if (changed && tab === 'requests' && third) root.querySelector<HTMLElement>('#order-detail')?.focus()
    currentScreen = screen
    return
  }

  const brand = brandIds.includes(first as BrandId) ? first as BrandId : deployment.brand
  const view = second === 'article' || second === 'advertise' ? second : 'home'
  const screen = ['public', brand, view, view === 'article' ? third : ''].join('/')
  const changed = currentScreen !== screen
  if (changed || force) {
    if (brand !== selectedBrand) {
      audioIntent++
      audioStarting = false
      audio.pause()
      weekend = false
    }
    selectedBrand = brand
    document.body.dataset.theme = brand
    document.title = brands[brand].name + (brand === 'hereti' ? ' FM 102.8 · ამბები კახეთიდან' : ' · სადემონსტრაციო ეთერი')
    if (view === 'article' && changed && articlesFor(brand).some(item => item.id === third)) {
      recordActivity(brand, entry => { entry.views[third] = (entry.views[third] ?? 0) + 1 })
    }
    root.innerHTML = view === 'article' ? articlePage(brand, third) : view === 'advertise' ? offerPage(brand) : brand === 'hereti' ? heretiNewsroom() : publicPage(brand)
    if (view === 'article') {
      const title = root.querySelector('h1')?.textContent
      if (title) document.title = title + ' · ' + brands[brand].name
    }
    updatePlayer()
    currentScreen = screen
  }
  const section = ['news', 'shows', 'schedule', 'latest', 'engagement'].includes(second) ? root.querySelector<HTMLElement>('#' + second) : null
  if (section) {
    requestAnimationFrame(() => {
      section.tabIndex = -1
      section.focus({ preventScroll: true })
      section.scrollIntoView()
    })
  } else if (changed || !second) window.scrollTo(0, 0)
  if (changed && brand === 'hereti' && view !== 'home') {
    const heading = root.querySelector('h1')
    if (heading) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
  }
}

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || modal.open) return
  const menu = root.querySelector<HTMLButtonElement>('.mobile-menu[aria-expanded="true"]')
  if (!menu) return
  menu.setAttribute('aria-expanded', 'false')
  root.querySelector('.site-nav')?.classList.remove('open')
  menu.focus()
})

document.addEventListener('click', event => {
  const target = (event.target as Element).closest<HTMLElement>('button, a')
  if (!target) return
  const d = target.dataset
  const { third } = currentRoute()
  if (d.close !== undefined) modal.close()
  if (d.metricsLink) target.setAttribute('href', deployment.managerUrl + '#insights=' + encodeURIComponent(JSON.stringify(snapshotFor(d.metricsLink as BrandId))))
  if (d.editArticle) {
    editorId = d.editArticle
    render(true)
    root.querySelector<HTMLElement>('#editor-article')?.focus()
  }
  if (d.export) {
    const order = loadDemo().orders.find(item => item.id === d.export)
    if (order) {
      const url = URL.createObjectURL(new Blob([JSON.stringify(exportRequest(order), null, 2)], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = order.id + '.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
  }
  if (d.import !== undefined) root.querySelector<HTMLInputElement>('#request-import')?.click()
  if (d.ad !== undefined) adForm(selectedBrand)
  if (d.shareLink !== undefined) void copyArticleLink()
  if (d.heretiQuiz === 'kakheti' || d.heretiQuiz === 'history') openHeretiQuiz(d.heretiQuiz)
  if (d.category !== undefined) {
    root.querySelector('[data-category][aria-pressed="true"]')?.setAttribute('aria-pressed', 'false')
    target.setAttribute('aria-pressed', 'true')
    refreshDiscovery()
  }
  if (d.allContent !== undefined) {
    refreshDiscovery(true)
    root.querySelector<HTMLElement>('#discover-results .story')?.focus()
  }
  if (d.format) {
    root.querySelector('[data-format][aria-pressed="true"]')?.setAttribute('aria-pressed', 'false')
    target.setAttribute('aria-pressed', 'true')
    root.querySelector<HTMLElement>('#format-preview')!.innerHTML = formatPreview(selectedBrand, d.format)
  }
  if (d.play !== undefined) void togglePlay()
  if (d.menu !== undefined) {
    const open = target.getAttribute('aria-expanded') !== 'true'
    target.setAttribute('aria-expanded', String(open))
    root.querySelector('.site-nav')?.classList.toggle('open', open)
  }
  if (target.closest('.site-nav')) {
    root.querySelector('.site-nav')?.classList.remove('open')
    root.querySelector('[data-menu]')?.setAttribute('aria-expanded', 'false')
  }
  if (target.matches('a[href^="#"]') && target.getAttribute('href') === location.hash) render()
  if (d.mute !== undefined) {
    if (audio.muted || audio.volume === 0) {
      if (audio.volume === 0) audio.volume = previousVolume
      audio.muted = false
    } else audio.muted = true
  }
  if (d.day) {
    weekend = d.day === 'weekend'
    const content = root.querySelector<HTMLElement>('#schedule-content')!
    content.innerHTML = schedule(brands[selectedBrand])
    content.querySelector<HTMLElement>(`[data-day="${d.day}"]`)?.focus()
  }
  if (d.show !== undefined) {
    const show = brands[selectedBrand].shows[Number(d.show)]
    if (show) openModal(`<article class="modal-head story-detail">${modalClose()}<span class="section-note">სამუშაო დღეები · ${show.time}</span><h2 id="modal-title">${show.title}</h2><p>${show.description}</p><button type="button" class="button primary" data-play>ეთერის მოსმენა</button></article>`)
    updatePlayer()
  }
  if (d.partner) {
    updateDemo(draft => {
      const partner = draft.partners.find(p => p.id === d.partner)
      if (partner) partner.active = !partner.active
    })
    render(true)
    root.querySelector<HTMLElement>(`[data-partner="${d.partner}"]`)?.focus()
    showNotice('პარტნიორის სტატუსი განახლდა.')
  }
  if (d.placementEdit || d.placementCancel !== undefined) {
    const p = loadDemo().placements.find(item => item.id === d.placementEdit)
    editingPlacement = p?.id ?? ''
    if (p) selectedPlacementOrder = p.orderId
    else if (third) selectedPlacementOrder = third
    render(true)
    root.querySelector<HTMLElement>('#placement-order')?.focus()
    root.querySelector('#placement-form')?.scrollIntoView({ block: 'nearest' })
  }
})
document.addEventListener('input', event => {
  const target = event.target as HTMLInputElement
  if (target.id === 'content-search') refreshDiscovery()
  if (target.id === 'volume') {
    const level = Number(target.value) / 100
    audio.volume = level
    if (level > 0) previousVolume = level
    audio.muted = false
    updatePlayer()
  }
  if (target.closest('#ad-form')) renderQuote()
})
async function importRequest(input: HTMLInputElement) {
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  let order: Order | undefined
  try {
    if (file.size <= 8192) order = validateRequest(JSON.parse(await file.text()))
  } catch { /* The message below covers unreadable or invalid files. */ }
  if (!order) { showNotice('ფაილი სატესტო მოთხოვნის ფორმატს ვერ აკმაყოფილებს.'); return }
  const incoming = order
  const existing = loadDemo().orders.some(item => item.id === incoming.id)
  if (existing) {
    showNotice('ეს მოთხოვნა უკვე არსებობს.')
  } else {
    updateDemo(draft => draft.orders.unshift(incoming))
    showNotice('სატესტო მოთხოვნა მიღებულია.')
  }
  location.hash = '#admin/requests/' + order.id
}

document.addEventListener('change', event => {
  const target = event.target as HTMLSelectElement
  if (target.id === 'news-municipality') refreshDiscovery()
  if (target.id === 'editor-brand' || target.id === 'editor-article') {
    if (target.id === 'editor-brand') {
      editorBrand = target.value as BrandId
      editorId = ''
    } else editorId = target.value
    render(true)
    root.querySelector<HTMLElement>('#' + target.id)?.focus()
  }
  if (event.target instanceof HTMLInputElement && event.target.id === 'request-import') void importRequest(event.target)
  if (target.closest('#ad-form')) renderQuote()
  if (target.id === 'brand-filter' || target.id === 'status-filter') {
    if (target.id === 'brand-filter') filterBrand = target.value
    else filterStatus = target.value
    root.querySelector<HTMLElement>('#order-table')!.innerHTML = orderTable(filteredOrders(loadDemo()), currentRoute().third)
  }
  if (target.id === 'placement-order') {
    selectedPlacementOrder = target.value
    const state = loadDemo()
    root.querySelector<HTMLElement>('#placement-fields')!.innerHTML = placementFields(state)
    placementBrands(state)
  }
  if (target.id === 'placement-channel') placementBrands()
})
document.addEventListener('submit', event => {
  const form = event.target as HTMLFormElement
  event.preventDefault()
  const data = new FormData(form)
  if (form.id === 'hereti-quiz') scoreHeretiQuiz(form)
  if (form.id === 'ad-form') sendRequest(form)
  if (form.id === 'quiz-form' || form.id === 'poll-form') {
    const choice = data.get('choice')
    const value = Number(choice)
    if (choice === null || !Number.isInteger(value) || value < 0 || value > 2) return
    const key = form.id === 'quiz-form' ? 'quiz' : 'vote'
    recordActivity(selectedBrand, entry => { entry[key] ??= value })
    const section = root.querySelector<HTMLElement>('#engagement')!
    section.innerHTML = engagementSection(selectedBrand)
    const result = section.querySelector<HTMLElement>('#' + form.id + ' [role="status"]')
    if (result) { result.tabIndex = -1; result.focus() }
  }
  if (form.id === 'editorial-form') {
    const id = editorId || editorBrand + '-' + newId('AR').slice(3).toLowerCase()
    const article = transferArticle({ id, brand: editorBrand, category: data.get('category'), image: data.get('image'), title: data.get('title'), body: data.get('body'), published: data.get('published') === 'live' })
    if (!article) { showNotice('შეავსე სადემონსტრაციო სათაური და ტექსტი.'); return }
    saveArticle(article)
    editorId = article.id
    render(true)
    root.querySelector<HTMLElement>('#editorial-form button[type=submit]')?.focus()
    showNotice('სადემონსტრაციო მასალა შენახულია.')
  }
  if (form.hasAttribute('data-performance-form')) {
    const results = { impressions: Number(data.get('impressions')), clicks: Number(data.get('clicks')), spots: Number(data.get('spots')) }
    if (results.clicks > results.impressions || Object.values(results).some(n => !Number.isInteger(n) || n < 0 || n > 1000000000)) {
      showNotice('დაწკაპებების რაოდენობა ჩვენებებს არ უნდა აღემატებოდეს.')
      return
    }
    updateDemo(draft => {
      const order = draft.orders.find(o => o.id === data.get('id'))
      if (order) order.results = results
    })
    render(true)
    const details = root.querySelector<HTMLDetailsElement>('.performance')
    if (details) details.open = true
    details?.querySelector<HTMLElement>('button[type=submit]')?.focus()
    showNotice('სატესტო შედეგები შენახულია.')
  }
  if (form.hasAttribute('data-status-form')) {
    updateDemo(draft => {
      const order = draft.orders.find(o => o.id === data.get('id'))
      const status = data.get('status') as Status
      if (order && statuses.includes(status)) {
        if (status === 'დადასტურებული' && order.status !== status) order.confirmedOn ??= today()
        order.status = status
      }
    })
    render(true)
    root.querySelector<HTMLElement>('[data-status-form] button')?.focus()
    showNotice('კამპანიის სტატუსი შენახულია.')
  }
  const tariffKey = form.dataset.tariffForm as PackageKey | undefined
  if (tariffKey && packageKeys.includes(tariffKey)) {
    const name = String(data.get('name')).trim()
    const description = String(data.get('description')).trim()
    const daily = Number(data.get('daily'))
    if (!name || !description || !Number.isInteger(daily) || daily < 1 || daily > 10000) {
      showNotice('შეავსე დასახელება, აღწერა და დღიური ტარიფი.')
      return
    }
    updateDemo(draft => { draft.tariffs[tariffKey] = { name, daily, description } })
    form.querySelector('h2')!.textContent = name
    showNotice('სატესტო ტარიფი შენახულია.')
  }
  if (form.id === 'partner-form') {
    const name = String(data.get('name')).trim()
    const region = data.get('region') as Region
    if (!name || !regions.includes(region)) {
      showNotice('მიუთითე სატესტო ორგანიზაციის დასახელება და რეგიონი.')
      return
    }
    updateDemo(draft => draft.partners.push({ id: newId('PT'), name, region, active: false }))
    render(true)
    root.querySelector<HTMLElement>('#partner-form input')?.focus()
    showNotice('სატესტო პარტნიორი დაემატა.')
  }
  if (form.id === 'placement-form') {
    const state = loadDemo()
    const order = state.orders.find(o => o.id === data.get('order'))
    const channel = data.get('channel') as Channel
    const brand = data.get('brand') as BrandId
    const date = String(data.get('date'))
    const time = String(data.get('time'))
    if (!order || order.status === 'გაუქმებული' || !order.channels.includes(channel) || !(channel === 'fm' ? order.quote.fmBrands : brandIds).includes(brand)) {
      showNotice('აირჩიე მოქმედი სატესტო მოთხოვნა და შესაბამისი არხი.')
      return
    }
    if (state.placements.some(p => p.id !== editingPlacement && p.brand === brand && p.channel === channel && p.date === date && p.time === time)) {
      showNotice('ამ სადგურსა და არხზე ეს დრო უკვე დაკავებულია.')
      return
    }
    const placed = { id: editingPlacement || newId('PL'), orderId: order.id, channel, brand, date, time }
    updateDemo(draft => {
      if (editingPlacement) draft.placements = draft.placements.map(p => p.id === editingPlacement ? placed : p)
      else draft.placements.push(placed)
    })
    editingPlacement = ''
    render(true)
    root.querySelector<HTMLElement>('#placement-order')?.focus()
    showNotice('სატესტო განთავსება შენახულია.')
  }
})
window.addEventListener('hashchange', () => {
  if (modal.open) modal.close()
  render()
})
window.addEventListener('storage', event => {
  if (event.key !== storageKey) return
  renderQuote()
  const route = currentRoute()
  if (route.first === 'admin' && ['overview', 'requests', undefined].includes(route.second)) render(true)
})
render()
