/* SYNTH DESK · the desk
   Draws the devices once and shows them in three views (from above, panels, 3D), patches cables, judges them and
   plays what reaches the headphones. The console (js/console.js) reads it through window.SD.state(). */
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg';
function el(t,a,p){var e=document.createElementNS(NS,t);if(a)for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function txt(p,x,y,s,a){var t=el('text',Object.assign({x:x,y:y},a||{}),p);t.textContent=s;return t}

/* ---------- device data (phase 1 moves it to data/devices/*.json) ---------- */
/* side: t b l r ; kind: audio midi usb sync cv ; dir: in out io */
var DEV=[
 {id:'fm1',name:'FM-1',sub:'M-VAVE · 6-op FM · firmware',x:30,y:30,w:310,h:180,body:'#E687DF',ink:'#2D1440',decor:'fm1',
  jacks:[{id:'usb',l:'USB-C',kind:'usb',dir:'io',side:'r',x:310,y:44},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'r',x:310,y:84},{id:'midiin',l:'MIDI IN',kind:'midi',dir:'in',side:'r',x:310,y:124,conn:'TRS?'}]},
 {id:'pc',name:'Computer',sub:'DAW or MIDI router',x:450,y:30,w:260,h:150,body:'#2C3138',ink:'#E8ECEF',decor:'pc',host:true,
  jacks:[{id:'usb1',l:'USB',kind:'usb',dir:'io',side:'l',x:0,y:80},{id:'usb2',l:'USB',kind:'usb',dir:'io',side:'l',x:0,y:125},{id:'usb3',l:'USB',kind:'usb',dir:'io',side:'r',x:260,y:80}]},
 {id:'ifc',name:'MIDI interface',sub:'USB → DIN and TRS-A',x:790,y:30,w:200,h:120,body:'#3A4048',ink:'#E8ECEF',decor:'ifc',
  jacks:[{id:'usb',l:'USB',kind:'usb',dir:'io',side:'l',x:0,y:74},{id:'trs',l:'OUT TRS-A',kind:'midi',dir:'out',side:'b',x:60,y:120,conn:'TRS-A'},{id:'din',l:'OUT DIN',kind:'midi',dir:'out',side:'b',x:150,y:120,conn:'DIN'}]},
 {id:'fifine',name:'Fifine',full:'Fifine audio interface',sub:'audio · USB',x:930,y:580,w:230,h:150,body:'#26282C',ink:'#E8ECEF',decor:'fifine',iface:true,hz:42,
  jacks:[{id:'right',l:'RIGHT',kind:'audio',dir:'out',side:'t',x:40,y:0,conn:'6.35'},{id:'left',l:'LEFT',kind:'audio',dir:'out',side:'t',x:100,y:0,conn:'6.35'},{id:'usb',l:'USB-C',kind:'usb',dir:'io',side:'t',x:180,y:0},{id:'in1',l:'MIC/LINE 1',kind:'audio',dir:'in',side:'b',x:45,y:150,conn:'6.35'},{id:'inst',l:'INST 2',kind:'audio',dir:'in',side:'b',x:125,y:150,conn:'6.35'},{id:'phones',l:'PHONES',kind:'audio',dir:'out',side:'b',x:195,y:150,conn:'6.35'}]},
 {id:'phones',name:'Headphones',sub:'or speaker',x:1040,y:30,w:130,h:130,body:'#1F252C',ink:'#E8ECEF',decor:'phones',
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'l',x:0,y:84}]},
 {id:'td3',name:'TD-3',sub:'Behringer · acid bass',x:30,y:300,w:350,h:200,body:'#F5B21B',ink:'#1A1A1A',decor:'td3',
  jacks:[{id:'usb',l:'USB',kind:'usb',dir:'io',side:'t',x:36,y:0},{id:'midiin',l:'MIDI IN',kind:'midi',dir:'in',side:'t',x:92,y:0,conn:'DIN'},{id:'sync',l:'SYNC IN',kind:'sync',dir:'in',side:'t',x:152,y:0,maxv:12},{id:'filter',l:'FILTER IN',kind:'audio',dir:'in',side:'t',x:214,y:0},{id:'gate',l:'GATE',kind:'cv',dir:'out',side:'t',x:270,y:0,v:12},{id:'cv',l:'CV',kind:'cv',dir:'out',side:'t',x:318,y:0,v:5},{id:'out',l:'OUTPUT',kind:'audio',dir:'out',side:'r',x:350,y:150,conn:'6.35'}]},
 {id:'mix',name:'Mixer',sub:'6 channels',x:460,y:300,w:250,h:180,body:'#2E343B',ink:'#E8ECEF',decor:'mix',
  jacks:[{id:'in1',l:'1',kind:'audio',dir:'in',side:'l',x:0,y:60},{id:'in2',l:'2',kind:'audio',dir:'in',side:'l',x:0,y:130},{id:'in3',l:'3',kind:'audio',dir:'in',side:'b',x:60,y:180},{id:'in4',l:'4',kind:'audio',dir:'in',side:'b',x:125,y:180},{id:'in5',l:'5',kind:'audio',dir:'in',side:'b',x:190,y:180},{id:'in6',l:'6',kind:'audio',dir:'in',side:'r',x:250,y:130},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'t',x:200,y:0}]},
 {id:'volca',name:'volca fm2',sub:'Korg · DX7-style FM',x:800,y:300,w:370,h:200,body:'#2B2421',ink:'#D9BF8F',decor:'volca',
  jacks:[{id:'midiin',l:'MIDI IN',kind:'midi',dir:'in',side:'t',x:70,y:0,conn:'TRS-A'},{id:'midiout',l:'MIDI OUT',kind:'midi',dir:'out',side:'t',x:140,y:0,conn:'TRS-A'},{id:'syncin',l:'SYNC IN',kind:'sync',dir:'in',side:'t',x:230,y:0,maxv:20},{id:'syncout',l:'SYNC OUT',kind:'sync',dir:'out',side:'t',x:300,y:0},{id:'phones',l:'PHONES',kind:'audio',dir:'out',side:'l',x:0,y:150}]},
 {id:'mono',name:'monotron DELAY',sub:'Korg · ribbon · delay',x:30,y:590,w:270,h:140,body:'#25272B',ink:'#C8E89A',decor:'mono',
  jacks:[{id:'aux',l:'AUX IN',kind:'audio',dir:'in',side:'t',x:70,y:0},{id:'phones',l:'PHONES',kind:'audio',dir:'out',side:'t',x:210,y:0}]},
 {id:'pink',name:'Stylophone pink',sub:'S-1 · stylus',x:340,y:590,w:250,h:140,body:'#EE4A93',ink:'#FFFFFF',decor:'pink',
  jacks:[{id:'out',l:'OUT',kind:'audio',dir:'out',side:'t',x:190,y:0}]},
 {id:'beat',name:'Stylophone BEAT',sub:'drums · loops',x:630,y:590,w:250,h:140,body:'#1D1E21',ink:'#F2F2F2',decor:'beat',
  jacks:[{id:'out',l:'OUT',kind:'audio',dir:'out',side:'t',x:190,y:0}]},
 {id:'mxr-hybrid-fuzz',name:'Hybrid',full:"MXR Hybrid Fuzz",sub:"MXR",x:1097,y:847,w:73,h:133,body:'#1E1F22',ink:'#E8E2CC',decor:'pedal',pedal:true,hz:55,knobs:["VOLUME", "FUZZ"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:73,y:85,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:85,conn:'6.35'}]},
 {id:'green-russian-big-muff',name:'Green Muff',full:"Electro-Harmonix Green Russian Big Muff \u03c0",sub:"Electro-Harmonix",x:982,y:844,w:84,h:136,body:'#6F7F55',ink:'#141914',decor:'pedal',pedal:true,hz:55,knobs:["VOLUME", "TONE", "SUSTAIN"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:84,y:95,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:95,conn:'6.35'}]},
 {id:'big-muff-pi',name:'Big Muff',full:"Electro-Harmonix Big Muff \u03c0",sub:"Electro-Harmonix",x:806,y:805,w:145,h:175,body:'#C9CDD1',ink:'#C7232B',decor:'pedal',pedal:true,hz:60,knobs:["VOLUME", "TONE", "SUSTAIN"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'t',x:30,y:0,conn:'6.35'},{id:'out',l:'AMP',kind:'audio',dir:'out',side:'t',x:115,y:0,conn:'6.35'}]},
 {id:'boss-sd-1',name:'SD-1',full:"BOSS SD-1 Super OverDrive",sub:"BOSS",x:602,y:825,w:88,h:155,body:'#F2D43A',ink:'#1A1602',decor:'pedal',pedal:true,hz:55,knobs:["LEVEL", "TONE", "DRIVE"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:88,y:70,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:70,conn:'6.35'}]},
 {id:'boss-ds-2',name:'DS-2',full:"BOSS DS-2 Turbo Distortion",sub:"BOSS",x:482,y:825,w:88,h:155,body:'#F08A1C',ink:'#1A0E02',decor:'pedal',pedal:true,hz:55,knobs:["LEVEL", "TONE", "DIST"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:88,y:70,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:70,conn:'6.35'},{id:'remote',l:'RMT',kind:'exp',dir:'in',side:'r',x:88,y:40,conn:'6.35'}]},
 {id:'boss-mt-2',name:'MT-2',full:"BOSS MT-2 Metal Zone",sub:"BOSS",x:363,y:825,w:88,h:155,body:'#262626',ink:'#E5432A',decor:'pedal',pedal:true,hz:55,knobs:["LEVEL", "EQUALIZER", "DIST"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:88,y:70,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:70,conn:'6.35'}]},
 {id:'boss-ph-3',name:'PH-3',full:"BOSS PH-3 Phase Shifter",sub:"BOSS",x:1082,y:1020,w:88,h:155,body:'#5DC43B',ink:'#12260C',decor:'pedal',pedal:true,hz:55,knobs:["RATE", "DEPTH", "RES"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:88,y:70,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:70,conn:'6.35'},{id:'exp',l:'EXP',kind:'exp',dir:'in',side:'r',x:88,y:40,conn:'6.35'}]},
 {id:'fender-chorus',name:'Chorus',full:"Fender Chorus",sub:"Fender",x:965,y:1033,w:77,h:142,body:'#8E9AAE',ink:'#103E45',decor:'pedal',pedal:true,hz:55,knobs:["DEPTH", "RATE", "LEVEL", "TONE"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'t',x:20,y:0,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'t',x:57,y:0,conn:'6.35'}]},
 {id:'boss-rv-6',name:'RV-6',full:"BOSS RV-6 Reverb",sub:"BOSS",x:148,y:1020,w:88,h:155,body:'#2E2F33',ink:'#E8ECEF',decor:'pedal',pedal:true,hz:55,knobs:["E.LEVEL", "TONE", "TIME"],
  jacks:[{id:'inA',l:'IN A',kind:'audio',dir:'in',side:'r',x:88,y:70,conn:'6.35'},{id:'inB',l:'IN B',kind:'audio',dir:'in',side:'r',x:88,y:100,conn:'6.35'},{id:'outA',l:'OUT A',kind:'audio',dir:'out',side:'l',x:0,y:70,conn:'6.35'},{id:'outB',l:'OUT B',kind:'audio',dir:'out',side:'l',x:0,y:100,conn:'6.35'},{id:'exp',l:'EXP',kind:'exp',dir:'in',side:'r',x:88,y:40,conn:'6.35'}]},
 {id:'rowin-frenzy',name:"Frenzy",full:"Rowin Frenzy",sub:"Rowin",x:721,y:869,w:54,h:111,body:'#5FB9D6',ink:'#FFFFFF',decor:'pedal',pedal:true,hz:45,knobs:["VOLUME", "FUZZ", "TONE"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:54,y:62,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:54,conn:'6.35'}]},
 {id:'mvave-mini-efx',name:"Mini-EFX",full:"M-VAVE Mini-EFX",sub:"M-VAVE",x:254,y:838,w:78,h:142,body:'#85888D',ink:'#141518',decor:'pedal',pedal:true,hz:50,knobs:["GAIN", "1–9", "LEVEL", "BASS", "MID", "TREBLE"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:78,y:78,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:78,conn:'6.35'}]},
 {id:'mvave-mini-amp',name:"Mini-Amp",full:"M-VAVE Mini-Amp",sub:"M-VAVE",x:145,y:838,w:78,h:142,body:'#17161A',ink:'#C13FB4',decor:'pedal',pedal:true,hz:50,knobs:["GAIN", "1–9", "LEVEL", "BASS", "MID", "TREBLE"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:78,y:78,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:78,conn:'6.35'}]},
 {id:'vedo-wah-vol',name:"Wah Vol",full:"VEDO Wah Vol",sub:"VEDO",x:30,y:790,w:84,h:190,body:'#1B1C1F',ink:'#E8ECEF',decor:'treadle',pedal:true,hz:70,knobs:[],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:84,y:105,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:105,conn:'6.35'}]},
 {id:'rowin-chorus',name:"Chorus",full:"Rowin Chorus",sub:"Rowin",x:879,y:1063,w:46,h:112,body:'#1E7FD0',ink:'#FFFFFF',decor:'pedal',pedal:true,hz:45,knobs:["LEVEL", "RATE", "DEPTH"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:46,y:54,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:62,conn:'6.35'}]},
 {id:'fuhrmann-analog-delay',name:"Analog Delay",full:"Fuhrmann Analog Delay",sub:"Fuhrmann",x:751,y:1043,w:88,h:132,body:'#1F86B8',ink:'#FFFFFF',decor:'pedal',pedal:true,hz:55,knobs:["MIX", "FEEDBACK", "TIME"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'t',x:66,y:0,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'t',x:22,y:0,conn:'6.35'}]},
 {id:'mvave-classic-delay',name:"Classic Delay",full:"M-VAVE Classic Delay",sub:"M-VAVE",x:633,y:1033,w:78,h:142,body:'#94CF22',ink:'#12180A',decor:'pedal',pedal:true,hz:50,knobs:["LEVEL", "HIGH", "LOW", "TIME", "F.BACK", "MIX"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:78,y:78,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:78,conn:'6.35'}]},
 {id:'mvave-elemental',name:"Elemental",full:"M-VAVE Elemental",sub:"M-VAVE",x:516,y:1033,w:78,h:142,body:'#4A1D96',ink:'#FFFFFF',decor:'pedal',pedal:true,hz:50,knobs:["TIME", "MODE", "F.BACK", "MIX", "PARAM", "MOD"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:78,y:78,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:78,conn:'6.35'}]},
 {id:'caline-old-school-reverb',name:"Old School",full:"Caline Old School Reverb",sub:"Caline",x:394,y:1031,w:82,h:144,body:'#8FE3B0',ink:'#14160F',decor:'pedal',pedal:true,hz:55,knobs:["DECAY", "MIX", "TONE", "MODE"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:82,y:78,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:78,conn:'6.35'}]},
 {id:'mvave-mini-universe',name:"Mini Universe",full:"M-VAVE Mini Universe",sub:"M-VAVE",x:276,y:1033,w:78,h:142,body:'#6FB4EC',ink:'#10202E',decor:'pedal',pedal:true,hz:50,knobs:["DECAY", "MODE", "MIX", "PARAM1", "PARAM2", "PARAM3"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:78,y:78,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:78,conn:'6.35'}]},
 {id:'mvave-loop',name:"Loop",full:"M-VAVE Loop",sub:"M-VAVE",x:30,y:1029,w:78,h:146,body:'#86148C',ink:'#E7B25A',decor:'pedal',pedal:true,hz:50,knobs:["LEVEL"],
  jacks:[{id:'in',l:'IN',kind:'audio',dir:'in',side:'r',x:78,y:79,conn:'6.35'},{id:'out',l:'OUT',kind:'audio',dir:'out',side:'l',x:0,y:79,conn:'6.35'}]},
 /* the guitars, at about half size, to the right of the first pedal */
 {id:'burst',name:'Sunburst',full:'Tagima Sunburst S-style',sub:'Tagima',x:1225,y:30,w:176,h:540,body:'#B4521B',ink:'#F3E6CC',guitar:true,hz:18,
  look:{guard:'#CFE0C2',line:'#1A1A1A',board:'#2B2422',dot:'#D8D2C0',head:'#D8AE74',metal:'#C9CDD1',pk:[['s','#E9E2CF'],['s','#E9E2CF'],['s','#E9E2CF']],knob:'#E9E2CF'},
  jacks:[{id:'out',l:'OUT',kind:'audio',dir:'out',side:'f',x:146,y:500,conn:'6.35'}]},
 {id:'black',name:'Black HSH',full:'Black S-style guitar',sub:'S-style',x:1225,y:620,w:176,h:540,body:'#2A2C31',ink:'#E8ECEF',guitar:true,hz:18,
  look:{guard:'#17181B',line:'#D8D8D4',board:'#4B2E22',dot:'#E4E0D4',head:'#34373D',metal:'#A9AEB5',pk:[['h','#0C0D0F'],['s','#F1F1EC'],['h','#F1F1EC']],knob:'#0C0D0F'},
  jacks:[{id:'out',l:'OUT',kind:'audio',dir:'out',side:'f',x:146,y:500,conn:'6.35'}]},
 {id:'purple',name:'Purple T',full:'Tagima Purple T-style',sub:'Tagima',x:1688,y:330,w:176,h:540,body:'#5B3FA8',ink:'#E8ECEF',guitar:true,tele:true,hz:18,
  look:{guard:'#121315',line:'#D8D8D4',board:'#1D1C1E',dot:'#E4E0D4',nut:'#1D1C1E',head:'#6A4DBB',metal:'#1B1C1F',pk:[['c','#0C0D0F'],['c','#0C0D0F']],knob:'#0C0D0F'},
  jacks:[{id:'out',l:'OUT',kind:'audio',dir:'out',side:'f',x:158,y:498,conn:'6.35'}]},
 {id:'bass',name:'TW-73',full:'Tagima TW-73 bass',sub:'Tagima',x:1436,y:270,w:186,h:640,body:'#3F8583',ink:'#E8ECEF',guitar:true,bass:true,hz:18,
  look:{guard:'#121315',line:'#121315',board:'#D09B58',dot:'#1A1A1A',head:'#D8A863',metal:'#1B1C1F',pk:[['j','#050506'],['j','#050506']],knob:'#0C0D0F'},
  jacks:[{id:'out',l:'OUT',kind:'audio',dir:'out',side:'f',x:150,y:592,conn:'6.35'}]},
 /* the amps: a jack called "phones" mutes the speaker when something is plugged in */
 {id:'marshall',name:'MG10CD',full:'Marshall MG10CD',sub:'Marshall · 10 W',x:1436,y:40,w:186,h:196,body:'#17181A',ink:'#E8ECEF',amp:true,hz:40,
  jacks:[{id:'in',l:'INPUT',kind:'audio',dir:'in',side:'f',x:26,y:45,conn:'6.35'},{id:'line',l:'LINE',kind:'audio',dir:'out',side:'f',x:121,y:45,conn:'6.35'},{id:'phones',l:'PHONES',kind:'audio',dir:'out',side:'f',x:146,y:45,conn:'6.35'}]},
 {id:'orange',name:'Crush 20',full:'Orange Crush 20',sub:'Orange · 20 W',x:1420,y:934,w:234,h:236,body:'#D9581E',ink:'#1A0F08',amp:true,hz:40,
  jacks:[{id:'phones',l:'PHONES',kind:'audio',dir:'out',side:'f',x:26,y:48,conn:'6.35'},{id:'aux',l:'AUX',kind:'audio',dir:'in',side:'f',x:50,y:48,conn:'3.5'},{id:'in',l:'INPUT',kind:'audio',dir:'in',side:'f',x:212,y:48,conn:'6.35'}]}
];
var DESK_W=1890,DESK_H=1200;
var D={};DEV.forEach(function(d){D[d.id]=d;d.J={};d.jacks.forEach(function(j){j.dev=d;j.key=d.id+'.'+j.id;d.J[j.id]=j})});
function J(key){var p=key.split('.');return D[p[0]].J[p[1]]}
var PEDAL_ON={};

/* ---------- panel drawing ---------- */
/* a guitar's outline, headstock up: one closed path, so all three views can use it. k moves the body down on the bass */
var HEAD='L97 100 C112 88 114 68 106 50 C99 34 109 22 103 9 C98 -1 84 0 80 7 L66 74 L75 100 Z';
function guitarPath(d){
  if(d.tele)return 'M73 322 C64 322 56 312 40 311 C18 309 6 320 9 342 C12 362 24 372 24 392 C24 420 0 436 0 470 C0 514 40 540 86 540 C134 540 175 514 175 470 C175 436 148 418 148 390 C148 368 158 352 156 330 C155 314 146 308 138 314 C126 324 128 350 99 350 '+HEAD;
  var k=d.h-540,m=d.w-176;
  function p(){var a=arguments,o=[];for(var i=0;i<a.length;i+=2)o.push(a[i]+(a[i]>130?m:0),a[i+1]+(a[i+1]>200?k:0));return o.join(' ')}
  return 'M'+p(73,340)+' C'+p(66,354,52,352,46,330)+' C'+p(42,312,36,298,24,298)+' C'+p(10,298,8,316,12,338)+' C'+p(18,368,22,384,18,410)+
    ' C'+p(10,440,0,456,0,484)+' C'+p(0,520,30,540,74,540)+' C'+p(130,540,172,524,174,478)+' C'+p(175,446,150,424,150,398)+' C'+p(150,380,158,366,162,348)+
    ' C'+p(166,330,158,318,148,320)+' C'+p(134,322,132,354,99,356)+' '+HEAD;
}
var GRAD=0;
function drawGuitar(g,d){
  var o=d.look,k=d.h-540,m=d.w-176,n=d.bass?4:6,i,fill=d.body;
  function r(x,y,w,h,f,rx){return el('rect',{x:x,y:y,width:w,height:h,rx:rx||0,fill:f},g)}
  if(d.id==='burst'){
    var id='burst'+(++GRAD),gr=el('radialGradient',{id:id,gradientUnits:'userSpaceOnUse',cx:84,cy:440,r:118},el('defs',null,g));
    [[0,'#D9822B'],[.5,'#B4521B'],[.8,'#4A1C0E'],[1,'#120C0A']].forEach(function(s){el('stop',{offset:s[0],'stop-color':s[1]},gr)});fill='url(#'+id+')';
  }
  /* tuners behind the headstock */
  for(i=0;i<n;i++){var ty=14+i*(d.bass?17:11),tx=77-ty*.17;el('line',{x1:tx,y1:ty+2,x2:tx-9,y2:ty+2,stroke:o.metal,'stroke-width':2},g);el('ellipse',{cx:tx-12,cy:ty+2,rx:4.5,ry:d.bass?6:4,fill:o.metal,stroke:'#0B0F13','stroke-width':.8},g)}
  el('path',{'class':'body',d:guitarPath(d),fill:fill},g);
  /* pickguard, then the neck over it */
  function y(v){return v+k}
  if(d.tele)el('path',{d:'M73 327 C50 340 42 372 47 420 L150 418 C146 400 147 386 150 374 C138 366 128 354 99 354 Z',fill:o.guard,stroke:o.line,'stroke-width':1.2},g);
  else el('path',{d:'M58 '+y(362)+' C50 '+y(400)+' 48 '+y(430)+' 40 '+y(452)+' C50 '+y(478)+' 84 '+y(462)+' 104 '+y(470)+' C120 '+y(484)+' '+(124+m)+' '+y(506)+' '+(144+m)+' '+y(488)+' C'+(166+m)+' '+y(462)+' '+(134+m)+' '+y(428)+' '+(139+m)+' '+y(394)+' C'+(142+m)+' '+y(372)+' '+(152+m)+' '+y(350)+' '+(150+m)+' '+y(336)+' C'+(136+m)+' '+y(346)+' 124 '+y(366)+' 99 '+y(366)+' Z',fill:o.guard,stroke:o.line,'stroke-width':1.2},g);
  var end=y(d.tele?350:364);
  el('path',{d:'M75 100 L97 100 L99 '+end+' L73 '+end+' Z',fill:o.board,stroke:'#0B0F13','stroke-width':1},g);
  el('path',{d:'M97 100 C112 88 114 68 106 50 C99 34 109 22 103 9 C98 -1 84 0 80 7 L66 74 L75 100 Z',fill:o.head,stroke:'#0B0F13','stroke-width':1},g);
  r(75,98,22,3,o.nut||'#EDE8DA');
  /* frets get closer by the same ratio each time: 12 of them halve the string */
  var nut=100,bridge=y(d.bass?512:d.tele?450:476),L=bridge-nut,fy=function(f){return bridge-L/Math.pow(2,f/12)};
  for(i=1;i<=20&&fy(i)<end-2;i++)el('line',{x1:74,y1:fy(i),x2:98,y2:fy(i),stroke:'#B9B4A6','stroke-width':1},g);
  [3,5,7,9,12,15,17,19].forEach(function(f){var c=(fy(f)+fy(f-1))/2;(f===12?[80,92]:[86]).forEach(function(x){el('circle',{cx:x,cy:c,r:1.9,fill:o.dot},g)})});
  /* pickups */
  var py=d.bass?[y(410),y(474)]:d.tele?[358,410]:[y(376),y(408),y(442)];
  o.pk.forEach(function(p,q){
    var cover=p[0]==='c',h=p[0]==='h'||cover?20:p[0]==='j'?11:10,w=48;
    el('rect',{x:86-w/2,y:py[q]-(h-10)/2,width:w,height:h,rx:p[0]==='j'?2:5,fill:p[1],stroke:'#0B0F13','stroke-width':1},g);
    if(p[0]==='h')el('line',{x1:86-w/2,y1:py[q]+5,x2:86+w/2,y2:py[q]+5,stroke:'#55585E','stroke-width':1},g);
    if(cover)el('rect',{x:86-w/2+5,y:py[q]-2,width:w-10,height:h-6,rx:2,fill:'#1D1E21',stroke:'#4A4D53','stroke-width':.8},g);
    else for(var a=0;a<n;a++)el('circle',{cx:86+(a-(n-1)/2)*(d.bass?9:7),cy:py[q]+5,r:1.3,fill:'#8C9096'},g);
  });
  /* bridge, strings */
  r(86-24,bridge-4,48,d.bass?22:20,o.metal,2).setAttribute('stroke','#0B0F13');
  for(i=0;i<n;i++){var u=i/(n-1)-.5;el('line',{x1:86+u*16,y1:d.bass?30:20,x2:86+u*(d.bass?28:36),y2:bridge+4,stroke:'#DADDE0','stroke-opacity':.85,'stroke-width':d.bass?1.4-i*.15:1.1-i*.1},g)}
  /* controls along the pickguard, the jack cup */
  (d.bass?[[122,522],[132,545],[141,568]]:d.tele?[[134,456],[142,476]]:[[116,446],[128,461],[140,476]]).forEach(function(c){el('circle',{cx:c[0]+(d.bass?0:0),cy:c[1],r:6,fill:o.knob,stroke:d.id==='black'?'#8C9096':'#0B0F13','stroke-width':1},g)});
  if(d.tele){el('line',{x1:122,y1:430,x2:130,y2:442,stroke:'#0B0F13','stroke-width':2},g);el('circle',{cx:126,cy:434,r:2.6,fill:o.knob},g)}
  else if(!d.bass){el('line',{x1:124,y1:430,x2:134,y2:440,stroke:'#0B0F13','stroke-width':2},g);el('circle',{cx:129,cy:434,r:2.6,fill:o.knob},g)}
  txt(g,108,150,d.name,{'class':'name',fill:'#E8ECEF',style:'font-size:17px'});txt(g,108,163,d.sub,{'class':'sub',fill:'#E8ECEF'});
}
function knob(g,x,y,r,ink,label,rot){
  el('circle',{cx:x,cy:y,r:r,fill:ink,'fill-opacity':.14,stroke:ink,'stroke-opacity':.55,'stroke-width':1.4},g);
  var a=(rot==null?-40:rot)*Math.PI/180;
  el('line',{x1:x,y1:y,x2:x+Math.sin(a)*r*.8,y2:y-Math.cos(a)*r*.8,stroke:ink,'stroke-width':2,'stroke-linecap':'round'},g);
  if(label)txt(g,x,y+r+12,label,{'class':'jl','text-anchor':'middle',fill:ink,'fill-opacity':.75});
}
function decor(g,d){
  var w=d.w,h=d.h,k=d.ink,i;
  switch(d.decor){
  case 'fm1':
    el('rect',{x:18,y:66,width:64,height:64,rx:3,fill:'#0D1116'},g);
    for(i=0;i<5;i++)el('rect',{x:26,y:76+i*10,width:20+((i*17)%30),height:4,fill:['#DE5524','#2B67CF','#13916A','#F2B536','#9A3E8E'][i]},g);
    for(i=0;i<7;i++)knob(g,104+(i%4)*42,84+Math.floor(i/4)*36,11,k,null,-60+i*25);
    for(i=0;i<12;i++)el('rect',{x:18+i*19.5,y:h-38,width:18,height:28,rx:2,fill:'#FFFFFF',stroke:k,'stroke-opacity':.35},g);
    [0,1,3,4,5,7,8,10].forEach(function(n){el('rect',{x:30+n*19.5,y:h-38,width:11,height:16,rx:1.5,fill:'#1A1F25'},g)});
    break;
  case 'pc':
    el('rect',{x:50,y:58,width:w-100,height:58,rx:4,fill:'#4B5561'},g);
    txt(g,60,80,'FM-1 → TD-3',{'class':'jl',fill:'#9FD0FF'});txt(g,60,98,'FM-1 → interface',{'class':'jl',fill:'#9FD0FF'});
    break;
  case 'ifc':
    for(i=0;i<3;i++)el('circle',{cx:70+i*16,cy:76,r:4,fill:i?'#4B5561':'#3BCB8D'},g);
    break;
  case 'fifine':
    ['GAIN 1','GAIN 2','OUTPUTS'].forEach(function(l,n){knob(g,112+n*46,66,14,k,l,-70+n*50)});
    break;
  case 'phones':
    el('path',{d:'M40 96 C40 60 90 60 90 96',fill:'none',stroke:k,'stroke-width':5,'stroke-linecap':'round'},g);
    el('rect',{x:32,y:92,width:16,height:26,rx:6,fill:k},g);el('rect',{x:82,y:92,width:16,height:26,rx:6,fill:k},g);
    break;
  case 'td3':
    ['TUNE','CUTOFF','RES','ENVELOPE','DECAY','ACCENT'].forEach(function(l,n){knob(g,36+n*55,96,15,k,l,-90+n*33)});
    for(i=0;i<16;i++)el('rect',{x:18+i*17,y:h-46,width:13,height:22,rx:2,fill:i%4?k:'#DE5524','fill-opacity':i%4?.2:.85},g);
    break;
  case 'mix':
    for(i=0;i<6;i++){var fx=58+i*27;el('line',{x1:fx,y1:72,x2:fx,y2:140,stroke:k,'stroke-opacity':.35,'stroke-width':3},g);el('rect',{x:fx-8,y:84+((i*23)%40),width:16,height:9,rx:2,fill:k},g)}
    break;
  case 'volca':
    for(i=0;i<10;i++)knob(g,36+(i%5)*44,84+Math.floor(i/5)*30,10,k,null,-80+i*30);
    txt(g,w-128,80,'ALGORITHM',{'class':'jl',fill:k,'fill-opacity':.7});txt(g,w-128,98,'MODULATOR',{'class':'jl',fill:k,'fill-opacity':.7});txt(g,w-128,116,'CARRIER',{'class':'jl',fill:k,'fill-opacity':.7});
    for(i=0;i<16;i++)el('rect',{x:18+i*21.2,y:h-40,width:17,height:24,rx:2,fill:k,'fill-opacity':.16,stroke:k,'stroke-opacity':.35},g);
    break;
  case 'mono':
    knob(g,w-118,72,9,k,'RATE');knob(g,w-82,72,9,k,'CUTOFF');knob(g,w-46,72,9,k,'FEEDBACK');
    el('rect',{x:18,y:h-38,width:w-36,height:24,rx:3,fill:'#0D1116'},g);
    for(i=0;i<12;i++)el('line',{x1:28+i*19.5,y1:h-38,x2:28+i*19.5,y2:h-28,stroke:'#E8ECEF','stroke-opacity':.5},g);
    break;
  case 'pink':
    el('rect',{x:18,y:72,width:w-36,height:40,rx:3,fill:'#C9CCD1',stroke:k,'stroke-opacity':.35},g);
    for(i=0;i<20;i++)el('line',{x1:24+i*10.6,y1:74,x2:24+i*10.6,y2:110,stroke:'#7F858D','stroke-width':1.2},g);
    el('line',{x1:w-40,y1:h-14,x2:w-90,y2:h-44,stroke:'#1A1F25','stroke-width':4,'stroke-linecap':'round'},g);
    break;
  case 'pedal':
    var n=d.knobs.length,gw=(w-16)/Math.max(n,1),ky=(d.jacks.some(function(j){return j.side==='t'})?62:40)+8,kr=Math.max(6,Math.min(12,gw/2-3));
    /* small boxes: knobs in a tight row, the LED beside the switch */
    var tiny=w<60,beside=tiny||(h<135&&d.jacks.some(function(j){return j.side==='t'}));
    if(tiny)d.knobs.forEach(function(l,i){knob(g,w/2+(i-(n-1)/2)*14,44,5.5,k,null,-70+i*45)});
    else if(n>4){gw=(w-16)/3;kr=7;d.knobs.forEach(function(l,i){knob(g,8+gw*(i%3+.5),46+Math.floor(i/3)*20,kr,k,null,-70+i*45)})}
    else d.knobs.forEach(function(l,i){knob(g,8+gw*(i+.5),ky,kr,k,null,-70+i*45)});
    el('circle',{'class':'led led-'+d.id,cx:beside?w-(tiny?6:18):w/2,cy:beside?h-(tiny?48:30):h-56,r:tiny?3:4.5,fill:PEDAL_ON[d.id]?'#FF3B30':'#4A1414',stroke:'#0B0F13','stroke-width':1},g);
    el('circle',{cx:w/2,cy:h-30,r:13,fill:'#C9CDD1',stroke:'#0B0F13','stroke-width':2},g);
    el('circle',{cx:w/2,cy:h-30,r:7,fill:'#9AA0A8'},g);
    break;
  case 'treadle':
    el('rect',{x:8,y:44,width:w-16,height:h-54,rx:6,fill:'#101114',stroke:k,'stroke-opacity':.45,'stroke-width':1.5},g);
    for(i=0;i<5;i++)el('rect',{x:14,y:50+(i>2?i+1.2:i)*21,width:w-28,height:16,rx:3,fill:k,'fill-opacity':.1,stroke:k,'stroke-opacity':.3},g);
    el('circle',{'class':'led led-'+d.id,cx:w-14,cy:18,r:4.5,fill:PEDAL_ON[d.id]?'#FF3B30':'#4A1414',stroke:'#0B0F13','stroke-width':1},g);
    break;
  case 'beat':
    for(i=0;i<12;i++)el('rect',{x:18+(i%6)*30,y:78+Math.floor(i/6)*28,width:24,height:24,rx:4,fill:i<4?'#DE5524':k,'fill-opacity':i<4?.8:.16},g);
    break;
  }
}
/* an amp: control panel over the grille cloth, with its own name badge and no maker's logo */
var AMP_LOOK={
  marshall:{panel:'#B9A468',ink:'#17181A',cloth:'#202225',weave:'#3A3D42',knob:'#C9CDD1',mark:'#17181A',badge:'#E8ECEF',ph:52,knobs:[[52,6.5],[83,6.5],[102,6.5]],led:[162,45],lab:['VOL','GAIN','VOL']},
  orange:{panel:'#EFEDE6',ink:'#1A1A1A',cloth:'#C6AE74',weave:'#9A8450',knob:'#17181A',mark:'#EFEDE6',badge:'#1A0F08',ph:52,knobs:[[82,7.5],[102,5],[118,5],[134,5],[156,7.5],[181,7.5]],led:[66,38],lab:['DIRTY','T','M','B','GAIN','CLEAN']}
};
function drawAmp(g,d){
  var o=AMP_LOOK[d.id],w=d.w,hh=d.h,i,y0=o.ph+18;
  function r(x,y,ww,h2,f,rx){return el('rect',{x:x,y:y,width:ww,height:h2,rx:rx||0,fill:f,stroke:'#0B0F13','stroke-width':1},g)}
  el('rect',{'class':'body',x:0,y:0,width:w,height:hh,rx:10,fill:d.body},g);
  r(10,14,w-20,o.ph,o.panel,3);
  r(16,y0+4,w-32,hh-y0-18,o.cloth,2);
  for(i=y0+10;i<hh-16;i+=6)el('line',{x1:18,y1:i,x2:w-18,y2:i,stroke:o.weave,'stroke-width':1.6,'stroke-dasharray':'3 2','stroke-dashoffset':i%12?0:2.5},g);
  /* the speaker behind the cloth */
  var cy=y0+4+(hh-y0-18)/2,R=(hh-y0-18)/2-8;
  [R,R*.42].forEach(function(q){el('circle',{cx:w/2,cy:cy,r:q,fill:'#000','fill-opacity':.14,stroke:'#000','stroke-opacity':.3,'stroke-width':1.5},g)});
  o.knobs.forEach(function(k,q){el('circle',{cx:k[0],cy:44,r:k[1],fill:o.knob,stroke:'#0B0F13','stroke-width':1},g);el('line',{x1:k[0],y1:44,x2:k[0]+k[1]*.6,y2:44-k[1]*.7,stroke:o.mark,'stroke-width':1.4},g);
    txt(g,k[0],62,o.lab[q],{'class':'jl',fill:o.ink,'text-anchor':'middle',style:'font-size:5.5px'})});
  el('circle',{'class':'led led-'+d.id,cx:o.led[0],cy:o.led[1],r:3.2,fill:PEDAL_ON[d.id]?'#FF3B30':'#4A1414',stroke:'#0B0F13','stroke-width':1},g);
  d.jacks.forEach(function(j){txt(g,j.x,j.y-16,j.l,{'class':'jl',fill:o.ink,'text-anchor':'middle',style:'font-size:5.5px'})});
  r(w/2-52,hh-54,104,32,d.id==='orange'?'#EFEDE6':'#0B0F13',3);
  txt(g,w/2,hh-38,d.name,{'class':'name',fill:o.badge,'text-anchor':'middle',style:'font-size:16px'});
  txt(g,w/2,hh-27,d.sub,{'class':'sub',fill:o.badge,'text-anchor':'middle',style:'font-size:8px'});
}
function drawDevice(layer,d){
  var g=el('g',{'class':'dev',transform:'translate('+d.x+' '+d.y+')'},layer);
  if(d.amp){drawAmp(g,d);return g}
  if(d.guitar){
    drawGuitar(g,d);
    d.jacks.forEach(function(j){txt(g,j.x-14,j.y+16,j.l,{'class':'jl',fill:d.ink,'text-anchor':'end'})});
    return g;
  }
  el('rect',{'class':'body',x:0,y:0,width:d.w,height:d.h,rx:12,fill:d.body},g);
  var top=d.jacks.some(function(j){return j.side==='t'});
  var ny=top?54:30;
  if(d.id==='mix'){txt(g,d.w/2-60,ny,d.name,{'class':'name',fill:d.ink});}
  else if(d.pedal){ny=top?52:24;txt(g,8,ny,d.name,{'class':'name',fill:d.ink,style:'font-size:'+Math.min(15,(d.w-14)/(d.name.length*.5)).toFixed(1)+'px'});txt(g,8,ny+11,d.sub,{'class':'sub',fill:d.ink,style:'font-size:8px'});}
  else{txt(g,18,ny,d.name,{'class':'name',fill:d.ink});txt(g,18,ny+14,d.sub,{'class':'sub',fill:d.ink});}
  decor(g,d);
  d.jacks.forEach(function(j){
    var lx=j.x,ly=j.y,a='middle';
    var pad=d.pedal?13:16;
    if(j.side==='t')ly=26;else if(j.side==='b')ly=j.y-18;else if(j.side==='l'){lx=pad;ly=j.y+4;a='start'}else{lx=d.w-pad;ly=j.y+4;a='end'}
    txt(g,lx,ly,j.l,{'class':'jl',fill:d.ink,'text-anchor':a});
  });
  return g;
}

/* ---------- the judge ---------- */
var KIND={audio:'sound',midi:'MIDI',usb:'USB',sync:'sync',cv:'CV/gate',exp:'expression'};
function judge(a,b){
  if(a.dev===b.dev)return{v:'no',m:'Both jacks are on the same device. A cable connects one device to another.'};
  if(a.kind==='usb'||b.kind==='usb'){
    if(a.kind!==b.kind)return{v:'no',m:'USB only connects to USB. The '+KIND[a.kind==='usb'?b.kind:a.kind]+' signal needs its own jack.'};
    var ha=!!a.dev.host,hb=!!b.dev.host;
    if(ha&&hb)return{v:'no',m:'Two computers do not talk MIDI over a USB cable.'};
    if(!ha&&!hb)return{v:'no',m:'Both are USB devices and neither is a host. You need a computer, or a USB MIDI host, in between.'};
    var dv=ha?b.dev:a.dev;
    if(dv.iface)return{v:'ok',m:'Sound both ways: the '+dv.name+' records into the computer and plays what comes back. It carries no MIDI.'};
    return{v:'ok',m:'MIDI both ways'+(dv.id==='fm1'?', and the FM-1 audio reaches the computer too.':'.')+' The computer passes it on to whichever device you choose.'};
  }
  var o=a,i=b;
  if(a.dir==='in'&&b.dir==='out'){o=b;i=a}
  if(o.dir===i.dir)return{v:'no',m:o.dir==='out'?'Two outputs: the signals fight and nothing is received.':'Two inputs: both wait for a signal that never comes.'};
  if(i.kind==='exp'||o.kind==='exp'){var x=i.kind==='exp'?i:o,ot=x===i?o:i;return{v:'no',m:x.l+' on the '+x.dev.name+' takes an expression pedal or a footswitch, not '+KIND[ot.kind]+'. Nothing on this desk sends that yet.'}}
  if(o.kind==='cv'){
    if(i.kind==='sync'){
      if((i.maxv||0)>=(o.v||12))return{v:'care',m:'GATE gives +12 V and this input takes up to '+i.maxv+' V, so nothing breaks. But it advances one step per note played, not per beat.'};
      return{v:'no',m:'+12 V into an input that was not made for it.'};
    }
    return{v:'no',m:'No device on this desk has a CV input. CV and GATE are for modular or semi-modular synths.'};
  }
  if(o.kind!==i.kind){
    var why={'audio>midi':'Sound is not a MIDI message: the device cannot read it.','audio>sync':'Sound is not a clock pulse: it may trigger, but not in time.','midi>audio':'MIDI is not sound: you get a data buzz in the headphones, or nothing.','sync>audio':'A sync pulse is a click, not an instrument.','midi>sync':'MIDI is a digital message, sync is an analog pulse: they do not understand each other.','sync>midi':'Sync is an analog pulse, MIDI is a digital message: they do not understand each other.'};
    return{v:'no',m:why[o.kind+'>'+i.kind]||'The signals are of different kinds.'};
  }
  if(o.kind==='audio'){
    var plug=((o.conn==='6.35')!==(i.conn==='6.35'))?' Use a cable with a 3.5 mm plug on one end and a 6.35 mm (1/4-inch) plug on the other.':'';
    if(i.dev.pedal&&o.dev.pedal)return{v:'ok',m:'Pedal into pedal: the '+o.dev.name+' feeds the '+i.dev.name+', the classic chain.'};
    if(o.dev.guitar&&i.dev.pedal)return{v:'ok',m:'Straight into the '+i.dev.name+': guitar level is what pedals were made for.'};
    if(i.dev.iface)return{v:'ok',m:(o.dev.guitar?i.l+' takes a guitar directly.'+(i.id==='in1'?' Press the button beside it to the guitar side.':''):'Into '+i.l+'. Start with the gain at the minimum, and keep 48V off.')+plug};
    if(i.dev.amp){
      if(i.id==='aux'&&!o.dev.guitar)return{v:'ok',m:'Into the '+i.dev.name+' AUX: it skips the guitar channels and stays clean.'+plug};
      if(o.dev.guitar&&i.id==='in')return{v:'ok',m:'The classic pair: straight into the '+i.dev.name+'.'};
      if(o.dev.pedal)return{v:'ok',m:'The end of the chain into the '+i.dev.name+', where a guitar would go.'};
      if(!o.dev.guitar)return{v:'ok',m:'Into the '+i.dev.name+' guitar input. It expects guitar level: turn the '+o.dev.name+' down first. The speaker rounds the highs off.'+plug};
    }
    if(o.dev.guitar)return{v:'care',m:'The pickups are weak for the '+i.dev.name+': it comes out quiet and dull. Nothing breaks. Go through a pedal first, or use an input marked Hi-Z.'+plug};
    if(i.dev.pedal)return{v:'ok',m:'Into the '+i.dev.name+'. Pedals expect guitar level, so turn the '+o.dev.name+' down before it goes in.'+plug};
    if(o.dev.pedal&&i.dev.id==='mix')return{v:'ok',m:'One mixer channel for the end of the chain.'+plug};
    if(i.dev.id==='td3')return{v:'ok',m:'The sound replaces the TD-3 oscillator and goes through its filter and envelope: it gets chopped to the pattern. Turn the volume down first.'};
    if(i.dev.id==='mono')return{v:'ok',m:'The sound goes through the monotron filter. Turn CUTOFF and PEAK. Turn the volume down first.'};
    if(i.dev.id==='mix')return{v:'ok',m:'One mixer channel for this device.'};
    return{v:'ok',m:'Straight into the headphones. Start with the volume low.'};
  }
  if(o.kind==='sync')return{v:'ok',m:'One pulse per step carries the tempo from one device to the other. If it runs double or half, the two count different pulses.'};
  if(o.kind==='midi'){
    var c1=o.conn,c2=i.conn;
    if(c1==='DIN'&&c2==='DIN')return{v:'ok',m:'Classic 5-pin MIDI. Notes and clock get through.'};
    if((c1==='DIN')!==(c2==='DIN'))return{v:'care',m:'One side is DIN and the other TRS: you need the right adapter.'};
    if(c1==='TRS-A'&&c2==='TRS-A')return{v:'ok',m:'TRS type A on both sides.'};
    return{v:'care',m:'TRS on both sides, but the FM-1 may use the other type (A or B). If nothing arrives, an A↔B adapter fixes it. Nothing breaks.'};
  }
  return{v:'ok',m:''};
}

/* ---------- the desk ---------- */
var svg=document.getElementById('desk');
var LD=el('g',null,svg),LC=el('g',null,svg),LJ=el('g',null,svg);
DEV.forEach(function(d){var g=drawDevice(LD,d);g.style.cursor='zoom-in';g.addEventListener('click',function(){focusDev(d.id)})});
var cables=[];var pending=null;
var NORM={t:[0,-1],b:[0,1],l:[-1,0],r:[1,0],f:[0,1]};
function abs(j){return[j.dev.x+j.x,j.dev.y+j.y]}
function pathFor(a,b){
  var p=abs(a),q=abs(b),na=NORM[a.side],nb=NORM[b.side];
  var dist=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.min(140,40+dist*.25),sag=Math.min(90,dist*.18);
  return 'M'+p[0]+' '+p[1]+' C'+(p[0]+na[0]*k)+' '+(p[1]+na[1]*k+sag)+' '+(q[0]+nb[0]*k)+' '+(q[1]+nb[1]*k+sag)+' '+q[0]+' '+q[1];
}
var jackEls={};
DEV.forEach(function(d){d.jacks.forEach(function(j){
  var p=abs(j);
  var g=el('g',{'class':'jack '+j.kind,tabindex:0,role:'button','aria-label':d.name+', '+j.l+' ('+(j.dir==='in'?'input':j.dir==='out'?'output':'input and output')+')'},LJ);
  el('circle',{'class':'hit',cx:p[0],cy:p[1],r:22},g);
  el('circle',{'class':'ring',cx:p[0],cy:p[1],r:9},g);
  g.addEventListener('click',function(){pick(j)});
  g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(j)}});
  jackEls[j.key]=g;
})});
var vEl=document.getElementById('verdict');
function say(v,title,msg){vEl.className='plate verdict '+(v||'');vEl.querySelector('.v').textContent=title;vEl.querySelector('.msg').textContent=msg}
var VT={ok:'✓ Works',care:'! Works, with care',no:'✕ Does not work'};
var RECIPE=null;   /* the recipe on the desk, until a cable changes */
function pick(j){
  if(!pending){pending=j;jackEls[j.key].classList.add('pending');say('',j.dev.name+' · '+j.l,'Now tap the jack at the other end of the cable.');return}
  var a=pending;jackEls[a.key].classList.remove('pending');pending=null;
  if(a===j){say('','Pick a jack','Selection cleared.');return}
  var r=judge(a,j);
  say(r.v,VT[r.v],a.dev.name+' '+a.l+' → '+j.dev.name+' '+j.l+'. '+r.m);
  if(r.v!=='no')connect(a,j,r.v);
}
function connect(a,b,v,quiet){
  cables=cables.filter(function(c){var hit=c.a===a||c.b===a||c.a===b||c.b===b;if(hit)c.g.remove();return !hit});
  var kind=a.kind==='usb'?'usb':(a.kind===b.kind?a.kind:(a.kind==='cv'?'cv':b.kind));
  var g=el('g',null,LC),d=pathFor(a,b);
  var hit=el('path',{'class':'chit',d:d},g);
  el('path',{'class':'cable '+kind+(v==='care'?' care':''),d:d},g);
  if(kind==='sync'||kind==='midi'||kind==='usb')el('path',{'class':'flow',d:d},g);
  var c={a:a,b:b,kind:kind,v:v,g:g};
  hit.addEventListener('click',function(){c.g.remove();cables.splice(cables.indexOf(c),1);RECIPE=null;say('','Cable removed',a.dev.name+' '+a.l+' ↔ '+b.dev.name+' '+b.l+'.');update()});
  cables.push(c);
  if(!quiet){RECIPE=null;update()}
}
function linked(k1,k2){return cables.some(function(c){return(c.a.key===k1&&c.b.key===k2)||(c.a.key===k2&&c.b.key===k1)})}
function usbToPc(dev){return['usb1','usb2','usb3'].some(function(u){return linked(dev+'.usb','pc.'+u)})}

/* ---------- clocks and paths ---------- */
var SEQ={fm1:{bpm:120,own:120},td3:{bpm:114,own:114},volca:{bpm:126,own:126},pink:{bpm:120,own:120},beat:{bpm:120,own:120},burst:{bpm:120,own:120},black:{bpm:120,own:120},bass:{bpm:120,own:120},purple:{bpm:120,own:120}};
function masters(){
  var m={td3:null,volca:null};
  var fmPc=usbToPc('fm1');
  if(linked('volca.syncout','td3.sync'))m.td3={by:'volca',how:'sync'};
  if(!m.td3&&fmPc&&(usbToPc('td3')||(usbToPc('ifc')&&linked('ifc.din','td3.midiin'))))m.td3={by:'fm1',how:'MIDI'};
  if(fmPc&&usbToPc('ifc')&&linked('ifc.trs','volca.midiin'))m.volca={by:'fm1',how:'MIDI'};
  if(linked('td3.gate','volca.syncin')&&!m.volca)m.volca={by:'td3',how:'gate',odd:true};
  return m;
}
/* where each output's sound goes: follows audio cables through the mixer, the monotron (AUX) and the TD-3 (FILTER IN) */
var PASS={'mix':['mix.out'],'mono':['mono.phones'],'td3':['td3.out']};
var PASS_IN={'mix.in1':1,'mix.in2':1,'mix.in3':1,'mix.in4':1,'mix.in5':1,'mix.in6':1,'mono.aux':1,'td3.filter':1};
DEV.forEach(function(d){if(!d.pedal&&!d.amp&&!d.iface)return;PASS[d.id]=[];d.jacks.forEach(function(j){if(j.kind!=='audio')return;if(j.dir==='out')PASS[d.id].push(j.key);else PASS_IN[j.key]=1})});
/* a plug in an amp's headphone jack mutes its speaker */
function speakerOn(id){return !cables.some(function(c){return c.a.key===id+'.phones'||c.b.key===id+'.phones'})}
function reach(outKey,seen){
  seen=seen||{};if(seen[outKey])return null;seen[outKey]=1;
  var r=null;
  cables.forEach(function(c){
    if(c.kind!=='audio')return;
    var o=c.a.key===outKey?c.b:(c.b.key===outKey?c.a:null);if(!o)return;
    if(o.key==='phones.in'){r=r||[];return}
    if(o.dev.amp&&PASS_IN[o.key]&&speakerOn(o.dev.id))r=r||[o.dev.id,'speaker'];
    if(PASS_IN[o.key]){PASS[o.dev.id].forEach(function(nx){var via=reach(nx,seen);if(via&&!r){var step=o.dev.id==='mix'?[]:[o.dev.id];r=step.concat(via)}})}
  });
  return r;
}
var NAMES={fm1:'FM-1',td3:'TD-3',volca:'volca fm2',mono:'monotron',pink:'Stylophone pink',beat:'Stylophone BEAT',burst:'sunburst guitar',black:'black guitar',bass:'TW-73 bass',purple:'purple guitar',fifine:'Fifine interface',marshall:'Marshall MG10CD',orange:'Orange Crush 20'};
var HEARD=[];
function update(){
  var m=masters(),st=document.getElementById('status'),out=[];
  ['fm1','td3','volca'].forEach(function(id){
    var s=SEQ[id],mm=m[id];
    if(mm&&!mm.odd){var M=SEQ[mm.by];s.bpm=M.bpm;s.lockTo=mm.by;out.push('<li><span class="dot lock"></span><b>'+NAMES[id]+'</b> follows the '+NAMES[mm.by]+' via '+mm.how+'</li>')}
    else if(mm&&mm.odd){s.bpm=s.own;s.lockTo=null;out.push('<li><span class="dot"></span><b>'+NAMES[id]+'</b> advances one step per TD-3 note (GATE into SYNC IN)</li>')}
    else{s.bpm=s.own;s.lockTo=null;out.push('<li><span class="dot"></span><b>'+NAMES[id]+'</b> runs on its own, '+s.own+' BPM</li>')}
  });
  var heard=[];
  [['fm1','fm1.out'],['td3','td3.out'],['volca','volca.phones'],['mono','mono.phones'],['pink','pink.out'],['beat','beat.out'],['burst','burst.out'],['black','black.out'],['bass','bass.out'],['purple','purple.out']].forEach(function(p){
    var via=reach(p[1]);if(via){heard.push(p[0]);var spk=via[via.length-1]==='speaker'?via[via.length-2]:null;if(spk)via=via.slice(0,-2);var path=via.filter(function(x){return x!==p[0]}),on=path.filter(function(x){return D[x]&&D[x].pedal&&PEDAL_ON[x]}),hasPedal=path.some(function(x){return D[x]&&D[x].pedal});
    var f=path.filter(function(x){return !(D[x]&&D[x].pedal)}).map(function(x){return 'through the '+NAMES[x]+(D[x].amp||D[x].iface?'':' filter')});
    if(on.length)f.push('through the '+on.map(function(x){return D[x].name}).join(' → '));else if(hasPedal)f.push('through the pedal chain, every pedal off');out.push('<li><span class="dot on"></span><b>'+NAMES[p[0]]+'</b> '+(spk?'plays from the '+NAMES[spk]+' speaker':'reaches the headphones')+(f.length?' '+f.join(', '):'')+'</li>')}
  });
  HEARD=heard;
  if(!heard.length)out.push('<li><span class="dot"></span>Nothing reaches the headphones or an amp yet</li>');
  if(usbToPc('fifine')&&cables.some(function(c){return [c.a.key,c.b.key].some(function(k){return k==='fifine.in1'||k==='fifine.inst'})}))out.push('<li><span class="dot on"></span>The computer can record what goes into the <b>Fifine</b></li>');
  if(linked('volca.midiout','fm1.midiin'))out.push('<li><span class="dot lock"></span>The volca fm2 plays notes on the FM-1 (if the TRS types match)</li>');
  st.innerHTML=out.join('');
  var beat=60/SEQ.volca.bpm;
  cables.forEach(function(c){var f=c.g.querySelector('.flow');if(f){var src=c.kind==='sync'?SEQ.volca.bpm:SEQ.fm1.bpm;f.style.setProperty('--beat',(60/src/2).toFixed(3)+'s')}});
  if(A.ctx)A.route(heard);
  if(VIEW==='B')drawIso();
  if(T3&&VIEW==='C')T3.cables();
}

/* ---------- recipes ---------- */
var R={
 pc:[['fm1.usb','pc.usb1'],['pc.usb2','td3.usb'],['pc.usb3','ifc.usb'],['ifc.trs','volca.midiin'],['fm1.out','mix.in1'],['td3.out','mix.in2'],['volca.phones','mix.in6'],['mix.out','phones.in']],
 sync:[['volca.syncout','td3.sync'],['volca.midiout','fm1.midiin'],['fm1.out','mix.in1'],['td3.out','mix.in2'],['volca.phones','mix.in6'],['mix.out','phones.in']],
 filter:[['pink.out','mono.aux'],['mono.phones','mix.in3'],['fm1.out','td3.filter'],['td3.out','mix.in2'],['beat.out','mix.in5'],['mix.out','phones.in']],
 none:[]
};
var RT={pc:'With a computer: the FM-1 sets the tempo and the computer passes it on to the TD-3 and the volca.',sync:'Without a computer: the volca fm2 sends sync to the TD-3.',filter:'Borrowed filter: the Stylophone through the monotron, the FM-1 through the TD-3.',none:'Empty desk.'};
var HEARD_SOUND=null;   /* the pedal sound on the desk */
function applyRecipe(k){
  cables.forEach(function(c){c.g.remove()});cables=[];
  var worst='ok';
  R[k].forEach(function(p){var a=J(p[0]),c=J(p[1]),r=judge(a,c);if(r.v==='care')worst='care';connect(a,c,r.v,true)});
  RECIPE=k;HEARD_SOUND=null;update();
  say(k==='none'?'':worst,k==='none'?'Pick a jack':VT[worst],RT[k]+(worst==='care'?' One cable is dashed: tap its two jacks to read why.':''));
}
document.querySelectorAll('[data-recipe]').forEach(function(b){b.addEventListener('click',function(){applyRecipe(b.getAttribute('data-recipe'))})});

/* ---------- sound (WebAudio, approximations) ---------- */
var A={ctx:null};
/* the console's strips: each synth's own level and tone, before its output jack, so turning one down also feeds its
   pedal more gently. 0.8 on a fader is unity. */
var MIX={master:.8,ch:{}};
['fm1','td3','volca','mono','pink','beat','burst','black','purple','bass'].forEach(function(id){MIX.ch[id]={v:.8,tone:1,mute:false}});
function faderGain(v){return Math.pow(v/.8,2)}
function toneHz(t){return 200*Math.pow(100,t)}
function strip(id,out){
  var g=A.ctx.createGain(),f=A.ctx.createBiquadFilter(),c=MIX.ch[id];
  f.type='lowpass';f.Q.value=.5;f.frequency.value=toneHz(c.tone);g.gain.value=c.mute?0:faderGain(c.v);
  g.connect(f);f.connect(out);A.strip[id]={g:g,f:f};return g;
}
function setMix(){
  if(!A.ctx)return;var t=A.ctx.currentTime;
  Object.keys(MIX.ch).forEach(function(id){var c=MIX.ch[id],s=A.strip[id];s.g.gain.setTargetAtTime(c.mute?0:faderGain(c.v),t,.02);s.f.frequency.setTargetAtTime(toneHz(c.tone),t,.02)});
  A.master.gain.setTargetAtTime(.5*faderGain(MIX.master),t,.02);
}
function mtof(n){return 440*Math.pow(2,(n-69)/12)}
/* every audio jack is a node; cables connect an output node to an input node, so only what is patched sounds */
function shapeCurve(k,asym){var n=2048,c=new Float32Array(n),b=Math.tanh(k*(asym||0));for(var i=0;i<n;i++){var x=i/(n-1)*2-1;c[i]=Math.tanh(k*(x+(asym||0)))-b}return c}
/* fuzz, overdrive and distortion: gain, a clipping curve, then the tone stack */
function shaperFx(C,o){
  var pre=C.createGain();pre.gain.value=o.pre;
  var hp=C.createBiquadFilter();hp.type='highpass';hp.frequency.value=o.hp||60;
  var ws=C.createWaveShaper();ws.curve=shapeCurve(o.k,o.asym);ws.oversample='2x';
  var mid=C.createBiquadFilter();mid.type='peaking';mid.frequency.value=o.midF||900;mid.Q.value=.8;mid.gain.value=o.mid||0;
  var lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=o.lp||4000;
  var out=C.createGain();out.gain.value=o.out;
  pre.connect(hp);hp.connect(ws);ws.connect(mid);mid.connect(lp);lp.connect(out);
  return{input:pre,output:out};
}
/* phaser: all-pass filters swept by an LFO, mixed with the dry sound so notches appear */
function phaserFx(C){
  var input=C.createGain(),out=C.createGain(),dry=C.createGain(),wet=C.createGain();dry.gain.value=.55;wet.gain.value=.55;
  var lfo=C.createOscillator(),lg=C.createGain();lfo.frequency.value=.35;lg.gain.value=520;lfo.connect(lg);
  var prev=input;
  for(var i=0;i<4;i++){var ap=C.createBiquadFilter();ap.type='allpass';ap.frequency.value=650+i*120;ap.Q.value=.7;lg.connect(ap.frequency);prev.connect(ap);prev=ap}
  prev.connect(wet);input.connect(dry);dry.connect(out);wet.connect(out);lfo.start();
  return{input:input,output:out};
}
/* chorus: a short delay whose time an LFO moves, mixed with the dry sound */
function chorusFx(C,o){
  o=o||{};
  var input=C.createGain(),out=C.createGain(),dry=C.createGain(),wet=C.createGain();dry.gain.value=.7;wet.gain.value=.6;
  var dl=C.createDelay(.06);dl.delayTime.value=.018;
  var lfo=C.createOscillator(),lg=C.createGain();lfo.frequency.value=o.rate||.8;lg.gain.value=o.depth||.004;lfo.connect(lg);lg.connect(dl.delayTime);
  input.connect(dl);dl.connect(wet);input.connect(dry);dry.connect(out);wet.connect(out);lfo.start();
  return{input:input,output:out};
}
/* reverb: a decaying noise impulse as the room */
function reverbFx(C,o){
  o=o||{};
  var input=C.createGain(),out=C.createGain(),dry=C.createGain(),wet=C.createGain();dry.gain.value=.85;wet.gain.value=o.wet||.5;
  var len=Math.floor(C.sampleRate*(o.len||2.4)),ir=C.createBuffer(2,len,C.sampleRate);
  for(var ch=0;ch<2;ch++){var dt=ir.getChannelData(ch);for(var i=0;i<len;i++)dt[i]=(Math.random()*2-1)*Math.pow(1-i/len,o.pow||3)}
  var cv=C.createConvolver();cv.buffer=ir;
  input.connect(cv);cv.connect(wet);input.connect(dry);dry.connect(out);wet.connect(out);
  return{input:input,output:out};
}
/* delay: the sound comes back after a while, each repeat through a low-pass; mod wobbles the time like worn tape */
function delayFx(C,o){
  var input=C.createGain(),out=C.createGain(),wet=C.createGain();wet.gain.value=o.wet||.5;
  var dl=C.createDelay(5);dl.delayTime.value=o.time;
  var lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=o.lp||2500;lp.Q.value=.3;
  var fb=C.createGain();fb.gain.value=o.fb;
  input.connect(out);input.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(out);
  if(o.mod){var lfo=C.createOscillator(),lg=C.createGain();lfo.frequency.value=.6;lg.gain.value=o.mod;lfo.connect(lg);lg.connect(dl.delayTime);lfo.start()}
  return{input:input,output:out};
}
/* wah: a resonant band-pass; an LFO stands in for the foot, one slow sweep up and down */
function wahFx(C){
  var input=C.createGain(),out=C.createGain();out.gain.value=4;
  var bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=950;bp.Q.value=3.5;
  var lfo=C.createOscillator(),lg=C.createGain();lfo.frequency.value=.5;lg.gain.value=600;lfo.connect(lg);lg.connect(bp.frequency);lfo.start();
  input.connect(bp);bp.connect(out);
  return{input:input,output:out};
}
var FX={
  'mxr-hybrid-fuzz':function(C){return shaperFx(C,{pre:30,k:5,asym:.15,lp:5000,out:.22})},
  'green-russian-big-muff':function(C){return shaperFx(C,{pre:25,k:4,mid:-6,lp:2600,out:.28})},
  'big-muff-pi':function(C){return shaperFx(C,{pre:40,k:5,mid:-9,lp:3200,out:.26})},
  'boss-sd-1':function(C){return shaperFx(C,{pre:5,k:2,hp:250,mid:4,midF:800,lp:3800,out:.55})},
  'boss-ds-2':function(C){return shaperFx(C,{pre:14,k:4,mid:6,midF:1200,lp:4500,out:.3})},
  'boss-mt-2':function(C){return shaperFx(C,{pre:60,k:8,mid:-8,midF:1500,lp:6000,out:.18})},
  'boss-ph-3':phaserFx,'fender-chorus':chorusFx,'boss-rv-6':reverbFx,
  'rowin-frenzy':function(C){return shaperFx(C,{pre:34,k:5,asym:.25,hp:110,mid:3,midF:1100,lp:4200,out:.22})},
  'mvave-mini-efx':function(C){return shaperFx(C,{pre:12,k:3,hp:90,mid:5,midF:900,lp:4800,out:.32})},
  'mvave-mini-amp':function(C){return shaperFx(C,{pre:3,k:1.8,asym:.1,hp:80,mid:3,midF:650,lp:3400,out:.6})},
  'vedo-wah-vol':wahFx,
  'rowin-chorus':function(C){return chorusFx(C,{rate:1.6,depth:.0028})},
  'fuhrmann-analog-delay':function(C){return delayFx(C,{time:.375,fb:.55,lp:1700,wet:.5})},
  'mvave-classic-delay':function(C){return delayFx(C,{time:.375,fb:.4,lp:3200,wet:.45})},
  'mvave-elemental':function(C){return delayFx(C,{time:.75,fb:.5,lp:4500,wet:.55,mod:.002})},
  'caline-old-school-reverb':function(C){return reverbFx(C,{len:1.7,pow:2.5,wet:.45})},
  'mvave-mini-universe':function(C){return reverbFx(C,{len:4.5,pow:2,wet:.6})},
  /* the looper: two bars at 120 BPM that keep coming back and fade slowly */
  'mvave-loop':function(C){return delayFx(C,{time:4,fb:.88,lp:9000,wet:.85})}
};
A.start=function(){
  var C=A.ctx=new (window.AudioContext||window.webkitAudioContext)();
  var master=C.createGain();master.gain.value=.5*faderGain(MIX.master);var comp=C.createDynamicsCompressor();master.connect(comp);comp.connect(C.destination);
  A.master=master;A.strip={};A.meter=C.createAnalyser();A.meter.fftSize=1024;A.buf=new Float32Array(1024);comp.connect(A.meter);
  A.node={};A.links=[];A.ped={};
  DEV.forEach(function(d){d.jacks.forEach(function(j){if(j.kind==='audio')A.node[j.key]=C.createGain()})});
  A.node['phones.in'].connect(master);
  var mixSum=C.createGain();mixSum.gain.value=.8;['in1','in2','in3','in4','in5','in6'].forEach(function(k){A.node['mix.'+k].connect(mixSum)});mixSum.connect(A.node['mix.out']);
  /* monotron: saw VCO with the LFO on pitch, through the filter along with AUX */
  var mo=C.createOscillator();mo.type='sawtooth';mo.frequency.value=220;
  var lfo=C.createOscillator();lfo.frequency.value=.35;var lg=C.createGain();lg.gain.value=180;lfo.connect(lg);lg.connect(mo.frequency);
  A.monoVco=C.createGain();A.monoVco.gain.value=0;mo.connect(A.monoVco);
  A.monoAux=C.createGain();A.monoAux.gain.value=0;A.node['mono.aux'].connect(A.monoAux);
  var mf=C.createBiquadFilter();mf.type='lowpass';mf.frequency.value=1100;mf.Q.value=11;
  var lfo2=C.createOscillator();lfo2.frequency.value=.21;var lg2=C.createGain();lg2.gain.value=600;lfo2.connect(lg2);lg2.connect(mf.frequency);
  A.monoVco.connect(mf);A.monoAux.connect(mf);var mOut=C.createGain();mOut.gain.value=.35;mf.connect(mOut);mOut.connect(strip('mono',A.node['mono.phones']));
  mo.start();lfo.start();lfo2.start();
  /* TD-3: saw or FILTER IN → resonant filter → VCA per step */
  var to=C.createOscillator();to.type='sawtooth';A.tdOsc=to;
  A.tdSaw=C.createGain();A.tdSaw.gain.value=1;to.connect(A.tdSaw);
  A.tdExt=C.createGain();A.tdExt.gain.value=0;A.node['td3.filter'].connect(A.tdExt);
  A.tdF=C.createBiquadFilter();A.tdF.type='lowpass';A.tdF.Q.value=14;A.tdF.frequency.value=400;
  A.tdV=C.createGain();A.tdV.gain.value=0;
  A.tdSaw.connect(A.tdF);A.tdExt.connect(A.tdF);A.tdF.connect(A.tdV);
  var tdOut=C.createGain();tdOut.gain.value=.5;A.tdV.connect(tdOut);tdOut.connect(strip('td3',A.node['td3.out']));to.start();
  /* the other sources play into their own output jack */
  A.noise=C.createBuffer(1,C.sampleRate*.3,C.sampleRate);var nd=A.noise.getChannelData(0);for(var i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  A.dest={fm1:C.createGain(),pink:C.createGain(),volca:C.createGain(),beat:C.createGain()};
  A.dest.fm1.connect(strip('fm1',A.node['fm1.out']));A.dest.pink.connect(strip('pink',A.node['pink.out']));A.dest.volca.connect(strip('volca',A.node['volca.phones']));A.dest.beat.connect(strip('beat',A.node['beat.out']));
  /* the guitars: plucked strings, computed once per note, into their own jack */
  ['burst','black','purple','bass'].forEach(function(id){A.dest[id]=C.createGain();A.dest[id].connect(strip(id,A.node[id+'.out']))});
  A.str={};Object.keys(STR).forEach(function(id){A.str[id]={};STR[id].notes.forEach(function(n){A.str[id][n]=pluck(C,mtof(n),STR[id])})});
  /* pedals: input → effect (wet) or straight through (dry), the footswitch picks one */
  DEV.forEach(function(d){
    if(!d.pedal)return;
    var inSum=C.createGain(),outSum=C.createGain(),dry=C.createGain(),wet=C.createGain(),fx=FX[d.id](C);
    d.jacks.forEach(function(j){if(j.kind!=='audio')return;if(j.dir==='in')A.node[j.key].connect(inSum);else outSum.connect(A.node[j.key])});
    inSum.connect(dry);dry.connect(outSum);inSum.connect(fx.input);fx.output.connect(wet);wet.connect(outSum);
    A.ped[d.id]={dry:dry,wet:wet};
  });
  /* the audio interface: two inputs, straight to every output, as with DIRECT MONITOR on */
  DEV.forEach(function(d){
    if(!d.iface)return;var sum=C.createGain();
    d.jacks.forEach(function(j){if(j.kind!=='audio')return;if(j.dir==='in')A.node[j.key].connect(sum);else sum.connect(A.node[j.key])});
  });
  /* amps: clean and overdrive channels side by side, then a small speaker, which passes little below 90 Hz or above 5 kHz */
  A.amp={};
  DEV.forEach(function(d){
    if(!d.amp)return;
    var m=d.id==='marshall',cl=shaperFx(C,{pre:1.6,k:1.1,mid:m?-4:-2,midF:500,lp:9000,out:.75}),
      di=shaperFx(C,m?{pre:18,k:4,asym:.1,hp:120,mid:3,midF:1000,lp:5200,out:.2}:{pre:14,k:3,asym:.2,hp:90,mid:5,midF:650,lp:4600,out:.24}),
      cg=C.createGain(),dg=C.createGain(),sum=C.createGain(),lo=C.createBiquadFilter(),hi=C.createBiquadFilter(),sp=C.createGain();
    lo.type='highpass';lo.frequency.value=m?110:85;hi.type='lowpass';hi.frequency.value=m?4600:5000;hi.Q.value=1;
    A.node[d.id+'.in'].connect(cl.input);A.node[d.id+'.in'].connect(di.input);cl.output.connect(cg);di.output.connect(dg);cg.connect(sum);dg.connect(sum);
    if(A.node[d.id+'.aux'])A.node[d.id+'.aux'].connect(sum);
    sum.connect(lo);lo.connect(hi);hi.connect(sp);sp.connect(master);
    d.jacks.forEach(function(j){if(j.dir==='out')hi.connect(A.node[j.key])});
    A.amp[d.id]={clean:cg,dirty:dg,spk:sp};
  });
  A.t0=C.currentTime+.1;
  Object.keys(SEQ).forEach(function(id){SEQ[id].next=A.t0;SEQ[id].step=0});
  A.timer=setInterval(A.tick,25);
  update();
};
/* follow the cables: connect each patched output node to its input node */
A.route=function(){
  var C=A.ctx,t=C.currentTime,filterIn=false,auxIn=false;
  A.links.forEach(function(l){try{l[0].disconnect(l[1])}catch(e){}});A.links=[];
  cables.forEach(function(c){
    if(c.kind!=='audio')return;
    var o=c.a.dir==='out'?c.a:c.b,i=o===c.a?c.b:c.a,on=A.node[o.key],inn=A.node[i.key];
    if(!on||!inn)return;
    on.connect(inn);A.links.push([on,inn]);
    if(i.key==='td3.filter')filterIn=true;
    if(i.key==='mono.aux')auxIn=true;
  });
  A.tdSaw.gain.setTargetAtTime(filterIn?0:1,t,.02);
  A.tdExt.gain.setTargetAtTime(filterIn?1.6:0,t,.02);
  A.monoAux.gain.setTargetAtTime(auxIn?1.3:0,t,.02);
  var ribbon=document.getElementById('b-ribbon').getAttribute('aria-pressed')==='true';
  A.monoVco.gain.setTargetAtTime(ribbon?.6:0,t,.05);
  Object.keys(A.amp).forEach(function(id){var od=!!PEDAL_ON[id],p=A.amp[id];p.clean.gain.setTargetAtTime(od?0:1,t,.02);p.dirty.gain.setTargetAtTime(od?1:0,t,.02);p.spk.gain.setTargetAtTime(speakerOn(id)?1:0,t,.02)});
  Object.keys(A.ped).forEach(function(id){var on=!!PEDAL_ON[id];A.ped[id].wet.gain.setTargetAtTime(on?1:0,t,.02);A.ped[id].dry.gain.setTargetAtTime(on?0:1,t,.02)});
};
/* a plucked string (Karplus-Strong): a burst of noise goes round a delay line as long as one period and loses its highs
   on every lap. Where the pick and the pickup sit each remove some harmonics. */
var STR={
  burst:{notes:[57,60,64,67,69],len:1.6,decay:.996,soft:.5,pick:.13,pu:.19,amp:.2},
  black:{notes:[45,52,57,48,55,60,43,50],len:1.2,decay:.995,soft:.5,pick:.08,pu:.07,amp:.26},
  purple:{notes:[45,52,57,59,60,64],len:2.2,decay:.997,soft:.62,pick:.16,pu:.24,amp:.3},
  bass:{notes:[33,36,38,40,43,45],len:1.6,decay:.997,soft:.72,pick:.18,pu:.22,amp:.42}
};
function pluck(C,f,o){
  var sr=C.sampleRate,P=sr/f-.5,N=Math.floor(P),fr=P-N,n=Math.floor(sr*o.len),b=C.createBuffer(1,n,sr),y=b.getChannelData(0),ex=new Float32Array(N+1),i,lp=0,pk=0;
  for(i=0;i<=N;i++){lp+=(Math.random()*2-1-lp)*(1-o.soft*.8);ex[i]=lp}
  var c=Math.max(1,Math.round(P*o.pick)),e2=ex.map(function(v,q){return v-ex[(q-c+N+1)%(N+1)]});
  for(i=0;i<n;i++){
    if(i<=N){y[i]=e2[i];continue}
    var a=y[i-N],p=y[i-N-1],q=i-N-2>=0?y[i-N-2]:0;
    var s=a+(p-a)*fr,s1=p+(q-p)*fr;y[i]=o.decay*(s+s1)*.5;
  }
  var w=Math.max(1,Math.round(P*o.pu)),t=new Float32Array(n);
  for(i=0;i<n;i++){t[i]=y[i]-(i>=w?y[i-w]:0);pk=Math.max(pk,Math.abs(t[i]))}
  for(i=0;i<n;i++)y[i]=t[i]/pk*o.amp*Math.min(1,(n-i)/(sr*.05));
  return b;
}
function strum(id,t,notes,gap,ring,vel){
  notes.forEach(function(m,i){
    var s=A.ctx.createBufferSource(),g=A.ctx.createGain(),a=t+i*gap;s.buffer=A.str[id][m];
    g.gain.setValueAtTime(vel,a);g.gain.setTargetAtTime(0,a+ring,.025);s.connect(g);g.connect(A.dest[id]);s.start(a);s.stop(a+ring+.25);
  });
}
function fmNote(dest,t,f,ratio,index,dur,amp,type){
  var C=A.ctx,car=C.createOscillator(),mod=C.createOscillator(),mg=C.createGain(),vg=C.createGain();
  car.type=type||'sine';car.frequency.value=f;mod.frequency.value=f*ratio;
  mg.gain.setValueAtTime(f*index,t);mg.gain.exponentialRampToValueAtTime(f*index*.08+1,t+dur);
  vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(amp,t+.008);vg.gain.exponentialRampToValueAtTime(.0008,t+dur);
  mod.connect(mg);mg.connect(car.frequency);car.connect(vg);vg.connect(dest);
  car.start(t);mod.start(t);car.stop(t+dur+.05);mod.stop(t+dur+.05);
}
var PAT={
  td3:[45,45,57,45,48,45,52,45,45,57,45,55,45,48,57,52],acc:[1,0,0,0,1,0,0,1,0,0,1,0,0,0,1,0],slide:[0,0,1,0,0,0,0,0,0,1,0,0,0,0,1,0],
  pink:[69,null,72,74,76,null,74,72,69,null,67,69,null,null,64,null],
  volca:[81,76,72,76,81,84,79,76],
  /* steps with a stroke: down (1), up (-1), muted scratch (.3) */
  burst:[1,0,.3,-1,0,-1,.3,.3,1,0,-1,.3,0,-1,1,0],
  black:[[45,1],[45,0],[45,0],[45,0],[48,1],null,[45,0],[45,0],[45,1],[45,0],[45,0],[43,1],null,[43,0],[45,0],[45,0]],
  purple:[45,null,52,null,59,null,60,null,64,null,60,null,59,null,57,null],
  bass:[33,null,33,null,33,45,null,43,33,null,36,null,38,null,40,null]
};
A.tick=function(){
  var C=A.ctx,ahead=C.currentTime+.12;
  /* followers line up before anyone plays: once the master has moved on to its next step, copying it would skip this one */
  Object.keys(SEQ).forEach(function(id){
    var s=SEQ[id];
    if(s.lockTo){var M=SEQ[s.lockTo];if(Math.abs(s.next-M.next)>.002||s.step%16!==M.step%16){s.next=M.next;s.step=M.step}}
  });
  Object.keys(SEQ).forEach(function(id){
    var s=SEQ[id];
    while(s.next<ahead){play(id,s.step,s.next,60/s.bpm/4);s.step++;s.next+=60/s.bpm/4}
  });
};
function play(id,step,t,dur){
  var C=A.ctx,n=step%16;
  if(id==='fm1'){if(n===0){[57,60,64,67].forEach(function(m,i){fmNote(A.dest.fm1,t+i*.012,mtof(m),1.0,1.2,dur*15,.07,'triangle')})}
    if(n===8)fmNote(A.dest.fm1,t,mtof(76),2.0,2.5,dur*6,.05);}
  else if(id==='volca'){if(n%2===0)fmNote(A.dest.volca,t,mtof(PAT.volca[(n/2)%8]),3.5,3.2,dur*3,.09);}
  else if(id==='pink'){var p=PAT.pink[n];if(p){var o=C.createOscillator(),g=C.createGain();o.type='square';o.frequency.value=mtof(p);
    var v=C.createOscillator(),vg=C.createGain();v.frequency.value=5.5;vg.gain.value=mtof(p)*.012;v.connect(vg);vg.connect(o.frequency);
    g.gain.setValueAtTime(.06,t);g.gain.setValueAtTime(.06,t+dur*1.6);g.gain.linearRampToValueAtTime(0,t+dur*1.8);o.connect(g);g.connect(A.dest.pink);o.start(t);v.start(t);o.stop(t+dur*2);v.stop(t+dur*2)}}
  else if(id==='beat'){
    if(n%4===0){var k=C.createOscillator(),kg=C.createGain();k.frequency.setValueAtTime(140,t);k.frequency.exponentialRampToValueAtTime(45,t+.12);kg.gain.setValueAtTime(.55,t);kg.gain.exponentialRampToValueAtTime(.001,t+.25);k.connect(kg);kg.connect(A.dest.beat);k.start(t);k.stop(t+.3)}
    if(n%2===1||n===6){var s=C.createBufferSource();s.buffer=A.noise;var hp=C.createBiquadFilter();hp.type='highpass';hp.frequency.value=n===6?1200:7000;var hg=C.createGain();hg.gain.setValueAtTime(n===6?.25:.09,t);hg.gain.exponentialRampToValueAtTime(.001,t+(n===6?.16:.05));s.connect(hp);hp.connect(hg);hg.connect(A.dest.beat);s.start(t);s.stop(t+.2)}}
  else if(id==='burst'){var u=PAT.burst[n];if(u){var ch=[57,60,64,67,69];if(u<0)ch=ch.slice(1).reverse();strum('burst',t,ch,.009,Math.abs(u)<1?.035:dur*1.7,Math.abs(u)<1?.45:.8)}}
  else if(id==='black'){var w=PAT.black[n];if(w){var pw={45:[45,52,57],48:[48,55,60],43:[43,50]}[w[0]];strum('black',t,w[1]?pw:pw.slice(0,2),.003,w[1]?dur*1.6:dur*.4,w[1]?.8:.6)}}
  else if(id==='purple'){var pn=PAT.purple[n];if(pn)strum('purple',t,[pn],0,dur*7,.75)}   /* an arpeggio left to ring */
  else if(id==='bass'){var bn=PAT.bass[n];if(bn)strum('bass',t,[bn],0,dur*1.7,1)}
  else if(id==='td3'){
    var f=mtof(PAT.td3[n]),acc=PAT.acc[n],sl=PAT.slide[(n+15)%16];
    if(sl)A.tdOsc.frequency.setTargetAtTime(f,t,.03);else A.tdOsc.frequency.setValueAtTime(f,t);
    var peak=acc?2600:1300;A.tdF.frequency.cancelScheduledValues(t);A.tdF.frequency.setValueAtTime(peak,t);A.tdF.frequency.exponentialRampToValueAtTime(260,t+dur*(acc?1.4:2.2));
    A.tdV.gain.cancelScheduledValues(t);A.tdV.gain.setValueAtTime(acc?.55:.33,t);A.tdV.gain.setTargetAtTime(0,t+dur*(PAT.slide[n]?1:.6),.03);
  }
}
document.getElementById('b-audio').addEventListener('click',function(){
  var b=this,on=b.getAttribute('aria-pressed')==='true';
  if(!A.ctx){A.start();b.setAttribute('aria-pressed','true');b.textContent='■ Stop';return}
  if(on){A.ctx.suspend();b.setAttribute('aria-pressed','false');b.textContent='▶ Listen'}
  else{A.ctx.resume();b.setAttribute('aria-pressed','true');b.textContent='■ Stop'}
});
document.getElementById('b-ribbon').addEventListener('click',function(){
  var on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on?'true':'false');
  if(A.ctx)update();
  say('',on?'monotron ribbon held':'Ribbon released',on?'The monotron oscillator plays with the LFO on pitch: the siren. Patch its PHONES into the mixer to hear it.':'The monotron only lets through what comes into AUX IN.');
});

/* ---------- the three views: B (isometric), A (panels), C (3D), same data and same cables ---------- */
var VIEW='B',T3=null;
var isoSvg=document.getElementById('iso'),tri=document.getElementById('tri'),triMsg=document.getElementById('trimsg');
var REDUCED=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
/* height of each device, in the desk's units */
var HZ={fm1:30,pc:12,ifc:28,phones:50,td3:45,mix:38,volca:42,mono:20,pink:24,beat:28};
/* the table (with its 40-unit rim) fills the 1200-wide drawing */
var ISO={sc:1160/((DESK_W+DESK_H+160)*.866),cy:62};ISO.cx=20+(DESK_H+80)*.866*ISO.sc;
function hz(d){return HZ[d.id]||d.hz||50}
function isoP(x,y,z){var s=ISO.sc;return[ISO.cx+(x-y)*s*.866,ISO.cy+(x+y)*s*.5-z*s]}
function shade(hex,f){var n=parseInt(hex.slice(1),16);return 'rgb('+[(n>>16)*f,(n>>8&255)*f,(n&255)*f].map(Math.round).join(',')+')'}
function sigVar(kind){return 'var(--'+(kind==='usb'?'midi':kind)+')'}
function drawIso(){
  var s=isoSvg;while(s.firstChild)s.removeChild(s.firstChild);
  function poly(pts,fill){return el('polygon',{points:pts.map(function(p){return p.join(',')}).join(' '),fill:fill,stroke:'var(--edge)','stroke-width':1.2,'stroke-linejoin':'round'},s)}
  poly([isoP(-40,-40,0),isoP(DESK_W+40,-40,0),isoP(DESK_W+40,DESK_H+40,0),isoP(-40,DESK_H+40,0)],'#2A2E33');
  var sc=ISO.sc;
  DEV.slice().sort(function(a,b){return(a.x+a.y)-(b.x+b.y)}).forEach(function(d){
    var z=hz(d),x0=d.x,y0=d.y,x1=d.x+d.w,y1=d.y+d.h;
    var g=el('g',{tabindex:0,role:'button','aria-label':'Open the panel: '+d.name,style:'cursor:zoom-in'},s);
    function face(pts,fill){el('polygon',{points:pts.map(function(p){return p.join(',')}).join(' '),fill:fill,stroke:'var(--edge)','stroke-width':1.2,'stroke-linejoin':'round'},g)}
    function lid(q){return 'matrix('+[.866*sc,.5*sc,-.866*sc,.5*sc,ISO.cx,ISO.cy-q*sc].join(',')+')'}
    if(d.guitar){var gp=guitarPath(d);for(var q=0;q<z;q+=2)el('path',{d:gp,transform:lid(q)+' translate('+x0+' '+y0+')',fill:shade(d.body,.55),stroke:q?'none':'#08090A','stroke-width':3},g)}
    else{
    face([isoP(x0,y1,0),isoP(x1,y1,0),isoP(x1,y1,z),isoP(x0,y1,z)],shade(d.body,.6));
    face([isoP(x1,y0,0),isoP(x1,y1,0),isoP(x1,y1,z),isoP(x1,y0,z)],shade(d.body,.78));
    }
    /* the lid is view A's own panel, mapped onto the isometric plane */
    var top=el('g',{transform:lid(z)},g);
    drawDevice(top,d);
    d.jacks.forEach(function(j){el('circle',{cx:d.x+j.x,cy:d.y+j.y,r:9,fill:'#0B0F13',stroke:sigVar(j.kind),'stroke-width':3.2},top)});
    function go(){setView('A');focusDev(d.id)}
    g.addEventListener('click',go);
    g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
  });
  cables.forEach(function(c){
    var a=isoP(c.a.dev.x+c.a.x,c.a.dev.y+c.a.y,hz(c.a.dev)),b=isoP(c.b.dev.x+c.b.x,c.b.dev.y+c.b.y,hz(c.b.dev));
    var mx=(a[0]+b[0])/2,my=Math.max(a[1],b[1])+30+Math.hypot(b[0]-a[0],b[1]-a[1])*.12;
    var at={'class':'isocable',d:'M'+a[0]+' '+a[1]+' Q'+mx+' '+my+' '+b[0]+' '+b[1],fill:'none',stroke:sigVar(c.kind),'stroke-width':4.5,'stroke-linecap':'round','pointer-events':'none'};
    if(c.v==='care')at['stroke-dasharray']='10 6';
    el('path',at,s);
  });
}

/* view A: zoom to a device */
var VB0=[0,0,DESK_W,DESK_H],ZOOM=false,whole=document.getElementById('b-whole');
function setVB(v){svg.setAttribute('viewBox',v.map(function(n){return n.toFixed(1)}).join(' '))}
function animVB(to){
  var from=svg.getAttribute('viewBox').split(/\s+/).map(Number),t0=performance.now(),dur=REDUCED?0:420;
  function f(now){var k=dur?Math.min(1,(now-t0)/dur):1;k=1-Math.pow(1-k,3);setVB(from.map(function(v,i){return v+(to[i]-v)*k}));if(k<1)requestAnimationFrame(f)}
  requestAnimationFrame(f);
}
function focusDev(id){
  var d=D[id],pad=80,w=d.w+pad*2,h=d.h+pad*2,r=VB0[2]/VB0[3];
  if(w/h<r)w=h*r;else h=w/r;
  animVB([d.x+d.w/2-w/2,d.y+d.h/2-h/2,w,h]);ZOOM=true;
  whole.hidden=VIEW!=='A';
  say('',d.full||d.name,'Tap a jack on this panel, then another, here or on another device ("Whole desk" shows them all).');
  showAbout(id);
}
whole.addEventListener('click',function(){animVB(VB0);ZOOM=false;whole.hidden=true});

function setView(v,quiet){
  VIEW=v;
  /* toggleAttribute, because SVG elements have no hidden property */
  svg.toggleAttribute('hidden',v!=='A');isoSvg.toggleAttribute('hidden',v!=='B');tri.hidden=v!=='C';
  whole.hidden=v!=='A'||!ZOOM;
  ['v-a','v-b','v-c'].forEach(function(id){var b=document.getElementById(id);b.setAttribute('aria-pressed',b.getAttribute('data-view')===v?'true':'false')});
  if(v==='B'){drawIso();var bd=document.querySelector('.board');bd.scrollLeft=(bd.scrollWidth-bd.clientWidth)/2}   /* on a phone, start in the middle */
  if(v==='C')init3D();
  if(!quiet){
    var T={A:['Panels','Tap a device to zoom to its panel. Cables are patched here.'],B:['From above','The whole desk. Tap a device to open its panel.'],C:['3D','Drag to turn. Tap a device to open its panel.']};
    say('',T[v][0],T[v][1]);
    if(window.innerWidth<760)document.querySelector('.board').scrollIntoView({block:'nearest'});
  }
}
document.querySelectorAll('[data-view]').forEach(function(b){b.addEventListener('click',function(){setView(b.getAttribute('data-view'))})});

/* view C: 3D, loaded only on the first tap */
function triSay(t){triMsg.hidden=!t;triMsg.textContent=t||''}
function init3D(){
  if(T3){T3.size();T3.cables();return}
  if(window.THREE){build3D();return}
  triSay('Loading the 3D…');
  var sc=document.createElement('script');
  sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  sc.onload=build3D;
  sc.onerror=function(){triSay('The 3D needs Three.js from the internet. Offline, use the other two views.')};
  document.head.appendChild(sc);
}
var KC={audio:'#FF5E1A',midi:'#E4FF1A',usb:'#E4FF1A',sync:'#2BFF88',cv:'#FF2FA0'};
/* view A's panel becomes an image for the block's lid (system fonts inside the image) */
function panelTexture(d,cb){
  var s=document.createElementNS(NS,'svg');
  s.setAttribute('xmlns',NS);s.setAttribute('viewBox',[d.x,d.y,d.w,d.h].join(' '));s.setAttribute('width',d.w*2);s.setAttribute('height',d.h*2);
  var st=el('style',null,s);st.textContent='.name{font:800 21px "Arial Narrow",Arial,sans-serif}.sub{font:10px Menlo,monospace;opacity:.7}.jl{font:9.5px Menlo,monospace}.body{stroke:#06090C;stroke-width:3}';
  drawDevice(s,d);
  d.jacks.forEach(function(j){el('circle',{cx:d.x+j.x,cy:d.y+j.y,r:9,fill:'#0B0F13',stroke:KC[j.kind],'stroke-width':3.2},s)});
  var img=new Image();
  img.onload=function(){var c=document.createElement('canvas');c.width=d.w*2;c.height=d.h*2;c.getContext('2d').drawImage(img,0,0,c.width,c.height);cb(c)};
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(s));
}
function build3D(){
  var T=window.THREE,cv=document.getElementById('tric'),r;
  try{r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){triSay('This browser could not open WebGL. Use views A and B.');return}
  triSay(null);
  r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  var scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1200/760,.1,200);
  scene.add(new T.HemisphereLight(0xe6eeff,0x40362c,.95));
  var dl=new T.DirectionalLight(0xffffff,.75);dl.position.set(-4,10,6);scene.add(dl);
  var U=.01,OX=-DESK_W/2*U,OZ=-DESK_H/2*U;
  var table=new T.Mesh(new T.BoxGeometry(DESK_W*U+1.2,.2,DESK_H*U+1),new T.MeshStandardMaterial({color:0x2a2e33,roughness:.95}));
  table.position.set(0,-.1,0);scene.add(table);
  var pick=[];
  DEV.forEach(function(d){
    var H=hz(d)*U;
    var side=new T.MeshStandardMaterial({color:new T.Color(d.body).multiplyScalar(.72),roughness:.7});
    var top=new T.MeshStandardMaterial({color:new T.Color(d.body),roughness:.6});
    var m;
    if(d.guitar){
      /* the outline, extruded; the cap's texture coordinates are its own x and y, so they map onto the panel image */
      var pe=el('path',{d:guitarPath(d)}),len=pe.getTotalLength(),pts=[];
      for(var q=0;q<220;q++){var pp=pe.getPointAtLength(len*q/220);pts.push(new T.Vector2(pp.x,-pp.y))}
      var ge=new T.ExtrudeGeometry(new T.Shape(pts),{depth:H/U,bevelEnabled:false}),uv=ge.attributes.uv,ps=ge.attributes.position;
      for(q=0;q<uv.count;q++)uv.setXY(q,ps.getX(q)/d.w,1+ps.getY(q)/d.h);
      m=new T.Mesh(ge,[top,side]);m.scale.setScalar(U);m.rotation.x=-Math.PI/2;m.position.set(d.x*U+OX,0,d.y*U+OZ);
    }else{
      m=new T.Mesh(new T.BoxGeometry(d.w*U,H,d.h*U),[side,side,top,side,side,side]);
      m.position.set((d.x+d.w/2)*U+OX,H/2,(d.y+d.h/2)*U+OZ);
    }
    m.userData.id=d.id;scene.add(m);pick.push(m);
    panelTexture(d,function(c){var tx=new T.CanvasTexture(c);tx.anisotropy=4;top.map=tx;top.color.set(0xffffff);top.needsUpdate=true;render()});
  });
  var cg=new T.Group();scene.add(cg);
  function jp(j){return new T.Vector3((j.dev.x+j.x)*U+OX,hz(j.dev)*U+.02,(j.dev.y+j.y)*U+OZ)}
  function cables3(){
    while(cg.children.length){var o=cg.children.pop();o.geometry.dispose();o.material.dispose()}
    var css=getComputedStyle(document.documentElement);
    cables.forEach(function(c){
      var a=jp(c.a),b=jp(c.b),n1=NORM[c.a.side],n2=NORM[c.b.side],dist=a.distanceTo(b),k=Math.min(1.1,.3+dist*.2);
      var p1=new T.Vector3(a.x+n1[0]*k,a.y+.22,a.z+n1[1]*k),p2=new T.Vector3(b.x+n2[0]*k,b.y+.22,b.z+n2[1]*k);
      var mid=a.clone().add(b).multiplyScalar(.5);mid.y=Math.max(.08,Math.min(a.y,b.y)-.15);
      var col=(css.getPropertyValue('--'+(c.kind==='usb'?'midi':c.kind))||'').trim()||KC[c.kind];
      cg.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([a,p1,mid,p2,b]),72,.045,10,false),new T.MeshStandardMaterial({color:new T.Color(col),roughness:.55})));
    });
    render();
  }
  var az=-.45,elv=.95,dist=35,drag=null,moved=0;
  function place(){cam.position.set(Math.sin(az)*Math.cos(elv)*dist,Math.sin(elv)*dist,Math.cos(az)*Math.cos(elv)*dist);cam.lookAt(0,0,.7)}
  function render(){r.render(scene,cam)}
  function size(){var w=tri.clientWidth,h=tri.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();render()}
  cv.addEventListener('pointerdown',function(e){drag=[e.clientX,e.clientY,az,elv];moved=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag[0],dy=e.clientY-drag[1];moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));az=drag[2]-dx*.008;elv=Math.max(.3,Math.min(1.45,drag[3]+dy*.006));place();render()});
  cv.addEventListener('pointerup',function(e){
    var was=drag;drag=null;if(!was||moved>6)return;
    var rect=cv.getBoundingClientRect(),v=new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
    var rc=new T.Raycaster();rc.setFromCamera(v,cam);var hit=rc.intersectObjects(pick)[0];
    if(hit){setView('A');focusDev(hit.object.userData.id)}
  });
  window.addEventListener('resize',size);
  if(window.matchMedia)matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(){if(VIEW==='C')cables3()});
  function loop(){if(VIEW==='C'&&!drag&&!REDUCED&&!document.hidden){az+=.0012;place();render()}requestAnimationFrame(loop)}
  place();size();cables3();requestAnimationFrame(loop);
  T3={cables:cables3,size:size};
}

/* ---------- device notes and the pedal guide (read from data/) ---------- */
var DATA_ID={fifine:'fifine-ampli1',marshall:'marshall-mg10cd',orange:'orange-crush-20',burst:'tagima-sunburst',black:'black-hsh-guitar',purple:'tagima-purple',bass:'tagima-tw-73',volca:'volca-fm2',mono:'monotron',pink:'stylophone-s1',beat:'stylophone-beat',pc:'computer',ifc:'midi-interface',mix:'mixer',phones:'headphones'};
var MOOD_ID={};Object.keys(DATA_ID).forEach(function(k){MOOD_ID[DATA_ID[k]]=k});
function moodKey(dataKey){var i=dataKey.lastIndexOf('.'),dev=dataKey.slice(0,i);return(MOOD_ID[dev]||dev)+dataKey.slice(i)}
function devName(dataId){var d=D[MOOD_ID[dataId]||dataId];return d?(d.full||NAMES[d.id]||d.name):dataId}
var INFO={},GUIDE=null,aboutEl=document.getElementById('about');
function getJSON(url){return fetch(url).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function h(tag,attrs,text){var e=document.createElement(tag);if(attrs)for(var k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e}
function showAbout(id){
  var did=DATA_ID[id]||id;aboutEl.hidden=false;aboutEl.dataset.id=id;
  if(INFO[did]){renderAbout(id,INFO[did]);return}
  aboutEl.replaceChildren(h('span',{'class':'mono'},'Loading the notes on '+D[id].name+'…'));
  getJSON('data/devices/'+did+'.json').then(function(info){INFO[did]=info;if(aboutEl.dataset.id===id)renderAbout(id,info)})
    .catch(function(){aboutEl.replaceChildren(h('p',{'class':'hint'},'The device notes load from data/devices/ over http. Open this page through a server, or on the published site, to read them.'))});
}
function renderAbout(id,info){
  var head=h('div',{'class':'about-head'});
  head.append(h('span',{'class':'eyebrow'},[info.maker,info.family||info.kind].filter(Boolean).join(' · ')),
    h('h3',null,((info.kind==='pedal'||info.kind==='guitar'||info.kind==='amp')&&info.maker?info.maker+' ':'')+info.name),h('p',null,info.teaches||''));
  aboutEl.replaceChildren(head);
  if(D[id].pedal||D[id].amp){
    var row=h('div',{'class':'about-row'}),fs=h('button',{type:'button',id:'fs-'+id,'aria-pressed':PEDAL_ON[id]?'true':'false'},switchText(id));
    fs.addEventListener('click',function(){togglePedal(id)});row.append(fs);
    if(GUIDE&&D[id].pedal){var pos=GUIDE.chain.order.indexOf(id),st=GUIDE.chain.stages.filter(function(s){return s.pedals.indexOf(id)>=0})[0];
      row.append(h('span',{'class':'hint'},(st?st.stage+' · ':'')+'number '+(pos+1)+' of '+GUIDE.chain.order.length+' in the chain'))}
    aboutEl.append(row);
  }
  var cols=h('div',{'class':'about-cols'});
  if(info.controls&&info.controls.length){var c=h('div');c.append(h('span',{'class':'mono'},'Controls'));var dl=h('dl');
    info.controls.forEach(function(x){dl.append(h('dt',null,x.label),h('dd',null,x.does))});c.append(dl);cols.append(c)}
  if(info.lessons&&info.lessons.length){var c2=h('div');c2.append(h('span',{'class':'mono'},'Try'));var ol=h('ol');
    info.lessons.forEach(function(x){ol.append(h('li',null,x))});c2.append(ol);cols.append(c2)}
  aboutEl.append(cols);
  if(GUIDE&&(D[id].pedal||D[id].amp)){var ss=GUIDE.sounds.filter(function(s){return s.on.indexOf(id)>=0||(s.amp&&s.amp.device===did(id))});
    if(ss.length){var w=h('div',{'class':'about-row'});w.append(h('span',{'class':'mono'},'Sounds with it'));
      ss.forEach(function(s){var b=h('button',{type:'button'},s.title);b.addEventListener('click',function(){applySound(s)});w.append(b)});aboutEl.append(w)}}
  var foot=[];if(info.power&&info.power.text)foot.push('Power: '+info.power.text);if(info.note)foot.push(info.note);
  if(foot.length)aboutEl.append(h('p',{'class':'hint'},foot.join(' · ')));
}
function did(id){return DATA_ID[id]||id}
function switchText(id){return D[id].amp?(PEDAL_ON[id]?'Channel: overdrive':'Channel: clean'):(PEDAL_ON[id]?'Footswitch: on':'Footswitch: off')}
function paintLeds(id){document.querySelectorAll('.led-'+id).forEach(function(l){l.setAttribute('fill',PEDAL_ON[id]?'#FF3B30':'#4A1414')});
  var b=document.getElementById('fs-'+id);if(b){b.setAttribute('aria-pressed',PEDAL_ON[id]?'true':'false');b.textContent=switchText(id)}}
function togglePedal(id){PEDAL_ON[id]=!PEDAL_ON[id];paintLeds(id);update();
  if(D[id].amp){say('',D[id].full+(PEDAL_ON[id]?': overdrive channel':': clean channel'),PEDAL_ON[id]?'The amp adds its own drive.':'The amp stays clean, until you push it.');return}
  say('',D[id].full+(PEDAL_ON[id]?' on':' off'),PEDAL_ON[id]?'The sound now goes through the effect.':'The sound now passes straight through.')}
function chainCables(sourceKey,amp){
  var order=GUIDE.chain.order,outK=function(p){return p==='boss-rv-6'?'outA':'out'},inK=function(p){return p==='boss-rv-6'?'inA':'in'};
  var list=[[moodKey(sourceKey),order[0]+'.'+inK(order[0])]];
  for(var i=0;i<order.length-1;i++)list.push([order[i]+'.'+outK(order[i]),order[i+1]+'.'+inK(order[i+1])]);
  var last=order[order.length-1];
  if(amp)return list.concat([[last+'.'+outK(last),MOOD_ID[amp.device]+'.in']]);
  return list.concat([[last+'.'+outK(last),'mix.in4'],['mix.out','phones.in']]);
}
function applySound(s){
  RECIPE=null;HEARD_SOUND=s.id;document.getElementById('sound-sel').value=String(GUIDE.sounds.indexOf(s));
  cables.forEach(function(c){c.g.remove()});cables=[];
  chainCables(s.source,s.amp).forEach(function(p){var a=J(p[0]),b=J(p[1]);connect(a,b,judge(a,b).v,true)});
  GUIDE.chain.order.forEach(function(p){PEDAL_ON[p]=s.on.indexOf(p)>=0;paintLeds(p)});
  if(s.amp){var am=MOOD_ID[s.amp.device];PEDAL_ON[am]=s.amp.channel==='dirty';paintLeds(am)}
  var rb=document.getElementById('b-ribbon');rb.setAttribute('aria-pressed',s.source.indexOf('monotron.')===0?'true':'false');
  update();
  say('ok','✓ '+s.title,s.listen+' Pedals on: '+s.on.map(devName).join(', ')+'.'+(s.amp?' Amp: '+devName(s.amp.device)+', '+(s.amp.channel==='dirty'?'overdrive':'clean')+' channel.':''));
  if(aboutEl.dataset.id&&(D[aboutEl.dataset.id].pedal||D[aboutEl.dataset.id].amp))showAbout(aboutEl.dataset.id);
  document.querySelector('.board').scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'});
}
function renderGuide(g){
  var sel=document.getElementById('sound-sel');sel.replaceChildren();
  g.sounds.forEach(function(s,i){sel.append(h('option',{value:String(i)},(i+1)+' · '+s.title))});
  var chain=document.getElementById('chain');chain.replaceChildren();
  g.chain.stages.forEach(function(st,i){
    var li=h('li',{'class':'plate'});li.append(h('span',{'class':'num'},String(i+1)),h('h3',null,st.stage));
    st.pedals.forEach(function(p){var b=h('button',{type:'button','class':'linkish'},devName(p));b.addEventListener('click',function(){setView('A');focusDev(p)});li.append(b)});
    li.append(h('p',null,st.why));chain.append(li);
  });
  var notes=document.getElementById('notes');notes.replaceChildren();g.chain.notes.forEach(function(n){notes.append(h('li',null,n))});
  var sounds=document.getElementById('sounds');sounds.replaceChildren();
  g.sounds.forEach(function(s,i){
    var src=s.source.slice(0,s.source.lastIndexOf('.'));
    var c=h('article',{'class':'plate sound'});
    c.append(h('span',{'class':'eyebrow'},devName(src)+(s.firmware?' · '+s.firmware:'')),h('h3',null,s.title));
    var chips=h('div',{'class':'chips'});s.on.forEach(function(p){chips.append(h('span',{'class':'chip'},devName(p)))});if(s.amp)chips.append(h('span',{'class':'chip'},devName(s.amp.device)));c.append(chips);
    var dl=h('dl');s.settings.forEach(function(x){dl.append(h('dt',null,devName(x.device)),h('dd',null,x.text))});c.append(dl);
    c.append(h('p',{'class':'listen'},s.listen));
    var b=h('button',{type:'button','class':'primary'},'Patch it');b.addEventListener('click',function(){applySound(s)});c.append(b);
    sounds.append(c);
  });
}
getJSON('data/pedal-guide.json').then(function(g){GUIDE=g;renderGuide(g);if(aboutEl.dataset.id)showAbout(aboutEl.dataset.id)})
  .catch(function(){document.getElementById('sounds').replaceChildren(h('p',{'class':'hint'},'The pedal guide loads from data/pedal-guide.json over http. Open this page through a server, or on the published site.'))});

/* ---------- the console's plain controls ---------- */
Object.keys(MIX.ch).forEach(function(id){
  var c=MIX.ch[id],m=document.getElementById('mute-'+id);
  document.getElementById('vol-'+id).addEventListener('input',function(){c.v=this.value/100;setMix()});
  document.getElementById('tone-'+id).addEventListener('input',function(){c.tone=this.value/100;setMix()});
  m.addEventListener('click',function(){c.mute=!c.mute;m.setAttribute('aria-pressed',c.mute?'true':'false');setMix()});
});
document.getElementById('vol-master').addEventListener('input',function(){MIX.master=this.value/100;setMix()});
document.getElementById('b-sound').addEventListener('click',function(){if(GUIDE)applySound(GUIDE.sounds[+document.getElementById('sound-sel').value])});
window.SD={state:function(){
  var on=!!A.ctx&&A.ctx.state==='running',lv=0;
  if(on){A.meter.getFloatTimeDomainData(A.buf);for(var i=0;i<A.buf.length;i++)lv+=A.buf[i]*A.buf[i];lv=Math.sqrt(lv/A.buf.length)}
  return{on:on,level:lv,heard:HEARD,recipe:RECIPE,sound:HEARD_SOUND,
    bpm:{fm1:SEQ.fm1.bpm,td3:SEQ.td3.bpm,volca:SEQ.volca.bpm},lock:{fm1:false,td3:!!SEQ.td3.lockTo,volca:!!SEQ.volca.lockTo},
    sounds:GUIDE?GUIDE.sounds.map(function(s){return{id:s.id,title:s.title}}):[]};
}};

applyRecipe('pc');setView('B',true);
})();
