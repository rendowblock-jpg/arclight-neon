// Ship-space coordinates in metres, +Y up and -Z forward. All profiles use
// the same assisted gate and docking envelope. Manual flight is type-specific.
const valkyrie = {
  id:'07', mark:'Mk I', name:'Valkyrie', role:'Multirole fighter', tint:'#ffb849',
  note:'Balanced handling for the run from open orbit to a landing pad.',
  length:18.45, span:14.85, turn:1, acceleration:1, boost:1, lateral:1, reach:0,
  drive:[3.43,5.57,1.33,.9], tip:[7.28,.47,2.35], pod:[5.65,-.39,2.68],
  intake:[3.43,.12,-5.91], gear:3.22, camera:1
}
export const FLEET = [
  valkyrie,
  {
    id:'03', mark:'Mk III', name:'Spearhead', role:'High-speed interceptor', tint:'#ff675e',
    note:'Fastest boost and throttle response. Brake early on short approaches.',
    length:17.8, span:12.4, turn:1.09, acceleration:1.22, boost:1.18, lateral:.93, reach:0,
    drive:[1.63,5.7,.86,1.05], tip:[6.055,-.122,-1.01], pod:[3.17,-.49,.806],
    intake:[1.85,-.028,-4.41], gear:1.66, camera:.95
  },{
    id:'04', mark:'Mk VIII', name:'Phantom', role:'Stealth reconnaissance', tint:'#5ddffa',
    note:'Tight turns and precise lateral thrust for flying close to terrain.',
    length:16.4, span:14.1, turn:1.24, acceleration:1.08, boost:.98, lateral:1.29, reach:0,
    drive:[1.66,5.15,1.01,.52], tip:[6.905,.026,2.01], pod:[3.17,-.49,.806],
    intake:[1.93,-.008,-4.1], gear:1.73, camera:.99
  },{
    id:'09', mark:'Mk VI', name:'Vanguard', role:'Heavy harvester', tint:'#ffb236',
    note:'Twin harvesting claws extend vault lock by 180 m. Allow room to turn.',
    length:21.65, span:18.2, turn:.76, acceleration:.79, boost:.91, lateral:.8, reach:180,
    drive:[2.69,6.7,1.19,1.63], tip:[8.955,.033,-4], pod:[4.97,-.23,-3.224],
    intake:[2.69,.19,-8.67], gear:2.79, camera:1.19, jaw:[4.97,.52,-7.23]
  },{
    id:'12', mark:'Mk V', name:'Reclaimer', role:'Expedition & salvage', tint:'#a9c8a4',
    note:'Stable drift corrections, an offset flight deck and 120 m of extra vault reach.',
    length:23.4, span:19.8, turn:.84, acceleration:.84, boost:.85, lateral:1.16, reach:120,
    drive:[3,7.9,1.39,1.6], tip:[9.755,-.083,-.35], pod:[5.33,-.27,-1.164],
    intake:[3,.19,-7.62], gear:3.12, camera:1.29, jaw:[2.69,-1.11,-8.44]
  }
]
export const LEGACY = {...valkyrie, id:'classic', mark:'Mk IV', name:'Interceptor', role:'Original 07 airframe',
  length:12.55, note:'The previous Blender hull with the original 07 flight response.', pod:[5.65,-.26,1.75], tip:[7.265,.639,4.44]}
const profiles = new Map([...FLEET,LEGACY].map(p=>[p.id,Object.freeze(p)]))
export function getCraft(id) { return profiles.get(id) || valkyrie }
export function designation(p) { return p === LEGACY ? '07' : p.id }
const key='arclight.airframe.v1'
export function savedCraft() {
  try { return getCraft(localStorage.getItem(key)) } catch { return valkyrie }
}
export function rememberCraft(profile) {
  try { localStorage.setItem(key,profile.id); return true } catch { return false }
}
