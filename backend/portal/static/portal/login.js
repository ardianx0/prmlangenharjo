const form = document.querySelector('#login-form')
const password = form?.querySelector('#id_password')
if (password) {
  const toggle = document.createElement('button')
  toggle.type = 'button'
  toggle.className = 'prm-reveal'
  toggle.setAttribute('aria-controls', password.id)
  function show(visible) {
    password.type = visible ? 'text' : 'password'
    toggle.textContent = visible ? 'Sembunyikan' : 'Tampilkan'
    toggle.setAttribute('aria-label', toggle.textContent + ' kata sandi')
  }
  show(false)
  const wrapper = document.createElement('div')
  wrapper.className = 'prm-password'
  password.before(wrapper)
  wrapper.append(password, toggle)
  toggle.addEventListener('click', () => show(password.type === 'password'))
  form.addEventListener('submit', () => show(false))
}
