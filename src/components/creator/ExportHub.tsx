import { useState, useCallback } from 'react'
import { Copy, QrCode, Download, AlertCircle, RefreshCw, ShieldCheck } from 'lucide-react'
import { t } from '../../config/i18n'
import type { LangId, ProposalConfig, ThemeId } from '../../config/schema'
import { encodePayload, decodePayload } from '../../lib/shareCodec'
import { generateQrCardPng, qrBudgetForUrl } from '../../lib/qrExport'

interface ExportHubProps {
  config: ProposalConfig
  lang: LangId
}

const budgetColor = (budget: 'green' | 'amber' | 'red') => {
  if (budget === 'green') return 'text-accent bg-accent/10 border-accent/20'
  if (budget === 'amber') return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
  return 'text-rose bg-rose/10 border-rose/20'
}

export const ExportHub = ({ config, lang }: ExportHubProps) => {
  const [copyConfirmed, setCopyConfirmed] = useState(false)
  const [importError, setImportError] = useState('')
  const [importSuccess, setImportSuccess] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [pasteError, setPasteError] = useState('')
  const [qrWarning, setQrWarning] = useState('')

  const encoded = encodePayload(config)
  const { budget } = encoded
  const urlChars = encoded.size.urlChars

  const copyUrl = useCallback(() => {
    navigator.clipboard.writeText(encoded.url).then(() => {
      setCopyConfirmed(true)
      setTimeout(() => setCopyConfirmed(false), 1800)
    })
  }, [encoded.url])

  const downloadJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'proposal.config.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [config])

  const handleImportFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string
        const parsed = JSON.parse(text)
        sessionStorage.setItem('say-yes-imported-config', JSON.stringify(parsed))
        setImportError('')
        setImportSuccess(true)
        setTimeout(() => setImportSuccess(false), 2000)
      } catch {
        setImportError('Invalid JSON or config format.')
        setImportSuccess(false)
      }
    }
    reader.readAsText(file)
  }

  const handlePasteImport = useCallback(() => {
    try {
      const text = pasteText.trim()
      if (!text) return
      let jsonText = text
      const match = text.match(/#\/p\/([^&\s]+)/)
      if (match) {
        const decoded = decodePayload(match[1])
        if (!decoded.ok || !decoded.configJson) {
          setPasteError('Could not decode that link.')
          return
        }
        jsonText = decoded.configJson
      }
      JSON.parse(jsonText)
      sessionStorage.setItem('say-yes-imported-config', jsonText)
      setPasteError('')
      setImportSuccess(true)
      setTimeout(() => setImportSuccess(false), 2000)
    } catch {
      setPasteError('Could not parse that config or link.')
      setImportSuccess(false)
    }
  }, [pasteText])

  const downloadQrCard = async () => {
    const urlToUse = encoded.url
    const { tooLong: tooLongQr } = qrBudgetForUrl(urlToUse)
    if (tooLongQr) {
      setQrWarning('URL is too long for a reliable QR card. Shorten text or use Fork mode.')
      return
    }
    setQrWarning('')
    await generateQrCardPng({
      url: urlToUse,
      theme: config.theme as ThemeId,
      teaser: 'Scan for a surprise',
      fileName: `say-yes-${config.senderName}-${config.partnerName}`,
    })
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-xl font-heading font-bold text-text">{t(lang, 'creator.step5')}</h2>
        <p className="text-sm text-text-muted">
          Create your shareable link, QR card, and config file.
        </p>
      </div>

      {importSuccess && (
        <div className="p-4 rounded-xl bg-accent/10 border border-accent/20 text-accent text-sm flex items-center gap-3">
          <RefreshCw size={16} />
          Config imported to storage. Reload the page to apply it.
        </div>
      )}
      {importError && (
        <div className="p-4 rounded-xl bg-rose/10 border border-rose/20 text-rose text-sm flex items-center gap-3">
          <AlertCircle size={16} />
          {importError}
        </div>
      )}
      {pasteError && (
        <div className="p-3 rounded-xl bg-rose/10 border border-rose/20 text-rose text-sm">
          {pasteError}
        </div>
      )}
      {qrWarning && (
        <div className="p-3 rounded-xl bg-rose/10 border border-rose/20 text-rose text-sm">
          {qrWarning}
        </div>
      )}

      {/* Shareable link */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-text">{t(lang, 'creator.exportLink')}</label>
          <span className={`text-xs font-medium px-2 py-1 rounded ${budgetColor(budget)}`}>
            {budget.toUpperCase()}
          </span>
        </div>
        <div className="flex gap-2">
          <input
            readOnly
            value={encoded.url}
            className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text text-sm focus:outline-none"
          />
          <button
            onClick={copyUrl}
            className="px-5 py-3 rounded-xl bg-accent text-text font-medium hover:bg-accent-hover transition"
          >
            {copyConfirmed ? 'Copied!' : <Copy size={16} />}
          </button>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.min(100, (urlChars / 1200) * 100)}%`,
                backgroundColor: budget === 'green' ? '#d4af37' : budget === 'amber' ? '#f59e0b' : '#f43f5e',
                transition: 'width 300ms',
              }}
            />
          </div>
          <span className="text-xs text-text-muted">
            {urlChars} / 1200 chars
          </span>
        </div>
        <p className="text-xs text-text-muted">
          {budget === 'green'
            ? 'Safe for DMs, WhatsApp, and QR codes.'
            : budget === 'amber'
              ? 'Getting long — still works, but consider shorter text.'
              : 'Too long for a QR code. Use Fork mode with JSON instead.'}
        </p>
      </div>

      {/* QR card */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.qrCard')}</label>
        <p className="text-xs text-text-muted">
          Printable card PNG with QR code. Scanning opens the proposal link.
        </p>
        <button
          onClick={downloadQrCard}
          className="w-full py-3.5 rounded-xl bg-white/10 text-text border border-white/20 font-medium hover:bg-white/20 transition flex items-center justify-center gap-2"
        >
          <QrCode size={18} />
          Download QR card PNG
        </button>
      </div>

      {/* JSON download */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.downloadJson')}</label>
        <p className="text-xs text-text-muted">
          Formatted JSON to commit into a forked repo's public/ directory.
        </p>
        <button
          onClick={downloadJson}
          className="w-full py-3.5 rounded-xl bg-white/10 text-text border border-white/20 font-medium hover:bg-white/20 transition flex items-center justify-center gap-2"
        >
          <Download size={18} />
          proposal.config.json
        </button>
      </div>

      {/* Import */}
      <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.importJson')}</label>
        <p className="text-xs text-text-muted">
          Upload a proposal.config.json, or paste a #/p/ link or raw JSON below.
        </p>
        <input
          type="file"
          accept=".json"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleImportFile(file)
          }}
          className="w-full px-4 py-3 rounded-xl bg-white/3 border border-white/10 text-text text-sm focus:outline-none"
        />
        <textarea
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          rows={3}
          className="w-full px-4 py-3 rounded-xl bg-white/3 border border-white/10 text-text text-sm focus:outline-none focus:ring-2 focus:ring-accent transition"
          placeholder="Paste a #/p/ link or raw JSON here…"
        />
        <button
          onClick={handlePasteImport}
          className="w-full py-3 rounded-xl bg-white/5 text-text border border-white/10 text-sm hover:bg-white/10 transition"
        >
          Import pasted config
        </button>
        <button
          onClick={() => {
            sessionStorage.removeItem('say-yes-imported-config')
            setPasteText('')
            setPasteError('')
            setImportError('')
            setImportSuccess(false)
          }}
          className="w-full py-2.5 rounded-lg text-xs border border-white/20 bg-white/5 text-text-muted hover:bg-white/10 transition"
        >
          Reset to demo
        </button>
      </div>

      {/* Privacy notice */}
      <div className="p-5 rounded-xl bg-white/5 border border-white/10">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck size={16} className="text-accent" />
          <span className="text-sm font-medium text-text">Privacy</span>
        </div>
        <p className="text-xs text-text-muted leading-relaxed">
          Your proposal text lives directly inside the shareable URL hash (#/p/…).
          Nothing is stored on a server, and there are no signups or analytics. If you enter a
          wax-seal passcode, it is playful — not cryptographic encryption. Don't put secrets in
          the link you wouldn't want anyone with the URL to read.
        </p>
      </div>
    </div>
  )
}
