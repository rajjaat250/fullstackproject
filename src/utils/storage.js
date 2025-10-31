export function loadData(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch(e){ return null }
}
export function saveData(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)) } catch(e){}
}
