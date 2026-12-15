// Static studio voice clip imports bundled as data URLs in Arclight.html
// and hashed offline MP3 files in modular dist/. Imported only from src/main.js
// so src/audio.js and src/audio/voice.js remain raw-Node ESM safe for unit tests.
import onlineUrl from "../../assets/audio/voices/online.mp3"
import engageUrl from "../../assets/audio/voices/engage.mp3"
import disengageUrl from "../../assets/audio/voices/disengage.mp3"
import approachUrl from "../../assets/audio/voices/approach.mp3"
import jumpUrl from "../../assets/audio/voices/jump.mp3"
import arriveKeplerUrl from "../../assets/audio/voices/arrive-kepler.mp3"
import arriveVesperUrl from "../../assets/audio/voices/arrive-vesper.mp3"
import arriveUmbraUrl from "../../assets/audio/voices/arrive-umbra.mp3"
import arriveUrl from "../../assets/audio/voices/arrive.mp3"
import brakeUrl from "../../assets/audio/voices/brake.mp3"
import boostOnUrl from "../../assets/audio/voices/boost-on.mp3"
import boostEmptyUrl from "../../assets/audio/voices/boost-empty.mp3"
import assistOffUrl from "../../assets/audio/voices/assist-off.mp3"
import assistOnUrl from "../../assets/audio/voices/assist-on.mp3"
import gearDownUrl from "../../assets/audio/voices/gear-down.mp3"
import gearUpUrl from "../../assets/audio/voices/gear-up.mp3"
import clearanceUrl from "../../assets/audio/voices/clearance.mp3"
import dockUrl from "../../assets/audio/voices/dock.mp3"
import undockUrl from "../../assets/audio/voices/undock.mp3"
import touchdownUrl from "../../assets/audio/voices/touchdown.mp3"
import alertUrl from "../../assets/audio/voices/alert.mp3"
import atmoUrl from "../../assets/audio/voices/atmo.mp3"
import echoLockUrl from "../../assets/audio/voices/echo-lock.mp3"
import echoFixUrl from "../../assets/audio/voices/echo-fix.mp3"

export const VOICE_PACK_URLS = Object.freeze({
  online: onlineUrl,
  engage: engageUrl,
  disengage: disengageUrl,
  approach: approachUrl,
  jump: jumpUrl,
  "arrive-kepler": arriveKeplerUrl,
  "arrive-vesper": arriveVesperUrl,
  "arrive-umbra": arriveUmbraUrl,
  arrive: arriveUrl,
  brake: brakeUrl,
  "boost-on": boostOnUrl,
  "boost-empty": boostEmptyUrl,
  "assist-off": assistOffUrl,
  "assist-on": assistOnUrl,
  "gear-down": gearDownUrl,
  "gear-up": gearUpUrl,
  clearance: clearanceUrl,
  dock: dockUrl,
  undock: undockUrl,
  touchdown: touchdownUrl,
  alert: alertUrl,
  atmo: atmoUrl,
  "echo-lock": echoLockUrl,
  "echo-fix": echoFixUrl
})
