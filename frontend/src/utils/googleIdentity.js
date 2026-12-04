let googleInitialized = false
let activeGoogleCallback = null

export function mountGoogleButton(container, callback, options) {
  if (!window.google?.accounts?.id || !container) {
    return () => {}
  }

  activeGoogleCallback = callback

  if (!googleInitialized) {
    window.google.accounts.id.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: (response) => {
        activeGoogleCallback?.(response)
      }
    })

    googleInitialized = true
  }

  container.innerHTML = ''

  window.google.accounts.id.renderButton(container, options)

  return () => {
    if (activeGoogleCallback === callback) {
      activeGoogleCallback = null
    }

    container.innerHTML = ''
  }
}
