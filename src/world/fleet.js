// Ship-space coordinates in metres, +Y up and -Z forward. All profiles use
// the same assisted gate and docking envelope. Manual flight is type-specific.
const valkyrie = {
  id:'07', mark:'Mk I', name:'Valkyrie', role:'Multirole fighter', tint:'#ffb849',
  note:'Balanced handling for the run from open orbit to a landing pad.',
  length:18.45, span:14.85, turn:1, acceleration:1, boost:1, lateral:1, reach:0,
  siphonSpeed:1, holdStability:0, boostRecharge:1,
  drive:[3.43,5.57,1.33,.9], tip:[7.28,.47,2.35], pod:[5.65,-.39,2.68],
  intake:[3.43,.12,-5.91], gear:3.22, camera:1,
  cockpit:Object.freeze({
    style:'valkyrie', callsign:'07 VALKYRIE', shortId:'07', deckLabel:'MULTIROLE DECK',
    accentHex:0xffb849, accentCss:'#ffb353', primaryCss:'#77eaff',
    bodyHex:0x1e252e, trimHex:0x3b4859, metalHex:0x5c6d80, stripHex:0x6097ae,
    canopyTint:[0.32,0.68,0.98], clawDeck:false
  }),
  audio:Object.freeze({
    label:'Twin-nacelle balanced plasma', motorWave:'sawtooth',
    baseHz:55, speedHz:26, boostHz:12, detuneRatio:1.012,
    turbineBaseHz:165, turbineSpeedHz:118, turbineBoostHz:64,
    lowBaseHz:165, highBaseHz:430,
    rumbleGain:1.0, jetGain:1.0, coreGain:1.0, turbineGain:1.0,
    rcsGain:1.0, rcsPitch:1.0, clawFoley:'magnetic'
  })
}
export const FLEET = [
  valkyrie,
  {
    id:'03', mark:'Mk III', name:'Spearhead', role:'High-speed interceptor', tint:'#ff675e',
    note:'Fastest boost, rapid capacitor recovery and razor visor canopy. Brake early on short approaches.',
    length:17.8, span:12.4, turn:1.09, acceleration:1.22, boost:1.18, lateral:.93, reach:0,
    siphonSpeed:.95, holdStability:0, boostRecharge:1.18,
    drive:[1.63,5.7,.86,1.05], tip:[6.055,-.122,-1.01], pod:[3.17,-.49,.806],
    intake:[1.85,-.028,-4.41], gear:1.66, camera:.95,
    cockpit:Object.freeze({
      style:'spearhead', callsign:'03 SPEARHEAD', shortId:'03', deckLabel:'INTERCEPTOR VISOR',
      accentHex:0xff5a4f, accentCss:'#ff675e', primaryCss:'#8ee8ff',
      bodyHex:0x171a22, trimHex:0x4b2f35, metalHex:0x754b52, stripHex:0xd95850,
      canopyTint:[0.86,0.34,0.34], clawDeck:false
    }),
    audio:Object.freeze({
      label:'High-rev twin afterburner', motorWave:'sawtooth',
      baseHz:69, speedHz:38, boostHz:22, detuneRatio:1.007,
      turbineBaseHz:235, turbineSpeedHz:185, turbineBoostHz:96,
      lowBaseHz:215, highBaseHz:560,
      rumbleGain:0.88, jetGain:1.32, coreGain:1.06, turbineGain:1.35,
      rcsGain:1.08, rcsPitch:1.24, clawFoley:'magnetic'
    })
  },{
    id:'04', mark:'Mk VIII', name:'Phantom', role:'Stealth reconnaissance', tint:'#5ddffa',
    note:'Tight turns, faceted stealth cockpit, hushed MPD drive and crisp lateral thrust near terrain.',
    length:16.4, span:14.1, turn:1.24, acceleration:1.08, boost:.98, lateral:1.29, reach:0,
    siphonSpeed:1.08, holdStability:.05, boostRecharge:1.04,
    drive:[1.66,5.15,1.01,.52], tip:[6.905,.026,2.01], pod:[3.17,-.49,.806],
    intake:[1.93,-.008,-4.1], gear:1.73, camera:.99,
    cockpit:Object.freeze({
      style:'phantom', callsign:'04 PHANTOM', shortId:'04', deckLabel:'STEALTH FACET',
      accentHex:0x4ce4ff, accentCss:'#5ddffa', primaryCss:'#80f6ff',
      bodyHex:0x111720, trimHex:0x253846, metalHex:0x3f5e70, stripHex:0x47cfe8,
      canopyTint:[0.22,0.82,0.96], clawDeck:false
    }),
    audio:Object.freeze({
      label:'Whisper-quiet MPD ion drive', motorWave:'triangle',
      baseHz:48, speedHz:19, boostHz:10, detuneRatio:1.024,
      turbineBaseHz:290, turbineSpeedHz:140, turbineBoostHz:85,
      lowBaseHz:135, highBaseHz:680,
      rumbleGain:0.56, jetGain:0.72, coreGain:0.86, turbineGain:1.25,
      rcsGain:0.65, rcsPitch:1.38, clawFoley:'magnetic'
    })
  },{
    id:'09', mark:'Mk VI', name:'Vanguard', role:'Heavy harvester', tint:'#ffb236',
    note:'Twin hydraulic claws extend vault lock by 180 m and siphon 35% faster inside an armored roll-cage bridge.',
    length:21.65, span:18.2, turn:.76, acceleration:.79, boost:.91, lateral:.8, reach:180,
    siphonSpeed:1.35, holdStability:.12, boostRecharge:.94,
    drive:[2.69,6.7,1.19,1.63], tip:[8.955,.033,-4], pod:[4.97,-.23,-3.224],
    intake:[2.69,.19,-8.67], gear:2.79, camera:1.19, jaw:[4.97,.52,-7.23],
    cockpit:Object.freeze({
      style:'vanguard', callsign:'09 VANGUARD', shortId:'09', deckLabel:'HARVESTER CAGE',
      accentHex:0xffa826, accentCss:'#ffb236', primaryCss:'#ffd97d',
      bodyHex:0x1b1917, trimHex:0x524532, metalHex:0x796649, stripHex:0xe59d34,
      canopyTint:[0.92,0.66,0.24], clawDeck:true
    }),
    audio:Object.freeze({
      label:'Heavy twin-reactor industrial drive', motorWave:'sawtooth',
      baseHz:38, speedHz:17, boostHz:9, detuneRatio:1.028,
      turbineBaseHz:112, turbineSpeedHz:72, turbineBoostHz:42,
      lowBaseHz:122, highBaseHz:310,
      rumbleGain:1.38, jetGain:0.88, coreGain:1.26, turbineGain:0.85,
      rcsGain:1.28, rcsPitch:0.74, clawFoley:'hydraulic'
    })
  },{
    id:'12', mark:'Mk V', name:'Reclaimer', role:'Expedition & salvage', tint:'#a9c8a4',
    note:'Offset flight deck, 120 m extra vault reach, 20% faster extraction and reinforced cargo hold.',
    length:23.4, span:19.8, turn:.84, acceleration:.84, boost:.85, lateral:1.16, reach:120,
    siphonSpeed:1.2, holdStability:.22, boostRecharge:.96,
    drive:[3,7.9,1.39,1.6], tip:[9.755,-.083,-.35], pod:[5.33,-.27,-1.164],
    intake:[3,.19,-7.62], gear:3.12, camera:1.29, jaw:[2.69,-1.11,-8.44],
    cockpit:Object.freeze({
      style:'reclaimer', callsign:'12 RECLAIMER', shortId:'12', deckLabel:'OFFSET SALVAGE',
      accentHex:0x98d493, accentCss:'#a9c8a4', primaryCss:'#b6f0c8',
      bodyHex:0x171f1a, trimHex:0x3b4d3f, metalHex:0x607865, stripHex:0x86c289,
      canopyTint:[0.54,0.82,0.58], clawDeck:true
    }),
    audio:Object.freeze({
      label:'Dual-shaft deep-space cruise core', motorWave:'triangle',
      baseHz:44, speedHz:21, boostHz:11, detuneRatio:1.019,
      turbineBaseHz:136, turbineSpeedHz:88, turbineBoostHz:52,
      lowBaseHz:145, highBaseHz:365,
      rumbleGain:1.18, jetGain:0.92, coreGain:1.15, turbineGain:0.95,
      rcsGain:1.12, rcsPitch:0.86, clawFoley:'salvage'
    })
  }
]
export const LEGACY = {
  ...valkyrie, id:'classic', mark:'Mk IV', name:'Interceptor', role:'Original 07 airframe',
  length:12.55, note:'The previous Blender hull with the original 07 flight response.',
  pod:[5.65,-.26,1.75], tip:[7.265,.639,4.44],
  cockpit:Object.freeze({
    ...valkyrie.cockpit,
    callsign:'07 MK IV',
    deckLabel:'LEGACY DECK',
    stripHex:0xc47746
  })
}
const profiles = new Map([...FLEET,LEGACY].map(p=>[p.id,Object.freeze(p)]))
export function getCraft(id) { return profiles.get(id) || valkyrie }
export function getCraftCockpit(craftOrId) {
  const craft = typeof craftOrId === 'string' ? getCraft(craftOrId) : (craftOrId || valkyrie)
  return craft?.cockpit || valkyrie.cockpit
}
export function getCraftAudio(craftOrId) {
  const craft = typeof craftOrId === 'string' ? getCraft(craftOrId) : (craftOrId || valkyrie)
  return craft?.audio || valkyrie.audio
}
export function designation(p) { return p === LEGACY ? '07' : p.id }
const key='arclight.airframe.v1'
export function savedCraft() {
  try { return getCraft(localStorage.getItem(key)) } catch { return valkyrie }
}
export function rememberCraft(profile) {
  try { localStorage.setItem(key,profile.id); return true } catch { return false }
}
