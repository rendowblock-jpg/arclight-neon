import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {resolve} from 'node:path'
for(const scenario of process.argv.slice(2)){
 if(!/^[a-z0-9_-]+$/i.test(scenario)) throw Error('Invalid recording name')
 const cwd=resolve('review/flight-lab/'+scenario),log=JSON.parse(readFileSync(cwd+'/trace.json'))
 const result=spawnSync('ffmpeg',['-hide_banner','-v','error','-y','-threads','2','-f','concat','-safe','0','-i','frames.txt','-i','game.webm','-vf','fps=30,pad=ceil(iw/2)*2:ceil(ih/2)*2:0:0,tpad=stop_mode=clone:stop_duration=0.2,format=yuv420p','-af','aresample=async=1:first_pts=0,apad','-t',log.length.toFixed(3),'-c:v','libx264','-threads','3','-preset','veryfast','-crf','15','-c:a','aac','-b:a','160k','-movflags','+faststart','../'+scenario+'.mp4'],{cwd,encoding:'utf8'})
 if(result.error)throw result.error
 if(result.status!==0)process.exitCode=1
 console.log(scenario, result.status,result.stderr.slice(-150))
}
