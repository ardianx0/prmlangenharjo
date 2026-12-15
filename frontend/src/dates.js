export function formatDate(date, options = { dateStyle: 'long' }) {
  return new Intl.DateTimeFormat('id-ID', options).format(new Date(`${date}T00:00:00`))
}

export function todayDate() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format()
}
