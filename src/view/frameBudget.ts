import type { Settings } from '../core/types';

export type GraphicsRecommendation = { quality: Settings['quality']; fps: 30 | 60 | 90; device: string };

type DeviceNavigator = {userAgentData?: {
  platform: string;
  getHighEntropyValues?(keys: string[]): Promise<{model?:string}>;
}};

/** Chromium can redact Android models in the UA. Consult its local model hint while the renderer opens. */
export async function readAndroidModel(nav: Navigator & DeviceNavigator):Promise<string> {
  const hints=nav.userAgentData;
  if(hints?.platform!=='Android' || !hints.getHighEntropyValues)return '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      hints.getHighEntropyValues(['model']).then(data=>typeof data.model==='string'?data.model:''),
      new Promise<string>(done=>{timer=setTimeout(()=>done(''),150);}),
    ]);
  } catch { return ''; }
  finally { clearTimeout(timer); }
}

function isAppleTablet(userAgent: string, touchPoints: number) {
  return /iPad/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints>1);
}

export function isMobileDevice(userAgent: string, touchPoints: number) {
  return isAppleTablet(userAgent,touchPoints) || /Android|iPhone|Mobile/.test(userAgent);
}

export function recommendGraphics(gpu: string, userAgent: string, cores: number, memory?: number, reportedModel='', touchPoints=0): GraphicsRecommendation {
  const androidModel = /Android[^;)]*;\s*(?:[a-z]{2}[-_][A-Z]{2};\s*)?([^;)]+?)(?:\s+Build\/[^;)]+)?[;)]/.exec(userAgent)?.[1];
  const mobile = isMobileDevice(userAgent,touchPoints);
  const model = reportedModel.trim() || (androidModel==='K'?'':androidModel) ||
    (isAppleTablet(userAgent,touchPoints)?'iPad':/iPhone/.test(userAgent)?'iPhone':'');
  const device = [model, gpu].filter(Boolean).join(' · ');
  const low = /swiftshader|llvmpipe|software|Adreno.*\b[345]\d\d\b|Mali-[TG](?:5[12]|[47]\d\d)\b/i.test(gpu)
    || (memory !== undefined && memory <= 3) || (cores > 0 && cores <= 2);
  if (low || /^(?:Pixel(?: XL| 2(?: XL)?| 3a(?: XL)?)?|SM-A0[1-5]\w*)$/i.test(model)) return { device, quality:'low', fps:30 };
  const fast = /GeForce RTX|Radeon RX (?:[67][78]\d\d|9\d{3})|Apple M[1-9]|Adreno.*\b(?:7[345]\d|8[34]\d)\b|Immortalis-G(?:715|720|925)/i.test(gpu)
    || /^SM-S(?:91[168]|92[168]|93[168])\w*$/i.test(model);
  if (fast) return { device, quality:'high', fps:mobile ? 60 : 90 };
  return { device, quality:mobile && cores <= 4 ? 'low' : 'medium', fps:mobile && cores <= 4 ? 30 : 60 };
}

/** Schedule presentations on the display clock. Input, simulation and network ticks retain their own cadence. */
export class FrameBudget {
  fps = 60;
  scale = 1;
  private deadline = 0;
  private last = 0;
  private elapsed = 0;
  private callbacks = 0;
  private headroom = 0;
  private minimumInterval = Infinity;
  private readonly idleIntervals: number[] = [];
  private displayCap?: number;

  private observeDisplay(dt: number) {
    if(dt<=0 || dt>50)return;
    this.idleIntervals.push(dt);
    if(this.idleIntervals.length<40)return;
    // A lower quartile tolerates a few missed callbacks during hub asset loading.
    this.idleIntervals.sort((a,b)=>a-b);
    const hz=1000/this.idleIntervals[10];
    this.displayCap=hz>=85?90:hz>=54?60:30;
    this.idleIntervals.length=0;
  }

  reset(fps: number) {
    this.fps = fps;
    this.scale = 1;
    this.deadline = this.last = this.elapsed = this.callbacks = this.headroom = 0;
    this.minimumInterval = Infinity;
  }

  due(now: number, ceiling: number, adaptive: boolean, idle=false, adaptiveLighting=false) {
    const dt = this.last ? now - this.last : 0;
    this.last = now;
    if(idle)this.observeDisplay(dt);
    if(adaptive && this.displayCap) {
      ceiling=Math.min(ceiling,this.displayCap);
      this.fps=Math.min(this.fps,ceiling);
    }
    if (dt > 250 || dt < 0) {
      this.deadline = this.elapsed = this.callbacks = this.headroom = 0;
      this.minimumInterval = Infinity;
    } else if (dt > 0 && adaptive) {
      this.elapsed += dt;
      this.callbacks++;
      this.minimumInterval = Math.min(this.minimumInterval, dt);
      if (this.elapsed >= 2000) {
        const mean = this.elapsed / this.callbacks;
        const budget = 1000 / this.fps;
        // Catch repeated dropped presentations before a 60 Hz desktop falls
        // to 51 Hz. Minor misses must never force the 30 Hz fallback.
        const sensitive=adaptiveLighting && this.fps===60;
        const recovery=sensitive?1.02:1.08;
        if (mean > budget * 1.18 || (sensitive && this.scale>.8 && mean > budget*1.045)) {
          this.headroom = 0;
          if (this.scale > .7) this.scale = Math.max(.7, +(this.scale - .1).toFixed(1));
          // At the desktop lighting floor a small contact burst can move a
          // sustained ~50 Hz scene across the scale-down threshold. Don't
          // halve cadence for the entire recovery window while >=45 Hz holds.
          else if (!sensitive || mean > 1000 / 45) this.fps = this.fps > 60 ? 60 : 30;
        } else if (mean < budget * recovery && ++this.headroom >= 4) {
          // A stable 60 Hz display cannot present a 90 Hz target.
          const next = this.fps === 30 ? 60 : 90;
          if (next <= ceiling && mean < 1100 / next && this.minimumInterval < 1050 / next) this.fps = next;
          else if (this.scale < 1) this.scale = Math.min(1, +(this.scale + .1).toFixed(1));
          this.headroom = 0;
        } else if (mean >= budget * recovery) this.headroom = 0;
        this.elapsed = this.callbacks = 0;
        this.minimumInterval = Infinity;
      }
    }
    if (!ceiling) return true;
    const interval = 1000 / this.fps;
    // A late callback followed by a slightly early one should not discard a
    // whole refresh. Keep the fractional deadline, including on 120/144 Hz.
    const tolerance=adaptiveLighting && this.fps===60 ? 2.5 : .5;
    if (now + tolerance < this.deadline) return false;
    this.deadline += interval;
    if (this.deadline <= now + .5) this.deadline = now + interval;
    return true;
  }
}
