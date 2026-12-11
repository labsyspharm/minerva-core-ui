import { N as NetworkTracker, R as RollingAvg, u as uint16ToFloat16 } from "./kiln-render-9g7Kp_eR.js";
import "./index-nhRV_KQ_.js";
const jsContent = 'var u=Uint8Array,T=Uint16Array,hr=Int32Array,ar=new u([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),fr=new u([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),br=new u([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),ir=function(r,e){for(var n=new T(31),a=0;a<31;++a)n[a]=e+=1<<r[a-1];for(var f=new hr(n[30]),a=1;a<30;++a)for(var v=n[a];v<n[a+1];++v)f[v]=v-n[a]<<5|a;return{b:n,r:f}},tr=ir(ar,2),or=tr.b,Ar=tr.r;or[28]=258,Ar[258]=28;for(var Fr=ir(fr,0),yr=Fr.b,P=new T(32768),t=0;t<32768;++t){var F=(t&43690)>>1|(t&21845)<<1;F=(F&52428)>>2|(F&13107)<<2,F=(F&61680)>>4|(F&3855)<<4,P[t]=((F&65280)>>8|(F&255)<<8)>>1}for(var C=(function(r,e,n){for(var a=r.length,f=0,v=new T(e);f<a;++f)r[f]&&++v[r[f]-1];var l=new T(e);for(f=1;f<e;++f)l[f]=l[f-1]+v[f-1]<<1;var h;if(n){h=new T(1<<e);var p=15-e;for(f=0;f<a;++f)if(r[f])for(var x=f<<4|r[f],b=e-r[f],i=l[r[f]-1]++<<b,o=i|(1<<b)-1;i<=o;++i)h[P[i]>>p]=x}else for(h=new T(a),f=0;f<a;++f)r[f]&&(h[f]=P[l[r[f]-1]++]>>15-r[f]);return h}),M=new u(288),t=0;t<144;++t)M[t]=8;for(var t=144;t<256;++t)M[t]=9;for(var t=256;t<280;++t)M[t]=7;for(var t=280;t<288;++t)M[t]=8;for(var vr=new u(32),t=0;t<32;++t)vr[t]=5;var pr=C(M,9,1),Ur=C(vr,5,1),Q=function(r){for(var e=r[0],n=1;n<r.length;++n)r[n]>e&&(e=r[n]);return e},g=function(r,e,n){var a=e/8|0;return(r[a]|r[a+1]<<8)>>(e&7)&n},R=function(r,e){var n=e/8|0;return(r[n]|r[n+1]<<8|r[n+2]<<16)>>(e&7)},kr=function(r){return(r+7)/8|0},Tr=function(r,e,n){return(n==null||n>r.length)&&(n=r.length),new u(r.subarray(e,n))},xr=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],w=function(r,e,n){var a=new Error(e||xr[r]);if(a.code=r,Error.captureStackTrace&&Error.captureStackTrace(a,w),!n)throw a;return a},mr=function(r,e,n,a){var f=r.length,v=0;if(!f||e.f&&!e.l)return n||new u(0);var l=!n,h=l||e.i!=2,p=e.i;l&&(n=new u(f*3));var x=function(rr){var er=n.length;if(rr>er){var nr=new u(Math.max(er*2,rr));nr.set(n),n=nr}},b=e.f||0,i=e.p||0,o=e.b||0,y=e.l,O=e.d,m=e.m,z=e.n,L=f*8;do{if(!y){b=g(r,i,1);var D=g(r,i+1,3);if(i+=3,D)if(D==1)y=pr,O=Ur,m=9,z=5;else if(D==2){var G=g(r,i,31)+257,V=g(r,i+10,15)+4,W=G+g(r,i+5,31)+1;i+=14;for(var S=new u(W),H=new u(19),c=0;c<V;++c)H[br[c]]=g(r,i+c*3,7);i+=V*3;for(var X=Q(H),ur=(1<<X)-1,cr=C(H,X,1),c=0;c<W;){var Y=cr[g(r,i,ur)];i+=Y&15;var s=Y>>4;if(s<16)S[c++]=s;else{var U=0,_=0;for(s==16?(_=3+g(r,i,3),i+=2,U=S[c-1]):s==17?(_=3+g(r,i,7),i+=3):s==18&&(_=11+g(r,i,127),i+=7);_--;)S[c++]=U}}var Z=S.subarray(0,G),A=S.subarray(G);m=Q(Z),z=Q(A),y=C(Z,m,1),O=C(A,z,1)}else w(1);else{var s=kr(i)+4,I=r[s-4]|r[s-3]<<8,q=s+I;if(q>f){p&&w(0);break}h&&x(o+I),n.set(r.subarray(s,q),o),e.b=o+=I,e.p=i=q*8,e.f=b;continue}if(i>L){p&&w(0);break}}h&&x(o+131072);for(var gr=(1<<m)-1,wr=(1<<z)-1,J=i;;J=i){var U=y[R(r,i)&gr],k=U>>4;if(i+=U&15,i>L){p&&w(0);break}if(U||w(2),k<256)n[o++]=k;else if(k==256){J=i,y=null;break}else{var $=k-254;if(k>264){var c=k-257,E=ar[c];$=g(r,i,(1<<E)-1)+or[c],i+=E}var K=O[R(r,i)&wr],N=K>>4;K||w(3),i+=K&15;var A=yr[N];if(N>3){var E=fr[N];A+=R(r,i)&(1<<E)-1,i+=E}if(i>L){p&&w(0);break}h&&x(o+131072);var j=o+$;if(o<A){var d=v-A,sr=Math.min(A,j);for(d+o<0&&w(3);o<sr;++o)n[o]=a[d+o]}for(;o<j;++o)n[o]=n[o-A]}}e.l=y,e.p=J,e.b=o,e.f=b,y&&(b=1,e.m=m,e.d=O,e.n=z)}while(!b);return o!=n.length&&l?Tr(n,0,o):n.subarray(0,o)},zr=new u(0),Sr=function(r){(r[0]!=31||r[1]!=139||r[2]!=8)&&w(6,"invalid gzip data");var e=r[3],n=10;e&4&&(n+=(r[10]|r[11]<<8)+2);for(var a=(e>>3&1)+(e>>4&1);a>0;a-=!r[n++]);return n+(e&2)},Er=function(r){var e=r.length;return(r[e-4]|r[e-3]<<8|r[e-2]<<16|r[e-1]<<24)>>>0};function Cr(r,e){var n=Sr(r);return n+8>r.length&&w(6,"invalid gzip data"),mr(r.subarray(n,-8),{i:2},new u(Er(r)),e)}var Mr=typeof TextDecoder<"u"&&new TextDecoder,Or=0;try{Mr.decode(zr,{stream:!0}),Or=1}catch{}const lr=new Float32Array(1),_r=new Uint32Array(lr.buffer);function Br(r){lr[0]=r;const e=_r[0],n=e>>31&1;let a=e>>23&255,f=e&8388607;return a===255?n<<15|31744|(f?1:0):a===0?n<<15:(a=a-127+15,a>=31?n<<15|31744:a<=0?n<<15:(f=f>>13,n<<15|a<<10|f))}let B=null;function Lr(){if(!B){B=new Uint16Array(65536);for(let r=0;r<65536;r++)B[r]=Br(r/65535)}return B}function Dr(r){const e=Lr(),n=new Uint16Array(r.length);for(let a=0;a<r.length;a++)n[a]=e[r[a]];return n}function Ir(r,e){if(e==="none")return r;const n=r.byteOffset%2===0?new Uint16Array(r.buffer,r.byteOffset,r.byteLength>>1):new Uint16Array(r.slice().buffer,0,r.byteLength>>1);if(e==="u16-to-f16")return Dr(n);const a=new Uint8Array(n.length);for(let f=0;f<n.length;f++)a[f]=n[f]>>8;return a}self.onmessage=r=>{const{id:e,data:n,conversion:a}=r.data,f=(v,l=[])=>self.postMessage(v,l);try{const v=Ir(Cr(new Uint8Array(n)),a),l=v.byteOffset===0&&v.byteLength===v.buffer.byteLength?v.buffer:v.slice().buffer;f({id:e,data:l},[l])}catch(v){f({id:e,data:null,error:v instanceof Error?v.message:"Decompression failed"})}};\n';
const blob = typeof self !== "undefined" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", jsContent], { type: "text/javascript;charset=utf-8" });
function WorkerWrapper(options) {
  let objURL;
  try {
    objURL = blob && (self.URL || self.webkitURL).createObjectURL(blob);
    if (!objURL) throw "";
    const worker = new Worker(objURL, {
      type: "module",
      name: options == null ? void 0 : options.name
    });
    worker.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(objURL);
    });
    return worker;
  } catch (e) {
    return new Worker(
      "data:text/javascript;charset=utf-8," + encodeURIComponent(jsContent),
      {
        type: "module",
        name: options == null ? void 0 : options.name
      }
    );
  }
}
class DecompressionPool {
  constructor(poolSize = navigator.hardwareConcurrency ? Math.min(navigator.hardwareConcurrency, 8) : 4) {
    this.workers = [];
    this.nextWorkerIndex = 0;
    this.requestId = 0;
    this.pendingRequests = /* @__PURE__ */ new Map();
    for (let i = 0; i < poolSize; i++) {
      const worker = new WorkerWrapper();
      worker.onmessage = (event) => {
        const { id, data, error } = event.data;
        const pending = this.pendingRequests.get(id);
        if (!pending) return;
        this.pendingRequests.delete(id);
        if (error || !data) {
          pending.reject(new Error(error || "Decompression returned null"));
        } else {
          pending.resolve(new Uint8Array(data));
        }
      };
      worker.onerror = (error) => {
        console.error("DecompressionPool worker error:", error);
      };
      this.workers.push(worker);
    }
  }
  /** Gunzip `compressedData` (transferred) and apply `conversion`. */
  decompress(compressedData, conversion) {
    return new Promise((resolve, reject) => {
      const id = this.requestId++;
      const worker = this.workers[this.nextWorkerIndex];
      this.nextWorkerIndex = (this.nextWorkerIndex + 1) % this.workers.length;
      this.pendingRequests.set(id, { resolve, reject });
      const request = {
        id,
        data: compressedData,
        conversion
      };
      worker.postMessage(request, [compressedData]);
    });
  }
  terminate() {
    for (const worker of this.workers) worker.terminate();
    this.workers = [];
    for (const p of this.pendingRequests.values())
      p.reject(new Error("Decompression pool terminated"));
    this.pendingRequests.clear();
  }
}
function convertBrick(bytes, conversion) {
  if (conversion === "none") return bytes;
  const u16 = bytes.byteOffset % 2 === 0 ? new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 1) : new Uint16Array(bytes.slice().buffer, 0, bytes.byteLength >> 1);
  if (conversion === "u16-to-f16") return uint16ToFloat16(u16);
  const out = new Uint8Array(u16.length);
  for (let i = 0; i < u16.length; i++) out[i] = u16[i] >> 8;
  return out;
}
class ShardedDataProvider {
  constructor(basePath) {
    this.rawMetadata = null;
    this.metadata = null;
    this.lodIndices = /* @__PURE__ */ new Map();
    this.networkTracker = new NetworkTracker();
    this.pool = null;
    this.targetFormat = "r16unorm";
    this.fetchAvg = new RollingAvg();
    this.assemblyAvg = new RollingAvg();
    this.basePath = basePath;
  }
  /**
   * Set the atlas texture format bricks are converted to.
   * Must be called before the first brick load.
   */
  setTargetFormat(format) {
    this.targetFormat = format;
  }
  /** How stored bricks become atlas texels. */
  conversion() {
    var _a;
    if (((_a = this.rawMetadata) == null ? void 0 : _a.format) !== "uint16") return "none";
    if (this.targetFormat === "r16float") return "u16-to-f16";
    return this.targetFormat === "r8unorm" ? "u16-to-u8" : "none";
  }
  /**
   * Initialize the provider by loading volume.json
   */
  async initialize() {
    if (this.metadata) return this.metadata;
    const response = await fetch(`${this.basePath}/volume.json`);
    if (!response.ok) {
      throw new Error(`Failed to load volume metadata: ${response.statusText}`);
    }
    this.rawMetadata = await response.json();
    this.metadata = this.convertMetadata(this.rawMetadata);
    return this.metadata;
  }
  /**
   * Convert format-specific metadata to generic VolumeMetadata
   */
  convertMetadata(raw) {
    const levels = raw.levels.map((level) => ({
      lod: level.lod,
      dimensions: level.dimensions,
      brickGrid: level.bricks,
      brickCount: level.brickCount
    }));
    return {
      name: raw.name,
      dimensions: raw.originalDimensions,
      voxelSpacing: raw.voxelSpacing,
      brickSize: raw.brickSize,
      physicalBrickSize: raw.physicalSize,
      maxLod: raw.maxLod,
      levels,
      bitDepth: raw.format === "uint16" ? 16 : 8,
      numChannels: 1
    };
  }
  /**
   * Get the loaded metadata
   */
  getMetadata() {
    if (!this.metadata) {
      throw new Error("Metadata not loaded. Call initialize() first.");
    }
    return this.metadata;
  }
  /**
   * Get brick grid for a LOD level
   */
  getBrickGrid(lod) {
    const meta = this.getMetadata();
    const level = meta.levels.find((l) => l.lod === lod);
    if (!level) {
      throw new Error(`LOD level ${lod} not found`);
    }
    return level.brickGrid;
  }
  /** The index for a LOD level (fetched once, shared by concurrent callers). */
  loadLodIndex(lod) {
    var _a;
    let index = this.lodIndices.get(lod);
    if (!index) {
      const level = (_a = this.rawMetadata) == null ? void 0 : _a.levels.find((l) => l.lod === lod);
      if (!level)
        return Promise.reject(new Error(`LOD level ${lod} not found`));
      index = fetch(`${this.basePath}/${level.indexFile}`).then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load LOD index: ${response.statusText}`);
        }
        return response.json();
      });
      index.catch(() => this.lodIndices.delete(lod));
      this.lodIndices.set(lod, index);
    }
    return index;
  }
  /** Empty when the index says the brick's max is below the threshold. */
  async isBrickEmpty(lod, bx, by, bz, maxThreshold) {
    const entry = (await this.loadLodIndex(lod)).entries[`${bx}/${by}/${bz}`];
    if (!entry) return false;
    return entry.max < (maxThreshold ?? 100);
  }
  /**
   * Load a single brick
   */
  async loadBrick(lod, bx, by, bz, _channelIndex, signal) {
    if (!this.rawMetadata) {
      throw new Error("Metadata not loaded");
    }
    const level = this.rawMetadata.levels.find((l) => l.lod === lod);
    if (!level) return null;
    if (bx < 0 || bx >= level.bricks[0] || by < 0 || by >= level.bricks[1] || bz < 0 || bz >= level.bricks[2]) {
      return null;
    }
    try {
      const index = await this.loadLodIndex(lod);
      const brickKey = `${bx}/${by}/${bz}`;
      const entry = index.entries[brickKey];
      if (!entry) {
        return null;
      }
      const url = `${this.basePath}/${level.binFile}`;
      const rangeEnd = entry.offset + entry.size - 1;
      const tFetch = performance.now();
      const response = await fetch(url, {
        headers: {
          Range: `bytes=${entry.offset}-${rangeEnd}`
        },
        signal
      });
      if (!response.ok && response.status !== 206) {
        console.warn(`Failed to fetch brick ${brickKey}: ${response.status}`);
        return null;
      }
      const buffer = await response.arrayBuffer();
      this.networkTracker.record(buffer.byteLength);
      this.fetchAvg.add(performance.now() - tFetch);
      const tAssembly = performance.now();
      const isCompressed = index.compressed ?? this.rawMetadata.compressed ?? false;
      const conversion = this.conversion();
      let out;
      if (isCompressed) {
        this.pool ?? (this.pool = new DecompressionPool());
        out = await this.pool.decompress(buffer, conversion);
      } else {
        out = convertBrick(new Uint8Array(buffer), conversion);
      }
      const sixteenBit = this.rawMetadata.format === "uint16" && conversion !== "u16-to-u8";
      const data = sixteenBit && out instanceof Uint8Array ? new Uint16Array(out.buffer, out.byteOffset, out.byteLength / 2) : out;
      this.assemblyAvg.add(performance.now() - tAssembly);
      return { data, min: entry.min, max: entry.max, avg: entry.avg };
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return null;
      console.warn(`Error loading brick lod${lod}:${bx}-${by}-${bz}:`, e);
      return null;
    }
  }
  getNetworkStats() {
    return this.networkTracker.getStats();
  }
  getPipelineTimings() {
    return {
      avgQueueMs: 0,
      // no worker queue in sharded provider
      avgFetchMs: this.fetchAvg.value,
      avgAssemblyMs: this.assemblyAvg.value,
      sampleCount: this.fetchAvg.count
    };
  }
  /**
   * Clean up resources
   */
  dispose() {
    var _a;
    this.lodIndices.clear();
    (_a = this.pool) == null ? void 0 : _a.terminate();
    this.pool = null;
  }
}
export {
  ShardedDataProvider
};
