import { onMounted, onUnmounted, ref } from 'vue'

export type Language = 'es' | 'en'

const COOKIE_NAME = 'googtrans'

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

function setGoogTransCookie(value: string) {
  document.cookie = `${COOKIE_NAME}=${value}; path=/`
  const host = window.location.hostname
  if (host && host !== 'localhost') {
    document.cookie = `${COOKIE_NAME}=${value}; path=/; domain=.${host}`
  }
}

function clearGoogTransCookie() {
  const expired = 'expires=Thu, 01 Jan 1970 00:00:00 GMT'
  document.cookie = `${COOKIE_NAME}=; ${expired}; path=/`
  const host = window.location.hostname
  if (host && host !== 'localhost') {
    document.cookie = `${COOKIE_NAME}=; ${expired}; path=/; domain=${host}`
    document.cookie = `${COOKIE_NAME}=; ${expired}; path=/; domain=.${host}`
  }
}

function readCurrentLang(): Language {
  const cookie = getCookie(COOKIE_NAME)
  if (cookie?.endsWith('/en')) return 'en'
  if (document.documentElement.classList.contains('translated-ltr')) return 'en'
  return 'es'
}

function getCombo(): HTMLSelectElement | null {
  return document.querySelector<HTMLSelectElement>('#google_translate_element select.goog-te-combo')
}

function triggerCombo(combo: HTMLSelectElement, value: string) {
  combo.value = value
  combo.dispatchEvent(new Event('change', { bubbles: true }))
}

function tryRestoreViaBanner(): boolean {
  const frames = document.querySelectorAll<HTMLIFrameElement>(
    'iframe.goog-te-banner-frame, iframe.VIpgJd-ZVi9od-ORHb-OEVmcd',
  )
  for (const frame of frames) {
    try {
      const restoreBtn = frame.contentDocument?.querySelector<HTMLElement>('[id$=".restore"]')
      if (restoreBtn) {
        restoreBtn.click()
        return true
      }
    } catch {
      // Cross-origin frame access is blocked in some browsers; fall through.
    }
  }
  return false
}

export function useTranslate() {
  const lang = ref<Language>('es')
  let pendingTarget: Language | null = null
  let pollTimer: number | undefined
  let restoreTimer: number | undefined
  let comboListenerTarget: HTMLSelectElement | null = null

  const onComboChange = () => {
    lang.value = readCurrentLang()
  }

  const applyLanguage = (target: Language) => {
    lang.value = target
    const combo = getCombo()

    if (target === 'en') {
      setGoogTransCookie('/es/en')
      if (!combo) {
        pendingTarget = 'en'
        return
      }
      triggerCombo(combo, 'en')
      return
    }

    clearGoogTransCookie()
    if (tryRestoreViaBanner()) return

    if (combo) {
      const hasEsOption = Array.from(combo.options).some((opt) => opt.value === 'es')
      if (hasEsOption) {
        triggerCombo(combo, 'es')
      } else {
        triggerCombo(combo, '')
      }
    }

    // Google Translate does not always revert DOM nodes in-place back to pageLanguage.
    window.clearTimeout(restoreTimer)
    restoreTimer = window.setTimeout(() => {
      if (document.documentElement.classList.contains('translated-ltr')) {
        window.location.reload()
      }
    }, 150)
  }

  const toggle = () => {
    applyLanguage(lang.value === 'es' ? 'en' : 'es')
  }

  onMounted(() => {
    lang.value = readCurrentLang()

    const attachIfReady = (): boolean => {
      const combo = getCombo()
      if (!combo) return false
      comboListenerTarget = combo
      combo.addEventListener('change', onComboChange)
      if (pendingTarget) {
        const target = pendingTarget
        pendingTarget = null
        applyLanguage(target)
      }
      return true
    }

    if (!attachIfReady()) {
      let attempts = 0
      pollTimer = window.setInterval(() => {
        attempts += 1
        if (attachIfReady() || attempts >= 50) {
          window.clearInterval(pollTimer)
        }
      }, 100)
    }
  })

  onUnmounted(() => {
    window.clearInterval(pollTimer)
    window.clearTimeout(restoreTimer)
    comboListenerTarget?.removeEventListener('change', onComboChange)
  })

  return { lang, toggle }
}
