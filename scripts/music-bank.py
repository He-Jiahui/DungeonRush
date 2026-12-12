"""Build the map instrument bank. Run from the checkout with the library and report directories as arguments."""
import hashlib, json, re, subprocess, sys
from pathlib import Path
import numpy as np

root = Path(sys.argv[1])
path = Path(sys.argv[2])
sources = json.loads(Path(__file__).with_name('music-sources.json').read_text(encoding='utf8'))
sr = 32000
def pcm(f,seconds=6):
 b=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(f),'-t',str(seconds),'-f','f32le','-ac','1','-ar',str(sr),'pipe:1'])
 return np.frombuffer(b,dtype='<f4').astype('float64')

def clip(name,ratio=1.,start=0.,length=2.2,tone=0,hp=65,air=1.):
 if name in ('oud','koto'):
  # Single pluck, no recorded riffs. Two slightly detuned courses for the oud.
  t=np.arange(int(sr*length))/sr
  hz=138.591 if name=='oud' else 293.665
  x=sum(np.sin(2*np.pi*t*hz*i*(1+.000019*i*i))*np.sin(i*1.09)*np.exp(-t*(3.1+i*.68))/i**.59 for i in range(1,21))
  if name=='oud': x+=.7*np.interp(t*1.003,t,x,right=0)
  else: x+=.27*np.sin(2*np.pi*hz*2.014*t)*np.exp(-t*3.9)
  x+=np.random.default_rng(43).normal(size=len(t))*.135*np.exp(-t*98)
 else:
  source=sources[name]
  f=root/source['file']
  assert not re.search(r'loop|bpm|phrase|melody|riff|chord|tremolo',source['file'],re.I)
  assert hashlib.sha256(f.read_bytes()).hexdigest()==source['sha256'],f
  x=pcm(f)
  if name=='keys':
   assert f.name=='Cymatics - Dreams DX7 E Piano 1 - C.wav'
   # The original C5 has a stable fundamental well past the attack.
   for t in (.08,.36,.73):
    a=x[int(t*sr):int(t*sr)+6400]
    spectrum=abs(np.fft.rfft(a*np.hanning(len(a))))
    assert max(spectrum[103:108]) > .28 * max(spectrum), 5*np.argmax(spectrum)
 x=x[np.argmax(abs(x)>.035*np.abs(x).max())+int(start*sr):]
 x=np.interp(np.arange(int(length*sr))*ratio,np.arange(len(x)),x,right=0)
 h=np.fft.rfftfreq(len(x),1/sr)
 eq=(1-np.exp(-(h/hp)**3))*(1+(air-1)*h**2/(h**2+1400**2))
 if tone:
  dist=abs(h/tone-np.rint(h/tone))*tone
  eq*=.025+.975*np.exp(-.5*(dist/(4+.013*h))**2)
 x=np.fft.irfft(np.fft.rfft(x)*eq,len(x))
 return x/np.sqrt(np.mean(x*x))
out=[];manifest=[]
def add(name,rootMidi,dur=1.5,loop=True,drive=0,**params):
 length=int(sr*dur); lead=int(.25*sr) if loop else 0
 stereo=[]
 for side in (0,1):
  y=np.zeros(length+lead)
  r=clip(name,**params)
  cents=(side-.5)*3
  y=np.interp((np.arange(len(y))-side*15)*2**(cents/1200),np.arange(len(r)),r,left=0,right=0)
  if drive: y=np.tanh(y*drive)
  if loop:
   rms=np.interp(np.arange(len(y)),np.arange(0,len(y),1600),[np.sqrt(np.mean(y[j:j+1600]**2)) for j in range(0,len(y),1600)])
   y/=np.maximum(rms,np.max(rms)*.14)
   theta=np.linspace(0,np.pi*.5,lead)
   y[length-lead:length]=y[length-lead:length]*np.cos(theta)+y[sr//4:sr//4+lead]*np.sin(theta)
   y[length:]=y[sr//2:sr//2+lead]
  else:
   y[-min(len(y),2600):]*=np.linspace(1,0,min(len(y),2600))
  y[:40]*=np.linspace(0,1,40)
  stereo.append(y)
 audio=np.stack(stereo,axis=1)
 audio=audio/max(abs(audio).max()/.885,np.sqrt(np.mean(audio**2))/.192)
 start=sum(len(z)for z in out)/sr
 out.append(np.vstack((audio,np.zeros((int(.05*sr),2)))))
 manifest.append([name,rootMidi,round(start,3),dur,round(float(np.sqrt(np.mean(audio**2))),3),sources.get(name),loop])

add('lowStrings',48,hp=130,air=2.2)
add('strings',60,start=.4,ratio=2,hp=248,air=1.4)
add('choir',60,start=.57,tone=261.63,hp=190)
add('choirHigh',72,start=.86,tone=523.25,hp=320,air=1.17)
add('glassPad',60,ratio=.794,tone=261.63,air=1.4)
add('airPad',60,ratio=.707,start=.45,hp=222,tone=261.63,air=1.3)
add('whistle',79,.78,air=1.47)
add('flute',77,hp=220)
add('horn',60,ratio=.5,hp=128)
add('clean',60,1.19,False,hp=145,air=1.5)
add('drive',46,1.12,False,.64,hp=96,air=1.94)
add('keys',60,1.86,False,ratio=.5,hp=135,air=1.56)
add('pipa',62,1.10,False,ratio=2,air=1.62)
add('koto',62,.96,False)
add('sitar',64,1.32,False)
add('oud',49,.87,False)
add('tabla',60,.31,False)
add('kick',60,.39,False,.18,hp=37,air=1.6)
add('snare',60,.40,False,.15,hp=146,air=1.18)
add('hat',60,.34,False,hp=2800)
add('metal',60,.43,False,hp=1200)
add('taiko',60,.96,False,hp=72,air=2.1)
data=np.concatenate(out).astype('<f4')
assert np.isfinite(data).all() and all(s[4]>.008 for s in manifest)
bank=Path('public/assets/audio/dungeon-ensemble.mp3')
bank.parent.mkdir(exist_ok=True,parents=True)
encoded=subprocess.check_output(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','2','-i','pipe:0','-map_metadata','-1','-c:a','libmp3lame','-b:a','144k','-f','mp3','pipe:1'],input=data.tobytes())
# ffmpeg pipe mp3 has no seek tag. Determine decoder priming delay using the actual encoded stream.
back=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i','pipe:0','-f','f32le','-ar',str(sr),'-ac','2','pipe:1'],input=encoded),dtype='<f4').reshape(-1,2)
lag=int(np.argmax(np.correlate(back[:10240,0],data[:8192,0],mode='valid')))
assert 0<=lag<1600
print(lag,len(encoded));print([m[:-1]for m in manifest])
assert lag==1105
bank.write_bytes(encoded)
(path/'ensemble.json').write_text(json.dumps(dict(slots=manifest,delay=lag,sha256=hashlib.sha256(encoded).hexdigest()),indent=2),encoding='utf8')
