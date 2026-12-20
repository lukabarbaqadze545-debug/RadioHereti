const heretiDateTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'numeric', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Tbilisi'
})
const heretiClock = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Tbilisi'
})

function heretiCurrentProgramme(now = new Date()) {
  const time = heretiClock.formatToParts(now)
  const part = (key: string) => time.find(item => item.type === key)?.value
  const shows = part('weekday') === 'Sat' || part('weekday') === 'Sun' ? brands.hereti.weekend : brands.hereti.shows
  return shows.filter(show => show.time <= `${part('hour')}:${part('minute')}`).at(-1)?.title ?? 'ჰერეთის მუსიკალური პაუზა'
}

function heretiMiniPlayer() {
  return `<aside class="hereti-dock" aria-label="ჰერეთის სადემონსტრაციო პლეერი"><div class="shell">${player('hereti')}</div></aside>`
}

function heretiTime(article: Article) {
  const metadata = heretiMetadata.get(article.id)
  if (!metadata) return ''
  const parts = heretiDateTime.formatToParts(Date.parse(metadata.publishedAt))
  const value = (key: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === key)?.value
  return `<time datetime="${metadata.publishedAt}">${value('day')} ${months[Number(value('month')) - 1]} ${value('year')} · ${value('hour')}:${value('minute')}</time>`
}

function heretiArticleCredits(article: Article) {
  const metadata = heretiMetadata.get(article.id)
  const minutes = Math.max(1, Math.ceil(article.body.trim().split(/\s+/).length / 180))
  return `<div class="hereti-credits">${heretiTime(article)}
    ${metadata?.author ? `<span>${metadata.author}</span>` : ''}<span>${minutes} წთ საკითხავი</span>
    <button class="text-link" type="button" data-share-link>ბმულის კოპირება</button></div>`
}

async function copyArticleLink() {
  const url = location.href
  try {
    await navigator.clipboard.writeText(url)
    showNotice('სტატიის ბმული დაკოპირდა.')
  } catch {
    openModal(`<div class="modal-head">${modalClose()}<h2 id="modal-title">სტატიის ბმული</h2>
      <label for="article-link">დააკოპირე ბმული</label><input id="article-link" readonly value="${escapeHtml(url)}"></div>`)
    modal.querySelector<HTMLInputElement>('#article-link')?.select()
  }
}

function heretiRelated(article: Article) {
  const municipality = heretiMetadata.get(article.id)?.municipality
  const score = (candidate: Article) => Number(candidate.category === article.category) +
    2 * Number(Boolean(municipality && heretiMetadata.get(candidate.id)?.municipality === municipality))
  const related = articlesFor('hereti').filter(candidate => candidate.id !== article.id)
    .sort((a, b) => score(b) - score(a)).slice(0, 3)
  if (!related.length) return ''
  return `<section class="hereti-related" aria-labelledby="related-title">
    <div class="section-title"><h2 id="related-title">მსგავსი მასალები</h2></div>
    <div class="story-grid">${related.map(card => storyCard(card)).join('')}</div></section>`
}

function heretiLatest(articles: Article[]) {
  const recent = articles.filter(article => heretiMetadata.has(article.id)).sort((a, b) =>
    heretiMetadata.get(b.id)!.publishedAt.localeCompare(heretiMetadata.get(a.id)!.publishedAt)).slice(0, 5)
  return `<section class="hereti-latest" id="latest" aria-labelledby="latest-title">
    <div class="section-title"><h2 id="latest-title">უახლესი</h2></div>
    <ol>${recent.map(article => `<li><a href="${articleHref(article)}"><small>${heretiTime(article)}</small>
      <strong>${escapeHtml(article.title)}</strong></a></li>`).join('')}</ol>
    <a class="text-link" href="#hereti/news">ყველა მასალა ${icon('arrows', 15)}</a>
  </section>`
}

function heretiNewsroom() {
  const articles = articlesFor('hereti')
  const features = ['hereti-3', 'hereti-region05', 'hereti-region02'].flatMap(id => articles.find(article => article.id === id) ?? [])
  const lead = features[0] ?? articles[0]
  return `${publicHeader('hereti')}<main id="main" class="hereti-newsroom">
    <div class="shell hereti-radio-strip">
      <div><strong>რადიო კახეთიდან</strong><span>სადემონსტრაციო აუდიო</span></div>
      <a href="#hereti/schedule" class="text-link">${icon('clock', 16)} განრიგი</a>
      <button type="button" class="button primary" data-play>${icon('play', 18)} <span>დემოს მოსმენა</span></button>
    </div>
    <section class="shell hereti-front" aria-labelledby="hereti-front-title">
      <div class="section-title"><h1 id="hereti-front-title">მთავარი ამბები</h1><span class="section-note">სადემონსტრაციო მასალები</span></div>
      <div class="hereti-front-grid">
        ${lead ? storyCard(lead, true) : '<p class="empty">გამოქვეყნებული ამბები ჯერ არ არის.</p>'}
        <div class="hereti-secondary">${features.slice(1).map(card => storyCard(card)).join('')}</div>
        ${heretiLatest(articles)}
      </div>
    </section>
    <aside class="shell hereti-commercial" aria-label="სადემონსტრაციო რეკლამა">
      <div><span class="eyebrow">რეკლამა · დემო</span><h2>რეკლამა ჰერეთზე</h2><p>დაგეგმე კამპანია კახეთის აუდიტორიისთვის FM ეთერში და ციფრულ არხებზე.</p></div>
      <a class="button button-outline" href="#hereti/advertise">განათავსე რეკლამა ${icon('arrows', 16)}</a>
    </aside>
    <section id="news" class="shell content-section hereti-archive">
      <div class="section-title"><h2>ამბები კახეთიდან</h2></div>${discovery('hereti')}
    </section>
    <section class="shell engagement-section" id="engagement">${engagementSection('hereti')}</section>
    ${broadcasting('hereti')}
  </main>${bottom('hereti')}${heretiMiniPlayer()}`
}

const heretiQuizzes = {
  kakheti: {
    title: 'როგორ იცნობ კახეთს?',
    questions: [
      { question: 'რომელი მდინარე მიედინება კახეთის ველზე?', choices: ['ენგური', 'ალაზანი', 'რიონი'], correct: 1, explanation: 'ალაზანი კახეთის ველის მთავარი მდინარეა.' },
      { question: 'რომელ მუნიციპალიტეტშია წინანდალი?', choices: ['თელავი', 'ახმეტა', 'ლაგოდეხი'], correct: 0, explanation: 'წინანდალი თელავის მუნიციპალიტეტში მდებარეობს.' },
      { question: 'რომელ მუნიციპალიტეტშია ვაშლოვანის დაცული ტერიტორიები?', choices: ['გურჯაანი', 'ყვარელი', 'დედოფლისწყარო'], correct: 2, explanation: 'ვაშლოვანის დაცული ტერიტორიები დედოფლისწყაროს მუნიციპალიტეტშია.' }
    ]
  },
  history: {
    title: 'რამდენად კარგად იცნობ საქართველოს ისტორიას?',
    questions: [
      { question: 'რომელ წელს გაიმართა დიდგორის ბრძოლა?', choices: ['1121', '1184', '1204'], correct: 0, explanation: 'დიდგორის ბრძოლა 1121 წელს გაიმართა.' },
      { question: 'ვინ ხელმძღვანელობდა საქართველოს დიდგორის ბრძოლაში?', choices: ['გიორგი ბრწყინვალე', 'დავით აღმაშენებელი', 'ერეკლე II'], correct: 1, explanation: 'საქართველოს ლაშქარს დავით IV აღმაშენებელი ხელმძღვანელობდა.' },
      { question: 'როდის გამოცხადდა საქართველოს დემოკრატიული რესპუბლიკის დამოუკიდებლობა?', choices: ['9 აპრილი, 1991', '25 თებერვალი, 1921', '26 მაისი, 1918'], correct: 2, explanation: 'საქართველოს დამოუკიდებლობის აქტი 1918 წლის 26 მაისს მიიღეს.' }
    ]
  }
} as const

type HeretiQuiz = keyof typeof heretiQuizzes

function heretiQuizCards() {
  return `<div class="hereti-quiz-cards">${Object.entries(heretiQuizzes).map(([id, quiz]) => `<article class="interaction-card">
    <span class="eyebrow">ქვიზი · ${quiz.questions.length} კითხვა</span><h3>${quiz.title}</h3>
    <button type="button" class="button button-outline" data-hereti-quiz="${id}">ქვიზის დაწყება ${icon('arrows', 15)}</button>
  </article>`).join('')}</div>`
}

function openHeretiQuiz(id: HeretiQuiz) {
  const quiz = heretiQuizzes[id]
  openModal(`<div class="modal-head">${modalClose()}<h2 id="modal-title" tabindex="-1">${quiz.title}</h2></div>
    <form class="hereti-quiz-form" id="hereti-quiz" data-quiz="${id}">
      ${quiz.questions.map((question, i) => `<fieldset><legend>${question.question}</legend>
        ${question.choices.map((choice, index) => `<label><input type="radio" name="answer-${i}" value="${index}" required> ${choice}</label>`).join('')}
      </fieldset>`).join('')}
      <button class="button primary" type="submit">შედეგის ნახვა</button>
    </form>`)
  modal.querySelector<HTMLElement>('#modal-title')?.focus()
}

function scoreHeretiQuiz(form: HTMLFormElement) {
  const id = form.dataset.quiz as HeretiQuiz
  const quiz = heretiQuizzes[id]
  const data = new FormData(form)
  const answers = quiz.questions.map((_, i) => data.get('answer-' + i))
  if (!answers.every(answer => typeof answer === 'string' && /^[0-2]$/.test(answer))) return
  const score = quiz.questions.filter((question, i) => question.correct === Number(answers[i])).length
  recordActivity('hereti', activity => { activity.quiz ??= 0 })
  openModal(`<div class="modal-head">${modalClose()}<p>${quiz.title}</p><h2 id="modal-title" tabindex="-1">${score} / ${quiz.questions.length} სწორი პასუხი</h2></div>
    <div class="hereti-quiz-form"><ol>${quiz.questions.map((question, i) => `<li><strong>${question.correct === Number(answers[i]) ? 'სწორია' : 'სწორი პასუხი'} · ${question.choices[question.correct]}</strong><p>${question.explanation}</p></li>`).join('')}</ol>
    <button type="button" class="button button-outline" data-hereti-quiz="${id}">თავიდან ცდა</button></div>`)
  modal.querySelector<HTMLElement>('#modal-title')?.focus()
}
