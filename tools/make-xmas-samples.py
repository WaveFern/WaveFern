#!/usr/bin/env python3
"""Builds the Christmas genre's recorded samples from the CC0 Versilian Community Sample Library (VCSL).
Usage: python3 -I tools/make-xmas-samples.py <path to a VCSL checkout> <repo root> [scratch dir for the Fluid R3 downloads]
Each file is trimmed, made mono, faded, peak-normalised to -1.5 dB and encoded as 80 kbps mono MP3 (same as audio/inst).
Note names in VCSL put middle C at C3 (midi 60) for organ and C4 (72) for chimes: midi = 12*(octave+2)+pitch class, checked by pitch detection."""
import sys,os,re,subprocess,json,numpy as np
V,R=sys.argv[1],sys.argv[2]
SCR=sys.argv[3] if len(sys.argv)>3 else '/tmp/fluid-cache'
PC={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def load(p):
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,dtype='<f4').copy()
def save(x,out,dur,fade,lead=0.0):
    sr=44100;x=x[int(lead*sr):int(lead*sr)+int(dur*sr)]
    # drop leading silence (keep 4 ms)
    a=np.abs(x);i=np.argmax(a>a.max()*.02);x=x[max(0,i-int(.004*sr)):]
    n=int(fade*sr)
    if len(x)>n:x[-n:]*=np.linspace(1,0,n)**1.5
    x=x/np.abs(x).max()*10**(-1.5/20)
    os.makedirs(os.path.dirname(out),exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','44100','-ac','1','-i','-','-b:a','80k','-ac','1',out],input=x.astype('<f4').tobytes(),check=True)
def midi(name):
    m=re.search(r'_([A-G]#?)(\d)(?:_|\.)',name);return 12*(int(m.group(2))+2)+PC[m.group(1)]
def inst(name,folder,pat,dur,fade,pick=None,lo=0,hi=127,gap=0):
    out={};d=os.path.join(V,folder)
    for f in sorted(os.listdir(d)):
        if not re.search(pat,f):continue
        m=midi(f)
        if lo<=m<=hi and (m not in out or (pick and re.search(pick,f))):out[m]=f
    ks=sorted(out);keep=[];
    for m in ks:
        if not keep or m-keep[-1]>=gap:keep.append(m)
    for m in keep:save(load(os.path.join(d,out[m])),f'{R}/audio/inst/{name}/{m}.mp3',dur,fade)
    print(name,keep);return keep
man=json.load(open(f'{R}/audio/inst/manifest.json'))
I='Idiophones/Struck Idiophones/'
man['handbell']=inst('handbell',I+'Hand Chimes','sus_',3.2,1.0)
man['tubular']=inst('tubular',I+'Tubular Bells 1','chimes_',3.6,1.4,pick='_f+_|_ff')
man['harpsi']=inst('harpsi','Chordophones/Zithers/Harpsichord, Italian/Sustains/stop1','Harpsichord',2.4,.9,lo=38,hi=84,gap=2)
man['recorder']=inst('recorder','Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/Sustain','AltRecorder',2.6,.5)
man['pipeorg']=inst('pipeorg','Aerophones/Edge-blown Aerophones/Pipe Organ/Loud','Man3Open',3.0,.5,gap=2)
json.dump(man,open(f'{R}/audio/inst/manifest.json','w'),separators=(',',':'))
# drum kit "xmas": k bass drum, s snare, r stick, c tambourine, h shaker tick, o triangle, y small triangle, z bell tree (crash), p sleigh bells, b sleigh shake, tl/tm/th timpani
M='Membranophones/Struck Membranophones/'
K={'k':(M+'Bass Drum 1/BDrumNew_hit_v5_rr1_Sum.wav',1.2,.5),'s':(M+'Snare Drum, Modern 1/Snare2_HitSN_v5_rr1_Mid.wav',.5,.2),
 'r':(M+'Snare Drum, Modern 1/Snare2_stick_v1_rr1_Mid.wav',.3,.1),'c':(I+'Tambourine 1/Tamb1_Hit_v2_rr1_Mid.wav',.5,.2),
 'h':(I+'Shaker, Small/Mid_Shaker_Slap_rr1.wav',.18,.06),'o':(I+'Triangles/Triangle3_Hit_v2_rr1_Mid.wav',1.2,.6),
 'y':(I+'Triangles/Triangle3_HitM_v2_rr1_Mid.wav',.7,.3),'z':(I+'Bell Tree/Stroke/BellTree_Stroke_4_Mid.wav',2.2,.9),
 'p':(I+'Sleigh Bells/Sleighbells_Hit_rr1_Mid.wav',.7,.35),'b':(I+'Sleigh Bells/sleighbell2_shake1.wav',1.1,.5),
 # round robins (2, 3, 4 ...): the engine picks one at random per hit so no two bells are the same
 'p2':(I+'Sleigh Bells/Sleighbells_Hit_rr2_Mid.wav',.7,.35),'p3':(I+'Sleigh Bells/sleighbell2_hit_2.wav',.6,.3),'p4':(I+'Sleigh Bells/sleighbell2_hit_loud.wav',.7,.35),
 'b2':(I+'Sleigh Bells/sleighbell1_shake1.wav',1.1,.5),'c2':(I+'Tambourine 1/Tamb1_Hit_v1_rr1_Mid.wav',.5,.2),'s2':(M+'Snare Drum, Modern 1/Snare2_HitSN_v5_rr2_Mid.wav',.5,.2),
 's3':(M+'Snare Drum, Modern 1/Snare2_HitSN_v6_rr1_Mid.wav',.5,.2),'k2':(M+'Bass Drum 1/BDrumNew_hit_v5_rr2_Sum.wav',1.2,.5),'o2':(I+'Triangles/Triangle3_Hit_v1_rr1_Mid.wav',1.2,.6),
 'h2':(I+'Shaker, Small/Mid_Shaker_Slap_rr2.wav',.18,.06),'h3':(I+'Shaker, Small/Mid_ShakerDouble_Down_rr1.wav',.22,.08),'r2':(M+'Snare Drum, Modern 1/Snare2_stick_v1_rr2_Mid.wav',.3,.1),
 'tl':(M+'Timpani 1/Hit/Timpani1_Hit_v3_rr3_Sum.wav',1.4,.6),'tm':(M+'Timpani 1/Hit/Timpani1_Hit_v2_rr1_Sum.wav',1.2,.5),'th':(M+'Timpani 1/Hit/Timpani1_Hit_v4_rr1_Sum.wav',1.0,.4)}
for k,(f,d,fd) in K.items():save(load(os.path.join(V,f)),f'{R}/audio/kits/xmas/{k}.mp3',d,fd)
km=json.load(open(f'{R}/audio/kits/manifest.json'));km['xmas']=list(K);json.dump(km,open(f'{R}/audio/kits/manifest.json','w'),separators=(',',':'))
print('kit xmas',list(K))

# ---- v56.1.1: orchestral and jazz colours from the Fluid R3 GM SoundFont (Frank Wen, CC BY 3.0), per-note MP3s by gleitz/midi-js-soundfonts ----
FL='https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/'
FN=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']
def fluid(name,folder,lo,hi,step,dur,fade):
    os.makedirs(SCR,exist_ok=True);keep=[]
    for m in range(lo,hi+1,step):
        n=f'{FN[m%12]}{m//12-1}';f=f'{SCR}/{folder}_{n}.mp3'
        if not os.path.exists(f):
            r=subprocess.run(['curl','-s','-m','60','-f','-o',f,f'{FL}{folder}-mp3/{n}.mp3'])
            if r.returncode:
                print('missing',folder,n);continue
        save(load(f),f'{R}/audio/inst/{name}/{m}.mp3',dur,fade);keep.append(m)
    man[name]=keep;print(name,keep)
man=json.load(open(f'{R}/audio/inst/manifest.json'))
for a in [('horn','french_horn',40,79,3,3.0,.45),('engh','english_horn',52,81,3,3.0,.4),('oboe','oboe',58,91,3,3.0,.35),('clarinet','clarinet',50,91,4,3.0,.35),
 ('bassoon','bassoon',34,70,3,3.0,.4),('cello','cello',36,78,3,3.2,.5),('pizz','pizzicato_strings',36,88,4,1.3,.5),('tremolo','tremolo_strings',36,88,4,3.2,.6),
 ('piccolo','piccolo',72,102,4,2.0,.3),('tuba','tuba',28,60,4,2.6,.4),('oohs','voice_oohs',48,86,3,3.2,.6),('xylo','xylophone',65,100,4,1.1,.3),
 ('mtrumpet','muted_trumpet',54,88,4,2.6,.3),('jazzgtr','electric_guitar_jazz',40,81,4,2.6,.5),('slowstr','string_ensemble_2',36,88,4,3.4,.7)]:
    fluid(*a)
json.dump(man,open(f'{R}/audio/inst/manifest.json','w'),separators=(',',':'))
