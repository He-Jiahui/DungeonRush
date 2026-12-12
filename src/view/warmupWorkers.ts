import { gunzipSync } from 'three/addons/libs/fflate.module.js';
import { decodeWarmup } from '../../public/scenes/warmup-worker.js';

type ProgramTask = {kind:'wgsl'; blob:Blob};
type MaterialTask = {kind:'material'; key:string; size:number} & ({blob:Blob} | {url:string});
type TextureTask = {kind:'texture'; url:string; width:256|512};
type Task = ProgramTask | MaterialTask | TextureTask;
type Programs = {programs:Record<string,[number,number]>; stages:string[]};
type Result = Programs | Uint8Array | ImageBitmap;
interface Job {
  task:Task;
  signal?:AbortSignal;
  finish:(value?:Result, error?:Error)=>void;
}
interface Slot { worker:Worker; job?:Job; idle?:ReturnType<typeof setTimeout> }

export function warmupConcurrency(cores:number) {
  return cores <= 1 ? 0 : Math.min(3, Math.max(1, cores - 2));
}

/** One request and decode per worker, with an async fallback for restricted browsers. */
export class WarmupPool {
  private readonly slots = new Set<Slot>();
  private readonly queue:Job[] = [];

  constructor(private limit:number, private readonly create:()=>Worker) {}

  decode(task:ProgramTask):Promise<Programs>;
  decode(task:MaterialTask, signal?:AbortSignal):Promise<Uint8Array>;
  decode(task:TextureTask, signal?:AbortSignal):Promise<ImageBitmap>;
  async decode(task:Task, signal?:AbortSignal):Promise<Result> {
    signal?.throwIfAborted();
    if (this.limit) {
      const result = await new Promise<Result|undefined>((resolve,reject) => {
        const abort = () => {
          const index = this.queue.indexOf(job);
          if (index >= 0) this.queue.splice(index, 1);
          for (const slot of this.slots) if (slot.job === job) this.drop(slot);
          reject(signal!.reason);
          this.dispatch();
        };
        const job:Job = {task, signal, finish:(value,error) => {
          signal?.removeEventListener('abort',abort);
          if (error) reject(error);
          else resolve(value);
        }};
        signal?.addEventListener('abort',abort,{once:true});
        if (task.kind === 'wgsl') this.queue.unshift(job);
        else this.queue.push(job);
        this.dispatch();
      });
      if (signal?.aborted && result && 'close' in result) result.close();
      signal?.throwIfAborted();
      if (result) return result;
    }
    return decodeWarmup(task, gunzipSync, signal);
  }

  private dispatch() {
    while (this.queue.length) {
      // One scene aborts several jobs synchronously. Don't start another job from that scene.
      if (this.queue[0].signal?.aborted) {
        this.queue.shift()!.finish();
        continue;
      }
      let slot = [...this.slots].find(s=>!s.job);
      if (!slot) {
        if (this.slots.size >= this.limit) return;
        try { slot = this.open(); }
        catch { this.disable(); return; }
      }
      clearTimeout(slot.idle);
      slot.job = this.queue.shift()!;
      try { slot.worker.postMessage(slot.job.task); }
      catch { this.disable(); return; }
    }
  }

  private open():Slot {
    const worker = this.create(), slot:Slot = {worker};
    this.slots.add(slot);
    worker.onmessage = ({data}) => {
      if (!slot.job) return;
      slot.job.finish(data.result, data.error ? Error(data.error) : undefined);
      slot.job = undefined;
      slot.idle = setTimeout(()=>this.drop(slot), 10000);
      this.dispatch();
    };
    worker.onerror = event => { event.preventDefault(); this.disable(); };
    worker.onmessageerror = () => this.disable();
    return slot;
  }

  private drop(slot:Slot) {
    clearTimeout(slot.idle);
    slot.worker.onmessage = slot.worker.onerror = slot.worker.onmessageerror = null;
    slot.worker.terminate();
    this.slots.delete(slot);
  }

  private disable() {
    this.limit = 0;
    for (const slot of this.slots) {
      this.drop(slot);
      slot.job?.finish();
    }
    for (const job of this.queue.splice(0)) job.finish();
  }
}

const pool = new WarmupPool(
  typeof Worker === 'function' && typeof DecompressionStream === 'function' ? warmupConcurrency(navigator.hardwareConcurrency || 2) : 0,
  () => new Worker(new URL('scenes/warmup-worker.js',document.baseURI), {type:'module',name:'DungeonRush warmup'}),
);

export function requestMaterial(key:string, size:number, signal:AbortSignal) {
  const url = new URL(`hd/greywolf-materials/${key}.gz`,document.baseURI).href;
  return pool.decode({kind:'material',url,key,size},signal);
}

export function requestTexture(name:string, signal:AbortSignal) {
  const url = new URL(`scenes/${name}.webp`,document.baseURI).href;
  return pool.decode({kind:'texture',url,width:name.endsWith('-sky') ? 512 : 256},signal);
}

export async function decodePrograms(response:Response) {
  return pool.decode({kind:'wgsl',blob:await response.blob()});
}
