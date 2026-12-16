const params = new URLSearchParams(location.search)
const direction = ['original','notebook'].includes(params.get('direction')) ? params.get('direction') : 'studio'
document.documentElement.dataset.direction = direction
document.documentElement.dataset.dark = params.get('dark') === '1' ? 'true' : 'false'
const initialScreen = params.get('screen')
let screen = ['home', 'library', 'set'].includes(initialScreen) ? initialScreen : 'home'
let cardIndex = 0
let flipped = false
let folder = 'all'
let search = ''
let noticeTimer
const escapeAttribute = value => value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const cards = [
  { term: '你好', pinyin: 'Nǐ hǎo', meaning: 'Xin chào', example: '你好，很高兴认识你。', translation: 'Xin chào, rất vui được làm quen với bạn.' },
  { term: '谢谢', pinyin: 'Xièxie', meaning: 'Cảm ơn', example: '谢谢你的帮助。', translation: 'Cảm ơn sự giúp đỡ của bạn.' },
  { term: '再见', pinyin: 'Zàijiàn', meaning: 'Tạm biệt', example: '明天见，再见！', translation: 'Hẹn gặp ngày mai, tạm biệt!' },
  { term: '朋友', pinyin: 'Péngyou', meaning: 'Bạn bè', example: '他是我的朋友。', translation: 'Anh ấy là bạn của tôi.' },
  { term: '名字', pinyin: 'Míngzi', meaning: 'Tên', example: '你叫什么名字？', translation: 'Bạn tên là gì?' },
  { term: '认识', pinyin: 'Rènshi', meaning: 'Quen biết', example: '认识你很高兴。', translation: 'Rất vui được làm quen với bạn.' },
  { term: '请', pinyin: 'Qǐng', meaning: 'Mời, xin', example: '请坐。', translation: 'Mời ngồi.' },
  { term: '对不起', pinyin: 'Duìbuqǐ', meaning: 'Xin lỗi', example: '对不起，我来晚了。', translation: 'Xin lỗi, tôi đến muộn.' },
  { term: '没关系', pinyin: 'Méi guānxi', meaning: 'Không sao', example: '没关系，请进。', translation: 'Không sao, mời vào.' },
  { term: '早上好', pinyin: 'Zǎoshang hǎo', meaning: 'Chào buổi sáng', example: '老师，早上好！', translation: 'Thưa thầy/cô, chào buổi sáng!' },
  { term: '晚安', pinyin: 'Wǎn’ān', meaning: 'Chúc ngủ ngon', example: '晚安，明天见。', translation: 'Chúc ngủ ngon, hẹn gặp ngày mai.' },
  { term: '欢迎', pinyin: 'Huānyíng', meaning: 'Chào mừng', example: '欢迎来到这里。', translation: 'Chào mừng bạn đến đây.' },
]
const sets = [
  { id: 'greetings', symbol: '你好', language: 'Tiếng Trung', title: 'Mở lời bằng tiếng Trung', subtitle: 'HSK 1 · Chào hỏi & làm quen', count: 12, learned: 7, folder: 'chinese', updated: 'Vừa học hôm nay', color: 'jade' },
  { id: 'daily', symbol: '日常', language: 'Tiếng Trung', title: 'Một ngày thường nhật', subtitle: 'HSK 1 · Hoạt động hằng ngày', count: 24, learned: 6, folder: 'chinese', updated: 'Cập nhật hôm qua', color: 'amber' },
  { id: 'english', symbol: 'Hello', language: 'Tiếng Anh', title: 'Small talk, big connections', subtitle: 'A1 · Những cuộc trò chuyện đầu tiên', count: 20, learned: 0, folder: 'english', updated: 'Chưa bắt đầu', color: 'blue' },
]
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"></use></svg>`
const arrow = icon('arrow')
const brand = () => `<button type="button" class="brand" data-go="home" aria-label="${direction==='original'?'Quizlet':'Yuban SelfLingo'}, trang chủ"><svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11"/><path d="M11 10v7l9 7 9-7v-7M20 24v8M14 12l6 5 6-5"/></svg><span class="wordmark">${direction==='original'?'Quizlet':'Yuban<small>SelfLingo</small>'}</span></button>`
function header() {
  return `<header class="topbar"><div class="topbar-inner">${brand()}<nav class="desktop-nav" aria-label="Điều hướng chính"><button type="button" data-demo="Khám phá">${icon('compass')} Khám phá</button><button type="button" data-go="library" class="${screen==='library'?'selected':''}">${icon('book')} Thư viện của tôi</button></nav><label class="header-search">${icon('search')}<input type="search" placeholder="Tìm kiếm bộ thẻ, từ vựng, môn học…" aria-label="Tìm trong thư viện" data-global-search></label><div class="header-actions"><button type="button" class="button primary compact" data-demo="Tạo học phần">${icon('plus')}<span>Tạo học phần</span></button><button type="button" class="avatar" data-demo="Hồ sơ" aria-label="Hồ sơ mẫu của An">A</button><button type="button" class="icon-button menu-button" aria-label="Mở điều hướng" aria-expanded="false" id="mobile-menu-toggle">${icon('menu')}</button></div></div><nav id="mobile-menu" aria-label="Điều hướng trên điện thoại" hidden><button type="button" data-go="home">Trang chủ</button><button type="button" data-demo="Khám phá">Khám phá</button><button type="button" data-go="library">Thư viện của tôi</button></nav></header>`
}
function footer() {
  return `<footer class="app-footer"><div class="footer-grid"><div>${brand()}<p>${direction==='original'?'Nền tảng học tập flashcard trực tuyến thông minh.':'Tự học ngoại ngữ, luôn có bạn đồng hành.'}</p></div><div><h3>Tính năng học tập</h3><button type="button" data-go="set">Thẻ ghi nhớ (Flashcards)</button><button type="button" data-demo="Chế độ Học">Chế độ Học (Learn)</button><button type="button" data-demo="Kiểm tra">Chế độ Kiểm tra (Test)</button><button type="button" data-demo="Ghép thẻ">Trò chơi Ghép thẻ (Match)</button></div><div><h3>Khám phá</h3><button type="button" data-go="library">Kho học phần</button><button type="button" data-go="library">Thư viện của tôi</button><button type="button" data-demo="Tạo học phần">Tạo học phần mới</button></div><div><h3>Về ${direction==='original'?'Quizlet Clone':'Yuban'}</h3><p>Học theo nhịp của bạn.</p><p>Tiếng Trung · Tiếng Anh</p></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} ${direction==='original'?'Quizlet Clone':'Yuban SelfLingo'}. All rights reserved.</span><span>Học tập và kết nối.</span></div></footer>`
}
function home() {
  const title = direction === 'original' ? 'Quizlet Flashcard' : 'Yuban'
  return `<main class="home-page"><section class="hero content"><div class="hero-copy"><div class="hero-badge">${icon('book')} ${direction === 'original' ? 'Phương pháp học tập flashcard hiệu quả hàng đầu' : 'Tự học ngoại ngữ, luôn có bạn đồng hành'}</div><h1>${direction === 'original' ? 'Ghi nhớ mọi kiến thức với' : 'Ghi nhớ và giao tiếp cùng'}<br><em>${title}</em></h1><p class="hero-description">Học từ vựng tiếng Trung, tiếng Anh và ôn tập kiến thức của bạn. Luyện tập bằng thẻ ghi nhớ, bài kiểm tra và các chế độ nghe, nói, hội thoại.</p><div class="hero-actions"><button type="button" class="button primary" data-go="library">Tạo học phần miễn phí ${arrow}</button><button type="button" class="button secondary" data-go="set">Khám phá kho học phần</button></div></div><div class="sample-card"><div class="sample-top"><span>THẺ MẪU · TIẾNG TRUNG GIAO TIẾP</span><span class="small-tag success">Đã ghi nhớ</span></div><div class="sample-middle"><span class="hanzi" lang="zh">你好</span><span class="pinyin">Nǐ hǎo · Lời chào</span><strong>Xin chào</strong></div><div class="sample-bottom"><span>Chế độ · Lật thẻ & phát âm</span><button type="button" class="text-button" data-go="set">Nhấn để học thử ${arrow}</button></div></div></section><section class="path-section content"><div class="section-title"><div><span class="small-tag">Chế độ học đa dạng</span><h2>4 phương thức ôn luyện toàn diện</h2><p>Tùy biến cách học để phù hợp với từng giai đoạn tiếp thu và ôn thi.</p></div></div><div class="path-grid">${[
    ['book','Thẻ ghi nhớ (Flashcards)','Lật thẻ, nghe phát âm và làm quen với từ vựng mới.'],
    ['target','Chế độ Học (Learn)','Trắc nghiệm thích ứng và ôn lại các từ chưa nhớ.'],
    ['check','Chế độ Kiểm tra (Test)','Tự kiểm tra với trắc nghiệm, đúng/sai và tự luận.'],
    ['flip','Ghép thẻ (Match)','Ghép thuật ngữ với định nghĩa qua trò chơi tính giờ.'],
  ].map(([symbol,name,description])=>`<button type="button" class="path-card" data-go="set"><span class="mode-icon">${icon(symbol)}</span><h3>${name}</h3><p>${description}</p></button>`).join('')}</div></section><section class="closing-line"><h2>Sẵn sàng nâng cao hiệu quả học tập?</h2><p>Tạo học phần đầu tiên và bắt đầu theo nhịp của bạn.</p><button type="button" class="button secondary" data-go="library">Bắt đầu miễn phí ngay ${arrow}</button></section></main>`
}
function progress(value, max, label) {
  return `<div class="progress-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${value}"><span style="width:${value / max * 100}%"></span></div>`
}
function setTile(set) {
  return `<div class="set-tile"><span class="small-tag">${set.language}</span><button type="button" class="set-title" data-open-set="${set.id}"><h3>${set.title}</h3></button><p>${set.subtitle}</p><div class="tile-meta">${icon('book')} ${set.count} thẻ <span>·</span> Công khai</div><div class="tile-folder">${icon('folder')} ${set.folder==='chinese'?'Tiếng Trung':'Tiếng Anh'}</div><div class="tile-footer"><span class="small-avatar">A</span><span>An Nguyễn</span><button type="button" class="text-button" data-open-set="${set.id}">Học ngay ${arrow}</button></div></div>`
}
function library() {
  return `<main class="content library-page"><div class="page-heading"><div><h1>Thư viện của tôi</h1><p>Sắp xếp học phần vào các thư mục để quản lý gọn gàng và ôn tập hiệu quả.</p></div><div class="heading-actions"><button type="button" class="button secondary" data-demo="Tạo thư mục">${icon('folder')} Tạo thư mục</button><button type="button" class="button primary" data-demo="Tạo học phần">${icon('plus')} Tạo học phần mới</button></div></div><section class="stats-grid" aria-label="Thống kê thư viện">${[['book','3','Học phần'],['folder','2','Thư mục'],['book','56','Tổng số thẻ'],['compass','3','Công khai']].map(([symbol,count,label])=>`<div class="stat-card"><span class="mode-icon">${icon(symbol)}</span><div><strong>${count}</strong><span>${label}</span></div></div>`).join('')}</section><section class="folders-section"><div class="section-title"><h2>${icon('folder')} Thư mục của tôi <small>(2)</small></h2><button type="button" class="text-button" data-demo="Tạo thư mục">${icon('plus')} Thêm thư mục</button></div><div class="folders-grid">${[['chinese','Tiếng Trung','2 học phần','Từ vựng HSK và giao tiếp hằng ngày'],['english','Tiếng Anh','1 học phần','Ôn tập và luyện giao tiếp cơ bản']].map(([id,name,count,description])=>`<button type="button" class="folder-tile" data-folder="${id}" aria-pressed="${folder===id}"><div><span class="mode-icon">${icon('folder')}</span><span><strong>${name}</strong><small>${count}</small></span></div><p>${description}</p></button>`).join('')}</div></section><section class="collection"><div class="collection-header"><h2>Danh sách học phần <small>(<span id="result-count">${filteredSets().length}</span>)</small></h2><label class="collection-search">${icon('search')}<input type="search" aria-label="Tìm bộ thẻ mẫu" placeholder="Tìm kiếm học phần…" id="collection-search" value="${escapeAttribute(search)}"></label></div><div class="folder-list" role="group" aria-label="Lọc học phần">${[['all','Tất cả (3)'],['uncategorized','Chưa phân loại (0)'],['chinese','Tiếng Trung (2)'],['english','Tiếng Anh (1)']].map(([id,name])=>`<button type="button" class="folder-button ${folder===id?'active':''}" data-folder="${id}" aria-pressed="${folder===id}">${id==='chinese'||id==='english'?icon('folder'):''}${name}</button>`).join('')}</div><div class="sets-grid" id="sets-grid">${filteredSets().map(setTile).join('')}</div><div id="empty-state" class="empty-state" ${filteredSets().length?'hidden':''}><p>Không có học phần nào khớp với bộ lọc hiện tại.</p><button type="button" class="button secondary" data-reset-search>Xem tất cả học phần</button></div></section></main>`
}
function filteredSets() {
  const normalize = value => value.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
  return sets.filter(set => (folder === 'all' || set.folder === folder) && normalize(`${set.title} ${set.subtitle} ${set.language} ${set.symbol}`).includes(normalize(search)))
}
function studyCard() {
  const card=cards[cardIndex]
  return `<div class="flashcard ${flipped?'is-flipped':''}"><span class="flashcard-label">${flipped?'ĐỊNH NGHĨA':'THUẬT NGỮ'}</span><button type="button" class="sound-card icon-button" data-speak="${card.term}" aria-label="Nghe phát âm ${card.pinyin}">${icon('sound')}</button><button type="button" class="flashcard-face" data-flip aria-label="${flipped?'Xem mặt chữ Hán':'Lật thẻ để xem nghĩa'}" aria-pressed="${flipped}">${flipped?`<strong class="meaning">${card.meaning}</strong><p class="example" lang="zh">VD · ${card.example}</p><p class="translation">${card.translation}</p>`:`<span class="study-hanzi" lang="zh">${card.term}</span><span class="study-pinyin">${card.pinyin}</span>`}<span class="flip-hint">${flipped?'Nhấn chuột để lật lại thuật ngữ':'Nhấn chuột hoặc phím Space để xem định nghĩa'}</span></button></div><div class="flashcard-controls"><button type="button" class="button secondary shuffle" data-shuffle>${icon('flip')}<span>Trộn thẻ</span></button><div class="card-navigation"><button type="button" class="icon-button previous" data-step="-1" aria-label="Thẻ trước" ${cardIndex===0?'disabled':''}>${arrow}</button><strong id="card-counter">${cardIndex+1} / ${cards.length}</strong><button type="button" class="icon-button" data-step="1" aria-label="Thẻ tiếp theo" ${cardIndex===cards.length-1?'disabled':''}>${arrow}</button></div><button type="button" class="text-button flip-button" data-flip>${icon('flip')}<span>Lật thẻ</span></button></div>${progress(cardIndex+1,cards.length,'Vị trí trong bộ thẻ')}<p class="keyboard-note">Space để lật · ← → để chuyển thẻ</p>`
}
function termRow(card) {
  return `<div class="term-row"><span class="term-hanzi" lang="zh">${card.term}<small class="term-pinyin">${card.pinyin}</small></span><span>${card.meaning}<small lang="zh">${card.example}</small></span><button type="button" class="icon-button" data-speak="${card.term}" aria-label="Nghe ${card.pinyin}">${icon('sound')}</button></div>`
}
function setPage() {
  const modes=[['mic','Speaking','Luyện nói AI'],['compass','Hội thoại','Giao tiếp A/B'],['book','Ngữ pháp','Sắp xếp câu'],['book','Đọc hiểu','Bài đọc ngữ cảnh'],['target','Học','Thích ứng'],['check','Kiểm tra','Làm bài thi'],['sound','Nghe Chép','Luyện chính tả'],['flip','Ghép thẻ','Trò chơi tốc độ'],['edit','Dịch câu AI','Việt → Trung (HSK)']]
  return `<main class="content set-page"><div class="set-heading"><div><button type="button" class="text-button back-link" data-go="library"><span class="previous">${arrow}</span> Tất cả học phần</button><div class="set-title-line"><h1>Mở lời bằng tiếng Trung</h1><span class="small-tag">Công khai</span></div><p>Những câu chào hỏi đầu tiên để bắt đầu một cuộc trò chuyện.</p></div><div class="heading-actions"><button type="button" class="button secondary" data-demo="Lưu vào thư mục">${icon('folder')} Lưu vào thư mục</button><button type="button" class="button secondary" data-demo="Sửa">${icon('edit')} Sửa</button></div></div><section class="resume-banner"><span class="mode-icon">${icon('clock')}</span><div><h2>Tiếp tục tiến độ học trước đó <small>FLASHCARD</small></h2><p>Bạn đang dừng lại ở <strong>Thẻ 8</strong> / 12 thẻ.</p></div><div class="resume-actions"><button type="button" class="button primary" id="resume-study">Tiếp tục ngay ${arrow}</button><button type="button" class="icon-button" data-restart aria-label="Học lại từ đầu">${icon('flip')}</button></div></section><section class="modes-grid" aria-label="Các chế độ học">${modes.map(([symbol,title,subtitle])=>`<button type="button" class="mode-tile" data-demo="${title}"><span class="mode-icon">${icon(symbol)}</span><span><strong>${title}</strong><small>${subtitle}</small></span></button>`).join('')}</section><section id="study-card" aria-label="Thẻ ghi nhớ">${studyCard()}</section><div class="creator-info"><span class="avatar">A</span><span><small>Tạo bởi</small><strong>An Nguyễn</strong></span></div><section class="terms-section"><div class="section-title"><h2>Thuật ngữ trong học phần này (12)</h2><button type="button" class="button secondary" data-demo="Chỉnh sửa thẻ">${icon('edit')} Chỉnh sửa thẻ</button></div><div class="term-list">${cards.map(termRow).join('')}</div></section></main>`
}
function render() {
  document.getElementById('app').innerHTML = header() + (screen === 'home' ? home() : screen === 'library' ? library() : setPage()) + footer()
  if (screen === 'library') document.getElementById('result-count').textContent = filteredSets().length
  document.title = `${direction==='original'?'Quizlet Clone':'Yuban SelfLingo'} — ${screen === 'home' ? 'Trang chủ' : screen === 'library' ? 'Thư viện' : 'Mở lời bằng tiếng Trung'}`
  document.documentElement.dataset.screen = screen
}
function navigate(next) {
  screen = next
  render()
  window.scrollTo({ top: 0, behavior: 'instant' })
  if (window.parent !== window) window.parent.postMessage({ type: 'yuban-screen', screen }, '*')
}
function notice(message) {
  const element = document.getElementById('notice')
  clearTimeout(noticeTimer)
  element.textContent = message
  element.classList.add('visible')
  noticeTimer = setTimeout(() => element.classList.remove('visible'), 3500)
}
function updateCard(focusSelector) {
  document.getElementById('study-card').innerHTML = studyCard()
  if (focusSelector) document.querySelector(focusSelector)?.focus({ preventScroll: true })
}
document.getElementById('app').addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button || button.disabled) return
  if (button.dataset.go) navigate(button.dataset.go)
  else if (button.dataset.openSet) {
    if (button.dataset.openSet === 'greetings') navigate('set')
    else notice('Bản mẫu tương tác sử dụng bộ “Mở lời bằng tiếng Trung”.')
  }
  else if (button.dataset.folder) { folder = button.dataset.folder; render() }
  else if (button.hasAttribute('data-reset-search')) { search = ''; folder = 'all'; render(); document.getElementById('collection-search').focus() }
  else if (button.hasAttribute('data-flip')) { flipped = !flipped; updateCard('.flashcard-face') }
  else if (button.dataset.step) { cardIndex = Math.max(0,Math.min(cards.length-1,cardIndex+Number(button.dataset.step))); flipped = false; updateCard(Number(button.dataset.step) < 0 ? '[data-step="-1"]' : '[data-step="1"]') }
  else if (button.hasAttribute('data-restart')) { cardIndex = 0; flipped = false; updateCard('.flashcard-face') }
  else if (button.hasAttribute('data-shuffle')) { for (let i = cards.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [cards[i],cards[j]] = [cards[j],cards[i]] } cardIndex = 0; flipped = false; updateCard('.flashcard-face') }
  else if (button.dataset.speak) {
    if (!('speechSynthesis' in window)) return notice('Trình duyệt này chưa hỗ trợ phát âm.')
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(button.dataset.speak)
    utterance.lang = 'zh-CN'
    utterance.rate = 0.8
    window.speechSynthesis.speak(utterance)
  }
  else if (button.dataset.demo) notice(`${button.dataset.demo} sẽ dùng luồng hiện có khi áp dụng giao diện. Bản mẫu này gồm ba màn hình.`)
  else if (button.id === 'resume-study') { cardIndex = 7; flipped = false; updateCard('.flashcard-face'); document.getElementById('study-card').scrollIntoView({ behavior: 'smooth', block: 'center' }) }
  else if (button.id === 'mobile-menu-toggle') { const menu = document.getElementById('mobile-menu'); menu.hidden = !menu.hidden; button.setAttribute('aria-expanded', String(!menu.hidden)) }
  else if (button.id === 'more-terms') { document.querySelector('.term-list').innerHTML = cards.map(card => `<div class="term-row"><span class="term-hanzi" lang="zh">${card.term}</span><span class="term-pinyin">${card.pinyin}</span><span>${card.meaning}</span><button type="button" class="icon-button" data-speak="${card.term}" aria-label="Nghe ${card.pinyin}">${icon('sound')}</button></div>`).join(''); button.remove() }
})
document.getElementById('app').addEventListener('input', event => {
  if (event.target.id !== 'collection-search') return
  search = event.target.value
  const filtered = filteredSets()
  document.getElementById('sets-grid').innerHTML = filtered.map(setTile).join('')
  document.getElementById('empty-state').hidden = filtered.length > 0
  document.getElementById('result-count').textContent = filtered.length
})
document.getElementById('app').addEventListener('keydown', event => {
  if (event.target.hasAttribute('data-global-search') && event.key === 'Enter') { search = event.target.value; folder = 'all'; navigate('library') }
})
document.addEventListener('keydown', event => {
  if (screen !== 'set' || event.target.closest('input,textarea,select,a,[contenteditable]')) return
  if (event.code === 'Space' && !event.target.closest('button')) { event.preventDefault(); flipped = !flipped; updateCard() }
  if (['ArrowLeft','ArrowRight'].includes(event.key)) { event.preventDefault(); cardIndex = Math.max(0,Math.min(cards.length-1,cardIndex+(event.key === 'ArrowRight' ? 1 : -1))); flipped = false; updateCard() }
})
window.addEventListener('message', event => { if (event.source === window.parent && event.data?.type === 'yuban-navigate' && ['home','library','set'].includes(event.data.screen)) navigate(event.data.screen) })
render()
