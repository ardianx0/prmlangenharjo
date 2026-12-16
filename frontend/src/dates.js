export function formatDate(date, options = { dateStyle: 'long' }) {
  return new Intl.DateTimeFormat('id-ID', options).format(new Date(`${date}T00:00:00`))
}

export function todayDate() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format()
}

export function splitEvents(events) {
  const today = todayDate()
  const now = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit',
  }).format()
  const upcoming = []
  const past = []
  for (const event of events) {
    const pending = event.date > today || (event.date === today && (!event.startTime || event.startTime >= now))
    if (pending) upcoming.push(event)
    else past.push(event)
  }
  const ascending = ({ date, startTime }) => `${date}T${startTime || '24:00'}`
  upcoming.sort((a, b) => ascending(a).localeCompare(ascending(b)))
  past.sort((a, b) => ascending(b).localeCompare(ascending(a)))
  return { upcoming, past }
}
