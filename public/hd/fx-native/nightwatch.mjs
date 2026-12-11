import{a as nr}from"./shared-rjgwftli.mjs";import{a as ar}from"./shared-m4h6d2cm.mjs";import{a as Jt}from"./shared-edpikr7c.mjs";import{c as Qt,e as er,f as tr}from"./shared-2ie47ag3.mjs";import{b as rr}from"./shared-3xwhebul.mjs";import"./shared-cmn3wzf6.mjs";import{$ as Wt,Ab as nt,C as Nt,Fa as Vt,Ha as qt,Ib as Kt,Ka as tt,L as Qe,Oa as rt,Va as Zt,ba as It,d as Je,kb as ee,mb as Xt,q as Gt,sa as jt,sb as w,w as Et,xa as et,xb as Yt,ya as Ut,zb as at}from"./shared-j3ffyf5z.mjs";import{i as Pt,j as $e,u as Bt}from"./shared-xart4m67.mjs";import{a as $t}from"./shared-22gtlafh.mjs";import"./shared-tes7yp3q.mjs";import{Aa as bt,Ca as St,Dd as Ye,Ed as kt,F as gt,G as wt,Gd as C,Ia as zt,Ic as N,Ie as At,Jd as Te,Nd as W,Ra as ze,cc as Z,da as xt,eg as Ht,fe as D,gg as Dt,hf as Ce,ie as Mt,ig as Lt,ke as P,kf as Ft,ld as d,lg as Rt,ma as yt,mg as Ke,n as dt,nd as m,ng as Ot,o as Se,od as Tt,pa as V,q as vt,qa as oe,sa as le,tg as _e,u as mt,vd as Ct,vf as X,w as pt,xa as Xe,xf as ke}from"./shared-4hymw6e2.mjs";var s={global:{timeScale:1,animationSpeed:1},camera:{distance:3.9,minDistance:1,maxDistance:12,zoomSpeed:3,zoomDamping:.002,minPolar:.05,maxPolar:1.62,fov:55,targetHeight:1.3,damping:.001,sensitivity:.0023},character:{fbxScale:.01,targetHeight:1.78,facing:0,turnRate:.02,overrideSurface:!1,roughness:1,metalness:.9,spin:0},weapons:{switchTime:.62,overlap:.28,handover:.55,edgeColor:"#7fd4ff",edgeEmissive:4.5,edgeWidth:.05,detail:70,rise:.55},gunplay:{enabled:!0,shoulder:1,camera:{offset:.62,rise:.05,distance:2.4,targetHeight:1.5,fov:52,adsOffset:.46,adsDistance:1.75,adsTargetHeight:1.54,adsFov:36,blend:6e-4,adsSensitivity:.55},aim:{range:160,step:.55,shares:{Spine:.26,Spine1:.34,Spine2:.4},maxYaw:78,maxPitch:52,rate:4e-5,enter:8e-4,lean:20,turnRate:2e-6},fire:{rate:9.5,auto:!0,speed:155,drop:2.5,spread:.85,moveSpread:2.8,adsSpread:.22,bloom:.5,bloomMax:3.4,bloomRecover:5,recoilPitch:.62,recoilYaw:.22,recoilRecover:2e-6,shake:.028},damage:{health:100,body:34,head:100,impulse:3,lift:1.4,spin:1.1,headImpulse:2.4,headLift:2.2,headSpin:2.6,bodyBlood:12,headBlood:34,bloodSpeed:3.2,flinch:.24,flinchRim:6,hitShake:.02,killShake:.06,killHitStop:.045,killHitStopScale:.3},hitbox:{headRadius:.14,torsoRadius:.24,legRadius:.17},tracer:{length:2.8,width:.035,color:"#ffd9a0",brightness:5,life:1.6},muzzle:{forward:.05,up:0,right:0,size:.34,life:.055,color:"#ffcf8a",light:9,lightRange:7},impact:{sparks:14,speed:6.5,life:.42,size:.055,gravity:-16,color:"#ffc98a",brightness:3},focus:{enabled:!0,charge:3,hold:0,damage:240,headDamage:400,speed:260,drop:.6,tracer:3.4,recoilPitch:2.4,recoilYaw:.5,shake:.05,blastShake:.14,hitStop:.085,hitStopScale:.22,blastRadius:3.6,blastDamage:140,impulse:6.5,lift:4,spin:2.4,burst:{enabled:!0,life:1.75,radius:3.1,intensity:1.8,shellEnabled:!0,shellColor:"#3fa9ff",shellCoreColor:"#d8f4ff",meridians:7,parallels:5,arcWidth:.05,shellRim:1.4,shellWarp:0,shellDetail:.9,shellLife:.41,coreEnabled:!0,coreColor:"#eafaff",coreHalo:"#38b6ff",coreSize:10,coreLife:.42,coreSpikes:3,coreSpikeLength:1.7,decalEnabled:!0,decalColor:"#2f9dff",decalCoreColor:"#cdefff",decalRadius:7.8,decalReach:6.7,decalDetail:5.8,decalSpokes:9,decalScorch:.9,decalWrite:.32,debrisEnabled:!0,debris:12,debrisSize:.135,debrisSpeed:19.8,debrisSpread:1.54,debrisGravity:-9.5,debrisLife:1.25,debrisColor:"#b8b3ac",sparksEnabled:!0,sparks:95,sparkColor:"#ffb257",sparkSpeed:10.5,sparkSize:.06,sparkLife:.75,sparkStretch:.05,sparkDrag:1.7,sparkGravity:-15,shardsEnabled:!0,shards:53,shardColor:"#66f0ff",shardColorAlt:"#e07dff",shardSpeed:13.5,shardSize:.16,shardLife:.95,shardDrag:2.4,shardGravity:-9,hazeEnabled:!0,haze:11,hazeColor:"#c9d6e4",hazeOpacity:.56,hazeSize:.7,hazeGrowth:2.6,hazeRise:1.4,hazeLife:1.35,light:102,lightRange:13.5,lightColor:"#7fd8ff"}},healthBar:{enabled:!0,width:.46,height:.055,lift:.3,minWidth:26,range:80,fadeIn:.12,fadeOut:.28,color:"#ff2d32",trackColor:"#160709",frameColor:"#04050a",trackOpacity:.5,frameOpacity:.72,border:.15,onlyWounded:!1}},locomotion:{enabled:!0,walkSpeed:1.5,runSpeed:3.53,clipWalkSpeed:1.35,clipRunSpeed:6.35,acceleration:14,deceleration:20,idleThreshold:.08,blendRate:5e-4,stanceRate:2e-5,walkAnimSpeed:.8,runAnimSpeed:2.42,strideMin:.65,strideMax:2.5},jump:{enabled:!0,distance:7,requiresRun:!0,minRunFraction:.6,landAt:.86,blendIn:.08,blendOut:.22},hop:{enabled:!0,requiresRun:!1,gaitBleed:.35,landAt:.82,blendIn:.07,blendOut:.18},kick:{enabled:!0,range:3.4,cone:130,standoff:1.12,maxWarp:3,warpAt:.36,turnAt:.5,hitAt:.42,reach:2.1,recoverAt:.74,timeScale:1,blendIn:.08,blendOut:.24,impulse:6.5,lift:3.4,spin:1.6,hitStop:.07,hitStopScale:.06,shake:.16,slices:!1},slashHit:{enabled:!0,range:5,cone:110,standoff:1.6,maxWarp:4.5,warpAt:.34,turnAt:.45,hitAt:.38,reach:2.6,recoverAt:.66,timeScale:1.35,blendIn:.09,blendOut:.26,impulse:4.6,lift:5.2,spin:2,hitStop:.1,hitStopScale:.05,shake:.24,slices:!0},crouchSlash:{enabled:!0,range:9,cone:90,standoff:1.55,maxWarp:8,passThrough:1.9,passAt:.86,warpAt:.6,turnAt:.3,hitAt:.7,reach:2.8,recoverAt:.86,timeScale:1.25,blendIn:.1,blendOut:.26,impulse:5.8,lift:4.2,spin:2.1,hitStop:.11,hitStopScale:.05,shake:.28,slices:!0},flipKick:{enabled:!0,range:3.6,cone:120,standoff:.95,maxWarp:2.5,passThrough:-1.15,passFrom:.4,passAt:.74,warpAt:.2,turnAt:.5,hitAt:.49,reach:2,recoverAt:.74,timeScale:1.2,blendIn:.08,blendOut:.2,impulse:8.4,lift:3.2,spin:1.9,hitStop:.09,hitStopScale:.05,shake:.22,slices:!1},swordCombo:{enabled:!0,range:11,cone:84,standoff:1.7,maxWarp:10,warpFrom:.52,warpAt:.7,turnAt:.26,hitAt:.715,reach:2.9,recoverAt:.86,timeScale:1.6,blendIn:.1,blendOut:.3,hits:[{at:.3,kind:"wave",beat:0,reach:12,roll:0,size:1.5,speed:38,spin:0},{at:.485,kind:"wave",beat:1,reach:12,roll:0,size:1.75,speed:44,spin:0},{at:.715,kind:"finish",beat:2,roll:0,size:1.9,strength:1,spin:0}],wound:30,woundShake:.11,impulse:5.4,lift:6,spin:2.2,hitStop:.14,hitStopScale:.04,shake:.36,slices:!0,wave:{enabled:!0,aimHeight:1.05,size:1.6,speed:40,life:1.2,hold:.22,finishLife:.55,homing:3.2,coreColor:"#ffffff",edgeColor:"#a8e9ff",bodyColor:"#2f7dff",tailColor:"#7c4dff",intensity:2,spread:2.25,converge:.58,bow:.24,tail:.62,tipTaper:.55,razor:.94,erode:1.15,grow:.35},rift:{enabled:!0,haloEnabled:!0,haloRadius:4.6,haloLife:.67,haloColor:"#3f5bff",haloEdgeColor:"#a05cff",haloIntensity:1.1,radius:2.2,life:.6,coreColor:"#ffffff",rimColor:"#89b9ff",deepColor:"#3a2ce0",intensity:1.45,fresnel:3.6,churn:0,churnSpeed:3.4,moteEnabled:!0,moteCount:221,moteReach:2.65,moteLife:.6,moteSize:.056,moteStretch:.032,escape:.18,escapeReach:2.25,moteColor:"#bcd8ff",moteIntensity:1.55,ringRadius:3.4,ringLife:.6,ringColor:"#c58cff",ringIntensity:3.5,ringWidth:.01,ringSoftness:.05,ringSpin:3.05,spokes:25,spokeDepth:.25,shardEnabled:!0,shardCount:18,shardLength:4.4,shardWidth:.05,shardLife:.32,shardRoot:.06,shardBias:.5,shardColor:"#a8ddff",shardIntensity:3.6},launchFlash:.95,arriveFlash:1,finishFlash:1.15,impact:{enabled:!0,life:.3,size:.8,color:"#dff2ff",ringColor:"#5fb4ff",sparkColor:"#bfe4ff",intensity:2.3,spikes:7,spikeLength:1.8,sparks:0,sparkSpeed:8.2,sparkSpread:.52,sparkLife:.52,sparkSize:.038,sparkStretch:.043,sparkDrag:1.95,sparkGravity:-19},shock:{enabled:!0,radius:2.2,life:.62,color:"#a97cff",crackColor:"#6fd6ff",intensity:.75,width:.09,softness:.165,cracks:22,crackLength:1.31,crackWidth:.008,crackGlow:2.9,lift:.017},light:{intensity:60,range:17.5,color:"#7cc4ff",decay:.34,launch:.35,arrive:.8,finish:1},shadowDash:{enabled:!0,lead:.05,linger:0,enter:.09,exit:.3,detail:9,rise:.4,drift:.6,color:"#04050b",roughness:.85,metalness:0,fresnel:{color:"#7a4dff",power:2.4,emissive:2.2},veil:{core:.16,rim:.92,power:1.6},edgeColor:"#8f5bff",edgeEmissive:3.6,edgeWidth:.09}},voidBeam:{enabled:!0,range:12,cone:92,standoff:2.1,maxWarp:0,warpFrom:0,warpAt:.24,turnAt:.5,hitAt:.48,reach:3.2,recoverAt:.78,timeScale:1.75,blendIn:.12,blendOut:.32,hits:[{at:.21,kind:"rune",beat:0,reach:12},{at:.48,kind:"unmake",beat:1,reach:12}],impulse:.4,lift:2.6,spin:1.5,hitStop:.12,hitStopScale:.05,shake:.34,slices:!1,unmake:{corpseTime:.1,dissolveTime:1.15,edgeColor:"#c9a0ff",edgeEmissive:9,edgeWidth:.24,dissolveRise:.12},beats:{open:.3,charge:1.1,strike:.22,hold:1.05,close:.42,ripple:.34},impactHeight:.55,strikeFlash:1.3,seal:{lift:.05,radius:1.75,color:"#8a4dff",coreColor:"#f0e2ff",intensity:1.85,spin:.09,ticks:60,runes:18,spokes:8,width:.011,softness:.009,haze:.42,detail:.55,pulse:.22,pulseSpeed:4.4},beam:{enabled:!0,height:7.2,radius:.3,flare:.85,swell:.35,breathe:.035,breatheSpeed:8.5,coreColor:"#ffffff",innerColor:"#c3bcff",edgeColor:"#8a3dff",intensity:1.35,corePower:4.4,glowPower:.7,grain:3.2,swirl:1.8,flow:1.7,erode:.5,headWidth:.06,footGlow:.1,crown:.6},spiral:{enabled:!0,count:4,radius:.52,reach:.94,turns:2.3,width:.055,taper:.4,spin:1.9,flare:.45,coreColor:"#fff3d4",colorA:"#ffc257",colorB:"#c06bff",intensity:2.4,sharpness:2.4,pulse:15},impact:{enabled:!0,life:.38,size:1.15,color:"#efe1ff",ringColor:"#9d5cff",sparkColor:"#cfa8ff",intensity:2.4,spikes:8,spikeLength:2.1,sparks:34,sparkSpeed:7.4,sparkSpread:.72,sparkLife:.75,sparkSize:.042,sparkStretch:.05,sparkDrag:1.7,sparkGravity:-14},grain:{enabled:!0,count:240,radius:.85,spread:.6,rise:6.2,swirl:2.6,size:.075,life:1.5,spike:6,color:"#7a45ff",coreColor:"#e8d8ff",intensity:2.2},light:{intensity:42,range:14,color:"#a06bff",decay:.4,height:.42,hold:.45,gather:.18}},crimsonRite:{enabled:!0,range:11,cone:96,standoff:2.2,maxWarp:0,warpFrom:0,warpAt:.24,turnAt:.5,hitAt:.46,reach:3.2,recoverAt:.66,timeScale:1.85,blendIn:.12,blendOut:.3,hits:[{at:.21,kind:"mark",beat:0,reach:11},{at:.46,kind:"rite",beat:1,reach:11}],height:1.05,stabs:3,wound:28,impulse:.5,lift:2.4,spin:1.6,hitStop:.13,hitStopScale:.05,shake:.34,stabShake:.12,rendShake:.4,slices:!1,unmake:{corpseTime:.12,dissolveTime:1.25,edgeColor:"#ff3a24",edgeEmissive:11,edgeWidth:.2,dissolveRise:.14},beats:{mark:.42,charge:1.2,between:.19,hold:.26,rend:.55,settle:.85,abandon:2.6},markRing:.55,stabRing:.8,rendRing:1.15,stabMist:1,rendMist:2.1,trails:{enabled:!0,coreColor:"#ffe3d8",color:"#ff1f2d",edgeColor:"#4a0308",intensity:1.3,razor:.84,razorWidth:.055,core:.45,falloff:1,tip:.55,draw:.16,headSoft:.09,headFlare:1.1,detail:3.6,flow:1.3,tear:.85,hair:26,hairDepth:.45},stabArc:{count:2,spread:.5,radius:2.6,sweep:.55,width:.34,life:.32,pitch:.35,strength:.8},rendArc:{count:3,spread:.85,radius:1.15,sweep:2.5,width:.5,life:.55,pitch:.8,strength:1.1},mist:{enabled:!0,deepColor:"#12000d",color:"#6e0512",hotColor:"#ff4326",intensity:1,drag:2.4,gravity:-6.5,puffs:26,puffSpeed:1.5,puffRise:.55,puffLife:1.05,size:.5,grow:2.3,opacity:.72,setback:.28,erode:.62,detail:2.6,churn:.5,drops:40,dropSpeed:6.5,dropLife:.85,spray:.8,splatSize:.055,splatStretch:2.6,hot:.55},rings:{enabled:!0,color:"#ff2a20",coreColor:"#ffd8c8",crackColor:"#ff5a1e",scorchColor:"#0a0305",intensity:.9,radius:3.8,life:1.5,rings:4,ringGap:.11,ringReach:.88,width:.018,softness:.022,cracks:14,crackLength:.8,crackWidth:.012,crackGlow:1.6,scorch:.85,scorchRadius:.85,scorchFade:.35,lift:.035},aura:{enabled:!0,inkColor:"#050205",rimColor:"#8e0a14",opacity:.7,rim:.5,radius:1.7,height:2.8,scale:1.5,rise:.42,warp:.75,threshold:.58,sharpness:.2,curl:.4,curlSpeed:.8,swirl:.35},cinders:{enabled:!0,color:"#ff2f14",coreColor:"#ffd6b4",intensity:1.5,speed:7,life:.9,drag:1.5,gravity:-2.2,rise:1.1,size:.016,stretch:2.3,maxStretch:9,halo:.5,flicker:.4,flickerSpeed:22,stabCount:24,stabStrength:1,spread:.7,rendCount:90,rendStrength:1.5,rendRadius:.6,drift:26,driftHeight:.2,driftSpread:.9,driftStrength:.32},blades:{enabled:!0,count:3,length:1.45,flip:!1,standoff:2.1,bite:.22,spreadHeight:.42,stagger:.09,gatherDrift:.55,hover:.05,hoverSpeed:2.6,spin:1.2,quiver:.035,quiverSpeed:46,quiverDecay:9,throughDistance:3.2,throughLift:1.5,throughArc:.7,throughRoll:3.2,fadeRise:.7,beats:{gather:.3,thrust:.13,wrench:.45,fade:.4},bodyColor:"#0b0709",sheenColor:"#b04a4a",rimColor:"#ff2436",rim:2.4,rimPower:2.6,edgeColor:"#ff7038",edgeEmissive:8,edgeWidth:.14,detail:34,burnRise:.62,veins:.55,veinFlow:1.6},light:{color:"#ff3020",intensity:13,range:14,decay:.34,mark:.35,stab:.8,rend:1}},shadowExecution:{enabled:!0,range:11,cone:96,standoff:2.4,maxWarp:0,warpFrom:0,warpAt:.24,turnAt:.5,hitAt:.46,reach:3.2,recoverAt:.62,timeScale:1.85,blendIn:.12,blendOut:.3,hits:[{at:.21,kind:"sever-mark",beat:0,reach:11},{at:.46,kind:"sever-cast",beat:1,reach:11}],height:1.25,wound:74,impulse:.4,lift:3,spin:1.8,hitStop:.16,hitStopScale:.04,shake:.42,impaleShake:.34,severShake:.52,slices:!1,unmake:{corpseTime:.06,dissolveTime:1.3,edgeColor:"#b98cff",edgeEmissive:12,edgeWidth:.22,dissolveRise:.1},beats:{mark:.45,charge:1.6,circle:1,pin:.45,sever:.65,settle:1,abandon:1.2},markRing:.75,impaleRing:.95,severRing:1.15,glow:{radius:2.9,lift:.028,color:"#6a3cff",coreColor:"#b49cff",intensity:2.6,falloff:1.9,core:.3,corePower:3.4,pulse:.14,pulseSpeed:2.4,mottle:.35,mottleScale:2.1,mottleSpeed:.22},rings:{enabled:!0,color:"#8b5cff",coreColor:"#f0e8ff",crackColor:"#a06bff",scorchColor:"#05030a",intensity:2.4,radius:4.4,life:1.7,rings:3,ringGap:.1,ringReach:.86,width:.014,softness:.012,cracks:28,crackLength:.95,crackWidth:.01,crackGlow:1.9,scorch:.7,scorchRadius:.75,scorchFade:.35,lift:.035},column:{radius:.3,height:6.4,color:"#8b5cff",coreColor:"#f2ecff",shadeColor:"#08061a",intensity:.68,shade:.05,shadePower:3.1,corePower:5.2,rimPower:3.8,rim:1.1,topFade:.62,streaks:.62,streakScale:3.8,streakSpeed:3.1,veins:2.2,veinScale:2.2,veinRate:10.4,veinPower:10.2,veinBranch:.6,front:.55,pulse:.18,pulseSpeed:4.5,flare:.55,flareHeight:.05,arrivalWidth:.35,pinWidth:.3,severWidth:.6},wisps:{count:30,color:"#3a2b58",rimColor:"#8b5cf6",opacity:1,rim:1.85,radius:2.3,height:5.4,curl:.8,writhe:-.42,sway:0,span:.6,speed:.28,width:.28,spread:2.2,topScale:1.12,softness:2.15,detail:5.75,churn:.68,erode:.57},swirl:{color:"#1c1430",rimColor:"#9b6cff",opacity:.95,rim:1.9,rate:58,gatherRate:26,impaleBurst:90,severBurst:150,spread:.7,life:2.15,spin:2.6,reverse:!1,widen:.3,rise:3.6,spawnHeight:2.2,size:.54,grow:1.4,stretch:2.3,wobble:.3,wobbleSpeed:1.5,detail:1.7,churn:.76,softness:.21,erode:.55},shards:{enabled:!0,color:"#08040f",rimColor:"#8b5cf6",coreColor:"#e9dcff",opacity:.95,rim:.95,rimWidth:.06,heat:.9,jagged:.95,softness:.05,churn:.35,size:.075,grow:.35,spin:3.6,speed:7.5,life:.9,drag:2.8,gravity:-8.5,rise:1.6,spread:.8,stabCount:34,stabStrength:1,impaleCount:150,impaleStrength:1.25,impaleRadius:.45,severCount:200,severStrength:1.8,severRadius:.7},cinders:{enabled:!0,color:"#8b5cff",coreColor:"#efe6ff",intensity:2,speed:7.5,life:1,drag:1.5,gravity:-2,rise:1.3,size:.016,stretch:2.4,maxStretch:9,halo:.55,flicker:.4,flickerSpeed:22,stabCount:22,stabStrength:1,spread:.7,severCount:100,severStrength:1.35,severRadius:.7,drift:55,driftHeight:.2,driftSpread:.85,driftStrength:.34},trails:{enabled:!1,coreColor:"#f3ebff",color:"#9a5cff",edgeColor:"#1a0640",intensity:1.35,razor:.85,razorWidth:.05,core:.45,falloff:1,tip:.5,draw:.14,headSoft:.09,headFlare:.55,detail:5,flow:1.3,tear:.62,hair:26,hairDepth:.45},orbitArc:{count:1,spread:.35,radius:2.4,sweep:2.6,width:.42,life:.55,pitch:.7,tilt:.62,strength:1,rate:11},stabArc:{count:2,spread:.5,radius:2.8,sweep:.5,width:.34,life:.34,pitch:.35,strength:.9},severArc:{count:3,spread:.9,radius:1.25,sweep:2.8,width:.46,life:.7,pitch:.85,strength:1.25},blades:{enabled:!0,count:5,length:1.5,flip:!1,standoff:2.5,bite:.24,spreadHeight:.42,orbit:2.2,gatherSpin:1,windSpin:4.6,tighten:.52,stagger:.13,gatherDrift:.6,hover:.05,hoverSpeed:2.6,spin:1.4,quiver:.04,quiverSpeed:46,quiverDecay:9,throughDistance:3.6,throughLift:1.8,throughArc:.8,throughRoll:3.4,fadeRise:.8,beats:{gather:.32,thrust:.12,wrench:.5,fade:.4},bodyColor:"#191233",sheenColor:"#e6dcff",rimColor:"#a97cff",rim:1.05,rimPower:3,wash:.55,edgeColor:"#cfb0ff",edgeEmissive:11,edgeWidth:.15,detail:34,burnRise:.64,veins:.9,veinFlow:1.7},light:{color:"#8b5cff",intensity:26,range:16,decay:2.2,height:.45,fall:.4,hold:.22,mark:.3,impale:.85,sever:1}},slice:{enabled:!0,height:.6,tilt:16,separation:.09,split:1.8,upper:{impulse:.78,lift:.72,spin:.55},lower:{impulse:.22,lift:.1,spin:.2},collide:{enabled:!0,radius:.09,bounce:.2,friction:.45,maxPush:.05},interiorColor:"#4a0a0d",interiorEmissive:.4,edgeColor:"#ff3a22",edgeEmissive:3.5,edgeWidth:.012,blood:{enabled:!0,color:"#8b0a0a",brightness:1.15,burst:220,speed:5,spread:.6,drip:70,dripSpeed:1.3,bleedTime:2.4,size:.03,sizeVariance:.6,life:1.2,lifeVariance:.45,gravity:-16,drag:.5,stretch:.05,maxStretch:6,fade:.35}},targetRing:{enabled:!0,radius:.7,lift:.03,falloff:4.5,softness:.12,color:"#ff7a3c",intensity:1.5,pulse:.25,pulseSpeed:3.2,fadeIn:.12,fadeOut:.2},enemies:{enabled:!0,count:5,radius:13,minRadius:4.5,separation:2.4,height:1.78,watch:!0,watchRadius:18,turnRate:.02,collide:!0,bodyRadius:.42,corpseTime:5,dissolveTime:1.3,respawnDelay:2.5,look:{color:"#191c24",roughness:.78,metalness:.15,rimColor:"#ff5a1e",rimPower:2.6,rimEmissive:1.5,edgeColor:"#ff8a3c",edgeEmissive:6,edgeWidth:.12,dissolveDetail:9,dissolveRise:.45},ragdoll:{gravity:-19,damping:.06,iterations:7,substeps:2,brace:.45,radius:.075,friction:.62,bounce:.06,sleep:.03}},terrain:{enabled:!0,amplitude:3.4,scale:62,octaves:5,lacunarity:2.05,gain:.5,warp:1.05,ridge:.28,seed:3,segments:384},ascendance:{enabled:!0,duration:10,warn:1.6,shake:.24,haste:1.38,might:1.55,beats:{gather:.55,descend:.5,settle:.55,fade:.95},sigil:{radius:2.35,lift:.045,color:"#c98a1e",coreColor:"#fff1c2",intensity:1.35,spin:.05,ticks:64,runes:18,spokes:12,width:.009,softness:.009,haze:.22,detail:.5,pulse:.22,pulseSpeed:3.4},pillar:{radius:.8,height:12,color:"#ffcb6a",coreColor:"#fffaef",intensity:.5,corePower:2,rimPower:3,rim:.14,topFade:.3,streaks:.45,streakScale:1.1,streakSpeed:1.6,pulse:.14,pulseSpeed:2.6,flare:1.45,flareHeight:.035,gatherHead:.72,arrivalWidth:.55,flashTime:.4},ribbons:{count:10,color:"#ffb43c",coreColor:"#fff7e2",intensity:1.15,radius:1.28,height:4.4,turns:1.8,span:.5,speed:.32,swirl:.45,width:.095,topScale:.42,waist:.13,softness:1.6,corePower:7},burst:{radius:4.4,life:.7,color:"#ffc65c",coreColor:"#fffdf4",intensity:2.4,petals:16,petalWidth:.085,petalLength:.95,ringWidth:.05,softness:.1,core:1.9,lift:.05},embers:{color:"#ffc861",coreColor:"#fff8e6",intensity:.6,rate:32,gatherRate:12,burst:120,spread:.92,life:2.7,speed:1.4,spawnHeight:1.7,drag:1.1,rise:1.5,size:.042,grow:.4,sway:.33,swaySpeed:1.4,halo:.5,sharpness:.3,twinkle:.45,spin:.9},light:{color:"#ffc861",intensity:6,flash:30,height:.62,distance:11,decay:1.8}},shadowBoost:{enabled:!0,duration:10,warn:1.6,shake:.22,haste:1.12,might:1.75,beats:{gather:.45,erupt:.4,settle:.5,fade:.85},glow:{radius:3,lift:.025,color:"#5a3cff",coreColor:"#9a86ff",intensity:2.35,falloff:1.4,core:.32,corePower:3.35,pulse:.16,pulseSpeed:2.2,mottle:.35,mottleScale:2.1,mottleSpeed:.22},rings:{radius:3.8,lift:.08,color:"#a48cff",coreColor:"#f2ecff",intensity:1,rings:4,speed:-.39,width:.038,softness:.04,glow:.72,glowWidth:.16,trough:.5,troughWidth:.145,warp:0,warpScale:4.5,warpSpeed:.22,spin:-.63},column:{radius:.79,height:9.5,color:"#8b5cff",coreColor:"#f0e8ff",shadeColor:"#0a0714",intensity:1.11,shade:.2,shadePower:3.05,corePower:5.4,rimPower:3.8,rim:1.63,topFade:.5,streaks:.6,streakScale:3.8,streakSpeed:2.8,veins:2.6,veinScale:2.2,veinRate:9.6,veinPower:10.2,veinBranch:.59,front:.51,pulse:.17,pulseSpeed:4.5,flare:1.35,flareHeight:.07,arrivalWidth:.7,flashTime:.35},wisps:{count:23,color:"#453564",rimColor:"#7c5cf0",opacity:1,rim:1.57,radius:2.22,height:5.7,curl:.75,writhe:-.39,sway:0,span:.62,speed:.24,width:.26,spread:2.2,topScale:1.09,softness:2.15,detail:5.75,churn:.68,erode:.57},swirl:{color:"#231a32",rimColor:"#8b5cf6",opacity:.95,rim:1.88,rate:53,gatherRate:12,burst:90,spread:.68,life:2.15,spin:2.4,reverse:!1,widen:.28,rise:3.5,spawnHeight:2.1,size:.54,grow:1.38,stretch:2.25,wobble:.3,wobbleSpeed:1.5,detail:1.7,churn:.76,softness:.21,erode:.55},light:{color:"#8b5cff",intensity:21.4,flash:43,height:1.06,distance:14.5,decay:3.2}},environment:{sunIntensity:5.18,sunColor:"#b8d2f0",sunAzimuth:1.42,sunElevation:.72,keyCharacterOnly:!0,ambientIntensity:.34,ambientColor:"#3f6396",hemiIntensity:.75,hemiSkyColor:"#5c86bb",hemiGroundColor:"#2b3f52",rimIntensity:4,rimColor:"#9ec8ff",rimAzimuth:3.69,rimElevation:.69,envIntensity:.14,shadowBias:-6e-4,shadowNormalBias:.035,shadowRadius:2.6,shadowExtent:46,shadowDistance:210,floorColor:"#1c2b3a",floorTint:"#3c5a74",floorRoughness:.94,floorSheen:.12,floorPool:0,floorTexture:!0,floorTextureSet:"terrain",floorTextureScale:3,floorNormalScale:1,floorTexTint:.62,contactShadow:.5},haze:{enabled:!0,color:"#48789e",sunColor:"#c6e0f5",density:.0048,start:4,ground:.016,base:-1.5,falloff:7.5,inscatter:.62,sunPower:5,max:.94},sky:{enabled:!0,zenith:"#041834",gradient:1.33,sunGlow:0,sunGlowPower:51.5,broadGlow:0,disc:2,discSize:.0035,exposure:.35,moon:{azimuth:1.69,elevation:.325,color:"#eef6ff",geometry:!0,brightness:3,opacity:.04,phase:.84,phaseTilt:.64,tilt:0,spin:-.74159,textureScale:.35,blendSharpness:1,displacement:0,relief:1,ao:1,sheen:.225,terminator:.29,flatten:.86,earthshine:0,edge:.4,detail:.25,detailScale:8.8},stars:{enabled:!0,density:155,brightness:2.65,twinkle:.37,horizon:.06}},groundFog:{enabled:!0,count:190,life:15,lifeVariance:.45,follow:!0,x:0,z:26,radius:32.5,windX:.1,windZ:-1.35,rise:.06,hover:.7,swirl:1.1,swirlSpeed:.12,sizeStart:13,sizeEnd:9.3,spin:.05,color:"#5f819e",litColor:"#cfe4f6",opacity:.08,softness:.85,fadeIn:.18,fadeOut:.45,groundFade:2.55,detail:.45,detailScale:10.7,moonlight:0,moonPower:3,nearFade:7,nearFadeRange:9},leaves:{enabled:!0,size:.17,sizeVariance:.45,roughness:.72,normalScale:1,alphaTest:.42,alphaToCoverage:!0,atlasInset:.02,tint:"#ff0505",tintAmount:.55,backlight:.9,backlightColor:"#b9d69a",backlightPower:6,windX:.55,windZ:-1.5,gustSpeed:.55,gustScale:.06,gustStrength:1,litter:{enabled:!0,field:56,perCell:14,hover:.015,rustle:.16,fadeStart:20,fadeEnd:29,flight:1.15,drag:2.4,swirl:.22,swirlSpeed:5,spin:14,pushSpeed:.35,pushRadius:.75,pushLead:.35,pushForward:.6,pushForce:.5,pushLift:.35,pushBudget:40,gustRate:5,gustForce:.5,gustLift:.18,gustSpread:1.1},drift:{enabled:!0,count:260,radius:26,life:18,lifeVariance:.4,heightMin:.6,heightMax:8,sizeScale:1,fall:.6,flutter:.55,flutterSpeed:2,tumble:1,yawDrift:.35,hover:.02,settle:1.1,fadeStart:30,fadeEnd:42,fadeIn:.05,fadeOut:.22,nearFade:.8,nearFadeRange:1.2}},post:{enabled:!0,samples:0,exposure:1.02,bloomStrength:0,bloomRadius:0,bloomThreshold:0,vignette:.69,chromaticAberration:0,contrast:1,saturation:1,temperature:0,lift:0,gain:1,grain:0},studio:{camera:{fov:34,distance:3.3,minDistance:.3,maxDistance:9,targetHeight:1.05,damping:6e-4,autoOrbit:0},turntable:0,lights:{keyIntensity:187,keyColor:"#ffeedd",keyAzimuth:5.03,keyElevation:.72,keyDistance:4.2,keyAngle:1.39,keyPenumbra:1,keySoftbox:8.7,keySoftboxSize:1.6,fillIntensity:2.85,fillColor:"#ffffff",fillAzimuth:2.79,fillElevation:.3,fillDistance:4.75,fillSize:2.7,rimIntensity:251,rimColor:"#00b33c",rimAzimuth:3.5,rimElevation:.42,rimDistance:3.8,kickerIntensity:70,kickerColor:"#ff8c00",kickerAzimuth:5.5,kickerElevation:.3,kickerDistance:3.6,topIntensity:55,topColor:"#e6f0ff",ambientIntensity:.17,ambientColor:"#ffffff",envIntensity:.88,shadowBias:.001,shadowNormalBias:.019,shadowRadius:5.3},stage:{backdropTop:"#275403",backdropBottom:"#0e1f00",backdropGlow:"#004216",glowStrength:.5,glowSpread:.28,floorColor:"#090c11",floorRoughness:.3,floorMetalness:.9,floorRadius:2.55,ringColor:"#11fa00",ringIntensity:1.51,contactShadow:.9,dust:.55},post:{enabled:!0,exposure:.49,bloomStrength:.02,bloomRadius:.86,bloomThreshold:1.76,vignette:1.5,chromaticAberration:0,contrast:1.15,saturation:1.06,temperature:-.02,lift:-.004,gain:1,grain:0}}},Er=structuredClone(s);var or=new Map;function v(i){let e=or.get(i);return e||(e=new C(i),or.set(i,e)),e}function te(i,e){let t=i.onBeforeCompile,r=i.customProgramCacheKey();i.onBeforeCompile=function(o,n){t&&t.call(this,o,n),e.call(this,o,n)};let a=`${r}|${e.toString()}`;return i.customProgramCacheKey=function(){return a},i}var ot=new m,Me=new m,lt=new m,ie=new m,_t=new m,gr=new m(0,1,0),wr=new m(0,0,1),Ae=class{constructor(e,t){this.renderer=e,this.camera=t,this.scene=new Te,this.keyMask={value:0},this.ambient=new Ot(v(s.environment.ambientColor).clone(),s.environment.ambientIntensity),this.hemi=new Dt(v(s.environment.hemiSkyColor).clone(),v(s.environment.hemiGroundColor).clone(),s.environment.hemiIntensity),this.sun=new Ke(v(s.environment.sunColor).clone(),s.environment.sunIntensity),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(4096,4096),this.sun.shadow.bias=s.environment.shadowBias,this.sun.shadow.normalBias=s.environment.shadowNormalBias,this.sun.shadow.radius=s.environment.shadowRadius,this._shadowExtent=0;let r=this.sun.shadow.camera;r.near=.5,r.far=520,this._fitShadowCamera(s.environment.shadowExtent),this.sunTarget=new Ye,this.rim=new Ke(v(s.environment.rimColor).clone(),s.environment.rimIntensity),this.rimTarget=new Ye,this.rim.target=this.rimTarget,this.scene.add(this.ambient,this.hemi,this.sun,this.sunTarget,this.rim,this.rimTarget),this.sun.target=this.sunTarget,this.focus=new m,this._envMap=null,this._pmrem=null,this._rimDir=new m}async loadEnvironment(e){this._pmrem=new Pt(this.renderer.gl),await this._pmrem.compileEquirectangularShader(),e.mapping=yt;let t=this._pmrem.fromEquirectangular(e);this._envTarget=t,this._envMap=t.texture,this.scene.environment=this._envMap,this.scene.environmentIntensity=s.environment.envIntensity,this.equirect=e,this._pmrem.dispose(),this._pmrem=null}get envMap(){return this._envMap}registerShadowCaster(e){return e}registerShadowCasterWithPatch(e,t){return te(e,t),e}excludeFromKeyLights(e){return te(e,t=>{t.uniforms.uKeyMask=this.keyMask,t.fragmentShader=t.fragmentShader.replace("#include <lights_pars_begin>",`#include <lights_pars_begin>
         #if NUM_DIR_LIGHTS > 0
           uniform float uKeyMask;
           void getMaskedDirectionalLightInfo(const in DirectionalLight dirLight, out IncidentLight light) {
             getDirectionalLightInfo(dirLight, light);
             light.color *= uKeyMask;
           }
           #define getDirectionalLightInfo getMaskedDirectionalLightInfo
         #endif`)}),e}setFocus(e,t,r=0){this.focus.set(e,r,t)}_fitShadowCamera(e){let t=Math.max(4,e);if(t===this._shadowExtent)return;this._shadowExtent=t;let r=this.sun.shadow.camera;r.left=-t,r.right=t,r.top=t,r.bottom=-t,r.updateProjectionMatrix()}_snapFocusToTexels(e){let t=this._shadowExtent*2/Math.max(1,this.sun.shadow.mapSize.x);ie.copy(ot).negate().normalize();let r=Math.abs(ie.y)>.999?wr:gr;Me.crossVectors(r,ie).normalize(),lt.crossVectors(ie,Me);let a=Math.round(this.focus.dot(Me)/t)*t,o=Math.round(this.focus.dot(lt)/t)*t,n=this.focus.dot(ie);return e.copy(Me).multiplyScalar(a).addScaledVector(lt,o).addScaledVector(ie,n)}_computeLightDirection(e,t,r){let a=Math.cos(r);return e.set(-Math.cos(t)*a,-Math.sin(r),-Math.sin(t)*a),e.normalize()}update(){let e=s.environment;this._computeLightDirection(ot,e.sunAzimuth,e.sunElevation),this._fitShadowCamera(e.shadowExtent),this._snapFocusToTexels(_t),this.sunTarget.position.copy(_t),this.sun.position.copy(_t).addScaledVector(ot,-Math.max(40,e.shadowDistance)),this.keyMask.value=e.keyCharacterOnly?0:1,this.sun.intensity=e.sunIntensity,this.sun.color.copy(v(e.sunColor)),this.sun.shadow.radius=e.shadowRadius,this.sun.shadow.bias=e.shadowBias,this.sun.shadow.normalBias=e.shadowNormalBias,this._computeLightDirection(this._rimDir,e.rimAzimuth,e.rimElevation),this.rimTarget.position.copy(this.focus),this.rim.position.copy(this.focus).addScaledVector(this._rimDir,-40),this.rim.intensity=e.rimIntensity,this.rim.color.copy(v(e.rimColor)),this.ambient.intensity=e.ambientIntensity,this.ambient.color.copy(v(e.ambientColor)),this.hemi.intensity=e.hemiIntensity,this.hemi.color.copy(v(e.hemiSkyColor)),this.hemi.groundColor.copy(v(e.hemiGroundColor)),this.scene.environmentIntensity=e.envIntensity}dispose(){this._envTarget?.dispose(),this.equirect?.dispose(),this.sun.shadow.dispose()}};var Fe=`
#ifndef TERRAIN_FIELD_INCLUDED
#define TERRAIN_FIELD_INCLUDED

uniform sampler2D uTerrainHash;
uniform float uTerrainAmp;         // metres from the mean to a peak
uniform float uTerrainScale;       // metres per lattice unit of the base octave
uniform float uTerrainOctaves;
uniform float uTerrainLacunarity;
uniform float uTerrainGain;
uniform float uTerrainWarp;        // domain warp, in lattice units
uniform float uTerrainRidge;       // 0 = rolling, 1 = ridged
uniform vec2  uTerrainOffset;      // the seed, as a shift of the lattice

/**
 * The four lattice corners of one cell, in a single fetch.
 *
 * The table is *packed*: the texel for cell (x, y) carries its own byte in R and
 * its three forward neighbours \u2014 (x+1, y), (x, y+1), (x+1, y+1) \u2014 in G, B and A
 * (see Terrain#_buildTable). The obvious version of this function fetched one
 * channel and was called four times per octave; this fetches all four at once
 * and returns bit-identical values, because they are the same bytes. It is a
 * straight 4x cut in the hottest memory traffic in the frame.
 *
 * NEAREST on an 8-bit texture, so every component is exactly byte/255 \u2014 which is
 * what lets the CPU mirror in world/Terrain.js reproduce this to the micrometre.
 */
vec4 terrainCorners(vec2 cell) {
  vec2 uv = (mod(cell, 256.0) + 0.5) * ${.00390625};
  return texture2D(uTerrainHash, uv);
}

/** Smoothstep-interpolated value noise, 0..1. */
float terrainValue(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 u = f * f * (3.0 - 2.0 * f);
  vec4 h = terrainCorners(i);
  return mix(mix(h.r, h.g, u.x), mix(h.b, h.a, u.x), u.y);
}

/** Ground height at a world XZ, metres. */
float terrainHeightAt(vec2 worldXZ) {
  if (uTerrainAmp <= 0.0) return 0.0;

  vec2 p = worldXZ / uTerrainScale + uTerrainOffset;

  // Pushing the lattice around with a slower copy of itself is what turns
  // fbm's soapy blobs into something with valleys and shoulders.
  if (uTerrainWarp > 0.0) {
    vec2 q = p * 0.5;
    p += vec2(terrainValue(q + vec2(19.3, 7.1)) - 0.5,
              terrainValue(q + vec2(-3.7, 23.9)) - 0.5) * uTerrainWarp;
  }

  float sum = 0.0;
  float amp = 1.0;
  float norm = 0.0;
  for (int i = 0; i < 6; i++) {
    if (float(i) >= uTerrainOctaves) break;
    float n = terrainValue(p);
    n = mix(n, 1.0 - abs(n * 2.0 - 1.0), uTerrainRidge);
    sum += amp * n;
    norm += amp;
    // The offset stops the octaves from lining up their lattices at the origin.
    p = p * uTerrainLacunarity + vec2(31.7, 17.3);
    amp *= uTerrainGain;
  }

  return (sum / max(norm, 1e-5) - 0.5) * 2.0 * uTerrainAmp;
}

/**
 * Surface normal by central difference. Four more height evaluations, which is
 * why only the floor mesh uses it \u2014 the grass cannot afford them per blade.
 */
vec3 terrainNormalAt(vec2 worldXZ, float eps) {
  float hL = terrainHeightAt(worldXZ - vec2(eps, 0.0));
  float hR = terrainHeightAt(worldXZ + vec2(eps, 0.0));
  float hD = terrainHeightAt(worldXZ - vec2(0.0, eps));
  float hU = terrainHeightAt(worldXZ + vec2(0.0, eps));
  return normalize(vec3(hL - hR, 2.0 * eps, hD - hU));
}

#endif
`;function xr(i){let e=i>>>0;return()=>{e=e+1831565813>>>0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var _r=new m,He=class{constructor(){this._seed=null,this.texture=new Mt(new Uint8Array(256*256*4),256,256,ze),this.texture.wrapS=V,this.texture.wrapT=V,this.texture.minFilter=le,this.texture.magFilter=le,this.texture.generateMipmaps=!1,this._data=this.texture.image.data,this.uniforms={uTerrainHash:{value:this.texture},uTerrainAmp:{value:0},uTerrainScale:{value:1},uTerrainOctaves:{value:1},uTerrainLacunarity:{value:2},uTerrainGain:{value:.5},uTerrainWarp:{value:0},uTerrainRidge:{value:0},uTerrainOffset:{value:new d}},this.update()}static get glsl(){return Fe}update(){let e=s.terrain,t=this.uniforms;e.seed!==this._seed&&this._buildTable(e.seed),t.uTerrainAmp.value=e.enabled?Math.max(0,e.amplitude):0,t.uTerrainScale.value=Math.max(1,e.scale),t.uTerrainOctaves.value=Math.min(Math.max(1,Math.round(e.octaves)),6),t.uTerrainLacunarity.value=e.lacunarity,t.uTerrainGain.value=e.gain,t.uTerrainWarp.value=Math.max(0,e.warp),t.uTerrainRidge.value=Math.min(Math.max(0,e.ridge),1)}get displaced(){return this.uniforms.uTerrainAmp.value>0}get signature(){let e=this.uniforms;return[e.uTerrainAmp.value,e.uTerrainScale.value,e.uTerrainOctaves.value,e.uTerrainLacunarity.value,e.uTerrainGain.value,e.uTerrainWarp.value,e.uTerrainRidge.value,e.uTerrainOffset.value.x,e.uTerrainOffset.value.y].join(",")}_buildTable(e){this._seed=e;let t=xr(Math.floor(e*7919)+1),r=this._data;for(let n=0;n<r.length;n++)r[n]=t()*256|0;let a=256,o=new Uint8Array(a*a);for(let n=0;n<o.length;n++)o[n]=r[n*4];for(let n=0;n<a;n++){let l=n*a,_=(n+1)%a*a;for(let u=0;u<a;u++){let f=(u+1)%a,c=(l+u)*4;r[c+1]=o[l+f],r[c+2]=o[_+u],r[c+3]=o[_+f]}}this.texture.needsUpdate=!0,this.uniforms.uTerrainOffset.value.set(t()*128,t()*128)}_hash(e,t){let r=(e%256+256)%256,a=(t%256+256)%256;return this._data[(a*256+r)*4]/255}_value(e,t){let r=Math.floor(e),a=Math.floor(t),o=e-r,n=t-a,l=o*o*(3-2*o),_=n*n*(3-2*n),u=this._hash(r,a),f=this._hash(r+1,a),c=this._hash(r,a+1),h=this._hash(r+1,a+1),y=u+(f-u)*l,p=c+(h-c)*l;return y+(p-y)*_}heightAt(e,t){let r=this.uniforms,a=r.uTerrainAmp.value;if(a<=0)return 0;let o=r.uTerrainScale.value,n=r.uTerrainOffset.value,l=e/o+n.x,_=t/o+n.y,u=r.uTerrainWarp.value;if(u>0){let S=l*.5,g=_*.5,F=this._value(S+19.3,g+7.1)-.5,ve=this._value(S-3.7,g+23.9)-.5;l+=F*u,_+=ve*u}let f=r.uTerrainOctaves.value,c=r.uTerrainLacunarity.value,h=r.uTerrainGain.value,y=r.uTerrainRidge.value,p=0,x=1,b=0;for(let S=0;S<6&&!(S>=f);S++){let g=this._value(l,_),F=g+(1-Math.abs(g*2-1)-g)*y;p+=x*F,b+=x,l=l*c+31.7,_=_*c+17.3,x*=h}return(p/Math.max(b,1e-5)-.5)*2*a}normalAt(e,t,r=.5){if(!this.displaced)return _r.set(0,1,0);let a=this.heightAt(e-r,t),o=this.heightAt(e+r,t),n=this.heightAt(e,t-r),l=this.heightAt(e,t+r);return _r.set(a-o,2*r,n-l).normalize()}dispose(){this.texture.dispose()}};var ir=`
#ifndef NOISE_LIB_INCLUDED
#define NOISE_LIB_INCLUDED

vec3 mod289v3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289v4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute289(vec4 x) { return mod289v4(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt4(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

vec2 hash21(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

vec3 hash31(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yzz) * p3.zyx);
}

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

/* ---- Ashima / Stefan Gustavson simplex noise ---- */
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289v3(i);
  vec4 p = permute289(permute289(permute289(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt4(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

/** snoise remapped to 0..1 */
float snoise01(vec3 p) { return snoise(p) * 0.5 + 0.5; }

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * snoise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}

float fbm4(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * snoise(p);
    p = p * 2.03 + vec3(17.3, 5.1, 9.7);
    a *= 0.5;
  }
  return v;
}

/** Ridged multifractal \u2014 sharp filaments, ideal for flames and cracks. */
float ridged(vec3 p, int unusedOctaves) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * (1.0 - abs(snoise(p)));
    p *= 2.06;
    a *= 0.5;
  }
  return v;
}

/** Divergence-free curl noise \u2014 used to swirl particles and flames. */
vec3 curlNoise(vec3 p) {
  const float e = 0.12;
  vec3 dx = vec3(e, 0.0, 0.0);
  vec3 dy = vec3(0.0, e, 0.0);
  vec3 dz = vec3(0.0, 0.0, e);

  float x0 = snoise(p - dx), x1 = snoise(p + dx);
  float y0 = snoise(p - dy), y1 = snoise(p + dy);
  float z0 = snoise(p - dz), z1 = snoise(p + dz);

  vec3 pb = p + vec3(31.416, 47.853, 12.793);
  float bx0 = snoise(pb - dx), bx1 = snoise(pb + dx);
  float by0 = snoise(pb - dy), by1 = snoise(pb + dy);
  float bz0 = snoise(pb - dz), bz1 = snoise(pb + dz);

  float inv = 1.0 / (2.0 * e);
  vec3 grad1 = vec3(x1 - x0, y1 - y0, z1 - z0) * inv;
  vec3 grad2 = vec3(bx1 - bx0, by1 - by0, bz1 - bz0) * inv;
  return normalize(cross(grad1, grad2) + 1e-5);
}

/** Cheap 2D voronoi. Returns x = distance to closest cell, y = cell id hash. */
vec2 voronoi2(vec2 p) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  float minDist = 8.0;
  float id = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash21(dot(n + g, vec2(7.13, 113.17)));
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < minDist) { minDist = d; id = hash11(dot(n + g, vec2(31.7, 57.1))); }
    }
  }
  return vec2(sqrt(minDist), id);
}

mat2 rot2(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

#endif
`;var yr=32,sr=2048,De=class{constructor(e,t){this.renderer=e,this.terrain=t,this.size=0,this.spacing=0,this.origin=new d(NaN,NaN),this._eps=0,this._signature=null,this.target=null,this.bakes=0,this._type=zt,this.uniforms={uTerrainCache:{value:null},uTerrainCacheOrigin:{value:new d},uTerrainCacheSpacing:{value:1},uTerrainCacheTexel:{value:1}},this._bakeUniforms={uBakeOrigin:{value:new d},uBakeSpacing:{value:1},uBakeSize:{value:1},uBakeEps:{value:.5}},this.material=new X({uniforms:Object.assign({},t.uniforms,this._bakeUniforms),vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:`
        uniform vec2  uBakeOrigin;
        uniform float uBakeSpacing;
        uniform float uBakeSize;
        uniform float uBakeEps;
        varying vec2 vUv;
        ${Fe}

        void main() {
          // The fragment centre of texel i is (i + 0.5) / size, so this recovers
          // the integer i exactly \u2014 which is what keeps the baked lattice and
          // the floor's vertex lattice the same set of world positions.
          vec2 cell = floor(vUv * uBakeSize);
          vec2 worldXZ = uBakeOrigin + cell * uBakeSpacing;
          gl_FragColor = vec4(
            terrainNormalAt(worldXZ, uBakeEps),
            terrainHeightAt(worldXZ)
          );
        }
      `}),this.scene=new Te,this.camera=new Rt(-1,1,1,-1,0,1),this.quad=new D(new Ce(2,2),this.material),this.quad.frustumCulled=!1,this.scene.add(this.quad),this.quad.material=e.convertCache(this.material)}ensure(e,t,r,a,o){let n=br(a),l=this.terrain.signature;if(this.target&&this.size===n&&this.spacing===r&&this._eps===o&&this._signature===l&&this._covers(e,t,a))return!1;let _=Math.max(0,Math.floor((n-a)/2));return this._resize(n),this.spacing=r,this._eps=o,this._signature=l,this.origin.set(e-_*r,t-_*r),this._bake(),!0}_covers(e,t,r){let a=this.spacing*.5,o=(r-1)*this.spacing,n=(this.size-1)*this.spacing;return e>=this.origin.x-a&&t>=this.origin.y-a&&e+o<=this.origin.x+n+a&&t+o<=this.origin.y+n+a}_resize(e){this.target&&this.size===e||(this.target?.dispose(),this.size=e,this.target=new Ct(e,e,{type:this._type,format:ze,minFilter:le,magFilter:le,wrapS:oe,wrapT:oe,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1}),this.target.texture.generateMipmaps=!1,this.uniforms.uTerrainCache.value=this.target.texture,this.uniforms.uTerrainCacheTexel.value=1/e)}_bake(){let e=this.renderer.gl,t=this._bakeUniforms;t.uBakeOrigin.value.copy(this.origin),t.uBakeSpacing.value=this.spacing,t.uBakeSize.value=this.size,t.uBakeEps.value=this._eps;let r=e.getRenderTarget(),a=e.autoClear;e.autoClear=!0,e.setRenderTarget(this.target),e.render(this.scene,this.camera),e.setRenderTarget(r),e.autoClear=a,this.uniforms.uTerrainCacheOrigin.value.copy(this.origin),this.uniforms.uTerrainCacheSpacing.value=this.spacing,this.bakes+=1}dispose(){this.target?.dispose(),this.target=null,this.quad.geometry.dispose(),this.material.dispose()}};function br(i){let e=i+yr*2,t=256;for(;t<e&&t<sr;)t*=2;return Math.min(t,sr)}var G=Object.freeze({WORLD:0,VFX:1,DISTORTION:2,CONTACT:3});var ge=400,Sr=8,zr=768,it={terrain:{map:"./textures/terrain/color.jpg",normalMap:"./textures/terrain/normal.jpg",roughnessMap:"./textures/terrain/roughness.jpg",aoMap:"./textures/terrain/ao.jpg"},stone:{map:"./textures/stone/color.jpg",normalMap:"./textures/stone/normal.jpg",roughnessMap:"./textures/stone/roughness.jpg",aoMap:"./textures/stone/ao.jpg"}},Tr=Object.keys(it.terrain),Le=class{constructor(e,{terrain:t=null,atmosphere:r=null}={}){this.environment=e,this.terrain=t,this.cache=t?new De(e.renderer,t):null,this.material=new ke({color:16777215,roughness:s.environment.floorRoughness,metalness:0,dithering:!0,fog:!1}),r?.patch(this.material),e.excludeFromKeyLights(this.material),this.material.normalScale=new d(s.environment.floorNormalScale,s.environment.floorNormalScale),this.sets=new Map,this._failed=new Set,this.textures=null,this._setName=null,this._loading=null,this._assets=null,this._textured=!1,this.center=new d,this.focus=new d,this.segments=0,this.uniforms={uTerrainNormalEps:{value:1},uFloorColor:{value:v(s.environment.floorColor).clone()},uFloorTint:{value:v(s.environment.floorTint).clone()},uTexTint:{value:s.environment.floorTexTint},uSheen:{value:s.environment.floorSheen},uPool:{value:s.environment.floorPool},uFloorCenter:{value:new d},uTime:{value:0}},e.registerShadowCasterWithPatch(this.material,a=>{Object.assign(a.uniforms,this.uniforms),this.cache&&Object.assign(a.uniforms,this.cache.uniforms),a.vertexShader=this.terrain?a.vertexShader.replace("#include <common>",`#include <common>
               varying vec3 vGroundWorld;
               uniform sampler2D uTerrainCache;
               uniform vec2  uTerrainCacheOrigin;
               uniform float uTerrainCacheSpacing;
               uniform float uTerrainCacheTexel;`).replace("#include <beginnormal_vertex>",`vec2 gWorldXZ = (modelMatrix * vec4(position, 1.0)).xz;
               vec2 gCell = (gWorldXZ - uTerrainCacheOrigin) / uTerrainCacheSpacing;
               vec4 gField = texture2D(uTerrainCache, (gCell + 0.5) * uTerrainCacheTexel);
               float gHeight = gField.w;
               vec3 objectNormal = gField.xyz;`).replace("#include <begin_vertex>",`vec3 transformed = vec3(position.x, position.y + gHeight, position.z);
               vGroundWorld = vec3(gWorldXZ.x, transformed.y, gWorldXZ.y);`):a.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vGroundWorld;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vGroundWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
           varying vec3 vGroundWorld;
           uniform vec3 uFloorColor;
           uniform vec3 uFloorTint;
           uniform float uTexTint;
           uniform float uSheen;
           uniform float uPool;
           uniform vec2 uFloorCenter;
           uniform float uTime;
           ${ir}`).replace("#include <map_fragment>",`#include <map_fragment>
           {
             vec3 wp = vGroundWorld;

             #ifdef USE_MAP
               // The soil albedo is already in diffuseColor. Grade it toward the
               // stage's cool floor tint without dragging its brightness down:
               // normalising the tint to unit luminance shifts the hue and leaves
               // the value to the light pool below.
               vec3 tint = uFloorTint;
               float tl = max(1e-4, dot(tint, vec3(0.299, 0.587, 0.114)));
               vec3 graded = diffuseColor.rgb * (tint / tl);
               diffuseColor.rgb = mix(diffuseColor.rgb, graded, clamp(uTexTint, 0.0, 1.0));
             #else
               // No texture: the original procedural dark stone. Broad, smooth
               // variation with a warmer wash drifting through it \u2014 anything
               // higher frequency reads as gravel and fights the clean look.
               float macro = fbm3(wp * 0.018);
               float tintMask = smoothstep(-0.5, 0.6, macro);
               vec3 base = mix(uFloorColor, uFloorTint, tintMask * 0.5);
               base *= 1.0 + fbm3(wp * 0.09 + 11.0) * 0.05;
               base *= 1.0 + (snoise01(wp * 0.7) - 0.5) * 0.06;
               diffuseColor.rgb *= base;
             #endif

             // Radial light pool: the ground under the character stays readable
             // and the floor sinks toward the backdrop long before the plane's
             // edge. Measured from the character, not the origin \u2014 on an endless
             // floor there is no origin to be lit, and anchoring it there would
             // mean walking out of your own pool of light. Shared by both paths,
             // because it is what welds the floor into the scene.
             float dist = length(wp.xz - uFloorCenter);
             float pool = mix(1.0, smoothstep(40.0, 5.0, dist), clamp(uPool, 0.0, 1.0));
             diffuseColor.rgb *= mix(0.18, 1.0, pool);
           }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
           {
             // Break the sheen up: broad patches of smoother stone catch the key
             // light and the elemental glows, the rest stays matte. Rides on top
             // of the roughness map when one is present.
             float polish = smoothstep(0.3, 0.85, fbm3(vGroundWorld * 0.06 + 3.0) * 0.5 + 0.5);
             roughnessFactor *= mix(1.0, 0.45, polish * clamp(uSheen, 0.0, 1.0));
           }`)}),this.segments=this._wantedSegments(),this.mesh=new D(fr(this.segments),this.material),this.mesh.receiveShadow=!0,this.mesh.castShadow=!1,this.mesh.name="Ground",this.mesh.layers.set(G.WORLD),this.mesh.matrixAutoUpdate=!1,this.mesh.updateMatrix(),this._syncNormalEps(),this._ensureCache(),this.group=this.mesh}_wantedSegments(){if(!this.terrain)return 1;let e=Math.round(s.terrain.segments);return Math.min(Math.max(e,Sr),zr)}get spacing(){return ge/Math.max(1,this.segments)}_syncNormalEps(){this.uniforms.uTerrainNormalEps.value=Math.max(.05,this.spacing*.5)}_ensureCache(){if(!this.cache)return;let e=ge/2;this.cache.ensure(this.center.x-e,this.center.y-e,this.spacing,this.segments+1,this.uniforms.uTerrainNormalEps.value)}_rebuildGeometry(){let e=this._wantedSegments();if(e===this.segments)return;this.segments=e,this.mesh.geometry.dispose(),this.mesh.geometry=fr(e),this._syncNormalEps();let{x:t,y:r}=this.focus;this.center.set(NaN,NaN),this.setCenter(t,r)}async loadTextures(e){this._assets=e,await this._useSet(s.environment.floorTextureSet)}async _useSet(e){let t=it[e]?e:"terrain";if(!(this._setName===t||this._failed.has(t))){if(!this.sets.has(t)){if(!this._assets||this._loading)return;this._loading=t;try{this.sets.set(t,await this._load(it[t]))}catch(r){this._failed.add(t),console.warn(`[Ground] could not load the "${t}" floor set`,r);return}finally{this._loading=null}}this.textures=this.sets.get(t),this._setName=t,this._repeat=0,this._applyTiling(),this._textured=!s.environment.floorTexture,this._setTextured(s.environment.floorTexture)}}async _load(e){let t=await Promise.all(Object.entries(e).map(async([o,n])=>[o,await this._assets.loadTexture(n)])),r=this.environment.renderer?.gl.getMaxAnisotropy()??1,a={};for(let[o,n]of t)n.wrapS=V,n.wrapT=V,n.anisotropy=r,o==="map"&&(n.colorSpace=Z),a[o]=n;return a}_applyTiling(){if(!this.textures)return;let e=Math.max(.1,s.environment.floorTextureScale),t=ge/e,r=t!==this._repeat;this._repeat=t;let a=this.center.x/e,o=-this.center.y/e,n=a-Math.floor(a),l=o-Math.floor(o);for(let _ of Object.values(this.textures))r&&_.repeat.set(t,t),_.offset.set(n,l)}setCenter(e,t){this.focus.set(e,t),this.uniforms.uFloorCenter.value.set(e,t);let r=this.terrain?this.spacing:0,a=r>0?Math.round(e/r)*r:e,o=r>0?Math.round(t/r)*r:t;a===this.center.x&&o===this.center.y||(this.center.set(a,o),this.mesh.position.set(a,0,o),this.mesh.updateMatrix())}_setTextured(e){if(!(!this.textures||e===this._textured)){for(let t of Tr)this.material[t]=e?this.textures[t]:null;this.material.needsUpdate=!0,this._textured=e}}update(e,t=this.focus.x,r=this.focus.y){let a=s.environment;this.terrain&&this._rebuildGeometry(),this.setCenter(t,r),this._ensureCache(),this.uniforms.uTime.value=e,this.uniforms.uFloorColor.value.copy(v(a.floorColor)),this.uniforms.uFloorTint.value.copy(v(a.floorTint)),this.uniforms.uTexTint.value=a.floorTexTint,this.uniforms.uSheen.value=a.floorSheen,this.uniforms.uPool.value=a.floorPool,this.material.roughness=a.floorRoughness,this.material.normalScale.set(a.floorNormalScale,a.floorNormalScale),this._setName!==a.floorTextureSet&&this._useSet(a.floorTextureSet),this.textures&&(this._applyTiling(),this._setTextured(a.floorTexture))}dispose(){this.cache?.dispose(),this.mesh.geometry.dispose(),this.material.dispose();for(let e of this.sets.values())for(let t of Object.values(e))t.dispose();this.sets.clear()}};function fr(i){return new Ce(ge,ge,i,i).rotateX(-Math.PI/2)}var L={uTime:{value:0},uDelta:{value:0},uResolution:{value:new d(1,1)},uCameraNear:{value:.1},uCameraFar:{value:400},uExposure:{value:1},uEnvMap:{value:null},uLightDir:{value:new m(.45,.78,.44).normalize()}};var se=class{constructor(){this.uniforms={uHazeColor:{value:new C},uHazeSunColor:{value:new C},uHazeSunDir:L.uLightDir,uHazeDensity:{value:0},uHazeStart:{value:0},uHazeGround:{value:0},uHazeBase:{value:0},uHazeFalloff:{value:1},uHazeInscatter:{value:0},uHazeSunPower:{value:4},uHazeMax:{value:1}},this.update()}static get glsl(){return ur}patch(e){return e.fog=!1,te(e,t=>{Object.assign(t.uniforms,this.uniforms),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
${cr}`).replace("#include <fog_vertex>",`#include <fog_vertex>
           {
             vec4 atmoPos = vec4(transformed, 1.0);
             #ifdef USE_INSTANCING
               atmoPos = instanceMatrix * atmoPos;
             #endif
             vAtmoWorld = (modelMatrix * atmoPos).xyz;
           }`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
${cr}
${ur}`).replace("#include <opaque_fragment>",`#include <opaque_fragment>
           gl_FragColor.rgb = applyAtmosphere(gl_FragColor.rgb, vAtmoWorld);`)}),e}update(){let e=s.haze,t=this.uniforms,r=e.enabled;t.uHazeColor.value.copy(v(e.color)),t.uHazeSunColor.value.copy(v(e.sunColor)),t.uHazeDensity.value=r?Math.max(0,e.density):0,t.uHazeStart.value=Math.max(0,e.start),t.uHazeGround.value=r?Math.max(0,e.ground):0,t.uHazeBase.value=e.base,t.uHazeFalloff.value=Math.max(.1,e.falloff),t.uHazeInscatter.value=e.inscatter,t.uHazeSunPower.value=Math.max(.1,e.sunPower),t.uHazeMax.value=Math.min(Math.max(e.max,0),1)}},cr=`
#ifndef ATMOSPHERE_VARYING_INCLUDED
#define ATMOSPHERE_VARYING_INCLUDED
varying vec3 vAtmoWorld;
#endif
`,ur=`
#ifndef ATMOSPHERE_INCLUDED
#define ATMOSPHERE_INCLUDED

uniform vec3  uHazeColor;
uniform vec3  uHazeSunColor;
uniform vec3  uHazeSunDir;    // world direction *toward* the sun
uniform float uHazeDensity;   // 1/m of the layer that is everywhere
uniform float uHazeStart;     // metres of clear air in front of the lens
uniform float uHazeGround;    // extra 1/m at the floor of the mist
uniform float uHazeBase;      // world Y that mist sits on
uniform float uHazeFalloff;   // metres it takes to thin by 1/e
uniform float uHazeInscatter; // how far the haze goes toward the sun's colour
uniform float uHazeSunPower;  // how tight that lobe is
uniform float uHazeMax;       // ceiling, so the far field never goes fully flat

/**
 * The colour of the air along a view ray, and how much of it there is.
 *
 * @param color    what the surface radiates
 * @param worldPos where that surface is
 */
vec3 applyAtmosphere(vec3 color, vec3 worldPos) {
  vec3 toEye = cameraPosition - worldPos;
  float dist = length(toEye);
  float travel = max(dist - uHazeStart, 0.0);
  if (travel <= 0.0) return color;

  // The layer that is everywhere: plain Beer-Lambert in distance.
  float optical = uHazeDensity * travel;

  // The mist on the floor. Density is exp(-(y - base) / falloff), and the
  // integral of that along a straight segment has a closed form \u2014 which is the
  // whole reason the profile is an exponential and not something prettier.
  // Clamped because the exponentials below are evaluated on both ends of the
  // ray and a camera under the base height would otherwise overflow one.
  if (uHazeGround > 0.0) {
    float a = clamp((cameraPosition.y - uHazeBase) / uHazeFalloff, -4.0, 24.0);
    float b = clamp((worldPos.y - uHazeBase) / uHazeFalloff, -4.0, 24.0);
    float da = a - b;
    // As the two ends converge the quotient goes 0/0; the midpoint value is its
    // limit, and switching over well before the cancellation bites keeps the
    // horizon from stitching itself with a seam of noise.
    float layer = abs(da) > 1e-3 ? (exp(-b) - exp(-a)) / da : exp(-0.5 * (a + b));
    optical += uHazeGround * travel * clamp(layer, 0.0, 8.0);
  }

  float amount = clamp(1.0 - exp(-optical), 0.0, 1.0) * uHazeMax;
  if (amount <= 0.0) return color;

  // Looking down the beam, the air is bright and the sun's own colour; across
  // it, the same air is flat and cool. One dot product, and it is most of the
  // difference between haze and a grey wash.
  vec3 view = -toEye / max(dist, 1e-4);
  float sun = clamp(dot(view, uHazeSunDir), 0.0, 1.0);
  vec3 haze = mix(uHazeColor, uHazeSunColor, pow(sun, uHazeSunPower) * uHazeInscatter);

  return mix(color, haze, amount);
}

#endif
`;var fe=512,Re=new d,Oe=class{constructor({terrain:e=null,cache:t=null,atmosphere:r=null}={}){this.terrain=e,this.cache=t,this._origin=new Float32Array(fe*3),this._birth=new Float32Array(fe),this._life=new Float32Array(fe),this._seed=new Float32Array(fe),this._count=0;for(let o=0;o<fe;o++)this._seed[o]=Math.random();let a=new _e;a.setAttribute("position",new W(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3)),a.setAttribute("uv",new W(new Float32Array([0,0,1,0,1,1,0,1]),2)),a.setIndex([0,1,2,0,2,3]),this._originAttribute=new P(this._origin,3).setUsage(N),this._birthAttribute=new P(this._birth,1).setUsage(N),this._lifeAttribute=new P(this._life,1).setUsage(N),a.setAttribute("aOrigin",this._originAttribute),a.setAttribute("aBirth",this._birthAttribute),a.setAttribute("aLife",this._lifeAttribute),a.setAttribute("aSeed",new P(this._seed,1)),a.instanceCount=0,a.boundingSphere=null,this.geometry=a,this.material=new X({transparent:!0,depthWrite:!1,depthTest:!0,blending:vt,side:Se,fog:!1,uniforms:{...r?r.uniforms:{},...t?t.uniforms:{uTerrainCache:{value:null},uTerrainCacheOrigin:{value:new d},uTerrainCacheSpacing:{value:1},uTerrainCacheTexel:{value:1}},uTime:{value:0},uLightDir:L.uLightDir,uWind:{value:new m},uRise:{value:.05},uHover:{value:.4},uSwirl:{value:new d(1.1,.12)},uSizeStart:{value:3},uSizeEnd:{value:8},uSpin:{value:.06},uColor:{value:new C},uLitColor:{value:new C},uOpacity:{value:.3},uSoftness:{value:.55},uFade:{value:new d(.18,.4)},uGroundFade:{value:1.6},uDetail:{value:.5},uDetailScale:{value:2.4},uMoonlight:{value:.5},uMoonPower:{value:3},uNearFade:{value:new d(7,9)},uHasCache:{value:t?1:0},uHasAtmosphere:{value:r?1:0}},vertexShader:`
        uniform float uTime;
        uniform vec3  uWind;
        uniform float uRise;
        uniform float uHover;
        uniform vec2  uSwirl;
        uniform float uSizeStart;
        uniform float uSizeEnd;
        uniform float uSpin;
        uniform vec2  uFade;
        uniform vec2  uNearFade;
        uniform float uHasCache;

        uniform sampler2D uTerrainCache;
        uniform vec2  uTerrainCacheOrigin;
        uniform float uTerrainCacheSpacing;
        uniform float uTerrainCacheTexel;

        attribute vec3  aOrigin;
        attribute float aBirth;
        attribute float aLife;
        attribute float aSeed;

        varying vec2  vUv;
        varying float vAlpha;
        varying float vSeed;
        varying float vGroundY;
        varying vec3  vWorld;

        /** The baked height field, one fetch. Flat ground when there is none. */
        float groundAt(vec2 xz) {
          if (uHasCache < 0.5) return 0.0;
          vec2 cell = (xz - uTerrainCacheOrigin) / uTerrainCacheSpacing;
          return texture2D(uTerrainCache, (cell + 0.5) * uTerrainCacheTexel).w;
        }

        void main() {
          vUv = uv;
          vSeed = aSeed;

          float age = uTime - aBirth;
          float life = max(aLife, 0.01);
          float t = clamp(age / life, 0.0, 1.0);

          // Where the wind has carried it. Everything below is a function of
          // the age alone \u2014 which is what lets the whole system live in a buffer
          // that is written at birth and then left alone.
          vec3 centre = aOrigin + uWind * age;

          // A slow lateral wander so a hundred puffs on the same wind do not
          // read as a hundred puffs on the same wind. Two sines rather than a
          // curl-noise lookup: this runs per vertex, and at this amplitude
          // nobody can tell them apart.
          float phase = aSeed * 43.0;
          float w = uSwirl.y * uTime * (0.6 + aSeed * 0.8);
          centre.x += sin(w + phase) * uSwirl.x * (0.4 + t);
          centre.z += cos(w * 0.83 + phase * 1.7) * uSwirl.x * (0.4 + t);

          // Stand it back up on the ground it has drifted onto, not the ground
          // it was born on \u2014 a puff crossing a hollow goes down into it.
          centre.y = groundAt(centre.xz) + uHover + uRise * age;

          float size = mix(uSizeStart, uSizeEnd, t);

          // Camera-facing, with a slow roll about the view axis so no two puffs
          // show the same texture at the same angle.
          float spin = uSpin * uTime * (aSeed * 2.0 - 1.0) + phase;
          float cs = cos(spin), sn = sin(spin);
          vec2 corner = mat2(cs, -sn, sn, cs) * position.xy * size;

          vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 upDir = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vec3 world = centre + right * corner.x + upDir * corner.y;

          // The surface under this corner, so the fragment can dissolve the
          // quad into the ground rather than letting the depth test cut it.
          vGroundY = groundAt(world.xz);
          vWorld = world;

          // In, hold, out. Both ends are ramps on the same normalised age, so
          // the life control moves them together.
          vAlpha = smoothstep(0.0, max(uFade.x, 0.001), t) *
                   (1.0 - smoothstep(1.0 - max(uFade.y, 0.001), 1.0, t));

          // And out again near the lens. A puff is metres across, so one that
          // drifts between the camera and the character does not read as mist \u2014
          // it fills the frame, and its birth, death and colour become a wash
          // over the whole shot. Held off the *centre*, not this corner: a
          // billboard faces the camera, so every corner is at much the same
          // depth, and fading on the centre takes the puff out as one piece
          // instead of dragging a soft edge across it. It is still there in the
          // world, still drifting downwind \u2014 just not drawn where the only
          // thing it can do is block the view.
          vAlpha *= smoothstep(
            uNearFade.x,
            uNearFade.x + max(uNearFade.y, 0.01),
            distance(centre, cameraPosition)
          );

          gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
        }
      `,fragmentShader:`
        uniform vec3  uColor;
        uniform vec3  uLitColor;
        uniform vec3  uLightDir;
        uniform float uOpacity;
        uniform float uSoftness;
        uniform float uGroundFade;
        uniform float uDetail;
        uniform float uDetailScale;
        uniform float uMoonlight;
        uniform float uMoonPower;
        uniform float uTime;
        uniform float uHasAtmosphere;

        varying vec2  vUv;
        varying float vAlpha;
        varying float vSeed;
        varying float vGroundY;
        varying vec3  vWorld;

        ${se.glsl}

        float fogHash(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        float fogValue(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(fogHash(i), fogHash(i + vec2(1.0, 0.0)), u.x),
            mix(fogHash(i + vec2(0.0, 1.0)), fogHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        void main() {
          // The puff itself: a disc with a soft shoulder. uSoftness is how much
          // of the radius that shoulder takes, so 1 is a pure gradient and 0 is
          // a hard-edged blob nobody wants.
          vec2 d = vUv - 0.5;
          float r = length(d) * 2.0;
          if (r > 1.0) discard;
          float mask = smoothstep(1.0, 1.0 - clamp(uSoftness, 0.02, 1.0), r);

          // Break the disc up so it does not read as a circle. Two octaves, and
          // only when it is asked for \u2014 this is a fill-heavy effect and the
          // difference between two lookups and none is the whole budget.
          if (uDetail > 0.0) {
            vec2 q = vUv * uDetailScale + vSeed * 37.0;
            q += uTime * 0.02 * vec2(1.0, 0.7);
            float n = fogValue(q) * 0.65 + fogValue(q * 2.7 + 5.1) * 0.35;
            mask *= mix(1.0, n * 1.6, clamp(uDetail, 0.0, 1.0));
          }

          // Out of the ground. This is what hides the line where the billboard
          // crosses the terrain: by the time the depth test cuts the quad, the
          // alpha there is already nothing.
          float clearance = smoothstep(0.0, max(uGroundFade, 0.01), vWorld.y - vGroundY);

          float alpha = mask * vAlpha * clearance * uOpacity;
          if (alpha <= 0.002) discard;

          // Lit from the moon, the same way the haze is: looking down the beam
          // the mist glows, across it the same mist is a flat cool grey.
          vec3 view = normalize(vWorld - cameraPosition);
          float toward = clamp(dot(view, uLightDir), 0.0, 1.0);
          vec3 color = mix(uColor, uLitColor, pow(toward, uMoonPower) * uMoonlight);

          // And seen through the same air as everything else, so a puff at the
          // far end of the field does not sit in front of the haze.
          if (uHasAtmosphere > 0.5) color = applyAtmosphere(color, vWorld);

          gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
        }
      `}),this.mesh=new D(a,this.material),this.mesh.name="GroundFog",this.mesh.frustumCulled=!1,this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this.mesh.layers.set(G.VFX),this.mesh.renderOrder=5}get count(){return this.geometry.instanceCount}update(e,t=null){let r=s.groundFog;if(this.mesh.visible=r.enabled,!r.enabled){this.geometry.instanceCount=0,this._count=0;return}let a=Math.min(Math.max(Math.round(r.count),0),fe);this.geometry.instanceCount=a,r.follow&&t?Re.set(t.x+r.x,t.z+r.z):Re.set(r.x,r.z);let o=this.material.uniforms;o.uTime.value=e,o.uWind.value.set(r.windX,0,r.windZ),o.uRise.value=r.rise,o.uHover.value=r.hover,o.uSwirl.value.set(r.swirl,r.swirlSpeed),o.uSizeStart.value=Math.max(.1,r.sizeStart),o.uSizeEnd.value=Math.max(.1,r.sizeEnd),o.uSpin.value=r.spin,o.uColor.value.copy(v(r.color)),o.uLitColor.value.copy(v(r.litColor)),o.uOpacity.value=r.opacity,o.uSoftness.value=r.softness,o.uFade.value.set(r.fadeIn,r.fadeOut),o.uGroundFade.value=r.groundFade,o.uDetail.value=r.detail,o.uDetailScale.value=Math.max(.2,r.detailScale),o.uMoonlight.value=r.moonlight,o.uMoonPower.value=Math.max(.5,r.moonPower),o.uNearFade.value.set(Math.max(0,r.nearFade),Math.max(.01,r.nearFadeRange));let n=a>this._count;for(let l=this._count;l<a;l++)this._spawn(l,e-Math.random()*Math.max(.5,r.life),r);this._count=a;for(let l=0;l<a;l++)e-this._birth[l]<this._life[l]||(this._spawn(l,e,r),n=!0);n&&(this._originAttribute.needsUpdate=!0,this._birthAttribute.needsUpdate=!0,this._lifeAttribute.needsUpdate=!0)}_spawn(e,t,r){let a=Math.random()*Math.PI*2,o=Math.sqrt(Math.random())*Math.max(0,r.radius),n=Re.x+Math.cos(a)*o,l=Re.y+Math.sin(a)*o,_=e*3;this._origin[_]=n,this._origin[_+1]=this.terrain?this.terrain.heightAt(n,l):0,this._origin[_+2]=l,this._birth[e]=t,this._life[e]=Math.max(.5,r.life*(1-r.lifeVariance*Math.random()))}dispose(){this.geometry.dispose(),this.material.dispose()}};var Cr={map:"./textures/leafs/LeafSet024_1K-JPG_Color.jpg",normalMap:"./textures/leafs/LeafSet024_1K-JPG_NormalGL.jpg",roughnessMap:"./textures/leafs/LeafSet024_1K-JPG_Roughness.jpg",alphaMap:"./textures/leafs/LeafSet024_1K-JPG_Opacity.jpg"},E=3,ce={width:.74,height:1};async function dr(i,e){let t=await Promise.all(Object.entries(Cr).map(async([o,n])=>[o,await i.loadTexture(n)])),r=e?.gl.getMaxAnisotropy()??1,a={};for(let[o,n]of t)n.wrapS=oe,n.wrapT=oe,n.anisotropy=r,o==="map"&&(n.colorSpace=Z),a[o]=n;return a}function vr(){return{uLeafTint:{value:new C(1,1,1)},uLeafTintAmount:{value:0},uLeafBacklight:{value:new C(0,0,0)},uLeafBacklightPower:{value:5},uAtlasInset:{value:.02},uLightDir:L.uLightDir}}function mr(i,e){i.uLeafTint.value.copy(v(e.tint)),i.uLeafTintAmount.value=Math.min(Math.max(e.tintAmount,0),1),i.uLeafBacklight.value.copy(v(e.backlightColor)).multiplyScalar(Math.max(0,e.backlight)),i.uLeafBacklightPower.value=Math.max(.5,e.backlightPower),i.uAtlasInset.value=Math.min(Math.max(e.atlasInset,0),.2)}var Pe=`
uniform sampler2D uTerrainCache;
uniform vec2  uTerrainCacheOrigin;
uniform float uTerrainCacheSpacing;
uniform float uTerrainCacheTexel;
uniform float uHasCache;

/** vec4(surface normal, height) under a world XZ. */
vec4 leafGround(vec2 xz) {
  if (uHasCache < 0.5) return vec4(0.0, 1.0, 0.0, 0.0);

  vec2 cell = (xz - uTerrainCacheOrigin) / uTerrainCacheSpacing;
  vec2 base = floor(cell);
  vec2 f = cell - base;
  vec2 uv0 = (base + 0.5) * uTerrainCacheTexel;
  float d = uTerrainCacheTexel;

  vec4 a = texture2D(uTerrainCache, uv0);
  vec4 b = texture2D(uTerrainCache, uv0 + vec2(d, 0.0));
  vec4 c = texture2D(uTerrainCache, uv0 + vec2(0.0, d));
  vec4 e = texture2D(uTerrainCache, uv0 + vec2(d, d));
  return mix(mix(a, b, f.x), mix(c, e, f.x), f.y);
}
`;function Be(i){return i?{...i.uniforms,uHasCache:{value:1}}:{uTerrainCache:{value:null},uTerrainCacheOrigin:{value:new d},uTerrainCacheSpacing:{value:1},uTerrainCacheTexel:{value:1},uHasCache:{value:0}}}var kr=`
struct LeafPlacement {
  vec3  centre;     // world position of the leaf's middle
  vec3  tangent;    // across the blade, unit
  vec3  bitangent;  // along the blade, unit
  vec3  normal;     // out of its face, unit
  float size;       // metres along the blade
  float cut;        // alpha cutoff on top of the material's own \u2014 1 erases it
  vec2  cell;       // which of the nine leaves, as (column, row)
};

/** Rodrigues rotation of v about a unit axis. */
vec3 leafSpin(vec3 v, vec3 axis, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return v * c + cross(axis, v) * s + axis * (dot(axis, v) * (1.0 - c));
}
`,hr=`
varying float vLeafCut;
varying vec3  vLeafNormal;
varying vec3  vLeafWorld;
`;function Ge({textures:i,look:e,uniforms:t,vertexGLSL:r,environment:a=null,atmosphere:o=null}){let n=new ke({...i,side:Se,metalness:0,roughness:.8,alphaTest:.45,dithering:!0,fog:!1});n.normalScale=new d(1,1),o?.patch(n),a?.excludeFromKeyLights(n),te(n,_=>{Object.assign(_.uniforms,e,t),_.vertexShader=_.vertexShader.replace("#include <common>",`#include <common>
         uniform float uAtlasInset;
         ${hr}
         ${kr}
         ${r}`).replace("#include <uv_vertex>",`LeafPlacement leaf = leafPlace();
         vLeafCut = leaf.cut;
         vLeafNormal = leaf.normal;
         #include <uv_vertex>
         {
           // Every map is on the same UV set with no transform, so each varying
           // is the quad's own [0,1] and folding it into one cell is the same
           // two operations on each. The inset keeps the fetch off the cell's
           // border, where a minified sample would otherwise pull in the leaf
           // next door.
           float leafSpan = (1.0 - 2.0 * uAtlasInset) / ${E}.0;
           vec2  leafBase = (leaf.cell + uAtlasInset) / ${E}.0;
           #ifdef USE_MAP
             vMapUv = leafBase + vMapUv * leafSpan;
           #endif
           #ifdef USE_ALPHAMAP
             vAlphaMapUv = leafBase + vAlphaMapUv * leafSpan;
           #endif
           #ifdef USE_NORMALMAP
             vNormalMapUv = leafBase + vNormalMapUv * leafSpan;
           #endif
           #ifdef USE_ROUGHNESSMAP
             vRoughnessMapUv = leafBase + vRoughnessMapUv * leafSpan;
           #endif
         }`).replace("#include <beginnormal_vertex>","vec3 objectNormal = leaf.normal;").replace("#include <begin_vertex>",`vec3 transformed = leaf.centre
           + (leaf.tangent * position.x + leaf.bitangent * position.y) * leaf.size;
         vLeafWorld = transformed;`),_.fragmentShader=_.fragmentShader.replace("#include <common>",`#include <common>
         ${hr}
         uniform vec3  uLeafTint;
         uniform float uLeafTintAmount;
         uniform vec3  uLeafBacklight;
         uniform float uLeafBacklightPower;
         uniform vec3  uLightDir;`).replace("#include <map_fragment>",`#include <map_fragment>
         {
           // The sheet is a daylight photograph of a beech in summer and this
           // stage is a blue night. Normalising the tint to unit luminance
           // shifts the hue and leaves the value alone, so the leaves join the
           // palette without going grey \u2014 the same grade the floor's soil gets.
           vec3 leafTint = uLeafTint;
           float leafLum = max(1e-4, dot(leafTint, vec3(0.299, 0.587, 0.114)));
           vec3 leafGraded = diffuseColor.rgb * (leafTint / leafLum);
           diffuseColor.rgb = mix(diffuseColor.rgb, leafGraded, uLeafTintAmount);
         }`).replace("#include <alphatest_fragment>",`{
           // three only declares the alphaTest uniform while its define is on,
           // so the dissolve stands on its own if the material's own cutoff is
           // ever dialled to zero.
           #ifdef USE_ALPHATEST
             float leafCut = max(alphaTest, vLeafCut);
           #else
             float leafCut = vLeafCut;
           #endif
           #ifdef ALPHA_TO_COVERAGE
             diffuseColor.a = smoothstep(leafCut, leafCut + fwidth(diffuseColor.a), diffuseColor.a);
             if (diffuseColor.a == 0.0) discard;
           #else
             if (diffuseColor.a < leafCut) discard;
           #endif
         }`).replace("#include <opaque_fragment>",`{
           // A leaf is one cell thick and it *glows* when the moon is behind it.
           // This is the single thing that stops a field of cut-outs reading as
           // stickers: light coming through the blade, strongest looking
           // straight into the moon and strongest again when the leaf is turned
           // edge-on to you, carrying the leaf's own colour because that is what
           // the light has just been filtered through.
           vec3 leafView = normalize(cameraPosition - vLeafWorld);
           float leafThrough = pow(max(dot(-leafView, uLightDir), 0.0), uLeafBacklightPower);
           float leafThin = 1.0 - 0.6 * abs(dot(normalize(vLeafNormal), leafView));
           outgoingLight += diffuseColor.rgb * uLeafBacklight * (leafThrough * leafThin);
         }
         #include <opaque_fragment>`)});let l=n.customProgramCacheKey();return n.customProgramCacheKey=function(){return`${l}|${r}`},n}function Ee(i,e){i.roughness=Math.min(Math.max(e.roughness,.02),1),i.normalScale.set(e.normalScale,e.normalScale),i.alphaTest=Math.min(Math.max(e.alphaTest,.02),.98);let t=e.alphaToCoverage&&(s.post.samples??0)>0;i.alphaToCoverage!==t&&(i.alphaToCoverage=t,i.needsUpdate=!0)}var st=1024,Mr=Math.PI*2,Ne=class{constructor({textures:e,look:t,terrain:r=null,cache:a=null,environment:o=null,atmosphere:n=null}){this.terrain=r,this.uniforms={...Be(a),uTime:{value:0},uSize:{value:.14},uWind:{value:new d(.6,-1.6)},uFall:{value:.55},uFlutter:{value:.5},uFlutterSpeed:{value:2.2},uTumble:{value:1},uYawDrift:{value:.4},uHover:{value:.02},uSettle:{value:1.2},uFade:{value:new d(34,46)},uNear:{value:new d(.9,1.4)},uBorn:{value:.06},uDying:{value:.2},uGust:{value:new m(.6,.05,1)}},this.material=Ge({textures:e,look:t,uniforms:this.uniforms,vertexGLSL:Ar,environment:o,atmosphere:n}),this._origin=new Float32Array(st*4),this._style=new Float32Array(st*4),this._live=0,this.geometry=new _e;let l=ce.width*.5,_=ce.height*.5;this.geometry.setAttribute("position",new W(new Float32Array([-l,-_,0,l,-_,0,l,_,0,-l,_,0]),3)),this.geometry.setAttribute("normal",new W(new Float32Array([0,0,1,0,0,1,0,0,1,0,0,1]),3)),this.geometry.setAttribute("uv",new W(new Float32Array([0,0,1,0,1,1,0,1]),2)),this.geometry.setIndex([0,1,2,0,2,3]),this._originAttr=new P(this._origin,4).setUsage(N),this._styleAttr=new P(this._style,4).setUsage(N),this.geometry.setAttribute("aOrigin",this._originAttr),this.geometry.setAttribute("aStyle",this._styleAttr),this.geometry.instanceCount=0,this.geometry.boundingSphere=null,this.mesh=new D(this.geometry,this.material),this.mesh.name="LeafDrift",this.mesh.frustumCulled=!1,this.mesh.receiveShadow=!0,this.mesh.castShadow=!1,this.mesh.layers.set(G.WORLD),this.mesh.matrixAutoUpdate=!1,this.mesh.updateMatrix(),this.mesh.raycast=()=>{}}get count(){return this.geometry.instanceCount}update(e,t){let r=s.leaves,a=r.drift,o=r.enabled&&a.enabled;if(this.mesh.visible=o,!o){this.geometry.instanceCount=0,this._live=0;return}let n=Math.min(Math.max(Math.round(a.count),0),st);this.geometry.instanceCount=n;let l=this.uniforms;l.uTime.value=e,l.uSize.value=Math.max(.01,r.size)*Math.max(.05,a.sizeScale),l.uWind.value.set(r.windX,r.windZ),l.uFall.value=a.fall,l.uFlutter.value=a.flutter,l.uFlutterSpeed.value=a.flutterSpeed,l.uTumble.value=a.tumble,l.uYawDrift.value=a.yawDrift,l.uHover.value=a.hover,l.uSettle.value=Math.max(.05,a.settle),l.uFade.value.set(Math.max(1,a.fadeStart),Math.max(a.fadeStart+1,a.fadeEnd)),l.uNear.value.set(Math.max(0,a.nearFade),Math.max(.05,a.nearFadeRange)),l.uBorn.value=a.fadeIn,l.uDying.value=a.fadeOut,l.uGust.value.set(r.gustSpeed,r.gustScale,r.gustStrength),Ee(this.material,r);let _=n>this._live;for(let u=this._live;u<n;u++)this._spawn(u,e-Math.random()*Math.max(.5,a.life),r,a,t);this._live=n;for(let u=0;u<n;u++){let f=u*4;e-this._origin[f+3]<this._style[f+3]||(this._spawn(u,e,r,a,t),_=!0)}_&&(this._originAttr.needsUpdate=!0,this._styleAttr.needsUpdate=!0)}_spawn(e,t,r,a,o){let n=Math.random()*Mr,l=Math.sqrt(Math.random())*Math.max(1,a.radius),_=o.x+Math.cos(n)*l,u=o.z+Math.sin(n)*l,f=this.terrain?this.terrain.heightAt(_,u):0,c=e*4;this._origin[c]=_,this._origin[c+1]=f+a.heightMin+Math.random()*Math.max(0,a.heightMax-a.heightMin),this._origin[c+2]=u,this._origin[c+3]=t,this._style[c]=Math.floor(Math.random()*E*E),this._style[c+1]=Math.random(),this._style[c+2]=1-r.sizeVariance*Math.random(),this._style[c+3]=Math.max(.5,a.life*(1-a.lifeVariance*Math.random()))}dispose(){this.geometry.dispose(),this.material.dispose()}},Ar=`
uniform float uTime;
uniform float uSize;
uniform vec2  uWind;
uniform float uFall;
uniform float uFlutter;
uniform float uFlutterSpeed;
uniform float uTumble;
uniform float uYawDrift;
uniform float uHover;
uniform float uSettle;
uniform vec2  uFade;
uniform vec2  uNear;
uniform float uBorn;
uniform float uDying;
uniform vec3  uGust;

attribute vec4 aOrigin; // x, y, z, birth
attribute vec4 aStyle;  // variant, seed, size, life

${Pe}

LeafPlacement leafPlace() {
  LeafPlacement leaf;
  leaf.cell = vec2(mod(aStyle.x, ${E}.0), floor(aStyle.x / ${E}.0));

  float life = max(aStyle.w, 0.1);
  float age = max(uTime - aOrigin.w, 0.0);
  float u = clamp(age / life, 0.0, 1.0);
  float seed = aStyle.y;
  float phase = seed * 61.0;

  // The same gust that quivers the litter, so both populations are moving on
  // one wind rather than on two that happen to point the same way.
  float gust = 1.0 + uGust.z * 0.5
             * sin(uTime * uGust.x + dot(aOrigin.xz, vec2(uGust.y, uGust.y * 0.83)) + phase);

  /* ---- carried, falling, and swinging as it goes ---- */
  vec3 centre = aOrigin.xyz;
  centre.xz += uWind * (age * gust);
  centre.y -= uFall * age * (0.7 + seed * 0.7);

  // The glide. A leaf is a wing: it does not drop, it swings from side to side
  // across its own fall, and this pair of out-of-step sines is the whole reason
  // these read as leaves rather than as confetti.
  float swing = uFlutterSpeed * age * (0.7 + seed * 0.9) + phase;
  centre.x += sin(swing) * uFlutter;
  centre.z += cos(swing * 0.83 + phase) * uFlutter;

  // And it cannot go through the floor. The same baked height field the litter
  // lies on, so a leaf coming down in a hollow lands in the hollow \u2014 and once
  // it is down the wind above keeps pushing it, so it skitters along the ground.
  vec4 field = leafGround(centre.xz);
  float floorY = field.w + uHover;
  centre.y = max(centre.y, floorY);
  leaf.centre = centre;

  // 1 well clear of the ground, 0 lying on it.
  float airborne = smoothstep(0.0, uSettle, centre.y - floorY);

  /* ---- which way it is turned ---- */
  // Flat to the world in the air, flat to the *slope* once it is down \u2014 so a
  // leaf that has landed on a hillside is lying on the hillside.
  vec3 up = normalize(mix(normalize(field.xyz), vec3(0.0, 1.0, 0.0), airborne));

  float yaw = phase + age * uYawDrift * (seed - 0.5);
  vec3 ref = vec3(cos(yaw), 0.0, sin(yaw));
  vec3 f = ref - up * dot(ref, up);
  float flen = length(f);
  f = flen > 1e-4 ? f / flen : normalize(cross(up, vec3(0.0, 0.0, 1.0)));
  vec3 b = cross(up, f);
  vec3 n = up;

  // Turning over about its long axis \u2014 the flip that goes with the swing. Faded
  // out over the last metre of the descent, so the leaf unwinds and comes to
  // rest flat instead of stopping dead on its edge.
  float flip = swing * uTumble * airborne;
  b = leafSpin(b, f, flip);
  n = leafSpin(n, f, flip);

  leaf.tangent = f;
  leaf.bitangent = b;
  leaf.normal = n;
  leaf.size = aStyle.z * uSize;

  /* ---- when it is drawn at all ---- */
  float dist = distance(centre, cameraPosition);
  // Eroded away in the distance, and again right at the lens \u2014 a leaf twenty
  // centimetres from the camera is a green wall across the frame, and it is
  // still there in the world, just not drawn where it can only be in the way.
  float far = smoothstep(uFade.x, uFade.y, dist);
  float near = 1.0 - smoothstep(uNear.x, uNear.x + uNear.y, dist);
  // In and out over its own life, so nothing pops.
  float born = 1.0 - smoothstep(0.0, max(uBorn, 0.001), u);
  float dying = smoothstep(1.0 - max(uDying, 0.001), 1.0, u);
  leaf.cut = clamp(max(max(far, near), max(born, dying)), 0.0, 1.0);

  return leaf;
}
`;var Fr=20,k=Fr,ft=k*k,Hr=Math.PI*2,ae=20,We=ft*ae;function Ie(i,e){return(i%e+e)%e}function re(i,e,t){let r=Math.imul(i,374761393)+Math.imul(e,668265263)+Math.imul(t,1442695041)|0;return r=Math.imul(r^r>>>13,1274126177),r^=r>>>16,(r>>>0)/4294967296}var je=class{constructor({textures:e,look:t,cache:r=null,environment:a=null,atmosphere:o=null}){this.uniforms={...Be(r),uTime:{value:0},uSize:{value:.14},uHover:{value:.012},uFlight:{value:1.1},uDrag:{value:2.6},uSwirl:{value:.18},uSwirlSpeed:{value:4},uSpin:{value:16},uFade:{value:new d(22,31)},uRustle:{value:.18},uGust:{value:new m(.6,.05,1)}},this.material=Ge({textures:e,look:t,uniforms:this.uniforms,vertexGLSL:Dr,environment:a,atmosphere:o}),this._worldI=new Int32Array(k).fill(2147483647),this._worldJ=new Int32Array(k).fill(2147483647),this._dirtyCol=new Uint8Array(k),this._dirtyRow=new Uint8Array(k),this._perCell=0,this._cellSize=0,this._lo=1/0,this._hi=-1,this._styleDirty=!1,this._flight=1.1,this._impulse=0,this._gustDebt=0,this.geometry=new _e;let n=ce.width*.5,l=ce.height*.5;this.geometry.setAttribute("position",new W(new Float32Array([-n,-l,0,n,-l,0,n,l,0,-n,l,0]),3)),this.geometry.setAttribute("normal",new W(new Float32Array([0,0,1,0,0,1,0,0,1,0,0,1]),3)),this.geometry.setAttribute("uv",new W(new Float32Array([0,0,1,0,1,1,0,1]),2)),this.geometry.setIndex([0,1,2,0,2,3]),this._rest=new Float32Array(We*4),this._kick=new Float32Array(We*4),this._style=new Float32Array(We*2),this._restAttr=new P(this._rest,4).setUsage(N),this._kickAttr=new P(this._kick,4).setUsage(N),this._styleAttr=new P(this._style,2).setUsage(N),this.geometry.setAttribute("aRest",this._restAttr),this.geometry.setAttribute("aKick",this._kickAttr),this.geometry.setAttribute("aStyle",this._styleAttr),this.geometry.instanceCount=We,this.geometry.boundingSphere=null,this.mesh=new D(this.geometry,this.material),this.mesh.name="LeafLitter",this.mesh.frustumCulled=!1,this.mesh.receiveShadow=!0,this.mesh.castShadow=!1,this.mesh.layers.set(G.WORLD),this.mesh.matrixAutoUpdate=!1,this.mesh.updateMatrix(),this.mesh.raycast=()=>{}}get count(){return ft*this._perCell}update(e,t,r,a){let o=s.leaves,n=o.litter,l=o.enabled&&n.enabled;if(this.mesh.visible=l,!l)return;let _=this.uniforms;_.uTime.value=t,_.uSize.value=Math.max(.01,o.size),_.uHover.value=n.hover,_.uFlight.value=Math.max(.05,n.flight),_.uDrag.value=Math.max(.05,n.drag),_.uSwirl.value=n.swirl,_.uSwirlSpeed.value=n.swirlSpeed,_.uSpin.value=n.spin,_.uFade.value.set(Math.max(1,n.fadeStart),Math.max(n.fadeStart+1,n.fadeEnd)),_.uRustle.value=n.rustle,_.uGust.value.set(o.gustSpeed,o.gustScale,o.gustStrength),Ee(this.material,o),this._flight=_.uFlight.value;let u=_.uDrag.value;this._impulse=(1-Math.exp(-u*this._flight))/u;let f=Math.min(Math.max(Math.round(n.perCell),1),ae),c=Math.max(.5,n.field)/k;(f!==this._perCell||c!==this._cellSize)&&(this._perCell=f,this._cellSize=c,this._worldI.fill(2147483647),this._worldJ.fill(2147483647)),this._follow(r.x,r.z),this.push(r.x,r.z,a.x,a.y,t),this._gust(e,t,n,o),this._flush()}push(e,t,r,a,o){if(this._cellSize<=0)return;let n=s.leaves.litter,l=Math.hypot(r,a);if(l<n.pushSpeed)return;let _=r/l,u=a/l,f=e+_*n.pushLead,c=t+u*n.pushLead,h=Math.max(.05,n.pushRadius),y=h*h,p=this._cellSize,x=this._perCell,b=this._flight,S=this._impulse,g=Math.min(Math.max(n.pushForward,0),1),F=n.pushBudget,ve=Math.floor((f-h)/p),M=Math.floor((f+h)/p),me=Math.floor((c-h)/p),pe=Math.floor((c+h)/p);for(let Y=me;Y<=pe;Y++){let K=Ie(Y,k);if(this._worldJ[K]===Y)for(let $=ve;$<=M;$++){let we=Ie($,k);if(this._worldI[we]!==$)continue;let xe=(K*k+we)*ae;for(let J=0;J<x;J++){if(F<=0)return;let j=xe+J,R=j*4;if(o-this._kick[R+3]<b)continue;let ht=this._rest[R]+this._kick[R]*S,z=this._rest[R+1]+this._kick[R+1]*S,A=ht-f,I=z-c,ne=A*A+I*I;if(ne>y)continue;let U=Math.sqrt(ne),Q,q;U>.001?(Q=A/U*(1-g)+_*g,q=I/U*(1-g)+u*g):(Q=_,q=u);let ye=Math.hypot(Q,q)||1,T=n.pushForce*l*(.35+.65*(1-U/h))*(.5+Math.random());this._settle(j),this._kick[R]=Q/ye*T,this._kick[R+1]=q/ye*T,this._kick[R+2]=n.pushLift*T*(.25+Math.random()*.95),this._kick[R+3]=o,this._touch(j),F--}}}}_follow(e,t){let r=k>>1,a=this._cellSize,o=Math.floor(e/a)-r,n=Math.floor(t/a)-r,l=this._dirtyCol,_=this._dirtyRow,u=!1;for(let f=0;f<k;f++){let c=o+Ie(f-o,k),h=c!==this._worldI[f];l[f]=h?1:0,h&&(this._worldI[f]=c,u=!0)}for(let f=0;f<k;f++){let c=n+Ie(f-n,k),h=c!==this._worldJ[f];_[f]=h?1:0,h&&(this._worldJ[f]=c,u=!0)}if(u){for(let f=0;f<k;f++)for(let c=0;c<k;c++)(l[c]||_[f])&&this._seedCell(c,f);this._styleDirty=!0}}_seedCell(e,t){let r=this._worldI[e],a=this._worldJ[t],o=this._cellSize,n=this._perCell,l=s.leaves.sizeVariance,_=(t*k+e)*ae;for(let u=0;u<ae;u++){let f=_+u,c=f*4,h=u*8;if(u>=n){this._rest[c+3]=0,this._kick[c+3]=-1e3;continue}this._rest[c]=(r+re(r,a,h))*o,this._rest[c+1]=(a+re(r,a,h+1))*o,this._rest[c+2]=re(r,a,h+2)*Hr,this._rest[c+3]=1-l*re(r,a,h+3),this._kick[c]=0,this._kick[c+1]=0,this._kick[c+2]=0,this._kick[c+3]=-100-re(r,a,h+4)*90,this._style[f*2]=Math.floor(re(r,a,h+5)*E*E),this._style[f*2+1]=re(r,a,h+6)}this._touchRange(_,_+ae-1)}_gust(e,t,r,a){if(e<=0||r.gustRate<=0)return;let o=a.windX,n=a.windZ,l=Math.hypot(o,n);if(l<.001)return;this._gustDebt+=r.gustRate*e;let _=Math.floor(this._gustDebt);if(_<=0)return;this._gustDebt-=_,_=Math.min(_,32);let u=o/l,f=n/l,c=this._flight;for(let h=0;h<_;h++){let p=(Math.random()*ft|0)*ae+(Math.random()*this._perCell|0),x=p*4;if(this._rest[x+3]<=0||t-this._kick[x+3]<c)continue;let b=(Math.random()-.5)*r.gustSpread,S=Math.cos(b),g=Math.sin(b),F=r.gustForce*l*(.3+Math.random()*1.2);this._settle(p),this._kick[x]=(u*S-f*g)*F,this._kick[x+1]=(u*g+f*S)*F,this._kick[x+2]=r.gustLift*F*(.2+Math.random()),this._kick[x+3]=t,this._touch(p)}}_settle(e){let t=e*4;this._rest[t]+=this._kick[t]*this._impulse,this._rest[t+1]+=this._kick[t+1]*this._impulse}_touch(e){e<this._lo&&(this._lo=e),e>this._hi&&(this._hi=e)}_touchRange(e,t){e<this._lo&&(this._lo=e),t>this._hi&&(this._hi=t)}_flush(){if(this._hi<this._lo)return;let e=this._hi-this._lo+1;this._restAttr.addUpdateRange(this._lo*4,e*4),this._restAttr.needsUpdate=!0,this._kickAttr.addUpdateRange(this._lo*4,e*4),this._kickAttr.needsUpdate=!0,this._styleDirty&&(this._styleAttr.needsUpdate=!0,this._styleDirty=!1),this._lo=1/0,this._hi=-1}dispose(){this.geometry.dispose(),this.material.dispose()}},Dr=`
uniform float uTime;
uniform float uSize;
uniform float uHover;
uniform float uFlight;
uniform float uDrag;
uniform float uSwirl;
uniform float uSwirlSpeed;
uniform float uSpin;
uniform vec2  uFade;
uniform float uRustle;
uniform vec3  uGust;

attribute vec4 aRest;   // resting x, resting z, yaw, size
attribute vec4 aKick;   // launch vx, launch vz, peak height, birth
attribute vec2 aStyle;  // which of the nine, and the slot's own seed

${Pe}

LeafPlacement leafPlace() {
  LeafPlacement leaf;
  leaf.cell = vec2(mod(aStyle.x, ${E}.0), floor(aStyle.x / ${E}.0));

  float flight = max(uFlight, 0.05);
  float t = min(max(uTime - aKick.w, 0.0), flight);
  float u = t / flight;
  float settle = 1.0 - u;
  float phase = aStyle.y * 43.0 + aKick.w * 0.7;

  /* ---- where the kick took it ---- */
  // Linear drag has an exact solution, so the whole flight is one exp() of the
  // age: nothing is integrated, nothing is stored per frame, and the path is
  // identical at any frame rate.
  float k = max(uDrag, 0.05);
  vec2 travel = aKick.xy * ((1.0 - exp(-k * t)) / k);

  // A sideways swirl on the way down, gone by the time it lands. That is not
  // decoration \u2014 the landing place has to be reproducible on the CPU, so
  // everything that moves the leaf has to have died out at u = 1.
  vec2 perp = vec2(-aKick.y, aKick.x);
  float plen = length(perp);
  perp = plen > 1e-4 ? perp / plen : vec2(1.0, 0.0);
  travel += perp * (sin(uSwirlSpeed * t * (2.0 + aStyle.y * 3.0) + phase)
                    * uSwirl * settle * settle);

  vec2 xz = aRest.xy + travel;
  vec4 field = leafGround(xz);

  // Up, and down again. Zero at both ends by construction, so the leaf lands on
  // the ground rather than at a fixed height above where it set off from \u2014 and
  // front-loaded, because a kicked leaf leaves fast and comes down slowly.
  float arc = aKick.z * sin(3.14159265 * pow(u, 0.65));
  leaf.centre = vec3(xz.x, field.w + uHover + arc, xz.y);

  /* ---- which way it is turned ---- */
  // Flat against the slope under it, facing its own yaw. The normal is the
  // interpolated one out of the baked field, so a leaf on a hillside is lying
  // on the hillside rather than standing at an angle to it.
  vec3 n = normalize(field.xyz);
  vec3 ref = vec3(cos(aRest.z), 0.0, sin(aRest.z));
  vec3 f = ref - n * dot(ref, n);
  float flen = length(f);
  f = flen > 1e-4 ? f / flen : normalize(cross(n, vec3(0.0, 0.0, 1.0)));
  vec3 b = cross(n, f);

  // The wind worrying at it where it lies. Two incommensurate waves over world
  // position, so a gust crosses the field as a wave rather than every leaf in
  // it twitching on the same beat. Each rotation keeps the frame orthonormal,
  // which is why they are applied one axis at a time.
  float g1 = sin(uTime * uGust.x + dot(xz, vec2(uGust.y, uGust.y * 0.83)) + phase);
  float g2 = sin(uTime * uGust.x * 0.77 - dot(xz, vec2(uGust.y * 1.31, uGust.y)) + phase * 1.7);
  float quiver = uRustle * uGust.z * (0.35 + 0.65 * aStyle.y);

  float shiver = g2 * quiver * 0.5;
  f = leafSpin(f, n, shiver);
  b = leafSpin(b, n, shiver);
  float hinge = g1 * quiver;
  f = leafSpin(f, b, hinge);
  n = leafSpin(n, b, hinge);

  // And a real tumble while it is off the ground, unwinding to nothing as it
  // settles \u2014 which is what leaves it lying flat at the end of a kick instead
  // of standing on its edge.
  float spin = uSpin * t * settle;
  vec3 axis = normalize(vec3(sin(phase * 1.7), 0.62, cos(phase)));
  f = leafSpin(f, axis, spin);
  b = leafSpin(b, axis, spin);
  n = leafSpin(n, axis, spin);

  leaf.tangent = f;
  leaf.bitangent = b;
  leaf.normal = n;
  leaf.size = aRest.w * uSize;

  // The far half of the field erodes away rather than being drawn a pixel at a
  // time: a density that reads as litter underfoot is a shimmering grey haze at
  // thirty metres, and the dissolve costs nothing where a second LOD would not.
  leaf.cut = smoothstep(uFade.x, uFade.y, distance(leaf.centre, cameraPosition));
  return leaf;
}
`;var Ue=class{constructor({terrain:e=null,cache:t=null,environment:r=null,atmosphere:a=null}={}){this._deps={terrain:e,cache:t,environment:r,atmosphere:a},this.look=vr(),this.group=new kt,this.group.name="Leaves",this.litter=null,this.drift=null,this.textures=null}get ready(){return this.litter!==null}async load(e,t){try{this.textures=await dr(e,t)}catch(a){console.warn("[Leaves] could not load the leaf set \u2014 the floor stays bare",a);return}let r={textures:this.textures,look:this.look,...this._deps};this.litter=new je(r),this.drift=new Ne(r),this.group.add(this.litter.mesh,this.drift.mesh)}update(e,t,r,a){this.litter&&(mr(this.look,s.leaves),this.litter.update(e,t,r,a),this.drift.update(t,r))}dispose(){this.litter?.dispose(),this.drift?.dispose();for(let e of Object.values(this.textures??{}))e.dispose();this.textures=null}};var Ve=class{constructor(e){this.material=new X({side:dt,depthWrite:!1,depthTest:!1,fog:!1,uniforms:{...e.uniforms,uZenith:{value:new C},uGradient:{value:1},uSunGlow:{value:0},uSunGlowPower:{value:8},uBroadGlow:{value:0},uDisc:{value:0},uDiscSize:{value:.01},uSkyExposure:{value:1},uTime:{value:0},uMoonColor:{value:new C},uMoonDetail:{value:0},uMoonDetailScale:{value:6},uStarDensity:{value:0},uStarBrightness:{value:0},uStarTwinkle:{value:0},uStarHorizon:{value:.1}},vertexShader:`
        varying vec3 vDir;
        void main() {
          // The box is parked on the camera, so a corner's world offset is the
          // direction the pixels inside it are looking.
          vDir = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform vec3  uHazeColor;
        uniform vec3  uHazeSunColor;
        uniform vec3  uHazeSunDir;
        uniform vec3  uZenith;
        uniform float uGradient;
        uniform float uSunGlow;
        uniform float uSunGlowPower;
        uniform float uBroadGlow;
        uniform float uDisc;
        uniform float uDiscSize;
        uniform float uSkyExposure;
        uniform float uTime;

        uniform vec3  uMoonColor;
        uniform float uMoonDetail;
        uniform float uMoonDetailScale;

        uniform float uStarDensity;
        uniform float uStarBrightness;
        uniform float uStarTwinkle;
        uniform float uStarHorizon;

        varying vec3 vDir;

        /** The whole noise budget for this shader: two multiply-adds and a fract. */
        float skyHash(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        /** Bilinear value noise. A quarter of the cost of a simplex lookup. */
        float skyValue(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          float a = skyHash(i);
          float b = skyHash(i + vec2(1.0, 0.0));
          float c = skyHash(i + vec2(0.0, 1.0));
          float d = skyHash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
        }

        /**
         * A field of stars, from one hash per cell.
         *
         * The direction is scaled into a lattice and each cell holds at most one
         * star, placed inside its own cell by the same hash that decides whether
         * it is there at all. That is one hash and one length per pixel for a
         * whole sky of them.
         */
        vec3 starField(vec3 dir) {
          vec3 p = dir * uStarDensity;
          vec3 cell = floor(p);
          vec3 f = fract(p) - 0.5;

          float h = skyHash(cell.xy + cell.z * 37.7);
          // Most cells are empty; the survivors are the bright end of the hash,
          // which is what gives a sky of a few sharp stars instead of a haze of
          // grey ones.
          float present = step(0.965, h);
          if (present < 0.5) return vec3(0.0);

          // Kept to the middle four-tenths of the cell. A star drawn from one
          // cell only is clipped by its own walls, so the placement and the
          // radius below are chosen to just meet at the boundary and no further.
          vec3 jitter = (vec3(fract(h * 613.7), fract(h * 917.3), fract(h * 271.1)) - 0.5) * 0.4;
          float d = length(f - jitter);
          float core = smoothstep(0.3, 0.0, d);

          // Slow, per-star scintillation. The phase is the cell's own hash, so
          // no two stars breathe together.
          float twinkle = 1.0 - uStarTwinkle * (0.5 + 0.5 * sin(uTime * 1.7 + h * 96.0));
          // Cool white to faintly warm, by the same hash.
          vec3 tint = mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.94, 0.86), fract(h * 53.1));
          return tint * (core * core) * uStarBrightness * twinkle;
        }

        void main() {
          vec3 dir = normalize(vDir);
          float up = clamp(dir.y, 0.0, 1.0);

          // Horizon is the haze, by construction. Everything the ground fades
          // into is therefore the colour it is standing in front of.
          vec3 sky = mix(uHazeColor, uZenith, pow(up, uGradient));
          // Below the horizon there is no sky to see \u2014 only more of the same
          // air, which is what the floor's own far edge has already become.
          float above = smoothstep(-0.12, 0.03, dir.y);
          sky = mix(uHazeColor, sky, above);

          float sun = clamp(dot(dir, uHazeSunDir), 0.0, 1.0);

          // Stars go in under everything: they are behind the glow, behind the
          // clouds, and they fade out through the thick air near the horizon.
          if (uStarBrightness > 0.0) {
            float clarity = smoothstep(uStarHorizon, uStarHorizon + 0.25, dir.y);
            // And out of the moon's own quarter, where nothing this faint would
            // survive the glare.
            clarity *= 1.0 - 0.85 * pow(sun, 3.0);
            sky += starField(dir) * clarity;
          }

          // Two lobes: the tight one is the glare around the disc, the broad one
          // is the whole quarter of the sky the moon washes out.
          sky += uHazeSunColor * (pow(sun, uSunGlowPower) * uSunGlow + pow(sun, 2.0) * uBroadGlow);

          // The disc itself. Soft-edged \u2014 it is being read through the same haze
          // as everything else, and a hard rim would read as a decal.
          float disc = smoothstep(1.0 - uDiscSize, 1.0 - uDiscSize * 0.2, sun);
          if (disc > 0.0) {
            vec3 face = uMoonColor;
            if (uMoonDetail > 0.0) {
              // The maria. The disc is a couple of degrees across, so the noise
              // is evaluated over the *direction* rather than over a projection
              // of it \u2014 the patches are fixed to the moon and turn with it, and
              // at this angular size the distortion of a flat lookup is under a
              // pixel. Two octaves is all a body this small can show.
              vec2 uv = dir.xy * uMoonDetailScale + dir.z * 0.5;
              float mottle = skyValue(uv * 40.0) * 0.6 + skyValue(uv * 97.0) * 0.4;
              face *= mix(1.0, 0.45 + 0.75 * mottle, clamp(uMoonDetail, 0.0, 1.0));
            }
            sky += face * uDisc * disc;
          }

          gl_FragColor = vec4(sky * uSkyExposure, 1.0);
        }
      `}),this.mesh=new D(new At(1,1,1),this.material),this.mesh.name="Sky",this.mesh.frustumCulled=!1,this.mesh.renderOrder=-1e3,this.mesh.layers.set(G.WORLD),this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this._lastTime=0,this.discEnabled=!0,this.mesh.onBeforeRender=(t,r,a)=>{this.mesh.position.copy(a.position),this.mesh.scale.setScalar(Math.max(a.far??400,10)*.5),this.mesh.updateMatrixWorld(!0)}}update(e=this._lastTime){let t=s.sky,r=this.material.uniforms;if(this._placeMoon(t.moon),this.mesh.visible=t.enabled,!t.enabled)return;this._lastTime=e,r.uTime.value=e,r.uZenith.value.copy(v(t.zenith)),r.uGradient.value=Math.max(.05,t.gradient),r.uSunGlow.value=t.sunGlow,r.uSunGlowPower.value=Math.max(1,t.sunGlowPower),r.uBroadGlow.value=t.broadGlow,r.uDisc.value=this.discEnabled?t.disc:0,r.uDiscSize.value=Math.max(5e-4,t.discSize),r.uSkyExposure.value=t.exposure;let a=t.moon;r.uMoonColor.value.copy(v(a.color)),r.uMoonDetail.value=a.detail,r.uMoonDetailScale.value=Math.max(.5,a.detailScale);let o=t.stars;r.uStarDensity.value=Math.max(1,o.density),r.uStarBrightness.value=o.enabled?Math.max(0,o.brightness):0,r.uStarTwinkle.value=Math.min(Math.max(o.twinkle,0),1),r.uStarHorizon.value=o.horizon}_placeMoon(e){let t=Math.cos(e.elevation);L.uLightDir.value.set(Math.cos(e.azimuth)*t,Math.sin(e.elevation),Math.sin(e.azimuth)*t).normalize()}dispose(){this.mesh.geometry.dispose(),this.material.dispose()}};var Lr={map:"./textures/moon/Moon_002_basecolor.png",normalMap:"./textures/moon/Moon_002_normal.png",roughnessMap:"./textures/moon/Moon_002_roughness.png",aoMap:"./textures/moon/Moon_002_ambientOcclusion.png",heightMap:"./textures/moon/Moon_002_height.png"},ue=new m,he=new m,pr=new m,Rr=new m(0,1,0),Or=new m(0,0,1),qe=class{constructor(){this.uniforms={uMap:{value:null},uNormalMap:{value:null},uRoughnessMap:{value:null},uAOMap:{value:null},uHeightMap:{value:null},uObjectToWorld:{value:new Tt},uLight:{value:new m(0,0,1)},uTint:{value:new C(1,1,1)},uBrightness:{value:1},uOpacity:{value:1},uTexScale:{value:1.6},uBlendSharp:{value:4},uDisplace:{value:.05},uRelief:{value:.9},uAO:{value:.7},uSheen:{value:.06},uTerminator:{value:.12},uFlatten:{value:.55},uEarthshine:{value:.045},uEdge:{value:.1}},this.material=new X({transparent:!1,blending:mt,blendEquation:pt,blendSrc:gt,blendDst:wt,depthWrite:!1,depthTest:!1,fog:!1,uniforms:this.uniforms,vertexShader:`
        uniform sampler2D uHeightMap;
        uniform float uTexScale;
        uniform float uBlendSharp;
        uniform float uDisplace;

        varying vec3 vObjPos;
        varying vec3 vObjNormal;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        /**
         * The height map's own mean, measured off the file.
         *
         * The field is 0..0.69 and averages 0.37, so displacing about 0.5 would
         * shrink the whole body and put four fifths of the range on the inside.
         * Centred here instead, craters cut in and rims stand out about the
         * radius the glare in the sky is sized for.
         */
        const float HEIGHT_MEAN = 0.37;

        /**
         * How much of each of the three projections a point gets, from how far
         * its normal leans down each axis. Raised to a power so the three planes
         * meet in a narrow band instead of a wide smear.
         */
        vec3 triBlend(vec3 n) {
          vec3 b = pow(abs(n), vec3(uBlendSharp));
          return b / max(b.x + b.y + b.z, 1e-4);
        }

        void main() {
          // The geometry is a unit sphere, so its position *is* its normal.
          vec3 n = normalize(position);
          vec3 blend = triBlend(n);

          vec3 p = position * uTexScale;
          float h =
            texture2D(uHeightMap, p.yz).r * blend.x +
            texture2D(uHeightMap, p.xz).r * blend.y +
            texture2D(uHeightMap, p.xy).r * blend.z;

          vec3 displaced = position * (1.0 + (h - HEIGHT_MEAN) * uDisplace);

          // The *undisplaced* point is what the maps are read at, so pushing the
          // surface around cannot slide the texture over it.
          vObjPos = position;
          vObjNormal = n;

          vec4 world = modelMatrix * vec4(displaced, 1.0);
          vWorldPos = world.xyz;
          // Uniform scale throughout, so the rotation alone carries the normal.
          vWorldNormal = normalize(mat3(modelMatrix) * n);
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,fragmentShader:`
        uniform sampler2D uMap;
        uniform sampler2D uNormalMap;
        uniform sampler2D uRoughnessMap;
        uniform sampler2D uAOMap;

        uniform mat3  uObjectToWorld;
        uniform vec3  uLight;
        uniform vec3  uTint;
        uniform float uBrightness;
        uniform float uOpacity;
        uniform float uTexScale;
        uniform float uBlendSharp;
        uniform float uRelief;
        uniform float uAO;
        uniform float uSheen;
        uniform float uTerminator;
        uniform float uFlatten;
        uniform float uEarthshine;
        uniform float uEdge;

        varying vec3 vObjPos;
        varying vec3 vObjNormal;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        /**
         * The albedo map's own mean, in linear light, measured off the file.
         *
         * uBrightness is sky.disc times the body's own multiplier; sky.disc is
         * shared with the glare, and was tuned against a disc that was very
         * nearly white. Lunar regolith is dark grey rock at
         * about a third of that, so without normalising here the same number
         * would mean two different things depending on which moon was drawn, and
         * turning the body on would darken it by a factor of three.
         */
        const float ALBEDO_MEAN = 0.36;

        vec3 triBlend(vec3 n) {
          vec3 b = pow(abs(n), vec3(uBlendSharp));
          return b / max(b.x + b.y + b.z, 1e-4);
        }

        vec3 triplanar(sampler2D tex, vec3 p, vec3 blend) {
          return texture2D(tex, p.yz).rgb * blend.x +
                 texture2D(tex, p.xz).rgb * blend.y +
                 texture2D(tex, p.xy).rgb * blend.z;
        }

        /**
         * The normal map, blended across the same three planes.
         *
         * Not an average of three vectors \u2014 that flattens the detail wherever
         * two planes overlap. This is the whiteout blend: each projection's
         * tangent-space normal is folded onto the surface normal *before* they
         * are mixed, so the bumps survive the seam at full strength.
         */
        vec3 triplanarNormal(vec3 p, vec3 n, vec3 blend) {
          vec3 nx = texture2D(uNormalMap, p.yz).xyz * 2.0 - 1.0;
          vec3 ny = texture2D(uNormalMap, p.xz).xyz * 2.0 - 1.0;
          vec3 nz = texture2D(uNormalMap, p.xy).xyz * 2.0 - 1.0;

          nx = vec3(nx.xy + n.zy, abs(nx.z) * n.x);
          ny = vec3(ny.xy + n.xz, abs(ny.z) * n.y);
          nz = vec3(nz.xy + n.xy, abs(nz.z) * n.z);

          return normalize(nx.zyx * blend.x + ny.xzy * blend.y + nz.xyz * blend.z);
        }

        void main() {
          vec3 gn = normalize(vObjNormal);
          vec3 blend = triBlend(gn);
          vec3 p = vObjPos * uTexScale;

          vec3 albedo = triplanar(uMap, p, blend) / ALBEDO_MEAN;
          float rough = triplanar(uRoughnessMap, p, blend).r;
          float ao = triplanar(uAOMap, p, blend).r;

          // Object space throughout, then turned into the world in one step \u2014
          // the maps are fixed to the body, so this is the only place the two
          // frames have to meet.
          vec3 nObj = normalize(mix(gn, triplanarNormal(p, gn, blend), uRelief));
          vec3 N = normalize(uObjectToWorld * nObj);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uLight);

          float ndl = dot(N, L);
          // A real moon has almost no limb darkening \u2014 the regolith throws light
          // straight back at whoever lit it, so the disc is nearly as bright at
          // the edge as at the centre. A plain lambert gets this wrong in the
          // most recognisable way possible, so the cosine is flattened and the
          // terminator is put back by hand as a narrow band.
          float lit = smoothstep(-uTerminator, uTerminator, ndl);
          float diffuse = pow(max(ndl, 0.0), uFlatten) * lit;

          // The AO map is the crater floors and the rim shadows; it belongs to
          // the surface, not to the lighting, so it darkens both sides.
          float occlusion = mix(1.0, ao, uAO);

          vec3 face = albedo * uTint * diffuse;
          // Earthshine: the night side is not black, it is lit by the planet
          // behind the lens. Tiny, and entirely what stops the dark limb from
          // reading as a bite out of the disc.
          face += albedo * uTint * uEarthshine * (1.0 - lit);

          // A wide, weak sheen off the smoother patches. The surface is dust and
          // nothing on it is glossy, so this only exists to keep the roughness
          // map's variation from being invisible.
          vec3 H = normalize(L + V);
          float gloss = 1.0 - rough;
          face += uTint * uSheen * gloss * pow(max(dot(N, H), 0.0), mix(4.0, 48.0, gloss)) * lit;

          face *= occlusion * uBrightness;

          // The limb is read through the same glare as everything around it, so
          // it is faded rather than cut \u2014 a hard rim on a body this bright reads
          // as a decal pasted over the sky.
          float ndv = dot(normalize(vWorldNormal), V);
          float alpha = smoothstep(0.0, max(uEdge, 1e-3), ndv) * uOpacity;

          gl_FragColor = vec4(face, alpha);
        }
      `}),this.mesh=new D(new Ft(1,96,64),this.material),this.mesh.name="Moon",this.mesh.frustumCulled=!1,this.mesh.renderOrder=-999,this.mesh.layers.set(G.WORLD),this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this.mesh.visible=!1,this.ready=!1,this._textures=null,this.mesh.onBeforeRender=(e,t,r)=>{let o=Math.max(r.far??400,10)*.35;this.mesh.position.copy(r.position).addScaledVector(ue,o);let n=Math.acos(1-Math.min(Math.max(s.sky.discSize,1e-5),.5)),l=o*Math.tan(n);this.mesh.scale.setScalar(l),this.mesh.updateMatrixWorld(!0),this.uniforms.uObjectToWorld.value.setFromMatrix4(this.mesh.matrixWorld).multiplyScalar(1/Math.max(l,1e-6))}}get active(){return this.ready&&s.sky.moon.geometry===!0}async load(e){if(!this.ready)try{let t=await Promise.all(Object.entries(Lr).map(async([r,a])=>[r,await e.loadTexture(a)]));this._textures={};for(let[r,a]of t)a.wrapS=V,a.wrapT=V,a.minFilter=bt,a.generateMipmaps=!0,r==="map"&&(a.colorSpace=Z),this._textures[r]=a;this.uniforms.uMap.value=this._textures.map,this.uniforms.uNormalMap.value=this._textures.normalMap,this.uniforms.uRoughnessMap.value=this._textures.roughnessMap,this.uniforms.uAOMap.value=this._textures.aoMap,this.uniforms.uHeightMap.value=this._textures.heightMap,this.material.needsUpdate=!0,this.ready=!0,this.mesh.visible=this.active}catch(t){console.warn("[Moon] could not load the surface maps \u2014 falling back to the sky disc",t),this.ready=!1}}update(){let e=s.sky.moon;if(this.mesh.visible=s.sky.enabled&&this.active&&s.sky.disc>0&&e.opacity>0&&e.brightness>0,!this.mesh.visible)return;ue.copy(L.uLightDir.value).normalize(),this.mesh.quaternion.setFromUnitVectors(Or,ue),this.mesh.rotateY(e.tilt),this.mesh.rotateZ(e.spin),he.crossVectors(Rr,ue),he.lengthSq()<1e-6&&he.set(1,0,0),he.normalize(),pr.crossVectors(ue,he).normalize();let t=Math.cos(e.phase),r=Math.sin(e.phase),a=Math.cos(e.phaseTilt),o=Math.sin(e.phaseTilt);this.uniforms.uLight.value.copy(ue).multiplyScalar(-t*a).addScaledVector(he,r*a).addScaledVector(pr,o).normalize();let n=this.uniforms;n.uTint.value.copy(v(e.color)),n.uBrightness.value=s.sky.disc*Math.max(0,e.brightness??1),n.uOpacity.value=Math.min(Math.max(e.opacity??1,0),1),n.uTexScale.value=Math.max(.05,e.textureScale),n.uBlendSharp.value=Math.max(1,e.blendSharpness),n.uDisplace.value=e.displacement,n.uRelief.value=e.relief,n.uAO.value=e.ao,n.uSheen.value=e.sheen,n.uTerminator.value=Math.max(.001,e.terminator),n.uFlatten.value=Math.max(.05,e.flatten),n.uEarthshine.value=e.earthshine,n.uEdge.value=e.edge}dispose(){if(this.mesh.geometry.dispose(),this.material.dispose(),this._textures){for(let e of Object.values(this._textures))e.dispose();this._textures=null}}};var de={sky:{vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"modelViewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"position",type:"vec3"}],outputs:[{name:"vDir",type:"vec3",read:"dr_watchsky_vertResult.dr_watchsky_vert_vDir"}],wgsl:`fn dr_watchsky_vert(arg_modelMatrix: mat4x4f, arg_modelViewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_position: vec3f) -> vec4f {
dr_watchsky_vert_global = dr_watchsky_vert_DrInputs(arg_modelMatrix, arg_modelViewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_watchsky_vertResult = dr_watchsky_vert_main(in_position);
return dr_watchsky_vertResult.dr_watchsky_vert_gl_Position;
}
var<private> dr_watchsky_vertResult: dr_watchsky_vert_VertexOutput;
struct dr_watchsky_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    modelViewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_watchsky_vert_VertexOutput {
    dr_watchsky_vert_vDir: vec3<f32>,
    dr_watchsky_vert_gl_Position: vec4<f32>,
}

var<private> dr_watchsky_vert_position_1: vec3<f32>;
var<private> dr_watchsky_vert_vDir: vec3<f32>;
var<private> dr_watchsky_vert_global: dr_watchsky_vert_DrInputs;
var<private> dr_watchsky_vert_gl_Position: vec4<f32>;

fn dr_watchsky_vert_main_1() {
    let _e10 = dr_watchsky_vert_global.modelMatrix;
    let _e11 = dr_watchsky_vert_position_1;
    let _e19 = dr_watchsky_vert_global.cameraPosition;
    dr_watchsky_vert_vDir = ((_e10 * vec4<f32>(_e11.x, _e11.y, _e11.z, 1f)).xyz - _e19);
    let _e22 = dr_watchsky_vert_global.projectionMatrix;
    let _e23 = dr_watchsky_vert_global.modelViewMatrix;
    let _e25 = dr_watchsky_vert_position_1;
    dr_watchsky_vert_gl_Position = ((_e22 * _e23) * vec4<f32>(_e25.x, _e25.y, _e25.z, 1f));
    return;
}

fn dr_watchsky_vert_main(position: vec3<f32>) -> dr_watchsky_vert_VertexOutput {
    dr_watchsky_vert_position_1 = position;
    dr_watchsky_vert_main_1();
    let _e15 = dr_watchsky_vert_vDir;
    let _e17 = dr_watchsky_vert_gl_Position;
    return dr_watchsky_vert_VertexOutput(_e15, _e17);
}
`},fragment:{uniforms:[{name:"uHazeColor",type:"vec3"},{name:"uHazeSunColor",type:"vec3"},{name:"uHazeSunDir",type:"vec3"},{name:"uZenith",type:"vec3"},{name:"uGradient",type:"float"},{name:"uSunGlow",type:"float"},{name:"uSunGlowPower",type:"float"},{name:"uBroadGlow",type:"float"},{name:"uDisc",type:"float"},{name:"uDiscSize",type:"float"},{name:"uSkyExposure",type:"float"},{name:"uTime",type:"float"},{name:"uMoonColor",type:"vec3"},{name:"uMoonDetail",type:"float"},{name:"uMoonDetailScale",type:"float"},{name:"uStarDensity",type:"float"},{name:"uStarBrightness",type:"float"},{name:"uStarTwinkle",type:"float"},{name:"uStarHorizon",type:"float"}],textures:[],inputs:[{name:"vDir",type:"vec3"}],outputs:[],wgsl:`fn dr_watchsky_frag(arg_uHazeColor: vec3f, arg_uHazeSunColor: vec3f, arg_uHazeSunDir: vec3f, arg_uZenith: vec3f, arg_uGradient: f32, arg_uSunGlow: f32, arg_uSunGlowPower: f32, arg_uBroadGlow: f32, arg_uDisc: f32, arg_uDiscSize: f32, arg_uSkyExposure: f32, arg_uTime: f32, arg_uMoonColor: vec3f, arg_uMoonDetail: f32, arg_uMoonDetailScale: f32, arg_uStarDensity: f32, arg_uStarBrightness: f32, arg_uStarTwinkle: f32, arg_uStarHorizon: f32, in_vDir: vec3f) -> vec4f {
dr_watchsky_frag_global = dr_watchsky_frag_DrInputs(arg_uHazeColor, arg_uHazeSunColor, arg_uHazeSunDir, arg_uZenith, arg_uGradient, arg_uSunGlow, arg_uSunGlowPower, arg_uBroadGlow, arg_uDisc, arg_uDiscSize, arg_uSkyExposure, arg_uTime, arg_uMoonColor, arg_uMoonDetail, arg_uMoonDetailScale, arg_uStarDensity, arg_uStarBrightness, arg_uStarTwinkle, arg_uStarHorizon);
let drResult = dr_watchsky_frag_main(in_vDir);
return drResult.dr_watchsky_frag_drColor;
}
struct dr_watchsky_frag_DrInputs {
    uHazeColor: vec3<f32>,
    uHazeSunColor: vec3<f32>,
    uHazeSunDir: vec3<f32>,
    uZenith: vec3<f32>,
    uGradient: f32,
    uSunGlow: f32,
    uSunGlowPower: f32,
    uBroadGlow: f32,
    uDisc: f32,
    uDiscSize: f32,
    uSkyExposure: f32,
    uTime: f32,
    uMoonColor: vec3<f32>,
    uMoonDetail: f32,
    uMoonDetailScale: f32,
    uStarDensity: f32,
    uStarBrightness: f32,
    uStarTwinkle: f32,
    uStarHorizon: f32,
}

struct dr_watchsky_frag_FragmentOutput {
    dr_watchsky_frag_drColor: vec4<f32>,
}

var<private> dr_watchsky_frag_vDir_1: vec3<f32>;
var<private> dr_watchsky_frag_drColor: vec4<f32>;
var<private> dr_watchsky_frag_global: dr_watchsky_frag_DrInputs;

fn dr_watchsky_frag_skyHash(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var p3_: vec3<f32>;

    p_1 = p;
    let _e42 = p_1;
    p3_ = fract((vec3<f32>(_e42.xyx) * 0.1031f));
    let _e49 = p3_;
    let _e50 = p3_;
    let _e51 = p3_;
    p3_ = (_e49 + vec3(dot(_e50, (_e51.yzx + vec3(33.33f)))));
    let _e59 = p3_;
    let _e61 = p3_;
    let _e64 = p3_;
    return fract(((_e59.x + _e61.y) * _e64.z));
}

fn dr_watchsky_frag_skyValue(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;
    var a: f32;
    var b: f32;
    var c: f32;
    var d: f32;

    p_3 = p_2;
    let _e42 = p_3;
    i = floor(_e42);
    let _e45 = p_3;
    f = fract(_e45);
    let _e48 = f;
    let _e49 = f;
    let _e53 = f;
    u = ((_e48 * _e49) * (vec2(3f) - (2f * _e53)));
    let _e59 = i;
    let _e60 = dr_watchsky_frag_skyHash(_e59);
    a = _e60;
    let _e62 = i;
    let _e67 = dr_watchsky_frag_skyHash((_e62 + vec2<f32>(1f, 0f)));
    b = _e67;
    let _e69 = i;
    let _e74 = dr_watchsky_frag_skyHash((_e69 + vec2<f32>(0f, 1f)));
    c = _e74;
    let _e76 = i;
    let _e81 = dr_watchsky_frag_skyHash((_e76 + vec2<f32>(1f, 1f)));
    d = _e81;
    let _e83 = a;
    let _e84 = b;
    let _e85 = u;
    let _e88 = c;
    let _e89 = d;
    let _e90 = u;
    let _e93 = u;
    return mix(mix(_e83, _e84, _e85.x), mix(_e88, _e89, _e90.x), _e93.y);
}

fn dr_watchsky_frag_starField(dir: vec3<f32>) -> vec3<f32> {
    var dir_1: vec3<f32>;
    var p_4: vec3<f32>;
    var cell: vec3<f32>;
    var f_1: vec3<f32>;
    var h: f32;
    var present: f32;
    var jitter: vec3<f32>;
    var d_1: f32;
    var core: f32;
    var twinkle: f32;
    var tint: vec3<f32>;

    dir_1 = dir;
    let _e42 = dir_1;
    let _e43 = dr_watchsky_frag_global.uStarDensity;
    p_4 = (_e42 * _e43);
    let _e46 = p_4;
    cell = floor(_e46);
    let _e49 = p_4;
    f_1 = (fract(_e49) - vec3(0.5f));
    let _e55 = cell;
    let _e57 = cell;
    let _e63 = dr_watchsky_frag_skyHash((_e55.xy + vec2((_e57.z * 37.7f))));
    h = _e63;
    let _e66 = h;
    present = step(0.965f, _e66);
    let _e69 = present;
    if (_e69 < 0.5f) {
        return vec3(0f);
    }
    let _e74 = h;
    let _e78 = h;
    let _e82 = h;
    jitter = ((vec3<f32>(fract((_e74 * 613.7f)), fract((_e78 * 917.3f)), fract((_e82 * 271.1f))) - vec3(0.5f)) * 0.4f);
    let _e93 = f_1;
    let _e94 = jitter;
    d_1 = length((_e93 - _e94));
    let _e100 = d_1;
    core = smoothstep(0.3f, 0f, _e100);
    let _e104 = dr_watchsky_frag_global.uStarTwinkle;
    let _e107 = dr_watchsky_frag_global.uTime;
    let _e110 = h;
    twinkle = (1f - (_e104 * (0.5f + (0.5f * sin(((_e107 * 1.7f) + (_e110 * 96f)))))));
    let _e128 = h;
    tint = mix(vec3<f32>(0.72f, 0.84f, 1f), vec3<f32>(1f, 0.94f, 0.86f), vec3(fract((_e128 * 53.1f))));
    let _e135 = tint;
    let _e136 = core;
    let _e137 = core;
    let _e140 = dr_watchsky_frag_global.uStarBrightness;
    let _e142 = twinkle;
    return (((_e135 * (_e136 * _e137)) * _e140) * _e142);
}

fn dr_watchsky_frag_main_1() {
    var dir_2: vec3<f32>;
    var up: f32;
    var sky: vec3<f32>;
    var above: f32;
    var sun: f32;
    var clarity: f32;
    var disc: f32;
    var face: vec3<f32>;
    var uv: vec2<f32>;
    var mottle: f32;

    let _e40 = dr_watchsky_frag_vDir_1;
    dir_2 = normalize(_e40);
    let _e43 = dir_2;
    up = clamp(_e43.y, 0f, 1f);
    let _e49 = dr_watchsky_frag_global.uHazeColor;
    let _e50 = dr_watchsky_frag_global.uZenith;
    let _e51 = up;
    let _e52 = dr_watchsky_frag_global.uGradient;
    sky = mix(_e49, _e50, vec3(pow(_e51, _e52)));
    let _e60 = dir_2;
    above = smoothstep(-0.12f, 0.03f, _e60.y);
    let _e64 = dr_watchsky_frag_global.uHazeColor;
    let _e65 = sky;
    let _e66 = above;
    sky = mix(_e64, _e65, vec3(_e66));
    let _e69 = dir_2;
    let _e70 = dr_watchsky_frag_global.uHazeSunDir;
    sun = clamp(dot(_e69, _e70), 0f, 1f);
    let _e76 = dr_watchsky_frag_global.uStarBrightness;
    if (_e76 > 0f) {
        {
            let _e79 = dr_watchsky_frag_global.uStarHorizon;
            let _e80 = dr_watchsky_frag_global.uStarHorizon;
            let _e83 = dir_2;
            clarity = smoothstep(_e79, (_e80 + 0.25f), _e83.y);
            let _e87 = clarity;
            let _e90 = sun;
            clarity = (_e87 * (1f - (0.85f * pow(_e90, 3f))));
            let _e96 = sky;
            let _e97 = dir_2;
            let _e98 = dr_watchsky_frag_starField(_e97);
            let _e99 = clarity;
            sky = (_e96 + (_e98 * _e99));
        }
    }
    let _e102 = sky;
    let _e103 = dr_watchsky_frag_global.uHazeSunColor;
    let _e104 = sun;
    let _e105 = dr_watchsky_frag_global.uSunGlowPower;
    let _e107 = dr_watchsky_frag_global.uSunGlow;
    let _e109 = sun;
    let _e112 = dr_watchsky_frag_global.uBroadGlow;
    sky = (_e102 + (_e103 * ((pow(_e104, _e105) * _e107) + (pow(_e109, 2f) * _e112))));
    let _e118 = dr_watchsky_frag_global.uDiscSize;
    let _e121 = dr_watchsky_frag_global.uDiscSize;
    let _e125 = sun;
    disc = smoothstep((1f - _e118), (1f - (_e121 * 0.2f)), _e125);
    let _e128 = disc;
    if (_e128 > 0f) {
        {
            let _e131 = dr_watchsky_frag_global.uMoonColor;
            face = _e131;
            let _e133 = dr_watchsky_frag_global.uMoonDetail;
            if (_e133 > 0f) {
                {
                    let _e136 = dir_2;
                    let _e138 = dr_watchsky_frag_global.uMoonDetailScale;
                    let _e140 = dir_2;
                    uv = ((_e136.xy * _e138) + vec2((_e140.z * 0.5f)));
                    let _e147 = uv;
                    let _e150 = dr_watchsky_frag_skyValue((_e147 * 40f));
                    let _e153 = uv;
                    let _e156 = dr_watchsky_frag_skyValue((_e153 * 97f));
                    mottle = ((_e150 * 0.6f) + (_e156 * 0.4f));
                    let _e161 = face;
                    let _e165 = mottle;
                    let _e168 = dr_watchsky_frag_global.uMoonDetail;
                    face = (_e161 * mix(1f, (0.45f + (0.75f * _e165)), clamp(_e168, 0f, 1f)));
                }
            }
            let _e174 = sky;
            let _e175 = face;
            let _e176 = dr_watchsky_frag_global.uDisc;
            let _e178 = disc;
            sky = (_e174 + ((_e175 * _e176) * _e178));
        }
    }
    let _e181 = sky;
    let _e182 = dr_watchsky_frag_global.uSkyExposure;
    let _e183 = (_e181 * _e182);
    dr_watchsky_frag_drColor = vec4<f32>(_e183.x, _e183.y, _e183.z, 1f);
    return;
}

fn dr_watchsky_frag_main(vDir: vec3<f32>) -> dr_watchsky_frag_FragmentOutput {
    dr_watchsky_frag_vDir_1 = vDir;
    dr_watchsky_frag_main_1();
    let _e45 = dr_watchsky_frag_drColor;
    return dr_watchsky_frag_FragmentOutput(_e45);
}
`}},moon:{vertex:{uniforms:[{name:"uTexScale",type:"float"},{name:"uBlendSharp",type:"float"},{name:"uDisplace",type:"float"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[{name:"uHeightMap",type:"sampler2D"}],inputs:[{name:"position",type:"vec3"}],outputs:[{name:"vObjPos",type:"vec3",read:"dr_watchmoon_vertResult.dr_watchmoon_vert_vObjPos"},{name:"vObjNormal",type:"vec3",read:"dr_watchmoon_vertResult.dr_watchmoon_vert_vObjNormal"},{name:"vWorldPos",type:"vec3",read:"dr_watchmoon_vertResult.dr_watchmoon_vert_vWorldPos"},{name:"vWorldNormal",type:"vec3",read:"dr_watchmoon_vertResult.dr_watchmoon_vert_vWorldNormal"}],wgsl:`fn dr_watchmoon_vert(arg_uTexScale: f32, arg_uBlendSharp: f32, arg_uDisplace: f32, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, drTex0: texture_2d<f32>, drSampler0: sampler, in_position: vec3f) -> vec4f {
dr_watchmoon_vert_global = dr_watchmoon_vert_DrInputs(arg_uTexScale, arg_uBlendSharp, arg_uDisplace, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_watchmoon_vertResult = dr_watchmoon_vert_main(drTex0, drSampler0, in_position);
return dr_watchmoon_vertResult.dr_watchmoon_vert_gl_Position;
}
var<private> dr_watchmoon_vertResult: dr_watchmoon_vert_VertexOutput;
struct dr_watchmoon_vert_DrInputs {
    uTexScale: f32,
    uBlendSharp: f32,
    uDisplace: f32,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_watchmoon_vert_VertexOutput {
    dr_watchmoon_vert_vObjPos: vec3<f32>,
    dr_watchmoon_vert_vObjNormal: vec3<f32>,
    dr_watchmoon_vert_vWorldPos: vec3<f32>,
    dr_watchmoon_vert_vWorldNormal: vec3<f32>,
    dr_watchmoon_vert_gl_Position: vec4<f32>,
}

const dr_watchmoon_vert_HEIGHT_MEAN: f32 = 0.37f;

var<private> dr_watchmoon_vert_position_1: vec3<f32>;
var<private> dr_watchmoon_vert_vObjPos: vec3<f32>;
var<private> dr_watchmoon_vert_vObjNormal: vec3<f32>;
var<private> dr_watchmoon_vert_vWorldPos: vec3<f32>;
var<private> dr_watchmoon_vert_vWorldNormal: vec3<f32>;
var<private> dr_watchmoon_vert_global: dr_watchmoon_vert_DrInputs;


var<private> dr_watchmoon_vert_gl_Position: vec4<f32>;

fn dr_watchmoon_vert_triBlend(drTex0: texture_2d<f32>, drSampler0: sampler, n: vec3<f32>) -> vec3<f32> {
    var n_1: vec3<f32>;
    var b: vec3<f32>;

    n_1 = n;
    let _e22 = n_1;
    let _e24 = dr_watchmoon_vert_global.uBlendSharp;
    b = pow(abs(_e22), vec3(_e24));
    let _e28 = b;
    let _e29 = b;
    let _e31 = b;
    let _e34 = b;
    return (_e28 / vec3(max(((_e29.x + _e31.y) + _e34.z), 0.0001f)));
}

fn dr_watchmoon_vert_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var n_2: vec3<f32>;
    var blend: vec3<f32>;
    var p: vec3<f32>;
    var h: f32;
    var displaced: vec3<f32>;
    var world: vec4<f32>;

    let _e20 = dr_watchmoon_vert_position_1;
    n_2 = normalize(_e20);
    let _e23 = n_2;
    let _e24 = dr_watchmoon_vert_triBlend(drTex0, drSampler0, _e23);
    blend = _e24;
    let _e26 = dr_watchmoon_vert_position_1;
    let _e27 = dr_watchmoon_vert_global.uTexScale;
    p = (_e26 * _e27);
    let _e30 = p;
    let _e33 = textureSampleLevel(drTex0, drSampler0, _e30.yz, 0f);
    let _e35 = blend;
    let _e38 = p;
    let _e41 = textureSampleLevel(drTex0, drSampler0, _e38.xz, 0f);
    let _e43 = blend;
    let _e47 = p;
    let _e50 = textureSampleLevel(drTex0, drSampler0, _e47.xy, 0f);
    let _e52 = blend;
    h = (((_e33.x * _e35.x) + (_e41.x * _e43.y)) + (_e50.x * _e52.z));
    let _e57 = dr_watchmoon_vert_position_1;
    let _e59 = h;
    let _e61 = dr_watchmoon_vert_global.uDisplace;
    displaced = (_e57 * (1f + ((_e59 - dr_watchmoon_vert_HEIGHT_MEAN) * _e61)));
    let _e66 = dr_watchmoon_vert_position_1;
    dr_watchmoon_vert_vObjPos = _e66;
    let _e67 = n_2;
    dr_watchmoon_vert_vObjNormal = _e67;
    let _e68 = dr_watchmoon_vert_global.modelMatrix;
    let _e69 = displaced;
    world = (_e68 * vec4<f32>(_e69.x, _e69.y, _e69.z, 1f));
    let _e77 = world;
    dr_watchmoon_vert_vWorldPos = _e77.xyz;
    let _e79 = dr_watchmoon_vert_global.modelMatrix;
    let _e89 = n_2;
    dr_watchmoon_vert_vWorldNormal = normalize((mat3x3<f32>(_e79[0].xyz, _e79[1].xyz, _e79[2].xyz) * _e89));
    let _e93 = dr_watchmoon_vert_global.projectionMatrix;
    let _e94 = dr_watchmoon_vert_global.viewMatrix;
    let _e96 = world;
    dr_watchmoon_vert_gl_Position = ((_e93 * _e94) * _e96);
    return;
}

fn dr_watchmoon_vert_main(drTex0: texture_2d<f32>, drSampler0: sampler, position: vec3<f32>) -> dr_watchmoon_vert_VertexOutput {
    dr_watchmoon_vert_position_1 = position;
    dr_watchmoon_vert_main_1(drTex0, drSampler0);
    let _e31 = dr_watchmoon_vert_vObjPos;
    let _e33 = dr_watchmoon_vert_vObjNormal;
    let _e35 = dr_watchmoon_vert_vWorldPos;
    let _e37 = dr_watchmoon_vert_vWorldNormal;
    let _e39 = dr_watchmoon_vert_gl_Position;
    return dr_watchmoon_vert_VertexOutput(_e31, _e33, _e35, _e37, _e39);
}
`},fragment:{uniforms:[{name:"uObjectToWorld",type:"mat3"},{name:"uLight",type:"vec3"},{name:"uTint",type:"vec3"},{name:"uBrightness",type:"float"},{name:"uOpacity",type:"float"},{name:"uTexScale",type:"float"},{name:"uBlendSharp",type:"float"},{name:"uRelief",type:"float"},{name:"uAO",type:"float"},{name:"uSheen",type:"float"},{name:"uTerminator",type:"float"},{name:"uFlatten",type:"float"},{name:"uEarthshine",type:"float"},{name:"uEdge",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uMap",type:"sampler2D"},{name:"uNormalMap",type:"sampler2D"},{name:"uRoughnessMap",type:"sampler2D"},{name:"uAOMap",type:"sampler2D"}],inputs:[{name:"vObjPos",type:"vec3"},{name:"vObjNormal",type:"vec3"},{name:"vWorldPos",type:"vec3"},{name:"vWorldNormal",type:"vec3"}],outputs:[],wgsl:`fn dr_watchmoon_frag(arg_uObjectToWorld: mat3x3f, arg_uLight: vec3f, arg_uTint: vec3f, arg_uBrightness: f32, arg_uOpacity: f32, arg_uTexScale: f32, arg_uBlendSharp: f32, arg_uRelief: f32, arg_uAO: f32, arg_uSheen: f32, arg_uTerminator: f32, arg_uFlatten: f32, arg_uEarthshine: f32, arg_uEdge: f32, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, in_vObjPos: vec3f, in_vObjNormal: vec3f, in_vWorldPos: vec3f, in_vWorldNormal: vec3f) -> vec4f {
dr_watchmoon_frag_global = dr_watchmoon_frag_DrInputs(arg_uObjectToWorld, arg_uLight, arg_uTint, arg_uBrightness, arg_uOpacity, arg_uTexScale, arg_uBlendSharp, arg_uRelief, arg_uAO, arg_uSheen, arg_uTerminator, arg_uFlatten, arg_uEarthshine, arg_uEdge, arg_cameraPosition);
let drResult = dr_watchmoon_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, in_vObjPos, in_vObjNormal, in_vWorldPos, in_vWorldNormal);
return drResult.dr_watchmoon_frag_drColor;
}
struct dr_watchmoon_frag_DrInputs {
    uObjectToWorld: mat3x3<f32>,
    uLight: vec3<f32>,
    uTint: vec3<f32>,
    uBrightness: f32,
    uOpacity: f32,
    uTexScale: f32,
    uBlendSharp: f32,
    uRelief: f32,
    uAO: f32,
    uSheen: f32,
    uTerminator: f32,
    uFlatten: f32,
    uEarthshine: f32,
    uEdge: f32,
    cameraPosition: vec3<f32>,
}

struct dr_watchmoon_frag_FragmentOutput {
    dr_watchmoon_frag_drColor: vec4<f32>,
}

const dr_watchmoon_frag_ALBEDO_MEAN: f32 = 0.36f;

var<private> dr_watchmoon_frag_vObjPos_1: vec3<f32>;
var<private> dr_watchmoon_frag_vObjNormal_1: vec3<f32>;
var<private> dr_watchmoon_frag_vWorldPos_1: vec3<f32>;
var<private> dr_watchmoon_frag_vWorldNormal_1: vec3<f32>;
var<private> dr_watchmoon_frag_drColor: vec4<f32>;
var<private> dr_watchmoon_frag_global: dr_watchmoon_frag_DrInputs;









fn dr_watchmoon_frag_triBlend(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, n: vec3<f32>) -> vec3<f32> {
    var n_1: vec3<f32>;
    var b: vec3<f32>;

    n_1 = n;
    let _e46 = n_1;
    let _e48 = dr_watchmoon_frag_global.uBlendSharp;
    b = pow(abs(_e46), vec3(_e48));
    let _e52 = b;
    let _e53 = b;
    let _e55 = b;
    let _e58 = b;
    return (_e52 / vec3(max(((_e53.x + _e55.y) + _e58.z), 0.0001f)));
}

fn dr_watchmoon_frag_read_uMap(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p: vec3<f32>, blend: vec3<f32>) -> vec3<f32> {
    var p_1: vec3<f32>;
    var blend_1: vec3<f32>;

    p_1 = p;
    blend_1 = blend;
    let _e48 = p_1;
    let _e50 = textureSample(drTex0, drSampler0, _e48.yz);
    let _e52 = blend_1;
    let _e55 = p_1;
    let _e57 = textureSample(drTex0, drSampler0, _e55.xz);
    let _e59 = blend_1;
    let _e63 = p_1;
    let _e65 = textureSample(drTex0, drSampler0, _e63.xy);
    let _e67 = blend_1;
    return (((_e50.xyz * _e52.x) + (_e57.xyz * _e59.y)) + (_e65.xyz * _e67.z));
}

fn dr_watchmoon_frag_read_uRoughnessMap(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_2: vec3<f32>, blend_2: vec3<f32>) -> vec3<f32> {
    var p_3: vec3<f32>;
    var blend_3: vec3<f32>;

    p_3 = p_2;
    blend_3 = blend_2;
    let _e48 = p_3;
    let _e50 = textureSample(drTex2, drSampler2, _e48.yz);
    let _e52 = blend_3;
    let _e55 = p_3;
    let _e57 = textureSample(drTex2, drSampler2, _e55.xz);
    let _e59 = blend_3;
    let _e63 = p_3;
    let _e65 = textureSample(drTex2, drSampler2, _e63.xy);
    let _e67 = blend_3;
    return (((_e50.xyz * _e52.x) + (_e57.xyz * _e59.y)) + (_e65.xyz * _e67.z));
}

fn dr_watchmoon_frag_read_uAOMap(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_4: vec3<f32>, blend_4: vec3<f32>) -> vec3<f32> {
    var p_5: vec3<f32>;
    var blend_5: vec3<f32>;

    p_5 = p_4;
    blend_5 = blend_4;
    let _e48 = p_5;
    let _e50 = textureSample(drTex3, drSampler3, _e48.yz);
    let _e52 = blend_5;
    let _e55 = p_5;
    let _e57 = textureSample(drTex3, drSampler3, _e55.xz);
    let _e59 = blend_5;
    let _e63 = p_5;
    let _e65 = textureSample(drTex3, drSampler3, _e63.xy);
    let _e67 = blend_5;
    return (((_e50.xyz * _e52.x) + (_e57.xyz * _e59.y)) + (_e65.xyz * _e67.z));
}

fn dr_watchmoon_frag_triplanarNormal(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_6: vec3<f32>, n_2: vec3<f32>, blend_6: vec3<f32>) -> vec3<f32> {
    var p_7: vec3<f32>;
    var n_3: vec3<f32>;
    var blend_7: vec3<f32>;
    var nx: vec3<f32>;
    var ny: vec3<f32>;
    var nz: vec3<f32>;

    p_7 = p_6;
    n_3 = n_2;
    blend_7 = blend_6;
    let _e50 = p_7;
    let _e52 = textureSample(drTex1, drSampler1, _e50.yz);
    nx = ((_e52.xyz * 2f) - vec3(1f));
    let _e60 = p_7;
    let _e62 = textureSample(drTex1, drSampler1, _e60.xz);
    ny = ((_e62.xyz * 2f) - vec3(1f));
    let _e70 = p_7;
    let _e72 = textureSample(drTex1, drSampler1, _e70.xy);
    nz = ((_e72.xyz * 2f) - vec3(1f));
    let _e80 = nx;
    let _e82 = n_3;
    let _e84 = (_e80.xy + _e82.zy);
    let _e85 = nx;
    let _e88 = n_3;
    nx = vec3<f32>(_e84.x, _e84.y, (abs(_e85.z) * _e88.x));
    let _e94 = ny;
    let _e96 = n_3;
    let _e98 = (_e94.xy + _e96.xz);
    let _e99 = ny;
    let _e102 = n_3;
    ny = vec3<f32>(_e98.x, _e98.y, (abs(_e99.z) * _e102.y));
    let _e108 = nz;
    let _e110 = n_3;
    let _e112 = (_e108.xy + _e110.xy);
    let _e113 = nz;
    let _e116 = n_3;
    nz = vec3<f32>(_e112.x, _e112.y, (abs(_e113.z) * _e116.z));
    let _e122 = nx;
    let _e124 = blend_7;
    let _e127 = ny;
    let _e129 = blend_7;
    let _e133 = nz;
    let _e135 = blend_7;
    return normalize((((_e122.zyx * _e124.x) + (_e127.xzy * _e129.y)) + (_e133.xyz * _e135.z)));
}

fn dr_watchmoon_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler) {
    var gn: vec3<f32>;
    var blend_8: vec3<f32>;
    var p_8: vec3<f32>;
    var albedo: vec3<f32>;
    var rough: f32;
    var ao: f32;
    var nObj: vec3<f32>;
    var N: vec3<f32>;
    var V: vec3<f32>;
    var L: vec3<f32>;
    var ndl: f32;
    var lit: f32;
    var diffuse: f32;
    var occlusion: f32;
    var face: vec3<f32>;
    var H: vec3<f32>;
    var gloss: f32;
    var ndv: f32;
    var alpha: f32;

    let _e44 = dr_watchmoon_frag_vObjNormal_1;
    gn = normalize(_e44);
    let _e47 = gn;
    let _e48 = dr_watchmoon_frag_triBlend(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e47);
    blend_8 = _e48;
    let _e50 = dr_watchmoon_frag_vObjPos_1;
    let _e51 = dr_watchmoon_frag_global.uTexScale;
    p_8 = (_e50 * _e51);
    let _e54 = p_8;
    let _e55 = blend_8;
    let _e56 = dr_watchmoon_frag_read_uMap(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e54, _e55);
    albedo = (_e56 / vec3(0.36f));
    let _e61 = p_8;
    let _e62 = blend_8;
    let _e63 = dr_watchmoon_frag_read_uRoughnessMap(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e61, _e62);
    rough = _e63.x;
    let _e66 = p_8;
    let _e67 = blend_8;
    let _e68 = dr_watchmoon_frag_read_uAOMap(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e66, _e67);
    ao = _e68.x;
    let _e71 = gn;
    let _e72 = p_8;
    let _e73 = gn;
    let _e74 = blend_8;
    let _e75 = dr_watchmoon_frag_triplanarNormal(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e72, _e73, _e74);
    let _e76 = dr_watchmoon_frag_global.uRelief;
    nObj = normalize(mix(_e71, _e75, vec3(_e76)));
    let _e81 = dr_watchmoon_frag_global.uObjectToWorld;
    let _e82 = nObj;
    N = normalize((_e81 * _e82));
    let _e86 = dr_watchmoon_frag_global.cameraPosition;
    let _e87 = dr_watchmoon_frag_vWorldPos_1;
    V = normalize((_e86 - _e87));
    let _e91 = dr_watchmoon_frag_global.uLight;
    L = normalize(_e91);
    let _e94 = N;
    let _e95 = L;
    ndl = dot(_e94, _e95);
    let _e98 = dr_watchmoon_frag_global.uTerminator;
    let _e100 = dr_watchmoon_frag_global.uTerminator;
    let _e101 = ndl;
    lit = smoothstep(-(_e98), _e100, _e101);
    let _e104 = ndl;
    let _e107 = dr_watchmoon_frag_global.uFlatten;
    let _e109 = lit;
    diffuse = (pow(max(_e104, 0f), _e107) * _e109);
    let _e113 = ao;
    let _e114 = dr_watchmoon_frag_global.uAO;
    occlusion = mix(1f, _e113, _e114);
    let _e117 = albedo;
    let _e118 = dr_watchmoon_frag_global.uTint;
    let _e120 = diffuse;
    face = ((_e117 * _e118) * _e120);
    let _e123 = face;
    let _e124 = albedo;
    let _e125 = dr_watchmoon_frag_global.uTint;
    let _e127 = dr_watchmoon_frag_global.uEarthshine;
    let _e130 = lit;
    face = (_e123 + (((_e124 * _e125) * _e127) * (1f - _e130)));
    let _e134 = L;
    let _e135 = V;
    H = normalize((_e134 + _e135));
    let _e140 = rough;
    gloss = (1f - _e140);
    let _e143 = face;
    let _e144 = dr_watchmoon_frag_global.uTint;
    let _e145 = dr_watchmoon_frag_global.uSheen;
    let _e147 = gloss;
    let _e149 = N;
    let _e150 = H;
    let _e156 = gloss;
    let _e160 = lit;
    face = (_e143 + ((((_e144 * _e145) * _e147) * pow(max(dot(_e149, _e150), 0f), mix(4f, 48f, _e156))) * _e160));
    let _e163 = face;
    let _e164 = occlusion;
    let _e165 = dr_watchmoon_frag_global.uBrightness;
    face = (_e163 * (_e164 * _e165));
    let _e168 = dr_watchmoon_frag_vWorldNormal_1;
    let _e170 = V;
    ndv = dot(normalize(_e168), _e170);
    let _e174 = dr_watchmoon_frag_global.uEdge;
    let _e177 = ndv;
    let _e179 = dr_watchmoon_frag_global.uOpacity;
    alpha = (smoothstep(0f, max(_e174, 0.001f), _e177) * _e179);
    let _e182 = face;
    let _e183 = alpha;
    dr_watchmoon_frag_drColor = vec4<f32>(_e182.x, _e182.y, _e182.z, _e183);
    return;
}

fn dr_watchmoon_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, vObjPos: vec3<f32>, vObjNormal: vec3<f32>, vWorldPos: vec3<f32>, vWorldNormal: vec3<f32>) -> dr_watchmoon_frag_FragmentOutput {
    dr_watchmoon_frag_vObjPos_1 = vObjPos;
    dr_watchmoon_frag_vObjNormal_1 = vObjNormal;
    dr_watchmoon_frag_vWorldPos_1 = vWorldPos;
    dr_watchmoon_frag_vWorldNormal_1 = vWorldNormal;
    dr_watchmoon_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3);
    let _e67 = dr_watchmoon_frag_drColor;
    return dr_watchmoon_frag_FragmentOutput(_e67);
}
`}},cache:{vertex:{uniforms:[],textures:[],inputs:[{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vUv",type:"vec2",read:"dr_watchcache_vertResult.dr_watchcache_vert_vUv"}],wgsl:`fn dr_watchcache_vert(in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_watchcache_vertResult = dr_watchcache_vert_main(in_position, in_uv);
return dr_watchcache_vertResult.dr_watchcache_vert_gl_Position;
}
var<private> dr_watchcache_vertResult: dr_watchcache_vert_VertexOutput;
struct dr_watchcache_vert_VertexOutput {
    dr_watchcache_vert_vUv: vec2<f32>,
    dr_watchcache_vert_gl_Position: vec4<f32>,
}

var<private> dr_watchcache_vert_position_1: vec3<f32>;
var<private> dr_watchcache_vert_uv_1: vec2<f32>;
var<private> dr_watchcache_vert_vUv: vec2<f32>;
var<private> dr_watchcache_vert_gl_Position: vec4<f32>;

fn dr_watchcache_vert_main_1() {
    let _e3 = dr_watchcache_vert_uv_1;
    let _e6 = dr_watchcache_vert_uv_1;
    dr_watchcache_vert_vUv = vec2<f32>(_e3.x, (1f - _e6.y));
    let _e11 = dr_watchcache_vert_position_1;
    let _e12 = _e11.xy;
    dr_watchcache_vert_gl_Position = vec4<f32>(_e12.x, _e12.y, 0f, 1f);
    return;
}

fn dr_watchcache_vert_main(position: vec3<f32>, uv: vec2<f32>) -> dr_watchcache_vert_VertexOutput {
    dr_watchcache_vert_position_1 = position;
    dr_watchcache_vert_uv_1 = uv;
    dr_watchcache_vert_main_1();
    let _e11 = dr_watchcache_vert_vUv;
    let _e13 = dr_watchcache_vert_gl_Position;
    return dr_watchcache_vert_VertexOutput(_e11, _e13);
}
`},fragment:{uniforms:[{name:"uBakeOrigin",type:"vec2"},{name:"uBakeSpacing",type:"float"},{name:"uBakeSize",type:"float"},{name:"uBakeEps",type:"float"},{name:"uTerrainAmp",type:"float"},{name:"uTerrainScale",type:"float"},{name:"uTerrainOctaves",type:"float"},{name:"uTerrainLacunarity",type:"float"},{name:"uTerrainGain",type:"float"},{name:"uTerrainWarp",type:"float"},{name:"uTerrainRidge",type:"float"},{name:"uTerrainOffset",type:"vec2"}],textures:[{name:"uTerrainHash",type:"sampler2D"}],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_watchcache_frag(arg_uBakeOrigin: vec2f, arg_uBakeSpacing: f32, arg_uBakeSize: f32, arg_uBakeEps: f32, arg_uTerrainAmp: f32, arg_uTerrainScale: f32, arg_uTerrainOctaves: f32, arg_uTerrainLacunarity: f32, arg_uTerrainGain: f32, arg_uTerrainWarp: f32, arg_uTerrainRidge: f32, arg_uTerrainOffset: vec2f, drTex0: texture_2d<f32>, drSampler0: sampler, in_vUv: vec2f) -> vec4f {
dr_watchcache_frag_global = dr_watchcache_frag_DrInputs(arg_uBakeOrigin, arg_uBakeSpacing, arg_uBakeSize, arg_uBakeEps, arg_uTerrainAmp, arg_uTerrainScale, arg_uTerrainOctaves, arg_uTerrainLacunarity, arg_uTerrainGain, arg_uTerrainWarp, arg_uTerrainRidge, arg_uTerrainOffset);
let drResult = dr_watchcache_frag_main(drTex0, drSampler0, in_vUv);
return drResult.dr_watchcache_frag_drColor;
}
struct dr_watchcache_frag_DrInputs {
    uBakeOrigin: vec2<f32>,
    uBakeSpacing: f32,
    uBakeSize: f32,
    uBakeEps: f32,
    uTerrainAmp: f32,
    uTerrainScale: f32,
    uTerrainOctaves: f32,
    uTerrainLacunarity: f32,
    uTerrainGain: f32,
    uTerrainWarp: f32,
    uTerrainRidge: f32,
    uTerrainOffset: vec2<f32>,
}

struct dr_watchcache_frag_FragmentOutput {
    dr_watchcache_frag_drColor: vec4<f32>,
}

var<private> dr_watchcache_frag_vUv_1: vec2<f32>;
var<private> dr_watchcache_frag_drColor: vec4<f32>;
var<private> dr_watchcache_frag_global: dr_watchcache_frag_DrInputs;



fn dr_watchcache_frag_terrainCorners(drTex0: texture_2d<f32>, drSampler0: sampler, cell: vec2<f32>) -> vec4<f32> {
    var cell_1: vec2<f32>;
    var uv: vec2<f32>;

    cell_1 = cell;
    let _e30 = cell_1;
    const _e32 = vec2(256f);
    uv = (((_e30 - (floor((_e30 / _e32)) * _e32)) + vec2(0.5f)) * 0.00390625f);
    let _e43 = uv;
    let _e44 = textureSample(drTex0, drSampler0, _e43);
    return _e44;
}

fn dr_watchcache_frag_terrainValue(drTex0: texture_2d<f32>, drSampler0: sampler, p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;
    var h: vec4<f32>;

    p_1 = p;
    let _e30 = p_1;
    i = floor(_e30);
    let _e33 = p_1;
    let _e34 = i;
    f = (_e33 - _e34);
    let _e37 = f;
    let _e38 = f;
    let _e42 = f;
    u = ((_e37 * _e38) * (vec2(3f) - (2f * _e42)));
    let _e48 = i;
    let _e49 = dr_watchcache_frag_terrainCorners(drTex0, drSampler0, _e48);
    h = _e49;
    let _e51 = h;
    let _e53 = h;
    let _e55 = u;
    let _e58 = h;
    let _e60 = h;
    let _e62 = u;
    let _e65 = u;
    return mix(mix(_e51.x, _e53.y, _e55.x), mix(_e58.z, _e60.w, _e62.x), _e65.y);
}

fn dr_watchcache_frag_terrainHeightAt(drTex0: texture_2d<f32>, drSampler0: sampler, worldXZ: vec2<f32>) -> f32 {
    var worldXZ_1: vec2<f32>;
    var p_2: vec2<f32>;
    var q: vec2<f32>;
    var sum: f32 = 0f;
    var amp: f32 = 1f;
    var norm: f32 = 0f;
    var i_1: i32 = 0i;
    var n: f32;

    worldXZ_1 = worldXZ;
    let _e30 = dr_watchcache_frag_global.uTerrainAmp;
    if (_e30 <= 0f) {
        return 0f;
    }
    let _e34 = worldXZ_1;
    let _e35 = dr_watchcache_frag_global.uTerrainScale;
    let _e38 = dr_watchcache_frag_global.uTerrainOffset;
    p_2 = ((_e34 / vec2(_e35)) + _e38);
    let _e41 = dr_watchcache_frag_global.uTerrainWarp;
    if (_e41 > 0f) {
        {
            let _e44 = p_2;
            q = (_e44 * 0.5f);
            let _e48 = p_2;
            let _e49 = q;
            let _e54 = dr_watchcache_frag_terrainValue(drTex0, drSampler0, (_e49 + vec2<f32>(19.3f, 7.1f)));
            let _e57 = q;
            let _e63 = dr_watchcache_frag_terrainValue(drTex0, drSampler0, (_e57 + vec2<f32>(-3.7f, 23.9f)));
            let _e67 = dr_watchcache_frag_global.uTerrainWarp;
            p_2 = (_e48 + (vec2<f32>((_e54 - 0.5f), (_e63 - 0.5f)) * _e67));
        }
    }
    loop {
        let _e78 = i_1;
        if !((_e78 < 6i)) {
            break;
        }
        {
            let _e85 = i_1;
            let _e87 = dr_watchcache_frag_global.uTerrainOctaves;
            if (f32(_e85) >= _e87) {
                break;
            }
            let _e89 = p_2;
            let _e90 = dr_watchcache_frag_terrainValue(drTex0, drSampler0, _e89);
            n = _e90;
            let _e92 = n;
            let _e94 = n;
            let _e101 = dr_watchcache_frag_global.uTerrainRidge;
            n = mix(_e92, (1f - abs(((_e94 * 2f) - 1f))), _e101);
            let _e103 = sum;
            let _e104 = amp;
            let _e105 = n;
            sum = (_e103 + (_e104 * _e105));
            let _e108 = norm;
            let _e109 = amp;
            norm = (_e108 + _e109);
            let _e111 = p_2;
            let _e112 = dr_watchcache_frag_global.uTerrainLacunarity;
            p_2 = ((_e111 * _e112) + vec2<f32>(31.7f, 17.3f));
            let _e118 = amp;
            let _e119 = dr_watchcache_frag_global.uTerrainGain;
            amp = (_e118 * _e119);
        }
        continuing {
            let _e82 = i_1;
            i_1 = (_e82 + 1i);
        }
    }
    let _e121 = sum;
    let _e122 = norm;
    let _e130 = dr_watchcache_frag_global.uTerrainAmp;
    return ((((_e121 / max(_e122, 0.00001f)) - 0.5f) * 2f) * _e130);
}

fn dr_watchcache_frag_terrainNormalAt(drTex0: texture_2d<f32>, drSampler0: sampler, worldXZ_2: vec2<f32>, eps: f32) -> vec3<f32> {
    var worldXZ_3: vec2<f32>;
    var eps_1: f32;
    var hL: f32;
    var hR: f32;
    var hD: f32;
    var hU: f32;

    worldXZ_3 = worldXZ_2;
    eps_1 = eps;
    let _e32 = worldXZ_3;
    let _e33 = eps_1;
    let _e37 = dr_watchcache_frag_terrainHeightAt(drTex0, drSampler0, (_e32 - vec2<f32>(_e33, 0f)));
    hL = _e37;
    let _e39 = worldXZ_3;
    let _e40 = eps_1;
    let _e44 = dr_watchcache_frag_terrainHeightAt(drTex0, drSampler0, (_e39 + vec2<f32>(_e40, 0f)));
    hR = _e44;
    let _e46 = worldXZ_3;
    let _e48 = eps_1;
    let _e51 = dr_watchcache_frag_terrainHeightAt(drTex0, drSampler0, (_e46 - vec2<f32>(0f, _e48)));
    hD = _e51;
    let _e53 = worldXZ_3;
    let _e55 = eps_1;
    let _e58 = dr_watchcache_frag_terrainHeightAt(drTex0, drSampler0, (_e53 + vec2<f32>(0f, _e55)));
    hU = _e58;
    let _e60 = hL;
    let _e61 = hR;
    let _e64 = eps_1;
    let _e66 = hD;
    let _e67 = hU;
    return normalize(vec3<f32>((_e60 - _e61), (2f * _e64), (_e66 - _e67)));
}

fn dr_watchcache_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var cell_2: vec2<f32>;
    var worldXZ_4: vec2<f32>;

    let _e28 = dr_watchcache_frag_vUv_1;
    let _e29 = dr_watchcache_frag_global.uBakeSize;
    cell_2 = floor((_e28 * _e29));
    let _e33 = dr_watchcache_frag_global.uBakeOrigin;
    let _e34 = cell_2;
    let _e35 = dr_watchcache_frag_global.uBakeSpacing;
    worldXZ_4 = (_e33 + (_e34 * _e35));
    let _e39 = worldXZ_4;
    let _e40 = dr_watchcache_frag_global.uBakeEps;
    let _e41 = dr_watchcache_frag_terrainNormalAt(drTex0, drSampler0, _e39, _e40);
    let _e42 = worldXZ_4;
    let _e43 = dr_watchcache_frag_terrainHeightAt(drTex0, drSampler0, _e42);
    dr_watchcache_frag_drColor = vec4<f32>(_e41.x, _e41.y, _e41.z, _e43);
    return;
}

fn dr_watchcache_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vUv: vec2<f32>) -> dr_watchcache_frag_FragmentOutput {
    dr_watchcache_frag_vUv_1 = vUv;
    dr_watchcache_frag_main_1(drTex0, drSampler0);
    let _e35 = dr_watchcache_frag_drColor;
    return dr_watchcache_frag_FragmentOutput(_e35);
}
`}},fog:{vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uWind",type:"vec3"},{name:"uRise",type:"float"},{name:"uHover",type:"float"},{name:"uSwirl",type:"vec2"},{name:"uSizeStart",type:"float"},{name:"uSizeEnd",type:"float"},{name:"uSpin",type:"float"},{name:"uFade",type:"vec2"},{name:"uNearFade",type:"vec2"},{name:"uHasCache",type:"float"},{name:"uTerrainCacheOrigin",type:"vec2"},{name:"uTerrainCacheSpacing",type:"float"},{name:"uTerrainCacheTexel",type:"float"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uTerrainCache",type:"sampler2D",loadOnly:!0}],inputs:[{name:"aOrigin",type:"vec3"},{name:"aBirth",type:"float"},{name:"aLife",type:"float"},{name:"aSeed",type:"float"},{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vUv",type:"vec2",read:"dr_watchfog_vertResult.dr_watchfog_vert_vUv"},{name:"vAlpha",type:"float",read:"dr_watchfog_vertResult.dr_watchfog_vert_vAlpha"},{name:"vSeed",type:"float",read:"dr_watchfog_vertResult.dr_watchfog_vert_vSeed"},{name:"vGroundY",type:"float",read:"dr_watchfog_vertResult.dr_watchfog_vert_vGroundY"},{name:"vWorld",type:"vec3",read:"dr_watchfog_vertResult.dr_watchfog_vert_vWorld"}],wgsl:`fn dr_watchfog_vert(arg_uTime: f32, arg_uWind: vec3f, arg_uRise: f32, arg_uHover: f32, arg_uSwirl: vec2f, arg_uSizeStart: f32, arg_uSizeEnd: f32, arg_uSpin: f32, arg_uFade: vec2f, arg_uNearFade: vec2f, arg_uHasCache: f32, arg_uTerrainCacheOrigin: vec2f, arg_uTerrainCacheSpacing: f32, arg_uTerrainCacheTexel: f32, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, in_aOrigin: vec3f, in_aBirth: f32, in_aLife: f32, in_aSeed: f32, in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_watchfog_vert_global = dr_watchfog_vert_DrInputs(arg_uTime, arg_uWind, arg_uRise, arg_uHover, arg_uSwirl, arg_uSizeStart, arg_uSizeEnd, arg_uSpin, arg_uFade, arg_uNearFade, arg_uHasCache, arg_uTerrainCacheOrigin, arg_uTerrainCacheSpacing, arg_uTerrainCacheTexel, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_watchfog_vertResult = dr_watchfog_vert_main(drTex0, in_aOrigin, in_aBirth, in_aLife, in_aSeed, in_position, in_uv);
return dr_watchfog_vertResult.dr_watchfog_vert_gl_Position;
}
var<private> dr_watchfog_vertResult: dr_watchfog_vert_VertexOutput;
struct dr_watchfog_vert_DrInputs {
    uTime: f32,
    uWind: vec3<f32>,
    uRise: f32,
    uHover: f32,
    uSwirl: vec2<f32>,
    uSizeStart: f32,
    uSizeEnd: f32,
    uSpin: f32,
    uFade: vec2<f32>,
    uNearFade: vec2<f32>,
    uHasCache: f32,
    uTerrainCacheOrigin: vec2<f32>,
    uTerrainCacheSpacing: f32,
    uTerrainCacheTexel: f32,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_watchfog_vert_VertexOutput {
    dr_watchfog_vert_vUv: vec2<f32>,
    dr_watchfog_vert_vAlpha: f32,
    dr_watchfog_vert_vSeed: f32,
    dr_watchfog_vert_vGroundY: f32,
    dr_watchfog_vert_vWorld: vec3<f32>,
    dr_watchfog_vert_gl_Position: vec4<f32>,
}

var<private> dr_watchfog_vert_aOrigin_1: vec3<f32>;
var<private> dr_watchfog_vert_aBirth_1: f32;
var<private> dr_watchfog_vert_aLife_1: f32;
var<private> dr_watchfog_vert_aSeed_1: f32;
var<private> dr_watchfog_vert_position_1: vec3<f32>;
var<private> dr_watchfog_vert_uv_1: vec2<f32>;
var<private> dr_watchfog_vert_vUv: vec2<f32>;
var<private> dr_watchfog_vert_vAlpha: f32;
var<private> dr_watchfog_vert_vSeed: f32;
var<private> dr_watchfog_vert_vGroundY: f32;
var<private> dr_watchfog_vert_vWorld: vec3<f32>;
var<private> dr_watchfog_vert_global: dr_watchfog_vert_DrInputs;


var<private> dr_watchfog_vert_gl_Position: vec4<f32>;

fn dr_watchfog_vert_readTerrain(drTex0: texture_2d<f32>, p: vec2<f32>) -> vec4<f32> {
    var p_1: vec2<f32>;
    var s: vec2<i32>;

    p_1 = p;
    let _e50 = textureDimensions(drTex0, 0i);
    s = vec2<i32>(_e50);
    let _e53 = p_1;
    let _e54 = s;
    let _e60 = s;
    let _e66 = textureLoad(drTex0, clamp(vec2<i32>((_e53 * vec2<f32>(_e54))), vec2(0i), (_e60 - vec2(1i))), 0i);
    return _e66;
}

fn dr_watchfog_vert_groundAt(drTex0: texture_2d<f32>, xz: vec2<f32>) -> f32 {
    var xz_1: vec2<f32>;
    var cell: vec2<f32>;

    xz_1 = xz;
    let _e49 = dr_watchfog_vert_global.uHasCache;
    if (_e49 < 0.5f) {
        return 0f;
    }
    let _e53 = xz_1;
    let _e54 = dr_watchfog_vert_global.uTerrainCacheOrigin;
    let _e56 = dr_watchfog_vert_global.uTerrainCacheSpacing;
    cell = ((_e53 - _e54) / vec2(_e56));
    let _e60 = cell;
    let _e64 = dr_watchfog_vert_global.uTerrainCacheTexel;
    let _e66 = dr_watchfog_vert_readTerrain(drTex0, ((_e60 + vec2(0.5f)) * _e64));
    return _e66.w;
}

fn dr_watchfog_vert_main_1(drTex0: texture_2d<f32>) {
    var age: f32;
    var life: f32;
    var t: f32;
    var centre: vec3<f32>;
    var phase: f32;
    var w: f32;
    var size: f32;
    var spin: f32;
    var cs: f32;
    var sn: f32;
    var corner: vec2<f32>;
    var right: vec3<f32>;
    var upDir: vec3<f32>;
    var world: vec3<f32>;

    let _e47 = dr_watchfog_vert_uv_1;
    dr_watchfog_vert_vUv = _e47;
    let _e48 = dr_watchfog_vert_aSeed_1;
    dr_watchfog_vert_vSeed = _e48;
    let _e49 = dr_watchfog_vert_global.uTime;
    let _e50 = dr_watchfog_vert_aBirth_1;
    age = (_e49 - _e50);
    let _e53 = dr_watchfog_vert_aLife_1;
    life = max(_e53, 0.01f);
    let _e57 = age;
    let _e58 = life;
    t = clamp((_e57 / _e58), 0f, 1f);
    let _e64 = dr_watchfog_vert_aOrigin_1;
    let _e65 = dr_watchfog_vert_global.uWind;
    let _e66 = age;
    centre = (_e64 + (_e65 * _e66));
    let _e70 = dr_watchfog_vert_aSeed_1;
    phase = (_e70 * 43f);
    let _e74 = dr_watchfog_vert_global.uSwirl;
    let _e76 = dr_watchfog_vert_global.uTime;
    let _e79 = dr_watchfog_vert_aSeed_1;
    w = ((_e74.y * _e76) * (0.6f + (_e79 * 0.8f)));
    let _e86 = centre;
    let _e88 = w;
    let _e89 = phase;
    let _e92 = dr_watchfog_vert_global.uSwirl;
    let _e96 = t;
    centre.x = (_e86.x + ((sin((_e88 + _e89)) * _e92.x) * (0.4f + _e96)));
    let _e101 = centre;
    let _e103 = w;
    let _e106 = phase;
    let _e111 = dr_watchfog_vert_global.uSwirl;
    let _e115 = t;
    centre.z = (_e101.z + ((cos(((_e103 * 0.83f) + (_e106 * 1.7f))) * _e111.x) * (0.4f + _e115)));
    let _e120 = centre;
    let _e122 = dr_watchfog_vert_groundAt(drTex0, _e120.xz);
    let _e123 = dr_watchfog_vert_global.uHover;
    let _e125 = dr_watchfog_vert_global.uRise;
    let _e126 = age;
    centre.y = ((_e122 + _e123) + (_e125 * _e126));
    let _e129 = dr_watchfog_vert_global.uSizeStart;
    let _e130 = dr_watchfog_vert_global.uSizeEnd;
    let _e131 = t;
    size = mix(_e129, _e130, _e131);
    let _e134 = dr_watchfog_vert_global.uSpin;
    let _e135 = dr_watchfog_vert_global.uTime;
    let _e137 = dr_watchfog_vert_aSeed_1;
    let _e143 = phase;
    spin = (((_e134 * _e135) * ((_e137 * 2f) - 1f)) + _e143);
    let _e146 = spin;
    cs = cos(_e146);
    let _e149 = spin;
    sn = sin(_e149);
    let _e152 = cs;
    let _e153 = sn;
    let _e155 = sn;
    let _e156 = cs;
    let _e160 = dr_watchfog_vert_position_1;
    let _e163 = size;
    corner = ((mat2x2<f32>(vec2<f32>(_e152, -(_e153)), vec2<f32>(_e155, _e156)) * _e160.xy) * _e163);
    let _e170 = dr_watchfog_vert_global.viewMatrix[0][0];
    let _e175 = dr_watchfog_vert_global.viewMatrix[1][0];
    let _e180 = dr_watchfog_vert_global.viewMatrix[2][0];
    right = vec3<f32>(_e170, _e175, _e180);
    let _e187 = dr_watchfog_vert_global.viewMatrix[0][1];
    let _e192 = dr_watchfog_vert_global.viewMatrix[1][1];
    let _e197 = dr_watchfog_vert_global.viewMatrix[2][1];
    upDir = vec3<f32>(_e187, _e192, _e197);
    let _e200 = centre;
    let _e201 = right;
    let _e202 = corner;
    let _e206 = upDir;
    let _e207 = corner;
    world = ((_e200 + (_e201 * _e202.x)) + (_e206 * _e207.y));
    let _e212 = world;
    let _e214 = dr_watchfog_vert_groundAt(drTex0, _e212.xz);
    dr_watchfog_vert_vGroundY = _e214;
    let _e215 = world;
    dr_watchfog_vert_vWorld = _e215;
    let _e217 = dr_watchfog_vert_global.uFade;
    let _e221 = t;
    let _e225 = dr_watchfog_vert_global.uFade;
    let _e231 = t;
    dr_watchfog_vert_vAlpha = (smoothstep(0f, max(_e217.x, 0.001f), _e221) * (1f - smoothstep((1f - max(_e225.y, 0.001f)), 1f, _e231)));
    let _e235 = dr_watchfog_vert_vAlpha;
    let _e236 = dr_watchfog_vert_global.uNearFade;
    let _e238 = dr_watchfog_vert_global.uNearFade;
    let _e240 = dr_watchfog_vert_global.uNearFade;
    let _e245 = centre;
    let _e246 = dr_watchfog_vert_global.cameraPosition;
    dr_watchfog_vert_vAlpha = (_e235 * smoothstep(_e236.x, (_e238.x + max(_e240.y, 0.01f)), distance(_e245, _e246)));
    let _e251 = dr_watchfog_vert_global.projectionMatrix;
    let _e252 = dr_watchfog_vert_global.viewMatrix;
    let _e254 = world;
    dr_watchfog_vert_gl_Position = ((_e251 * _e252) * vec4<f32>(_e254.x, _e254.y, _e254.z, 1f));
    return;
}

fn dr_watchfog_vert_main(drTex0: texture_2d<f32>, aOrigin: vec3<f32>, aBirth: f32, aLife: f32, aSeed: f32, position: vec3<f32>, uv: vec2<f32>) -> dr_watchfog_vert_VertexOutput {
    dr_watchfog_vert_aOrigin_1 = aOrigin;
    dr_watchfog_vert_aBirth_1 = aBirth;
    dr_watchfog_vert_aLife_1 = aLife;
    dr_watchfog_vert_aSeed_1 = aSeed;
    dr_watchfog_vert_position_1 = position;
    dr_watchfog_vert_uv_1 = uv;
    dr_watchfog_vert_main_1(drTex0);
    let _e73 = dr_watchfog_vert_vUv;
    let _e75 = dr_watchfog_vert_vAlpha;
    let _e77 = dr_watchfog_vert_vSeed;
    let _e79 = dr_watchfog_vert_vGroundY;
    let _e81 = dr_watchfog_vert_vWorld;
    let _e83 = dr_watchfog_vert_gl_Position;
    return dr_watchfog_vert_VertexOutput(_e73, _e75, _e77, _e79, _e81, _e83);
}
`},fragment:{uniforms:[{name:"uColor",type:"vec3"},{name:"uLitColor",type:"vec3"},{name:"uLightDir",type:"vec3"},{name:"uOpacity",type:"float"},{name:"uSoftness",type:"float"},{name:"uGroundFade",type:"float"},{name:"uDetail",type:"float"},{name:"uDetailScale",type:"float"},{name:"uMoonlight",type:"float"},{name:"uMoonPower",type:"float"},{name:"uTime",type:"float"},{name:"uHasAtmosphere",type:"float"},{name:"uHazeColor",type:"vec3"},{name:"uHazeSunColor",type:"vec3"},{name:"uHazeSunDir",type:"vec3"},{name:"uHazeDensity",type:"float"},{name:"uHazeStart",type:"float"},{name:"uHazeGround",type:"float"},{name:"uHazeBase",type:"float"},{name:"uHazeFalloff",type:"float"},{name:"uHazeInscatter",type:"float"},{name:"uHazeSunPower",type:"float"},{name:"uHazeMax",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vUv",type:"vec2"},{name:"vAlpha",type:"float"},{name:"vSeed",type:"float"},{name:"vGroundY",type:"float"},{name:"vWorld",type:"vec3"}],outputs:[],wgsl:`fn dr_watchfog_frag(arg_uColor: vec3f, arg_uLitColor: vec3f, arg_uLightDir: vec3f, arg_uOpacity: f32, arg_uSoftness: f32, arg_uGroundFade: f32, arg_uDetail: f32, arg_uDetailScale: f32, arg_uMoonlight: f32, arg_uMoonPower: f32, arg_uTime: f32, arg_uHasAtmosphere: f32, arg_uHazeColor: vec3f, arg_uHazeSunColor: vec3f, arg_uHazeSunDir: vec3f, arg_uHazeDensity: f32, arg_uHazeStart: f32, arg_uHazeGround: f32, arg_uHazeBase: f32, arg_uHazeFalloff: f32, arg_uHazeInscatter: f32, arg_uHazeSunPower: f32, arg_uHazeMax: f32, arg_cameraPosition: vec3f, in_vUv: vec2f, in_vAlpha: f32, in_vSeed: f32, in_vGroundY: f32, in_vWorld: vec3f) -> vec4f {
dr_watchfog_frag_global = dr_watchfog_frag_DrInputs(arg_uColor, arg_uLitColor, arg_uLightDir, arg_uOpacity, arg_uSoftness, arg_uGroundFade, arg_uDetail, arg_uDetailScale, arg_uMoonlight, arg_uMoonPower, arg_uTime, arg_uHasAtmosphere, arg_uHazeColor, arg_uHazeSunColor, arg_uHazeSunDir, arg_uHazeDensity, arg_uHazeStart, arg_uHazeGround, arg_uHazeBase, arg_uHazeFalloff, arg_uHazeInscatter, arg_uHazeSunPower, arg_uHazeMax, arg_cameraPosition);
let drResult = dr_watchfog_frag_main(in_vUv, in_vAlpha, in_vSeed, in_vGroundY, in_vWorld);
return drResult.dr_watchfog_frag_drColor;
}
struct dr_watchfog_frag_DrInputs {
    uColor: vec3<f32>,
    uLitColor: vec3<f32>,
    uLightDir: vec3<f32>,
    uOpacity: f32,
    uSoftness: f32,
    uGroundFade: f32,
    uDetail: f32,
    uDetailScale: f32,
    uMoonlight: f32,
    uMoonPower: f32,
    uTime: f32,
    uHasAtmosphere: f32,
    uHazeColor: vec3<f32>,
    uHazeSunColor: vec3<f32>,
    uHazeSunDir: vec3<f32>,
    uHazeDensity: f32,
    uHazeStart: f32,
    uHazeGround: f32,
    uHazeBase: f32,
    uHazeFalloff: f32,
    uHazeInscatter: f32,
    uHazeSunPower: f32,
    uHazeMax: f32,
    cameraPosition: vec3<f32>,
}

struct dr_watchfog_frag_FragmentOutput {
    dr_watchfog_frag_drColor: vec4<f32>,
}

var<private> dr_watchfog_frag_vUv_1: vec2<f32>;
var<private> dr_watchfog_frag_vAlpha_1: f32;
var<private> dr_watchfog_frag_vSeed_1: f32;
var<private> dr_watchfog_frag_vGroundY_1: f32;
var<private> dr_watchfog_frag_vWorld_1: vec3<f32>;
var<private> dr_watchfog_frag_drColor: vec4<f32>;
var<private> dr_watchfog_frag_global: dr_watchfog_frag_DrInputs;

fn dr_watchfog_frag_applyAtmosphere(color: vec3<f32>, worldPos: vec3<f32>) -> vec3<f32> {
    var color_1: vec3<f32>;
    var worldPos_1: vec3<f32>;
    var toEye: vec3<f32>;
    var dist: f32;
    var travel: f32;
    var optical: f32;
    var a: f32;
    var b: f32;
    var da: f32;
    var local: f32;
    var layer: f32;
    var amount: f32;
    var view: vec3<f32>;
    var sun: f32;
    var haze: vec3<f32>;

    color_1 = color;
    worldPos_1 = worldPos;
    let _e58 = dr_watchfog_frag_global.cameraPosition;
    let _e59 = worldPos_1;
    toEye = (_e58 - _e59);
    let _e62 = toEye;
    dist = length(_e62);
    let _e65 = dist;
    let _e66 = dr_watchfog_frag_global.uHazeStart;
    travel = max((_e65 - _e66), 0f);
    let _e71 = travel;
    if (_e71 <= 0f) {
        let _e74 = color_1;
        return _e74;
    }
    let _e75 = dr_watchfog_frag_global.uHazeDensity;
    let _e76 = travel;
    optical = (_e75 * _e76);
    let _e79 = dr_watchfog_frag_global.uHazeGround;
    if (_e79 > 0f) {
        {
            let _e82 = dr_watchfog_frag_global.cameraPosition;
            let _e84 = dr_watchfog_frag_global.uHazeBase;
            let _e86 = dr_watchfog_frag_global.uHazeFalloff;
            a = clamp(((_e82.y - _e84) / _e86), -4f, 24f);
            let _e93 = worldPos_1;
            let _e95 = dr_watchfog_frag_global.uHazeBase;
            let _e97 = dr_watchfog_frag_global.uHazeFalloff;
            b = clamp(((_e93.y - _e95) / _e97), -4f, 24f);
            let _e104 = a;
            let _e105 = b;
            da = (_e104 - _e105);
            let _e108 = da;
            if (abs(_e108) > 0.001f) {
                let _e112 = b;
                let _e115 = a;
                let _e119 = da;
                local = ((exp(-(_e112)) - exp(-(_e115))) / _e119);
            } else {
                let _e123 = a;
                let _e124 = b;
                local = exp((-0.5f * (_e123 + _e124)));
            }
            let _e129 = local;
            layer = _e129;
            let _e131 = optical;
            let _e132 = dr_watchfog_frag_global.uHazeGround;
            let _e133 = travel;
            let _e135 = layer;
            optical = (_e131 + ((_e132 * _e133) * clamp(_e135, 0f, 8f)));
        }
    }
    let _e142 = optical;
    let _e149 = dr_watchfog_frag_global.uHazeMax;
    amount = (clamp((1f - exp(-(_e142))), 0f, 1f) * _e149);
    let _e152 = amount;
    if (_e152 <= 0f) {
        let _e155 = color_1;
        return _e155;
    }
    let _e156 = toEye;
    let _e158 = dist;
    view = (-(_e156) / vec3(max(_e158, 0.0001f)));
    let _e164 = view;
    let _e165 = dr_watchfog_frag_global.uHazeSunDir;
    sun = clamp(dot(_e164, _e165), 0f, 1f);
    let _e171 = dr_watchfog_frag_global.uHazeColor;
    let _e172 = dr_watchfog_frag_global.uHazeSunColor;
    let _e173 = sun;
    let _e174 = dr_watchfog_frag_global.uHazeSunPower;
    let _e176 = dr_watchfog_frag_global.uHazeInscatter;
    haze = mix(_e171, _e172, vec3((pow(_e173, _e174) * _e176)));
    let _e181 = color_1;
    let _e182 = haze;
    let _e183 = amount;
    return mix(_e181, _e182, vec3(_e183));
}

fn dr_watchfog_frag_fogHash(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var p3_: vec3<f32>;

    p_1 = p;
    let _e56 = p_1;
    p3_ = fract((vec3<f32>(_e56.xyx) * 0.1031f));
    let _e63 = p3_;
    let _e64 = p3_;
    let _e65 = p3_;
    p3_ = (_e63 + vec3(dot(_e64, (_e65.yzx + vec3(33.33f)))));
    let _e73 = p3_;
    let _e75 = p3_;
    let _e78 = p3_;
    return fract(((_e73.x + _e75.y) * _e78.z));
}

fn dr_watchfog_frag_fogValue(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_3 = p_2;
    let _e56 = p_3;
    i = floor(_e56);
    let _e59 = p_3;
    f = fract(_e59);
    let _e62 = f;
    let _e63 = f;
    let _e67 = f;
    u = ((_e62 * _e63) * (vec2(3f) - (2f * _e67)));
    let _e73 = i;
    let _e74 = dr_watchfog_frag_fogHash(_e73);
    let _e75 = i;
    let _e80 = dr_watchfog_frag_fogHash((_e75 + vec2<f32>(1f, 0f)));
    let _e81 = u;
    let _e84 = i;
    let _e89 = dr_watchfog_frag_fogHash((_e84 + vec2<f32>(0f, 1f)));
    let _e90 = i;
    let _e95 = dr_watchfog_frag_fogHash((_e90 + vec2<f32>(1f, 1f)));
    let _e96 = u;
    let _e99 = u;
    return mix(mix(_e74, _e80, _e81.x), mix(_e89, _e95, _e96.x), _e99.y);
}

fn dr_watchfog_frag_main_1() {
    var d: vec2<f32>;
    var r: f32;
    var mask: f32;
    var q: vec2<f32>;
    var n: f32;
    var clearance: f32;
    var alpha: f32;
    var view_1: vec3<f32>;
    var toward: f32;
    var color_2: vec3<f32>;

    let _e54 = dr_watchfog_frag_vUv_1;
    d = (_e54 - vec2(0.5f));
    let _e59 = d;
    r = (length(_e59) * 2f);
    let _e64 = r;
    if (_e64 > 1f) {
        discard;
    }
    let _e69 = dr_watchfog_frag_global.uSoftness;
    let _e74 = r;
    mask = smoothstep(1f, (1f - clamp(_e69, 0.02f, 1f)), _e74);
    let _e77 = dr_watchfog_frag_global.uDetail;
    if (_e77 > 0f) {
        {
            let _e80 = dr_watchfog_frag_vUv_1;
            let _e81 = dr_watchfog_frag_global.uDetailScale;
            let _e83 = dr_watchfog_frag_vSeed_1;
            q = ((_e80 * _e81) + vec2((_e83 * 37f)));
            let _e89 = q;
            let _e90 = dr_watchfog_frag_global.uTime;
            q = (_e89 + ((_e90 * 0.02f) * vec2<f32>(1f, 0.7f)));
            let _e98 = q;
            let _e99 = dr_watchfog_frag_fogValue(_e98);
            let _e102 = q;
            let _e108 = dr_watchfog_frag_fogValue(((_e102 * 2.7f) + vec2(5.1f)));
            n = ((_e99 * 0.65f) + (_e108 * 0.35f));
            let _e113 = mask;
            let _e115 = n;
            let _e118 = dr_watchfog_frag_global.uDetail;
            mask = (_e113 * mix(1f, (_e115 * 1.6f), clamp(_e118, 0f, 1f)));
        }
    }
    let _e125 = dr_watchfog_frag_global.uGroundFade;
    let _e128 = dr_watchfog_frag_vWorld_1;
    let _e130 = dr_watchfog_frag_vGroundY_1;
    clearance = smoothstep(0f, max(_e125, 0.01f), (_e128.y - _e130));
    let _e134 = mask;
    let _e135 = dr_watchfog_frag_vAlpha_1;
    let _e137 = clearance;
    let _e139 = dr_watchfog_frag_global.uOpacity;
    alpha = (((_e134 * _e135) * _e137) * _e139);
    let _e142 = alpha;
    if (_e142 <= 0.002f) {
        discard;
    }
    let _e145 = dr_watchfog_frag_vWorld_1;
    let _e146 = dr_watchfog_frag_global.cameraPosition;
    view_1 = normalize((_e145 - _e146));
    let _e150 = view_1;
    let _e151 = dr_watchfog_frag_global.uLightDir;
    toward = clamp(dot(_e150, _e151), 0f, 1f);
    let _e157 = dr_watchfog_frag_global.uColor;
    let _e158 = dr_watchfog_frag_global.uLitColor;
    let _e159 = toward;
    let _e160 = dr_watchfog_frag_global.uMoonPower;
    let _e162 = dr_watchfog_frag_global.uMoonlight;
    color_2 = mix(_e157, _e158, vec3((pow(_e159, _e160) * _e162)));
    let _e167 = dr_watchfog_frag_global.uHasAtmosphere;
    if (_e167 > 0.5f) {
        let _e170 = color_2;
        let _e171 = dr_watchfog_frag_vWorld_1;
        let _e172 = dr_watchfog_frag_applyAtmosphere(_e170, _e171);
        color_2 = _e172;
    }
    let _e173 = color_2;
    let _e174 = alpha;
    dr_watchfog_frag_drColor = vec4<f32>(_e173.x, _e173.y, _e173.z, clamp(_e174, 0f, 1f));
    return;
}

fn dr_watchfog_frag_main(vUv: vec2<f32>, vAlpha: f32, vSeed: f32, vGroundY: f32, vWorld: vec3<f32>) -> dr_watchfog_frag_FragmentOutput {
    dr_watchfog_frag_vUv_1 = vUv;
    dr_watchfog_frag_vAlpha_1 = vAlpha;
    dr_watchfog_frag_vSeed_1 = vSeed;
    dr_watchfog_frag_vGroundY_1 = vGroundY;
    dr_watchfog_frag_vWorld_1 = vWorld;
    dr_watchfog_frag_main_1();
    let _e71 = dr_watchfog_frag_drColor;
    return dr_watchfog_frag_FragmentOutput(_e71);
}
`}},floor:{uniforms:[{name:"drBase",type:"vec3"},{name:"drRough",type:"float"},{name:"uFloorTint",type:"vec3"},{name:"uTexTint",type:"float"},{name:"uSheen",type:"float"},{name:"uPool",type:"float"},{name:"uFloorCenter",type:"vec2"}],textures:[],inputs:[{name:"vGroundWorld",type:"vec3"}],outputs:[],wgsl:`fn dr_watchFloor_frag(arg_drBase: vec3f, arg_drRough: f32, arg_uFloorTint: vec3f, arg_uTexTint: f32, arg_uSheen: f32, arg_uPool: f32, arg_uFloorCenter: vec2f, in_vGroundWorld: vec3f) -> vec4f {
dr_watchFloor_frag_global = dr_watchFloor_frag_DrInputs(arg_drBase, arg_drRough, arg_uFloorTint, arg_uTexTint, arg_uSheen, arg_uPool, arg_uFloorCenter);
let drResult = dr_watchFloor_frag_main(in_vGroundWorld);
return drResult.dr_watchFloor_frag_drColor;
}
struct dr_watchFloor_frag_DrInputs {
    drBase: vec3<f32>,
    drRough: f32,
    uFloorTint: vec3<f32>,
    uTexTint: f32,
    uSheen: f32,
    uPool: f32,
    uFloorCenter: vec2<f32>,
}

struct dr_watchFloor_frag_FragmentOutput {
    dr_watchFloor_frag_drColor: vec4<f32>,
}

var<private> dr_watchFloor_frag_vGroundWorld_1: vec3<f32>;
var<private> dr_watchFloor_frag_drColor: vec4<f32>;
var<private> dr_watchFloor_frag_global: dr_watchFloor_frag_DrInputs;

fn dr_watchFloor_frag_mod289v3_(x: vec3<f32>) -> vec3<f32> {
    var x_1: vec3<f32>;

    x_1 = x;
    let _e18 = x_1;
    let _e19 = x_1;
    return (_e18 - (floor((_e19 * 0.0034602077f)) * 289f));
}

fn dr_watchFloor_frag_mod289v4_(x_2: vec4<f32>) -> vec4<f32> {
    var x_3: vec4<f32>;

    x_3 = x_2;
    let _e18 = x_3;
    let _e19 = x_3;
    return (_e18 - (floor((_e19 * 0.0034602077f)) * 289f));
}

fn dr_watchFloor_frag_permute289_(x_4: vec4<f32>) -> vec4<f32> {
    var x_5: vec4<f32>;

    x_5 = x_4;
    let _e18 = x_5;
    let _e24 = x_5;
    let _e26 = dr_watchFloor_frag_mod289v4_((((_e18 * 34f) + vec4(1f)) * _e24));
    return _e26;
}

fn dr_watchFloor_frag_taylorInvSqrt4_(r: vec4<f32>) -> vec4<f32> {
    var r_1: vec4<f32>;

    r_1 = r;
    let _e20 = r_1;
    return (vec4(1.7928429f) - (0.85373473f * _e20));
}

fn dr_watchFloor_frag_snoise(v: vec3<f32>) -> f32 {
    var v_1: vec3<f32>;
    var C: vec2<f32> = vec2<f32>(0.16666667f, 0.33333334f);
    var D: vec4<f32> = vec4<f32>(0f, 0.5f, 1f, 2f);
    var i: vec3<f32>;
    var x0_: vec3<f32>;
    var g: vec3<f32>;
    var l: vec3<f32>;
    var i1_: vec3<f32>;
    var i2_: vec3<f32>;
    var x1_: vec3<f32>;
    var x2_: vec3<f32>;
    var x3_: vec3<f32>;
    var p: vec4<f32>;
    var n: f32 = 0.14285715f;
    var ns: vec3<f32>;
    var j: vec4<f32>;
    var x_6: vec4<f32>;
    var y: vec4<f32>;
    var x_7: vec4<f32>;
    var y_1: vec4<f32>;
    var h: vec4<f32>;
    var b0_: vec4<f32>;
    var b1_: vec4<f32>;
    var s0_: vec4<f32>;
    var s1_: vec4<f32>;
    var sh: vec4<f32>;
    var a0_: vec4<f32>;
    var a1_: vec4<f32>;
    var p0_: vec3<f32>;
    var p1_: vec3<f32>;
    var p2_: vec3<f32>;
    var p3_: vec3<f32>;
    var norm: vec4<f32>;
    var m: vec4<f32>;

    v_1 = v;
    let _e32 = v_1;
    let _e33 = v_1;
    let _e34 = C;
    i = floor((_e32 + vec3(dot(_e33, _e34.yyy))));
    let _e41 = v_1;
    let _e42 = i;
    let _e44 = i;
    let _e45 = C;
    x0_ = ((_e41 - _e42) + vec3(dot(_e44, _e45.xxx)));
    let _e51 = x0_;
    let _e53 = x0_;
    g = step(_e51.yzx, _e53.xyz);
    let _e58 = g;
    l = (vec3(1f) - _e58);
    let _e62 = g;
    let _e64 = l;
    i1_ = min(_e62.xyz, _e64.zxy);
    let _e68 = g;
    let _e70 = l;
    i2_ = max(_e68.xyz, _e70.zxy);
    let _e74 = x0_;
    let _e75 = i1_;
    let _e77 = C;
    x1_ = ((_e74 - _e75) + _e77.xxx);
    let _e81 = x0_;
    let _e82 = i2_;
    let _e84 = C;
    x2_ = ((_e81 - _e82) + _e84.yyy);
    let _e88 = x0_;
    let _e89 = D;
    x3_ = (_e88 - _e89.yyy);
    let _e93 = i;
    let _e94 = dr_watchFloor_frag_mod289v3_(_e93);
    i = _e94;
    let _e95 = i;
    let _e98 = i1_;
    let _e100 = i2_;
    let _e106 = dr_watchFloor_frag_permute289_((vec4(_e95.z) + vec4<f32>(0f, _e98.z, _e100.z, 1f)));
    let _e107 = i;
    let _e112 = i1_;
    let _e114 = i2_;
    let _e119 = dr_watchFloor_frag_permute289_(((_e106 + vec4(_e107.y)) + vec4<f32>(0f, _e112.y, _e114.y, 1f)));
    let _e120 = i;
    let _e125 = i1_;
    let _e127 = i2_;
    let _e132 = dr_watchFloor_frag_permute289_(((_e119 + vec4(_e120.x)) + vec4<f32>(0f, _e125.x, _e127.x, 1f)));
    p = _e132;
    let _e136 = n;
    let _e137 = D;
    let _e140 = D;
    ns = ((_e136 * _e137.wyz) - _e140.xzx);
    let _e144 = p;
    let _e146 = p;
    let _e147 = ns;
    let _e150 = ns;
    j = (_e144 - (49f * floor(((_e146 * _e147.z) * _e150.z))));
    let _e157 = j;
    let _e158 = ns;
    x_6 = floor((_e157 * _e158.z));
    let _e163 = j;
    let _e165 = x_6;
    y = floor((_e163 - (7f * _e165)));
    let _e170 = x_6;
    let _e171 = ns;
    let _e174 = ns;
    x_7 = ((_e170 * _e171.x) + _e174.yyyy);
    let _e178 = y;
    let _e179 = ns;
    let _e182 = ns;
    y_1 = ((_e178 * _e179.x) + _e182.yyyy);
    let _e187 = x_7;
    let _e191 = y_1;
    h = ((vec4(1f) - abs(_e187)) - abs(_e191));
    let _e195 = x_7;
    let _e196 = _e195.xy;
    let _e197 = y_1;
    let _e198 = _e197.xy;
    b0_ = vec4<f32>(_e196.x, _e196.y, _e198.x, _e198.y);
    let _e205 = x_7;
    let _e206 = _e205.zw;
    let _e207 = y_1;
    let _e208 = _e207.zw;
    b1_ = vec4<f32>(_e206.x, _e206.y, _e208.x, _e208.y);
    let _e215 = b0_;
    s0_ = ((floor(_e215) * 2f) + vec4(1f));
    let _e223 = b1_;
    s1_ = ((floor(_e223) * 2f) + vec4(1f));
    let _e231 = h;
    sh = -(step(_e231, vec4(0f)));
    let _e237 = b0_;
    let _e239 = s0_;
    let _e241 = sh;
    a0_ = (_e237.xzyw + (_e239.xzyw * _e241.xxyy));
    let _e246 = b1_;
    let _e248 = s1_;
    let _e250 = sh;
    a1_ = (_e246.xzyw + (_e248.xzyw * _e250.zzww));
    let _e255 = a0_;
    let _e256 = _e255.xy;
    let _e257 = h;
    p0_ = vec3<f32>(_e256.x, _e256.y, _e257.x);
    let _e263 = a0_;
    let _e264 = _e263.zw;
    let _e265 = h;
    p1_ = vec3<f32>(_e264.x, _e264.y, _e265.y);
    let _e271 = a1_;
    let _e272 = _e271.xy;
    let _e273 = h;
    p2_ = vec3<f32>(_e272.x, _e272.y, _e273.z);
    let _e279 = a1_;
    let _e280 = _e279.zw;
    let _e281 = h;
    p3_ = vec3<f32>(_e280.x, _e280.y, _e281.w);
    let _e287 = p0_;
    let _e288 = p0_;
    let _e290 = p1_;
    let _e291 = p1_;
    let _e293 = p2_;
    let _e294 = p2_;
    let _e296 = p3_;
    let _e297 = p3_;
    let _e300 = dr_watchFloor_frag_taylorInvSqrt4_(vec4<f32>(dot(_e287, _e288), dot(_e290, _e291), dot(_e293, _e294), dot(_e296, _e297)));
    norm = _e300;
    let _e302 = p0_;
    let _e303 = norm;
    p0_ = (_e302 * _e303.x);
    let _e306 = p1_;
    let _e307 = norm;
    p1_ = (_e306 * _e307.y);
    let _e310 = p2_;
    let _e311 = norm;
    p2_ = (_e310 * _e311.z);
    let _e314 = p3_;
    let _e315 = norm;
    p3_ = (_e314 * _e315.w);
    let _e319 = x0_;
    let _e320 = x0_;
    let _e322 = x1_;
    let _e323 = x1_;
    let _e325 = x2_;
    let _e326 = x2_;
    let _e328 = x3_;
    let _e329 = x3_;
    m = max((vec4(0.6f) - vec4<f32>(dot(_e319, _e320), dot(_e322, _e323), dot(_e325, _e326), dot(_e328, _e329))), vec4(0f));
    let _e338 = m;
    let _e339 = m;
    m = (_e338 * _e339);
    let _e342 = m;
    let _e343 = m;
    let _e345 = p0_;
    let _e346 = x0_;
    let _e348 = p1_;
    let _e349 = x1_;
    let _e351 = p2_;
    let _e352 = x2_;
    let _e354 = p3_;
    let _e355 = x3_;
    return (42f * dot((_e342 * _e343), vec4<f32>(dot(_e345, _e346), dot(_e348, _e349), dot(_e351, _e352), dot(_e354, _e355))));
}

fn dr_watchFloor_frag_fbm3_(p_1: vec3<f32>) -> f32 {
    var p_2: vec3<f32>;
    var v_2: f32 = 0f;
    var a: f32 = 0.5f;
    var i_1: i32 = 0i;

    p_2 = p_1;
    loop {
        let _e24 = i_1;
        if !((_e24 < 3i)) {
            break;
        }
        {
            let _e31 = v_2;
            let _e32 = a;
            let _e33 = p_2;
            let _e34 = dr_watchFloor_frag_snoise(_e33);
            v_2 = (_e31 + (_e32 * _e34));
            let _e37 = p_2;
            p_2 = (_e37 * 2.02f);
            let _e40 = a;
            a = (_e40 * 0.5f);
        }
        continuing {
            let _e28 = i_1;
            i_1 = (_e28 + 1i);
        }
    }
    let _e43 = v_2;
    return _e43;
}

fn dr_watchFloor_frag_main_1() {
    var diffuseColor: vec4<f32>;
    var roughnessFactor: f32;
    var wp: vec3<f32>;
    var tint: vec3<f32>;
    var tl: f32;
    var graded: vec3<f32>;
    var dist: f32;
    var pool: f32;
    var polish: f32;

    let _e16 = dr_watchFloor_frag_global.drBase;
    diffuseColor = vec4<f32>(_e16.x, _e16.y, _e16.z, 1f);
    let _e23 = dr_watchFloor_frag_global.drRough;
    roughnessFactor = _e23;
    {
        let _e25 = dr_watchFloor_frag_vGroundWorld_1;
        wp = _e25;
        let _e27 = dr_watchFloor_frag_global.uFloorTint;
        tint = _e27;
        let _e30 = tint;
        tl = max(0.0001f, dot(_e30, vec3<f32>(0.299f, 0.587f, 0.114f)));
        let _e38 = diffuseColor;
        let _e40 = tint;
        let _e41 = tl;
        graded = (_e38.xyz * (_e40 / vec3(_e41)));
        let _e46 = diffuseColor;
        let _e48 = diffuseColor;
        let _e50 = graded;
        let _e51 = dr_watchFloor_frag_global.uTexTint;
        let _e56 = mix(_e48.xyz, _e50, vec3(clamp(_e51, 0f, 1f)));
        diffuseColor.x = _e56.x;
        diffuseColor.y = _e56.y;
        diffuseColor.z = _e56.z;
        let _e63 = wp;
        let _e65 = dr_watchFloor_frag_global.uFloorCenter;
        dist = length((_e63.xz - _e65));
        let _e72 = dist;
        let _e74 = dr_watchFloor_frag_global.uPool;
        pool = mix(1f, smoothstep(40f, 5f, _e72), clamp(_e74, 0f, 1f));
        let _e80 = diffuseColor;
        let _e82 = diffuseColor;
        let _e86 = pool;
        let _e88 = (_e82.xyz * mix(0.18f, 1f, _e86));
        diffuseColor.x = _e88.x;
        diffuseColor.y = _e88.y;
        diffuseColor.z = _e88.z;
    }
    {
        let _e97 = dr_watchFloor_frag_vGroundWorld_1;
        let _e103 = dr_watchFloor_frag_fbm3_(((_e97 * 0.06f) + vec3(3f)));
        polish = smoothstep(0.3f, 0.85f, ((_e103 * 0.5f) + 0.5f));
        let _e110 = roughnessFactor;
        let _e113 = polish;
        let _e114 = dr_watchFloor_frag_global.uSheen;
        roughnessFactor = (_e110 * mix(1f, 0.45f, (_e113 * clamp(_e114, 0f, 1f))));
    }
    let _e121 = diffuseColor;
    let _e122 = _e121.xyz;
    let _e123 = roughnessFactor;
    dr_watchFloor_frag_drColor = vec4<f32>(_e122.x, _e122.y, _e122.z, _e123);
    return;
}

fn dr_watchFloor_frag_main(vGroundWorld: vec3<f32>) -> dr_watchFloor_frag_FragmentOutput {
    dr_watchFloor_frag_vGroundWorld_1 = vGroundWorld;
    dr_watchFloor_frag_main_1();
    let _e21 = dr_watchFloor_frag_drColor;
    return dr_watchFloor_frag_FragmentOutput(_e21);
}
`},bareFloor:{uniforms:[{name:"drBase",type:"vec3"},{name:"drRough",type:"float"},{name:"uFloorColor",type:"vec3"},{name:"uFloorTint",type:"vec3"},{name:"uSheen",type:"float"},{name:"uPool",type:"float"},{name:"uFloorCenter",type:"vec2"}],textures:[],inputs:[{name:"vGroundWorld",type:"vec3"}],outputs:[],wgsl:`fn dr_watchBareFloor_frag(arg_drBase: vec3f, arg_drRough: f32, arg_uFloorColor: vec3f, arg_uFloorTint: vec3f, arg_uSheen: f32, arg_uPool: f32, arg_uFloorCenter: vec2f, in_vGroundWorld: vec3f) -> vec4f {
dr_watchBareFloor_frag_global = dr_watchBareFloor_frag_DrInputs(arg_drBase, arg_drRough, arg_uFloorColor, arg_uFloorTint, arg_uSheen, arg_uPool, arg_uFloorCenter);
let drResult = dr_watchBareFloor_frag_main(in_vGroundWorld);
return drResult.dr_watchBareFloor_frag_drColor;
}
struct dr_watchBareFloor_frag_DrInputs {
    drBase: vec3<f32>,
    drRough: f32,
    uFloorColor: vec3<f32>,
    uFloorTint: vec3<f32>,
    uSheen: f32,
    uPool: f32,
    uFloorCenter: vec2<f32>,
}

struct dr_watchBareFloor_frag_FragmentOutput {
    dr_watchBareFloor_frag_drColor: vec4<f32>,
}

var<private> dr_watchBareFloor_frag_vGroundWorld_1: vec3<f32>;
var<private> dr_watchBareFloor_frag_drColor: vec4<f32>;
var<private> dr_watchBareFloor_frag_global: dr_watchBareFloor_frag_DrInputs;

fn dr_watchBareFloor_frag_mod289v3_(x: vec3<f32>) -> vec3<f32> {
    var x_1: vec3<f32>;

    x_1 = x;
    let _e18 = x_1;
    let _e19 = x_1;
    return (_e18 - (floor((_e19 * 0.0034602077f)) * 289f));
}

fn dr_watchBareFloor_frag_mod289v4_(x_2: vec4<f32>) -> vec4<f32> {
    var x_3: vec4<f32>;

    x_3 = x_2;
    let _e18 = x_3;
    let _e19 = x_3;
    return (_e18 - (floor((_e19 * 0.0034602077f)) * 289f));
}

fn dr_watchBareFloor_frag_permute289_(x_4: vec4<f32>) -> vec4<f32> {
    var x_5: vec4<f32>;

    x_5 = x_4;
    let _e18 = x_5;
    let _e24 = x_5;
    let _e26 = dr_watchBareFloor_frag_mod289v4_((((_e18 * 34f) + vec4(1f)) * _e24));
    return _e26;
}

fn dr_watchBareFloor_frag_taylorInvSqrt4_(r: vec4<f32>) -> vec4<f32> {
    var r_1: vec4<f32>;

    r_1 = r;
    let _e20 = r_1;
    return (vec4(1.7928429f) - (0.85373473f * _e20));
}

fn dr_watchBareFloor_frag_snoise(v: vec3<f32>) -> f32 {
    var v_1: vec3<f32>;
    var C: vec2<f32> = vec2<f32>(0.16666667f, 0.33333334f);
    var D: vec4<f32> = vec4<f32>(0f, 0.5f, 1f, 2f);
    var i: vec3<f32>;
    var x0_: vec3<f32>;
    var g: vec3<f32>;
    var l: vec3<f32>;
    var i1_: vec3<f32>;
    var i2_: vec3<f32>;
    var x1_: vec3<f32>;
    var x2_: vec3<f32>;
    var x3_: vec3<f32>;
    var p: vec4<f32>;
    var n: f32 = 0.14285715f;
    var ns: vec3<f32>;
    var j: vec4<f32>;
    var x_6: vec4<f32>;
    var y: vec4<f32>;
    var x_7: vec4<f32>;
    var y_1: vec4<f32>;
    var h: vec4<f32>;
    var b0_: vec4<f32>;
    var b1_: vec4<f32>;
    var s0_: vec4<f32>;
    var s1_: vec4<f32>;
    var sh: vec4<f32>;
    var a0_: vec4<f32>;
    var a1_: vec4<f32>;
    var p0_: vec3<f32>;
    var p1_: vec3<f32>;
    var p2_: vec3<f32>;
    var p3_: vec3<f32>;
    var norm: vec4<f32>;
    var m: vec4<f32>;

    v_1 = v;
    let _e32 = v_1;
    let _e33 = v_1;
    let _e34 = C;
    i = floor((_e32 + vec3(dot(_e33, _e34.yyy))));
    let _e41 = v_1;
    let _e42 = i;
    let _e44 = i;
    let _e45 = C;
    x0_ = ((_e41 - _e42) + vec3(dot(_e44, _e45.xxx)));
    let _e51 = x0_;
    let _e53 = x0_;
    g = step(_e51.yzx, _e53.xyz);
    let _e58 = g;
    l = (vec3(1f) - _e58);
    let _e62 = g;
    let _e64 = l;
    i1_ = min(_e62.xyz, _e64.zxy);
    let _e68 = g;
    let _e70 = l;
    i2_ = max(_e68.xyz, _e70.zxy);
    let _e74 = x0_;
    let _e75 = i1_;
    let _e77 = C;
    x1_ = ((_e74 - _e75) + _e77.xxx);
    let _e81 = x0_;
    let _e82 = i2_;
    let _e84 = C;
    x2_ = ((_e81 - _e82) + _e84.yyy);
    let _e88 = x0_;
    let _e89 = D;
    x3_ = (_e88 - _e89.yyy);
    let _e93 = i;
    let _e94 = dr_watchBareFloor_frag_mod289v3_(_e93);
    i = _e94;
    let _e95 = i;
    let _e98 = i1_;
    let _e100 = i2_;
    let _e106 = dr_watchBareFloor_frag_permute289_((vec4(_e95.z) + vec4<f32>(0f, _e98.z, _e100.z, 1f)));
    let _e107 = i;
    let _e112 = i1_;
    let _e114 = i2_;
    let _e119 = dr_watchBareFloor_frag_permute289_(((_e106 + vec4(_e107.y)) + vec4<f32>(0f, _e112.y, _e114.y, 1f)));
    let _e120 = i;
    let _e125 = i1_;
    let _e127 = i2_;
    let _e132 = dr_watchBareFloor_frag_permute289_(((_e119 + vec4(_e120.x)) + vec4<f32>(0f, _e125.x, _e127.x, 1f)));
    p = _e132;
    let _e136 = n;
    let _e137 = D;
    let _e140 = D;
    ns = ((_e136 * _e137.wyz) - _e140.xzx);
    let _e144 = p;
    let _e146 = p;
    let _e147 = ns;
    let _e150 = ns;
    j = (_e144 - (49f * floor(((_e146 * _e147.z) * _e150.z))));
    let _e157 = j;
    let _e158 = ns;
    x_6 = floor((_e157 * _e158.z));
    let _e163 = j;
    let _e165 = x_6;
    y = floor((_e163 - (7f * _e165)));
    let _e170 = x_6;
    let _e171 = ns;
    let _e174 = ns;
    x_7 = ((_e170 * _e171.x) + _e174.yyyy);
    let _e178 = y;
    let _e179 = ns;
    let _e182 = ns;
    y_1 = ((_e178 * _e179.x) + _e182.yyyy);
    let _e187 = x_7;
    let _e191 = y_1;
    h = ((vec4(1f) - abs(_e187)) - abs(_e191));
    let _e195 = x_7;
    let _e196 = _e195.xy;
    let _e197 = y_1;
    let _e198 = _e197.xy;
    b0_ = vec4<f32>(_e196.x, _e196.y, _e198.x, _e198.y);
    let _e205 = x_7;
    let _e206 = _e205.zw;
    let _e207 = y_1;
    let _e208 = _e207.zw;
    b1_ = vec4<f32>(_e206.x, _e206.y, _e208.x, _e208.y);
    let _e215 = b0_;
    s0_ = ((floor(_e215) * 2f) + vec4(1f));
    let _e223 = b1_;
    s1_ = ((floor(_e223) * 2f) + vec4(1f));
    let _e231 = h;
    sh = -(step(_e231, vec4(0f)));
    let _e237 = b0_;
    let _e239 = s0_;
    let _e241 = sh;
    a0_ = (_e237.xzyw + (_e239.xzyw * _e241.xxyy));
    let _e246 = b1_;
    let _e248 = s1_;
    let _e250 = sh;
    a1_ = (_e246.xzyw + (_e248.xzyw * _e250.zzww));
    let _e255 = a0_;
    let _e256 = _e255.xy;
    let _e257 = h;
    p0_ = vec3<f32>(_e256.x, _e256.y, _e257.x);
    let _e263 = a0_;
    let _e264 = _e263.zw;
    let _e265 = h;
    p1_ = vec3<f32>(_e264.x, _e264.y, _e265.y);
    let _e271 = a1_;
    let _e272 = _e271.xy;
    let _e273 = h;
    p2_ = vec3<f32>(_e272.x, _e272.y, _e273.z);
    let _e279 = a1_;
    let _e280 = _e279.zw;
    let _e281 = h;
    p3_ = vec3<f32>(_e280.x, _e280.y, _e281.w);
    let _e287 = p0_;
    let _e288 = p0_;
    let _e290 = p1_;
    let _e291 = p1_;
    let _e293 = p2_;
    let _e294 = p2_;
    let _e296 = p3_;
    let _e297 = p3_;
    let _e300 = dr_watchBareFloor_frag_taylorInvSqrt4_(vec4<f32>(dot(_e287, _e288), dot(_e290, _e291), dot(_e293, _e294), dot(_e296, _e297)));
    norm = _e300;
    let _e302 = p0_;
    let _e303 = norm;
    p0_ = (_e302 * _e303.x);
    let _e306 = p1_;
    let _e307 = norm;
    p1_ = (_e306 * _e307.y);
    let _e310 = p2_;
    let _e311 = norm;
    p2_ = (_e310 * _e311.z);
    let _e314 = p3_;
    let _e315 = norm;
    p3_ = (_e314 * _e315.w);
    let _e319 = x0_;
    let _e320 = x0_;
    let _e322 = x1_;
    let _e323 = x1_;
    let _e325 = x2_;
    let _e326 = x2_;
    let _e328 = x3_;
    let _e329 = x3_;
    m = max((vec4(0.6f) - vec4<f32>(dot(_e319, _e320), dot(_e322, _e323), dot(_e325, _e326), dot(_e328, _e329))), vec4(0f));
    let _e338 = m;
    let _e339 = m;
    m = (_e338 * _e339);
    let _e342 = m;
    let _e343 = m;
    let _e345 = p0_;
    let _e346 = x0_;
    let _e348 = p1_;
    let _e349 = x1_;
    let _e351 = p2_;
    let _e352 = x2_;
    let _e354 = p3_;
    let _e355 = x3_;
    return (42f * dot((_e342 * _e343), vec4<f32>(dot(_e345, _e346), dot(_e348, _e349), dot(_e351, _e352), dot(_e354, _e355))));
}

fn dr_watchBareFloor_frag_snoise01_(p_1: vec3<f32>) -> f32 {
    var p_2: vec3<f32>;

    p_2 = p_1;
    let _e18 = p_2;
    let _e19 = dr_watchBareFloor_frag_snoise(_e18);
    return ((_e19 * 0.5f) + 0.5f);
}

fn dr_watchBareFloor_frag_fbm3_(p_3: vec3<f32>) -> f32 {
    var p_4: vec3<f32>;
    var v_2: f32 = 0f;
    var a: f32 = 0.5f;
    var i_1: i32 = 0i;

    p_4 = p_3;
    loop {
        let _e24 = i_1;
        if !((_e24 < 3i)) {
            break;
        }
        {
            let _e31 = v_2;
            let _e32 = a;
            let _e33 = p_4;
            let _e34 = dr_watchBareFloor_frag_snoise(_e33);
            v_2 = (_e31 + (_e32 * _e34));
            let _e37 = p_4;
            p_4 = (_e37 * 2.02f);
            let _e40 = a;
            a = (_e40 * 0.5f);
        }
        continuing {
            let _e28 = i_1;
            i_1 = (_e28 + 1i);
        }
    }
    let _e43 = v_2;
    return _e43;
}

fn dr_watchBareFloor_frag_main_1() {
    var diffuseColor: vec4<f32>;
    var roughnessFactor: f32;
    var wp: vec3<f32>;
    var macro_: f32;
    var tintMask: f32;
    var base: vec3<f32>;
    var dist: f32;
    var pool: f32;
    var polish: f32;

    let _e16 = dr_watchBareFloor_frag_global.drBase;
    diffuseColor = vec4<f32>(_e16.x, _e16.y, _e16.z, 1f);
    let _e23 = dr_watchBareFloor_frag_global.drRough;
    roughnessFactor = _e23;
    {
        let _e25 = dr_watchBareFloor_frag_vGroundWorld_1;
        wp = _e25;
        let _e27 = wp;
        let _e30 = dr_watchBareFloor_frag_fbm3_((_e27 * 0.018f));
        macro_ = _e30;
        let _e35 = macro_;
        tintMask = smoothstep(-0.5f, 0.6f, _e35);
        let _e38 = dr_watchBareFloor_frag_global.uFloorColor;
        let _e39 = dr_watchBareFloor_frag_global.uFloorTint;
        let _e40 = tintMask;
        base = mix(_e38, _e39, vec3((_e40 * 0.5f)));
        let _e46 = base;
        let _e48 = wp;
        let _e54 = dr_watchBareFloor_frag_fbm3_(((_e48 * 0.09f) + vec3(11f)));
        base = (_e46 * (1f + (_e54 * 0.05f)));
        let _e59 = base;
        let _e61 = wp;
        let _e64 = dr_watchBareFloor_frag_snoise01_((_e61 * 0.7f));
        base = (_e59 * (1f + ((_e64 - 0.5f) * 0.06f)));
        let _e71 = diffuseColor;
        let _e73 = diffuseColor;
        let _e75 = base;
        let _e76 = (_e73.xyz * _e75);
        diffuseColor.x = _e76.x;
        diffuseColor.y = _e76.y;
        diffuseColor.z = _e76.z;
        let _e83 = wp;
        let _e85 = dr_watchBareFloor_frag_global.uFloorCenter;
        dist = length((_e83.xz - _e85));
        let _e92 = dist;
        let _e94 = dr_watchBareFloor_frag_global.uPool;
        pool = mix(1f, smoothstep(40f, 5f, _e92), clamp(_e94, 0f, 1f));
        let _e100 = diffuseColor;
        let _e102 = diffuseColor;
        let _e106 = pool;
        let _e108 = (_e102.xyz * mix(0.18f, 1f, _e106));
        diffuseColor.x = _e108.x;
        diffuseColor.y = _e108.y;
        diffuseColor.z = _e108.z;
    }
    {
        let _e117 = dr_watchBareFloor_frag_vGroundWorld_1;
        let _e123 = dr_watchBareFloor_frag_fbm3_(((_e117 * 0.06f) + vec3(3f)));
        polish = smoothstep(0.3f, 0.85f, ((_e123 * 0.5f) + 0.5f));
        let _e130 = roughnessFactor;
        let _e133 = polish;
        let _e134 = dr_watchBareFloor_frag_global.uSheen;
        roughnessFactor = (_e130 * mix(1f, 0.45f, (_e133 * clamp(_e134, 0f, 1f))));
    }
    let _e141 = diffuseColor;
    let _e142 = _e141.xyz;
    let _e143 = roughnessFactor;
    dr_watchBareFloor_frag_drColor = vec4<f32>(_e142.x, _e142.y, _e142.z, _e143);
    return;
}

fn dr_watchBareFloor_frag_main(vGroundWorld: vec3<f32>) -> dr_watchBareFloor_frag_FragmentOutput {
    dr_watchBareFloor_frag_vGroundWorld_1 = vGroundWorld;
    dr_watchBareFloor_frag_main_1();
    let _e21 = dr_watchBareFloor_frag_drColor;
    return dr_watchBareFloor_frag_FragmentOutput(_e21);
}
`},haze:{uniforms:[{name:"uHazeColor",type:"vec3"},{name:"uHazeSunColor",type:"vec3"},{name:"uHazeSunDir",type:"vec3"},{name:"uHazeDensity",type:"float"},{name:"uHazeStart",type:"float"},{name:"uHazeGround",type:"float"},{name:"uHazeBase",type:"float"},{name:"uHazeFalloff",type:"float"},{name:"uHazeInscatter",type:"float"},{name:"uHazeSunPower",type:"float"},{name:"uHazeMax",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vRadiance",type:"vec3"},{name:"vSurface",type:"vec3"}],outputs:[],wgsl:`fn dr_watchHaze_frag(arg_uHazeColor: vec3f, arg_uHazeSunColor: vec3f, arg_uHazeSunDir: vec3f, arg_uHazeDensity: f32, arg_uHazeStart: f32, arg_uHazeGround: f32, arg_uHazeBase: f32, arg_uHazeFalloff: f32, arg_uHazeInscatter: f32, arg_uHazeSunPower: f32, arg_uHazeMax: f32, arg_cameraPosition: vec3f, in_vRadiance: vec3f, in_vSurface: vec3f) -> vec4f {
dr_watchHaze_frag_global = dr_watchHaze_frag_DrInputs(arg_uHazeColor, arg_uHazeSunColor, arg_uHazeSunDir, arg_uHazeDensity, arg_uHazeStart, arg_uHazeGround, arg_uHazeBase, arg_uHazeFalloff, arg_uHazeInscatter, arg_uHazeSunPower, arg_uHazeMax, arg_cameraPosition);
let drResult = dr_watchHaze_frag_main(in_vRadiance, in_vSurface);
return drResult.dr_watchHaze_frag_drColor;
}
struct dr_watchHaze_frag_DrInputs {
    uHazeColor: vec3<f32>,
    uHazeSunColor: vec3<f32>,
    uHazeSunDir: vec3<f32>,
    uHazeDensity: f32,
    uHazeStart: f32,
    uHazeGround: f32,
    uHazeBase: f32,
    uHazeFalloff: f32,
    uHazeInscatter: f32,
    uHazeSunPower: f32,
    uHazeMax: f32,
    cameraPosition: vec3<f32>,
}

struct dr_watchHaze_frag_FragmentOutput {
    dr_watchHaze_frag_drColor: vec4<f32>,
}

var<private> dr_watchHaze_frag_vRadiance_1: vec3<f32>;
var<private> dr_watchHaze_frag_vSurface_1: vec3<f32>;
var<private> dr_watchHaze_frag_drColor: vec4<f32>;
var<private> dr_watchHaze_frag_global: dr_watchHaze_frag_DrInputs;

fn dr_watchHaze_frag_applyAtmosphere(color: vec3<f32>, worldPos: vec3<f32>) -> vec3<f32> {
    var color_1: vec3<f32>;
    var worldPos_1: vec3<f32>;
    var toEye: vec3<f32>;
    var dist: f32;
    var travel: f32;
    var optical: f32;
    var a: f32;
    var b: f32;
    var da: f32;
    var local: f32;
    var layer: f32;
    var amount: f32;
    var view: vec3<f32>;
    var sun: f32;
    var haze: vec3<f32>;

    color_1 = color;
    worldPos_1 = worldPos;
    let _e31 = dr_watchHaze_frag_global.cameraPosition;
    let _e32 = worldPos_1;
    toEye = (_e31 - _e32);
    let _e35 = toEye;
    dist = length(_e35);
    let _e38 = dist;
    let _e39 = dr_watchHaze_frag_global.uHazeStart;
    travel = max((_e38 - _e39), 0f);
    let _e44 = travel;
    if (_e44 <= 0f) {
        let _e47 = color_1;
        return _e47;
    }
    let _e48 = dr_watchHaze_frag_global.uHazeDensity;
    let _e49 = travel;
    optical = (_e48 * _e49);
    let _e52 = dr_watchHaze_frag_global.uHazeGround;
    if (_e52 > 0f) {
        {
            let _e55 = dr_watchHaze_frag_global.cameraPosition;
            let _e57 = dr_watchHaze_frag_global.uHazeBase;
            let _e59 = dr_watchHaze_frag_global.uHazeFalloff;
            a = clamp(((_e55.y - _e57) / _e59), -4f, 24f);
            let _e66 = worldPos_1;
            let _e68 = dr_watchHaze_frag_global.uHazeBase;
            let _e70 = dr_watchHaze_frag_global.uHazeFalloff;
            b = clamp(((_e66.y - _e68) / _e70), -4f, 24f);
            let _e77 = a;
            let _e78 = b;
            da = (_e77 - _e78);
            let _e81 = da;
            if (abs(_e81) > 0.001f) {
                let _e85 = b;
                let _e88 = a;
                let _e92 = da;
                local = ((exp(-(_e85)) - exp(-(_e88))) / _e92);
            } else {
                let _e96 = a;
                let _e97 = b;
                local = exp((-0.5f * (_e96 + _e97)));
            }
            let _e102 = local;
            layer = _e102;
            let _e104 = optical;
            let _e105 = dr_watchHaze_frag_global.uHazeGround;
            let _e106 = travel;
            let _e108 = layer;
            optical = (_e104 + ((_e105 * _e106) * clamp(_e108, 0f, 8f)));
        }
    }
    let _e115 = optical;
    let _e122 = dr_watchHaze_frag_global.uHazeMax;
    amount = (clamp((1f - exp(-(_e115))), 0f, 1f) * _e122);
    let _e125 = amount;
    if (_e125 <= 0f) {
        let _e128 = color_1;
        return _e128;
    }
    let _e129 = toEye;
    let _e131 = dist;
    view = (-(_e129) / vec3(max(_e131, 0.0001f)));
    let _e137 = view;
    let _e138 = dr_watchHaze_frag_global.uHazeSunDir;
    sun = clamp(dot(_e137, _e138), 0f, 1f);
    let _e144 = dr_watchHaze_frag_global.uHazeColor;
    let _e145 = dr_watchHaze_frag_global.uHazeSunColor;
    let _e146 = sun;
    let _e147 = dr_watchHaze_frag_global.uHazeSunPower;
    let _e149 = dr_watchHaze_frag_global.uHazeInscatter;
    haze = mix(_e144, _e145, vec3((pow(_e146, _e147) * _e149)));
    let _e154 = color_1;
    let _e155 = haze;
    let _e156 = amount;
    return mix(_e154, _e155, vec3(_e156));
}

fn dr_watchHaze_frag_main_1() {
    let _e27 = dr_watchHaze_frag_vRadiance_1;
    let _e28 = dr_watchHaze_frag_vSurface_1;
    let _e29 = dr_watchHaze_frag_applyAtmosphere(_e27, _e28);
    dr_watchHaze_frag_drColor = vec4<f32>(_e29.x, _e29.y, _e29.z, 1f);
    return;
}

fn dr_watchHaze_frag_main(vRadiance: vec3<f32>, vSurface: vec3<f32>) -> dr_watchHaze_frag_FragmentOutput {
    dr_watchHaze_frag_vRadiance_1 = vRadiance;
    dr_watchHaze_frag_vSurface_1 = vSurface;
    dr_watchHaze_frag_main_1();
    let _e35 = dr_watchHaze_frag_drColor;
    return dr_watchHaze_frag_FragmentOutput(_e35);
}
`},litter:{uniforms:[{name:"uAtlasInset",type:"float"},{name:"uTime",type:"float"},{name:"uSize",type:"float"},{name:"uHover",type:"float"},{name:"uFlight",type:"float"},{name:"uDrag",type:"float"},{name:"uSwirl",type:"float"},{name:"uSwirlSpeed",type:"float"},{name:"uSpin",type:"float"},{name:"uFade",type:"vec2"},{name:"uRustle",type:"float"},{name:"uGust",type:"vec3"},{name:"uTerrainCacheOrigin",type:"vec2"},{name:"uTerrainCacheSpacing",type:"float"},{name:"uTerrainCacheTexel",type:"float"},{name:"uHasCache",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uTerrainCache",type:"sampler2D",loadOnly:!0}],inputs:[{name:"aRest",type:"vec4"},{name:"aKick",type:"vec4"},{name:"aStyle",type:"vec2"},{name:"position",type:"vec3"},{name:"normal",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"drAtlas",type:"vec2",read:"dr_watchlitter_vertResult.dr_watchlitter_vert_drAtlas"},{name:"vLeafCut",type:"float",read:"dr_watchlitter_vertResult.dr_watchlitter_vert_vLeafCut"},{name:"vLeafNormal",type:"vec3",read:"dr_watchlitter_vertResult.dr_watchlitter_vert_vLeafNormal"},{name:"vLeafWorld",type:"vec3",read:"dr_watchlitter_vertResult.dr_watchlitter_vert_vLeafWorld"}],wgsl:`fn dr_watchlitter_vert(arg_uAtlasInset: f32, arg_uTime: f32, arg_uSize: f32, arg_uHover: f32, arg_uFlight: f32, arg_uDrag: f32, arg_uSwirl: f32, arg_uSwirlSpeed: f32, arg_uSpin: f32, arg_uFade: vec2f, arg_uRustle: f32, arg_uGust: vec3f, arg_uTerrainCacheOrigin: vec2f, arg_uTerrainCacheSpacing: f32, arg_uTerrainCacheTexel: f32, arg_uHasCache: f32, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, in_aRest: vec4f, in_aKick: vec4f, in_aStyle: vec2f, in_position: vec3f, in_normal: vec3f, in_uv: vec2f) -> vec4f {
dr_watchlitter_vert_global = dr_watchlitter_vert_DrInputs(arg_uAtlasInset, arg_uTime, arg_uSize, arg_uHover, arg_uFlight, arg_uDrag, arg_uSwirl, arg_uSwirlSpeed, arg_uSpin, arg_uFade, arg_uRustle, arg_uGust, arg_uTerrainCacheOrigin, arg_uTerrainCacheSpacing, arg_uTerrainCacheTexel, arg_uHasCache, arg_cameraPosition);
dr_watchlitter_vertResult = dr_watchlitter_vert_main(drTex0, in_aRest, in_aKick, in_aStyle, in_position, in_normal, in_uv);
return dr_watchlitter_vertResult.dr_watchlitter_vert_gl_Position;
}
var<private> dr_watchlitter_vertResult: dr_watchlitter_vert_VertexOutput;
struct dr_watchlitter_vert_DrInputs {
    uAtlasInset: f32,
    uTime: f32,
    uSize: f32,
    uHover: f32,
    uFlight: f32,
    uDrag: f32,
    uSwirl: f32,
    uSwirlSpeed: f32,
    uSpin: f32,
    uFade: vec2<f32>,
    uRustle: f32,
    uGust: vec3<f32>,
    uTerrainCacheOrigin: vec2<f32>,
    uTerrainCacheSpacing: f32,
    uTerrainCacheTexel: f32,
    uHasCache: f32,
    cameraPosition: vec3<f32>,
}

struct dr_watchlitter_vert_LeafPlacement {
    centre: vec3<f32>,
    tangent: vec3<f32>,
    bitangent: vec3<f32>,
    normal: vec3<f32>,
    size: f32,
    cut: f32,
    cell: vec2<f32>,
}

struct dr_watchlitter_vert_VertexOutput {
    dr_watchlitter_vert_drAtlas: vec2<f32>,
    dr_watchlitter_vert_vLeafCut: f32,
    dr_watchlitter_vert_vLeafNormal: vec3<f32>,
    dr_watchlitter_vert_vLeafWorld: vec3<f32>,
    dr_watchlitter_vert_gl_Position: vec4<f32>,
}

var<private> dr_watchlitter_vert_aRest_1: vec4<f32>;
var<private> dr_watchlitter_vert_aKick_1: vec4<f32>;
var<private> dr_watchlitter_vert_aStyle_1: vec2<f32>;
var<private> dr_watchlitter_vert_position_1: vec3<f32>;
var<private> dr_watchlitter_vert_normal_1: vec3<f32>;
var<private> dr_watchlitter_vert_uv_1: vec2<f32>;
var<private> dr_watchlitter_vert_drAtlas: vec2<f32>;
var<private> dr_watchlitter_vert_vLeafCut: f32;
var<private> dr_watchlitter_vert_vLeafNormal: vec3<f32>;
var<private> dr_watchlitter_vert_vLeafWorld: vec3<f32>;
var<private> dr_watchlitter_vert_global: dr_watchlitter_vert_DrInputs;


var<private> dr_watchlitter_vert_gl_Position: vec4<f32>;

fn dr_watchlitter_vert_leafSpin(drTex0: texture_2d<f32>, v: vec3<f32>, axis: vec3<f32>, angle: f32) -> vec3<f32> {
    var v_1: vec3<f32>;
    var axis_1: vec3<f32>;
    var angle_1: f32;
    var c: f32;
    var s: f32;

    v_1 = v;
    axis_1 = axis;
    angle_1 = angle;
    let _e52 = angle_1;
    c = cos(_e52);
    let _e55 = angle_1;
    s = sin(_e55);
    let _e58 = v_1;
    let _e59 = c;
    let _e61 = axis_1;
    let _e62 = v_1;
    let _e64 = s;
    let _e67 = axis_1;
    let _e68 = axis_1;
    let _e69 = v_1;
    let _e72 = c;
    return (((_e58 * _e59) + (cross(_e61, _e62) * _e64)) + (_e67 * (dot(_e68, _e69) * (1f - _e72))));
}

fn dr_watchlitter_vert_readTerrain(drTex0: texture_2d<f32>, p: vec2<f32>) -> vec4<f32> {
    var p_1: vec2<f32>;
    var s_1: vec2<i32>;

    p_1 = p;
    let _e49 = textureDimensions(drTex0, 0i);
    s_1 = vec2<i32>(_e49);
    let _e52 = p_1;
    let _e53 = s_1;
    let _e59 = s_1;
    let _e65 = textureLoad(drTex0, clamp(vec2<i32>((_e52 * vec2<f32>(_e53))), vec2(0i), (_e59 - vec2(1i))), 0i);
    return _e65;
}

fn dr_watchlitter_vert_leafGround(drTex0: texture_2d<f32>, xz: vec2<f32>) -> vec4<f32> {
    var xz_1: vec2<f32>;
    var cell: vec2<f32>;
    var base: vec2<f32>;
    var f: vec2<f32>;
    var uv0_: vec2<f32>;
    var d: f32;
    var a: vec4<f32>;
    var b: vec4<f32>;
    var c_1: vec4<f32>;
    var e: vec4<f32>;

    xz_1 = xz;
    let _e48 = dr_watchlitter_vert_global.uHasCache;
    if (_e48 < 0.5f) {
        return vec4<f32>(0f, 1f, 0f, 0f);
    }
    let _e56 = xz_1;
    let _e57 = dr_watchlitter_vert_global.uTerrainCacheOrigin;
    let _e59 = dr_watchlitter_vert_global.uTerrainCacheSpacing;
    cell = ((_e56 - _e57) / vec2(_e59));
    let _e63 = cell;
    base = floor(_e63);
    let _e66 = cell;
    let _e67 = base;
    f = (_e66 - _e67);
    let _e70 = base;
    let _e74 = dr_watchlitter_vert_global.uTerrainCacheTexel;
    uv0_ = ((_e70 + vec2(0.5f)) * _e74);
    let _e77 = dr_watchlitter_vert_global.uTerrainCacheTexel;
    d = _e77;
    let _e79 = uv0_;
    let _e80 = dr_watchlitter_vert_readTerrain(drTex0, _e79);
    a = _e80;
    let _e82 = uv0_;
    let _e83 = d;
    let _e87 = dr_watchlitter_vert_readTerrain(drTex0, (_e82 + vec2<f32>(_e83, 0f)));
    b = _e87;
    let _e89 = uv0_;
    let _e91 = d;
    let _e94 = dr_watchlitter_vert_readTerrain(drTex0, (_e89 + vec2<f32>(0f, _e91)));
    c_1 = _e94;
    let _e96 = uv0_;
    let _e97 = d;
    let _e98 = d;
    let _e101 = dr_watchlitter_vert_readTerrain(drTex0, (_e96 + vec2<f32>(_e97, _e98)));
    e = _e101;
    let _e103 = a;
    let _e104 = b;
    let _e105 = f;
    let _e109 = c_1;
    let _e110 = e;
    let _e111 = f;
    let _e115 = f;
    return mix(mix(_e103, _e104, vec4(_e105.x)), mix(_e109, _e110, vec4(_e111.x)), vec4(_e115.y));
}

fn dr_watchlitter_vert_leafPlace(drTex0: texture_2d<f32>) -> dr_watchlitter_vert_LeafPlacement {
    var leaf: dr_watchlitter_vert_LeafPlacement;
    var flight: f32;
    var t: f32;
    var u: f32;
    var settle: f32;
    var phase: f32;
    var k: f32;
    var travel: vec2<f32>;
    var perp: vec2<f32>;
    var plen: f32;
    var local: vec2<f32>;
    var xz_2: vec2<f32>;
    var field: vec4<f32>;
    var arc: f32;
    var n: vec3<f32>;
    var ref_: vec3<f32>;
    var f_1: vec3<f32>;
    var flen: f32;
    var local_1: vec3<f32>;
    var b_1: vec3<f32>;
    var g1_: f32;
    var g2_: f32;
    var quiver: f32;
    var shiver: f32;
    var hinge: f32;
    var spin: f32;
    var axis_2: vec3<f32>;

    let _e48 = dr_watchlitter_vert_aStyle_1;
    let _e55 = dr_watchlitter_vert_aStyle_1;
    leaf.cell = vec2<f32>((_e48.x - (floor((_e48.x / 3f)) * 3f)), floor((_e55.x / 3f)));
    let _e61 = dr_watchlitter_vert_global.uFlight;
    flight = max(_e61, 0.05f);
    let _e65 = dr_watchlitter_vert_global.uTime;
    let _e66 = dr_watchlitter_vert_aKick_1;
    let _e71 = flight;
    t = min(max((_e65 - _e66.w), 0f), _e71);
    let _e74 = t;
    let _e75 = flight;
    u = (_e74 / _e75);
    let _e79 = u;
    settle = (1f - _e79);
    let _e82 = dr_watchlitter_vert_aStyle_1;
    let _e86 = dr_watchlitter_vert_aKick_1;
    phase = ((_e82.y * 43f) + (_e86.w * 0.7f));
    let _e92 = dr_watchlitter_vert_global.uDrag;
    k = max(_e92, 0.05f);
    let _e96 = dr_watchlitter_vert_aKick_1;
    let _e99 = k;
    let _e101 = t;
    let _e105 = k;
    travel = (_e96.xy * ((1f - exp((-(_e99) * _e101))) / _e105));
    let _e109 = dr_watchlitter_vert_aKick_1;
    let _e112 = dr_watchlitter_vert_aKick_1;
    perp = vec2<f32>(-(_e109.y), _e112.x);
    let _e116 = perp;
    plen = length(_e116);
    let _e119 = plen;
    if (_e119 > 0.0001f) {
        let _e122 = perp;
        let _e123 = plen;
        local = (_e122 / vec2(_e123));
    } else {
        local = vec2<f32>(1f, 0f);
    }
    let _e130 = local;
    perp = _e130;
    let _e131 = travel;
    let _e132 = perp;
    let _e133 = dr_watchlitter_vert_global.uSwirlSpeed;
    let _e134 = t;
    let _e137 = dr_watchlitter_vert_aStyle_1;
    let _e143 = phase;
    let _e146 = dr_watchlitter_vert_global.uSwirl;
    let _e148 = settle;
    let _e150 = settle;
    travel = (_e131 + (_e132 * (((sin((((_e133 * _e134) * (2f + (_e137.y * 3f))) + _e143)) * _e146) * _e148) * _e150)));
    let _e154 = dr_watchlitter_vert_aRest_1;
    let _e156 = travel;
    xz_2 = (_e154.xy + _e156);
    let _e159 = xz_2;
    let _e160 = dr_watchlitter_vert_leafGround(drTex0, _e159);
    field = _e160;
    let _e162 = dr_watchlitter_vert_aKick_1;
    let _e165 = u;
    arc = (_e162.z * sin((3.1415927f * pow(_e165, 0.65f))));
    let _e173 = xz_2;
    let _e175 = field;
    let _e177 = dr_watchlitter_vert_global.uHover;
    let _e179 = arc;
    let _e181 = xz_2;
    leaf.centre = vec3<f32>(_e173.x, ((_e175.w + _e177) + _e179), _e181.y);
    let _e184 = field;
    n = normalize(_e184.xyz);
    let _e188 = dr_watchlitter_vert_aRest_1;
    let _e192 = dr_watchlitter_vert_aRest_1;
    ref_ = vec3<f32>(cos(_e188.z), 0f, sin(_e192.z));
    let _e197 = ref_;
    let _e198 = n;
    let _e199 = ref_;
    let _e200 = n;
    f_1 = (_e197 - (_e198 * dot(_e199, _e200)));
    let _e205 = f_1;
    flen = length(_e205);
    let _e208 = flen;
    if (_e208 > 0.0001f) {
        let _e211 = f_1;
        let _e212 = flen;
        local_1 = (_e211 / vec3(_e212));
    } else {
        let _e215 = n;
        local_1 = normalize(cross(_e215, vec3<f32>(0f, 0f, 1f)));
    }
    let _e223 = local_1;
    f_1 = _e223;
    let _e224 = n;
    let _e225 = f_1;
    b_1 = cross(_e224, _e225);
    let _e228 = dr_watchlitter_vert_global.uTime;
    let _e229 = dr_watchlitter_vert_global.uGust;
    let _e232 = xz_2;
    let _e233 = dr_watchlitter_vert_global.uGust;
    let _e235 = dr_watchlitter_vert_global.uGust;
    let _e242 = phase;
    g1_ = sin((((_e228 * _e229.x) + dot(_e232, vec2<f32>(_e233.y, (_e235.y * 0.83f)))) + _e242));
    let _e246 = dr_watchlitter_vert_global.uTime;
    let _e247 = dr_watchlitter_vert_global.uGust;
    let _e252 = xz_2;
    let _e253 = dr_watchlitter_vert_global.uGust;
    let _e257 = dr_watchlitter_vert_global.uGust;
    let _e262 = phase;
    g2_ = sin(((((_e246 * _e247.x) * 0.77f) - dot(_e252, vec2<f32>((_e253.y * 1.31f), _e257.y))) + (_e262 * 1.7f)));
    let _e268 = dr_watchlitter_vert_global.uRustle;
    let _e269 = dr_watchlitter_vert_global.uGust;
    let _e274 = dr_watchlitter_vert_aStyle_1;
    quiver = ((_e268 * _e269.z) * (0.35f + (0.65f * _e274.y)));
    let _e280 = g2_;
    let _e281 = quiver;
    shiver = ((_e280 * _e281) * 0.5f);
    let _e286 = f_1;
    let _e287 = n;
    let _e288 = shiver;
    let _e289 = dr_watchlitter_vert_leafSpin(drTex0, _e286, _e287, _e288);
    f_1 = _e289;
    let _e290 = b_1;
    let _e291 = n;
    let _e292 = shiver;
    let _e293 = dr_watchlitter_vert_leafSpin(drTex0, _e290, _e291, _e292);
    b_1 = _e293;
    let _e294 = g1_;
    let _e295 = quiver;
    hinge = (_e294 * _e295);
    let _e298 = f_1;
    let _e299 = b_1;
    let _e300 = hinge;
    let _e301 = dr_watchlitter_vert_leafSpin(drTex0, _e298, _e299, _e300);
    f_1 = _e301;
    let _e302 = n;
    let _e303 = b_1;
    let _e304 = hinge;
    let _e305 = dr_watchlitter_vert_leafSpin(drTex0, _e302, _e303, _e304);
    n = _e305;
    let _e306 = dr_watchlitter_vert_global.uSpin;
    let _e307 = t;
    let _e309 = settle;
    spin = ((_e306 * _e307) * _e309);
    let _e312 = phase;
    let _e317 = phase;
    axis_2 = normalize(vec3<f32>(sin((_e312 * 1.7f)), 0.62f, cos(_e317)));
    let _e322 = f_1;
    let _e323 = axis_2;
    let _e324 = spin;
    let _e325 = dr_watchlitter_vert_leafSpin(drTex0, _e322, _e323, _e324);
    f_1 = _e325;
    let _e326 = b_1;
    let _e327 = axis_2;
    let _e328 = spin;
    let _e329 = dr_watchlitter_vert_leafSpin(drTex0, _e326, _e327, _e328);
    b_1 = _e329;
    let _e330 = n;
    let _e331 = axis_2;
    let _e332 = spin;
    let _e333 = dr_watchlitter_vert_leafSpin(drTex0, _e330, _e331, _e332);
    n = _e333;
    let _e335 = f_1;
    leaf.tangent = _e335;
    let _e337 = b_1;
    leaf.bitangent = _e337;
    let _e339 = n;
    leaf.normal = _e339;
    let _e341 = dr_watchlitter_vert_aRest_1;
    let _e343 = dr_watchlitter_vert_global.uSize;
    leaf.size = (_e341.w * _e343);
    let _e346 = dr_watchlitter_vert_global.uFade;
    let _e348 = dr_watchlitter_vert_global.uFade;
    let _e350 = leaf;
    let _e352 = dr_watchlitter_vert_global.cameraPosition;
    leaf.cut = smoothstep(_e346.x, _e348.y, distance(_e350.centre, _e352));
    let _e355 = leaf;
    return _e355;
}

fn dr_watchlitter_vert_main_1(drTex0: texture_2d<f32>) {
    var leaf_1: dr_watchlitter_vert_LeafPlacement;
    var vMapUv: vec2<f32>;
    var leafSpan: f32;
    var leafBase: vec2<f32>;
    var objectNormal: vec3<f32>;
    var transformed: vec3<f32>;

    let _e46 = dr_watchlitter_vert_leafPlace(drTex0);
    leaf_1 = _e46;
    let _e48 = leaf_1;
    dr_watchlitter_vert_vLeafCut = _e48.cut;
    let _e50 = leaf_1;
    dr_watchlitter_vert_vLeafNormal = _e50.normal;
    let _e52 = dr_watchlitter_vert_uv_1;
    vMapUv = _e52;
    {
        let _e56 = dr_watchlitter_vert_global.uAtlasInset;
        leafSpan = ((1f - (2f * _e56)) / 3f);
        let _e62 = leaf_1;
        let _e64 = dr_watchlitter_vert_global.uAtlasInset;
        leafBase = ((_e62.cell + vec2(_e64)) / vec2(3f));
        let _e71 = leafBase;
        let _e72 = vMapUv;
        let _e73 = leafSpan;
        vMapUv = (_e71 + (_e72 * _e73));
    }
    let _e76 = leaf_1;
    objectNormal = _e76.normal;
    let _e79 = leaf_1;
    let _e81 = leaf_1;
    let _e83 = dr_watchlitter_vert_position_1;
    let _e86 = leaf_1;
    let _e88 = dr_watchlitter_vert_position_1;
    let _e92 = leaf_1;
    transformed = (_e79.centre + (((_e81.tangent * _e83.x) + (_e86.bitangent * _e88.y)) * _e92.size));
    let _e97 = transformed;
    dr_watchlitter_vert_vLeafWorld = _e97;
    let _e98 = vMapUv;
    dr_watchlitter_vert_drAtlas = _e98;
    let _e100 = transformed;
    dr_watchlitter_vert_gl_Position = vec4<f32>(_e100.x, _e100.y, _e100.z, 1f);
    return;
}

fn dr_watchlitter_vert_main(drTex0: texture_2d<f32>, aRest: vec4<f32>, aKick: vec4<f32>, aStyle: vec2<f32>, position: vec3<f32>, normal: vec3<f32>, uv: vec2<f32>) -> dr_watchlitter_vert_VertexOutput {
    dr_watchlitter_vert_aRest_1 = aRest;
    dr_watchlitter_vert_aKick_1 = aKick;
    dr_watchlitter_vert_aStyle_1 = aStyle;
    dr_watchlitter_vert_position_1 = position;
    dr_watchlitter_vert_normal_1 = normal;
    dr_watchlitter_vert_uv_1 = uv;
    dr_watchlitter_vert_main_1(drTex0);
    let _e71 = dr_watchlitter_vert_drAtlas;
    let _e73 = dr_watchlitter_vert_vLeafCut;
    let _e75 = dr_watchlitter_vert_vLeafNormal;
    let _e77 = dr_watchlitter_vert_vLeafWorld;
    let _e79 = dr_watchlitter_vert_gl_Position;
    return dr_watchlitter_vert_VertexOutput(_e71, _e73, _e75, _e77, _e79);
}
`},drift:{uniforms:[{name:"uAtlasInset",type:"float"},{name:"uTime",type:"float"},{name:"uSize",type:"float"},{name:"uWind",type:"vec2"},{name:"uFall",type:"float"},{name:"uFlutter",type:"float"},{name:"uFlutterSpeed",type:"float"},{name:"uTumble",type:"float"},{name:"uYawDrift",type:"float"},{name:"uHover",type:"float"},{name:"uSettle",type:"float"},{name:"uFade",type:"vec2"},{name:"uNear",type:"vec2"},{name:"uBorn",type:"float"},{name:"uDying",type:"float"},{name:"uGust",type:"vec3"},{name:"uTerrainCacheOrigin",type:"vec2"},{name:"uTerrainCacheSpacing",type:"float"},{name:"uTerrainCacheTexel",type:"float"},{name:"uHasCache",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uTerrainCache",type:"sampler2D",loadOnly:!0}],inputs:[{name:"aOrigin",type:"vec4"},{name:"aStyle",type:"vec4"},{name:"position",type:"vec3"},{name:"normal",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"drAtlas",type:"vec2",read:"dr_watchdrift_vertResult.dr_watchdrift_vert_drAtlas"},{name:"vLeafCut",type:"float",read:"dr_watchdrift_vertResult.dr_watchdrift_vert_vLeafCut"},{name:"vLeafNormal",type:"vec3",read:"dr_watchdrift_vertResult.dr_watchdrift_vert_vLeafNormal"},{name:"vLeafWorld",type:"vec3",read:"dr_watchdrift_vertResult.dr_watchdrift_vert_vLeafWorld"}],wgsl:`fn dr_watchdrift_vert(arg_uAtlasInset: f32, arg_uTime: f32, arg_uSize: f32, arg_uWind: vec2f, arg_uFall: f32, arg_uFlutter: f32, arg_uFlutterSpeed: f32, arg_uTumble: f32, arg_uYawDrift: f32, arg_uHover: f32, arg_uSettle: f32, arg_uFade: vec2f, arg_uNear: vec2f, arg_uBorn: f32, arg_uDying: f32, arg_uGust: vec3f, arg_uTerrainCacheOrigin: vec2f, arg_uTerrainCacheSpacing: f32, arg_uTerrainCacheTexel: f32, arg_uHasCache: f32, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, in_aOrigin: vec4f, in_aStyle: vec4f, in_position: vec3f, in_normal: vec3f, in_uv: vec2f) -> vec4f {
dr_watchdrift_vert_global = dr_watchdrift_vert_DrInputs(arg_uAtlasInset, arg_uTime, arg_uSize, arg_uWind, arg_uFall, arg_uFlutter, arg_uFlutterSpeed, arg_uTumble, arg_uYawDrift, arg_uHover, arg_uSettle, arg_uFade, arg_uNear, arg_uBorn, arg_uDying, arg_uGust, arg_uTerrainCacheOrigin, arg_uTerrainCacheSpacing, arg_uTerrainCacheTexel, arg_uHasCache, arg_cameraPosition);
dr_watchdrift_vertResult = dr_watchdrift_vert_main(drTex0, in_aOrigin, in_aStyle, in_position, in_normal, in_uv);
return dr_watchdrift_vertResult.dr_watchdrift_vert_gl_Position;
}
var<private> dr_watchdrift_vertResult: dr_watchdrift_vert_VertexOutput;
struct dr_watchdrift_vert_DrInputs {
    uAtlasInset: f32,
    uTime: f32,
    uSize: f32,
    uWind: vec2<f32>,
    uFall: f32,
    uFlutter: f32,
    uFlutterSpeed: f32,
    uTumble: f32,
    uYawDrift: f32,
    uHover: f32,
    uSettle: f32,
    uFade: vec2<f32>,
    uNear: vec2<f32>,
    uBorn: f32,
    uDying: f32,
    uGust: vec3<f32>,
    uTerrainCacheOrigin: vec2<f32>,
    uTerrainCacheSpacing: f32,
    uTerrainCacheTexel: f32,
    uHasCache: f32,
    cameraPosition: vec3<f32>,
}

struct dr_watchdrift_vert_LeafPlacement {
    centre: vec3<f32>,
    tangent: vec3<f32>,
    bitangent: vec3<f32>,
    normal: vec3<f32>,
    size: f32,
    cut: f32,
    cell: vec2<f32>,
}

struct dr_watchdrift_vert_VertexOutput {
    dr_watchdrift_vert_drAtlas: vec2<f32>,
    dr_watchdrift_vert_vLeafCut: f32,
    dr_watchdrift_vert_vLeafNormal: vec3<f32>,
    dr_watchdrift_vert_vLeafWorld: vec3<f32>,
    dr_watchdrift_vert_gl_Position: vec4<f32>,
}

var<private> dr_watchdrift_vert_aOrigin_1: vec4<f32>;
var<private> dr_watchdrift_vert_aStyle_1: vec4<f32>;
var<private> dr_watchdrift_vert_position_1: vec3<f32>;
var<private> dr_watchdrift_vert_normal_1: vec3<f32>;
var<private> dr_watchdrift_vert_uv_1: vec2<f32>;
var<private> dr_watchdrift_vert_drAtlas: vec2<f32>;
var<private> dr_watchdrift_vert_vLeafCut: f32;
var<private> dr_watchdrift_vert_vLeafNormal: vec3<f32>;
var<private> dr_watchdrift_vert_vLeafWorld: vec3<f32>;
var<private> dr_watchdrift_vert_global: dr_watchdrift_vert_DrInputs;


var<private> dr_watchdrift_vert_gl_Position: vec4<f32>;

fn dr_watchdrift_vert_leafSpin(drTex0: texture_2d<f32>, v: vec3<f32>, axis: vec3<f32>, angle: f32) -> vec3<f32> {
    var v_1: vec3<f32>;
    var axis_1: vec3<f32>;
    var angle_1: f32;
    var c: f32;
    var s: f32;

    v_1 = v;
    axis_1 = axis;
    angle_1 = angle;
    let _e59 = angle_1;
    c = cos(_e59);
    let _e62 = angle_1;
    s = sin(_e62);
    let _e65 = v_1;
    let _e66 = c;
    let _e68 = axis_1;
    let _e69 = v_1;
    let _e71 = s;
    let _e74 = axis_1;
    let _e75 = axis_1;
    let _e76 = v_1;
    let _e79 = c;
    return (((_e65 * _e66) + (cross(_e68, _e69) * _e71)) + (_e74 * (dot(_e75, _e76) * (1f - _e79))));
}

fn dr_watchdrift_vert_readTerrain(drTex0: texture_2d<f32>, p: vec2<f32>) -> vec4<f32> {
    var p_1: vec2<f32>;
    var s_1: vec2<i32>;

    p_1 = p;
    let _e56 = textureDimensions(drTex0, 0i);
    s_1 = vec2<i32>(_e56);
    let _e59 = p_1;
    let _e60 = s_1;
    let _e66 = s_1;
    let _e72 = textureLoad(drTex0, clamp(vec2<i32>((_e59 * vec2<f32>(_e60))), vec2(0i), (_e66 - vec2(1i))), 0i);
    return _e72;
}

fn dr_watchdrift_vert_leafGround(drTex0: texture_2d<f32>, xz: vec2<f32>) -> vec4<f32> {
    var xz_1: vec2<f32>;
    var cell: vec2<f32>;
    var base: vec2<f32>;
    var f: vec2<f32>;
    var uv0_: vec2<f32>;
    var d: f32;
    var a: vec4<f32>;
    var b: vec4<f32>;
    var c_1: vec4<f32>;
    var e: vec4<f32>;

    xz_1 = xz;
    let _e55 = dr_watchdrift_vert_global.uHasCache;
    if (_e55 < 0.5f) {
        return vec4<f32>(0f, 1f, 0f, 0f);
    }
    let _e63 = xz_1;
    let _e64 = dr_watchdrift_vert_global.uTerrainCacheOrigin;
    let _e66 = dr_watchdrift_vert_global.uTerrainCacheSpacing;
    cell = ((_e63 - _e64) / vec2(_e66));
    let _e70 = cell;
    base = floor(_e70);
    let _e73 = cell;
    let _e74 = base;
    f = (_e73 - _e74);
    let _e77 = base;
    let _e81 = dr_watchdrift_vert_global.uTerrainCacheTexel;
    uv0_ = ((_e77 + vec2(0.5f)) * _e81);
    let _e84 = dr_watchdrift_vert_global.uTerrainCacheTexel;
    d = _e84;
    let _e86 = uv0_;
    let _e87 = dr_watchdrift_vert_readTerrain(drTex0, _e86);
    a = _e87;
    let _e89 = uv0_;
    let _e90 = d;
    let _e94 = dr_watchdrift_vert_readTerrain(drTex0, (_e89 + vec2<f32>(_e90, 0f)));
    b = _e94;
    let _e96 = uv0_;
    let _e98 = d;
    let _e101 = dr_watchdrift_vert_readTerrain(drTex0, (_e96 + vec2<f32>(0f, _e98)));
    c_1 = _e101;
    let _e103 = uv0_;
    let _e104 = d;
    let _e105 = d;
    let _e108 = dr_watchdrift_vert_readTerrain(drTex0, (_e103 + vec2<f32>(_e104, _e105)));
    e = _e108;
    let _e110 = a;
    let _e111 = b;
    let _e112 = f;
    let _e116 = c_1;
    let _e117 = e;
    let _e118 = f;
    let _e122 = f;
    return mix(mix(_e110, _e111, vec4(_e112.x)), mix(_e116, _e117, vec4(_e118.x)), vec4(_e122.y));
}

fn dr_watchdrift_vert_leafPlace(drTex0: texture_2d<f32>) -> dr_watchdrift_vert_LeafPlacement {
    var leaf: dr_watchdrift_vert_LeafPlacement;
    var life: f32;
    var age: f32;
    var u: f32;
    var seed: f32;
    var phase: f32;
    var gust: f32;
    var centre: vec3<f32>;
    var swing: f32;
    var field: vec4<f32>;
    var floorY: f32;
    var airborne: f32;
    var up: vec3<f32>;
    var yaw: f32;
    var ref_: vec3<f32>;
    var f_1: vec3<f32>;
    var flen: f32;
    var local: vec3<f32>;
    var b_1: vec3<f32>;
    var n: vec3<f32>;
    var flip: f32;
    var dist: f32;
    var far: f32;
    var near: f32;
    var born: f32;
    var dying: f32;

    let _e55 = dr_watchdrift_vert_aStyle_1;
    let _e62 = dr_watchdrift_vert_aStyle_1;
    leaf.cell = vec2<f32>((_e55.x - (floor((_e55.x / 3f)) * 3f)), floor((_e62.x / 3f)));
    let _e68 = dr_watchdrift_vert_aStyle_1;
    life = max(_e68.w, 0.1f);
    let _e73 = dr_watchdrift_vert_global.uTime;
    let _e74 = dr_watchdrift_vert_aOrigin_1;
    age = max((_e73 - _e74.w), 0f);
    let _e80 = age;
    let _e81 = life;
    u = clamp((_e80 / _e81), 0f, 1f);
    let _e87 = dr_watchdrift_vert_aStyle_1;
    seed = _e87.y;
    let _e90 = seed;
    phase = (_e90 * 61f);
    let _e95 = dr_watchdrift_vert_global.uGust;
    let _e99 = dr_watchdrift_vert_global.uTime;
    let _e100 = dr_watchdrift_vert_global.uGust;
    let _e103 = dr_watchdrift_vert_aOrigin_1;
    let _e105 = dr_watchdrift_vert_global.uGust;
    let _e107 = dr_watchdrift_vert_global.uGust;
    let _e114 = phase;
    gust = (1f + ((_e95.z * 0.5f) * sin((((_e99 * _e100.x) + dot(_e103.xz, vec2<f32>(_e105.y, (_e107.y * 0.83f)))) + _e114))));
    let _e120 = dr_watchdrift_vert_aOrigin_1;
    centre = _e120.xyz;
    let _e123 = centre;
    let _e125 = centre;
    let _e127 = dr_watchdrift_vert_global.uWind;
    let _e128 = age;
    let _e129 = gust;
    let _e132 = (_e125.xz + (_e127 * (_e128 * _e129)));
    centre.x = _e132.x;
    centre.z = _e132.y;
    let _e138 = centre;
    let _e140 = dr_watchdrift_vert_global.uFall;
    let _e141 = age;
    let _e144 = seed;
    centre.y = (_e138.y - ((_e140 * _e141) * (0.7f + (_e144 * 0.7f))));
    let _e150 = dr_watchdrift_vert_global.uFlutterSpeed;
    let _e151 = age;
    let _e154 = seed;
    let _e159 = phase;
    swing = (((_e150 * _e151) * (0.7f + (_e154 * 0.9f))) + _e159);
    let _e163 = centre;
    let _e165 = swing;
    let _e167 = dr_watchdrift_vert_global.uFlutter;
    centre.x = (_e163.x + (sin(_e165) * _e167));
    let _e171 = centre;
    let _e173 = swing;
    let _e176 = phase;
    let _e179 = dr_watchdrift_vert_global.uFlutter;
    centre.z = (_e171.z + (cos(((_e173 * 0.83f) + _e176)) * _e179));
    let _e182 = centre;
    let _e184 = dr_watchdrift_vert_leafGround(drTex0, _e182.xz);
    field = _e184;
    let _e186 = field;
    let _e188 = dr_watchdrift_vert_global.uHover;
    floorY = (_e186.w + _e188);
    let _e192 = centre;
    let _e194 = floorY;
    centre.y = max(_e192.y, _e194);
    let _e197 = centre;
    leaf.centre = _e197;
    let _e199 = dr_watchdrift_vert_global.uSettle;
    let _e200 = centre;
    let _e202 = floorY;
    airborne = smoothstep(0f, _e199, (_e200.y - _e202));
    let _e206 = field;
    let _e213 = airborne;
    up = normalize(mix(normalize(_e206.xyz), vec3<f32>(0f, 1f, 0f), vec3(_e213)));
    let _e218 = phase;
    let _e219 = age;
    let _e220 = dr_watchdrift_vert_global.uYawDrift;
    let _e222 = seed;
    yaw = (_e218 + ((_e219 * _e220) * (_e222 - 0.5f)));
    let _e228 = yaw;
    let _e231 = yaw;
    ref_ = vec3<f32>(cos(_e228), 0f, sin(_e231));
    let _e235 = ref_;
    let _e236 = up;
    let _e237 = ref_;
    let _e238 = up;
    f_1 = (_e235 - (_e236 * dot(_e237, _e238)));
    let _e243 = f_1;
    flen = length(_e243);
    let _e246 = flen;
    if (_e246 > 0.0001f) {
        let _e249 = f_1;
        let _e250 = flen;
        local = (_e249 / vec3(_e250));
    } else {
        let _e253 = up;
        local = normalize(cross(_e253, vec3<f32>(0f, 0f, 1f)));
    }
    let _e261 = local;
    f_1 = _e261;
    let _e262 = up;
    let _e263 = f_1;
    b_1 = cross(_e262, _e263);
    let _e266 = up;
    n = _e266;
    let _e268 = swing;
    let _e269 = dr_watchdrift_vert_global.uTumble;
    let _e271 = airborne;
    flip = ((_e268 * _e269) * _e271);
    let _e274 = b_1;
    let _e275 = f_1;
    let _e276 = flip;
    let _e277 = dr_watchdrift_vert_leafSpin(drTex0, _e274, _e275, _e276);
    b_1 = _e277;
    let _e278 = n;
    let _e279 = f_1;
    let _e280 = flip;
    let _e281 = dr_watchdrift_vert_leafSpin(drTex0, _e278, _e279, _e280);
    n = _e281;
    let _e283 = f_1;
    leaf.tangent = _e283;
    let _e285 = b_1;
    leaf.bitangent = _e285;
    let _e287 = n;
    leaf.normal = _e287;
    let _e289 = dr_watchdrift_vert_aStyle_1;
    let _e291 = dr_watchdrift_vert_global.uSize;
    leaf.size = (_e289.z * _e291);
    let _e293 = centre;
    let _e294 = dr_watchdrift_vert_global.cameraPosition;
    dist = distance(_e293, _e294);
    let _e297 = dr_watchdrift_vert_global.uFade;
    let _e299 = dr_watchdrift_vert_global.uFade;
    let _e301 = dist;
    far = smoothstep(_e297.x, _e299.y, _e301);
    let _e305 = dr_watchdrift_vert_global.uNear;
    let _e307 = dr_watchdrift_vert_global.uNear;
    let _e309 = dr_watchdrift_vert_global.uNear;
    let _e312 = dist;
    near = (1f - smoothstep(_e305.x, (_e307.x + _e309.y), _e312));
    let _e318 = dr_watchdrift_vert_global.uBorn;
    let _e321 = u;
    born = (1f - smoothstep(0f, max(_e318, 0.001f), _e321));
    let _e326 = dr_watchdrift_vert_global.uDying;
    let _e331 = u;
    dying = smoothstep((1f - max(_e326, 0.001f)), 1f, _e331);
    let _e335 = far;
    let _e336 = near;
    let _e338 = born;
    let _e339 = dying;
    leaf.cut = clamp(max(max(_e335, _e336), max(_e338, _e339)), 0f, 1f);
    let _e345 = leaf;
    return _e345;
}

fn dr_watchdrift_vert_main_1(drTex0: texture_2d<f32>) {
    var leaf_1: dr_watchdrift_vert_LeafPlacement;
    var vMapUv: vec2<f32>;
    var leafSpan: f32;
    var leafBase: vec2<f32>;
    var objectNormal: vec3<f32>;
    var transformed: vec3<f32>;

    let _e53 = dr_watchdrift_vert_leafPlace(drTex0);
    leaf_1 = _e53;
    let _e55 = leaf_1;
    dr_watchdrift_vert_vLeafCut = _e55.cut;
    let _e57 = leaf_1;
    dr_watchdrift_vert_vLeafNormal = _e57.normal;
    let _e59 = dr_watchdrift_vert_uv_1;
    vMapUv = _e59;
    {
        let _e63 = dr_watchdrift_vert_global.uAtlasInset;
        leafSpan = ((1f - (2f * _e63)) / 3f);
        let _e69 = leaf_1;
        let _e71 = dr_watchdrift_vert_global.uAtlasInset;
        leafBase = ((_e69.cell + vec2(_e71)) / vec2(3f));
        let _e78 = leafBase;
        let _e79 = vMapUv;
        let _e80 = leafSpan;
        vMapUv = (_e78 + (_e79 * _e80));
    }
    let _e83 = leaf_1;
    objectNormal = _e83.normal;
    let _e86 = leaf_1;
    let _e88 = leaf_1;
    let _e90 = dr_watchdrift_vert_position_1;
    let _e93 = leaf_1;
    let _e95 = dr_watchdrift_vert_position_1;
    let _e99 = leaf_1;
    transformed = (_e86.centre + (((_e88.tangent * _e90.x) + (_e93.bitangent * _e95.y)) * _e99.size));
    let _e104 = transformed;
    dr_watchdrift_vert_vLeafWorld = _e104;
    let _e105 = vMapUv;
    dr_watchdrift_vert_drAtlas = _e105;
    let _e107 = transformed;
    dr_watchdrift_vert_gl_Position = vec4<f32>(_e107.x, _e107.y, _e107.z, 1f);
    return;
}

fn dr_watchdrift_vert_main(drTex0: texture_2d<f32>, aOrigin: vec4<f32>, aStyle: vec4<f32>, position: vec3<f32>, normal: vec3<f32>, uv: vec2<f32>) -> dr_watchdrift_vert_VertexOutput {
    dr_watchdrift_vert_aOrigin_1 = aOrigin;
    dr_watchdrift_vert_aStyle_1 = aStyle;
    dr_watchdrift_vert_position_1 = position;
    dr_watchdrift_vert_normal_1 = normal;
    dr_watchdrift_vert_uv_1 = uv;
    dr_watchdrift_vert_main_1(drTex0);
    let _e75 = dr_watchdrift_vert_drAtlas;
    let _e77 = dr_watchdrift_vert_vLeafCut;
    let _e79 = dr_watchdrift_vert_vLeafNormal;
    let _e81 = dr_watchdrift_vert_vLeafWorld;
    let _e83 = dr_watchdrift_vert_gl_Position;
    return dr_watchdrift_vert_VertexOutput(_e75, _e77, _e79, _e81, _e83);
}
`}};var ct=new WeakMap;function ut(i,e,t,r){ct.has(i)||ct.set(i,Kt(i.wgsl));let a=Qt(i,{uniforms:e},r);for(let o of i.inputs)a["in_"+o.name]=t[o.name]??Gt(o.name,o.type);return ct.get(i)(a)}function Ze(i,e){let t=er({name:"Night "+i,...de[i]},e);return tr(t,e),t}function Br(i){let e=i.material,t=new $e;t.name="Night forest floor";let r=i.cache.uniforms,a=w(r.uTerrainCacheOrigin.value),o=w(r.uTerrainCacheSpacing.value).onRenderUpdate(()=>r.uTerrainCacheSpacing.value);t.positionNode=Je(()=>{let _=jt.mul(nt(tt,1)).xz,u=Wt(_.sub(a).div(o).add(.5).floor()),f=Xt(r.uTerrainCache.value,u).onRenderUpdate(()=>r.uTerrainCache.value).toVar("watchGround");return et.assign(f.xyz),tt.add(at(0,f.w,0))})();let n=w(e.roughness).onRenderUpdate(()=>e.roughness),l=ut(e.map?de.floor:de.bareFloor,i.uniforms,{vGroundWorld:rt},{drBase:e.map?ee(e.map).rgb:w(e.color,"color"),drRough:e.roughnessMap?ee(e.roughnessMap).g.mul(n):n}).toVar("watchSoil");return t.colorNode=l.rgb,t.roughnessNode=l.a,t.metalness=0,t.normalMap=e.normalMap,t.normalScale.copy(e.normalScale),t.aoMap=e.aoMap,t}function Gr(i,e,t){let r=e.material,a=new $e({side:r.side,transparent:r.transparent}),o=de[i],n={...e.uniforms,...t.look},l=new Map(o.outputs.map(x=>[x.name,Yt(x.type,x.name)]));a.positionNode=Je(()=>{let x=ut(o,n,{}).toVar("watchLeafPosition");for(let b of o.outputs)l.get(b.name).assign(Qe(b.read,b.type));return et.assign(Qe(o.outputs.find(b=>b.name==="vLeafNormal").read,"vec3")),x.xyz})();let _=l.get("drAtlas"),u=ee(r.map,_).rgb,f=w(n.uLeafTint.value,"color"),c=u.mul(f.div(f.dot(at(.299,.587,.114)).max(1e-4)));a.colorNode=u.mix(c,w(n.uLeafTintAmount.value).onRenderUpdate(()=>n.uLeafTintAmount.value)),a.opacityNode=ee(r.alphaMap,_).g,a.alphaTestNode=l.get("vLeafCut").max(w(r.alphaTest).onRenderUpdate(()=>r.alphaTest)),a.normalNode=Ut(ee(r.normalMap,_),w(r.normalScale)),a.roughnessNode=ee(r.roughnessMap,_).g.mul(w(r.roughness).onRenderUpdate(()=>r.roughness));let h=Et.sub(l.get("vLeafWorld")).normalize(),y=h.negate().dot(w(L.uLightDir.value)).max(0).pow(w(n.uLeafBacklightPower.value).onRenderUpdate(()=>n.uLeafBacklightPower.value)),p=l.get("vLeafNormal").normalize().dot(h).abs().mul(-.6).add(1);return a.emissiveNode=a.colorNode.mul(w(n.uLeafBacklight.value,"color")).mul(y.mul(p)),a.name="Night "+i,a.metalness=0,a}async function Dn(i,e,t,r,a={}){e.throwIfAborted();let o=new Set,n={gl:i,convertCache(z){let A=Ze("cache",z);return o.add(A),A}},l=new Lt(55,1,.1,400);l.coordinateSystem=i.coordinateSystem,l.layers.enable(1);let _=new Ae(n,l),u=_.scene,f=new He,c=new se,h=new Ve(c),y=new qe,p=new Le(_,{terrain:f,atmosphere:c}),x={terrain:f,atmosphere:c,cache:p.cache},b=new Oe(x),S=new Ue({...x,environment:_});u.add(h.mesh,y.mesh,p.mesh,b.mesh,S.group);let g=qt(u,l,{samples:s.post.samples});g.renderTarget.samples=s.post.samples;let F=g.getTextureNode("output"),ve=g.updateBefore.bind(g);g.updateBefore=z=>{ve(z),t(g.renderTarget,l)};let M=s.post,me=M.enabled&&M.bloomStrength>.001?Jt(F,3*M.bloomStrength,M.bloomRadius,M.bloomThreshold):null,pe=Nt(Zt(me?nt(F.rgb.add(me.rgb),1):F,xt,Z),null,null,{type:St,minFilter:Xe,magFilter:Xe,depthBuffer:!1}),Y={uTime:w(0),uAberration:w(M.chromaticAberration),uVignette:w(M.vignette),uContrast:w(M.contrast),uSaturation:w(M.saturation),uTemperature:w(M.temperature),uLift:w(M.lift),uGain:w(M.gain),uGrain:w(M.grain),uFlashStrength:w(0),uFlashColor:w(new C)},K=new Bt(i,nr(pe,Y));K.outputColorTransform=!1;let $=rr(K,F,a);u.fogNode=ut(de.haze,c.uniforms,{vRadiance:Vt.rgb,vSurface:rt});let we=new Ht,xe=z=>{let A=z.replace(/^\.\//,""),I=ar["night-watch"].assets[A];if(!I)throw Error("Missing Night Watch asset "+A);return new URL(`scenes/combat-apps/data/${I.slice(0,20)}.${A.split(".").pop()}`,document.baseURI).href},J={loadTexture:z=>we.loadAsync(xe(z))};function j(z,A){z.material=A,o.add(A)}function R(){$.dispose();for(let z of o)z.dispose();for(let z of[S,b,p,f,y,h,_,me,g,K])z?.dispose();pe.renderTarget?.dispose(),pe.dispose(),u.clear()}try{let q=function(T,O,H){let be=f.heightAt(H.x,H.z);Q&&T>0?ne.set((H.x-I.x)/T,(H.z-I.y)/T):ne.set(0,0),I.set(H.x,H.z),Q=!0,U.set(H.x,be,H.z),f.update(),c.update(),h.discEnabled=!y.active,h.update(O),y.update(),_.setFocus(H.x,H.z,be),_.update(),p.update(O,H.x,H.z),b.update(O,U),S.update(T,O,U,ne),Y.uTime.value=O};var ht=q;let z=await Promise.allSettled([p.loadTextures(J),S.load(J,n),y.load(J),new $t().loadAsync(xe("hdri/spruit_sunrise.hdr")).then(async T=>{if(e.aborted){T.dispose();return}await _.loadEnvironment(T),L.uEnvMap.value=_.equirect})]);for(let T of z)if(T.status==="rejected")throw T.reason;e.throwIfAborted(),f.update(),p.update(0,0,0),_.update(),h.discEnabled=!y.active,h.update(0),y.update(),j(h.mesh,Ze("sky",h.material)),j(y.mesh,Ze("moon",y.material)),j(b.mesh,Ze("fog",b.material)),j(p.mesh,Br(p));let A=s.environment.keyCharacterOnly?It([_.ambient,_.hemi]):null;p.mesh.material.lightsNode=A;for(let T of["litter","drift"]){let O=S[T];O&&(j(O.mesh,Gr(T,O,S)),O.mesh.material.lightsNode=A)}let I=new d,ne=new d,U=new m,Q=!1;q(0,0,U);let ye=i.getRenderTarget();try{i.setRenderTarget(g.renderTarget),await i.compileAsync(u,l)}finally{i.setRenderTarget(ye)}return e.throwIfAborted(),{camera:l,env:_,target:g.renderTarget,dispose:R,render(T,O,H){let be=i.toneMappingExposure;try{i.toneMappingExposure=M.exposure,q(T,O,H),$.update(),K.render()}finally{i.toneMappingExposure=be}}}}catch(z){throw R(),z}}export{Dn as openNightWatch};
