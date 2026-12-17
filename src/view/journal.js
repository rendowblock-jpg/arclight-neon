import { WORLD_DELTA_COPY } from '../world/expedition.js'

/**
 * Expedition Journal, Cartography Progress & Save/Share UI renderer.
 * Displays all 3 sectors, 3 stations, 9 discoveries, Meridian Finale status,
 * active Echo clues, active cross-sector routes, and 1-click Save Checkpoint / Export / Import controls.
 */
export function renderJournalHTML({
  expeditionData,
  echoSnapshot,
  saveStatus,
  currentSectorIndex,
  worldDeltas: propWorldDeltas,
  hints: propHints,
  pendingRoute = null
}, touch = false) {
  const sites = echoSnapshot?.sites || {}
  const receipts = echoSnapshot?.receipts || []
  const worldDeltas = echoSnapshot?.worldDeltas || propWorldDeltas || []
  const hints = echoSnapshot?.hints || propHints || []
  const hintSet = new Set(hints)
  const deltaSet = new Set(worldDeltas)
  const activeRoute = pendingRoute || echoSnapshot?.pendingRoute || null
  const routeGateLabel = activeRoute
    ? (activeRoute.gateLabel ||
      expeditionData?.sectors?.find(s => s.index === activeRoute.sectorIndex || s.id === activeRoute.sectorId)?.name?.split(' ')[0] ||
      'Gate')
    : ''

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

  const routeBar = activeRoute
    ? `<div class="j-sector here" style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">
        <span class="j-badge amber">ACTIVE ROUTE · Via ${routeGateLabel} → ${activeRoute.name}</span>
        <button class="j-track" data-action="cancel-route">Cancel</button>
      </div>`
    : ''

  const sectorCards = (expeditionData?.sectors || []).map((sec, idx) => {
    const isHere = idx === currentSectorIndex
    const stationEnRoute = activeRoute && activeRoute.targetId === sec.station.id
    const siteRows = (sec.sites || []).map(site => {
      const st = sites[site.id]?.state || 'available'
      const star = site.main ? '<b class="j-main" title="Critical path">★</b>' : ''
      const isEnRoute = activeRoute && activeRoute.targetId === site.id
      const isLead = st !== 'filed' && hintSet.has(site.id)
      const hasWorldDelta = st === 'filed' || deltaSet.has(site.effect)
      const desc = st === 'filed'
        ? `✓ ${WORLD_DELTA_COPY[site.effect]?.journal || site.action}`
        : site.action
      return `<div class="j-site">
        <div>
          <div class="j-site-name">${star}${site.name}${isEnRoute ? ' <span class="j-badge amber">EN ROUTE</span>' : ''}${isLead ? ' <span class="j-badge cyan">LEAD</span>' : ''}</div>
          <div class="j-site-desc">${hasWorldDelta && st === 'filed' ? desc : site.action}</div>
        </div>
        <div class="j-site-act">
          ${stateBadge(st)}
          ${isHere ? `<button class="j-track" data-action="track:${site.id}">Track</button><button class="j-track" data-action="fly:${site.id}">Fly</button>` : `<button class="j-track j-jump" data-action="fly:${site.id}">Plot Route &rarr;</button>`}
        </div>
      </div>`
    }).join('')

    return `<div class="j-sector ${isHere ? 'here' : ''}">
      <div class="j-sec-head">
        <span><strong>${sec.name}</strong> · Station: ${sec.station.name}${stationEnRoute ? ' <span class="j-badge amber">EN ROUTE</span>' : ''}</span>
        ${isHere ? `<span class="j-site-act"><button class="j-track" data-action="track:${sec.station.id}">Target Station</button><button class="j-track" data-action="fly:${sec.station.id}">Fly to Dock</button></span>` : `<span class="j-site-act"><button class="j-track" data-action="fly:${sec.station.id}">Fly to ${sec.station.name} &rarr;</button><button class="j-track j-jump" data-action="jump-sector:${idx}">Plot Jump &rarr;</button></span>`}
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
    ${routeBar}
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
    <p class="help">${touch ? 'Tap Echo' : 'Press <kbd>X</kbd>'} in flight. Take two bearings at least 350 m apart and 12–155&deg; apart. Inspect the source, then dock at a station and ${touch ? 'tap Transmit Echo Recording' : 'press <kbd>Enter</kbd>'} to file it.</p>
  `
}
