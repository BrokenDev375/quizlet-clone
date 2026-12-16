const query = new URLSearchParams(location.search)
const state = {
  direction: ['original','notebook'].includes(query.get('direction')) ? query.get('direction') : 'studio',
  screen: ['home', 'library', 'set'].includes(query.get('screen')) ? query.get('screen') : 'home',
  device: query.get('device') === 'mobile' ? 'mobile' : 'desktop',
  dark: query.get('dark') === '1',
  compare: query.get('compare') === '1',
}
const names = { original: 'Gốc · Bố cục hiện tại (mô phỏng)', notebook: 'A · Yuban — Xanh ngọc đa sắc', studio: 'B · Yuban — San hô đa sắc' }
const notes = {
  original: { colors: ['#ffffff', '#4f46e5', '#171717'], text: 'Mô phỏng từ mã hiện tại · Tên cũ và màu xanh tím · Dữ liệu minh họa' },
  notebook: { colors: ['#007a65', '#075bb8', '#6d28d9'], text: 'Header xanh ngọc → xanh lam → tím · Chữ trắng, ô tìm kiếm và nút trắng · Giữ bố cục' },
  studio: { colors: ['#c43c30', '#b92a68', '#6d28d9'], text: 'Header san hô → hồng → tím · Chữ trắng, ô tìm kiếm và nút trắng · Giữ bố cục' },
}
let observers = []
function render() {
  observers.forEach(observer => observer.disconnect())
  observers = []
  for (const key of ['direction', 'screen', 'device']) {
    document.querySelectorAll(`[data-${key}]`).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === state[key])))
  }
  document.getElementById('dark').checked = state.dark
  document.getElementById('compare').checked = state.compare
  const note = notes[state.direction]
  document.getElementById('direction-note').innerHTML = `${note.colors.map(color => `<span class="swatch" style="background:${color}"></span>`).join('')}<span>${state.compare ? 'Gốc và mẫu Yuban dùng chung bố cục, dữ liệu và thao tác. Gốc là bản mô phỏng, chưa phải ảnh chụp production.' : note.text}</span>`
  const host = document.getElementById('previews')
  host.classList.toggle('compare', state.compare)
  const directions = state.compare ? ['original', state.direction === 'original' ? 'notebook' : state.direction] : [state.direction]
  const width = state.device === 'mobile' ? 390 : 1280
  const height = state.device === 'mobile' ? 844 : 960
  host.innerHTML = directions.map(direction => `<article class="preview-panel ${state.device}"><div class="panel-heading"><h3>${names[direction]}</h3><p>${width} × ${height} · ${state.dark ? 'Tối' : 'Sáng'}</p></div><div class="preview-surface"><div class="viewport"><iframe title="${names[direction]} — ${state.screen}" src="preview.html?direction=${direction}&screen=${state.screen}&dark=${state.dark ? 1 : 0}" style="width:${width}px;height:${height}px"></iframe></div></div></article>`).join('')
  host.querySelectorAll('.preview-surface').forEach(surface => {
    const viewport = surface.querySelector('.viewport')
    const iframe = surface.querySelector('iframe')
    const resize = () => {
      const scale = Math.min(1, (surface.clientWidth - 24) / width)
      viewport.style.width = `${width * scale}px`
      viewport.style.height = `${height * scale}px`
      iframe.style.transform = `scale(${scale})`
    }
    const observer = new ResizeObserver(resize)
    observer.observe(surface)
    observers.push(observer)
    resize()
  })
  const params = new URLSearchParams({ direction: state.direction, screen: state.screen, device: state.device, dark: state.dark ? '1' : '0', compare: state.compare ? '1' : '0' })
  history.replaceState(null, '', `${location.pathname}?${params}`)
}
document.querySelectorAll('[data-direction],[data-screen],[data-device]').forEach(button => button.addEventListener('click', () => {
  const key = Object.keys(button.dataset)[0]
  state[key] = button.dataset[key]
  render()
}))
for (const key of ['dark', 'compare']) document.getElementById(key).addEventListener('change', event => { state[key] = event.target.checked; render() })
window.addEventListener('message', event => {
  if (![...document.querySelectorAll('iframe')].some(frame => frame.contentWindow === event.source)) return
  if (event.data?.type === 'yuban-screen' && ['home', 'library', 'set'].includes(event.data.screen)) {
    if (state.screen === event.data.screen) return
    state.screen = event.data.screen
    document.querySelectorAll('[data-screen]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.screen === state.screen)))
    document.querySelectorAll('iframe').forEach(frame => { if (frame.contentWindow !== event.source) frame.contentWindow.postMessage({ type: 'yuban-navigate', screen: state.screen }, '*') })
    const params = new URLSearchParams(location.search)
    params.set('screen', state.screen)
    history.replaceState(null, '', `${location.pathname}?${params}`)
  }
})
render()
