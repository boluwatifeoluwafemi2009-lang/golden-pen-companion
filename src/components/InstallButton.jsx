import { useEffect, useState } from 'react'

export default function InstallButton({ className = 'btn' }) {
  const [promptEvent, setPromptEvent] = useState(null)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    const isStandalone = window.matchMedia?.('(display-mode: standalone)').matches
      || window.navigator.standalone === true
    if (isStandalone) setInstalled(true)

    const onBeforeInstall = (event) => {
      event.preventDefault()
      setPromptEvent(event)
    }
    const onInstalled = () => {
      setInstalled(true)
      setPromptEvent(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  async function install() {
    if (installed) return
    if (!promptEvent) {
      window.alert(
        'To install Golden Pen Learning Companion:\\n\\n' +
        'Android (Chrome): tap the three dots (⋮), then “Install app” or “Add to Home screen”.\\n\\n' +
        'iPhone/iPad (Safari): tap Share, then “Add to Home Screen”.\\n\\n' +
        'If you do not see the option, open this site in Chrome or Safari and try again.'
      )
      return
    }

    await promptEvent.prompt()
    const choice = await promptEvent.userChoice
    if (choice?.outcome === 'accepted') setInstalled(true)
    setPromptEvent(null)
  }

  return (
    <button type="button" className={className} onClick={install} disabled={installed}>
      {installed ? 'App Installed ✓' : 'Install App'}
    </button>
  )
}
