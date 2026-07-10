export const API_BASE_URL =
  import.meta.env.REACT_APP_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:8080'

export const API_ORIGIN = new URL(API_BASE_URL).origin

export const GOOGLE_CLIENT_ID =
  import.meta.env.REACT_APP_GOOGLE_CLIENT_ID ||
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  ''

export const APPLE_CLIENT_ID =
  import.meta.env.REACT_APP_APPLE_CLIENT_ID ||
  import.meta.env.VITE_APPLE_CLIENT_ID ||
  ''

let googleIdentityScriptPromise = null

export function loadGoogleIdentityScript() {
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve(window.google)
  }

  if (googleIdentityScriptPromise) {
    return googleIdentityScriptPromise
  }

  googleIdentityScriptPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]')
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.google), { once: true })
      existingScript.addEventListener('error', () => reject(new Error('Google authentication script failed to load.')), { once: true })
      return
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve(window.google)
    script.onerror = () => reject(new Error('Google authentication script failed to load.'))
    document.head.appendChild(script)
  })

  return googleIdentityScriptPromise
}
