/**
 * Expedition Journal, Cartography Progress & Save/Share UI renderer.
 * Displays all 3 sectors, 3 stations, 9 discoveries, Meridian Finale status,
 * active Echo clues, and 1-click Save Checkpoint / Export / Import controls.
 */
export function renderJournalHTML({ expeditionData, echoSnapshot, saveStatus, currentSectorIndex }) {
  const sites = echoSnapshot?.sites || {}
  const receipts = echoSnapshot?.receipts || []
  const mainNeeds = expeditionData?.finale?.needs || ['kepler.silent-relay', 'vesper.shepherd-gap', 'umbra.rim']
  const mainDone = mainNeeds.filter(id => sites[id]?.state === 'filed').length
  const totalFiled = Object.values(sites).filter(s => s.state === 'filed').length
  const finaleReady = mainDone >= mainNeeds.length
  const finaleMeta = echoSnapshot?.finale || null
  const finaleBtnText = finaleMeta?.alternateAvailable && !finaleMeta?.alternateCompleted
    ? 'Meridian finale · Align complete 9/9 constellation →'
    : finaleMeta?.mainCompleted
      ? 'Meridian finale · Replay constellation ribbon →'
      : 'Meridian finale · Align at station →'

  const stateBadge = state => {
    const map = {
      available: ['UNDISCOVERED', 'dim'],
      one_bearing: ['1 BEARING · MOVE LATERAL', 'amber'],
      located: ['LOCATED · INSPECT', 'cyan'],
      recorded: ['RECORDED · FILE AT STATION', 'amber'],
      filed: ['FILED · VERIFIED', 'good']
    }
    const [label, cls] = map[state] || ['UNDISCOVERED', 'dim']
    return `<span class="j-badge ${cls}">${label}</span>`
  }

  const sectorCards = (expeditionData?.sectors || []).map((sec, idx) => {
    const isHere = idx === currentSectorIndex
    const siteRows = (sec.sites || []).map(site => {
      const st = sites[site.id]?.state || 'available'
      const star = site.main ? '<b class="j-main" title="Critical path">★</b>' : ''
      return `<div class="j-site">
        <div>
          <div class="j-site-name">${star}${site.name}</div>
          <div class="j-site-desc">${site.action}</div>
        </div>
        <div class="j-site-act">
          ${stateBadge(st)}
          ${isHere ? `<button class="j-track" data-action="track:${site.id}">Track</button><button class="j-track" data-action="fly:${site.id}">Fly</button>` : `<button class="j-track j-jump" data-action="fly:${site.id}">Plot Route &rarr;</button>`}
        </div>
      </div>`
    }).join('')

    return `<div class="j-sector ${isHere ? 'here' : ''}">
      <div class="j-sec-head">
        <span><strong>${sec.name}</strong> · Station: ${sec.station.name}</span>
        ${isHere ? `<span class="j-site-act"><button class="j-track" data-action="track:${sec.station.id}">Target Station</button><button class="j-track" data-action="fly:${sec.station.id}">Fly to Dock</button></span>` : `<span class="j-site-act"><button class="j-track j-jump" data-action="jump-sector:${idx}">Plot Jump &rarr;</button></span>`}
      </div>
      ${siteRows}
    </div>`
  }).join('')

  const persistenceLabel = saveStatus?.mode === 'durable'
    ? `IndexedDB · Rev ${saveStatus.revision || 0}`
    : `Session-only (${saveStatus?.reason || 'local file'}) — export to keep progress`

  return `
    <div class="j-summary">
      <div><b>${totalFiled} / 9</b><span>Discoveries Filed</span></div>
      <div><b>${mainDone} / ${mainNeeds.length}</b><span>Critical Paths</span></div>
      <div><b>${receipts.length}</b><span>Station Receipts</span></div>
    </div>
    ${finaleReady ? `<button class="primary" data-action="finale">${finaleBtnText}</button>` : ''}
    <div class="j-sectors">${sectorCards}</div>
    <div class="j-save-bar">
      <div class="j-save-meta"><span>SAVE STATUS</span><strong>${persistenceLabel}</strong></div>
      <div class="j-save-btns">
        <button class="j-btn" data-action="save-now">Checkpoint</button>
        <button class="j-btn" data-action="save-export">Export JSON</button>
        <button class="j-btn" data-action="save-import">Import JSON</button>
      </div>
    </div>
    <p class="help">Press <kbd>X</kbd> in flight to activate Echo cyberspace survey, record two spatial bearings (&ge; 350 m apart, 12–155&deg;), inspect the located source, and dock at a station (<kbd>Enter</kbd>) to file the record.</p>
  `
}
