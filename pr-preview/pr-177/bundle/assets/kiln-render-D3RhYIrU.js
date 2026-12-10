var Ru=Object.defineProperty;var da=kt=>{throw TypeError(kt)};var Nu=(kt,St,Pt)=>St in kt?Ru(kt,St,{enumerable:!0,configurable:!0,writable:!0,value:Pt}):kt[St]=Pt;var Ft=(kt,St,Pt)=>Nu(kt,typeof St!="symbol"?St+"":St,Pt),is=(kt,St,Pt)=>St.has(kt)||da("Cannot "+Pt);var gt=(kt,St,Pt)=>(is(kt,St,"read from private field"),Pt?Pt.call(kt):St.get(kt)),_t=(kt,St,Pt)=>St.has(kt)?da("Cannot add the same private member more than once"):St instanceof WeakSet?St.add(kt):St.set(kt,Pt),zt=(kt,St,Pt,ve)=>(is(kt,St,"write to private field"),ve?ve.call(kt,Pt):St.set(kt,Pt),Pt),rs=(kt,St,Pt)=>(is(kt,St,"access private method"),Pt);let ji,Xi,me,ss,pe,ui,ns,fa,ma,te,hi,pa,Gu=(async()=>{var Ze,Je,Qe,as,se,Ue,Gt,ti,ye,ei,ii,De,ri,si,ni,Fe,ai,oi,ci,na,aa,be,oa,Oe;pe=class extends Error{constructor(i){super(i.join("; ")),this.reasons=i,this.name="UnsupportedDatasetError"}};const kt="kiln-zarr-handles",St="handles",Pt="local-zarr-dir",ve="local-ims-file";async function Ki(i,t){const e=await new Promise((r,s)=>{const n=indexedDB.open(kt,1);n.onerror=()=>s(n.error),n.onsuccess=()=>r(n.result),n.onupgradeneeded=()=>{n.result.objectStoreNames.contains(St)||n.result.createObjectStore(St)}});try{return await new Promise((r,s)=>{const n=e.transaction(St,i),a=t(n.objectStore(St));n.oncomplete=()=>r(a.result),n.onerror=()=>s(n.error??a.error),n.onabort=()=>s(n.error??a.error)})}finally{e.close()}}async function os(i,t,e){await Ki("readwrite",r=>(r.delete(t),r.put(e,i)))}async function cs(i){try{return await Ki("readonly",t=>t.get(i))??null}catch{return null}}function ga(i){return os(Pt,ve,i)}function wa(i){return os(ve,Pt,i)}function ya(){return cs(Pt)}function ba(){return cs(ve)}async function Zi(){await Ki("readwrite",i=>(i.delete(Pt),i.delete(ve)))}const At=64,Ct=66,di=660,va=512,ge=6,Ji=Math.floor(di/Ct),ls=2e9,xa=1,us=768*1024*1024,hs=1024*1024,Ma=512*hs,Sa=1024*hs;function ka(i){if(i.isFallbackAdapter)return xa;const t=i.deviceMemoryGiB!==void 0&&i.deviceMemoryGiB<=4;return i.maxBufferSize<=Ma||t?us:i.maxBufferSize>=Sa?ls:us}function Aa(i,t){const e=i.info,r=i;return{maxBufferSize:i.limits.maxBufferSize,isFallbackAdapter:(e==null?void 0:e.isFallbackAdapter)===!0||r.isFallbackAdapter===!0,deviceMemoryGiB:t}}function Ca(){const i=navigator.deviceMemory;return typeof i=="number"&&i>0?i:void 0}const Qi=6;function ds(i){const t=i-1;return t>=Qi?t:null}function za(i,t,e=ls){const r=e/Math.max(1,i)/Math.max(1,t),s=Math.floor(Math.cbrt(r)/Ct),n=Math.max(Qi,Math.min(Ji,s));return{gridSize:n,atlasSize:n*Ct}}function Pa(i){return[Math.ceil(i[0]/At),Math.ceil(i[1]/At),Math.ceil(i[2]/At)]}function Ia(i,t){const e=[i[0]*t[0],i[1]*t[1],i[2]*t[2]],r=Math.max(...e);return[e[0]/r,e[1]/r,e[2]/r]}class _a{constructor(t,e=[1,1,1],r=100){this.dimensions=[...t],this.voxelSpacing=[...e],this.emptyBrickThreshold=r,this.datasetGrid=Pa(t),this.normalizedSize=Ia(t,e)}}function tr(i,t,e){const r=(s,n,a)=>((s[n]??a)-.5)*i[n];return{lo:[r(t,0,0),r(t,1,0),r(t,2,0)],hi:[r(e,0,1),r(e,1,1),r(e,2,1)]}}class er{constructor(t,e){this.budget=t,this.sizeOf=e,this.map=new Map,this.total=0}has(t){return this.map.has(t)}get(t){const e=this.map.get(t);return e!==void 0&&(this.map.delete(t),this.map.set(t,e)),e}set(t,e){for(this.delete(t),this.map.set(t,e),this.total+=this.sizeOf(e);this.total>this.budget&&this.map.size>1;){const[r,s]=this.map.entries().next().value;this.map.delete(r),this.total-=this.sizeOf(s)}}delete(t){const e=this.map.get(t);e!==void 0&&(this.map.delete(t),this.total-=this.sizeOf(e))}clear(){this.map.clear(),this.total=0}}const Ba={1:"deflate",2:"shuffle",3:"fletcher32",4:"szip",5:"nbit",6:"scaleoffset",32001:"blosc",32004:"lz4",32008:"bitshuffle",32015:"zstd"},fs=new Float32Array(1),La=new Uint32Array(fs.buffer);function ms(i){fs[0]=i;const t=La[0],e=t>>31&1;let r=t>>23&255,s=t&8388607;return r===255?e<<15|31744|(s?1:0):r===0?e<<15:(r=r-127+15,r>=31?e<<15|31744:r<=0?e<<15:(s=s>>13,e<<15|r<<10|s))}function ps(i){const t=i>>15&1,e=i>>10&31,r=i&1023;return e===0?(t?-1:1)*6103515625e-14*(r/1024):e===31?r?NaN:t?-1/0:1/0:(t?-1:1)*2**(e-15)*(1+r/1024)}let fi=null;function gs(){if(!fi){fi=new Uint16Array(65536);for(let i=0;i<65536;i++)fi[i]=ms(i/65535)}return fi}let mi=null;function ir(){if(!mi){mi=new Float32Array(65536);for(let i=0;i<65536;i++)mi[i]=ps(i)}return mi}pa=function(i){const t=gs(),e=new Uint16Array(i.length);for(let r=0;r<i.length;r++)e[r]=t[i[r]];return e};class _e{constructor(t,e=0,r=8,s=8){this.buf=t,this.sizeOfOffsets=r,this.sizeOfLengths=s,this.view=new DataView(t.buffer,t.byteOffset,t.byteLength),this.pos=e}get remaining(){return this.buf.length-this.pos}sub(t,e){return new _e(this.buf.subarray(t,t+e),0,this.sizeOfOffsets,this.sizeOfLengths)}need(t){if(this.pos+t>this.buf.length)throw new Error(`HDF5: truncated structure (need ${t} bytes at ${this.pos}, have ${this.buf.length})`)}u8(){return this.need(1),this.view.getUint8(this.pos++)}u16(){this.need(2);const t=this.view.getUint16(this.pos,!0);return this.pos+=2,t}u32(){this.need(4);const t=this.view.getUint32(this.pos,!0);return this.pos+=4,t}uN(t){this.need(t);let e=0,r=1;for(let s=0;s<t;s++)e+=this.view.getUint8(this.pos+s)*r,r*=256;return this.pos+=t,e}u64(){return this.uN(8)}offset(){const t=this.sizeOfOffsets;this.need(t);for(let e=0;e<t;e++)if(this.view.getUint8(this.pos+e)!==255)return this.uN(t);return this.pos+=t,null}length(){return this.uN(this.sizeOfLengths)}lengthOrUndefined(){const t=this.sizeOfLengths;this.need(t);for(let e=0;e<t;e++)if(this.view.getUint8(this.pos+e)!==255)return this.uN(t);return this.pos+=t,null}bytes(t){this.need(t);const e=this.buf.subarray(this.pos,this.pos+t);return this.pos+=t,e}skip(t){this.need(t),this.pos+=t}ascii(t){return String.fromCharCode(...this.bytes(t))}align(t,e=0){const r=this.pos-e;this.pos=e+Math.ceil(r/t)*t}}const ws=new TextDecoder("utf-8");function rr(i){const t=i.indexOf(0);return ws.decode(t>=0?i.subarray(0,t):i)}function $e(i){return ws.decode(i)}function we(i){let t=0;for(;i>=2;)i=Math.floor(i/2),t++;return t}function ys(i){return Math.floor(we(Math.max(1,i))/8)+1}function pi(i){let t=1;for(const e of i)t*=e;return t}async function sr(i,t,e,r=32){const s=i.sizeOfOffsets,n=8+2*s,a=n+2*r*(e+s)+e,c=await i.readAtLeast(t,n,a),u=i.wrap(c);if(u.ascii(4)!=="TREE")throw new Error(`HDF5: expected v1 B-tree node at ${t}`);u.u8();const h=u.u8(),m=u.u16(),v=m*(e+s)+e,f=n+v<=c.length?i.wrap(c,n):await i.cursor(t+n,v),x=[];for(let S=0;S<m;S++){const B=f.bytes(e),_=f.offset();_!==null&&x.push({key:B,child:_})}return h===0?x:(await Promise.all(x.map(S=>sr(i,S.child,e,r)))).flat()}async function Ta(i,t){const e=i.sizeOfOffsets,r=await i.cursor(t,16+e+2+i.sizeOfLengths);if(r.ascii(4)!=="BTHD")throw new Error(`HDF5: expected v2 B-tree header at ${t}`);r.u8(),r.u8();const s=r.u32(),n=r.u16(),a=r.u16();r.skip(2);const c=r.offset(),u=r.u16();if(c===null||u===0)return[];const h=10,m=[Math.floor((s-h)/n)],v=[m[0]],f=[0],x=ys(m[0]);for(let B=1;B<=a;B++){const _=e+x+(B>1?f[B-1]:0),E=Math.floor((s-(h+_))/(n+_));m.push(E),v.push((E+1)*v[B-1]+E),f.push(ys(v[B]))}const S=async(B,_,E)=>{if(E===0){const V=await i.cursor(B,6+_*n);if(V.ascii(4)!=="BTLF")throw new Error(`HDF5: expected v2 B-tree leaf at ${B}`);V.skip(2);const O=[];for(let X=0;X<_;X++)O.push(V.bytes(n));return O}const U=E>1?f[E-1]:0,$=e+x+U,N=await i.cursor(B,6+_*n+(_+1)*$);if(N.ascii(4)!=="BTIN")throw new Error(`HDF5: expected v2 B-tree internal node at ${B}`);N.skip(2);const W=[];for(let V=0;V<_;V++)W.push(N.bytes(n));const I=[];for(let V=0;V<=_;V++){const O=N.offset(),X=N.uN(x);U&&N.skip(U),O!==null&&X>0&&I.push(S(O,X,E-1))}const F=await Promise.all(I);return[...W,...F.flat()]};return S(c,u,a)}const ce={DATASPACE:1,LINK_INFO:2,DATATYPE:3,LINK:6,LAYOUT:8,FILTERS:11,ATTRIBUTE:12,CONTINUATION:16,SYMBOL_TABLE:17,ATTRIBUTE_INFO:21};function bs(i){const t=i.u8(),e=i.u8(),r=i.u8();let s=!1;if(t===1)i.skip(5);else if(t===2)s=i.u8()===2;else throw new Error(`HDF5: unsupported dataspace version ${t}`);const n=[];for(let c=0;c<e;c++)n.push(i.length());const a=[];if(r&1)for(let c=0;c<e;c++)a.push(i.lengthOrUndefined()??Number.POSITIVE_INFINITY);return{dims:n,maxDims:a,isNull:s}}function Ea(i){if(i.isNull)return 0;let t=1;for(const e of i.dims)t*=e;return t}const Bt={FIXED:0,FLOAT:1,STRING:3,ENUM:8,VLEN:9,ARRAY:10};function Re(i){const t=i.u8(),e=t&15,r=t>>4,s=i.u8()|i.u8()<<8|i.u8()<<16,n=i.u32(),a={cls:e,size:n,littleEndian:(s&1)===0,signed:!1,strPad:0};switch(e){case Bt.FIXED:a.signed=(s&8)!==0,i.skip(4);break;case Bt.FLOAT:a.signed=!0,i.skip(12);break;case Bt.STRING:a.strPad=s&15,a.littleEndian=!0;break;case Bt.ENUM:a.base=Re(i),a.littleEndian=a.base.littleEndian,a.signed=a.base.signed;break;case Bt.VLEN:a.vlenString=(s&15)===1,a.strPad=s>>4&15,a.base=Re(i);break;case Bt.ARRAY:{const c=i.u8();r<3&&i.skip(3);const u=[];for(let h=0;h<c;h++)u.push(i.u32());r<3&&i.skip(4*c),a.arrayDims=u,a.base=Re(i),a.littleEndian=a.base.littleEndian,a.signed=a.base.signed;break}}return a}function Ua(i){const t=i.u8();if(t===1||t===2){const h=i.u8(),m=i.u8();i.skip(5);const v=m!==0?i.offset():null,f=[];for(let x=0;x<h;x++)f.push(i.u32());if(m===0){const x=i.u32();return{kind:"compact",data:i.bytes(x)}}if(m===1){let x=1;for(const S of f)x*=S;return{kind:"contiguous",address:v,size:x}}return{kind:"chunked",dims:f,index:{type:"btree1",address:v}}}if(t<3||t>5)throw new Error(`HDF5: unsupported layout message version ${t}`);const e=i.u8();if(e===0){const h=i.u16();return{kind:"compact",data:i.bytes(h)}}if(e===1)return{kind:"contiguous",address:i.offset(),size:i.length()};if(e===3)return{kind:"virtual"};if(e!==2)throw new Error(`HDF5: unknown layout class ${e}`);if(t===3){const h=i.u8(),m=i.offset(),v=[];for(let f=0;f<h;f++)v.push(i.u32());return{kind:"chunked",dims:v,index:{type:"btree1",address:m}}}const r=i.u8(),s=i.u8(),n=i.u8(),a=[];for(let h=0;h<s;h++)a.push(i.uN(n));const c=i.u8();let u;switch(c){case 1:{let h=null,m=0;r&2&&(h=i.length(),m=i.u32()),u={type:"single",address:i.offset(),filteredSize:h,filterMask:m};break}case 2:u={type:"implicit",address:i.offset()};break;case 3:i.skip(1),u={type:"farray",address:i.offset()};break;case 4:u={type:"unsupported",name:"extensible array"};break;case 5:u={type:"unsupported",name:"version 2 B-tree"};break;default:u={type:"unsupported",name:`type ${c}`}}return{kind:"chunked",dims:a,index:u}}function Da(i){const t=i.u8(),e=i.u8();t===1&&i.skip(6);const r=[];for(let s=0;s<e;s++){const n=i.u16(),a=t===1||n>=256?i.u16():0,c=i.u16(),u=i.u16();let h="";if(a>0){const v=i.bytes(a),f=v.indexOf(0);h=$e(f>=0?v.subarray(0,f):v),t===1&&i.skip((8-a%8)%8)}const m=[];for(let v=0;v<u;v++)m.push(i.u32());t===1&&u%2===1&&i.skip(4),r.push({id:n,name:h||Ba[n]||`filter ${n}`,clientData:m,optional:(c&1)!==0})}return r}function vs(i){const t=i.u8(),e=i.u8(),r=i.u16(),s=i.u16(),n=i.u16();t===3&&i.skip(1);const a=E=>t===1?Math.ceil(E/8)*8:E,c=i.bytes(r);i.skip(a(r)-r);const u=c.indexOf(0),h=$e(u>=0?c.subarray(0,u):c),m=t>1&&(e&3)!==0,v=i.pos,f=Re(i.sub(v,s));i.pos=v+a(s);const x=i.pos,S=m?{dims:[],maxDims:[],isNull:!0}:bs(i.sub(x,n));i.pos=x+a(n);const B=Ea(S),_=i.bytes(Math.min(i.remaining,B*f.size));return{name:h,datatype:f,dataspace:S,data:_,shared:m}}function xs(i){const t=i.u8();if(t!==1)throw new Error(`HDF5: unsupported link version ${t}`);const e=i.u8(),r=e&8?i.u8():0;e&4&&i.skip(8),e&16&&i.skip(1);const s=i.uN(1<<(e&3)),n=$e(i.bytes(s));if(r===0)return{name:n,linkType:r,address:i.offset()};if(r===1){const a=i.u16();return{name:n,linkType:r,address:null,target:$e(i.bytes(a))}}return{name:n,linkType:r,address:null}}function Fa(i){return i.u8(),i.u8()&1&&i.skip(8),{heapAddress:i.offset(),nameIndexAddress:i.offset()}}function Oa(i){return i.u8(),i.u8()&1&&i.skip(2),{heapAddress:i.offset(),nameIndexAddress:i.offset()}}function $a(i){const t=i.offset(),e=i.offset();if(t===null||e===null)throw new Error("HDF5: symbol table message with undefined address");return{btreeAddress:t,heapAddress:e}}const Ra=1024;class Na{constructor(t,e,r,s,n){this.meta=t,this.base=e,this.sizeOfOffsets=r,this.sizeOfLengths=s,this.k=n,this.headers=new Map}async read(t,e){const r=await this.meta.read(this.base+t,e);if(r.length<e)throw new Error(`HDF5: unexpected EOF reading ${e} bytes at address ${t}`);return r}async readAtLeast(t,e,r){const s=await this.meta.read(this.base+t,Math.max(e,r));if(s.length<e)throw new Error(`HDF5: unexpected EOF reading ${e} bytes at address ${t}`);return s}async within(t,e,r,s){const n=r-e;return n>=0&&n+s<=t.length?this.wrap(t.subarray(n,n+s)):this.cursor(r,s)}async cursor(t,e){return this.wrap(await this.read(t,e))}wrap(t,e=0){return new _e(t,e,this.sizeOfOffsets,this.sizeOfLengths)}objectHeader(t){let e=this.headers.get(t);return e||(e=this.readObjectHeader(t),this.headers.set(t,e),e.catch(()=>this.headers.delete(t))),e}async readObjectHeader(t){const e=await this.readAtLeast(t,16,Ra);if(e[0]===79&&e[1]===72&&e[2]===68&&e[3]===82)return this.readHeaderV2(t,e);if(e[0]===1)return this.readHeaderV1(t,e);throw new Error(`HDF5: no object header at address ${t}`)}async readHeaderV1(t,e){const r=this.wrap(e);r.skip(2);const s=r.u16();r.skip(4);const n=r.u32(),a=[],c=[[t+16,n]];for(;c.length>0&&a.length<s;){const[u,h]=c.shift(),m=await this.within(e,t,u,h);for(;m.remaining>=8&&a.length<s;){const v=m.u16(),f=m.u16(),x=m.u8();m.skip(3);const S=m.bytes(Math.min(f,m.remaining));if(a.push({type:v,flags:x,data:S}),v===ce.CONTINUATION){const B=this.wrap(S),_=B.offset(),E=B.length();_!==null&&c.push([_,E])}}}return a}async readHeaderV2(t,e){const r=this.wrap(e);r.skip(5);const s=r.u8();let n=6;s&32&&(n+=16),s&16&&(n+=4);const a=1<<(s&3);r.pos=n;const c=r.uN(a);n+=a;const u=(s&4)!==0,h=[],m=(f,x)=>{const S=u?6:4;for(;f.remaining>=S;){const B=f.u8(),_=f.u16(),E=f.u8();if(u&&f.skip(2),_>f.remaining)break;const U=f.bytes(_);if(h.push({type:B,flags:E,data:U}),B===ce.CONTINUATION){const $=this.wrap(U),N=$.offset(),W=$.length();N!==null&&x.push([N,W])}}},v=[];for(m(await this.within(e,t,t+n,c),v);v.length>0;){const[f,x]=v.shift();m(await this.cursor(f+4,x-8),v)}return h}}class nr{constructor(t,e,r,s,n,a,c,u,h,m){this.ctx=t,this.idLength=e,this.filtered=r,this.maxManagedSize=s,this.width=n,this.startBlockSize=a,this.maxDirectBlockSize=c,this.maxHeapBits=u,this.rootAddress=h,this.rootRows=m,this.iblocks=new Map}static async open(t,e){const r=t.sizeOfOffsets,s=t.sizeOfLengths,n=await t.cursor(e,14+12*s+3*r+8);if(n.ascii(4)!=="FRHP")throw new Error(`HDF5: expected fractal heap header at ${e}`);n.u8();const a=n.u16(),c=n.u16();n.u8();const u=n.u32();n.length(),n.offset(),n.length(),n.offset(),n.length(),n.length(),n.length(),n.length(),n.length(),n.length(),n.length(),n.length();const h=n.u16(),m=n.length(),v=n.length(),f=n.u16();n.u16();const x=n.offset(),S=n.u16();return new nr(t,a,c>0,u,h,m,v,f,x,S)}get offsetSize(){return Math.ceil(this.maxHeapBits/8)}get lengthSize(){const t=we(this.maxDirectBlockSize);return Math.min(Math.ceil(t/8),Math.floor(we(Math.max(1,this.maxManagedSize))/8)+1)}rowBlockSize(t){return t===0?this.startBlockSize:this.startBlockSize*2**(t-1)}get maxDirectRows(){return we(this.maxDirectBlockSize)-we(this.startBlockSize)+2}async get(t){const e=t[0]>>4&3;if(e===2){const c=this.idLength>17,u=c?((t[0]&15)<<8|t[1])+1:(t[0]&15)+1,h=c?2:1;return t.subarray(h,h+u)}if(e!==0)throw new Error("HDF5: huge fractal heap objects unsupported");if(this.filtered)throw new Error("HDF5: filtered fractal heaps unsupported");const r=this.ctx.wrap(t,1),s=r.uN(this.offsetSize),n=r.uN(this.lengthSize),a=await this.directBlockFor(s);return this.ctx.read(a.address+(s-a.blockOffset),n)}async directBlockFor(t){if(this.rootAddress===null)throw new Error("HDF5: empty fractal heap");if(this.rootRows===0)return{address:this.rootAddress,blockOffset:0};let e=this.rootAddress,r=this.rootRows,s=0;for(;;){const n=await this.indirectBlock(e,r);let a=t-s,c=0;for(;c<n.nrows;){const f=this.rowBlockSize(c)*this.width;if(a<f)break;a-=f,c++}if(c>=n.nrows)throw new Error(`HDF5: heap offset ${t} outside fractal heap`);const u=this.rowBlockSize(c),h=Math.floor(a/u),m=n.children[c*this.width+h];if(m==null)throw new Error(`HDF5: heap offset ${t} in unallocated block`);const v=t-(a-h*u);if(c<this.maxDirectRows)return{address:m,blockOffset:v};e=m,r=we(u)-(we(this.startBlockSize)+we(this.width))+1,s=v}}indirectBlock(t,e){let r=this.iblocks.get(t);return r||(r=this.readIndirectBlock(t,e),this.iblocks.set(t,r)),r}async readIndirectBlock(t,e){const r=this.ctx.sizeOfOffsets,s=Math.min(e,this.maxDirectRows),n=s*this.width,a=(e-s)*this.width,c=5+r+this.offsetSize,u=await this.ctx.cursor(t,c+(n+a)*r);if(u.ascii(4)!=="FHIB")throw new Error(`HDF5: expected fractal heap indirect block at ${t}`);u.skip(1+r+this.offsetSize);const h=[];for(let m=0;m<n+a;m++)h.push(u.offset());return{children:h,nrows:e}}}const gi=new Uint8Array(0);function Ga(i,t={}){const e=t.fetch??globalThis.fetch.bind(globalThis);return{async read(r,s,n){var u,h,m;if(s<=0)return gi;const a=await e(i,{headers:{Range:`bytes=${r}-${r+s-1}`},signal:n});if(a.status===416)return await((u=a.body)==null?void 0:u.cancel()),gi;if(a.status===200)throw await((h=a.body)==null?void 0:h.cancel()),new Error(`HDF5: server ignored the HTTP Range header (got 200 instead of 206) for ${i}; byte-range access is required`);if(a.status!==206)throw await((m=a.body)==null?void 0:m.cancel()),new Error(`HDF5: HTTP ${a.status} ${a.statusText} reading bytes ${r}+${s} of ${i}`);const c=new Uint8Array(await a.arrayBuffer());return c.length>s?c.subarray(0,s):c}}}function Wa(i){return{async read(t,e){return e<=0||t>=i.size?gi:new Uint8Array(await i.slice(t,t+e).arrayBuffer())}}}function Ms(i,t={}){const e=t.pageSize??65536;let r=Math.max(1,t.maxPages??512);const s=t.maxGapPages??2,n=Math.max(1,Math.floor((t.maxRequestBytes??8*1024*1024)/e)),a=new Map;let c=new Map,u=!1;function h(){for(;a.size>r;){const S=a.keys().next().value;a.delete(S)}}function m(S,B){a.set(S,B),B.catch(()=>{a.get(S)===B&&a.delete(S)}),h()}function v(S){const B=a.get(S);if(B)return a.delete(S),a.set(S,B),B;let _;const E=new Promise((U,$)=>{_={resolve:U,reject:$}});return c.set(S,_),m(S,E),u||(u=!0,setTimeout(f,0)),E}function f(){u=!1;const S=c;c=new Map;const B=[...S.keys()].sort((E,U)=>E-U);let _=0;for(;_<B.length;){const E=B[_];let U=E;for(_++;_<B.length&&B[_]-U-1<=s&&B[_]-E<n;)U=B[_],_++;x(E,U,S)}}function x(S,B,_){const E=B-S+1;i.read(S*e,E*e).then(U=>{for(let $=S;$<=B;$++){const N=Math.min(U.length,($-S)*e),W=U.subarray(N,Math.min(U.length,N+e)),I=_.get($);I?I.resolve(W):a.has($)||m($,Promise.resolve(W))}},U=>{var $;for(let N=S;N<=B;N++)($=_.get(N))==null||$.reject(U)})}return{setMaxPages(S){r=Math.max(1,S),h()},async read(S,B){if(B<=0)return gi;const _=Math.floor(S/e),E=Math.floor((S+B-1)/e),U=[];for(let F=_;F<=E;F++)U.push(v(F));const $=await Promise.all(U),N=S-_*e;if($.length===1){const F=$[0];return F.subarray(Math.min(N,F.length),N+B)}const W=new Uint8Array(B);let I=0;for(let F=0;F<$.length;F++){const V=$[F],O=F===0?Math.min(N,V.length):0,X=V.subarray(O,O+(B-I));if(W.set(X,I),I+=X.length,V.length<e)break}return I===B?W:W.subarray(0,I)}}}const Va=[137,72,68,70,13,10,26,10];function Ss(i,t){return i.catch(t),i}function ar(i,t){return i==="/"?`/${t}`:`${i}/${t}`}class or{constructor(t,e){this.ctx=t,this.rootAddress=e,this.nodes=new Map}static async open(t,e={}){const r=e.meta??Ms(t,e.cache);let s=-1;for(let x=0;x<=16777216;x=x===0?512:x*2){const S=await r.read(x,8);if(S.length<8)break;if(Va.every((B,_)=>S[_]===B)){s=x;break}}if(s<0)throw new Error("HDF5: superblock signature not found");const n=await r.read(s,256),a=new _e(n,8),c=a.u8();let u,h;const m={groupLeaf:4,groupInternal:16,chunk:32};let v,f;if(c===0||c===1){a.skip(4),u=a.u8(),h=a.u8(),a.skip(1),m.groupLeaf=a.u16(),m.groupInternal=a.u16(),a.u32(),c===1&&(m.chunk=a.u16(),a.skip(2));const x=new _e(n,a.pos,u,h);v=x.offset()??0,x.offset(),x.offset(),x.offset(),x.offset(),f=x.offset()}else if(c===2||c===3){u=a.u8(),h=a.u8(),a.u8();const x=new _e(n,a.pos,u,h);v=x.offset()??0,x.offset(),x.offset(),f=x.offset()}else throw new Error(`HDF5: unsupported superblock version ${c}`);if(f===null)throw new Error("HDF5: root group address undefined");return new or(new Na(r,v,u,h,m),f)}async root(){const t=await this.openAt(this.rootAddress,"/");if(!(t instanceof le))throw new Error("HDF5: root is not a group");return t}async get(t){const e=t.split("/").filter(s=>s.length>0&&s!==".");let r=await this.root();for(const s of e){if(!(r instanceof le))return null;r=await r.get(s)}return r}openAt(t,e){let r=this.nodes.get(e);return r||(r=this.ctx.objectHeader(t).then(s=>s.some(n=>n.type===ce.LAYOUT)?new cr(this,e,s):new le(this,e,s)),this.nodes.set(e,r),r.catch(()=>this.nodes.delete(e))),r}}class ks{constructor(t,e,r){this.file=t,this.path=e,this.messages=r}get ctx(){return this.file.ctx}message(t){return this.messages.find(e=>e.type===t)}attrs(){return this.attrsP??(this.attrsP=Ss(this.readAttrs(),()=>{this.attrsP=void 0})),this.attrsP}async readAttrs(){const t=this.ctx,e=this.messages.filter(a=>a.type===ce.ATTRIBUTE&&!(a.flags&2)).map(a=>vs(t.wrap(a.data))),r=this.message(ce.ATTRIBUTE_INFO);if(r){const a=Oa(t.wrap(r.data)),c=await As(t,a,(u,h)=>u[h]&1?null:u.subarray(0,h));for(const u of c)e.push(vs(t.wrap(u)))}const s=await Promise.all(e.map(a=>Ka(t,a))),n={};return e.forEach((a,c)=>{n[a.name]=s[c]}),n}}class le extends ks{async keys(){return[...(await this.links()).keys()].sort()}async get(t){if(t.includes("/"))return t.startsWith("/")?this.file.get(t):this.file.get(ar(this.path,t));const e=(await this.links()).get(t);if(!e)return null;if(e.linkType===0&&e.address!==null)return this.file.openAt(e.address,ar(this.path,t));if(e.linkType===1&&e.target){const r=e.target;return this.file.get(r.startsWith("/")?r:ar(this.path,r))}return null}links(){return this.linksP??(this.linksP=Ss(this.readLinks(),()=>{this.linksP=void 0})),this.linksP}async readLinks(){const t=this.ctx,e=this.messages.filter(n=>n.type===ce.LINK).map(n=>xs(t.wrap(n.data))),r=this.message(ce.LINK_INFO);if(r){const n=Fa(t.wrap(r.data)),a=await As(t,n,c=>c.subarray(4));for(const c of a)e.push(xs(t.wrap(c)))}const s=this.message(ce.SYMBOL_TABLE);return s&&e.push(...await Ya(t,$a(t.wrap(s.data)))),new Map(e.map(n=>[n.name,n]))}}class cr extends ks{constructor(t,e,r){super(t,e,r);const s=t.ctx,n=(u,h)=>{const m=this.message(u);if(!m)throw new Error(`HDF5: dataset ${e} has no ${h} message`);if(m.flags&2)throw new Error(`HDF5: shared ${h} message in ${e} unsupported`);return s.wrap(m.data)},a=bs(n(ce.DATASPACE,"dataspace"));this.shape=a.dims,this.maxShape=a.maxDims,this.datatype=Re(n(ce.DATATYPE,"datatype")),this.dtype=qa(this.datatype),this.layout=Ua(n(ce.LAYOUT,"layout"));const c=this.message(ce.FILTERS);if(this.filters=c?Da(s.wrap(c.data)):[],this.layout.kind==="chunked"){const u=this.layout.dims;this.chunkShape=u.length===this.shape.length+1?u.slice(0,-1):u.slice()}else this.chunkShape=null}get chunkBytes(){return pi(this.chunkShape??[])*this.dtype.size}async chunks(){const t=this.layout;if(t.kind!=="chunked"||!this.chunkShape)return[];const e=this.ctx,r=this.shape.length,s=t.index;if(s.type==="unsupported")throw new Error(`HDF5: unsupported chunk index (${s.name}) in ${this.path}`);if(s.address===null)return[];switch(s.type){case"btree1":{const n=t.dims.length;return(await sr(e,s.address,8+8*n,e.k.chunk)).map(a=>{const c=e.wrap(a.key),u=c.u32(),h=c.u32(),m=[];for(let v=0;v<r;v++)m.push(c.u64());return{offset:m,address:e.base+a.child,size:u,filterMask:h}})}case"single":return[{offset:new Array(r).fill(0),address:e.base+s.address,size:s.filteredSize??this.chunkBytes,filterMask:s.filterMask}];case"implicit":{const n=this.indexGrid(),a=pi(n),c=[];for(let u=0;u<a;u++){const h=this.gridOffset(u,n);h&&c.push({offset:h,address:e.base+s.address+u*this.chunkBytes,size:this.chunkBytes,filterMask:0})}return c}case"farray":return this.fixedArrayChunks(s.address)}}indexGrid(){const t=this.chunkShape;return this.shape.map((e,r)=>{const s=this.maxShape[r],n=s!==void 0&&Number.isFinite(s)&&s>=e?s:e;return Math.ceil(n/t[r])})}gridOffset(t,e){const r=this.chunkShape,s=new Array(e.length);for(let n=e.length-1;n>=0;n--){const a=e[n];s[n]=t%a*r[n],t=Math.floor(t/a)}return s.every((n,a)=>n<this.shape[a])?s:null}async fixedArrayChunks(t){const e=this.ctx,r=e.sizeOfOffsets,s=await e.cursor(t,8+e.sizeOfLengths+r);if(s.ascii(4)!=="FAHD")throw new Error(`HDF5: expected FAHD at ${t}`);s.u8();const n=s.u8(),a=s.u8(),c=s.u8(),u=s.length(),h=s.offset();if(h===null||u===0)return[];const m=2**c,v=u>m,f=Math.ceil(u/m),x=v?Math.ceil(f/8):0,S=6+r+x,B=await e.cursor(h,S);if(B.ascii(4)!=="FADB")throw new Error(`HDF5: expected FADB at ${h}`);B.skip(2+r);const _=B.bytes(x),E=(W,I,F,V)=>{const O=this.indexGrid();for(let X=0;X<I;X++){const at=W.pos,st=W.offset();let Y=this.chunkBytes,q=0;if(n===1&&(Y=W.uN(a-r-4),q=W.u32()),W.pos=at+a,st===null)continue;const G=this.gridOffset(F+X,O);G&&V.push({offset:G,address:e.base+st,size:Y,filterMask:q})}},U=[];if(!v)return E(await e.cursor(h+S,u*a),u,0,U),U;const $=m*a+4,N=h+S+4;return(await Promise.all(Array.from({length:f},async(W,I)=>{if(!(_[I>>3]&128>>(I&7)))return[];const F=Math.min(m,u-I*m),V=[],O=await e.cursor(N+I*$,F*a);return E(O,F,I*m,V),V}))).flat()}}function qa(i){const t=i.cls===Bt.ENUM&&i.base?i.base:i;let e="other";return t.cls===Bt.FIXED?e=t.signed?"int":"uint":t.cls===Bt.FLOAT?e="float":(t.cls===Bt.STRING||t.cls===Bt.VLEN&&t.vlenString)&&(e="string"),{class:e,size:i.size,littleEndian:i.littleEndian}}async function As(i,t,e){if(t.heapAddress===null||t.nameIndexAddress===null)return[];const[r,s]=await Promise.all([nr.open(i,t.heapAddress),Ta(i,t.nameIndexAddress)]),n=s.map(a=>e(a,r.idLength)).filter(a=>a!==null);return Promise.all(n.map(a=>r.get(a)))}async function Ya(i,t){const e=i.sizeOfOffsets,r=i.sizeOfLengths,s=(async()=>{const m=await i.cursor(t.heapAddress,8+2*r+e);if(m.ascii(4)!=="HEAP")throw new Error("HDF5: expected local heap");m.skip(4);const v=m.length();m.length();const f=m.offset();return f===null?new Uint8Array(0):i.read(f,v)})(),n=await sr(i,t.btreeAddress,r,i.k.groupInternal),a=2*e+24,c=await Promise.all(n.map(async m=>{const v=8+2*i.k.groupLeaf*a,f=await i.readAtLeast(m.child,8,v),x=i.wrap(f);if(x.ascii(4)!=="SNOD")throw new Error("HDF5: expected symbol table node");x.skip(2);const S=x.u16();return 8+S*a<=f.length?i.wrap(f.subarray(8,8+S*a)):i.cursor(m.child+8,S*a)})),u=await s,h=[];for(const m of c)for(;m.remaining>=a;){const v=m.length(),f=m.offset(),x=m.u32();m.skip(4);const S=m.bytes(16),B=rr(u.subarray(v));if(x===2){const _=new DataView(S.buffer,S.byteOffset,4).getUint32(0,!0);h.push({name:B,linkType:1,address:null,target:rr(u.subarray(_))})}else h.push({name:B,linkType:0,address:f})}return h}const Cs=new WeakMap;function Ha(i,t){let e=Cs.get(i);e||(e=new Map,Cs.set(i,e));let r=e.get(t);return r||(r=(async()=>{const s=i.sizeOfLengths,n=await i.cursor(t,8+s);if(n.ascii(4)!=="GCOL")throw new Error("HDF5: expected global heap");n.skip(4);const a=n.length(),c=await i.cursor(t,a);c.pos=8+s;const u=new Map;for(;c.remaining>=8+s;){const h=c.u16();c.skip(6);const m=c.length();if(h===0)break;u.set(h,c.bytes(m)),c.align(8)}return u})(),e.set(t,r)),r}function ja(i,t,e){const r=e.littleEndian;if(e.cls===Bt.FLOAT)return e.size===4?i.getFloat32(t,r):e.size===8?i.getFloat64(t,r):e.size===2?ps(i.getUint16(t,r)):Number.NaN;switch(e.size){case 1:return e.signed?i.getInt8(t):i.getUint8(t);case 2:return e.signed?i.getInt16(t,r):i.getUint16(t,r);case 4:return e.signed?i.getInt32(t,r):i.getUint32(t,r);case 8:{const s=e.signed?i.getBigInt64(t,r):i.getBigUint64(t,r),n=Number(s);return Number.isSafeInteger(n)?n:s}default:return Number.NaN}}function Xa(i,t){let e=rr(i);return t===2&&(e=e.replace(/ +$/,"")),e}async function Ka(i,t){if(t.shared)return"";const e=t.datatype,r=t.dataspace.isNull?0:pi(t.dataspace.dims);if(r===0||t.data.length<r*e.size)return"";if(e.cls===Bt.STRING){const u=[];for(let h=0;h<r;h++)u.push(Xa(t.data.subarray(h*e.size,(h+1)*e.size),e.strPad));return e.size===1||r===1?u.join(""):u}if(e.cls===Bt.VLEN){if(!e.vlenString)return"";try{const u=await Promise.all(Array.from({length:r},async(h,m)=>{const v=i.wrap(t.data,m*e.size),f=v.u32(),x=v.offset(),S=v.u32();if(x===null||f===0)return"";const B=(await Ha(i,x)).get(S);return B?$e(B.subarray(0,f)).replace(/\0+$/,""):""}));return r===1?u[0]:u}catch{return""}}let s=e,n=r;if(e.cls===Bt.ARRAY&&e.base&&(s=e.base,n=r*pi(e.arrayDims??[])),s.cls===Bt.ENUM&&s.base&&(s=s.base),s.cls!==Bt.FIXED&&s.cls!==Bt.FLOAT)return"";const a=new DataView(t.data.buffer,t.data.byteOffset,t.data.byteLength),c=[];for(let u=0;u<n;u++)c.push(ja(a,u*s.size,s));return n===1&&e.cls!==Bt.ARRAY?c[0]:c.map(u=>Number(u))}class zs{constructor(t){this.limit=t,this.active=0,this.waiting=[]}async run(t,e=0){this.active<this.limit?this.active++:await new Promise(r=>{let s=this.waiting.length;for(;s>0&&this.waiting[s-1].priority>e;)s--;this.waiting.splice(s,0,{start:r,priority:e})});try{return await t()}finally{const r=this.waiting.shift();r?r.start():this.active--}}}const Za="kiln-ims-chunks",Ja=2,Qa=2;function to(i){let t=2166136261;for(let e=0;e<i.length;e++)t^=i.charCodeAt(e),t=Math.imul(t,16777619);return(t>>>0).toString(16).padStart(8,"0")}const lr=(i,t)=>`${i}-${t}`;class Ps{constructor(t){this.names=null,this.reads=new zs(Ja),this.writes=new zs(Qa),this.enabled=!0,this.opened=(async()=>{try{const e=await(await(await navigator.storage.getDirectory()).getDirectoryHandle(Za,{create:!0})).getDirectoryHandle(to(t),{create:!0}),r=new Set,s=e;for await(const n of s.keys())r.add(n);return{dir:e,names:r}}catch{return this.enabled=!1,null}})(),this.ready=this.opened.then(e=>{this.names=(e==null?void 0:e.names)??null})}has(t,e){var r;return this.enabled&&!!((r=this.names)!=null&&r.has(lr(t,e)))}static supported(){var t;return typeof navigator<"u"&&typeof((t=navigator.storage)==null?void 0:t.getDirectory)=="function"}async get(t,e,r=0,s){const n=await this.opened,a=lr(t,e);return!n||!this.enabled||!n.names.has(a)?null:this.reads.run(async()=>{if(s!=null&&s())throw new DOMException("Chunk read cancelled","AbortError");try{const c=await(await(await n.dir.getFileHandle(a)).getFile()).arrayBuffer();return c.byteLength===e?new Uint8Array(c):null}catch{return null}},r)}put(t,e,r){this.opened.then(s=>{if(!s||!this.enabled)return;const n=lr(t,e);return this.writes.run(async()=>{try{const a=await(await s.dir.getFileHandle(n,{create:!0})).createWritable();await a.write(r),await a.close(),s.names.add(n)}catch{this.enabled=!1}})})}}const Is=i=>i.wanted!==null&&[...i.wanted].every(t=>t.aborted),wi=()=>new DOMException("Chunk read cancelled","AbortError"),eo=(i,t)=>i.priority-t.priority||i.seq-t.seq;class io{constructor(t,e={}){this.source=t,this.entries=new Map,this.pending=[],this.active=0,this.pumpScheduled=!1,this.disposed=!1,this.seq=0,this.lru=new er(e.budgetBytes??134217728,r=>r.byteLength),this.maxConcurrent=e.maxConcurrent??6,this.maxGap=e.maxGap??65536,this.maxRequest=e.maxRequestBytes??2097152,this.onFetched=e.onFetched,this.onCached=e.onCached,this.store=e.persistKey&&Ps.supported()?new Ps(e.persistKey):null}get(t,e,r=0){var v;const s=this.lru.get(t.address);if(s)return Promise.resolve(s);if(this.disposed)return Promise.reject(wi());const n=this.entries.get(t.address);if(n)return e?(v=n.wanted)==null||v.add(e):n.wanted=null,n.priority=Math.min(n.priority,r),n.promise;let a,c;const u=new Promise((f,x)=>{a=f,c=x}),h={req:t,promise:u,resolve:a,reject:c,wanted:e?new Set([e]):null,priority:r,seq:this.seq++};this.entries.set(t.address,h),u.then(f=>{var x;this.entries.delete(t.address),!this.disposed&&(this.lru.set(t.address,f),(x=this.onCached)==null||x.call(this,t.address))},()=>this.entries.delete(t.address));const m=this.store;return m?(m.ready.then(()=>{if(!m.has(t.address,t.size)){this.enqueue(h);return}m.get(t.address,t.size,h.priority,()=>Is(h)).then(f=>f?h.resolve(f):this.enqueue(h),h.reject)}),u):(this.enqueue(h),u)}has(t,e){var r;return this.lru.has(t)||!!((r=this.store)!=null&&r.has(t,e))}enqueue(t){if(this.disposed){t.reject(wi());return}this.pending.push(t),!this.pumpScheduled&&(this.pumpScheduled=!0,setTimeout(()=>{this.pumpScheduled=!1,this.pump()},0))}pump(){for(;this.active<this.maxConcurrent;){const t=this.nextGroup();if(!t)return;this.active++,this.read(t).finally(()=>{this.active--,this.pump()})}}nextGroup(){const t=[];for(const v of this.pending)Is(v)?v.reject(wi()):t.push(v);if(t.length===0)return this.pending=t,null;const e=[...t].sort(eo),r=e[0],s=e[Math.min(t.length,this.maxConcurrent)-1].priority,n=t.filter(v=>v.priority<=s).sort((v,f)=>v.req.address-f.req.address);let a=n.indexOf(r),c=a,u=r.req.address,h=u+r.req.size;for(let v=!0;v;){v=!1;const f=n[a-1];f&&u-(f.req.address+f.req.size)<=this.maxGap&&h-f.req.address<=this.maxRequest&&(a--,u=f.req.address,v=!0);const x=n[c+1],S=x?x.req.address+x.req.size:0;x&&x.req.address-h<=this.maxGap&&Math.max(h,S)-u<=this.maxRequest&&(c++,h=Math.max(h,S),v=!0)}const m=[];this.pending=[];for(const v of t)v.req.address>=u&&v.req.address+v.req.size<=h?m.push(v):this.pending.push(v);return{start:u,end:h,members:m}}async read({start:t,end:e,members:r}){var n;const s=this.store;try{const a=await this.source.read(t,e-t);(n=this.onFetched)==null||n.call(this,e-t,1);for(const c of r){const u=c.req.address-t,h=r.length===1&&u===0&&a.length===c.req.size?a:a.slice(u,u+c.req.size);c.resolve(h),s==null||s.put(c.req.address,c.req.size,h)}}catch(a){for(const c of r)c.reject(a)}}dispose(){this.disposed=!0,this.lru.clear();for(const t of this.pending)t.reject(wi());this.pending=[]}}function ro(i){const t=i.getStats(i.lod,i.bx,i.by,i.bz);if(t)return t.max<i.threshold;let e=i.lod+1,r=i.bx>>1,s=i.by>>1,n=i.bz>>1;for(;e<=i.maxLod;){const a=i.getStats(e,r,s,n);if(a&&a.max<1)return!0;e+=1,r>>=1,s>>=1,n>>=1}return!1}const _s='class S{constructor(n,e){this.budget=n,this.sizeOf=e,this.map=new Map,this.total=0}has(n){return this.map.has(n)}get(n){const e=this.map.get(n);return e!==void 0&&(this.map.delete(n),this.map.set(n,e)),e}set(n,e){for(this.delete(n),this.map.set(n,e),this.total+=this.sizeOf(e);this.total>this.budget&&this.map.size>1;){const[r,o]=this.map.entries().next().value;this.map.delete(r),this.total-=this.sizeOf(o)}}delete(n){const e=this.map.get(n);e!==void 0&&(this.map.delete(n),this.total-=this.sizeOf(e))}clear(){this.map.clear(),this.total=0}}const $=new Float32Array(1),Y=new Uint32Array($.buffer);function B(t){$[0]=t;const n=Y[0],e=n>>31&1;let r=n>>23&255,o=n&8388607;return r===255?e<<15|31744|(o?1:0):r===0?e<<15:(r=r-127+15,r>=31?e<<15|31744:r<=0?e<<15:(o=o>>13,e<<15|r<<10|o))}function K(t){const n=t>>15&1,e=t>>10&31,r=t&1023;return e===0?(n?-1:1)*2**-14*(r/1024):e===31?r?NaN:n?-1/0:1/0:(n?-1:1)*2**(e-15)*(1+r/1024)}let U=null;function W(){if(!U){U=new Float32Array(65536);for(let t=0;t<65536;t++)U[t]=K(t)}return U}const _=globalThis.Float16Array;function Z(t){if(_)return new Uint16Array(new _(t).buffer);const n=new Uint16Array(t.length);for(let e=0;e<t.length;e++)n[e]=B(t[e]);return n}const G={1:"deflate",2:"shuffle",3:"fletcher32",4:"szip",5:"nbit",6:"scaleoffset",32001:"blosc",32004:"lz4",32008:"bitshuffle",32015:"zstd"};async function J(t,n,e,r){let o=t;for(let i=n.length-1;i>=0;i--){if(e&1<<i)continue;const c=n[i];switch(c.id){case 1:o=await Q(o);break;case 2:o=X(o,c.clientData[0]||r);break;case 3:o=o.subarray(0,Math.max(0,o.length-4));break;case 32004:o=q(o);break;default:throw new Error(`HDF5: unsupported filter ${c.id} (${c.name||G[c.id]||"unknown"})`)}}return o}async function Q(t){const n=new Blob([t]).stream().pipeThrough(new DecompressionStream("deflate"));return new Uint8Array(await new Response(n).arrayBuffer())}function X(t,n){if(n<=1)return t;const e=Math.floor(t.length/n),r=new Uint8Array(t.length);for(let i=0;i<n;i++){const c=i*e;for(let f=0,s=i;f<e;f++,s+=n)r[s]=t[c+f]}const o=e*n;return o<t.length&&r.set(t.subarray(o),o),r}function q(t){const n=new DataView(t.buffer,t.byteOffset,t.byteLength);if(t.length<12)throw new Error("HDF5 LZ4: truncated header");const e=n.getUint32(0)*2**32+n.getUint32(4);let r=n.getUint32(8);r===0&&(r=e);const o=new Uint8Array(e);let i=12,c=0;for(;c<e;){const f=Math.min(r,e-c);if(i+4>t.length)throw new Error("HDF5 LZ4: truncated block");const s=n.getUint32(i);if(i+=4,s===f)o.set(t.subarray(i,i+s),c);else{const a=tt(t.subarray(i,i+s),o,c,f);if(a!==f)throw new Error(`HDF5 LZ4: block decoded to ${a} bytes, expected ${f}`)}i+=s,c+=f}return o}function tt(t,n,e,r){let o=0,i=e;const c=e+r;for(;o<t.length;){const f=t[o++];let s=f>>>4;if(s===15){let y;do y=t[o++],s+=y;while(y===255)}if(i+s>c||o+s>t.length)throw new Error("HDF5 LZ4: corrupt block (literal overrun)");if(n.set(t.subarray(o,o+s),i),o+=s,i+=s,o>=t.length)break;const a=t[o]|t[o+1]<<8;o+=2;let u=f&15;if(u===15){let y;do y=t[o++],u+=y;while(y===255)}u+=4;let d=i-a;if(a===0||d<e||i+u>c)throw new Error("HDF5 LZ4: corrupt block (bad match)");if(a>=u)n.copyWithin(i,d,d+u),i+=u;else for(let y=0;y<u;y++)n[i++]=n[d++]}return i-e}const M=66,R=W();let D=new S(64*1024*1024,t=>t.byteLength);const N=new Map,C=[];function I(t,n){let e=C[t];return(!e||e.length<n)&&(e=new Float32Array(Math.ceil(n*1.25)),C[t]=e),e.subarray(0,n)}const j=globalThis.Float16Array,L=new Map;function nt(t,n,e){const r=`${t.class}${t.size}:${n}:${e}`;let o=L.get(r);if(!o){const i=t.size===1?256:65536,c=t.class==="int",f=e>n?1/(e-n):0,s=new Float32Array(i);for(let a=0;a<i;a++){const u=((c&&a>=32768?a-65536:a)-n)*f;s[a]=u<0?0:u>1?1:u}o=Z(s),L.size>=16&&L.clear(),L.set(r,o)}return o}function et(t,n,e,r){if(n.class!=="float"){const s=nt(n,e,r),a=t.byteLength/n.size,u=n.size===1?t:t.byteOffset%2===0?new Uint16Array(t.buffer,t.byteOffset,a):new Uint16Array(t.slice().buffer),d=new Uint16Array(a);for(let y=0;y<a;y++)d[y]=s[u[y]];return d}const o=t.byteOffset%4===0?new Float32Array(t.buffer,t.byteOffset,t.byteLength/4):new Float32Array(t.slice().buffer),i=r>e?1/(r-e):0,c=o.length;if(j){const s=new j(c);for(let a=0;a<c;a++){const u=(o[a]-e)*i;s[a]=u<0?0:u>1?1:u}return new Uint16Array(s.buffer)}const f=new Uint16Array(c);for(let s=0;s<c;s++){const a=(o[s]-e)*i;f[s]=B(a<0?0:a>1?1:a)}return f}async function ot(t){let n=D.get(t.address);if(!n){const z=N.get(t.address);if(z)n=await z;else if(t.bytes){const p=J(t.bytes,t.filters,t.filterMask,t.dtype.size).then(l=>{const h=et(l,t.dtype,t.normLo,t.normHi);return D.set(t.address,h),h});N.set(t.address,p);try{n=await p}finally{N.delete(t.address)}}else return{type:"extract",id:t.id,missing:!0}}const[e,r]=t.chunkShape,[o,i,c,f,s,a]=t.region,u=f-o,d=s-i,y=new Uint16Array(u*d*(a-c));let A=0;for(let z=c;z<a;z++)for(let p=i;p<s;p++){const l=(z*r+p)*e;y.set(n.subarray(l+o,l+f),A),A+=u}return{type:"extract",id:t.id,data:y.buffer}}function P(t,n){let e=0;for(const r of t)e+=r.sx*r.sy*r.sz;return e===n}function V(t,n){if(!n.fills)return;const[e,r,o]=n.lo,i=n.hi[0]-e,c=n.hi[1]-r,f=(M-2)*2+1,s=(a,u)=>Math.min(u[f]-1,Math.max(u[2],a));for(const[a,u,d,y,A,z]of n.fills)for(let p=d;p<z;p++){const l=s(p,n.rz);for(let h=u;h<A;h++){const b=s(h,n.ry);for(let g=a;g<y;g++)t[((p-o)*c+(h-r))*i+(g-e)]=t[((l-o)*c+(b-r))*i+(s(g,n.rx)-e)]}}}function O(t){for(let n=0;n<M;n++)if(t[n*2+1]-t[n*2]!==1)return!1;return!0}let H=new Uint16Array(0);function st(t){const[n,e,r]=t.lo,o=t.hi[0]-n,i=t.hi[1]-e,c=t.hi[2]-r,f=o*i*c;H.length<f&&(H=new Uint16Array(Math.ceil(f*1.25)));const s=H.subarray(0,f);P(t.pieces,f)||s.fill(0);for(const l of t.pieces)for(let h=0;h<l.sz;h++)for(let b=0;b<l.sy;b++){const g=(h*l.sy+b)*l.sx,w=((l.z0+h-r)*i+(l.y0+b-e))*o+(l.x0-n);s.set(l.data.subarray(g,g+l.sx),w)}V(s,t);const a=M,u=t.format==="u8",d=u?new Uint8Array(a*a*a):new Uint16Array(a*a*a);let y=Number.POSITIVE_INFINITY,A=0,z=0,p=0;for(let l=0;l<a;l++){const h=(t.rz[l*2]-r)*i;for(let b=0;b<a;b++){const g=(h+t.ry[b*2]-e)*o-n;for(let w=0;w<a;w++){const F=s[g+t.rx[w*2]],m=R[F];d[p++]=u?Math.round(m*255):F;const x=m*65535;x<y&&(y=x),x>A&&(A=x),z+=x}}}return{data:d,min:y,max:A,avg:z/(a*a*a)}}function rt(t){if(O(t.rx)&&O(t.ry)&&O(t.rz))return st(t);const[n,e,r]=t.lo,o=t.hi[0]-n,i=t.hi[1]-e,c=t.hi[2]-r,f=I(0,o*i*c);P(t.pieces,o*i*c)||f.fill(0);for(const l of t.pieces){let h=0;for(let b=0;b<l.sz;b++)for(let g=0;g<l.sy;g++){let w=((l.z0+b-r)*i+(l.y0+g-e))*o+(l.x0-n);for(let F=0;F<l.sx;F++)f[w++]=R[l.data[h++]]}}V(f,t);const s=M,a=I(1,s*i*c);for(let l=0;l<c;l++)for(let h=0;h<i;h++){const b=(l*i+h)*o,g=(l*i+h)*s;for(let w=0;w<s;w++){const F=t.rx[w*2]-n,m=t.rx[w*2+1]-n;let x=0;for(let v=F;v<m;v++)x+=f[b+v];a[g+w]=x/(m-F)}}const u=I(2,s*s*c);for(let l=0;l<c;l++)for(let h=0;h<s;h++){const b=t.ry[h*2]-e,g=t.ry[h*2+1]-e,w=(l*s+h)*s,F=1/(g-b);for(let m=0;m<s;m++){let x=0;for(let v=b;v<g;v++)x+=a[(l*i+v)*s+m];u[w+m]=x*F}}const d=I(3,s*s*s);let y=Number.POSITIVE_INFINITY,A=0,z=0;for(let l=0;l<s;l++){const h=t.rz[l*2]-r,b=t.rz[l*2+1]-r,g=1/(b-h);for(let w=0;w<s;w++){const F=(l*s+w)*s;for(let m=0;m<s;m++){let x=0;for(let T=h;T<b;T++)x+=u[(T*s+w)*s+m];const v=x*g;d[F+m]=v;const k=v*65535;k<y&&(y=k),k>A&&(A=k),z+=k}}}let p;if(t.format==="u8"){p=new Uint8Array(d.length);for(let l=0;l<d.length;l++)p[l]=Math.round(d[l]*255)}else p=Z(d);return{data:p,min:y,max:A,avg:z/(s*s*s)}}const E=postMessage;self.onmessage=t=>{const n=t.data;if(n.type==="init")D=new S(n.chunkBudget,e=>e.byteLength);else if(n.type==="extract")ot(n).then(e=>E(e,e.data?[e.data]:[])).catch(e=>E({type:"extract",id:n.id,error:e instanceof Error?e.message:String(e)}));else if(n.type==="assemble"){const e=performance.now();try{const r=rt(n),o={type:"brick",id:n.id,data:r.data.buffer,min:r.min,max:r.max,avg:r.avg,assemblyMs:performance.now()-e};E(o,[r.data.buffer])}catch(r){E({type:"brick",id:n.id,min:0,max:0,avg:0,assemblyMs:0,error:r instanceof Error?r.message:String(r)})}}};\n',Bs=typeof self<"u"&&self.Blob&&new Blob(["URL.revokeObjectURL(import.meta.url);",_s],{type:"text/javascript;charset=utf-8"});function so(i){let t;try{if(t=Bs&&(self.URL||self.webkitURL).createObjectURL(Bs),!t)throw"";const e=new Worker(t,{type:"module",name:i==null?void 0:i.name});return e.addEventListener("error",()=>{(self.URL||self.webkitURL).revokeObjectURL(t)}),e}catch{return new Worker("data:text/javascript;charset=utf-8,"+encodeURIComponent(_s),{type:"module",name:i==null?void 0:i.name})}}const no=96*1024*1024,ao=384*1024*1024;function oo(i){if(i.length===0)return[];const t=i[0].dims,e=[];for(let r=0;r<16;r++){const s=2**r,n=[Math.max(1,Math.ceil(t[0]/s)),Math.max(1,Math.ceil(t[1]/s)),Math.max(1,Math.ceil(t[2]/s))];let a=i[0];for(const u of i)[0,1,2].every(h=>t[h]/Math.max(1,u.dims[h])<=s*1.001)&&u.dims[0]*u.dims[1]*u.dims[2]<a.dims[0]*a.dims[1]*a.dims[2]&&(a=u);const c=[a.dims[0]/n[0],a.dims[1]/n[1],a.dims[2]/n[2]];if(e.push({lod:r,dims:n,brickGrid:[Math.ceil(n[0]/At),Math.ceil(n[1]/At),Math.ceil(n[2]/At)],source:a.index,ratio:c}),n[0]<=At&&n[1]<=At&&n[2]<=At)break}return e}function ur(i,t,e,r){const s=new Int32Array(Ct*2);let n=Number.POSITIVE_INFINITY,a=0;for(let c=0;c<Ct;c++){const u=Math.min(t-1,Math.max(0,i*At-1+c));let h=Math.floor(u*r+1e-6),m=Math.ceil((u+1)*r-1e-6);h=Math.min(e-1,Math.max(0,h)),m=Math.min(e,Math.max(h+1,m)),s[c*2]=h,s[c*2+1]=m,n=Math.min(n,h),a=Math.max(a,m)}return{ranges:s,lo:n,hi:a}}const ue=(i,t)=>1+t<<2*i;function Be(i,t){const e=i.ranges.slice(),r=t===0?0:Ct-1,s=t===0?1:Ct-2;return e[r*2]=e[s*2],e[r*2+1]=e[s*2+1],t===0?{ranges:e,lo:e[2],hi:i.hi}:{ranges:e,lo:i.lo,hi:e[s*2+1]}}function co(i,t,e){const r=[0,0,0],s=[0,0,0],n=[0,0,0],a=[0,0,0];let c=0;for(let f=0;f<3;f++){const x=i[f],S=t[f];r[f]=Math.floor(x.lo/S),s[f]=Math.floor((x.hi-1)/S),n[f]=Math.floor(x.ranges[2]/S),a[f]=Math.floor((x.ranges[(Ct-2)*2+1]-1)/S),r[f]<n[f]&&(c|=ue(f,0)),s[f]>a[f]&&(c|=ue(f,1))}const u=new Map,h=[];if(c!==0)for(let f=r[2];f<=s[2];f++)for(let x=r[1];x<=s[1];x++)for(let S=r[0];S<=s[0];S++){const B=[S,x,f];let _=0;for(let E=0;E<3;E++)B[E]<n[E]?_|=ue(E,0):B[E]>a[E]&&(_|=ue(E,1));_===0||e(S,x,f)||(_&_-1?h.push({mask:_,at:B}):u.set(_,[...u.get(_)??[],B]))}let m=0;for(const f of u.keys())m|=f;const v=h.filter(f=>(f.mask&m)===0).map(f=>f.at);return{clamped:m,filled:v,waiting:[...u.values(),...v.map(f=>[f])]}}function lo(i,t,e){const r=[],s=[0,1,2].map(a=>Math.floor(i[a]/e[a])),n=[0,1,2].map(a=>Math.floor((t[a]-1)/e[a]));for(let a=s[2];a<=n[2];a++)for(let c=s[1];c<=n[1];c++)for(let u=s[0];u<=n[0];u++)r.push([u,c,a]);return r}me=class{constructor(i=32){this.capacity=i,this.samples=[]}add(i){this.samples.push(i),this.samples.length>this.capacity&&this.samples.shift()}get value(){return this.samples.length?this.samples.reduce((i,t)=>i+t,0)/this.samples.length:0}get count(){return this.samples.length}};const Ls=1e4;Xi=class{constructor(){this.totalBytesDownloaded=0,this.requestCount=0,this.recentDownloads=[]}record(i,t=1){this.totalBytesDownloaded+=i,this.requestCount+=t;const e=performance.now();this.recentDownloads.push({timestamp:e,bytes:i}),this.recentDownloads[0].timestamp<=e-2*Ls&&this.prune(e)}prune(i){const t=i-Ls;this.recentDownloads=this.recentDownloads.filter(e=>e.timestamp>t)}getStats(){const i=performance.now();this.prune(i);const t=this.recentDownloads.reduce((r,s)=>r+s.bytes,0),e=this.recentDownloads.length>0?Math.max(1e3,i-this.recentDownloads[0].timestamp):0;return{totalBytesDownloaded:this.totalBytesDownloaded,recentBytesPerSecond:e>0?t/e*1e3:0,requestCount:this.requestCount}}};const uo=2e5,ho=192*1024*1024,fo=64*1024*1024,mo=8192,po=256,go=65536,wo=100;function yo(){return new so}function yi(i){if(i!==void 0)return typeof i=="string"?i.replace(/\0+$/,"").trim():Array.isArray(i)?i.map(String).join("").trim():String(i)}function xe(i){const t=yi(i);if(t===void 0||t==="")return;const e=Number(t);return Number.isFinite(e)?e:void 0}function Ts(i){const t=yi(i);if(!t)return;const e=t.split(/[\s,]+/).filter(Boolean).map(Number);return e.length>0&&e.every(Number.isFinite)?e:void 0}function Es(i,t){let e=Math.floor(i/4096)^i%4096;return e=Math.imul(e^e>>>16,73244475)>>>0,e=Math.imul(e^e>>>16,73244475)>>>0,((e^e>>>16)>>>0)%t}const Ne=(i,t,e,r)=>(r*i.grid[1]+e)*i.grid[0]+t;class Us{constructor(t,e={}){this.source=t,this.options=e,this.tracker=new Xi,this.file=null,this.raw=null,this.meta=null,this.metadata=null,this.pyramid=[],this.sourceLevels=[],this.brickStatsCache=new Map,this.datasetIndex=new Map,this.format="f16",this.workers=[],this.fetcher=null,this.requestId=0,this.pending=new Map,this.ownerMirror=[],this.load=[],this.fetchAvg=new me,this.assemblyAvg=new me,this.queueAvg=new me,this.clamped=new Map,this.waitingOn=new Map,this.stale=[],this.staleTimer=null,this.staleListener=null,this.allChannels=[],this.activeChannels=[],this.timepoint=e.timepoint??0}async setTargetFormat(t){this.format=t==="r8unorm"?"u8":"f16"}setBrickStaleListener(t){this.staleListener=t}rangeSource(){if(typeof this.source!="string")return Wa(this.source);const t=Ga(this.source);return{async read(e,r,s){let n;for(let a=0;a<4;a++)try{return await t.read(e,r,s)}catch(c){if(n=c,s==null?void 0:s.aborted)throw c;const u=c instanceof Error?c.message:String(c);if(/HTTP 4\d\d|ignored the HTTP Range/.test(u))throw c;await new Promise(h=>setTimeout(h,250*2**a))}throw n}}}async initialize(){if(this.metadata)return this.metadata;const t=this.rangeSource(),e=Ms(t,{pageSize:16*1024,maxPages:mo});this.raw=t,this.meta=e,await e.read(0,1048576).catch(()=>{});const r=await or.open(t,{meta:e});this.file=r;const s=[],n=await r.get("/DataSet");if(!(n instanceof le))throw new pe(["Not an Imaris 5.5 file (missing /DataSet group)"]);const a=(await n.keys()).map(O=>({k:O,m:/^Resolution ?Level (\d+)$/.exec(O)})).filter(O=>O.m).sort((O,X)=>Number(O.m[1])-Number(X.m[1])),c=`TimePoint ${this.timepoint}`,u=[],h=[],m=await Promise.all(a.map(async({k:O})=>{const X=await r.get(`/DataSet/${O}/${c}/Channel 0`);return X instanceof le?X.attrs():null}));for(let O=0;O<a.length;O++){const X=m[O];if(!X)break;const at=xe(X.ImageSizeX),st=xe(X.ImageSizeY),Y=xe(X.ImageSizeZ);if(!at||!st||!Y)break;u.push({index:Number(a[O].m[1]),dims:[at,st,Y]}),h.push(X)}if(u.length===0)throw new pe([`IMS file has no ResolutionLevel / ${c} / Channel 0 data`]);this.sourceLevels=u,u[0].dims[2]<2&&s.push("IMS volume is not 3D (ImageSizeZ must be greater than 1)");const v=await r.get(`/DataSet/${a[0].k}/${c}`),f=v instanceof le?(await v.keys()).filter(O=>/^Channel \d+$/.test(O)).length:1,x=await r.get(`/DataSet/ResolutionLevel ${u[0].index}/TimePoint ${this.timepoint}/Channel 0/Data`);if(!(x instanceof cr))throw new Error("IMS dataset missing for the finest level");const S=x.dtype;if((!(S.class==="uint"&&(S.size===1||S.size===2)||S.class==="int"&&S.size===2||S.class==="float"&&S.size===4)||!S.littleEndian)&&s.push(`Data type ${S.class}${S.size*8}${S.littleEndian?"":" (big-endian)"} is not supported`),s.length>0)throw new pe(s);const B=await r.get("/DataSetInfo"),_=B instanceof le?B:null,E=S.class==="float"?1:2**(S.size*8)-1;this.allChannels=await Promise.all(Array.from({length:f},async(O,X)=>{const at=X===0?h[0]:await(async()=>{const J=await r.get(`/DataSet/${a[0].k}/${c}/Channel ${X}`);return J instanceof le?J.attrs():{}})(),st=_?await _.get(`Channel ${X}`):null,Y=st instanceof le?await st.attrs():{},q=xe(at.HistogramMin),G=xe(at.HistogramMax);let Q=q??0,Z=G??E;S.class!=="float"&&(Q=Math.max(0,Q)),Z>Q||(Z=Q+1);const ot=Ts(Y.Color),bt=ot&&ot.length>=3?[Math.min(1,Math.max(0,ot[0])),Math.min(1,Math.max(0,ot[1])),Math.min(1,Math.max(0,ot[2]))]:[1,1,1],et=Ts(Y.ColorRange),tt=yi(Y.Name);return{index:X,name:tt&&tt!=="(name not specified)"?tt:`Channel ${X}`,color:bt,range:[Q,Z],displayRange:et&&et.length>=2?[et[0],et[1]]:null}}));const U=(this.options.channels??[]).filter(O=>Number.isInteger(O)&&O>=0&&O<f).filter((O,X,at)=>at.indexOf(O)===X);this.activeChannels=(U.length>0?U:Array.from({length:f},(O,X)=>X)).slice(0,ge),f>ge&&U.length===0&&console.info(`[Kiln] IMS has ${f} channels; showing ${ge} at a time (choose with the channel picker)`);let $,N="ims";const W=_?await _.get("Image"):null;if(W instanceof le){const O=await W.attrs(),[X,at,st]=u[0].dims,Y=ot=>{const bt=xe(O[`ExtMin${ot}`]),et=xe(O[`ExtMax${ot}`]);return bt!==void 0&&et!==void 0?Math.abs(et-bt):void 0},q=Y(0),G=Y(1),Q=Y(2);q&&G&&Q&&($=[q/X,G/at,Q/st]);const Z=yi(O.Name);Z&&Z!=="(name not specified)"&&(N=Z)}N==="ims"&&typeof this.source=="string"?N=decodeURIComponent(this.source.split("/").pop()??"ims"):N==="ims"&&typeof this.source!="string"&&(N=this.source.name),this.pyramid=oo(u);const I=this.activeChannels.map(O=>this.allChannels[O]),F=O=>{const[X,at]=O.range,[st,Y]=O.displayRange??O.range,q=Math.min(at,Math.max(X,st)),G=Math.min(at,Math.max(q+(at-X)*.001,Y));return{start:q,end:G,min:X,max:at}};this.metadata={name:N,dimensions:u[0].dims,voxelSpacing:$,brickSize:At,physicalBrickSize:Ct,maxLod:this.pyramid.length-1,levels:this.pyramid.map(O=>({lod:O.lod,dimensions:O.dims,brickGrid:O.brickGrid,brickCount:O.brickGrid[0]*O.brickGrid[1]*O.brickGrid[2]})),bitDepth:this.format==="u8"?8:16,window:I[0]?F(I[0]):void 0,channelWindows:I.map(F),channelNames:I.map(O=>O.name),channelColors:I.map(O=>O.color),numChannels:Math.max(1,I.length),isFloat:!1,compression:x.filters.map(O=>O.name).join("+")||"none",sourceDataType:`${S.class}${S.size*8}`};const V=this.pyramid[this.pyramid.length-1].source;return await Promise.all(this.activeChannels.map(O=>this.openDataset(V,O))),this.metadata}start(){if(this.fetcher||!this.raw)return;const t=typeof this.source=="string",e=navigator.hardwareConcurrency||4,r=Math.max(1,Math.min(this.options.workers??(t?Math.ceil(e/2):e-1),t?4:8));this.fetcher=new io(this.raw,{budgetBytes:t?ho:fo,persistKey:t&&this.options.persistentCache!==!1?new URL(this.source,location.href).href:void 0,onFetched:(n,a)=>this.tracker.record(n,a),onCached:n=>this.chunkCached(n)});const s=Math.min(no,ao/r);for(let n=0;n<r;n++){const a=yo();a.onmessage=c=>this.onWorkerMessage(c.data),a.onerror=c=>console.error("[Kiln] IMS worker error",c.message),a.postMessage({type:"init",chunkBudget:s}),this.workers.push(a),this.load.push(0),this.ownerMirror.push(new er(s*.9,c=>c))}this.prefetchIndexes(this.activeChannels)}prefetchIndexes(t){const e=this.file,r=[...new Set(this.pyramid.map(s=>s.source))].reverse();(async()=>{var s;for(const n of r){if(this.file!==e)return;await Promise.all(t.map(a=>this.openDataset(n,a).catch(()=>null)))}this.file===e&&((s=this.meta)==null||s.setMaxPages(po))})()}onWorkerMessage(t){const e=this.pending.get(t.id);e&&(this.pending.delete(t.id),this.load[e.worker]--,t.error?e.reject(new Error(t.error)):e.resolve(t))}call(t,e,r=[]){return new Promise((s,n)=>{this.pending.set(e.id,{worker:t,resolve:s,reject:n}),this.load[t]++,this.workers[t].postMessage(e,r)})}leastLoaded(){let t=0;for(let e=1;e<this.load.length;e++)this.load[e]<this.load[t]&&(t=e);return t}async extract(t,e,r,s,n,a){const c=t.address[e],u=t.size[e],h=Es(c,this.workers.length),m=t.chunkShape[0]*t.chunkShape[1]*t.chunkShape[2]*2,v=async x=>{let S=null;if(x){if(n!=null&&n.aborted)throw new DOMException("Aborted","AbortError");S=await this.fetcher.get({address:c,size:u},n,a)}const B={type:"extract",id:++this.requestId,address:c,bytes:S,filters:t.dataset.filters,filterMask:t.filterMask.get(e)??0,dtype:{class:t.dataset.dtype.class,size:t.dataset.dtype.size},chunkShape:t.chunkShape,normLo:s[0],normHi:s[1],region:r};return this.call(h,B)};let f=await v(!this.ownerMirror[h].has(c));if(f.missing&&(this.ownerMirror[h].delete(c),f=await v(!0)),f.error||!f.data)throw new Error(f.error??"IMS chunk extract failed");return this.ownerMirror[h].set(c,m),new Uint16Array(f.data)}openDataset(t,e){const r=`${t}:${e}`;let s=this.datasetIndex.get(r);return s||(s=(async()=>{const n=await this.file.get(`/DataSet/ResolutionLevel ${t}/TimePoint ${this.timepoint}/Channel ${e}/Data`);if(!(n instanceof cr))throw new Error(`IMS dataset missing for level ${t} channel ${e}`);const a=n.chunkShape??n.shape,c=[a[2],a[1],a[0]],u=[Math.ceil(n.shape[2]/c[0]),Math.ceil(n.shape[1]/c[1]),Math.ceil(n.shape[0]/c[2])],h=u[0]*u[1]*u[2],m={dataset:n,chunkShape:c,grid:u,address:new Float64Array(h).fill(-1),size:new Uint32Array(h),filterMask:new Map};if(n.chunkShape)for(const v of await n.chunks()){const f=Ne(m,Math.floor(v.offset[2]/c[0]),Math.floor(v.offset[1]/c[1]),Math.floor(v.offset[0]/c[2]));f>=h||(m.address[f]=v.address,m.size[f]=v.size,v.filterMask!==0&&m.filterMask.set(f,v.filterMask))}return m})(),s.catch(()=>this.datasetIndex.delete(r)),this.datasetIndex.set(r,s)),s}getMetadata(){if(!this.metadata)throw new Error("Metadata not loaded. Call initialize() first.");return this.metadata}getBrickGrid(t){const e=this.pyramid[t];if(!e)throw new Error(`LOD level ${t} not found`);return e.brickGrid}async loadBrick(t,e,r,s,n=0,a,c=0){const u=this.pyramid[t],h=this.activeChannels[n];if(!this.metadata||!u||h===void 0)return null;const[m,v,f]=u.brickGrid;if(e<0||r<0||s<0||e>=m||r>=v||s>=f)return null;this.start();try{const x=await this.openDataset(u.source,h),S=this.sourceLevels.find(et=>et.index===u.source);let B=ur(e,u.dims[0],S.dims[0],u.ratio[0]),_=ur(r,u.dims[1],S.dims[1],u.ratio[1]),E=ur(s,u.dims[2],S.dims[2],u.ratio[2]),U=null;if(t<this.pyramid.length-1){U=co([B,_,E],x.chunkShape,(tt,J,dt)=>this.isCached(x,Ne(x,tt,J,dt)));const et=U.clamped;et&ue(0,0)&&(B=Be(B,0)),et&ue(0,1)&&(B=Be(B,1)),et&ue(1,0)&&(_=Be(_,0)),et&ue(1,1)&&(_=Be(_,1)),et&ue(2,0)&&(E=Be(E,0)),et&ue(2,1)&&(E=Be(E,1))}const $=[B.lo,_.lo,E.lo],N=[B.hi,_.hi,E.hi],W=Ct,I=this.allChannels[h],F=[I.range[0],I.range[1]],V=performance.now(),O=[],X=[],at=new Set(U==null?void 0:U.filled.map(([et,tt,J])=>Ne(x,et,tt,J))),[st,Y,q]=x.chunkShape;for(const[et,tt,J]of lo($,N,x.chunkShape)){const dt=Ne(x,et,tt,J);if(!(x.address[dt]>=0))continue;const ct=Math.max($[0],et*st),ft=Math.max($[1],tt*Y),mt=Math.max($[2],J*q),D=Math.min(N[0],(et+1)*st),H=Math.min(N[1],(tt+1)*Y),A=Math.min(N[2],(J+1)*q);if(at.has(dt)){X.push([ct,ft,mt,D,H,A]);continue}const l=[ct-et*st,ft-tt*Y,mt-J*q,D-et*st,H-tt*Y,A-J*q];O.push(this.extract(x,dt,l,F,a,c).then(y=>({x0:ct,y0:ft,z0:mt,sx:D-ct,sy:H-ft,sz:A-mt,data:y})))}if(O.length===0){const et={min:0,max:0,avg:0};return this.cacheBrickStats(t,e,r,s,et),{data:this.format==="u8"?new Uint8Array(W*W*W):new Uint16Array(W*W*W),...et}}const G=await Promise.all(O);if(a!=null&&a.aborted)return null;const Q=performance.now(),Z=await this.call(this.leastLoaded(),{type:"assemble",id:++this.requestId,pieces:G,lo:$,hi:N,fills:X,rx:B.ranges,ry:_.ranges,rz:E.ranges,format:this.format},G.map(et=>et.data.buffer));if(Z.error||!Z.data)throw new Error(Z.error??"IMS brick assembly failed");this.fetchAvg.add(Q-V),this.assemblyAvg.add(Z.assemblyMs),this.queueAvg.add(performance.now()-Q-Z.assemblyMs);const ot={min:Z.min,max:Z.max,avg:Z.avg};this.cacheBrickStats(t,e,r,s,ot);const bt=this.format==="u8"?new Uint8Array(Z.data):new Uint16Array(Z.data);return this.watchClamped({lod:t,bx:e,by:r,bz:s,channelIndex:n},x,U),{data:bt,...ot}}catch(x){return a!=null&&a.aborted||x instanceof Error&&x.message==="cancelled"||console.warn(`[Kiln] IMS brick lod${t}:${e}-${r}-${s} ch${n} failed:`,x),null}}isCached(t,e){var n,a;const r=t.address[e];if(!(r>=0))return!0;const s=Es(r,this.workers.length);return!!((n=this.ownerMirror[s])!=null&&n.has(r))||!!((a=this.fetcher)!=null&&a.has(r,t.size[e]))}watchClamped(t,e,r){const s=`${t.lod}:${t.bx}/${t.by}/${t.bz}:${t.channelIndex}`;if(this.unwatchClamped(s),!r||r.waiting.length===0)return;const n={...t,key:s,waiting:[]};for(const a of r.waiting){const c=new Set;for(const[u,h,m]of a){const v=Ne(e,u,h,m);this.isCached(e,v)||c.add(e.address[v])}n.waiting.push(c)}if(n.waiting.some(a=>a.size===0)){this.markStale(n);return}this.clamped.set(s,n);for(const a of n.waiting)for(const c of a){let u=this.waitingOn.get(c);u||(u=new Set,this.waitingOn.set(c,u)),u.add(n)}if(this.clamped.size>go){const a=this.clamped.values().next().value;this.unwatchClamped(a.key),this.markStale(a)}}unwatchClamped(t){const e=this.clamped.get(t);if(e){this.clamped.delete(t);for(const r of e.waiting)for(const s of r){const n=this.waitingOn.get(s);n==null||n.delete(e),(n==null?void 0:n.size)===0&&this.waitingOn.delete(s)}}}chunkCached(t){const e=this.waitingOn.get(t);if(e){this.waitingOn.delete(t);for(const r of e){let s=!1;for(const n of r.waiting)n.delete(t)&&n.size===0&&(s=!0);s&&(this.unwatchClamped(r.key),this.markStale(r))}}}markStale(t){this.stale.push(t),this.staleTimer??(this.staleTimer=setTimeout(()=>{var r;this.staleTimer=null;const e=this.stale;this.stale=[];for(const s of e)(r=this.staleListener)==null||r.call(this,s.lod,s.bx,s.by,s.bz,s.channelIndex)},wo))}async isBrickEmpty(t,e,r,s,n){var a;return ro({lod:t,bx:e,by:r,bz:s,maxLod:((a=this.metadata)==null?void 0:a.maxLod)??t,threshold:n??1,getStats:(c,u,h,m)=>this.brickStatsCache.get(`${c}:${u}/${h}/${m}`)??null})}getNetworkStats(){return this.tracker.getStats()}getPipelineTimings(){return{avgQueueMs:this.queueAvg.value,avgFetchMs:this.fetchAvg.value,avgAssemblyMs:this.assemblyAvg.value,sampleCount:this.fetchAvg.count}}dispose(){var t;for(const e of this.workers)e.terminate();this.workers=[],this.ownerMirror=[],this.load=[],(t=this.fetcher)==null||t.dispose(),this.fetcher=null;for(const e of this.pending.values())e.reject(new Error("cancelled"));this.pending.clear(),this.brickStatsCache.clear(),this.datasetIndex.clear(),this.clamped.clear(),this.waitingOn.clear(),this.stale=[],this.staleTimer!==null&&clearTimeout(this.staleTimer),this.staleTimer=null,this.staleListener=null,this.metadata=null,this.file=null,this.raw=null,this.meta=null}cacheBrickStats(t,e,r,s,n){const a=`${t}:${e}/${r}/${s}`,c=this.brickStatsCache.get(a);for(this.brickStatsCache.set(a,c?{min:Math.min(c.min,n.min),max:Math.max(c.max,n.max),avg:Math.max(c.avg,n.avg)}:n);this.brickStatsCache.size>uo;){const u=this.brickStatsCache.keys().next().value;if(u===void 0)break;this.brickStatsCache.delete(u)}}}const bo=/\.ims$/i,vo=1024,Ds=[137,72,68,70,13,10,26,10];function xo(i){try{return new URL(i,"http://local.invalid").pathname}catch{return i}}function bi(i){return bo.test(xo(i))}function Fs(i){return i.length<Ds.length?!1:Ds.every((t,e)=>i[e]===t)}async function Mo(i){try{const t=await fetch(i,{headers:{Range:`bytes=0-${vo-1}`}});if(t.status===404||t.status===403)return{status:"absent"};if(!t.ok&&t.status!==206)return{status:"error",error:new Error(`HTTP ${t.status} probing IMS`)};if((t.headers.get("content-type")??"").includes("text/html"))return{status:"absent"};const e=new Uint8Array(await t.arrayBuffer());return{status:Fs(e)?"ims":"absent"}}catch(t){return{status:"error",error:t}}}async function hr(i){if(!bi(i))return!1;const t=await Mo(i);if(t.status==="error")throw t.error??new Error("Failed to probe IMS");return t.status==="ims"}async function So(i){return await hr(i)?[]:["No Imaris HDF5 file found at this URL (expected .ims with HDF5 magic)"]}async function ko(i){if(!i.name.toLowerCase().endsWith(".ims"))return["Expected an Imaris .ims file"];const t=new Uint8Array(await i.slice(0,8).arrayBuffer());return Fs(t)?[]:["Not an Imaris HDF5 file (missing HDF5 magic)"]}function Ao(){return"showDirectoryPicker"in window}async function Co(){if(!Ao())throw new Error("File System Access API not supported");const i=await window.showDirectoryPicker({mode:"read"});return await ga(i),i}async function zo(){if(!("showOpenFilePicker"in window))throw new Error("File System Access API not supported");const[i]=await window.showOpenFilePicker({multiple:!1,types:[{description:"Imaris files",accept:{"application/octet-stream":[".ims"]}}]});if(!i)throw new Error("No file selected");return await wa(i),i}async function vi(i){try{const t=await i.queryPermission({mode:"read"});return t==="granted"||t==="denied"||t==="prompt"?t:"prompt"}catch{return"denied"}}async function Po(i){const t=await vi(i);if(t==="granted")return!0;if(t==="denied")return!1;try{return await i.requestPermission({mode:"read"})==="granted"}catch(e){return console.warn("[Kiln] requestPermission failed:",e),!1}}async function Io(){const i=await ya();if(!i)return null;try{return await vi(i),i}catch{return await Zi(),null}}async function _o(){const i=await ba();if(!i)return null;try{return await vi(i),i}catch{return await Zi(),null}}function Os(i,t,e,r={}){return t!==void 0&&e!==void 0&&(r={...r,headers:{...r.headers,Range:`bytes=${t}-${t+e-1}`}}),fetch(i,r)}function Bo(i,t){return{...i,...t,headers:{...i.headers,...t.headers}}}function $s(i,t){const e=typeof i=="string"?new URL(i):i;e.pathname.endsWith("/")||(e.pathname+="/");const r=new URL(t.slice(1),e);return r.search=e.search,r}async function Rs(i){if(i.status!==404){if(i.status===200||i.status===206)return new Uint8Array(await i.arrayBuffer());throw new Error(`Unexpected response status ${i.status} ${i.statusText}`)}}async function Lo(i,t,e,r){if(r)return fetch(i,{...e,headers:{...e.headers,Range:`bytes=-${t}`}});let s=await fetch(i,{...e,method:"HEAD"});if(!s.ok)return s;let n=s.headers.get("Content-Length"),a=Number(n);return Os(i,a-t,a,e)}class To{constructor(t,e={}){_t(this,Qe);Ft(this,"url");_t(this,Ze);_t(this,Je);this.url=t,zt(this,Ze,e.overrides??{}),zt(this,Je,e.useSuffixRequest??!1)}async get(t,e={}){let r=$s(this.url,t).href,s=await fetch(r,rs(this,Qe,as).call(this,e));return Rs(s)}async getRange(t,e,r={}){let s=$s(this.url,t),n=rs(this,Qe,as).call(this,r),a;return"suffixLength"in e?a=await Lo(s,e.suffixLength,n,gt(this,Je)):a=await Os(s,e.offset,e.length,n),Rs(a)}}Ze=new WeakMap,Je=new WeakMap,Qe=new WeakSet,as=function(t){return Bo(gt(this,Ze),t)};class Ns{constructor(t,e,r){_t(this,se);typeof t=="number"?zt(this,se,new Uint8Array(t)):t instanceof ArrayBuffer?zt(this,se,new Uint8Array(t,e,r)):zt(this,se,new Uint8Array(Array.from(t,s=>s?1:0)))}get BYTES_PER_ELEMENT(){return 1}get byteOffset(){return gt(this,se).byteOffset}get byteLength(){return gt(this,se).byteLength}get buffer(){return gt(this,se).buffer}get length(){return gt(this,se).length}get(t){let e=gt(this,se)[t];return typeof e=="number"?e!==0:e}set(t,e){gt(this,se)[t]=e?1:0}fill(t){gt(this,se).fill(t?1:0)}*[Symbol.iterator](){for(let t=0;t<this.length;t++)yield this.get(t)}}se=new WeakMap;class dr{constructor(t,e,r,s){Ft(this,"_data");Ft(this,"chars");_t(this,Ue);if(this.chars=t,zt(this,Ue,new TextEncoder),typeof e=="number")this._data=new Uint8Array(e*t);else if(e instanceof ArrayBuffer)s&&(s=s*t),this._data=new Uint8Array(e,r,s);else{let n=Array.from(e);this._data=new Uint8Array(n.length*t);for(let a=0;a<n.length;a++)this.set(a,n[a])}}get BYTES_PER_ELEMENT(){return this.chars}get byteOffset(){return this._data.byteOffset}get byteLength(){return this._data.byteLength}get buffer(){return this._data.buffer}get length(){return this.byteLength/this.BYTES_PER_ELEMENT}get(t){const e=new Uint8Array(this.buffer,this.byteOffset+this.chars*t,this.chars);return new TextDecoder().decode(e).replace(/\x00/g,"")}set(t,e){const r=new Uint8Array(this.buffer,this.byteOffset+this.chars*t,this.chars);r.fill(0),r.set(gt(this,Ue).encode(e))}fill(t){const e=gt(this,Ue).encode(t);for(let r=0;r<this.length;r++)this._data.set(e,r*this.chars)}*[Symbol.iterator](){for(let t=0;t<this.length;t++)yield this.get(t)}}Ue=new WeakMap;const Zr=class Zr{constructor(t,e,r,s){_t(this,Gt);Ft(this,"chars");if(this.chars=t,typeof e=="number")zt(this,Gt,new Int32Array(e*t));else if(e instanceof ArrayBuffer)s&&(s*=t),zt(this,Gt,new Int32Array(e,r,s));else{const n=e,a=new Zr(t,1);zt(this,Gt,new Int32Array(function*(){for(let c of n)a.set(0,c),yield*gt(a,Gt)}()))}}get BYTES_PER_ELEMENT(){return gt(this,Gt).BYTES_PER_ELEMENT*this.chars}get byteLength(){return gt(this,Gt).byteLength}get byteOffset(){return gt(this,Gt).byteOffset}get buffer(){return gt(this,Gt).buffer}get length(){return gt(this,Gt).length/this.chars}get(t){const e=this.chars*t;let r="";for(let s=0;s<this.chars;s++)r+=String.fromCodePoint(gt(this,Gt)[e+s]);return r.replace(/\u0000/g,"")}set(t,e){const r=this.chars*t,s=gt(this,Gt).subarray(r,r+this.chars);s.fill(0);for(let n=0;n<this.chars;n++)s[n]=e.codePointAt(n)??0}fill(t){this.set(0,t);let e=gt(this,Gt).subarray(0,this.chars);for(let r=1;r<this.length;r++)gt(this,Gt).set(e,r*this.chars)}*[Symbol.iterator](){for(let t=0;t<this.length;t++)yield this.get(t)}};Gt=new WeakMap;let Ge=Zr;function We(i){const t=new TextDecoder().decode(i);return JSON.parse(t)}function Gs(i,t){const e=t/2,r=t-1;let s=0;for(let n=0;n<i.length;n+=t)for(let a=0;a<e;a+=1)s=i[n+a],i[n+a]=i[n+r-a],i[n+r-a]=s}function Ws(i){if(i==="v2:object")return globalThis.Array;let t=i.match(/v2:([US])(\d+)/);if(t){let[,r,s]=t;return(r==="U"?Ge:dr).bind(null,Number(s))}if(i==="string")return globalThis.Array;let e={int8:Int8Array,int16:Int16Array,int32:Int32Array,int64:globalThis.BigInt64Array,uint8:Uint8Array,uint16:Uint16Array,uint32:Uint32Array,uint64:globalThis.BigUint64Array,float16:globalThis.Float16Array,float32:Float32Array,float64:Float64Array,bool:Ns}[i];return Lt(e,`Unknown or unsupported data_type: ${i}`),e}function Me(i,t){const e=i.length;typeof t=="string"&&(t=t==="C"?Array.from({length:e},(n,a)=>a):Array.from({length:e},(n,a)=>e-1-a)),Lt(e===t.length,"Order length must match the number of dimensions.");let r=1,s=new Array(e);for(let n=t.length-1;n>=0;n--)s[t[n]]=r,r*=i[t[n]];return s}function Eo({name:i,configuration:t}){if(i==="default"){const e=(t==null?void 0:t.separator)??"/";return r=>["c",...r].join(e)}if(i==="v2"){const e=(t==null?void 0:t.separator)??".";return r=>r.join(e)||"0"}throw new Error(`Unknown chunk key encoding: ${i}`)}function Uo(i){if(i==="|O")return{data_type:"v2:object"};let t=i.match(/^([<|>])(.*)$/);Lt(t,`Invalid dtype: ${i}`);let[,e,r]=t,s={b1:"bool",i1:"int8",u1:"uint8",i2:"int16",u2:"uint16",i4:"int32",u4:"uint32",i8:"int64",u8:"uint64",f2:"float16",f4:"float32",f8:"float64"}[r]??(r.startsWith("S")||r.startsWith("U")?`v2:${r}`:void 0);return Lt(s,`Unsupported or unknown dtype: ${i}`),e==="|"?{data_type:s}:{data_type:s,endian:e==="<"?"little":"big"}}function Do(i,t={}){let e=[],r=Uo(i.dtype);i.order==="F"&&e.push({name:"transpose",configuration:{order:"F"}}),"endian"in r&&r.endian==="big"&&e.push({name:"bytes",configuration:{endian:"big"}});for(let{id:s,...n}of i.filters??[])e.push({name:s,configuration:n});if(i.compressor){let{id:s,...n}=i.compressor;e.push({name:s,configuration:n})}return{zarr_format:3,node_type:"array",shape:i.shape,data_type:r.data_type,chunk_grid:{name:"regular",configuration:{chunk_shape:i.chunks}},chunk_key_encoding:{name:"v2",configuration:{separator:i.dimension_separator??"."}},codecs:e,fill_value:i.fill_value,attributes:t}}function Fo(i,t={}){return{zarr_format:3,node_type:"group",attributes:t}}function Oo(i,t){if(t!=="number"&&t!=="bigint"&&t!=="boolean"&&t!=="object"&&t!=="string")return i===t;let e=i==="bool";if(t==="boolean")return e;let r=i.startsWith("v2:U")||i.startsWith("v2:S")||i==="string";if(t==="string")return r;let s=i==="int64"||i==="uint64";if(t==="bigint")return s;let n=i==="v2:object";return t==="object"?n:!r&&!s&&!e&&!n}function $o(i){return(i==null?void 0:i.name)==="sharding_indexed"}function Vs(i){return(i.data_type==="uint64"||i.data_type==="int64")&&i.fill_value!=null?BigInt(i.fill_value):i.fill_value}function qs(i,...t){if(!t.some(e=>i instanceof e))throw i}function Lt(i,t=""){if(!i)throw new Error(t)}async function Ys(i,{format:t,signal:e}){const r=i instanceof Response?i:new Response(i);Lt(r.body,"Response does not contain body.");try{return await new Response(r.body.pipeThrough(new DecompressionStream(t),{signal:e})).arrayBuffer()}catch{throw e==null||e.throwIfAborted(),new Error(`Failed to decode ${t}`)}}class fr{constructor(t,e){Ft(this,"kind","array_to_array");Lt(t.keepbits>=0,"keepbits must be zero or positive")}static fromConfig(t,e){return new fr(t,e)}encode(t){throw new Error("`BitroundCodec.encode` is not implemented. Please open an issue at https://github.com/manzt/zarrita.js/issues.")}decode(t){return t}}const Hs=Ro();function Ro(){const i=new Uint32Array([305419896]);return new Uint8Array(i.buffer,i.byteOffset,i.byteLength)[0]!==18}function js(i){return"BYTES_PER_ELEMENT"in i?i.BYTES_PER_ELEMENT:4}const Jr=class Jr{constructor(t,e){Ft(this,"kind","array_to_bytes");_t(this,ti);_t(this,ye);_t(this,ei);_t(this,ii);_t(this,De);zt(this,De,t==null?void 0:t.endian),zt(this,ye,Ws(e.data_type)),zt(this,ii,e.shape),zt(this,ti,Me(e.shape,"C"));const r=new(gt(this,ye))(0);zt(this,ei,r.BYTES_PER_ELEMENT)}static fromConfig(t,e){return new Jr(t,e)}encode(t){let e=new Uint8Array(t.data.buffer);return Hs&&gt(this,De)==="big"&&Gs(e,js(gt(this,ye))),e}decode(t){return Hs&&gt(this,De)==="big"&&Gs(t,js(gt(this,ye))),{data:new(gt(this,ye))(t.buffer,t.byteOffset,t.byteLength/gt(this,ei)),shape:gt(this,ii),stride:gt(this,ti)}}};ti=new WeakMap,ye=new WeakMap,ei=new WeakMap,ii=new WeakMap,De=new WeakMap;let xi=Jr;class mr{constructor(){Ft(this,"kind","bytes_to_bytes")}static fromConfig(){return new mr}encode(t){throw new Error("Not implemented")}decode(t){return new Uint8Array(t.buffer,t.byteOffset,t.byteLength-4)}}class pr{constructor(){Ft(this,"kind","bytes_to_bytes")}static fromConfig(t){return new pr}encode(t){throw new Error("Gzip encoding is not enabled by default. Please register a custom codec with `numcodecs/gzip`.")}async decode(t){const e=await Ys(t,{format:"gzip"});return new Uint8Array(e)}}function No(i,t){return Lt(!Number.isNaN(t),"JsonCodec allow_nan is false but NaN was encountered during encoding."),Lt(t!==Number.POSITIVE_INFINITY,"JsonCodec allow_nan is false but Infinity was encountered during encoding."),Lt(t!==Number.NEGATIVE_INFINITY,"JsonCodec allow_nan is false but -Infinity was encountered during encoding."),t}function Go(i,t){return t instanceof Object&&!Array.isArray(t)?Object.keys(t).sort().reduce((e,r)=>(e[r]=t[r],e),{}):t}const Qr=class Qr{constructor(t={}){Ft(this,"configuration");Ft(this,"kind","array_to_bytes");_t(this,ri);_t(this,si);this.configuration=t;const{encoding:e="utf-8",skipkeys:r=!1,ensure_ascii:s=!0,check_circular:n=!0,allow_nan:a=!0,sort_keys:c=!0,indent:u,strict:h=!0}=t;let m=t.separators;m||(u?m=[", ",": "]:m=[",",":"]),zt(this,ri,{encoding:e,skipkeys:r,ensure_ascii:s,check_circular:n,allow_nan:a,indent:u,separators:m,sort_keys:c}),zt(this,si,{strict:h})}static fromConfig(t){return new Qr(t)}encode(t){const{indent:e,encoding:r,ensure_ascii:s,check_circular:n,allow_nan:a,sort_keys:c}=gt(this,ri);Lt(r==="utf-8","JsonCodec does not yet support non-utf-8 encoding.");const u=[];Lt(n,"JsonCodec does not yet support skipping the check for circular references during encoding."),a||u.push(No),c&&u.push(Go);const h=Array.from(t.data);h.push("|O"),h.push(t.shape);let m;u.length&&(m=(f,x)=>{let S=x;for(let B of u)S=B(f,S);return S});let v=JSON.stringify(h,m,e);return s&&(v=v.replace(/[\u007F-\uFFFF]/g,f=>{const x=`0000${f.charCodeAt(0).toString(16)}`;return`\\u${x.substring(x.length-4)}`})),new TextEncoder().encode(v)}decode(t){const{strict:e}=gt(this,si);Lt(e,"JsonCodec does not yet support non-strict decoding.");const r=We(t),s=r.pop();r.pop(),Lt(s,"0D not implemented for JsonCodec.");const n=Me(s,"C");return{data:r,shape:s,stride:n}}};ri=new WeakMap,si=new WeakMap;let gr=Qr;function Xs(i){return i instanceof Ns||i instanceof dr||i instanceof Ge?new Proxy(i,{get(t,e){return t.get(Number(e))},set(t,e,r){return t.set(Number(e),r),!0}}):i}function Wo(i,t){let e;return i.data instanceof dr||i.data instanceof Ge?e=new i.constructor(i.data.length,i.data.chars):e=new i.constructor(i.data.length),{data:e,shape:i.shape,stride:Me(i.shape,t)}}function Vo(i,t){let e=Wo(i,t),r=i.shape.length,s=i.data.length,n=Array(r).fill(0),a=Xs(i.data),c=Xs(e.data);for(let u=0;u<s;u++){let h=0;for(let m=0;m<r;m++)h+=n[m]*e.stride[m];c[h]=a[u],n[0]+=1;for(let m=0;m<r;m++)if(n[m]===i.shape[m]){if(m+1===r)break;n[m]=0,n[m+1]+=1}}return e}function qo(i){let t=i.shape.length;return Lt(t===i.stride.length,"Shape and stride must have the same length."),i.stride.map((e,r)=>({stride:e,index:r})).sort((e,r)=>r.stride-e.stride).map(e=>e.index)}function Yo(i,t){let e=qo(i);return Lt(e.length===t.length,"Orders must match"),e.every((r,s)=>r===t[s])}const ts=class ts{constructor(t,e){Ft(this,"kind","array_to_array");_t(this,ni);_t(this,Fe);let r=t.order??"C",s=e.shape.length,n=new Array(s),a=new Array(s);if(r==="C")for(let c=0;c<s;++c)n[c]=c,a[c]=c;else if(r==="F")for(let c=0;c<s;++c)n[c]=s-c-1,a[c]=s-c-1;else n=r,n.forEach((c,u)=>{Lt(a[c]===void 0,`Invalid permutation: ${JSON.stringify(r)}`),a[c]=u});zt(this,ni,n),zt(this,Fe,a)}static fromConfig(t,e){return new ts(t,e)}encode(t){return Yo(t,gt(this,Fe))?t:Vo(t,gt(this,Fe))}decode(t){return{data:t.data,shape:t.shape,stride:Me(t.shape,gt(this,ni))}}};ni=new WeakMap,Fe=new WeakMap;let wr=ts;const es=class es{constructor(t){Ft(this,"kind","array_to_bytes");_t(this,ai);_t(this,oi);zt(this,ai,t),zt(this,oi,Me(t,"C"))}static fromConfig(t,e){return new es(e.shape)}encode(t){throw new Error("Method not implemented.")}decode(t){let e=new TextDecoder,r=new DataView(t.buffer),s=Array(r.getUint32(0,!0)),n=4;for(let a=0;a<s.length;a++){let c=r.getUint32(n,!0);n+=4,s[a]=e.decode(t.buffer.slice(n,n+c)),n+=c}return{data:s,shape:gt(this,ai),stride:gt(this,oi)}}};ai=new WeakMap,oi=new WeakMap;let yr=es;class br{constructor(){Ft(this,"kind","bytes_to_bytes")}static fromConfig(t){return new br}encode(t){throw new Error("Zlib encoding is not enabled by default. Please register a codec with `numcodecs/zlib`.")}async decode(t){const e=await Ys(t,{format:"deflate"});return new Uint8Array(e)}}function Ho(){return new Map().set("blosc",()=>import("./blosc-Df5UkH12-Bd-WBnex.js").then(i=>i.default)).set("lz4",()=>import("./lz4-BnwBNtrd-Dtt0F9ER.js").then(i=>i.default)).set("zstd",()=>import("./zstd-Cdrn-L9K-DwO7jmmy.js").then(i=>i.default)).set("gzip",()=>pr).set("zlib",()=>br).set("transpose",()=>wr).set("bytes",()=>xi).set("crc32c",()=>mr).set("vlen-utf8",()=>yr).set("json2",()=>gr).set("bitround",()=>fr)}const jo=Ho();function vr(i){let t;return{async encode(e){t||(t=await Ks(i));for(const s of t.array_to_array)e=await s.encode(e);let r=await t.array_to_bytes.encode(e);for(const s of t.bytes_to_bytes)r=await s.encode(r);return r},async decode(e){t||(t=await Ks(i));for(let s=t.bytes_to_bytes.length-1;s>=0;s--)e=await t.bytes_to_bytes[s].decode(e);let r=await t.array_to_bytes.decode(e);for(let s=t.array_to_array.length-1;s>=0;s--)r=await t.array_to_array[s].decode(r);return r}}}async function Ks(i){let t=i.codecs.map(async n=>{var c;let a=await((c=jo.get(n.name))==null?void 0:c());return Lt(a,`Unknown codec: ${n.name}`),{Codec:a,meta:n}}),e=[],r,s=[];for await(let{Codec:n,meta:a}of t){let c=n.fromConfig(a.configuration,i);switch(c.kind){case"array_to_array":e.push(c);break;case"array_to_bytes":r=c;break;default:s.push(c)}}return r||(Lt(Xo(i),`Cannot encode ${i.data_type} to bytes without a codec`),r=xi.fromConfig({endian:"little"},i)),{array_to_array:e,array_to_bytes:r,bytes_to_bytes:s}}function Xo(i){return i.data_type!=="v2:object"&&i.data_type!=="string"}class Ve extends Error{constructor(t,e={}){super(`Node not found: ${t}`,e),this.name="NodeNotFoundError"}}class xr extends Error{constructor(t){super(`Missing key: ${t}`),this.name="KeyError"}}const Zs=0xffffffffffffffffn;function Ko(i,t,e,r){Lt(i.store.getRange,"Store does not support range requests");let s=i.store.getRange.bind(i.store),n=t.map((m,v)=>m/r.chunk_shape[v]),a=vr({data_type:"uint64",shape:[...n,2],codecs:r.index_codecs}),c=4,u=16*n.reduce((m,v)=>m*v,1),h={};return async(m,v)=>{let f=m.map((W,I)=>Math.floor(W/n[I])),x=i.resolve(e(f)).path;x in h||(h[x]=(async()=>{let W=await s(x,{suffixLength:u+c},v);return W?await a.decode(W):null})().catch(W=>{throw delete h[x],W}));let S=await h[x];if(S===null)return;let{data:B,shape:_,stride:E}=S,U=m.map((W,I)=>W%_[I]).reduce((W,I,F)=>W+I*E[F],0),$=B[U],N=B[U+1];if(!($===Zs&&N===Zs))return s(x,{offset:Number($),length:Number(N)},v)}}class Se{constructor(t,e="/"){Ft(this,"store");Ft(this,"path");this.store=t,this.path=e}resolve(t){let e=new URL(`file://${this.path.endsWith("/")?this.path:`${this.path}/`}`);return new Se(this.store,decodeURIComponent(new URL(t,e).pathname))}}hi=function(i){return new Se(i??new Map)};class Mr extends Se{constructor(e,r,s){super(e,r);Ft(this,"kind","group");_t(this,ci);zt(this,ci,s)}get attrs(){return gt(this,ci).attributes}}ci=new WeakMap;function Js(i){var t,e;return((e=(t=i.find(r=>r.name==="transpose"))==null?void 0:t.configuration)==null?void 0:e.order)??"C"}const Mi=Symbol("zarrita.context");function Zo(i,t){let{configuration:e}=t.codecs.find($o)??{},r={encode_chunk_key:Eo(t.chunk_key_encoding),TypedArray:Ws(t.data_type),fill_value:t.fill_value};if(e){let n=Js(e.codecs);return{...r,kind:"sharded",chunk_shape:e.chunk_shape,codec:vr({data_type:t.data_type,shape:e.chunk_shape,codecs:e.codecs}),get_strides(a){return Me(a,n)},get_chunk_bytes:Ko(i,t.chunk_grid.configuration.chunk_shape,r.encode_chunk_key,e)}}let s=Js(t.codecs);return{...r,kind:"regular",chunk_shape:t.chunk_grid.configuration.chunk_shape,codec:vr({data_type:t.data_type,shape:t.chunk_grid.configuration.chunk_shape,codecs:t.codecs}),get_strides(n){return Me(n,s)},async get_chunk_bytes(n,a){let c=r.encode_chunk_key(n),u=i.resolve(c).path;return i.store.get(u,a)}}}let Si=(oa=class extends(aa=Se,na=Mi,aa){constructor(t,e,r){super(t,e);Ft(this,"kind","array");_t(this,be);Ft(this,na);zt(this,be,{...r,fill_value:Vs(r)}),this[Mi]=Zo(this,gt(this,be))}get attrs(){return gt(this,be).attributes}get shape(){return gt(this,be).shape}get chunks(){return this[Mi].chunk_shape}get dtype(){return gt(this,be).data_type}async getChunk(t,e){let r=this[Mi],s=await r.get_chunk_bytes(t,e);if(!s){let n=r.chunk_shape.reduce((c,u)=>c*u,1),a=new r.TypedArray(n);return a.fill(r.fill_value),{data:a,shape:r.chunk_shape,stride:r.get_strides(r.chunk_shape)}}return r.codec.decode(s)}is(t){return Oo(this.dtype,t)}},be=new WeakMap,oa),ki=Jo();function Jo(){let i=new WeakMap;function t(e){let r=i.get(e)??{v2:0,v3:0};return i.set(e,r),r}return{increment(e,r){t(e)[r]+=1},version_max(e){let r=t(e);return r.v3>r.v2?"v3":"v2"}}}async function Qo(i){let t=await i.store.get(i.resolve(".zattrs").path);return t?We(t):{}}async function tc(i,t={}){let e="store"in i?i:new Se(i),r={};return(t.attrs??!0)&&(r=await Qo(e)),t.kind==="array"?Qs(e,r):t.kind==="group"?tn(e,r):Qs(e,r).catch(s=>(qs(s,Ve),tn(e,r)))}async function Qs(i,t){let{path:e}=i.resolve(".zarray"),r=await i.store.get(e);if(!r)throw new Ve("v2 array",{cause:new xr(e)});return ki.increment(i.store,"v2"),new Si(i.store,i.path,Do(We(r),t))}async function tn(i,t){let{path:e}=i.resolve(".zgroup"),r=await i.store.get(e);if(!r)throw new Ve("v2 group",{cause:new xr(e)});return ki.increment(i.store,"v2"),new Mr(i.store,i.path,Fo(We(r),t))}async function ec(i){let{store:t,path:e}=i.resolve("zarr.json"),r=await i.store.get(e);if(!r)throw new Ve("v3 array or group",{cause:new xr(e)});let s=We(r);return s.node_type==="array"&&(s.fill_value=Vs(s)),s.node_type==="array"?new Si(t,i.path,s):new Mr(t,i.path,s)}async function ic(i,t={}){let e="store"in i?i:new Se(i),r=await ec(e);if(ki.increment(e.store,"v3"),t.kind===void 0||t.kind==="array"&&r instanceof Si||t.kind==="group"&&r instanceof Mr)return r;let s=r instanceof Si?"array":"group";throw new Error(`Expected node of kind ${t.kind}, found ${s}.`)}te=async function(i,t={}){let e="store"in i?i.store:i,r=ki.version_max(e),s=r==="v2"?te.v2:te.v3,n=r==="v2"?te.v3:te.v2;return s(i,t).catch(a=>(qs(a,Ve),n(i,t)))},te.v2=tc,te.v3=ic;class en{constructor(t){this.dirs=new Map,this.dirs.set("",Promise.resolve(t))}dir(t){const e=t.join("/");let r=this.dirs.get(e);if(!r){const s=t[t.length-1];r=this.dir(t.slice(0,-1)).then(n=>n.getDirectoryHandle(s)),r.catch(()=>this.dirs.delete(e)),this.dirs.set(e,r)}return r}async get(t){try{const e=t.split("/").filter(s=>s),r=await(await(await this.dir(e.slice(0,-1))).getFileHandle(e[e.length-1])).getFile();return new Uint8Array(await r.arrayBuffer())}catch{return}}}function rc(i,t){const e=new URL(typeof i=="string"?i:i.href);e.pathname.endsWith("/")||(e.pathname+="/");const r=new URL(t.slice(1),e);return r.search=e.search,r.href}const ke=3,Sr=[250,1e3,4e3];function kr(i){return new Promise(t=>setTimeout(t,i))}const sc=/(^|\/)(zarr\.json|\.zarray|\.zattrs|\.zgroup|\.zmetadata)$/;ss=class{constructor(i,t){this.bytesFetched=0,this.requestCount=0,this.inner=new To(i,{overrides:t==null?void 0:t.overrides}),this.baseUrl=i,this.overrides=t==null?void 0:t.overrides,this.metadata=(t==null?void 0:t.metadata)??new Map}async get(i,t){if(!sc.test(i))return this.fetchKey(i,t);const e=this.metadata.get(i);if(e!==void 0)return e??void 0;const r=await this.fetchKey(i,t);return this.metadata.set(i,r??null),r}async fetchKey(i,t){const e=rc(this.baseUrl,i),r={...this.overrides,...t};for(let s=0;s<=ke;s++){let n;this.requestCount++;try{n=await fetch(e,r)}catch(a){if(a instanceof DOMException&&a.name==="AbortError")throw a;if(s<ke){await kr(Sr[s]);continue}throw new Error(`Network error fetching ${i} after ${ke+1} attempts`)}if(n.status===404||n.status===403)return;if(n.status===200||n.status===206){if((n.headers.get("content-type")??"").includes("text/html"))return;const a=new Uint8Array(await n.arrayBuffer());return this.bytesFetched+=a.byteLength,a}if(s<ke){await kr(Sr[s]);continue}throw new Error(`HTTP ${n.status} fetching ${i} after ${ke+1} attempts`)}}async getRange(i,t,e){for(let r=0;r<=ke;r++){this.requestCount++;try{const s=await this.inner.getRange(i,t,e);return s&&(this.bytesFetched+=s.byteLength),s}catch(s){if(s instanceof DOMException&&s.name==="AbortError")throw s;if(s instanceof Error&&s.message.includes("403"))return;if(r<ke){await kr(Sr[r]);continue}throw s}}}},ui=async function(i){const t=i.attrs,e=Ci(t);if(e)return{group:i,attrs:t,ms:e,prefix:""};try{const r=await te(i.resolve("0"),{kind:"group"}),s=r.attrs,n=Ci(s);if(n)return{group:r,attrs:s,ms:n,prefix:"0/"}}catch{}return null};const nc=["/zarr.json","/.zgroup","/.zarray"];function ac(i,t){if(!t||typeof t!="object")return!1;const e=t;return i==="/zarr.json"?e.zarr_format===3&&(e.node_type==="group"||e.node_type==="array"):i==="/.zgroup"?e.zarr_format===2:i==="/.zarray"?e.zarr_format===2&&("shape"in e||"chunks"in e):!1}async function oc(i,t){try{const e=await fetch(`${i}${t}`);if(e.status===404||e.status===403)return{status:"absent"};if(!e.ok)return{status:"error",error:new Error(`HTTP ${e.status} probing ${t}`)};if((e.headers.get("content-type")??"").includes("text/html"))return{status:"absent"};try{const r=JSON.parse(await e.text());return{status:ac(t,r)?"hit":"absent"}}catch(r){return r instanceof SyntaxError?{status:"absent"}:{status:"error",error:r}}}catch(e){return{status:"error",error:e}}}async function rn(i){var r;if(bi(i))return!1;const t=i.replace(/\/$/,""),e=await Promise.all(nc.map(s=>oc(t,s)));if(e.some(s=>s.status==="hit"))return!0;if(e.every(s=>s.status==="absent"))return!1;throw((r=e.find(s=>s.status==="error"))==null?void 0:r.error)??new Error("Failed to probe zarr metadata")}function Ai(i){return!i||!Array.isArray(i)||i.length===0?[{name:"z",type:"space"},{name:"y",type:"space"},{name:"x",type:"space"}]:i.map(t=>{if(typeof t=="string")return{name:t,type:t==="t"?"time":t==="c"?"channel":"space"};const e=t,r=e.name??"",s=e.type??(r==="t"?"time":r==="c"?"channel":"space");return{name:r,type:s}})}function Ci(i){var t,e,r;return((e=(t=i.ome)==null?void 0:t.multiscales)==null?void 0:e[0])??((r=i.multiscales)==null?void 0:r[0])??null}function Ar(i,t,e,r){const s=[],n=Ai(i.axes);i.version&&i.version!=="0.5"&&console.warn(`[Kiln] OME-NGFF version "${i.version}" detected \u2014 parsing best-effort`),n.some(u=>u.type==="time")&&console.warn("[Kiln] Time series detected \u2014 loading timepoint 0 only");const a=n.findIndex(u=>u.type==="channel");a>=0&&(t[a]??1)>6&&console.warn(`[Kiln] Multi-channel dataset has ${t[a]} channels \u2014 only first 6 will be rendered`);const c=r&&Cr(a,t,r);return c&&s.push(c),["uint8","uint16","float32","float64"].includes(e)?e==="float64"&&console.warn("[Kiln] float64 detected \u2014 will be read as float32 (precision loss possible)"):s.push(`Data type "${e}" is not supported (only uint8, uint16, or float32)`),s}function Cr(i,t,e){if(i<0||(t[i]??1)<=1)return null;const r=e[i]??1;return r>1?`Chunks hold ${r} channels each; only one channel per chunk is supported (re-chunk with a channel chunk size of 1)`:null}function sn(i,t){const e=Ai(i.axes).findIndex(r=>r.type==="channel");return e<0?1:Math.max(1,t[e]??1)}async function nn(i){var a;const t=await ui(i);if(!t)return{reasons:["No OME-NGFF multiscales metadata found"],numChannels:1};const{group:e,ms:r}=t,s=(a=r.datasets[0])==null?void 0:a.path;if(!s)return{reasons:["Dataset has no array entries"],numChannels:1};const n=await te(e.resolve(s),{kind:"array"});return{reasons:Ar(r,n.shape,String(n.dtype),n.chunks),numChannels:sn(r,n.shape)}}async function zr(i){const t=new ss(i.replace(/\/$/,"")),e=await te(hi(t),{kind:"group"});return nn(e)}async function an(i){return(await zr(i)).reasons}async function Pr(i){const t=new en(i),e=await te(hi(t),{kind:"group"});return nn(e)}async function on(i){return(await Pr(i)).reasons}const cc=Object.freeze(Object.defineProperty({__proto__:null,countChannels:sn,extractMultiscales:Ci,isRemoteZarr:rn,normalizeAxes:Ai,openMultiscales:ui,packedChannelsReason:Cr,preValidateLocalZarr:on,preValidateRemoteZarr:an,probeLocalZarr:Pr,probeRemoteZarr:zr,validateZarrSupport:Ar},Symbol.toStringTag,{value:"Module"}));ns=async function(i,t){var n;const e=async a=>{const c=await i.get(a).catch(()=>{});return c?JSON.parse(new TextDecoder().decode(c)):null},r=await e(`/${t}/.zarray`);if(r){const a=r.compressor;return a?a.id==="blosc"?`blosc/${a.cname??"lz4"}`:String(a.id):void 0}const s=await e(`/${t}/zarr.json`);if(s!=null&&s.codecs)return(n=s.codecs.find(a=>["blosc","zstd","gzip","zlib","bz2","lz4"].includes(a.name)))==null?void 0:n.name},ji=(Oe=class{constructor(){this.metadata=null,this.brickStatsCache=new Map,this.networkTracker=new Xi}getMetadata(){if(!this.metadata)throw new Error("Metadata not loaded. Call initialize() first.");return this.metadata}getBrickGrid(t){const e=this.getMetadata().levels.find(r=>r.lod===t);if(!e)throw new Error(`LOD level ${t} not found`);return e.brickGrid}async isBrickEmpty(t,e,r,s,n){const a=`${t}:${e}/${r}/${s}`,c=this.brickStatsCache.get(a);return c?(this.brickStatsCache.delete(a),this.brickStatsCache.set(a,c),c.max<(n??1)):!1}getNetworkStats(){return this.networkTracker.getStats()}recordDownload(t,e=1){this.networkTracker.record(t,e)}cacheBrickStats(t,e,r,s,n){const a=`${t}:${e}/${r}/${s}`,c=this.brickStatsCache.get(a);for(c?(this.brickStatsCache.delete(a),this.brickStatsCache.set(a,{min:Math.min(c.min,n.min),max:Math.max(c.max,n.max),avg:(c.avg+n.avg)/2})):this.brickStatsCache.set(a,n);this.brickStatsCache.size>ji.MAX_STATS_ENTRIES;){const u=this.brickStatsCache.keys().next().value;this.brickStatsCache.delete(u)}}parseOmeMetadata(t,e,r){var st;const s=t.ome,n=Ci(t);if(!n)throw new pe(["No OME-NGFF multiscales metadata found"]);const a=n.datasets.length,c=Ai(n.axes).findIndex(Y=>Y.type==="channel"),u=c>=0?Math.max(1,e[0].shape[c]??1):1,h=e[0].dtype,m=Ar(n,e[0].shape,String(h),e[0].chunks);for(const Y of e.slice(1)){const q=Cr(c,Y.shape,Y.chunks);q&&!m.includes(q)&&m.push(q)}if(m.length>0)throw new pe(m);const v=String(h);let f,x=!1;v==="uint8"||v==="int8"?f=8:v==="uint16"||v==="int16"?f=16:v==="float32"||v==="float64"?(f=16,x=!0):f=8;let S;const B=((st=n.datasets[0])==null?void 0:st.coordinateTransformations)??n.coordinateTransformations;if(B){const Y=B.find(q=>q.type==="scale");if(Y!=null&&Y.scale){const q=Y.scale;S=[q[q.length-1],q[q.length-2],q[q.length-3]]}}const _=e[0].shape,E=[_[_.length-1],_[_.length-2],_[_.length-3]],U=[],$=e.map((Y,q)=>{const G=Y.shape,Q=G[G.length-1],Z=G[G.length-2],ot=G[G.length-3],bt=Math.ceil(E[0]/(1<<q)),et=Math.ceil(E[1]/(1<<q)),tt=Math.ceil(E[2]/(1<<q)),J=Y.chunks,dt=G.length-3;U.push({scaleX:Q/bt,scaleY:Z/et,scaleZ:ot/tt,actualDimX:Q,actualDimY:Z,actualDimZ:ot,csx:J[J.length-1],csy:J[J.length-2],csz:J[J.length-3],shapePrefixLength:dt,channelAxisIdx:c});const ct=[Math.ceil(bt/At),Math.ceil(et/At),Math.ceil(tt/At)];return{lod:q,dimensions:[bt,et,tt],brickGrid:ct,brickCount:ct[0]*ct[1]*ct[2]}});let N,W;const I=s==null?void 0:s.omero;Array.isArray(I==null?void 0:I.channels)&&I.channels.length>0&&(W=I.channels.map(Y=>Y==null?void 0:Y.window),N=W[0]);let F;x&&N&&(F=[N.min,N.max]);const V={name:r,dimensions:$[0].dimensions,voxelSpacing:S,brickSize:At,physicalBrickSize:Ct,maxLod:a-1,levels:$,bitDepth:f,window:N,channelWindows:W,numChannels:u,isFloat:x,dataRange:F},O=U[0],X=(Y,q,G)=>Math.max(1,Math.min(Math.ceil(Y/q),Math.floor((Ct-1)*G/q)+1)),at=X(O.actualDimX,O.csx,O.scaleX)*X(O.actualDimY,O.csy,O.scaleY)*X(O.actualDimZ,O.csz,O.scaleZ)*u;return at>16&&console.warn(`[Kiln] Up to ${at} chunk reads per full-resolution brick (chunks ${O.csx}\xD7${O.csy}\xD7${O.csz}${u>1?`, ${u} channels`:""}); chunks of \u226564 per axis (or Zarr v3 sharding) load faster.`),{metadata:V,lodParams:U}}},Oe.MAX_STATS_ENTRIES=1e5,Oe),fa=function(i,t,e,r){return Math.floor(Math.floor(Math.max(0,i*r-1)*t)/e)};function lc(i,t,e,r,s,n){const a=(f,x,S,B)=>{const _=f*s-1,E=Math.floor(Math.max(0,_)*x),U=Math.min(S-1,Math.floor((_+n-1)*x)),$=Math.floor(E/B),N=new Int32Array(n),W=new Int32Array(n);for(let I=0;I<n;I++){const F=Math.max(E,Math.min(U,Math.round((_+I)*x))),V=Math.floor(F/B);N[I]=V-$,W[I]=F-V*B}return{minC:$,maxC:Math.floor(U/B),chunk:N,off:W}},c=a(t,i.scaleX,i.actualDimX,i.csx),u=a(e,i.scaleY,i.actualDimY,i.csy),h=a(r,i.scaleZ,i.actualDimZ,i.csz),m=c.maxC-c.minC+1,v=u.maxC-u.minC+1;return{physical:n,minCx:c.minC,minCy:u.minC,minCz:h.minC,maxCx:c.maxC,maxCy:u.maxC,maxCz:h.maxC,ncx:m,ncy:v,count:m*v*(h.maxC-h.minC+1),chunkX:c.chunk,chunkY:u.chunk,chunkZ:h.chunk,offX:c.off,offY:u.off,offZ:h.off}}function uc(i,t,e,r,s){const n=new Array(i.shapePrefixLength+3).fill(0);return i.channelAxisIdx>=0&&i.channelAxisIdx<i.shapePrefixLength&&(n[i.channelAxisIdx]=t),n[i.shapePrefixLength]=e,n[i.shapePrefixLength+1]=r,n[i.shapePrefixLength+2]=s,n}function hc(i,t,e){const r=i.physical,s=new Array(i.count).fill(null),n=new Int32Array(i.count),a=new Int32Array(i.count);for(let $=0;$<i.count;$++){const N=t[$];N&&(s[$]=N.data,n[$]=N.shape[N.shape.length-1],a[$]=n[$]*N.shape[N.shape.length-2])}const c=e.out==="u16"?new Uint16Array(r*r*r):new Uint8Array(r*r*r),{isFloat:u,floatMin:h,floatMax:m}=e,v=m-h,f=!u&&e.encode==="f16"?gs():null,x=!u&&e.encode==="high-byte";let S=Number.POSITIVE_INFINITY,B=Number.NEGATIVE_INFINITY,_=0,E=Number.POSITIVE_INFINITY,U=Number.NEGATIVE_INFINITY;for(let $=0;$<r;$++){const N=i.chunkZ[$]*i.ncy*i.ncx,W=i.offZ[$];for(let I=0;I<r;I++){const F=N+i.chunkY[I]*i.ncx,V=i.offY[I],O=($*r+I)*r;for(let X=0;X<r;X++){const at=F+i.chunkX[X],st=s[at];if(!st)continue;const Y=st[W*a[at]+V*n[at]+i.offX[X]];let q;if(u){const G=v>0?Math.max(0,Math.min(1,(Y-h)/v)):0;q=Math.round(G*65535),c[O+X]=ms(Math.max(-65504,Math.min(65504,Y))),Number.isFinite(Y)&&(Y<E&&(E=Y),Y>U&&(U=Y))}else q=Y,c[O+X]=f?f[Y]:x?Y>>8:Y;q<S&&(S=q),q>B&&(B=q),_+=q}}}return{data:c,min:S===Number.POSITIVE_INFINITY?0:S,max:B===Number.NEGATIVE_INFINITY?0:B,avg:_/(r*r*r),rawMin:u&&Number.isFinite(E)?E:void 0,rawMax:u&&Number.isFinite(U)?U:void 0}}const dc=128*1024*1024;class fc extends ji{constructor(t){super(),this.arrays=[],this.lodParams=[],this.targetFormat="r16float",this.chunks=new er(dc,e=>ArrayBuffer.isView(e.data)?e.data.byteLength:e.data.length*2),this.decoding=new Map,this.fetchAvg=new me,this.assemblyAvg=new me,this.dirHandle=t}setTargetFormat(t){this.targetFormat=t}async initialize(){if(this.metadata)return this.metadata;const t=new en(this.dirHandle),e=await te(hi(t),{kind:"group"}),r=await ui(e);if(!r)throw new pe(["No OME-NGFF multiscales metadata found"]);const{group:s,attrs:n,ms:a,prefix:c}=r;this.arrays=await Promise.all(a.datasets.map(v=>te(s.resolve(v.path),{kind:"array"})));const u=this.dirHandle.name.replace(/\.ome\.zarr|\.zarr/,""),{metadata:h,lodParams:m}=this.parseOmeMetadata(n,this.arrays,u);return h.isFloat&&!h.dataRange&&(h.dataRange=[0,1]),h.compression=await ns(t,`${c}${a.datasets[0].path}`),this.metadata=h,this.lodParams=m,this.metadata}async loadBrick(t,e,r,s,n=0){const a=this.metadata;if(!a)return null;const c=a.levels.find(u=>u.lod===t);if(!c||e<0||e>=c.brickGrid[0]||r<0||r>=c.brickGrid[1]||s<0||s>=c.brickGrid[2])return null;try{const u=await this.assemble(a,t,e,r,s,n),{min:h,max:m,avg:v}=u;return this.cacheBrickStats(t,e,r,s,{min:h,max:m,avg:v}),this.recordDownload(u.data.byteLength),u}catch(u){return console.warn(`Failed to load brick lod${t}:${e}-${r}-${s}:`,u),null}}getPipelineTimings(){return{avgQueueMs:0,avgFetchMs:this.fetchAvg.value,avgAssemblyMs:this.assemblyAvg.value,sampleCount:this.fetchAvg.count}}chunk(t,e,r,s,n){const a=`${t}:${e}:${r}/${s}/${n}`,c=this.chunks.get(a);if(c)return Promise.resolve(c);let u=this.decoding.get(a);if(!u){const h=uc(this.lodParams[t],e,r,s,n),m=this.arrays;u=m[t].getChunk(h).then(v=>{const f={data:v.data,shape:v.shape};return this.arrays===m&&this.chunks.set(a,f),f}).finally(()=>this.decoding.delete(a)),this.decoding.set(a,u)}return u}async assemble(t,e,r,s,n,a){var _,E;const c=lc(this.lodParams[e],r,s,n,t.brickSize,t.physicalBrickSize),u=performance.now(),h=[];for(let U=c.minCz;U<=c.maxCz;U++)for(let $=c.minCy;$<=c.maxCy;$++)for(let N=c.minCx;N<=c.maxCx;N++)h.push(this.chunk(e,a,U,$,N));const m=await Promise.all(h);this.fetchAvg.add(performance.now()-u);const v=performance.now(),f=t.bitDepth===16,x=t.isFloat??!1,S=f&&!x&&this.targetFormat==="r8unorm",B=hc(c,m,{isFloat:x,floatMin:((_=t.dataRange)==null?void 0:_[0])??0,floatMax:((E=t.dataRange)==null?void 0:E[1])??1,out:f&&!S?"u16":"u8",encode:S?"high-byte":f?"f16":"raw"});return this.assemblyAvg.add(performance.now()-v),B}dispose(){this.brickStatsCache.clear(),this.chunks.clear(),this.decoding.clear(),this.arrays=[]}}const Tt=16,Ae=0,he=3,ee=6,Ce=10,qe=13,ze=14,cn=1/255,mc=.99,pc=1e-4,gc=.3,wc=.01,yc=1.3,bc=Math.PI/4;function Ye(i){return Math.log(Math.max(1e-4,i))}function ln(i){const t=Math.min(.999999,Math.max(1e-6,i));return Math.log(t/(1-t))}function vc(i,t,e,r=bc){const s=.5*e/Math.tan(r/2);return{view:i,fx:s,fy:s,cx:t/2,cy:e/2,width:t,height:e}}function xc(i,t,e,r){return[1-2*(e*e+r*r),2*(t*e-i*r),2*(t*r+i*e),2*(t*e+i*r),1-2*(t*t+r*r),2*(e*r-i*t),2*(t*r-i*e),2*(e*r+i*t),1-2*(t*t+e*e)]}const Ir=.28209479177387814;function _r(i,t,e){const r=i[0];if(!r)return zi(0);const s=i.reduce((u,h)=>u+h.count,0),n=new Float32Array(s*Tt);let a=0;i.forEach((u,h)=>{const m=u.count*Tt;n.set(u.params.subarray(0,m),a);const v=t==null?void 0:t[h];if(v!==void 0)for(let f=a+ze;f<a+m;f+=Tt)n[f]=v;a+=m});const c={...r,count:s,params:n};return t&&(c.channelComposite=e??r.channelComposite??"over"),c}function Mc(i,t,e){return _r([i],[t],e)}function Sc(i){const t=i.params,e=Tt,r=[],s=new Map;for(let a=0;a<i.count;){const c=t[a*e+ze];let u=a+1;for(;u<i.count&&t[u*e+ze]===c;)u++;r.push(a,u),s.set(c,(s.get(c)??0)+u-a),a=u}const n=new Map;for(const[a,c]of s)n.set(a,{...i,count:0,params:new Float32Array(c*e)});for(let a=0;a<r.length;a+=2){const c=r[a],u=r[a+1],h=n.get(t[c*e+ze]);h.params.set(t.subarray(c*e,u*e),h.count*e),h.count+=u-c}return n}function zi(i){return{count:i,params:new Float32Array(i*Tt)}}function Br(i,t,e={}){return{count:t,params:i,antialiased:!0,...e.worldScale!==void 0?{worldScale:e.worldScale}:{},...e.worldUnit!==void 0?{worldUnit:e.worldUnit}:{}}}function kc(i,t,e){const r=i.params,s=t*Tt;r[s+Ae]=e.x,r[s+Ae+1]=e.y,r[s+Ae+2]=e.z,r[s+he]=Math.log(Math.max(1e-7,e.sx)),r[s+he+1]=Math.log(Math.max(1e-7,e.sy)),r[s+he+2]=Math.log(Math.max(1e-7,e.sz)),r[s+ee]=e.qw,r[s+ee+1]=e.qx,r[s+ee+2]=e.qy,r[s+ee+3]=e.qz,r[s+Ce]=Ye(e.r),r[s+Ce+1]=Ye(e.g),r[s+Ce+2]=Ye(e.b),r[s+qe]=ln(e.opacity)}const un=["x","y","z","nx","ny","nz","f_dc_0","f_dc_1","f_dc_2","opacity","scale_0","scale_1","scale_2","rot_0","rot_1","rot_2","rot_3"];function Lr(i,t=1){const e=i.count,r=!!i.channelComposite,s=["ply","format binary_little_endian 1.0","comment kiln-render gaussian splats"];i.antialiased&&s.push("comment kiln mip_filter 1"),i.channelComposite&&s.push(`comment kiln channel_composite ${i.channelComposite}`),i.worldScale&&(s.push(`comment kiln world_scale ${i.worldScale}`),i.worldUnit&&s.push(`comment kiln world_unit ${i.worldUnit}`)),s.push(`element vertex ${e}`);for(const v of un)s.push(`property float ${v}`);r&&s.push("property float channel"),s.push(`end_header
`);const n=new TextEncoder;let a=n.encode(s.join(`
`));a.length%4&&(s[2]+=" ".repeat(4-a.length%4),a=n.encode(s.join(`
`)));const c=un.length+(r?1:0),u=new Uint8Array(a.length+e*c*4);u.set(a);const h=new Float32Array(u.buffer,a.length,e*c),m=i.params;for(let v=0;v<e;v++){const f=v*Tt,x=v*c;h[x]=m[f+Ae],h[x+1]=m[f+Ae+1],h[x+2]=m[f+Ae+2];for(let $=0;$<3;$++)h[x+6+$]=(Math.exp(m[f+Ce+$])*t-.5)/Ir;h[x+9]=m[f+qe],h[x+10]=m[f+he],h[x+11]=m[f+he+1],h[x+12]=m[f+he+2];const S=m[f+ee],B=m[f+ee+1],_=m[f+ee+2],E=m[f+ee+3],U=Math.hypot(S,B,_,E)||1;h[x+13]=S/U,h[x+14]=B/U,h[x+15]=_/U,h[x+16]=E/U,r&&(h[x+17]=m[f+ze])}return u}const hn={char:1,uchar:1,int8:1,uint8:1,short:2,ushort:2,int16:2,uint16:2,int:4,uint:4,int32:4,uint32:4,float:4,float32:4,double:8,float64:8};function Ac(i){switch(i){case"char":case"int8":return(t,e)=>t.getInt8(e);case"uchar":case"uint8":return(t,e)=>t.getUint8(e);case"short":case"int16":return(t,e)=>t.getInt16(e,!0);case"ushort":case"uint16":return(t,e)=>t.getUint16(e,!0);case"int":case"int32":return(t,e)=>t.getInt32(e,!0);case"uint":case"uint32":return(t,e)=>t.getUint32(e,!0);case"double":case"float64":return(t,e)=>t.getFloat64(e,!0);default:return(t,e)=>t.getFloat32(e,!0)}}const Tr=["x","y","z","scale_0","scale_1","scale_2","rot_0","rot_1","rot_2","rot_3","f_dc_0","f_dc_1","f_dc_2","red","green","blue","opacity","channel"],Cc=Math.log(.002),zc=ln(.9);function dn(i){const t=new TextDecoder().decode(i.subarray(0,Math.min(i.length,65536))),e=t.indexOf("end_header");if(!t.startsWith("ply")||e<0)throw new Error("Not a PLY file");const r=new TextEncoder().encode(t.slice(0,t.indexOf(`
`,e)+1)).length,s=t.slice(0,e).split(/\r?\n/);if(!s.some(q=>q.startsWith("format binary_little_endian")))throw new Error("Only binary little-endian PLY files are supported");let n=0,a=!1,c,u,h=!1,m;const v=[];let f=0;for(const q of s){const G=q.trim().split(/\s+/);if(G[0]==="comment"&&G[1]==="kiln"&&G[2]==="world_scale")c=Number(G[3]);else if(G[0]==="comment"&&G[1]==="kiln"&&G[2]==="mip_filter")h=G[3]==="1";else if(G[0]==="comment"&&G[1]==="kiln"&&G[2]==="channel_composite")(G[3]==="over"||G[3]==="add")&&(m=G[3]);else if(G[0]==="comment"&&G[1]==="kiln"&&G[2]==="world_unit")u=G[3];else if(G[0]==="element"){if(a=G[1]==="vertex",a)n=Number(G[2]);else if(n>0&&v.length>0)break}else if(G[0]==="property"&&a){if(G[1]==="list")throw new Error("PLY list properties are not supported");const Q=G[1];v.push({name:G[2],type:Q,offset:f}),f+=hn[Q]??4}}const x=Tr.map(q=>v.find(G=>G.name===q));let S,B,_;const E=i.byteOffset+r;if(f%4===0&&v.every(q=>hn[q.type]===4&&/^float/.test(q.type)))S=E%4===0?new Float32Array(i.buffer,E,n*f/4):new Float32Array(i.slice(r,r+n*f).buffer),B=f/4,_=x.map(q=>q?q.offset/4:-1);else{const q=new DataView(i.buffer,E);B=Tr.length,S=new Float32Array(n*B),_=x.map((G,Q)=>{if(!G)return-1;const Z=Ac(G.type);for(let ot=0;ot<n;ot++)S[ot*B+Q]=Z(q,ot*f+G.offset);return Q})}const U=q=>_[Tr.indexOf(q)],$=U("x"),N=U("y"),W=U("z");if($<0||N<0||W<0)throw new Error("PLY has no x/y/z");const I=[U("scale_0"),U("scale_1"),U("scale_2")],F=[U("rot_0"),U("rot_1"),U("rot_2"),U("rot_3")],V=[U("f_dc_0"),U("f_dc_1"),U("f_dc_2")],O=[U("red"),U("green"),U("blue")],X=U("opacity"),at=U("channel"),st=zi(n);st.worldScale=c,st.worldUnit=u,st.antialiased=h,m&&(st.channelComposite=m);const Y=st.params;for(let q=0;q<n;q++){const G=q*B,Q=q*Tt;Y[Q]=S[G+$],Y[Q+1]=S[G+N],Y[Q+2]=S[G+W];for(let Z=0;Z<3;Z++){const ot=I[Z];Y[Q+he+Z]=ot>=0?S[G+ot]:Cc}if(F[0]>=0)for(let Z=0;Z<4;Z++){const ot=F[Z];Y[Q+ee+Z]=ot>=0?S[G+ot]:0}else Y[Q+ee]=1;for(let Z=0;Z<3;Z++){let ot=1;V[Z]>=0?ot=.5+Ir*S[G+V[Z]]:O[Z]>=0&&(ot=S[G+O[Z]]/255),Y[Q+Ce+Z]=Ye(ot)}Y[Q+qe]=X>=0?S[G+X]:zc,at>=0&&(Y[Q+ze]=S[G+at])}return st}const Pc=5,Er={near:0,scale:0};function fn(i,t,e,r){if(!(r>0))return Er;let s=0,n=0;for(let u=0;u<3;u++){const h=i[u]??0,m=t[u]??0,v=e[u]??0,f=Math.max(m-h,0,h-v);s+=f*f;const x=Math.max(Math.abs(h-m),Math.abs(h-v));n+=x*x}const a=Math.sqrt(s),c=Math.sqrt(n);return{near:a,scale:Math.min(1,r)*Pc/Math.max(1e-6,c-a)}}function Ic(i,t,e){switch(t){case"uniform":return{binding:i,visibility:e,buffer:{type:"uniform"}};case"uniform-dynamic":return{binding:i,visibility:e,buffer:{type:"uniform",hasDynamicOffset:!0}};case"storage":return{binding:i,visibility:e,buffer:{type:"storage"}};case"read-only-storage":return{binding:i,visibility:e,buffer:{type:"read-only-storage"}};case"texture-unfilterable-array":return{binding:i,visibility:e,texture:{sampleType:"unfilterable-float",viewDimension:"2d-array"}}}}const mn=new WeakMap;function _c(i,t,e){let r=mn.get(i);r||(r=new Map,mn.set(i,r));let s=r.get(e);return s||(s=i.createShaderModule({label:t,code:e}),r.set(e,s)),s}function Xt(i,t,e,r,s,n){const a=i.createBindGroupLayout({label:`${t}:layout`,entries:s.map((u,h)=>Ic(h,u,GPUShaderStage.COMPUTE))}),c=i.createComputePipeline({label:t,layout:i.createPipelineLayout({bindGroupLayouts:[a]}),compute:{module:_c(i,t,e),entryPoint:r,constants:n}});return{label:t,pipeline:c,layout:a}}function ie(i,t,e){return i.createBindGroup({label:`${t.label}:bg`,layout:t.layout,entries:e.map((r,s)=>({binding:s,resource:r instanceof GPUBuffer?{buffer:r}:r}))})}const Ur=65535;function Dr(i,t,e,r){if(r<=0)return;i.setPipeline(t.pipeline),i.setBindGroup(0,e);const s=Math.ceil(r);s<=Ur?i.dispatchWorkgroups(s,1,1):i.dispatchWorkgroups(Ur,Math.ceil(s/Ur),1)}const Pi=`
fn linearWorkgroup(wid: vec3u, nwg: vec3u) -> u32 {
  return wid.x + wid.y * nwg.x;
}
`;function vt(i,t,e,r){return i.createBuffer({label:t,size:Math.max(16,Math.ceil(e/4)*4),usage:r})}const It=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC,Ii=GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST;async function He(i,t){await i.mapAsync(GPUMapMode.READ);try{return t(i.getMappedRange())}finally{i.unmap()}}async function _i(i,t,e=0,r=t.size-e){const s=Math.ceil(r/4)*4,n=vt(i,"readback",s,Ii),a=i.createCommandEncoder();a.copyBufferToBuffer(t,e,n,0,s),i.queue.submit([a.finish()]);try{return await He(n,c=>c.slice(0,r))}finally{n.destroy()}}const Pe=1024,Le=8,Te=256,Bc=`
${Pi}

struct SetupParams { srcIndex: u32, numLevels: u32, capacity: u32, _pad: u32 }
struct LevelParams { level: u32, writeSums: u32, _a: u32, _b: u32 }

@group(0) @binding(0) var<uniform> setupParams: SetupParams;
@group(0) @binding(1) var<storage, read> countSrc: array<u32>;
@group(0) @binding(2) var<storage, read_write> setupInfo: array<u32>;
@group(0) @binding(3) var<storage, read_write> setupIndirect: array<u32>;

@compute @workgroup_size(1)
fn setup() {
  var n = min(countSrc[setupParams.srcIndex], setupParams.capacity);
  for (var l = 0u; l < ${Le}u; l++) {
    let blocks = (n + ${Pe-1}u) / ${Pe}u;
    if (l < setupParams.numLevels) {
      setupInfo[l] = n;
      let x = min(blocks, 65535u);
      let y = select(1u, (blocks + 65534u) / 65535u, blocks > 65535u);
      setupIndirect[l * 3u] = x;
      setupIndirect[l * 3u + 1u] = y;
      setupIndirect[l * 3u + 2u] = 1u;
    }
    n = blocks;
  }
}
`,pn=`
${Pi}

struct LevelParams { level: u32, writeSums: u32, _a: u32, _b: u32 }

@group(0) @binding(0) var<storage, read> info: array<u32>;
@group(0) @binding(1) var<uniform> lvl: LevelParams;
@group(0) @binding(2) var<storage, read_write> data: array<u32>;
@group(0) @binding(3) var<storage, read_write> sums: array<u32>;

var<workgroup> wsum: array<u32, 256>;

@compute @workgroup_size(256)
fn scanLocal(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
) {
  let n = info[lvl.level];
  let block = linearWorkgroup(wid, nwg);
  let base = block * ${Pe}u + lid * 4u;
  var v: array<u32, 4>;
  var s = 0u;
  for (var k = 0u; k < 4u; k++) {
    let idx = base + k;
    var x = 0u;
    if (idx < n) { x = data[idx]; }
    v[k] = x;
    s += x;
  }
  wsum[lid] = s;
  workgroupBarrier();
  for (var off = 1u; off < 256u; off <<= 1u) {
    var t = 0u;
    if (lid >= off) { t = wsum[lid - off]; }
    workgroupBarrier();
    wsum[lid] += t;
    workgroupBarrier();
  }
  var run = wsum[lid] - s;
  for (var k = 0u; k < 4u; k++) {
    let idx = base + k;
    if (idx < n) { data[idx] = run; }
    run += v[k];
  }
  if (lid == 255u && lvl.writeSums != 0u) {
    sums[block] = wsum[255];
  }
}

@compute @workgroup_size(256)
fn scanAdd(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
) {
  let n = info[lvl.level];
  let block = linearWorkgroup(wid, nwg);
  let add = sums[block];
  let base = block * ${Pe}u + lid * 4u;
  for (var k = 0u; k < 4u; k++) {
    let idx = base + k;
    if (idx < n) { data[idx] += add; }
  }
}
`,gn=new WeakMap;function Lc(i){let t=gn.get(i);return t||(t={setup:Xt(i,"scan:setup",Bc,"setup",["uniform","read-only-storage","storage","storage"]),local:Xt(i,"scan:local",pn,"scanLocal",["read-only-storage","uniform-dynamic","storage","storage"]),add:Xt(i,"scan:add",pn,"scanAdd",["read-only-storage","uniform-dynamic","storage","storage"])},gn.set(i,t)),t}function Tc(i){let t=1,e=Math.max(1,i);for(;e>Pe;)e=Math.ceil(e/Pe),t++;if(t>Le)throw new Error("scan capacity too large");return t}class wn{constructor(t,e){this.device=t,this.sums=[],this.setupGroups=new Map,this.levelGroups=new Map,this.srcIndexWritten=-1,this.capacity=Math.max(1,e),this.kernels=Lc(t),this.levels=Tc(this.capacity);let r=this.capacity;for(let n=1;n<this.levels;n++)r=Math.ceil(r/Pe),this.sums.push(vt(t,`scan:sums${n}`,r*4,It));this.info=vt(t,"scan:info",Le*4,It),this.indirect=vt(t,"scan:indirect",Le*12,GPUBufferUsage.STORAGE|GPUBufferUsage.INDIRECT),this.setupParams=vt(t,"scan:setup-params",16,GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST),this.levelParams=vt(t,"scan:level-params",Te*Le,GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST);const s=new Uint32Array(Te*Le/4);for(let n=0;n<this.levels;n++)s[n*Te/4]=n,s[n*Te/4+1]=n<this.levels-1?1:0;t.queue.writeBuffer(this.levelParams,0,s),this.dummy=vt(t,"scan:dummy",16,It)}encode(t,e,r){r.index!==this.srcIndexWritten&&(this.device.queue.writeBuffer(this.setupParams,0,new Uint32Array([r.index,this.levels,this.capacity,0])),this.srcIndexWritten=r.index);const s=this.kernels;let n=this.setupGroups.get(r.buffer);n||(n=ie(this.device,s.setup,[this.setupParams,r.buffer,this.info,this.indirect]),this.setupGroups.size>8&&this.setupGroups.clear(),this.setupGroups.set(r.buffer,n)),t.setPipeline(s.setup.pipeline),t.setBindGroup(0,n),t.dispatchWorkgroups(1);const a=this.groupsFor(e);for(let c=0;c<this.levels;c++)t.setPipeline(s.local.pipeline),t.setBindGroup(0,a[c][0],[c*Te]),t.dispatchWorkgroupsIndirect(this.indirect,c*12);for(let c=this.levels-2;c>=0;c--)t.setPipeline(s.add.pipeline),t.setBindGroup(0,a[c][1],[c*Te]),t.dispatchWorkgroupsIndirect(this.indirect,c*12)}groupsFor(t){let e=this.levelGroups.get(t);if(e)return e;e=[];for(let r=0;r<this.levels;r++){const s=r===0?t:this.sums[r-1],n=r<this.levels-1?this.sums[r]:this.dummy,a={buffer:this.levelParams,offset:0,size:16};e.push([ie(this.device,this.kernels.local,[this.info,a,s,n]),ie(this.device,this.kernels.add,[this.info,a,s,n])])}return this.levelGroups.size>8&&this.levelGroups.clear(),this.levelGroups.set(t,e),e}destroy(){for(const t of this.sums)t.destroy();this.info.destroy(),this.indirect.destroy(),this.setupParams.destroy(),this.levelParams.destroy(),this.dummy.destroy()}}const $t=256,Bi=256,Fr=8;function Ec(i){return`
struct SetupParams { srcIndex: u32, capacity: u32, _a: u32, _b: u32 }
struct Info { n: u32, numBlocks: u32, histSize: u32, _pad: u32 }

@group(0) @binding(0) var<uniform> setupParams: SetupParams;
@group(0) @binding(1) var<storage, read> countSrc: array<u32>;
@group(0) @binding(2) var<storage, read_write> setupInfo: Info;
@group(0) @binding(3) var<storage, read_write> setupIndirect: array<u32>;

@compute @workgroup_size(1)
fn setup() {
  let n = min(countSrc[setupParams.srcIndex], setupParams.capacity);
  let blocks = (n + ${$t-1}u) / ${$t}u;
  setupInfo.n = n;
  setupInfo.numBlocks = blocks;
  setupInfo.histSize = blocks * ${i}u;
  setupIndirect[0] = min(blocks, 65535u);
  setupIndirect[1] = select(1u, (blocks + 65534u) / 65535u, blocks > 65535u);
  setupIndirect[2] = 1u;
}
`}function Or(i){return`
${i.subgroups?`enable subgroups;
diagnostic(off, subgroup_uniformity);`:""}
${Pi}

struct Info { n: u32, numBlocks: u32, histSize: u32, _pad: u32 }
struct PassParams { shift: u32, _a: u32, _b: u32, _c: u32 }

@group(0) @binding(0) var<storage, read> info: Info;
@group(0) @binding(1) var<uniform> passParams: PassParams;
@group(0) @binding(2) var<storage, read> keysIn: array<u32>;
@group(0) @binding(3) var<storage, read> valsIn: array<u32>;
@group(0) @binding(4) var<storage, read_write> keysOut: array<u32>;
@group(0) @binding(5) var<storage, read_write> valsOut: array<u32>;
@group(0) @binding(6) var<storage, read_write> hist: array<u32>;

const RADIX: u32 = ${i.radix}u;
const MASK: u32 = ${i.radix-1}u;
`}function Uc(i){return`
${Or(i)}
var<workgroup> localHist: array<atomic<u32>, ${i.radix}>;

@compute @workgroup_size(${$t})
fn histogram(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
) {
  let block = linearWorkgroup(wid, nwg);
  for (var d = lid; d < RADIX; d += ${$t}u) { atomicStore(&localHist[d], 0u); }
  workgroupBarrier();
  let i = block * ${$t}u + lid;
  if (i < info.n) {
    atomicAdd(&localHist[(keysIn[i] >> passParams.shift) & MASK], 1u);
  }
  workgroupBarrier();
  if (block < info.numBlocks) {
    for (var d = lid; d < RADIX; d += ${$t}u) {
      hist[d * info.numBlocks + block] = atomicLoad(&localHist[d]);
    }
  }
}
`}function Dc(i){const t=i.maxSubgroups*i.radix;return`
${Or(i)}
// counts[sg * RADIX + digit] for this block
var<workgroup> counts: array<u32, ${t}>;

fn lanesBelow(lane: u32) -> vec4u {
  var m = vec4u(0u);
  for (var k = 0u; k < 4u; k++) {
    let below = clamp(i32(lane) - i32(k * 32u), 0, 32);
    if (below == 32) { m[k] = 0xffffffffu; }
    else if (below > 0) { m[k] = (1u << u32(below)) - 1u; }
  }
  return m;
}

fn popcount4(m: vec4u) -> u32 {
  let c = countOneBits(m);
  return c.x + c.y + c.z + c.w;
}

@compute @workgroup_size(${$t})
fn scatter(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
  @builtin(subgroup_invocation_id) lane: u32,
  @builtin(subgroup_size) sgSize: u32,
) {
  let block = linearWorkgroup(wid, nwg);
  let numSg = (${$t}u + sgSize - 1u) / sgSize;
  for (var t = lid; t < numSg * RADIX; t += ${$t}u) { counts[t] = 0u; }
  workgroupBarrier();

  let i = block * ${$t}u + lid;
  let valid = i < info.n;
  var key = 0u;
  var val = 0u;
  if (valid) {
    key = keysIn[i];
    val = valsIn[i];
  }
  let d = (key >> passParams.shift) & MASK;
  // Lanes in this subgroup holding the same digit.
  var same = subgroupBallot(valid);
  for (var b = 0u; b < ${i.bits}u; b++) {
    let bit = ((d >> b) & 1u) == 1u;
    let ballot = subgroupBallot(bit);
    same &= select(~ballot, ballot, bit);
  }
  let rank = popcount4(same & lanesBelow(lane));
  let sg = lid / sgSize;
  if (valid && rank == 0u) { counts[sg * RADIX + d] = popcount4(same); }
  workgroupBarrier();
  if (valid) {
    var before = 0u;
    for (var s = 0u; s < sg; s++) { before += counts[s * RADIX + d]; }
    let dst = hist[d * info.numBlocks + block] + before + rank;
    keysOut[dst] = key;
    valsOut[dst] = val;
  }
}
`}function Fc(i){return`
${Or(i)}
// 256 threads \xD7 8 packed words (16 digits \xD7 16-bit counters)
var<workgroup> packed: array<u32, ${$t*8}>;

@compute @workgroup_size(${$t})
fn scatter(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
) {
  let block = linearWorkgroup(wid, nwg);
  let i = block * ${$t}u + lid;
  let valid = i < info.n;
  var key = 0u;
  var val = 0u;
  if (valid) {
    key = keysIn[i];
    val = valsIn[i];
  }
  let d = (key >> passParams.shift) & MASK;
  let word = d >> 1u;
  let half = (d & 1u) * 16u;
  for (var w = 0u; w < 8u; w++) {
    var x = 0u;
    if (valid && w == word) { x = 1u << half; }
    packed[lid * 8u + w] = x;
  }
  workgroupBarrier();
  // Inclusive Hillis\u2013Steele scan of the packed one-hot vectors.
  for (var off = 1u; off < ${$t}u; off <<= 1u) {
    var t: array<u32, 8>;
    if (lid >= off) {
      for (var w = 0u; w < 8u; w++) { t[w] = packed[(lid - off) * 8u + w]; }
    }
    workgroupBarrier();
    if (lid >= off) {
      for (var w = 0u; w < 8u; w++) { packed[lid * 8u + w] += t[w]; }
    }
    workgroupBarrier();
  }
  if (valid) {
    let inclusive = (packed[lid * 8u + word] >> half) & 0xffffu;
    let dst = hist[d * info.numBlocks + block] + inclusive - 1u;
    keysOut[dst] = key;
    valsOut[dst] = val;
  }
}
`}const yn=new WeakMap,bn=["read-only-storage","uniform-dynamic","read-only-storage","read-only-storage","storage","storage","storage"];function Oc(i){var r;const t=((r=i.adapterInfo)==null?void 0:r.subgroupMinSize)??0,e=t>0?Math.ceil($t/t):0;return i.features.has("subgroups")&&e>0&&e<=16?{bits:8,radix:256,subgroups:!0,maxSubgroups:e}:{bits:4,radix:16,subgroups:!1,maxSubgroups:0}}function $c(i){let t=yn.get(i);if(!t){const e=Oc(i);t={variant:e,setup:Xt(i,"radix:setup",Ec(e.radix),"setup",["uniform","read-only-storage","storage","storage"]),histogram:Xt(i,"radix:histogram",Uc(e),"histogram",bn),scatter:Xt(i,"radix:scatter",e.subgroups?Dc(e):Fc(e),"scatter",bn)},yn.set(i,t)}return t}function Rc(i,t){const e=Math.ceil(Math.max(1,Math.min(32,i))/t);return e%2===0?e:e+1}class vn{constructor(t,e){this.device=t,this.groupCache=new Map,this.setupCache=new Map,this.lastSrcIndex=-1,this.bufferIds=new WeakMap,this.nextBufferId=1,this.capacity=Math.max($t,e),this.kernels=$c(t);const r=this.kernels.variant.radix,s=Math.ceil(this.capacity/$t);this.tmpKeys=vt(t,"radix:tmp-keys",this.capacity*4,It),this.tmpVals=vt(t,"radix:tmp-vals",this.capacity*4,It),this.hist=vt(t,"radix:hist",s*r*4,It),this.info=vt(t,"radix:info",16,It),this.indirect=vt(t,"radix:indirect",12,GPUBufferUsage.STORAGE|GPUBufferUsage.INDIRECT),this.setupParams=vt(t,"radix:setup-params",16,GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST),this.passParams=vt(t,"radix:pass-params",Bi*Fr,GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST);const n=this.kernels.variant.bits,a=new Uint32Array(Bi*Fr/4);for(let c=0;c<Fr;c++)a[c*Bi/4]=Math.min(31,c*n);t.queue.writeBuffer(this.passParams,0,a),this.scan=new wn(t,s*r)}id(t){let e=this.bufferIds.get(t);return e===void 0&&(e=this.nextBufferId++,this.bufferIds.set(t,e)),e}encode(t,e,r,s,n){const a=this.kernels;s.index!==this.lastSrcIndex&&(this.device.queue.writeBuffer(this.setupParams,0,new Uint32Array([s.index,this.capacity,0,0])),this.lastSrcIndex=s.index);let c=this.setupCache.get(s.buffer);c||(c=ie(this.device,a.setup,[this.setupParams,s.buffer,this.info,this.indirect]),this.setupCache.size>8&&this.setupCache.clear(),this.setupCache.set(s.buffer,c)),t.setPipeline(a.setup.pipeline),t.setBindGroup(0,c),t.dispatchWorkgroups(1);const u=this.groupsFor(e,r),h=Rc(n,a.variant.bits);for(let m=0;m<h;m++){const v=m%2===0?u.forward:u.backward,f=[m*Bi];t.setPipeline(a.histogram.pipeline),t.setBindGroup(0,v[0],f),t.dispatchWorkgroupsIndirect(this.indirect,0),this.scan.encode(t,this.hist,{buffer:this.info,index:2}),t.setPipeline(a.scatter.pipeline),t.setBindGroup(0,v[1],f),t.dispatchWorkgroupsIndirect(this.indirect,0)}}groupsFor(t,e){const r=`${this.id(t)}:${this.id(e)}`;let s=this.groupCache.get(r);if(s)return s;const n={buffer:this.passParams,offset:0,size:16},a=(c,u,h,m)=>[this.kernels.histogram,this.kernels.scatter].map(v=>ie(this.device,v,[this.info,n,c,u,h,m,this.hist]));return s={forward:a(t,e,this.tmpKeys,this.tmpVals),backward:a(this.tmpKeys,this.tmpVals,t,e)},this.groupCache.size>8&&this.groupCache.clear(),this.groupCache.set(r,s),s}destroy(){this.tmpKeys.destroy(),this.tmpVals.destroy(),this.hist.destroy(),this.info.destroy(),this.indirect.destroy(),this.setupParams.destroy(),this.passParams.destroy(),this.scan.destroy()}}const je=16,Xe=3,de=6,xn=(28+de*4+4)*4,Ie=i=>Number.isInteger(i)?i.toFixed(1):String(i),Li=`
const TILE: u32 = ${je}u;

struct Camera {
  view: mat4x4f,
  fx: f32,
  fy: f32,
  cx: f32,
  cy: f32,
  width: u32,
  height: u32,
  tilesX: u32,
  tilesY: u32,
  count: u32,
  isectCapacity: u32,
  /** 1 = Mip-Splatting opacity compensation for the dilation (Kiln clouds) */
  mipFilter: u32,
  /**
   * 0: plain cloud. 1: per-channel cloud (channel index in param P_CHANNEL),
   * tinted, composited front to back. 2: tinted, each channel composited on
   * its own and the results added \u2014 as a maximum-intensity projection
   * combines them.
   */
  channelMode: u32,
  /** Per-channel colour (rgb) and visibility (a) */
  channelTint: array<vec4f, ${de}>,
  /** Depth cue (core/depth-cue.ts): colour \xD7 exp(\u2212scale \xB7 max(0, d \u2212 near)) */
  depthCueNear: f32,
  depthCueScale: f32,
}

@group(0) @binding(0) var<uniform> camera: Camera;

${Pi}
`,Nc=`
${Li}
@group(0) @binding(1) var<storage, read> params: array<f32>;
@group(0) @binding(2) var<storage, read_write> projected: array<vec4f>;
@group(0) @binding(3) var<storage, read_write> depthKeys: array<u32>;
@group(0) @binding(4) var<storage, read_write> depthIdx: array<u32>;

const PARAM_STRIDE: u32 = ${Tt}u;
const ALPHA_MIN: f32 = ${Ie(cn)};
const COV2D_DILATION: f32 = ${Ie(gc)};
const NEAR_Z: f32 = ${Ie(wc)};
const FRUSTUM_SLACK: f32 = ${Ie(yc)};

fn sigmoid(x: f32) -> f32 { return 1.0 / (1.0 + exp(-x)); }

/** Row-major rotation entries packed as WGSL columns: R[col][row]. */
fn quatToRot(q: vec4f) -> mat3x3f {
  let w = q.x; let x = q.y; let y = q.z; let z = q.w;
  return mat3x3f(
    vec3f(1.0 - 2.0 * (y * y + z * z), 2.0 * (x * y + w * z), 2.0 * (x * z - w * y)),
    vec3f(2.0 * (x * y - w * z), 1.0 - 2.0 * (x * x + z * z), 2.0 * (y * z + w * x)),
    vec3f(2.0 * (x * z + w * y), 2.0 * (y * z - w * x), 1.0 - 2.0 * (x * x + y * y)),
  );
}

fn param3(b: u32) -> vec3f { return vec3f(params[b], params[b + 1u], params[b + 2u]); }

struct Projected {
  visible: bool,
  uv: vec2f,
  conic: vec3f,
  depth: f32,
  /** Half-extents of the \u03B1 \u2265 ALPHA_MIN ellipse's bounding box (px) */
  extentXY: vec2f,
  color: vec3f,
  /** effective opacity o\xB7\u03C1 used for compositing */
  opacity: f32,
}

fn projectGaussian(g: u32) -> Projected {
  let b = g * PARAM_STRIDE;
  var p: Projected;
  p.visible = false;
  let mean = param3(b);
  let t = (camera.view * vec4f(mean, 1.0)).xyz;
  let z = -t.z;
  p.depth = z;
  // Depth cue: dim with distance from the camera, as the volume renderer does.
  let fade = exp(-camera.depthCueScale * max(0.0, length(t) - camera.depthCueNear));
  p.color = exp(param3(b + ${Ce}u)) * fade;
  let opacityRaw = sigmoid(params[b + ${qe}u]);
  p.opacity = opacityRaw;
  if (z < NEAR_Z || opacityRaw < ALPHA_MIN) { return p; }

  let s = exp(param3(b + ${he}u));
  let q = vec4f(params[b + ${ee}u], param3(b + ${ee+1}u));
  let R = quatToRot(q / max(1e-12, length(q)));
  let M = mat3x3f(R[0] * s.x, R[1] * s.y, R[2] * s.z);
  let sigma = M * transpose(M);
  let W = mat3x3f(camera.view[0].xyz, camera.view[1].xyz, camera.view[2].xyz);
  let limX = FRUSTUM_SLACK * 0.5 * f32(camera.width) / camera.fx;
  let limY = FRUSTUM_SLACK * 0.5 * f32(camera.height) / camera.fy;
  let rawX = t.x / z;
  let rawY = t.y / z;
  let txz = clamp(rawX, -limX, limX);
  let tyz = clamp(rawY, -limY, limY);
  let J = mat3x2f(
    vec2f(camera.fx / z, 0.0),
    vec2f(0.0, -camera.fy / z),
    vec2f(camera.fx * txz / z, -camera.fy * tyz / z),
  );
  let Tm = J * W;
  let cov = Tm * sigma * transpose(Tm);
  let a = cov[0][0] + COV2D_DILATION;
  let bb = cov[0][1];
  let c = cov[1][1] + COV2D_DILATION;
  let det = a * c - bb * bb;
  if (!(det > 0.0)) { return p; }
  p.conic = vec3f(c / det, -bb / det, a / det);
  // Mip-Splatting 2D filter: the dilation is an anti-aliasing blur, so scale
  // opacity to conserve energy (sub-pixel splats fade, not speckle).
  let det0 = max(1e-20, (a - COV2D_DILATION) * (c - COV2D_DILATION) - bb * bb);
  let rho = select(1.0, sqrt(det0 / det), camera.mipFilter != 0u);
  p.opacity = opacityRaw * rho;
  if (p.opacity < ALPHA_MIN) { return p; }
  // \u03B1 \u2265 ALPHA_MIN inside the ellipse d\u1D40\u03A3\u207B\xB9d \u2264 extent\xB2. Its exact bounding
  // box is tighter than a circle for elongated splats: fewer tile hits.
  let extent = sqrt(2.0 * log(p.opacity / ALPHA_MIN));
  p.extentXY = ceil(extent * sqrt(vec2f(a, c)));
  p.uv = vec2f(camera.fx * rawX + camera.cx, camera.cy - camera.fy * rawY);
  // Screen-space cull: the footprint must overlap the image.
  let e = p.extentXY;
  if (p.uv.x + e.x < 0.0 || p.uv.x - e.x > f32(camera.width) ||
      p.uv.y + e.y < 0.0 || p.uv.y - e.y > f32(camera.height)) {
    return p;
  }
  p.visible = extent > 0.0;
  return p;
}

@compute @workgroup_size(256)
fn project(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
) {
  let g = linearWorkgroup(wid, nwg) * 256u + lid;
  if (g >= camera.count) { return; }
  var p = projectGaussian(g);
  var ch = 0u;
  if (camera.channelMode != 0u) {
    ch = min(u32(max(params[g * PARAM_STRIDE + ${ze}u], 0.0)), ${de-1}u);
    let tint = camera.channelTint[ch];
    p.color *= tint.rgb;
    p.visible = p.visible && tint.a > 0.0;
  }
  let o = g * ${Xe}u;
  // Zero half-extents mark a culled Gaussian.
  projected[o] = vec4f(p.uv, select(vec2f(0.0), p.extentXY, p.visible));
  projected[o + 1u] = vec4f(p.conic, p.opacity);
  projected[o + 2u] = vec4f(p.color, f32(ch));
  // Positive floats sort correctly as u32; culled Gaussians go last.
  depthKeys[g] = select(0xffffffffu, bitcast<u32>(p.depth), p.visible);
  depthIdx[g] = g;
}
`,Mn=`
${Li}
@group(0) @binding(1) var<storage, read> projected: array<vec4f>;
@group(0) @binding(2) var<storage, read> depthIdx: array<u32>;
@group(0) @binding(3) var<storage, read_write> offsets: array<u32>;
@group(0) @binding(4) var<storage, read_write> isectKeys: array<u32>;
@group(0) @binding(5) var<storage, read_write> isectVals: array<u32>;

/** Tile rect [min, max) covered by a projected footprint (uv, half-extents). */
fn tileRect(fp: vec4f) -> vec4u {
  let tiles = vec2f(f32(camera.tilesX), f32(camera.tilesY));
  let lo = clamp(floor((fp.xy - fp.zw) / f32(TILE)), vec2f(0.0), tiles);
  let hi = clamp(ceil((fp.xy + fp.zw) / f32(TILE)), vec2f(0.0), tiles);
  return vec4u(vec2u(lo), vec2u(hi));
}

@compute @workgroup_size(256)
fn countTiles(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
) {
  let k = linearWorkgroup(wid, nwg) * 256u + lid;
  if (k > camera.count) { return; }
  if (k == camera.count) { offsets[k] = 0u; return; }
  let fp = projected[depthIdx[k] * ${Xe}u];
  if (fp.z <= 0.0) { offsets[k] = 0u; return; }
  let r = tileRect(fp);
  offsets[k] = (r.z - r.x) * (r.w - r.y);
}

@compute @workgroup_size(256)
fn emitIntersections(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
) {
  let k = linearWorkgroup(wid, nwg) * 256u + lid;
  if (k >= camera.count) { return; }
  let g = depthIdx[k];
  let fp = projected[g * ${Xe}u];
  if (fp.z <= 0.0) { return; }
  let r = tileRect(fp);
  var idx = offsets[k];
  for (var ty = r.y; ty < r.w; ty++) {
    for (var tx = r.x; tx < r.z; tx++) {
      if (idx < camera.isectCapacity) {
        isectKeys[idx] = ty * camera.tilesX + tx;
        isectVals[idx] = g;
      }
      idx++;
    }
  }
}
`,Sn=`
${Li}
@group(0) @binding(1) var<storage, read> offsets: array<u32>;
@group(0) @binding(2) var<storage, read> isectKeys: array<u32>;
@group(0) @binding(3) var<storage, read_write> tileRanges: array<u32>;
@group(0) @binding(4) var<storage, read_write> indirect: array<u32>;

@compute @workgroup_size(1)
fn rangesSetup() {
  let m = min(offsets[camera.count], camera.isectCapacity);
  let blocks = (m + 255u) / 256u;
  indirect[0] = min(blocks, 65535u);
  indirect[1] = select(1u, (blocks + 65534u) / 65535u, blocks > 65535u);
  indirect[2] = 1u;
}

@compute @workgroup_size(256)
fn tileRangesKernel(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
) {
  let m = min(offsets[camera.count], camera.isectCapacity);
  let i = linearWorkgroup(wid, nwg) * 256u + lid;
  if (i >= m) { return; }
  let tile = isectKeys[i];
  if (i == 0u || isectKeys[i - 1u] != tile) { tileRanges[tile * 2u] = i; }
  if (i == m - 1u || isectKeys[i + 1u] != tile) { tileRanges[tile * 2u + 1u] = i + 1u; }
}
`,kn=`
${Li}
@group(0) @binding(1) var<storage, read> projected: array<vec4f>;
@group(0) @binding(2) var<storage, read> isectVals: array<u32>;
@group(0) @binding(3) var<storage, read> tileRanges: array<u32>;
@group(0) @binding(4) var<storage, read_write> image: array<vec4f>;

override additive: bool = false;

const ALPHA_MIN: f32 = ${Ie(cn)};
const ALPHA_MAX: f32 = ${Ie(mc)};
const T_MIN: f32 = ${Ie(pc)};

var<workgroup> shUv: array<vec2f, 256>;
var<workgroup> shConicO: array<vec4f, 256>;
/** rgb + channel */
var<workgroup> shColor: array<vec4f, 256>;
var<workgroup> shRange: vec2u;
var<workgroup> doneCount: atomic<u32>;
var<workgroup> doneFlag: u32;

@compute @workgroup_size(${je}, ${je})
fn rasterize(
  @builtin(local_invocation_id) lid3: vec3u,
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
) {
  let tileId = wid.y * camera.tilesX + wid.x;
  let px = wid.xy * TILE + lid3.xy;
  let inside = px.x < camera.width && px.y < camera.height;
  let pixf = vec2f(px) + vec2f(0.5);
  if (lid == 0u) {
    shRange = vec2u(tileRanges[tileId * 2u], tileRanges[tileId * 2u + 1u]);
    atomicStore(&doneCount, 0u);
  }
  workgroupBarrier();
  let range = workgroupUniformLoad(&shRange);

  // Transmittance: one for front-to-back, one per channel when additive.
  var T = 1.0;
  var Tch = array<f32, ${de}>(${Array(de).fill("1.0").join(", ")});
  var C = vec3f(0.0);
  var done = !inside;
  if (done) { atomicAdd(&doneCount, 1u); }

  for (var batch = range.x; batch < range.y; batch += 256u) {
    workgroupBarrier();
    if (lid == 0u) { doneFlag = atomicLoad(&doneCount); }
    let i = batch + lid;
    if (i < range.y) {
      let o = isectVals[i] * ${Xe}u;
      shUv[lid] = projected[o].xy;
      shConicO[lid] = projected[o + 1u];
      shColor[lid] = projected[o + 2u];
    }
    let nDone = workgroupUniformLoad(&doneFlag);
    if (nDone >= 256u) { break; }
    let n = min(256u, range.y - batch);
    if (!done) {
      for (var j = 0u; j < n; j++) {
        let d = shUv[j] - pixf;
        let co = shConicO[j];
        let power = -0.5 * (co.x * d.x * d.x + co.z * d.y * d.y) - co.y * d.x * d.y;
        if (power > 0.0) { continue; }
        let alpha = min(ALPHA_MAX, co.w * exp(power));
        if (alpha < ALPHA_MIN) { continue; }
        let col = shColor[j];
        if (additive) {
          // Channels don't occlude each other; a saturated channel adds nothing.
          let k = u32(col.w);
          let Tk = Tch[k];
          if (Tk < T_MIN) { continue; }
          C += col.rgb * (alpha * Tk);
          Tch[k] = Tk * (1.0 - alpha);
        } else {
          let nextT = T * (1.0 - alpha);
          if (nextT < T_MIN) { done = true; break; }
          C += col.rgb * (alpha * T);
          T = nextT;
        }
      }
      if (done) { atomicAdd(&doneCount, 1u); }
    }
  }
  if (inside) {
    if (additive) {
      for (var k = 0u; k < ${de}u; k++) { T *= Tch[k]; }
    }
    image[px.y * camera.width + px.x] = vec4f(C, 1.0 - T);
  }
}
`,An=new WeakMap,Gc=500;function Wc(i){let t=An.get(i);if(t)return t;const e=["uniform","read-only-storage","read-only-storage","storage","storage","storage"],r=["uniform","read-only-storage","read-only-storage","storage","storage"],s=["uniform","read-only-storage","read-only-storage","read-only-storage","storage"];return t={project:Xt(i,"splat:project",Nc,"project",["uniform","read-only-storage","storage","storage","storage"]),countTiles:Xt(i,"splat:count",Mn,"countTiles",e),emit:Xt(i,"splat:emit",Mn,"emitIntersections",e),rangesSetup:Xt(i,"splat:ranges-setup",Sn,"rangesSetup",r),ranges:Xt(i,"splat:ranges",Sn,"tileRangesKernel",r),rasterize:Xt(i,"splat:rasterize",kn,"rasterize",s),rasterizeAdd:Xt(i,"splat:rasterize-add",kn,"rasterize",s,{additive:1})},An.set(i,t),t}function Vc(i){return Math.max(1,Math.ceil(Math.log2(Math.max(2,i))))}class Cn{constructor(t){this.gaussianCapacity=0,this.count=0,this.countWritten=-1,this.params=null,this.isectCapacity=0,this.width=0,this.height=0,this.tilesX=0,this.tilesY=0,this.cameraF32=new Float32Array(xn/4),this.cameraU32=new Uint32Array(this.cameraF32.buffer),this.groups=null,this.mipFilter=!0,this.channelMode=0,this.channelTint=new Float32Array(de*4).fill(1),this.depthCue=Er,this.lastCapacityCheck=0,this.device=t,this.k=Wc(t),this.camera=vt(t,"splat:camera",xn,GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST),this.dummy=vt(t,"splat:dummy",16,It),this.rangesIndirect=vt(t,"splat:ranges-indirect",12,GPUBufferUsage.STORAGE|GPUBufferUsage.INDIRECT),this.totalReadback=vt(t,"splat:isect-total",4,Ii)}get gaussianCount(){return this.count}setGaussians(t,e){t!==this.params&&(this.groups=null),this.params=t,this.count=e,e>this.gaussianCapacity&&this.allocGaussians(Math.max(e,1024)),this.ensureIsectCapacity(Math.max(1048576,e*8))}resize(t,e){var r,s;t===this.width&&e===this.height||(this.width=t,this.height=e,this.tilesX=Math.ceil(t/je),this.tilesY=Math.ceil(e/je),(r=this.image)==null||r.destroy(),(s=this.tileRanges)==null||s.destroy(),this.image=vt(this.device,"splat:image",t*e*16,It),this.tileRanges=vt(this.device,"splat:tile-ranges",this.tilesX*this.tilesY*8,It),this.groups=null)}allocGaussians(t){var r,s;this.groups=null,this.gaussianCapacity=t;for(const n of[this.projected,this.depthKeys,this.depthIdx,this.offsets,this.countBuf])n==null||n.destroy();(r=this.depthSort)==null||r.destroy(),(s=this.scan)==null||s.destroy();const e=this.device;this.projected=vt(e,"splat:projected",t*Xe*16,It),this.depthKeys=vt(e,"splat:depth-keys",t*4,It),this.depthIdx=vt(e,"splat:depth-idx",t*4,It),this.offsets=vt(e,"splat:offsets",(t+1)*4,It),this.countBuf=vt(e,"splat:count",16,It),this.countWritten=-1,this.depthSort=new vn(e,t),this.scan=new wn(e,t+1)}ensureIsectCapacity(t){var e,r,s;t<=this.isectCapacity||(this.isectCapacity=t,(e=this.isectKeys)==null||e.destroy(),(r=this.isectVals)==null||r.destroy(),(s=this.isectSort)==null||s.destroy(),this.isectKeys=vt(this.device,"splat:isect-keys",t*4,It),this.isectVals=vt(this.device,"splat:isect-vals",t*4,It),this.isectSort=new vn(this.device,t),this.groups=null)}writeCamera(t){const e=this.cameraF32,r=this.cameraU32;for(let s=0;s<16;s++)e[s]=t.view[s];e[16]=t.fx,e[17]=t.fy,e[18]=t.cx,e[19]=t.cy,r[20]=this.width,r[21]=this.height,r[22]=this.tilesX,r[23]=this.tilesY,r[24]=this.count,r[25]=this.isectCapacity,r[26]=this.mipFilter?1:0,r[27]=this.channelMode,e.set(this.channelTint,28),e[28+de*4]=this.depthCue.near,e[29+de*4]=this.depthCue.scale,this.device.queue.writeBuffer(this.camera,0,e),this.countWritten!==this.count&&(this.device.queue.writeBuffer(this.countBuf,0,new Uint32Array([this.count,this.count+1])),this.countWritten=this.count)}bindGroups(){if(this.groups)return this.groups;const t=this.device,e=this.k;if(!this.params)throw new Error("SplatRasterizer: no Gaussians set");const r=[this.camera,this.projected,this.depthIdx,this.offsets,this.isectKeys,this.isectVals],s=[this.camera,this.offsets,this.isectKeys,this.tileRanges],n=[this.camera,this.projected,this.isectVals,this.tileRanges,this.image];return this.groups={project:ie(t,e.project,[this.camera,this.params,this.projected,this.depthKeys,this.depthIdx]),countTiles:ie(t,e.countTiles,r),emit:ie(t,e.emit,r),rangesSetup:ie(t,e.rangesSetup,[...s,this.rangesIndirect]),ranges:ie(t,e.ranges,[...s,this.dummy]),rasterize:ie(t,e.rasterize,n),rasterizeAdd:ie(t,e.rasterizeAdd,n)},this.groups}encodeForward(t,e){if(!this.params||this.width===0)return;this.writeCamera(e);const r=this.bindGroups(),s=this.k,n=this.count;if(t.clearBuffer(this.tileRanges),n===0){t.clearBuffer(this.image);return}const a=t.beginComputePass({label:"splat:forward"});Dr(a,s.project,r.project,Math.ceil(n/256)),this.depthSort.encode(a,this.depthKeys,this.depthIdx,{buffer:this.countBuf,index:0},32),Dr(a,s.countTiles,r.countTiles,Math.ceil((n+1)/256)),this.scan.encode(a,this.offsets,{buffer:this.countBuf,index:1}),Dr(a,s.emit,r.emit,Math.ceil(n/256)),this.isectSort.encode(a,this.isectKeys,this.isectVals,{buffer:this.offsets,index:n},Vc(this.tilesX*this.tilesY)),a.setPipeline(s.rangesSetup.pipeline),a.setBindGroup(0,r.rangesSetup),a.dispatchWorkgroups(1),a.setPipeline(s.ranges.pipeline),a.setBindGroup(0,r.ranges),a.dispatchWorkgroupsIndirect(this.rangesIndirect,0);const c=this.channelMode===2;a.setPipeline((c?s.rasterizeAdd:s.rasterize).pipeline),a.setBindGroup(0,c?r.rasterizeAdd:r.rasterize),a.dispatchWorkgroups(this.tilesX,this.tilesY,1),a.end()}copyIntersectionTotal(t,e,r){t.copyBufferToBuffer(this.offsets,this.count*4,e,r,4)}checkCapacity(){const t=this.totalReadback;if(this.count===0||t.mapState!=="unmapped")return;const e=performance.now();if(e-this.lastCapacityCheck<Gc)return;this.lastCapacityCheck=e;const r=this.device.createCommandEncoder();this.copyIntersectionTotal(r,t,0),this.device.queue.submit([r.finish()]),He(t,s=>new Uint32Array(s,0,1)[0]).then(s=>{s>this.isectCapacity*.85&&this.ensureIsectCapacity(Math.ceil(s*1.5))}).catch(()=>{})}async intersectionTotal(){const t=await _i(this.device,this.offsets,this.count*4,4);return new Uint32Array(t)[0]??0}reserveIntersections(t){return t<=this.isectCapacity?!1:(this.ensureIsectCapacity(Math.ceil(t*1.3)),!0)}destroy(){var t,e,r;for(const s of[this.projected,this.depthKeys,this.depthIdx,this.offsets,this.countBuf,this.isectKeys,this.isectVals,this.image,this.tileRanges,this.camera,this.rangesIndirect,this.dummy,this.totalReadback])s==null||s.destroy();(t=this.depthSort)==null||t.destroy(),(e=this.isectSort)==null||e.destroy(),(r=this.scan)==null||r.destroy()}}const qc=`
struct Params {
  width: u32,
  height: u32,
  splitX: f32,
  _pad: f32,
  background: vec4f,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> image: array<vec4f>;

@vertex
fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  return vec4f(p[i], 0.0, 1.0);
}

@fragment
fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  if (pos.x < params.splitX) { discard; }
  let px = min(u32(pos.x), params.width - 1u);
  let py = min(u32(pos.y), params.height - 1u);
  let c = image[py * params.width + px];
  let bg = params.background;
  return vec4f(c.rgb + bg.rgb * (1.0 - c.a), 1.0);
}
`;function zn(i,t,e){return vc(Float32Array.from(i.getViewMatrix()),t,e)}class Pn{constructor(t,e){this.device=t,this.ownParams=null,this.bindGroup=null,this.boundImage=null,this.count=0,this.uniformData=new ArrayBuffer(32),this.cloud=null,this.version=0,this.rasterizer=new Cn(t);const r=t.createShaderModule({label:"splat:composite",code:qc});this.pipeline=t.createRenderPipeline({label:"splat:composite",layout:"auto",vertex:{module:r,entryPoint:"vs"},fragment:{module:r,entryPoint:"fs",targets:[{format:e}]},primitive:{topology:"triangle-list"}}),this.uniform=vt(t,"splat:composite-params",32,GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST)}get paramsBuffer(){return this.ownParams}get gaussianCount(){return this.count}setCloud(t){var r;if(this.cloud=t,(r=this.ownParams)==null||r.destroy(),this.ownParams=null,!t||t.count===0){this.count=0,this.version++;return}const e=t.count*Tt*4;this.ownParams=vt(this.device,"splat:layer-params",e,It),this.device.queue.writeBuffer(this.ownParams,0,t.params.buffer,t.params.byteOffset,e),this.count=t.count,this.rasterizer.mipFilter=t.antialiased??!1,this.rasterizer.channelMode=t.channelComposite==="add"?2:t.channelComposite==="over"?1:0,this.rasterizer.setGaussians(this.ownParams,t.count),this.version++}render(t,e,r,s,n){const a=this.rasterizer;if(a.resize(r,s),a.depthCue=n.depthCue??Er,n.channelColors){const f=a.channelTint;for(let x=0;x<f.length;x+=4){const S=n.channelColors[x+3]??0;f[x]=(n.channelColors[x]??0)*S,f[x+1]=(n.channelColors[x+1]??0)*S,f[x+2]=(n.channelColors[x+2]??0)*S,f[x+3]=S}}const c=this.device.createCommandEncoder({label:"splat:frame"});this.count>0?a.encodeForward(c,zn(e,r,s)):c.clearBuffer(a.image);const u=this.uniformData,h=new Uint32Array(u),m=new Float32Array(u);h[0]=r,h[1]=s,m[2]=n.splitX??0,m[4]=n.background[0]??0,m[5]=n.background[1]??0,m[6]=n.background[2]??0,m[7]=1,this.device.queue.writeBuffer(this.uniform,0,u),(!this.bindGroup||this.boundImage!==a.image)&&(this.bindGroup=this.device.createBindGroup({layout:this.pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uniform}},{binding:1,resource:{buffer:a.image}}]}),this.boundImage=a.image);const v=c.beginRenderPass({colorAttachments:[{view:t,loadOp:n.clear===!1?"load":"clear",clearValue:[0,0,0,1],storeOp:"store"}]});v.setPipeline(this.pipeline),v.setBindGroup(0,this.bindGroup),v.draw(3),v.end(),this.device.queue.submit([c.finish()]),this.count>0&&a.checkCapacity()}destroy(){var t;(t=this.ownParams)==null||t.destroy(),this.uniform.destroy(),this.rasterizer.destroy()}}function Yc(i,t){return class extends i{constructor(...e){super(...e),t(this)}}}const Hc=Yc(Array,i=>i.fill(0));let wt=1e-6;function jc(i){function t(z=0,L=0){const T=new i(2);return z!==void 0&&(T[0]=z,L!==void 0&&(T[1]=L)),T}const e=t;function r(z,L,T){const o=T??new i(2);return o[0]=z,o[1]=L,o}function s(z,L){const T=L??new i(2);return T[0]=Math.ceil(z[0]),T[1]=Math.ceil(z[1]),T}function n(z,L){const T=L??new i(2);return T[0]=Math.floor(z[0]),T[1]=Math.floor(z[1]),T}function a(z,L){const T=L??new i(2);return T[0]=Math.round(z[0]),T[1]=Math.round(z[1]),T}function c(z,L=0,T=1,o){const M=o??new i(2);return M[0]=Math.min(T,Math.max(L,z[0])),M[1]=Math.min(T,Math.max(L,z[1])),M}function u(z,L,T){const o=T??new i(2);return o[0]=z[0]+L[0],o[1]=z[1]+L[1],o}function h(z,L,T,o){const M=o??new i(2);return M[0]=z[0]+L[0]*T,M[1]=z[1]+L[1]*T,M}function m(z,L){const T=z[0],o=z[1],M=L[0],g=L[1],p=Math.sqrt(T*T+o*o),d=Math.sqrt(M*M+g*g),b=p*d,P=b&&O(z,L)/b;return Math.acos(P)}function v(z,L,T){const o=T??new i(2);return o[0]=z[0]-L[0],o[1]=z[1]-L[1],o}const f=v;function x(z,L){return Math.abs(z[0]-L[0])<wt&&Math.abs(z[1]-L[1])<wt}function S(z,L){return z[0]===L[0]&&z[1]===L[1]}function B(z,L,T,o){const M=o??new i(2);return M[0]=z[0]+T*(L[0]-z[0]),M[1]=z[1]+T*(L[1]-z[1]),M}function _(z,L,T,o){const M=o??new i(2);return M[0]=z[0]+T[0]*(L[0]-z[0]),M[1]=z[1]+T[1]*(L[1]-z[1]),M}function E(z,L,T){const o=T??new i(2);return o[0]=Math.max(z[0],L[0]),o[1]=Math.max(z[1],L[1]),o}function U(z,L,T){const o=T??new i(2);return o[0]=Math.min(z[0],L[0]),o[1]=Math.min(z[1],L[1]),o}function $(z,L,T){const o=T??new i(2);return o[0]=z[0]*L,o[1]=z[1]*L,o}const N=$;function W(z,L,T){const o=T??new i(2);return o[0]=z[0]/L,o[1]=z[1]/L,o}function I(z,L){const T=L??new i(2);return T[0]=1/z[0],T[1]=1/z[1],T}const F=I;function V(z,L,T){const o=T??new i(3),M=z[0]*L[1]-z[1]*L[0];return o[0]=0,o[1]=0,o[2]=M,o}function O(z,L){return z[0]*L[0]+z[1]*L[1]}function X(z){const L=z[0],T=z[1];return Math.sqrt(L*L+T*T)}const at=X;function st(z){const L=z[0],T=z[1];return L*L+T*T}const Y=st;function q(z,L){const T=z[0]-L[0],o=z[1]-L[1];return Math.sqrt(T*T+o*o)}const G=q;function Q(z,L){const T=z[0]-L[0],o=z[1]-L[1];return T*T+o*o}const Z=Q;function ot(z,L){const T=L??new i(2),o=z[0],M=z[1],g=o*o+M*M,p=g>0?1/Math.sqrt(g):1;return T[0]=o*p,T[1]=M*p,T}function bt(z,L){const T=L??new i(2);return T[0]=-z[0],T[1]=-z[1],T}function et(z,L){const T=L??new i(2);return T[0]=z[0],T[1]=z[1],T}const tt=et;function J(z,L,T){const o=T??new i(2);return o[0]=z[0]*L[0],o[1]=z[1]*L[1],o}const dt=J;function ct(z,L,T){const o=T??new i(2);return o[0]=z[0]/L[0],o[1]=z[1]/L[1],o}const ft=ct;function mt(z=1,L){const T=L??new i(2),o=Math.random()*2*Math.PI;return T[0]=Math.cos(o)*z,T[1]=Math.sin(o)*z,T}function D(z){const L=z??new i(2);return L[0]=0,L[1]=0,L}function H(z,L,T){const o=T??new i(2),M=z[0],g=z[1];return o[0]=M*L[0]+g*L[4]+L[12],o[1]=M*L[1]+g*L[5]+L[13],o}function A(z,L,T){const o=T??new i(2),M=z[0],g=z[1];return o[0]=L[0]*M+L[4]*g+L[8],o[1]=L[1]*M+L[5]*g+L[9],o}function l(z,L,T,o){const M=o??new i(2),g=z[0]-L[0],p=z[1]-L[1],d=Math.sin(T),b=Math.cos(T);return M[0]=g*b-p*d+L[0],M[1]=g*d+p*b+L[1],M}function y(z,L,T){const o=T??new i(2);return ot(z,o),$(o,L,o)}function w(z,L,T){const o=T??new i(2);return X(z)>L?y(z,L,o):et(z,o)}function k(z,L,T){const o=T??new i(2);return B(z,L,.5,o)}return{create:t,fromValues:e,set:r,ceil:s,floor:n,round:a,clamp:c,add:u,addScaled:h,angle:m,subtract:v,sub:f,equalsApproximately:x,equals:S,lerp:B,lerpV:_,max:E,min:U,mulScalar:$,scale:N,divScalar:W,inverse:I,invert:F,cross:V,dot:O,length:X,len:at,lengthSq:st,lenSq:Y,distance:q,dist:G,distanceSq:Q,distSq:Z,normalize:ot,negate:bt,copy:et,clone:tt,multiply:J,mul:dt,divide:ct,div:ft,random:mt,zero:D,transformMat4:H,transformMat3:A,rotate:l,setLength:y,truncate:w,midpoint:k}}const In=new Map;function _n(i){let t=In.get(i);return t||(t=jc(i),In.set(i,t)),t}function Xc(i){function t(d,b,P){const C=new i(3);return d!==void 0&&(C[0]=d,b!==void 0&&(C[1]=b,P!==void 0&&(C[2]=P))),C}const e=t;function r(d,b,P,C){const R=C??new i(3);return R[0]=d,R[1]=b,R[2]=P,R}function s(d,b){const P=b??new i(3);return P[0]=Math.ceil(d[0]),P[1]=Math.ceil(d[1]),P[2]=Math.ceil(d[2]),P}function n(d,b){const P=b??new i(3);return P[0]=Math.floor(d[0]),P[1]=Math.floor(d[1]),P[2]=Math.floor(d[2]),P}function a(d,b){const P=b??new i(3);return P[0]=Math.round(d[0]),P[1]=Math.round(d[1]),P[2]=Math.round(d[2]),P}function c(d,b=0,P=1,C){const R=C??new i(3);return R[0]=Math.min(P,Math.max(b,d[0])),R[1]=Math.min(P,Math.max(b,d[1])),R[2]=Math.min(P,Math.max(b,d[2])),R}function u(d,b,P){const C=P??new i(3);return C[0]=d[0]+b[0],C[1]=d[1]+b[1],C[2]=d[2]+b[2],C}function h(d,b,P,C){const R=C??new i(3);return R[0]=d[0]+b[0]*P,R[1]=d[1]+b[1]*P,R[2]=d[2]+b[2]*P,R}function m(d,b){const P=d[0],C=d[1],R=d[2],j=b[0],K=b[1],nt=b[2],it=Math.sqrt(P*P+C*C+R*R),rt=Math.sqrt(j*j+K*K+nt*nt),lt=it*rt,pt=lt&&O(d,b)/lt;return Math.acos(pt)}function v(d,b,P){const C=P??new i(3);return C[0]=d[0]-b[0],C[1]=d[1]-b[1],C[2]=d[2]-b[2],C}const f=v;function x(d,b){return Math.abs(d[0]-b[0])<wt&&Math.abs(d[1]-b[1])<wt&&Math.abs(d[2]-b[2])<wt}function S(d,b){return d[0]===b[0]&&d[1]===b[1]&&d[2]===b[2]}function B(d,b,P,C){const R=C??new i(3);return R[0]=d[0]+P*(b[0]-d[0]),R[1]=d[1]+P*(b[1]-d[1]),R[2]=d[2]+P*(b[2]-d[2]),R}function _(d,b,P,C){const R=C??new i(3);return R[0]=d[0]+P[0]*(b[0]-d[0]),R[1]=d[1]+P[1]*(b[1]-d[1]),R[2]=d[2]+P[2]*(b[2]-d[2]),R}function E(d,b,P){const C=P??new i(3);return C[0]=Math.max(d[0],b[0]),C[1]=Math.max(d[1],b[1]),C[2]=Math.max(d[2],b[2]),C}function U(d,b,P){const C=P??new i(3);return C[0]=Math.min(d[0],b[0]),C[1]=Math.min(d[1],b[1]),C[2]=Math.min(d[2],b[2]),C}function $(d,b,P){const C=P??new i(3);return C[0]=d[0]*b,C[1]=d[1]*b,C[2]=d[2]*b,C}const N=$;function W(d,b,P){const C=P??new i(3);return C[0]=d[0]/b,C[1]=d[1]/b,C[2]=d[2]/b,C}function I(d,b){const P=b??new i(3);return P[0]=1/d[0],P[1]=1/d[1],P[2]=1/d[2],P}const F=I;function V(d,b,P){const C=P??new i(3),R=d[2]*b[0]-d[0]*b[2],j=d[0]*b[1]-d[1]*b[0];return C[0]=d[1]*b[2]-d[2]*b[1],C[1]=R,C[2]=j,C}function O(d,b){return d[0]*b[0]+d[1]*b[1]+d[2]*b[2]}function X(d){const b=d[0],P=d[1],C=d[2];return Math.sqrt(b*b+P*P+C*C)}const at=X;function st(d){const b=d[0],P=d[1],C=d[2];return b*b+P*P+C*C}const Y=st;function q(d,b){const P=d[0]-b[0],C=d[1]-b[1],R=d[2]-b[2];return Math.sqrt(P*P+C*C+R*R)}const G=q;function Q(d,b){const P=d[0]-b[0],C=d[1]-b[1],R=d[2]-b[2];return P*P+C*C+R*R}const Z=Q;function ot(d,b){const P=b??new i(3),C=d[0],R=d[1],j=d[2],K=C*C+R*R+j*j,nt=K>0?1/Math.sqrt(K):1;return P[0]=C*nt,P[1]=R*nt,P[2]=j*nt,P}function bt(d,b){const P=b??new i(3);return P[0]=-d[0],P[1]=-d[1],P[2]=-d[2],P}function et(d,b){const P=b??new i(3);return P[0]=d[0],P[1]=d[1],P[2]=d[2],P}const tt=et;function J(d,b,P){const C=P??new i(3);return C[0]=d[0]*b[0],C[1]=d[1]*b[1],C[2]=d[2]*b[2],C}const dt=J;function ct(d,b,P){const C=P??new i(3);return C[0]=d[0]/b[0],C[1]=d[1]/b[1],C[2]=d[2]/b[2],C}const ft=ct;function mt(d=1,b){const P=b??new i(3),C=Math.random()*2*Math.PI,R=Math.random()*2-1,j=Math.sqrt(1-R*R)*d;return P[0]=Math.cos(C)*j,P[1]=Math.sin(C)*j,P[2]=R*d,P}function D(d){const b=d??new i(3);return b[0]=0,b[1]=0,b[2]=0,b}function H(d,b,P){const C=P??new i(3),R=d[0],j=d[1],K=d[2],nt=b[3]*R+b[7]*j+b[11]*K+b[15]||1;return C[0]=(b[0]*R+b[4]*j+b[8]*K+b[12])/nt,C[1]=(b[1]*R+b[5]*j+b[9]*K+b[13])/nt,C[2]=(b[2]*R+b[6]*j+b[10]*K+b[14])/nt,C}function A(d,b,P){const C=P??new i(3),R=d[0],j=d[1],K=d[2];return C[0]=R*b[0]+j*b[4]+K*b[8],C[1]=R*b[1]+j*b[5]+K*b[9],C[2]=R*b[2]+j*b[6]+K*b[10],C}function l(d,b,P){const C=P??new i(3),R=d[0],j=d[1],K=d[2];return C[0]=R*b[0]+j*b[4]+K*b[8],C[1]=R*b[1]+j*b[5]+K*b[9],C[2]=R*b[2]+j*b[6]+K*b[10],C}function y(d,b,P){const C=P??new i(3),R=b[0],j=b[1],K=b[2],nt=b[3]*2,it=d[0],rt=d[1],lt=d[2],pt=j*lt-K*rt,ut=K*it-R*lt,ht=R*rt-j*it;return C[0]=it+pt*nt+(j*ht-K*ut)*2,C[1]=rt+ut*nt+(K*pt-R*ht)*2,C[2]=lt+ht*nt+(R*ut-j*pt)*2,C}function w(d,b){const P=b??new i(3);return P[0]=d[12],P[1]=d[13],P[2]=d[14],P}function k(d,b,P){const C=P??new i(3),R=b*4;return C[0]=d[R+0],C[1]=d[R+1],C[2]=d[R+2],C}function z(d,b){const P=b??new i(3),C=d[0],R=d[1],j=d[2],K=d[4],nt=d[5],it=d[6],rt=d[8],lt=d[9],pt=d[10];return P[0]=Math.sqrt(C*C+R*R+j*j),P[1]=Math.sqrt(K*K+nt*nt+it*it),P[2]=Math.sqrt(rt*rt+lt*lt+pt*pt),P}function L(d,b,P,C){const R=C??new i(3),j=[],K=[];return j[0]=d[0]-b[0],j[1]=d[1]-b[1],j[2]=d[2]-b[2],K[0]=j[0],K[1]=j[1]*Math.cos(P)-j[2]*Math.sin(P),K[2]=j[1]*Math.sin(P)+j[2]*Math.cos(P),R[0]=K[0]+b[0],R[1]=K[1]+b[1],R[2]=K[2]+b[2],R}function T(d,b,P,C){const R=C??new i(3),j=[],K=[];return j[0]=d[0]-b[0],j[1]=d[1]-b[1],j[2]=d[2]-b[2],K[0]=j[2]*Math.sin(P)+j[0]*Math.cos(P),K[1]=j[1],K[2]=j[2]*Math.cos(P)-j[0]*Math.sin(P),R[0]=K[0]+b[0],R[1]=K[1]+b[1],R[2]=K[2]+b[2],R}function o(d,b,P,C){const R=C??new i(3),j=[],K=[];return j[0]=d[0]-b[0],j[1]=d[1]-b[1],j[2]=d[2]-b[2],K[0]=j[0]*Math.cos(P)-j[1]*Math.sin(P),K[1]=j[0]*Math.sin(P)+j[1]*Math.cos(P),K[2]=j[2],R[0]=K[0]+b[0],R[1]=K[1]+b[1],R[2]=K[2]+b[2],R}function M(d,b,P){const C=P??new i(3);return ot(d,C),$(C,b,C)}function g(d,b,P){const C=P??new i(3);return X(d)>b?M(d,b,C):et(d,C)}function p(d,b,P){const C=P??new i(3);return B(d,b,.5,C)}return{create:t,fromValues:e,set:r,ceil:s,floor:n,round:a,clamp:c,add:u,addScaled:h,angle:m,subtract:v,sub:f,equalsApproximately:x,equals:S,lerp:B,lerpV:_,max:E,min:U,mulScalar:$,scale:N,divScalar:W,inverse:I,invert:F,cross:V,dot:O,length:X,len:at,lengthSq:st,lenSq:Y,distance:q,dist:G,distanceSq:Q,distSq:Z,normalize:ot,negate:bt,copy:et,clone:tt,multiply:J,mul:dt,divide:ct,div:ft,random:mt,zero:D,transformMat4:H,transformMat4Upper3x3:A,transformMat3:l,transformQuat:y,getTranslation:w,getAxis:k,getScaling:z,rotateX:L,rotateY:T,rotateZ:o,setLength:M,truncate:g,midpoint:p}}const Bn=new Map;function Ti(i){let t=Bn.get(i);return t||(t=Xc(i),Bn.set(i,t)),t}function Kc(i){const t=_n(i),e=Ti(i);function r(l,y,w,k,z,L,T,o,M){const g=new i(12);return g[3]=0,g[7]=0,g[11]=0,l!==void 0&&(g[0]=l,y!==void 0&&(g[1]=y,w!==void 0&&(g[2]=w,k!==void 0&&(g[4]=k,z!==void 0&&(g[5]=z,L!==void 0&&(g[6]=L,T!==void 0&&(g[8]=T,o!==void 0&&(g[9]=o,M!==void 0&&(g[10]=M))))))))),g}function s(l,y,w,k,z,L,T,o,M,g){const p=g??new i(12);return p[0]=l,p[1]=y,p[2]=w,p[3]=0,p[4]=k,p[5]=z,p[6]=L,p[7]=0,p[8]=T,p[9]=o,p[10]=M,p[11]=0,p}function n(l,y){const w=y??new i(12);return w[0]=l[0],w[1]=l[1],w[2]=l[2],w[3]=0,w[4]=l[4],w[5]=l[5],w[6]=l[6],w[7]=0,w[8]=l[8],w[9]=l[9],w[10]=l[10],w[11]=0,w}function a(l,y){const w=y??new i(12),k=l[0],z=l[1],L=l[2],T=l[3],o=k+k,M=z+z,g=L+L,p=k*o,d=z*o,b=z*M,P=L*o,C=L*M,R=L*g,j=T*o,K=T*M,nt=T*g;return w[0]=1-b-R,w[1]=d+nt,w[2]=P-K,w[3]=0,w[4]=d-nt,w[5]=1-p-R,w[6]=C+j,w[7]=0,w[8]=P+K,w[9]=C-j,w[10]=1-p-b,w[11]=0,w}function c(l,y){const w=y??new i(12);return w[0]=-l[0],w[1]=-l[1],w[2]=-l[2],w[4]=-l[4],w[5]=-l[5],w[6]=-l[6],w[8]=-l[8],w[9]=-l[9],w[10]=-l[10],w}function u(l,y,w){const k=w??new i(12);return k[0]=l[0]*y,k[1]=l[1]*y,k[2]=l[2]*y,k[4]=l[4]*y,k[5]=l[5]*y,k[6]=l[6]*y,k[8]=l[8]*y,k[9]=l[9]*y,k[10]=l[10]*y,k}const h=u;function m(l,y,w){const k=w??new i(12);return k[0]=l[0]+y[0],k[1]=l[1]+y[1],k[2]=l[2]+y[2],k[4]=l[4]+y[4],k[5]=l[5]+y[5],k[6]=l[6]+y[6],k[8]=l[8]+y[8],k[9]=l[9]+y[9],k[10]=l[10]+y[10],k}function v(l,y){const w=y??new i(12);return w[0]=l[0],w[1]=l[1],w[2]=l[2],w[4]=l[4],w[5]=l[5],w[6]=l[6],w[8]=l[8],w[9]=l[9],w[10]=l[10],w}const f=v;function x(l,y){return Math.abs(l[0]-y[0])<wt&&Math.abs(l[1]-y[1])<wt&&Math.abs(l[2]-y[2])<wt&&Math.abs(l[4]-y[4])<wt&&Math.abs(l[5]-y[5])<wt&&Math.abs(l[6]-y[6])<wt&&Math.abs(l[8]-y[8])<wt&&Math.abs(l[9]-y[9])<wt&&Math.abs(l[10]-y[10])<wt}function S(l,y){return l[0]===y[0]&&l[1]===y[1]&&l[2]===y[2]&&l[4]===y[4]&&l[5]===y[5]&&l[6]===y[6]&&l[8]===y[8]&&l[9]===y[9]&&l[10]===y[10]}function B(l){const y=l??new i(12);return y[0]=1,y[1]=0,y[2]=0,y[4]=0,y[5]=1,y[6]=0,y[8]=0,y[9]=0,y[10]=1,y}function _(l,y){const w=y??new i(12);if(w===l){let b;return b=l[1],l[1]=l[4],l[4]=b,b=l[2],l[2]=l[8],l[8]=b,b=l[6],l[6]=l[9],l[9]=b,w}const k=l[0*4+0],z=l[0*4+1],L=l[0*4+2],T=l[1*4+0],o=l[1*4+1],M=l[1*4+2],g=l[2*4+0],p=l[2*4+1],d=l[2*4+2];return w[0]=k,w[1]=T,w[2]=g,w[4]=z,w[5]=o,w[6]=p,w[8]=L,w[9]=M,w[10]=d,w}function E(l,y){const w=y??new i(12),k=l[0*4+0],z=l[0*4+1],L=l[0*4+2],T=l[1*4+0],o=l[1*4+1],M=l[1*4+2],g=l[2*4+0],p=l[2*4+1],d=l[2*4+2],b=d*o-M*p,P=-d*T+M*g,C=p*T-o*g,R=1/(k*b+z*P+L*C);return w[0]=b*R,w[1]=(-d*z+L*p)*R,w[2]=(M*z-L*o)*R,w[4]=P*R,w[5]=(d*k-L*g)*R,w[6]=(-M*k+L*T)*R,w[8]=C*R,w[9]=(-p*k+z*g)*R,w[10]=(o*k-z*T)*R,w}function U(l){const y=l[0],w=l[0*4+1],k=l[0*4+2],z=l[1*4+0],L=l[1*4+1],T=l[1*4+2],o=l[2*4+0],M=l[2*4+1],g=l[2*4+2];return y*(L*g-M*T)-z*(w*g-M*k)+o*(w*T-L*k)}const $=E;function N(l,y,w){const k=w??new i(12),z=l[0],L=l[1],T=l[2],o=l[4],M=l[5],g=l[6],p=l[8],d=l[9],b=l[10],P=y[0],C=y[1],R=y[2],j=y[4],K=y[5],nt=y[6],it=y[8],rt=y[9],lt=y[10];return k[0]=z*P+o*C+p*R,k[1]=L*P+M*C+d*R,k[2]=T*P+g*C+b*R,k[4]=z*j+o*K+p*nt,k[5]=L*j+M*K+d*nt,k[6]=T*j+g*K+b*nt,k[8]=z*it+o*rt+p*lt,k[9]=L*it+M*rt+d*lt,k[10]=T*it+g*rt+b*lt,k}const W=N;function I(l,y,w){const k=w??B();return l!==k&&(k[0]=l[0],k[1]=l[1],k[2]=l[2],k[4]=l[4],k[5]=l[5],k[6]=l[6]),k[8]=y[0],k[9]=y[1],k[10]=1,k}function F(l,y){const w=y??t.create();return w[0]=l[8],w[1]=l[9],w}function V(l,y,w){const k=w??t.create(),z=y*4;return k[0]=l[z+0],k[1]=l[z+1],k}function O(l,y,w,k){const z=k===l?l:v(l,k),L=w*4;return z[L+0]=y[0],z[L+1]=y[1],z}function X(l,y){const w=y??t.create(),k=l[0],z=l[1],L=l[4],T=l[5];return w[0]=Math.sqrt(k*k+z*z),w[1]=Math.sqrt(L*L+T*T),w}function at(l,y){const w=y??e.create(),k=l[0],z=l[1],L=l[2],T=l[4],o=l[5],M=l[6],g=l[8],p=l[9],d=l[10];return w[0]=Math.sqrt(k*k+z*z+L*L),w[1]=Math.sqrt(T*T+o*o+M*M),w[2]=Math.sqrt(g*g+p*p+d*d),w}function st(l,y){const w=y??new i(12);return w[0]=1,w[1]=0,w[2]=0,w[4]=0,w[5]=1,w[6]=0,w[8]=l[0],w[9]=l[1],w[10]=1,w}function Y(l,y,w){const k=w??new i(12),z=y[0],L=y[1],T=l[0],o=l[1],M=l[2],g=l[1*4+0],p=l[1*4+1],d=l[1*4+2],b=l[2*4+0],P=l[2*4+1],C=l[2*4+2];return l!==k&&(k[0]=T,k[1]=o,k[2]=M,k[4]=g,k[5]=p,k[6]=d),k[8]=T*z+g*L+b,k[9]=o*z+p*L+P,k[10]=M*z+d*L+C,k}function q(l,y){const w=y??new i(12),k=Math.cos(l),z=Math.sin(l);return w[0]=k,w[1]=z,w[2]=0,w[4]=-z,w[5]=k,w[6]=0,w[8]=0,w[9]=0,w[10]=1,w}function G(l,y,w){const k=w??new i(12),z=l[0*4+0],L=l[0*4+1],T=l[0*4+2],o=l[1*4+0],M=l[1*4+1],g=l[1*4+2],p=Math.cos(y),d=Math.sin(y);return k[0]=p*z+d*o,k[1]=p*L+d*M,k[2]=p*T+d*g,k[4]=p*o-d*z,k[5]=p*M-d*L,k[6]=p*g-d*T,l!==k&&(k[8]=l[8],k[9]=l[9],k[10]=l[10]),k}function Q(l,y){const w=y??new i(12),k=Math.cos(l),z=Math.sin(l);return w[0]=1,w[1]=0,w[2]=0,w[4]=0,w[5]=k,w[6]=z,w[8]=0,w[9]=-z,w[10]=k,w}function Z(l,y,w){const k=w??new i(12),z=l[4],L=l[5],T=l[6],o=l[8],M=l[9],g=l[10],p=Math.cos(y),d=Math.sin(y);return k[4]=p*z+d*o,k[5]=p*L+d*M,k[6]=p*T+d*g,k[8]=p*o-d*z,k[9]=p*M-d*L,k[10]=p*g-d*T,l!==k&&(k[0]=l[0],k[1]=l[1],k[2]=l[2]),k}function ot(l,y){const w=y??new i(12),k=Math.cos(l),z=Math.sin(l);return w[0]=k,w[1]=0,w[2]=-z,w[4]=0,w[5]=1,w[6]=0,w[8]=z,w[9]=0,w[10]=k,w}function bt(l,y,w){const k=w??new i(12),z=l[0*4+0],L=l[0*4+1],T=l[0*4+2],o=l[2*4+0],M=l[2*4+1],g=l[2*4+2],p=Math.cos(y),d=Math.sin(y);return k[0]=p*z-d*o,k[1]=p*L-d*M,k[2]=p*T-d*g,k[8]=p*o+d*z,k[9]=p*M+d*L,k[10]=p*g+d*T,l!==k&&(k[4]=l[4],k[5]=l[5],k[6]=l[6]),k}const et=q,tt=G;function J(l,y){const w=y??new i(12);return w[0]=l[0],w[1]=0,w[2]=0,w[4]=0,w[5]=l[1],w[6]=0,w[8]=0,w[9]=0,w[10]=1,w}function dt(l,y,w){const k=w??new i(12),z=y[0],L=y[1];return k[0]=z*l[0],k[1]=z*l[1],k[2]=z*l[2],k[4]=L*l[4],k[5]=L*l[5],k[6]=L*l[6],l!==k&&(k[8]=l[8],k[9]=l[9],k[10]=l[10]),k}function ct(l,y){const w=y??new i(12);return w[0]=l[0],w[1]=0,w[2]=0,w[4]=0,w[5]=l[1],w[6]=0,w[8]=0,w[9]=0,w[10]=l[2],w}function ft(l,y,w){const k=w??new i(12),z=y[0],L=y[1],T=y[2];return k[0]=z*l[0],k[1]=z*l[1],k[2]=z*l[2],k[4]=L*l[4],k[5]=L*l[5],k[6]=L*l[6],k[8]=T*l[8],k[9]=T*l[9],k[10]=T*l[10],k}function mt(l,y){const w=y??new i(12);return w[0]=l,w[1]=0,w[2]=0,w[4]=0,w[5]=l,w[6]=0,w[8]=0,w[9]=0,w[10]=1,w}function D(l,y,w){const k=w??new i(12);return k[0]=y*l[0],k[1]=y*l[1],k[2]=y*l[2],k[4]=y*l[4],k[5]=y*l[5],k[6]=y*l[6],l!==k&&(k[8]=l[8],k[9]=l[9],k[10]=l[10]),k}function H(l,y){const w=y??new i(12);return w[0]=l,w[1]=0,w[2]=0,w[4]=0,w[5]=l,w[6]=0,w[8]=0,w[9]=0,w[10]=l,w}function A(l,y,w){const k=w??new i(12);return k[0]=y*l[0],k[1]=y*l[1],k[2]=y*l[2],k[4]=y*l[4],k[5]=y*l[5],k[6]=y*l[6],k[8]=y*l[8],k[9]=y*l[9],k[10]=y*l[10],k}return{add:m,clone:f,copy:v,create:r,determinant:U,equals:S,equalsApproximately:x,fromMat4:n,fromQuat:a,get3DScaling:at,getAxis:V,getScaling:X,getTranslation:F,identity:B,inverse:E,invert:$,mul:W,mulScalar:h,multiply:N,multiplyScalar:u,negate:c,rotate:G,rotateX:Z,rotateY:bt,rotateZ:tt,rotation:q,rotationX:Q,rotationY:ot,rotationZ:et,scale:dt,scale3D:ft,scaling:J,scaling3D:ct,set:s,setAxis:O,setTranslation:I,translate:Y,translation:st,transpose:_,uniformScale:D,uniformScale3D:A,uniformScaling:mt,uniformScaling3D:H}}const Ln=new Map;function Zc(i){let t=Ln.get(i);return t||(t=Kc(i),Ln.set(i,t)),t}function Jc(i){const t=Ti(i);function e(o,M,g,p,d,b,P,C,R,j,K,nt,it,rt,lt,pt){const ut=new i(16);return o!==void 0&&(ut[0]=o,M!==void 0&&(ut[1]=M,g!==void 0&&(ut[2]=g,p!==void 0&&(ut[3]=p,d!==void 0&&(ut[4]=d,b!==void 0&&(ut[5]=b,P!==void 0&&(ut[6]=P,C!==void 0&&(ut[7]=C,R!==void 0&&(ut[8]=R,j!==void 0&&(ut[9]=j,K!==void 0&&(ut[10]=K,nt!==void 0&&(ut[11]=nt,it!==void 0&&(ut[12]=it,rt!==void 0&&(ut[13]=rt,lt!==void 0&&(ut[14]=lt,pt!==void 0&&(ut[15]=pt)))))))))))))))),ut}function r(o,M,g,p,d,b,P,C,R,j,K,nt,it,rt,lt,pt,ut){const ht=ut??new i(16);return ht[0]=o,ht[1]=M,ht[2]=g,ht[3]=p,ht[4]=d,ht[5]=b,ht[6]=P,ht[7]=C,ht[8]=R,ht[9]=j,ht[10]=K,ht[11]=nt,ht[12]=it,ht[13]=rt,ht[14]=lt,ht[15]=pt,ht}function s(o,M){const g=M??new i(16);return g[0]=o[0],g[1]=o[1],g[2]=o[2],g[3]=0,g[4]=o[4],g[5]=o[5],g[6]=o[6],g[7]=0,g[8]=o[8],g[9]=o[9],g[10]=o[10],g[11]=0,g[12]=0,g[13]=0,g[14]=0,g[15]=1,g}function n(o,M){const g=M??new i(16),p=o[0],d=o[1],b=o[2],P=o[3],C=p+p,R=d+d,j=b+b,K=p*C,nt=d*C,it=d*R,rt=b*C,lt=b*R,pt=b*j,ut=P*C,ht=P*R,Mt=P*j;return g[0]=1-it-pt,g[1]=nt+Mt,g[2]=rt-ht,g[3]=0,g[4]=nt-Mt,g[5]=1-K-pt,g[6]=lt+ut,g[7]=0,g[8]=rt+ht,g[9]=lt-ut,g[10]=1-K-it,g[11]=0,g[12]=0,g[13]=0,g[14]=0,g[15]=1,g}function a(o,M){const g=M??new i(16);return g[0]=-o[0],g[1]=-o[1],g[2]=-o[2],g[3]=-o[3],g[4]=-o[4],g[5]=-o[5],g[6]=-o[6],g[7]=-o[7],g[8]=-o[8],g[9]=-o[9],g[10]=-o[10],g[11]=-o[11],g[12]=-o[12],g[13]=-o[13],g[14]=-o[14],g[15]=-o[15],g}function c(o,M,g){const p=g??new i(16);return p[0]=o[0]+M[0],p[1]=o[1]+M[1],p[2]=o[2]+M[2],p[3]=o[3]+M[3],p[4]=o[4]+M[4],p[5]=o[5]+M[5],p[6]=o[6]+M[6],p[7]=o[7]+M[7],p[8]=o[8]+M[8],p[9]=o[9]+M[9],p[10]=o[10]+M[10],p[11]=o[11]+M[11],p[12]=o[12]+M[12],p[13]=o[13]+M[13],p[14]=o[14]+M[14],p[15]=o[15]+M[15],p}function u(o,M,g){const p=g??new i(16);return p[0]=o[0]*M,p[1]=o[1]*M,p[2]=o[2]*M,p[3]=o[3]*M,p[4]=o[4]*M,p[5]=o[5]*M,p[6]=o[6]*M,p[7]=o[7]*M,p[8]=o[8]*M,p[9]=o[9]*M,p[10]=o[10]*M,p[11]=o[11]*M,p[12]=o[12]*M,p[13]=o[13]*M,p[14]=o[14]*M,p[15]=o[15]*M,p}const h=u;function m(o,M){const g=M??new i(16);return g[0]=o[0],g[1]=o[1],g[2]=o[2],g[3]=o[3],g[4]=o[4],g[5]=o[5],g[6]=o[6],g[7]=o[7],g[8]=o[8],g[9]=o[9],g[10]=o[10],g[11]=o[11],g[12]=o[12],g[13]=o[13],g[14]=o[14],g[15]=o[15],g}const v=m;function f(o,M){return Math.abs(o[0]-M[0])<wt&&Math.abs(o[1]-M[1])<wt&&Math.abs(o[2]-M[2])<wt&&Math.abs(o[3]-M[3])<wt&&Math.abs(o[4]-M[4])<wt&&Math.abs(o[5]-M[5])<wt&&Math.abs(o[6]-M[6])<wt&&Math.abs(o[7]-M[7])<wt&&Math.abs(o[8]-M[8])<wt&&Math.abs(o[9]-M[9])<wt&&Math.abs(o[10]-M[10])<wt&&Math.abs(o[11]-M[11])<wt&&Math.abs(o[12]-M[12])<wt&&Math.abs(o[13]-M[13])<wt&&Math.abs(o[14]-M[14])<wt&&Math.abs(o[15]-M[15])<wt}function x(o,M){return o[0]===M[0]&&o[1]===M[1]&&o[2]===M[2]&&o[3]===M[3]&&o[4]===M[4]&&o[5]===M[5]&&o[6]===M[6]&&o[7]===M[7]&&o[8]===M[8]&&o[9]===M[9]&&o[10]===M[10]&&o[11]===M[11]&&o[12]===M[12]&&o[13]===M[13]&&o[14]===M[14]&&o[15]===M[15]}function S(o){const M=o??new i(16);return M[0]=1,M[1]=0,M[2]=0,M[3]=0,M[4]=0,M[5]=1,M[6]=0,M[7]=0,M[8]=0,M[9]=0,M[10]=1,M[11]=0,M[12]=0,M[13]=0,M[14]=0,M[15]=1,M}function B(o,M){const g=M??new i(16);if(g===o){let xt;return xt=o[1],o[1]=o[4],o[4]=xt,xt=o[2],o[2]=o[8],o[8]=xt,xt=o[3],o[3]=o[12],o[12]=xt,xt=o[6],o[6]=o[9],o[9]=xt,xt=o[7],o[7]=o[13],o[13]=xt,xt=o[11],o[11]=o[14],o[14]=xt,g}const p=o[0*4+0],d=o[0*4+1],b=o[0*4+2],P=o[0*4+3],C=o[1*4+0],R=o[1*4+1],j=o[1*4+2],K=o[1*4+3],nt=o[2*4+0],it=o[2*4+1],rt=o[2*4+2],lt=o[2*4+3],pt=o[3*4+0],ut=o[3*4+1],ht=o[3*4+2],Mt=o[3*4+3];return g[0]=p,g[1]=C,g[2]=nt,g[3]=pt,g[4]=d,g[5]=R,g[6]=it,g[7]=ut,g[8]=b,g[9]=j,g[10]=rt,g[11]=ht,g[12]=P,g[13]=K,g[14]=lt,g[15]=Mt,g}function _(o,M){const g=M??new i(16),p=o[0*4+0],d=o[0*4+1],b=o[0*4+2],P=o[0*4+3],C=o[1*4+0],R=o[1*4+1],j=o[1*4+2],K=o[1*4+3],nt=o[2*4+0],it=o[2*4+1],rt=o[2*4+2],lt=o[2*4+3],pt=o[3*4+0],ut=o[3*4+1],ht=o[3*4+2],Mt=o[3*4+3],xt=rt*Mt,Et=ht*lt,Ut=j*Mt,Dt=ht*K,Rt=j*lt,Wt=rt*K,Vt=b*Mt,qt=ht*P,Yt=b*lt,Ht=rt*P,Kt=b*K,Zt=j*P,Jt=nt*ut,Qt=pt*it,ne=C*ut,ae=pt*R,oe=C*it,Ni=nt*R,Gi=p*ut,Wi=pt*d,Vi=p*it,qi=nt*d,Yi=p*R,Hi=C*d,ca=xt*R+Dt*it+Rt*ut-(Et*R+Ut*it+Wt*ut),la=Et*d+Vt*it+Ht*ut-(xt*d+qt*it+Yt*ut),ua=Ut*d+qt*R+Kt*ut-(Dt*d+Vt*R+Zt*ut),ha=Wt*d+Yt*R+Zt*it-(Rt*d+Ht*R+Kt*it),jt=1/(p*ca+C*la+nt*ua+pt*ha);return g[0]=jt*ca,g[1]=jt*la,g[2]=jt*ua,g[3]=jt*ha,g[4]=jt*(Et*C+Ut*nt+Wt*pt-(xt*C+Dt*nt+Rt*pt)),g[5]=jt*(xt*p+qt*nt+Yt*pt-(Et*p+Vt*nt+Ht*pt)),g[6]=jt*(Dt*p+Vt*C+Zt*pt-(Ut*p+qt*C+Kt*pt)),g[7]=jt*(Rt*p+Ht*C+Kt*nt-(Wt*p+Yt*C+Zt*nt)),g[8]=jt*(Jt*K+ae*lt+oe*Mt-(Qt*K+ne*lt+Ni*Mt)),g[9]=jt*(Qt*P+Gi*lt+qi*Mt-(Jt*P+Wi*lt+Vi*Mt)),g[10]=jt*(ne*P+Wi*K+Yi*Mt-(ae*P+Gi*K+Hi*Mt)),g[11]=jt*(Ni*P+Vi*K+Hi*lt-(oe*P+qi*K+Yi*lt)),g[12]=jt*(ne*rt+Ni*ht+Qt*j-(oe*ht+Jt*j+ae*rt)),g[13]=jt*(Vi*ht+Jt*b+Wi*rt-(Gi*rt+qi*ht+Qt*b)),g[14]=jt*(Gi*j+Hi*ht+ae*b-(Yi*ht+ne*b+Wi*j)),g[15]=jt*(Yi*rt+oe*b+qi*j-(Vi*j+Hi*rt+Ni*b)),g}function E(o){const M=o[0],g=o[0*4+1],p=o[0*4+2],d=o[0*4+3],b=o[1*4+0],P=o[1*4+1],C=o[1*4+2],R=o[1*4+3],j=o[2*4+0],K=o[2*4+1],nt=o[2*4+2],it=o[2*4+3],rt=o[3*4+0],lt=o[3*4+1],pt=o[3*4+2],ut=o[3*4+3],ht=nt*ut,Mt=pt*it,xt=C*ut,Et=pt*R,Ut=C*it,Dt=nt*R,Rt=p*ut,Wt=pt*d,Vt=p*it,qt=nt*d,Yt=p*R,Ht=C*d,Kt=ht*P+Et*K+Ut*lt-(Mt*P+xt*K+Dt*lt),Zt=Mt*g+Rt*K+qt*lt-(ht*g+Wt*K+Vt*lt),Jt=xt*g+Wt*P+Yt*lt-(Et*g+Rt*P+Ht*lt),Qt=Dt*g+Vt*P+Ht*K-(Ut*g+qt*P+Yt*K);return M*Kt+b*Zt+j*Jt+rt*Qt}const U=_;function $(o,M,g){const p=g??new i(16),d=o[0],b=o[1],P=o[2],C=o[3],R=o[4],j=o[5],K=o[6],nt=o[7],it=o[8],rt=o[9],lt=o[10],pt=o[11],ut=o[12],ht=o[13],Mt=o[14],xt=o[15],Et=M[0],Ut=M[1],Dt=M[2],Rt=M[3],Wt=M[4],Vt=M[5],qt=M[6],Yt=M[7],Ht=M[8],Kt=M[9],Zt=M[10],Jt=M[11],Qt=M[12],ne=M[13],ae=M[14],oe=M[15];return p[0]=d*Et+R*Ut+it*Dt+ut*Rt,p[1]=b*Et+j*Ut+rt*Dt+ht*Rt,p[2]=P*Et+K*Ut+lt*Dt+Mt*Rt,p[3]=C*Et+nt*Ut+pt*Dt+xt*Rt,p[4]=d*Wt+R*Vt+it*qt+ut*Yt,p[5]=b*Wt+j*Vt+rt*qt+ht*Yt,p[6]=P*Wt+K*Vt+lt*qt+Mt*Yt,p[7]=C*Wt+nt*Vt+pt*qt+xt*Yt,p[8]=d*Ht+R*Kt+it*Zt+ut*Jt,p[9]=b*Ht+j*Kt+rt*Zt+ht*Jt,p[10]=P*Ht+K*Kt+lt*Zt+Mt*Jt,p[11]=C*Ht+nt*Kt+pt*Zt+xt*Jt,p[12]=d*Qt+R*ne+it*ae+ut*oe,p[13]=b*Qt+j*ne+rt*ae+ht*oe,p[14]=P*Qt+K*ne+lt*ae+Mt*oe,p[15]=C*Qt+nt*ne+pt*ae+xt*oe,p}const N=$;function W(o,M,g){const p=g??S();return o!==p&&(p[0]=o[0],p[1]=o[1],p[2]=o[2],p[3]=o[3],p[4]=o[4],p[5]=o[5],p[6]=o[6],p[7]=o[7],p[8]=o[8],p[9]=o[9],p[10]=o[10],p[11]=o[11]),p[12]=M[0],p[13]=M[1],p[14]=M[2],p[15]=1,p}function I(o,M){const g=M??t.create();return g[0]=o[12],g[1]=o[13],g[2]=o[14],g}function F(o,M,g){const p=g??t.create(),d=M*4;return p[0]=o[d+0],p[1]=o[d+1],p[2]=o[d+2],p}function V(o,M,g,p){const d=p===o?p:m(o,p),b=g*4;return d[b+0]=M[0],d[b+1]=M[1],d[b+2]=M[2],d}function O(o,M){const g=M??t.create(),p=o[0],d=o[1],b=o[2],P=o[4],C=o[5],R=o[6],j=o[8],K=o[9],nt=o[10];return g[0]=Math.sqrt(p*p+d*d+b*b),g[1]=Math.sqrt(P*P+C*C+R*R),g[2]=Math.sqrt(j*j+K*K+nt*nt),g}function X(o,M,g,p,d){const b=d??new i(16),P=Math.tan(Math.PI*.5-.5*o);if(b[0]=P/M,b[1]=0,b[2]=0,b[3]=0,b[4]=0,b[5]=P,b[6]=0,b[7]=0,b[8]=0,b[9]=0,b[11]=-1,b[12]=0,b[13]=0,b[15]=0,Number.isFinite(p)){const C=1/(g-p);b[10]=p*C,b[14]=p*g*C}else b[10]=-1,b[14]=-g;return b}function at(o,M,g,p=1/0,d){const b=d??new i(16),P=1/Math.tan(o*.5);if(b[0]=P/M,b[1]=0,b[2]=0,b[3]=0,b[4]=0,b[5]=P,b[6]=0,b[7]=0,b[8]=0,b[9]=0,b[11]=-1,b[12]=0,b[13]=0,b[15]=0,p===1/0)b[10]=0,b[14]=g;else{const C=1/(p-g);b[10]=g*C,b[14]=p*g*C}return b}function st(o,M,g,p,d,b,P){const C=P??new i(16);return C[0]=2/(M-o),C[1]=0,C[2]=0,C[3]=0,C[4]=0,C[5]=2/(p-g),C[6]=0,C[7]=0,C[8]=0,C[9]=0,C[10]=1/(d-b),C[11]=0,C[12]=(M+o)/(o-M),C[13]=(p+g)/(g-p),C[14]=d/(d-b),C[15]=1,C}function Y(o,M,g,p,d,b,P){const C=P??new i(16),R=M-o,j=p-g,K=d-b;return C[0]=2*d/R,C[1]=0,C[2]=0,C[3]=0,C[4]=0,C[5]=2*d/j,C[6]=0,C[7]=0,C[8]=(o+M)/R,C[9]=(p+g)/j,C[10]=b/K,C[11]=-1,C[12]=0,C[13]=0,C[14]=d*b/K,C[15]=0,C}function q(o,M,g,p,d,b=1/0,P){const C=P??new i(16),R=M-o,j=p-g;if(C[0]=2*d/R,C[1]=0,C[2]=0,C[3]=0,C[4]=0,C[5]=2*d/j,C[6]=0,C[7]=0,C[8]=(o+M)/R,C[9]=(p+g)/j,C[11]=-1,C[12]=0,C[13]=0,C[15]=0,b===1/0)C[10]=0,C[14]=d;else{const K=1/(b-d);C[10]=d*K,C[14]=b*d*K}return C}const G=t.create(),Q=t.create(),Z=t.create();function ot(o,M,g,p){const d=p??new i(16);return t.normalize(t.subtract(M,o,Z),Z),t.normalize(t.cross(g,Z,G),G),t.normalize(t.cross(Z,G,Q),Q),d[0]=G[0],d[1]=G[1],d[2]=G[2],d[3]=0,d[4]=Q[0],d[5]=Q[1],d[6]=Q[2],d[7]=0,d[8]=Z[0],d[9]=Z[1],d[10]=Z[2],d[11]=0,d[12]=o[0],d[13]=o[1],d[14]=o[2],d[15]=1,d}function bt(o,M,g,p){const d=p??new i(16);return t.normalize(t.subtract(o,M,Z),Z),t.normalize(t.cross(g,Z,G),G),t.normalize(t.cross(Z,G,Q),Q),d[0]=G[0],d[1]=G[1],d[2]=G[2],d[3]=0,d[4]=Q[0],d[5]=Q[1],d[6]=Q[2],d[7]=0,d[8]=Z[0],d[9]=Z[1],d[10]=Z[2],d[11]=0,d[12]=o[0],d[13]=o[1],d[14]=o[2],d[15]=1,d}function et(o,M,g,p){const d=p??new i(16);return t.normalize(t.subtract(o,M,Z),Z),t.normalize(t.cross(g,Z,G),G),t.normalize(t.cross(Z,G,Q),Q),d[0]=G[0],d[1]=Q[0],d[2]=Z[0],d[3]=0,d[4]=G[1],d[5]=Q[1],d[6]=Z[1],d[7]=0,d[8]=G[2],d[9]=Q[2],d[10]=Z[2],d[11]=0,d[12]=-(G[0]*o[0]+G[1]*o[1]+G[2]*o[2]),d[13]=-(Q[0]*o[0]+Q[1]*o[1]+Q[2]*o[2]),d[14]=-(Z[0]*o[0]+Z[1]*o[1]+Z[2]*o[2]),d[15]=1,d}function tt(o,M){const g=M??new i(16);return g[0]=1,g[1]=0,g[2]=0,g[3]=0,g[4]=0,g[5]=1,g[6]=0,g[7]=0,g[8]=0,g[9]=0,g[10]=1,g[11]=0,g[12]=o[0],g[13]=o[1],g[14]=o[2],g[15]=1,g}function J(o,M,g){const p=g??new i(16),d=M[0],b=M[1],P=M[2],C=o[0],R=o[1],j=o[2],K=o[3],nt=o[1*4+0],it=o[1*4+1],rt=o[1*4+2],lt=o[1*4+3],pt=o[2*4+0],ut=o[2*4+1],ht=o[2*4+2],Mt=o[2*4+3],xt=o[3*4+0],Et=o[3*4+1],Ut=o[3*4+2],Dt=o[3*4+3];return o!==p&&(p[0]=C,p[1]=R,p[2]=j,p[3]=K,p[4]=nt,p[5]=it,p[6]=rt,p[7]=lt,p[8]=pt,p[9]=ut,p[10]=ht,p[11]=Mt),p[12]=C*d+nt*b+pt*P+xt,p[13]=R*d+it*b+ut*P+Et,p[14]=j*d+rt*b+ht*P+Ut,p[15]=K*d+lt*b+Mt*P+Dt,p}function dt(o,M){const g=M??new i(16),p=Math.cos(o),d=Math.sin(o);return g[0]=1,g[1]=0,g[2]=0,g[3]=0,g[4]=0,g[5]=p,g[6]=d,g[7]=0,g[8]=0,g[9]=-d,g[10]=p,g[11]=0,g[12]=0,g[13]=0,g[14]=0,g[15]=1,g}function ct(o,M,g){const p=g??new i(16),d=o[4],b=o[5],P=o[6],C=o[7],R=o[8],j=o[9],K=o[10],nt=o[11],it=Math.cos(M),rt=Math.sin(M);return p[4]=it*d+rt*R,p[5]=it*b+rt*j,p[6]=it*P+rt*K,p[7]=it*C+rt*nt,p[8]=it*R-rt*d,p[9]=it*j-rt*b,p[10]=it*K-rt*P,p[11]=it*nt-rt*C,o!==p&&(p[0]=o[0],p[1]=o[1],p[2]=o[2],p[3]=o[3],p[12]=o[12],p[13]=o[13],p[14]=o[14],p[15]=o[15]),p}function ft(o,M){const g=M??new i(16),p=Math.cos(o),d=Math.sin(o);return g[0]=p,g[1]=0,g[2]=-d,g[3]=0,g[4]=0,g[5]=1,g[6]=0,g[7]=0,g[8]=d,g[9]=0,g[10]=p,g[11]=0,g[12]=0,g[13]=0,g[14]=0,g[15]=1,g}function mt(o,M,g){const p=g??new i(16),d=o[0*4+0],b=o[0*4+1],P=o[0*4+2],C=o[0*4+3],R=o[2*4+0],j=o[2*4+1],K=o[2*4+2],nt=o[2*4+3],it=Math.cos(M),rt=Math.sin(M);return p[0]=it*d-rt*R,p[1]=it*b-rt*j,p[2]=it*P-rt*K,p[3]=it*C-rt*nt,p[8]=it*R+rt*d,p[9]=it*j+rt*b,p[10]=it*K+rt*P,p[11]=it*nt+rt*C,o!==p&&(p[4]=o[4],p[5]=o[5],p[6]=o[6],p[7]=o[7],p[12]=o[12],p[13]=o[13],p[14]=o[14],p[15]=o[15]),p}function D(o,M){const g=M??new i(16),p=Math.cos(o),d=Math.sin(o);return g[0]=p,g[1]=d,g[2]=0,g[3]=0,g[4]=-d,g[5]=p,g[6]=0,g[7]=0,g[8]=0,g[9]=0,g[10]=1,g[11]=0,g[12]=0,g[13]=0,g[14]=0,g[15]=1,g}function H(o,M,g){const p=g??new i(16),d=o[0*4+0],b=o[0*4+1],P=o[0*4+2],C=o[0*4+3],R=o[1*4+0],j=o[1*4+1],K=o[1*4+2],nt=o[1*4+3],it=Math.cos(M),rt=Math.sin(M);return p[0]=it*d+rt*R,p[1]=it*b+rt*j,p[2]=it*P+rt*K,p[3]=it*C+rt*nt,p[4]=it*R-rt*d,p[5]=it*j-rt*b,p[6]=it*K-rt*P,p[7]=it*nt-rt*C,o!==p&&(p[8]=o[8],p[9]=o[9],p[10]=o[10],p[11]=o[11],p[12]=o[12],p[13]=o[13],p[14]=o[14],p[15]=o[15]),p}function A(o,M,g){const p=g??new i(16);let d=o[0],b=o[1],P=o[2];const C=Math.sqrt(d*d+b*b+P*P);d/=C,b/=C,P/=C;const R=d*d,j=b*b,K=P*P,nt=Math.cos(M),it=Math.sin(M),rt=1-nt;return p[0]=R+(1-R)*nt,p[1]=d*b*rt+P*it,p[2]=d*P*rt-b*it,p[3]=0,p[4]=d*b*rt-P*it,p[5]=j+(1-j)*nt,p[6]=b*P*rt+d*it,p[7]=0,p[8]=d*P*rt+b*it,p[9]=b*P*rt-d*it,p[10]=K+(1-K)*nt,p[11]=0,p[12]=0,p[13]=0,p[14]=0,p[15]=1,p}const l=A;function y(o,M,g,p){const d=p??new i(16);let b=M[0],P=M[1],C=M[2];const R=Math.sqrt(b*b+P*P+C*C);b/=R,P/=R,C/=R;const j=b*b,K=P*P,nt=C*C,it=Math.cos(g),rt=Math.sin(g),lt=1-it,pt=j+(1-j)*it,ut=b*P*lt+C*rt,ht=b*C*lt-P*rt,Mt=b*P*lt-C*rt,xt=K+(1-K)*it,Et=P*C*lt+b*rt,Ut=b*C*lt+P*rt,Dt=P*C*lt-b*rt,Rt=nt+(1-nt)*it,Wt=o[0],Vt=o[1],qt=o[2],Yt=o[3],Ht=o[4],Kt=o[5],Zt=o[6],Jt=o[7],Qt=o[8],ne=o[9],ae=o[10],oe=o[11];return d[0]=pt*Wt+ut*Ht+ht*Qt,d[1]=pt*Vt+ut*Kt+ht*ne,d[2]=pt*qt+ut*Zt+ht*ae,d[3]=pt*Yt+ut*Jt+ht*oe,d[4]=Mt*Wt+xt*Ht+Et*Qt,d[5]=Mt*Vt+xt*Kt+Et*ne,d[6]=Mt*qt+xt*Zt+Et*ae,d[7]=Mt*Yt+xt*Jt+Et*oe,d[8]=Ut*Wt+Dt*Ht+Rt*Qt,d[9]=Ut*Vt+Dt*Kt+Rt*ne,d[10]=Ut*qt+Dt*Zt+Rt*ae,d[11]=Ut*Yt+Dt*Jt+Rt*oe,o!==d&&(d[12]=o[12],d[13]=o[13],d[14]=o[14],d[15]=o[15]),d}const w=y;function k(o,M){const g=M??new i(16);return g[0]=o[0],g[1]=0,g[2]=0,g[3]=0,g[4]=0,g[5]=o[1],g[6]=0,g[7]=0,g[8]=0,g[9]=0,g[10]=o[2],g[11]=0,g[12]=0,g[13]=0,g[14]=0,g[15]=1,g}function z(o,M,g){const p=g??new i(16),d=M[0],b=M[1],P=M[2];return p[0]=d*o[0],p[1]=d*o[1],p[2]=d*o[2],p[3]=d*o[3],p[4]=b*o[4],p[5]=b*o[5],p[6]=b*o[6],p[7]=b*o[7],p[8]=P*o[8],p[9]=P*o[9],p[10]=P*o[10],p[11]=P*o[11],o!==p&&(p[12]=o[12],p[13]=o[13],p[14]=o[14],p[15]=o[15]),p}function L(o,M){const g=M??new i(16);return g[0]=o,g[1]=0,g[2]=0,g[3]=0,g[4]=0,g[5]=o,g[6]=0,g[7]=0,g[8]=0,g[9]=0,g[10]=o,g[11]=0,g[12]=0,g[13]=0,g[14]=0,g[15]=1,g}function T(o,M,g){const p=g??new i(16);return p[0]=M*o[0],p[1]=M*o[1],p[2]=M*o[2],p[3]=M*o[3],p[4]=M*o[4],p[5]=M*o[5],p[6]=M*o[6],p[7]=M*o[7],p[8]=M*o[8],p[9]=M*o[9],p[10]=M*o[10],p[11]=M*o[11],o!==p&&(p[12]=o[12],p[13]=o[13],p[14]=o[14],p[15]=o[15]),p}return{add:c,aim:ot,axisRotate:y,axisRotation:A,cameraAim:bt,clone:v,copy:m,create:e,determinant:E,equals:x,equalsApproximately:f,fromMat3:s,fromQuat:n,frustum:Y,frustumReverseZ:q,getAxis:F,getScaling:O,getTranslation:I,identity:S,inverse:_,invert:U,lookAt:et,mul:N,mulScalar:h,multiply:$,multiplyScalar:u,negate:a,ortho:st,perspective:X,perspectiveReverseZ:at,rotate:w,rotateX:ct,rotateY:mt,rotateZ:H,rotation:l,rotationX:dt,rotationY:ft,rotationZ:D,scale:z,scaling:k,set:r,setAxis:V,setTranslation:W,translate:J,translation:tt,transpose:B,uniformScale:T,uniformScaling:L}}const Tn=new Map;function Qc(i){let t=Tn.get(i);return t||(t=Jc(i),Tn.set(i,t)),t}function tl(i){const t=Ti(i);function e(D,H,A,l){const y=new i(4);return D!==void 0&&(y[0]=D,H!==void 0&&(y[1]=H,A!==void 0&&(y[2]=A,l!==void 0&&(y[3]=l)))),y}const r=e;function s(D,H,A,l,y){const w=y??new i(4);return w[0]=D,w[1]=H,w[2]=A,w[3]=l,w}function n(D,H,A){const l=A??new i(4),y=H*.5,w=Math.sin(y);return l[0]=w*D[0],l[1]=w*D[1],l[2]=w*D[2],l[3]=Math.cos(y),l}function a(D,H){const A=H??t.create(3),l=Math.acos(D[3])*2,y=Math.sin(l*.5);return y>wt?(A[0]=D[0]/y,A[1]=D[1]/y,A[2]=D[2]/y):(A[0]=1,A[1]=0,A[2]=0),{angle:l,axis:A}}function c(D,H){const A=X(D,H);return Math.acos(2*A*A-1)}function u(D,H,A){const l=A??new i(4),y=D[0],w=D[1],k=D[2],z=D[3],L=H[0],T=H[1],o=H[2],M=H[3];return l[0]=y*M+z*L+w*o-k*T,l[1]=w*M+z*T+k*L-y*o,l[2]=k*M+z*o+y*T-w*L,l[3]=z*M-y*L-w*T-k*o,l}const h=u;function m(D,H,A){const l=A??new i(4),y=H*.5,w=D[0],k=D[1],z=D[2],L=D[3],T=Math.sin(y),o=Math.cos(y);return l[0]=w*o+L*T,l[1]=k*o+z*T,l[2]=z*o-k*T,l[3]=L*o-w*T,l}function v(D,H,A){const l=A??new i(4),y=H*.5,w=D[0],k=D[1],z=D[2],L=D[3],T=Math.sin(y),o=Math.cos(y);return l[0]=w*o-z*T,l[1]=k*o+L*T,l[2]=z*o+w*T,l[3]=L*o-k*T,l}function f(D,H,A){const l=A??new i(4),y=H*.5,w=D[0],k=D[1],z=D[2],L=D[3],T=Math.sin(y),o=Math.cos(y);return l[0]=w*o+k*T,l[1]=k*o-w*T,l[2]=z*o+L*T,l[3]=L*o-z*T,l}function x(D,H,A,l){const y=l??new i(4),w=D[0],k=D[1],z=D[2],L=D[3];let T=H[0],o=H[1],M=H[2],g=H[3],p=w*T+k*o+z*M+L*g;p<0&&(p=-p,T=-T,o=-o,M=-M,g=-g);let d,b;if(1-p>wt){const P=Math.acos(p),C=Math.sin(P);d=Math.sin((1-A)*P)/C,b=Math.sin(A*P)/C}else d=1-A,b=A;return y[0]=d*w+b*T,y[1]=d*k+b*o,y[2]=d*z+b*M,y[3]=d*L+b*g,y}function S(D,H){const A=H??new i(4),l=D[0],y=D[1],w=D[2],k=D[3],z=l*l+y*y+w*w+k*k,L=z?1/z:0;return A[0]=-l*L,A[1]=-y*L,A[2]=-w*L,A[3]=k*L,A}function B(D,H){const A=H??new i(4);return A[0]=-D[0],A[1]=-D[1],A[2]=-D[2],A[3]=D[3],A}function _(D,H){const A=H??new i(4),l=D[0]+D[5]+D[10];if(l>0){const y=Math.sqrt(l+1);A[3]=.5*y;const w=.5/y;A[0]=(D[6]-D[9])*w,A[1]=(D[8]-D[2])*w,A[2]=(D[1]-D[4])*w}else{let y=0;D[5]>D[0]&&(y=1),D[10]>D[y*4+y]&&(y=2);const w=(y+1)%3,k=(y+2)%3,z=Math.sqrt(D[y*4+y]-D[w*4+w]-D[k*4+k]+1);A[y]=.5*z;const L=.5/z;A[3]=(D[w*4+k]-D[k*4+w])*L,A[w]=(D[w*4+y]+D[y*4+w])*L,A[k]=(D[k*4+y]+D[y*4+k])*L}return A}function E(D,H,A,l,y){const w=y??new i(4),k=D*.5,z=H*.5,L=A*.5,T=Math.sin(k),o=Math.cos(k),M=Math.sin(z),g=Math.cos(z),p=Math.sin(L),d=Math.cos(L);switch(l){case"xyz":w[0]=T*g*d+o*M*p,w[1]=o*M*d-T*g*p,w[2]=o*g*p+T*M*d,w[3]=o*g*d-T*M*p;break;case"xzy":w[0]=T*g*d-o*M*p,w[1]=o*M*d-T*g*p,w[2]=o*g*p+T*M*d,w[3]=o*g*d+T*M*p;break;case"yxz":w[0]=T*g*d+o*M*p,w[1]=o*M*d-T*g*p,w[2]=o*g*p-T*M*d,w[3]=o*g*d+T*M*p;break;case"yzx":w[0]=T*g*d+o*M*p,w[1]=o*M*d+T*g*p,w[2]=o*g*p-T*M*d,w[3]=o*g*d-T*M*p;break;case"zxy":w[0]=T*g*d-o*M*p,w[1]=o*M*d+T*g*p,w[2]=o*g*p+T*M*d,w[3]=o*g*d-T*M*p;break;case"zyx":w[0]=T*g*d-o*M*p,w[1]=o*M*d+T*g*p,w[2]=o*g*p-T*M*d,w[3]=o*g*d+T*M*p;break;default:throw new Error(`Unknown rotation order: ${l}`)}return w}function U(D,H){const A=H??new i(4);return A[0]=D[0],A[1]=D[1],A[2]=D[2],A[3]=D[3],A}const $=U;function N(D,H,A){const l=A??new i(4);return l[0]=D[0]+H[0],l[1]=D[1]+H[1],l[2]=D[2]+H[2],l[3]=D[3]+H[3],l}function W(D,H,A){const l=A??new i(4);return l[0]=D[0]-H[0],l[1]=D[1]-H[1],l[2]=D[2]-H[2],l[3]=D[3]-H[3],l}const I=W;function F(D,H,A){const l=A??new i(4);return l[0]=D[0]*H,l[1]=D[1]*H,l[2]=D[2]*H,l[3]=D[3]*H,l}const V=F;function O(D,H,A){const l=A??new i(4);return l[0]=D[0]/H,l[1]=D[1]/H,l[2]=D[2]/H,l[3]=D[3]/H,l}function X(D,H){return D[0]*H[0]+D[1]*H[1]+D[2]*H[2]+D[3]*H[3]}function at(D,H,A,l){const y=l??new i(4);return y[0]=D[0]+A*(H[0]-D[0]),y[1]=D[1]+A*(H[1]-D[1]),y[2]=D[2]+A*(H[2]-D[2]),y[3]=D[3]+A*(H[3]-D[3]),y}function st(D){const H=D[0],A=D[1],l=D[2],y=D[3];return Math.sqrt(H*H+A*A+l*l+y*y)}const Y=st;function q(D){const H=D[0],A=D[1],l=D[2],y=D[3];return H*H+A*A+l*l+y*y}const G=q;function Q(D,H){const A=H??new i(4),l=D[0],y=D[1],w=D[2],k=D[3],z=Math.sqrt(l*l+y*y+w*w+k*k);return z>1e-5?(A[0]=l/z,A[1]=y/z,A[2]=w/z,A[3]=k/z):(A[0]=0,A[1]=0,A[2]=0,A[3]=1),A}function Z(D,H){return Math.abs(D[0]-H[0])<wt&&Math.abs(D[1]-H[1])<wt&&Math.abs(D[2]-H[2])<wt&&Math.abs(D[3]-H[3])<wt}function ot(D,H){return D[0]===H[0]&&D[1]===H[1]&&D[2]===H[2]&&D[3]===H[3]}function bt(D){const H=D??new i(4);return H[0]=0,H[1]=0,H[2]=0,H[3]=1,H}const et=t.create(),tt=t.create(),J=t.create();function dt(D,H,A){const l=A??new i(4),y=t.dot(D,H);return y<-.999999?(t.cross(tt,D,et),t.len(et)<1e-6&&t.cross(J,D,et),t.normalize(et,et),n(et,Math.PI,l),l):y>.999999?(l[0]=0,l[1]=0,l[2]=0,l[3]=1,l):(t.cross(D,H,et),l[0]=et[0],l[1]=et[1],l[2]=et[2],l[3]=1+y,Q(l,l))}const ct=new i(4),ft=new i(4);function mt(D,H,A,l,y,w){const k=w??new i(4);return x(D,l,y,ct),x(H,A,y,ft),x(ct,ft,2*y*(1-y),k),k}return{create:e,fromValues:r,set:s,fromAxisAngle:n,toAxisAngle:a,angle:c,multiply:u,mul:h,rotateX:m,rotateY:v,rotateZ:f,slerp:x,inverse:S,conjugate:B,fromMat:_,fromEuler:E,copy:U,clone:$,add:N,subtract:W,sub:I,mulScalar:F,scale:V,divScalar:O,dot:X,lerp:at,length:st,len:Y,lengthSq:q,lenSq:G,normalize:Q,equalsApproximately:Z,equals:ot,identity:bt,rotationTo:dt,sqlerp:mt}}const En=new Map;function el(i){let t=En.get(i);return t||(t=tl(i),En.set(i,t)),t}function il(i){function t(A,l,y,w){const k=new i(4);return A!==void 0&&(k[0]=A,l!==void 0&&(k[1]=l,y!==void 0&&(k[2]=y,w!==void 0&&(k[3]=w)))),k}const e=t;function r(A,l,y,w,k){const z=k??new i(4);return z[0]=A,z[1]=l,z[2]=y,z[3]=w,z}function s(A,l){const y=l??new i(4);return y[0]=Math.ceil(A[0]),y[1]=Math.ceil(A[1]),y[2]=Math.ceil(A[2]),y[3]=Math.ceil(A[3]),y}function n(A,l){const y=l??new i(4);return y[0]=Math.floor(A[0]),y[1]=Math.floor(A[1]),y[2]=Math.floor(A[2]),y[3]=Math.floor(A[3]),y}function a(A,l){const y=l??new i(4);return y[0]=Math.round(A[0]),y[1]=Math.round(A[1]),y[2]=Math.round(A[2]),y[3]=Math.round(A[3]),y}function c(A,l=0,y=1,w){const k=w??new i(4);return k[0]=Math.min(y,Math.max(l,A[0])),k[1]=Math.min(y,Math.max(l,A[1])),k[2]=Math.min(y,Math.max(l,A[2])),k[3]=Math.min(y,Math.max(l,A[3])),k}function u(A,l,y){const w=y??new i(4);return w[0]=A[0]+l[0],w[1]=A[1]+l[1],w[2]=A[2]+l[2],w[3]=A[3]+l[3],w}function h(A,l,y,w){const k=w??new i(4);return k[0]=A[0]+l[0]*y,k[1]=A[1]+l[1]*y,k[2]=A[2]+l[2]*y,k[3]=A[3]+l[3]*y,k}function m(A,l,y){const w=y??new i(4);return w[0]=A[0]-l[0],w[1]=A[1]-l[1],w[2]=A[2]-l[2],w[3]=A[3]-l[3],w}const v=m;function f(A,l){return Math.abs(A[0]-l[0])<wt&&Math.abs(A[1]-l[1])<wt&&Math.abs(A[2]-l[2])<wt&&Math.abs(A[3]-l[3])<wt}function x(A,l){return A[0]===l[0]&&A[1]===l[1]&&A[2]===l[2]&&A[3]===l[3]}function S(A,l,y,w){const k=w??new i(4);return k[0]=A[0]+y*(l[0]-A[0]),k[1]=A[1]+y*(l[1]-A[1]),k[2]=A[2]+y*(l[2]-A[2]),k[3]=A[3]+y*(l[3]-A[3]),k}function B(A,l,y,w){const k=w??new i(4);return k[0]=A[0]+y[0]*(l[0]-A[0]),k[1]=A[1]+y[1]*(l[1]-A[1]),k[2]=A[2]+y[2]*(l[2]-A[2]),k[3]=A[3]+y[3]*(l[3]-A[3]),k}function _(A,l,y){const w=y??new i(4);return w[0]=Math.max(A[0],l[0]),w[1]=Math.max(A[1],l[1]),w[2]=Math.max(A[2],l[2]),w[3]=Math.max(A[3],l[3]),w}function E(A,l,y){const w=y??new i(4);return w[0]=Math.min(A[0],l[0]),w[1]=Math.min(A[1],l[1]),w[2]=Math.min(A[2],l[2]),w[3]=Math.min(A[3],l[3]),w}function U(A,l,y){const w=y??new i(4);return w[0]=A[0]*l,w[1]=A[1]*l,w[2]=A[2]*l,w[3]=A[3]*l,w}const $=U;function N(A,l,y){const w=y??new i(4);return w[0]=A[0]/l,w[1]=A[1]/l,w[2]=A[2]/l,w[3]=A[3]/l,w}function W(A,l){const y=l??new i(4);return y[0]=1/A[0],y[1]=1/A[1],y[2]=1/A[2],y[3]=1/A[3],y}const I=W;function F(A,l){return A[0]*l[0]+A[1]*l[1]+A[2]*l[2]+A[3]*l[3]}function V(A){const l=A[0],y=A[1],w=A[2],k=A[3];return Math.sqrt(l*l+y*y+w*w+k*k)}const O=V;function X(A){const l=A[0],y=A[1],w=A[2],k=A[3];return l*l+y*y+w*w+k*k}const at=X;function st(A,l){const y=A[0]-l[0],w=A[1]-l[1],k=A[2]-l[2],z=A[3]-l[3];return Math.sqrt(y*y+w*w+k*k+z*z)}const Y=st;function q(A,l){const y=A[0]-l[0],w=A[1]-l[1],k=A[2]-l[2],z=A[3]-l[3];return y*y+w*w+k*k+z*z}const G=q;function Q(A,l){const y=l??new i(4),w=A[0],k=A[1],z=A[2],L=A[3],T=w*w+k*k+z*z+L*L,o=T>0?1/Math.sqrt(T):1;return y[0]=w*o,y[1]=k*o,y[2]=z*o,y[3]=L*o,y}function Z(A,l){const y=l??new i(4);return y[0]=-A[0],y[1]=-A[1],y[2]=-A[2],y[3]=-A[3],y}function ot(A,l){const y=l??new i(4);return y[0]=A[0],y[1]=A[1],y[2]=A[2],y[3]=A[3],y}const bt=ot;function et(A,l,y){const w=y??new i(4);return w[0]=A[0]*l[0],w[1]=A[1]*l[1],w[2]=A[2]*l[2],w[3]=A[3]*l[3],w}const tt=et;function J(A,l,y){const w=y??new i(4);return w[0]=A[0]/l[0],w[1]=A[1]/l[1],w[2]=A[2]/l[2],w[3]=A[3]/l[3],w}const dt=J;function ct(A){const l=A??new i(4);return l[0]=0,l[1]=0,l[2]=0,l[3]=0,l}function ft(A,l,y){const w=y??new i(4),k=A[0],z=A[1],L=A[2],T=A[3];return w[0]=l[0]*k+l[4]*z+l[8]*L+l[12]*T,w[1]=l[1]*k+l[5]*z+l[9]*L+l[13]*T,w[2]=l[2]*k+l[6]*z+l[10]*L+l[14]*T,w[3]=l[3]*k+l[7]*z+l[11]*L+l[15]*T,w}function mt(A,l,y){const w=y??new i(4);return Q(A,w),U(w,l,w)}function D(A,l,y){const w=y??new i(4);return V(A)>l?mt(A,l,w):ot(A,w)}function H(A,l,y){const w=y??new i(4);return S(A,l,.5,w)}return{create:t,fromValues:e,set:r,ceil:s,floor:n,round:a,clamp:c,add:u,addScaled:h,subtract:m,sub:v,equalsApproximately:f,equals:x,lerp:S,lerpV:B,max:_,min:E,mulScalar:U,scale:$,divScalar:N,inverse:W,invert:I,dot:F,length:V,len:O,lengthSq:X,lenSq:at,distance:st,dist:Y,distanceSq:q,distSq:G,normalize:Q,negate:Z,copy:ot,clone:bt,multiply:et,mul:tt,divide:J,div:dt,zero:ct,transformMat4:ft,setLength:mt,truncate:D,midpoint:H}}const Un=new Map;function rl(i){let t=Un.get(i);return t||(t=il(i),Un.set(i,t)),t}function $r(i,t,e,r,s,n){return{mat3:Zc(i),mat4:Qc(t),quat:el(e),vec2:_n(r),vec3:Ti(s),vec4:rl(n)}}const{mat4:Ee}=$r(Float32Array,Float32Array,Float32Array,Float32Array,Float32Array,Float32Array);$r(Float64Array,Float64Array,Float64Array,Float64Array,Float64Array,Float64Array),$r(Hc,Array,Array,Array,Array,Array);const Rr=.1,Nr=10;class sl{constructor(t){this.target=[0,0,0],this.distance=3,this.rotationX=.3,this.rotationY=3.5,this.isDragging=!1,this.isPanning=!1,this.lastInteractionTime=0,this.lastX=0,this.lastY=0,this.viewScratch=new Float32Array(16),this.projScratch=new Float32Array(16),this.activeTouches=new Map,this.lastPinchDistance=0,this.lastTouchCenter={x:0,y:0},this.isTouchPanning=!1,this.upAxis="-y",this.upVector=[0,-1,0],this.poleEpsilon=.001,this.version_=0,this.position=new Float32Array(3),this.updatePosition(),t.addEventListener("contextmenu",r=>r.preventDefault()),t.addEventListener("mousedown",r=>{this.lastX=r.clientX,this.lastY=r.clientY,r.button===0?this.isDragging=!0:r.button===2&&(this.isPanning=!0)}),t.addEventListener("mousemove",r=>{if(!this.isDragging&&!this.isPanning)return;const s=r.clientX-this.lastX,n=r.clientY-this.lastY;this.lastX=r.clientX,this.lastY=r.clientY,this.isDragging?this.applyOrbit(s,n):this.isPanning&&this.applyPan(s,n),this.lastInteractionTime=performance.now(),this.updatePosition()}),t.addEventListener("mouseup",()=>{this.isDragging=!1,this.isPanning=!1}),t.addEventListener("mouseleave",()=>{this.isDragging=!1,this.isPanning=!1}),t.addEventListener("wheel",r=>{r.preventDefault(),this.distance*=1+r.deltaY*.001,this.distance=Math.max(Rr,Math.min(Nr,this.distance)),this.lastInteractionTime=performance.now(),this.updatePosition()},{passive:!1}),t.addEventListener("touchstart",r=>{r.preventDefault();for(const s of Array.from(r.changedTouches))this.activeTouches.set(s.identifier,{x:s.clientX,y:s.clientY});if(r.touches.length===1){const s=r.touches[0];this.lastX=s.clientX,this.lastY=s.clientY,this.isDragging=!0,this.isTouchPanning=!1}else if(r.touches.length===2){const s=r.touches[0],n=r.touches[1];this.lastPinchDistance=this.getTouchDistance(s,n),this.lastTouchCenter=this.getTouchCenter(s,n),this.isDragging=!1,this.isTouchPanning=!0}},{passive:!1}),t.addEventListener("touchmove",r=>{r.preventDefault();for(const s of Array.from(r.changedTouches))this.activeTouches.has(s.identifier)&&this.activeTouches.set(s.identifier,{x:s.clientX,y:s.clientY});if(r.touches.length===1&&this.isDragging){const s=r.touches[0],n=s.clientX-this.lastX,a=s.clientY-this.lastY;this.lastX=s.clientX,this.lastY=s.clientY,this.applyOrbit(n,a),this.lastInteractionTime=performance.now(),this.updatePosition()}else if(r.touches.length===2&&this.isTouchPanning){const s=r.touches[0],n=r.touches[1],a=this.getTouchDistance(s,n);if(this.lastPinchDistance>0){const m=this.lastPinchDistance/a;this.distance*=m,this.distance=Math.max(Rr,Math.min(Nr,this.distance))}this.lastPinchDistance=a;const c=this.getTouchCenter(s,n),u=c.x-this.lastTouchCenter.x,h=c.y-this.lastTouchCenter.y;(Math.abs(u)>.5||Math.abs(h)>.5)&&this.applyPan(u,h),this.lastTouchCenter=c,this.lastInteractionTime=performance.now(),this.updatePosition()}},{passive:!1});const e=r=>{r.preventDefault();for(const s of Array.from(r.changedTouches))this.activeTouches.delete(s.identifier);if(r.touches.length===1){const s=r.touches[0];this.lastX=s.clientX,this.lastY=s.clientY,this.isDragging=!0,this.isTouchPanning=!1,this.lastPinchDistance=0}else r.touches.length===0&&(this.isDragging=!1,this.isPanning=!1,this.isTouchPanning=!1,this.lastPinchDistance=0,this.activeTouches.clear())};t.addEventListener("touchend",e,{passive:!1}),t.addEventListener("touchcancel",e,{passive:!1})}get version(){return this.version_}applyOrbit(t,e){const r=this.upAxis.replace("-",""),s=this.upAxis.startsWith("-");let n=r==="z"?1:-1;r==="y"&&s&&(n=1),this.rotationY+=n*t*.01,this.rotationX+=e*.01,this.rotationX=Math.max(-Math.PI/2+this.poleEpsilon,Math.min(Math.PI/2-this.poleEpsilon,this.rotationX))}applyPan(t,e){const r=this.distance*.002,{right:s,up:n}=this.getScreenSpaceVectors();this.target[0]-=(t*s[0]-e*n[0])*r,this.target[1]-=(t*s[1]-e*n[1])*r,this.target[2]-=(t*s[2]-e*n[2])*r}getTouchDistance(t,e){const r=e.clientX-t.clientX,s=e.clientY-t.clientY;return Math.sqrt(r*r+s*s)}getTouchCenter(t,e){return{x:(t.clientX+e.clientX)/2,y:(t.clientY+e.clientY)/2}}updatePosition(){this.version_++;const t=Math.cos(this.rotationX),e=Math.sin(this.rotationX),r=Math.cos(this.rotationY),s=Math.sin(this.rotationY),n=this.upAxis.startsWith("-")?-1:1;switch(this.upAxis.replace("-","")){case"x":this.position[0]=this.target[0]+n*e*this.distance,this.position[1]=this.target[1]+r*t*this.distance,this.position[2]=this.target[2]+s*t*this.distance;break;case"y":this.position[0]=this.target[0]+s*t*this.distance,this.position[1]=this.target[1]+n*e*this.distance,this.position[2]=this.target[2]+r*t*this.distance;break;case"z":this.position[0]=this.target[0]+r*t*this.distance,this.position[1]=this.target[1]+s*t*this.distance,this.position[2]=this.target[2]+n*e*this.distance;break}}getScreenSpaceVectors(){const t=this.getViewMatrix();return{right:[t[0],t[4],t[8]],up:[t[1],t[5],t[9]]}}setUpAxis(t){switch(this.upAxis=t,t){case"x":this.upVector=[1,0,0];break;case"-x":this.upVector=[-1,0,0];break;case"y":this.upVector=[0,1,0];break;case"-y":this.upVector=[0,-1,0];break;case"z":this.upVector=[0,0,1];break;case"-z":this.upVector=[0,0,-1];break}this.rotationX=.3,this.rotationY=.4,this.target=[0,0,0],this.updatePosition()}resetPan(){this.target=[0,0,0],this.updatePosition()}getUpAxis(){return this.upAxis}getUpVector(){return[...this.upVector]}getOrbitState(){return[this.rotationX,this.rotationY,this.distance,this.target[0],this.target[1],this.target[2]]}setOrbitState(t){this.rotationX=t[0],this.rotationY=t[1],this.distance=Math.max(Rr,Math.min(Nr,t[2])),t.length===6&&(this.target=[t[3],t[4],t[5]]),this.updatePosition()}isInteracting(){return this.isDragging||this.isPanning||this.isTouchPanning||performance.now()-this.lastInteractionTime<200}getViewMatrix(){return Ee.lookAt(this.position,this.target,this.upVector,this.viewScratch)}getProjectionMatrix(t){return Ee.perspective(Math.PI/4,t,.01,100,this.projScratch)}}function nl(i){const t=u=>{const h=Math.sqrt(u[0]*u[0]+u[1]*u[1]+u[2]*u[2]);return[u[0]/h,u[1]/h,u[2]/h,u[3]/h]},e=[i[3]+i[0],i[7]+i[4],i[11]+i[8],i[15]+i[12]],r=[i[3]-i[0],i[7]-i[4],i[11]-i[8],i[15]-i[12]],s=[i[3]+i[1],i[7]+i[5],i[11]+i[9],i[15]+i[13]],n=[i[3]-i[1],i[7]-i[5],i[11]-i[9],i[15]-i[13]],a=[i[3]+i[2],i[7]+i[6],i[11]+i[10],i[15]+i[14]],c=[i[3]-i[2],i[7]-i[6],i[11]-i[10],i[15]-i[14]];return{left:t(e),right:t(r),bottom:t(s),top:t(n),near:t(a),far:t(c)}}function al(i,t,e){const r=[e.left,e.right,e.bottom,e.top,e.near,e.far];for(const s of r){const n=s[0]>=0?t[0]:i[0],a=s[1]>=0?t[1]:i[1],c=s[2]>=0?t[2]:i[2];if(s[0]*n+s[1]*a+s[2]*c+s[3]<0)return!1}return!0}const ol=`// Temporal accumulation - progressive average of current frame with history

struct AccumUniforms {
    screenSize: vec2f,
    weight: f32,
}

@group(0) @binding(0) var<uniform> params: AccumUniforms;
@group(0) @binding(1) var currentTexture: texture_2d<f32>;
@group(0) @binding(2) var historyTexture: texture_2d<f32>;
@group(0) @binding(3) var outputTexture: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8, 1)
fn main(@builtin(global_invocation_id) gid: vec3u) {
    let coord = vec2i(gid.xy);
    if (coord.x >= i32(params.screenSize.x) || coord.y >= i32(params.screenSize.y)) { return; }

    let current = textureLoad(currentTexture, coord, 0);
    let history = textureLoad(historyTexture, coord, 0);
    let blended = mix(history, current, params.weight);
    textureStore(outputTexture, coord, blended);
}
`,cl=`// Axis helper rendering shader (RGB axes)

struct Uniforms {
    vp: mat4x4f,
}

@group(0) @binding(0) var<uniform> uniforms: Uniforms;

struct VertexOut {
    @builtin(position) position: vec4f,
    @location(0) color: vec3f,
}

@vertex
fn vs(@location(0) pos: vec3f, @location(1) color: vec3f) -> VertexOut {
    var out: VertexOut;
    out.position = uniforms.vp * vec4f(pos, 1.0);
    out.color = color;
    return out;
}

@fragment
fn fs(@location(0) color: vec3f) -> @location(0) vec4f {
    return vec4f(color, 1.0);
}
`,ll=`// Fullscreen blit shader for displaying compute output

@group(0) @binding(0) var blitTexture: texture_2d<f32>;
@group(0) @binding(1) var blitSampler: sampler;

struct VertexOut {
    @builtin(position) position: vec4f,
    @location(0) uv: vec2f,
}

@vertex
fn vs(@builtin(vertex_index) vertexIndex: u32) -> VertexOut {
    var positions = array<vec2f, 3>(
        vec2f(-1.0, -1.0),
        vec2f(3.0, -1.0),
        vec2f(-1.0, 3.0)
    );
    var uvs = array<vec2f, 3>(
        vec2f(0.0, 1.0),
        vec2f(2.0, 1.0),
        vec2f(0.0, -1.0)
    );

    var out: VertexOut;
    out.position = vec4f(positions[vertexIndex], 0.0, 1.0);
    out.uv = uvs[vertexIndex];
    return out;
}

@fragment
fn fs(@location(0) uv: vec2f) -> @location(0) vec4f {
    return textureSample(blitTexture, blitSampler, uv);
}
`,Dn=`// Common constants and shared functions for volume rendering

const LOGICAL_BRICK_SIZE: f32 = 64.0;
const PHYSICAL_BRICK_SIZE: f32 = 66.0;
const ATLAS_SIZE: f32 = 660.0;
const ATLAS_GRID: u32 = 10u; // atlas slots per axis
const BORDER: f32 = 1.0;
const STEPS_PER_BRICK: f32 = 64.0;
const MAX_BRICK_TRAVERSALS: u32 = 512u;
const LOG2E: f32 = 1.4426950408889634; // pre computed LOG2E

// Lighting constants
const AMBIENT: f32 = 0.3;
const DIFFUSE: f32 = 0.9;
const SPECULAR: f32 = 0.3;
const SHININESS: f32 = 32.0;

// Random number generation
fn hash(n: u32) -> u32 {
    var x = n;
    x = ((x >> 16u) ^ x) * 0x45d9f3bu;
    x = ((x >> 16u) ^ x) * 0x45d9f3bu;
    x = (x >> 16u) ^ x;
    return x;
}

fn rand(seed: u32) -> f32 {
    return f32(hash(seed)) / f32(0xffffffffu);
}

fn rayToSeed(rayDir: vec3f) -> u32 {
    let x = u32((rayDir.x + 1.0) * 32768.0);
    let y = u32((rayDir.y + 1.0) * 32768.0);
    let z = u32((rayDir.z + 1.0) * 32768.0);
    return x + y * 65536u + z * 17u;
}

// Coordinate transformations
fn normalizedToVoxel(normalizedPos: vec3f, normalizedSize: vec3f, datasetSize: vec3f) -> vec3f {
    let unitPos = (normalizedPos / normalizedSize) + 0.5;
    return unitPos * datasetSize;
}

fn voxelToNormalized(voxelPos: vec3f, normalizedSize: vec3f, datasetSize: vec3f) -> vec3f {
    let unitPos = voxelPos / datasetSize;
    return (unitPos - 0.5) * normalizedSize;
}

// Ray-box intersection (invDir = 1 / rayDir); returns (tNear, tFar).
fn intersectBox(rayOrigin: vec3f, invDir: vec3f, boxMin: vec3f, boxMax: vec3f) -> vec2f {
    let t0 = (boxMin - rayOrigin) * invDir;
    let t1 = (boxMax - rayOrigin) * invDir;
    let tmin = min(t0, t1);
    let tmax = max(t0, t1);
    let tNear = max(max(tmin.x, tmin.y), tmin.z);
    let tFar = min(min(tmax.x, tmax.y), tmax.z);
    return vec2f(tNear, tFar);
}

// Phong lighting \u2014 lightDir points away from the surface (headlight: pass -rayDir)
fn phongLighting(normal: vec3f, lightDir: vec3f, baseColor: vec3f) -> vec3f {
    let N = normalize(normal);
    let L = normalize(lightDir);
    let V = L;
    let R = reflect(-L, N);
    let ambient = AMBIENT * baseColor;
    let diffuse = DIFFUSE * max(dot(N, L), 0.0) * baseColor;
    let specular = SPECULAR * pow(max(dot(R, V), 0.0), SHININESS) * vec3f(1.0);
    return ambient + diffuse + specular;
}

// Window/Level: remap a density sub-range to [0,1] for contrast adjustment.
fn applyWindow(density: f32, windowCenter: f32, windowWidth: f32) -> f32 {
    let minVal = windowCenter - windowWidth * 0.5;
    return clamp((density - minVal) / max(windowWidth, 0.001), 0.0, 1.0);
}
`,ul=`// Volume compositing functions (front-to-back blending)

// Compose a sample using transfer function lookup with windowing; \`fade\`
// scales its emission (depth cue), not its opacity.
fn composeSampleWindowed(density: f32, extinctionScale: f32, windowCenter: f32, windowWidth: f32, fade: f32, color: ptr<function, vec3f>, alpha: ptr<function, f32>) {
    // Apply windowing to remap density to visible range
    let windowedDensity = applyWindow(density, windowCenter, windowWidth);

    if (windowedDensity > 0.01) {
        // Sample 2D transfer function (256x1 texture) - use vec2f(coord, 0.5) for Safari compatibility
        let tfColor = textureSampleLevel(tfTexture, tfSampler, vec2f(windowedDensity, 0.5), 0.0);
        let sampleAlpha = 1.0 - exp2(-tfColor.a * extinctionScale);
        *color += tfColor.rgb * fade * sampleAlpha * (1.0 - *alpha);
        *alpha += sampleAlpha * (1.0 - *alpha);
    }
}

// Compose a multi-channel additive sample (no TF \u2014 each channel has its own color/weight)
// channelColor: pre-weighted sum of per-channel colors * densities
// maxDensity: max across all channels (drives absorption)
fn composeSampleAdditive(channelColor: vec3f, maxDensity: f32, extinctionScale: f32, color: ptr<function, vec3f>, alpha: ptr<function, f32>) {
    if (maxDensity > 0.01) {
        let sampleAlpha = 1.0 - exp2(-maxDensity * extinctionScale);
        let normColor = channelColor / maxDensity; // normalise to avoid over-brightening
        *color += normColor * sampleAlpha * (1.0 - *alpha);
        *alpha += sampleAlpha * (1.0 - *alpha);
    }
}
`,hl=`// Direct Volume Rendering (DVR) - Front-to-back compositing with windowing

fn rayMarchDVR(
    rayOrigin: vec3f, rayDir: vec3f, tStart: f32, tEnd: f32,
    normalizedSize: vec3f, datasetSize: vec3f
) -> vec4f {
    let maxDim = max(datasetSize.x, max(datasetSize.y, datasetSize.z));
    let invDir = 1.0 / rayDir;

    let windowCenter = uniforms.windowCenter;
    let windowWidth = uniforms.windowWidth;

    // precompute per-channel windowing constants and premultiplied colours,
    // plus a bitmask of the visible channels (alpha > 0)
    var chLower: array<f32, 6>;
    var chInvWidth: array<f32, 6>;
    var chColor: array<vec3f, 6>;
    var visible = 0u;
    if (NUM_CHANNELS > 1u) {
        for (var ch = 0u; ch < NUM_CHANNELS; ch++) {
            let ww = max(chWindowWidth(ch), 0.0001);
            chLower[ch] = chWindowCenter(ch) - ww * 0.5;
            chInvWidth[ch] = 1.0 / ww;
            let c = uniforms.channelColors[ch];
            chColor[ch] = c.rgb * c.a;
            if (c.a > 0.0) { visible |= 1u << ch; }
        }
    }

    // precompute float normalisation \u2014 shared by single- and multi-channel
    // paths (identity for uint data where floatMin=0, floatMax=1)
    let floatInvRange = 1.0 / max(uniforms.floatMax - uniforms.floatMin, 0.0001);

    let jitterFrac = rayJitter(rayDir);

    var color = vec3f(0.0);
    var alpha = 0.0;
    var t = tStart;
    var tSample = -1.0;  // sentinel: not yet initialized

    for (var brickIter = 0u; brickIter < MAX_BRICK_TRAVERSALS; brickIter++) {
        if (t >= tEnd) { break; }
        if (alpha > uniforms.earlyExitAlpha) { break; }

        let brick = setupBrick(rayOrigin, rayDir, invDir, t, tEnd, normalizedSize, datasetSize);

        // Skip bricks (and, multi-channel, single channels of a brick) whose
        // stored maximum can't clear the window: a channel below its window
        // adds nothing, and samples at or below 0.01 composite nothing.
        var mask = 0u;
        var peak = 0.0;
        if (brick.valid) {
            if (NUM_CHANNELS > 1u) {
                for (var ch = 0u; ch < NUM_CHANNELS; ch++) {
                    if ((visible & (1u << ch)) == 0u) { continue; }
                    let d = clamp((brickMax(brick.slot, ch, floatInvRange) - chLower[ch]) * chInvWidth[ch], 0.0, 1.0);
                    if (d > 0.0) {
                        mask |= 1u << ch;
                        peak = max(peak, d);
                    }
                }
            } else {
                peak = applyWindow(brickMax(brick.slot, 0u, floatInvRange), windowCenter, windowWidth);
            }
        }
        if (peak <= 0.01) {
            t = nextBrickT(brick);
            continue;
        }

        let extinctionScale = brick.stepSize * uniforms.densityScale * maxDim * 0.5 * LOG2E;

        if (tSample < 0.0) {
            // First valid brick: start the sampling comb with jitter
            tSample = t + jitterFrac * brick.stepSize;
        } else if (tSample < t) {
            // after skipping bricks, advance by whole steps
            // to preserve the jitter phase instead of snapping to t
            let steps = ceil((t - tSample) / brick.stepSize);
            tSample += steps * brick.stepSize;
        }

        for (var i = 0u; i < brick.numSteps; i++) {
            if (tSample > brick.tEnd) { break; }

            let pos = rayOrigin + rayDir * tSample;
            let voxel = normalizedToVoxel(pos, normalizedSize, datasetSize);
            let fade = depthFade(tSample);

            if (NUM_CHANNELS > 1u) {
                // Multi-channel: per-channel windowing + additive composite
                var weightedColor = vec3f(0.0);
                var maxDensity = 0.0;
                for (var ch = 0u; ch < NUM_CHANNELS; ch++) {
                    if ((mask & (1u << ch)) == 0u) { continue; }
                    let raw = sampleAtlasChAffine(ch, voxel, brick.atlasOffset, brick.atlasScale);
                    // Normalise raw float range to [0,1] BEFORE per-channel
                    // windowing (identity for uint data).
                    let norm = clamp((raw - uniforms.floatMin) * floatInvRange, 0.0, 1.0);
                    let density = clamp((norm - chLower[ch]) * chInvWidth[ch], 0.0, 1.0);
                    weightedColor += density * chColor[ch];
                    maxDensity = max(maxDensity, density);
                }
                composeSampleAdditive(weightedColor * fade, maxDensity, extinctionScale, &color, &alpha);
            } else {
                // Single channel: TF-based DVR with windowing and float normalisation
                let rawDensity = sampleAtlasAffine(voxel, brick.atlasOffset, brick.atlasScale);
                let density = clamp((rawDensity - uniforms.floatMin) * floatInvRange, 0.0, 1.0);
                composeSampleWindowed(density, extinctionScale, windowCenter, windowWidth, fade, &color, &alpha);
            }

            if (alpha > uniforms.earlyExitAlpha) { break; }
            tSample += brick.stepSize;
        }

        t = nextBrickT(brick);
    }

    return vec4f(color, alpha);
}
`,dl=`// Isosurface rendering with Phong shading and windowing

fn rayMarchISO(
    rayOrigin: vec3f, rayDir: vec3f, tStart: f32, tEnd: f32,
    normalizedSize: vec3f, datasetSize: vec3f, isoValue: f32
) -> vec4f {
    let invDir = 1.0 / rayDir;

    // Get windowing parameters from uniforms
    let windowCenter = uniforms.windowCenter;
    let windowWidth = uniforms.windowWidth;

    // precompute float normalisation
    let floatInvRange = 1.0 / max(uniforms.floatMax - uniforms.floatMin, 0.0001);

    let jitterFrac = rayJitter(rayDir);

    var prevDensity = 0.0;
    var prevT = tStart;
    var t = tStart;
    var tSample = -1.0;  // sentinel: not yet initialized

    for (var brickIter = 0u; brickIter < MAX_BRICK_TRAVERSALS; brickIter++) {
        if (t >= tEnd) { break; }

        let brick = setupBrick(rayOrigin, rayDir, invDir, t, tEnd, normalizedSize, datasetSize);

        // Unloaded, empty, or entirely below the iso value: no crossing inside.
        if (!brick.valid ||
            applyWindow(brickMax(brick.slot, 0u, floatInvRange), windowCenter, windowWidth) < isoValue) {
            t = nextBrickT(brick);
            // Below the iso value up to here: restart the bracket at the exit
            prevDensity = 0.0;
            prevT = brick.tEnd;
            continue;
        }

        if (tSample < 0.0) {
            tSample = t + jitterFrac * brick.stepSize;
        } else if (tSample < t) {
            let steps = ceil((t - tSample) / brick.stepSize);
            tSample += steps * brick.stepSize;
        }

        for (var i = 0u; i < brick.numSteps; i++) {
            if (tSample > brick.tEnd) { break; }

            let pos = rayOrigin + rayDir * tSample;
            let voxel = normalizedToVoxel(pos, normalizedSize, datasetSize);
            let rawDensity = sampleAtlasAffine(voxel, brick.atlasOffset, brick.atlasScale);
            // Normalize from raw float range to [0, 1] (no-op for uint data where floatMin=0, floatMax=1)
            let normalizedDensity = clamp((rawDensity - uniforms.floatMin) * floatInvRange, 0.0, 1.0);
            // Apply windowing to density for isosurface comparison
            let density = applyWindow(normalizedDensity, windowCenter, windowWidth);

            // Check for isosurface crossing (isoValue is in windowed space)
            if (prevDensity < isoValue && density >= isoValue) {
                let tSurface = refineIsoSurfaceWindowed(
                    rayOrigin, rayDir, prevT, tSample, isoValue,
                    normalizedSize, datasetSize,
                    windowCenter, windowWidth
                );
                let surfacePos = rayOrigin + rayDir * tSurface;
                let surfaceVoxel = normalizedToVoxel(surfacePos, normalizedSize, datasetSize);
                // Look up the indirection for the actual surface brick, which may differ
                // from the current brick when the crossing straddles a brick boundary
                let surfaceBrickIdx = floor(surfaceVoxel / LOGICAL_BRICK_SIZE);
                let surfaceIndirection = lookupIndirection(surfaceBrickIdx);
                let surfaceLodScale = getLodScale(surfaceIndirection);
                let gradient = computeGradient(surfaceVoxel, surfaceIndirection, surfaceLodScale);

                if (length(gradient) >= 0.001) {
                    let normal = -normalize(gradient);
                    let tfColor = textureSampleLevel(tfTexture, tfSampler, vec2f(isoValue, 0.5), 0.0);
                    let shaded = phongLighting(normal, -rayDir, tfColor.rgb);
                    return vec4f(shaded * depthFade(tSurface), 1.0);
                }
            }

            prevDensity = density;
            prevT = tSample;
            tSample += brick.stepSize;
        }

        t = nextBrickT(brick);
    }

    // No isosurface found
    return vec4f(0.0, 0.0, 0.0, 0.0);
}
`,fl=`// Maximum Intensity Projection (MIP) rendering with windowing

fn rayMarchMIP(
    rayOrigin: vec3f, rayDir: vec3f, tStart: f32, tEnd: f32,
    normalizedSize: vec3f, datasetSize: vec3f
) -> vec4f {
    let invDir = 1.0 / rayDir;

    // Get windowing parameters from uniforms
    let windowCenter = uniforms.windowCenter;
    let windowWidth = uniforms.windowWidth;

    // precompute per-channel windowing constants and premultiplied colours,
    // plus a bitmask of the visible channels (alpha > 0)
    var chLower: array<f32, 6>;
    var chInvWidth: array<f32, 6>;
    var chColor: array<vec3f, 6>;
    var visible = 0u;
    if (NUM_CHANNELS > 1u) {
        for (var ch = 0u; ch < NUM_CHANNELS; ch++) {
            let ww = max(chWindowWidth(ch), 0.0001);
            chLower[ch] = chWindowCenter(ch) - ww * 0.5;
            chInvWidth[ch] = 1.0 / ww;
            let c = uniforms.channelColors[ch];
            chColor[ch] = c.rgb * c.a;
            if (c.a > 0.0) { visible |= 1u << ch; }
        }
    }

    // precompute float normalisation
    let floatInvRange = 1.0 / max(uniforms.floatMax - uniforms.floatMin, 0.0001);

    let jitterFrac = rayJitter(rayDir);

    // Windowed, depth-faded maxima: single-channel scalar, multi per channel.
    // Fading before the maximum (depth-weighted MIP) lets nearer structures
    // win over brighter ones deep behind them.
    var maxDensity = 0.0;
    var chMax: array<f32, 6>;
    var t = tStart;
    var tSample = -1.0;

    for (var brickIter = 0u; brickIter < MAX_BRICK_TRAVERSALS; brickIter++) {
        if (t >= tEnd) { break; }

        let brick = setupBrick(rayOrigin, rayDir, invDir, t, tEnd, normalizedSize, datasetSize);

        // Channels whose stored maximum could still raise their running
        // maximum; once none can (even at full intensity, faded to here) the
        // ray is done. The fade only falls along the ray, so the brick's entry
        // bounds it.
        let fadeHere = depthFade(t);
        var mask = 0u;
        var open = false;
        if (NUM_CHANNELS > 1u) {
            for (var ch = 0u; ch < NUM_CHANNELS; ch++) {
                if ((visible & (1u << ch)) == 0u || chMax[ch] >= fadeHere) { continue; }
                open = true;
                if (brick.valid) {
                    let d = clamp((brickMax(brick.slot, ch, floatInvRange) - chLower[ch]) * chInvWidth[ch], 0.0, 1.0);
                    if (d * fadeHere > chMax[ch]) { mask |= 1u << ch; }
                }
            }
        } else {
            open = maxDensity < fadeHere;
            if (brick.valid && applyWindow(brickMax(brick.slot, 0u, floatInvRange), windowCenter, windowWidth) * fadeHere > maxDensity) {
                mask = 1u;
            }
        }
        if (!open) { break; }
        if (mask == 0u) {
            t = nextBrickT(brick);
            continue;
        }

        if (tSample < 0.0) {
            tSample = t + jitterFrac * brick.stepSize;
        } else if (tSample < t) {
            let steps = ceil((t - tSample) / brick.stepSize);
            tSample += steps * brick.stepSize;
        }

        for (var i = 0u; i < brick.numSteps; i++) {
            if (tSample > brick.tEnd) { break; }

            let pos = rayOrigin + rayDir * tSample;
            let voxel = normalizedToVoxel(pos, normalizedSize, datasetSize);
            let fade = depthFade(tSample);

            if (NUM_CHANNELS > 1u) {
                for (var ch = 0u; ch < NUM_CHANNELS; ch++) {
                    if ((mask & (1u << ch)) == 0u) { continue; }
                    let raw = sampleAtlasChAffine(ch, voxel, brick.atlasOffset, brick.atlasScale);
                    let norm = clamp((raw - uniforms.floatMin) * floatInvRange, 0.0, 1.0);
                    let density = clamp((norm - chLower[ch]) * chInvWidth[ch], 0.0, 1.0);
                    chMax[ch] = max(chMax[ch], density * fade);
                }
            } else {
                let rawDensity = sampleAtlasAffine(voxel, brick.atlasOffset, brick.atlasScale);
                let density = clamp((rawDensity - uniforms.floatMin) * floatInvRange, 0.0, 1.0);
                maxDensity = max(maxDensity, applyWindow(density, windowCenter, windowWidth) * fade);
            }

            tSample += brick.stepSize;
        }

        t = nextBrickT(brick);
    }

    if (NUM_CHANNELS > 1u) {
        // Composite per-channel max densities with channel colors
        var rgb = vec3f(0.0);
        var peak = 0.0;
        for (var ch = 0u; ch < NUM_CHANNELS; ch++) {
            if ((visible & (1u << ch)) == 0u) { continue; }
            rgb += chMax[ch] * chColor[ch];
            peak = max(peak, chMax[ch]);
        }
        return vec4f(rgb, peak);
    }

    // Single-channel: TF lookup at the (already windowed) maximum
    let windowedDensity = maxDensity;
    let tfColor = textureSampleLevel(tfTexture, tfSampler, vec2f(windowedDensity, 0.5), 0.0);
    // Premultiplied output: alpha = windowed max density so the compute
    // entry point composites the background correctly.
    return vec4f(tfColor.rgb * windowedDensity, windowedDensity);
}
`,ml=`// Ray marching core - brick traversal and integration

// Brick setup information
struct BrickInfo {
    indirection: vec4u,
    lodScale: f32,
    tEnd: f32,
    numSteps: u32,
    stepSize: f32,
    valid: bool,
    // Linear atlas slot index (for slotMax)
    slot: u32,
    // affine atlas transform: atlasPos = atlasOffset + voxelPos * atlasScale
    // precomputed per brick to replace fmod + divides in the hot loop
    atlasOffset: vec3f,
    atlasScale: f32,
}

// Set up brick traversal parameters
fn setupBrick(
    rayOrigin: vec3f, rayDir: vec3f, invDir: vec3f, t: f32, tEnd: f32,
    normalizedSize: vec3f, datasetSize: vec3f
) -> BrickInfo {
    var info: BrickInfo;

    let samplePos = rayOrigin + rayDir * t;
    let voxelPos = clamp(
        normalizedToVoxel(samplePos, normalizedSize, datasetSize),
        vec3f(0.0),
        datasetSize - vec3f(0.001)
    );
    let brickIndex = floor(voxelPos / LOGICAL_BRICK_SIZE);

    let brickMinVoxel = brickIndex * LOGICAL_BRICK_SIZE;
    let brickMaxVoxel = brickMinVoxel + LOGICAL_BRICK_SIZE;
    let brickMinWorld = voxelToNormalized(brickMinVoxel, normalizedSize, datasetSize);
    let brickMaxWorld = voxelToNormalized(brickMaxVoxel, normalizedSize, datasetSize);

    let tBrick = intersectBox(rayOrigin, invDir, brickMinWorld, brickMaxWorld);
    info.tEnd = min(tBrick.y, tEnd);

    info.indirection = lookupIndirection(brickIndex);
    // w=0 means not loaded, w=255 means known empty - both are invalid
    info.valid = info.indirection.w > 0u && info.indirection.w < 255u;

    if (info.valid) {
        info.lodScale = getLodScale(info.indirection);
        info.slot = (info.indirection.z * ATLAS_GRID + info.indirection.y) * ATLAS_GRID + info.indirection.x;

        // LOD-adaptive step size \u2014 coarse bricks use larger steps
        // compositing uses exact Beer-Lambert (1 - exp2)
        let brickWorldSize = length(brickMaxWorld - brickMinWorld);
        let brickLength = info.tEnd - t;
        let lodStepMul = min(info.lodScale, 4.0);
        info.stepSize = (brickWorldSize / STEPS_PER_BRICK) * lodStepMul * uniforms.stepScale;
        info.numSteps = max(1u, u32(ceil(brickLength / info.stepSize)) + 1u);

        // precompute affine atlas transform for the hot loop
        let coarseBrickOrigin = floor(brickIndex / info.lodScale) * info.lodScale * LOGICAL_BRICK_SIZE;
        info.atlasScale = 1.0 / (info.lodScale * ATLAS_SIZE);
        // BORDER only \u2014 must match the corrected sampleAtlas / sampleAtlasCh
        // (no extra half-texel; see sampling.wgsl for the derivation).
        info.atlasOffset = vec3f(info.indirection.xyz) * PHYSICAL_BRICK_SIZE / ATLAS_SIZE
                         + BORDER / ATLAS_SIZE
                         - coarseBrickOrigin * info.atlasScale;
    }

    return info;
}

// Sample-comb offset in [0, 1) for this ray: a per-pixel random start
// advanced by the golden ratio each frame, so the accumulated TAA frames
// cover the step evenly rather than at random.
fn rayJitter(rayDir: vec3f) -> f32 {
    if (uniforms.jitter == 0u) { return 0.0; }
    return fract(rand(rayToSeed(rayDir)) + f32(uniforms.frameIndex % 4096u) * 0.618034);
}

// Depth cue (core/depth-cue.ts): emission fades with distance \`t\` from the
// camera; 1 = no fade.
fn depthFade(t: f32) -> f32 {
    return exp(-uniforms.depthCueScale * max(0.0, t - uniforms.depthCueNear));
}

// Ray parameter just past a brick's exit (scale-sensitive epsilon)
fn nextBrickT(brick: BrickInfo) -> f32 {
    return brick.tEnd + max(0.0001, brick.tEnd * 1e-6);
}

// Largest normalised value channel \`ch\` holds in an atlas slot, from the
// per-slot maxima (slot-max.wgsl). Every sample in the brick is at most this.
fn brickMax(slot: u32, ch: u32, floatInvRange: f32) -> f32 {
    let raw = slotMax[slot * 2u + ch / 4u][ch % 4u];
    return clamp((raw - uniforms.floatMin) * floatInvRange, 0.0, 1.0);
}

// Refine isosurface position using bisection with windowing.
// Uses sampleWithIndirection so bisection across brick boundaries is correct.
fn refineIsoSurfaceWindowed(
    rayOrigin: vec3f, rayDir: vec3f, tLow: f32, tHigh: f32, isoValue: f32,
    normalizedSize: vec3f, datasetSize: vec3f,
    windowCenter: f32, windowWidth: f32
) -> f32 {
    var lo = tLow;
    var hi = tHigh;
    for (var i = 0u; i < 4u; i++) {
        let mid = (lo + hi) * 0.5;
        let pos = rayOrigin + rayDir * mid;
        let voxel = normalizedToVoxel(pos, normalizedSize, datasetSize);
        let rawDensity = sampleWithIndirection(voxel);
        let normalizedDensity = clamp((rawDensity - uniforms.floatMin) / max(uniforms.floatMax - uniforms.floatMin, 0.0001), 0.0, 1.0);
        let density = applyWindow(normalizedDensity, windowCenter, windowWidth);
        if (density >= isoValue) { hi = mid; } else { lo = mid; }
    }
    return (lo + hi) * 0.5;
}
`,Fn=`// Volume sampling functions with indirection table support

// Indirection table lookup (exact integer lookup, no interpolation)
fn lookupIndirection(brickIndex: vec3f) -> vec4u {
    return textureLoad(indirectionTexture, vec3i(brickIndex), 0);
}

// Get the scale factor for a LOD level
fn getLodScale(indirection: vec4u) -> f32 {
    // w channel stores lod+1 (0 = not loaded, 1+ = lod level, 255 = empty)
    let lodLevel = f32(indirection.w) - 1.0;
    return exp2(lodLevel);
}

// Sample from the atlas texture using indirection mapping
fn sampleAtlas(voxelPos: vec3f, indirection: vec4u, lodScale: f32) -> f32 {
    // Position within the logical brick [0, LOGICAL_BRICK_SIZE)
    let posInBrick = (voxelPos % (LOGICAL_BRICK_SIZE * lodScale)) / lodScale;
    // Compute atlas base from integer slot indices (exact, no precision loss)
    let atlasBase = vec3f(indirection.xyz) * PHYSICAL_BRICK_SIZE / ATLAS_SIZE;
    // Offset by BORDER to skip the border voxel. posInBrick already carries
    // the voxel-centre +0.5 (voxel i's centre lies at continuous coord i+0.5),
    // so an extra +0.5 here shifted every sample by half a texel \u2014 half a
    // *coarse* voxel at LOD>0 \u2014 misaligning adjacent LODs at transitions.
    let atlasPos = atlasBase + ((posInBrick + BORDER) / ATLAS_SIZE);
    return textureSampleLevel(volumeTexture, volumeSampler, atlasPos, 0.0).r;
}

// Per-channel window uniforms are packed as array<vec4f, 2> (ch0\u20133 in [0],
// ch4\u20135 in [1].xy). Index with ch/4, ch%4.
fn chWindowCenter(ch: u32) -> f32 {
    return uniforms.channelWindowCenter[ch / 4u][ch % 4u];
}
fn chWindowWidth(ch: u32) -> f32 {
    return uniforms.channelWindowWidth[ch / 4u][ch % 4u];
}

fn sampleAtlasChTexture(ch: u32, atlasPos: vec3f) -> f32 {
    switch (ch) {
        case 0u: { return textureSampleLevel(volumeTexture,  volumeSampler, atlasPos, 0.0).r; }
        case 1u: { return textureSampleLevel(volumeTexture1, volumeSampler, atlasPos, 0.0).r; }
        case 2u: { return textureSampleLevel(volumeTexture2, volumeSampler, atlasPos, 0.0).r; }
        case 3u: { return textureSampleLevel(volumeTexture3, volumeSampler, atlasPos, 0.0).r; }
        case 4u: { return textureSampleLevel(volumeTexture4, volumeSampler, atlasPos, 0.0).r; }
        default: { return textureSampleLevel(volumeTexture5, volumeSampler, atlasPos, 0.0).r; }
    }
}

// Sample from a specific channel atlas using the shared indirection mapping
fn sampleAtlasCh(ch: u32, voxelPos: vec3f, indirection: vec4u, lodScale: f32) -> f32 {
    let posInBrick = (voxelPos % (LOGICAL_BRICK_SIZE * lodScale)) / lodScale;
    let atlasBase = vec3f(indirection.xyz) * PHYSICAL_BRICK_SIZE / ATLAS_SIZE;
    let atlasPos = atlasBase + ((posInBrick + BORDER) / ATLAS_SIZE);
    return sampleAtlasChTexture(ch, atlasPos);
}

// hot-path atlas sampling using precomputed affine transform
// atlasOffset and atlasScale are computed once per brick in setupBrick
fn sampleAtlasAffine(voxelPos: vec3f, atlasOffset: vec3f, atlasScale: f32) -> f32 {
    let atlasPos = atlasOffset + voxelPos * atlasScale;
    return textureSampleLevel(volumeTexture, volumeSampler, atlasPos, 0.0).r;
}

// multi-channel variant of the affine hot-path sampler.
fn sampleAtlasChAffine(ch: u32, voxelPos: vec3f, atlasOffset: vec3f, atlasScale: f32) -> f32 {
    let atlasPos = atlasOffset + voxelPos * atlasScale;
    return sampleAtlasChTexture(ch, atlasPos);
}

// Sample with full indirection lookup
fn sampleWithIndirection(voxelPos: vec3f) -> f32 {
    let brickIndex = floor(voxelPos / LOGICAL_BRICK_SIZE);
    let indirection = lookupIndirection(brickIndex);
    // w=0: not loaded, w=255: known empty brick - both return 0
    if (indirection.w == 0u || indirection.w == 255u) { return 0.0; }
    let lodScale = getLodScale(indirection);
    return sampleAtlas(voxelPos, indirection, lodScale);
}

// Sample at an offset, reusing the center brick's indirection when the offset
// stays in the same brick. Falls back to full lookup at brick boundaries.
fn sampleGradientOffset(
    offsetPos: vec3f,
    centerBrickIndex: vec3f,
    indirection: vec4u,
    lodScale: f32,
) -> f32 {
    let offsetBrickIndex = floor(offsetPos / LOGICAL_BRICK_SIZE);
    if (all(offsetBrickIndex == centerBrickIndex)) {
        return sampleAtlas(offsetPos, indirection, lodScale);
    }
    return sampleWithIndirection(offsetPos);
}

// Compute gradient at a position (for isosurface normals)
fn computeGradient(voxelPos: vec3f, indirection: vec4u, lodScale: f32) -> vec3f {
    let h = lodScale;
    let centerBrickIndex = floor(voxelPos / LOGICAL_BRICK_SIZE);
    let dx = sampleGradientOffset(voxelPos + vec3f(h, 0.0, 0.0), centerBrickIndex, indirection, lodScale) -
             sampleGradientOffset(voxelPos - vec3f(h, 0.0, 0.0), centerBrickIndex, indirection, lodScale);
    let dy = sampleGradientOffset(voxelPos + vec3f(0.0, h, 0.0), centerBrickIndex, indirection, lodScale) -
             sampleGradientOffset(voxelPos - vec3f(0.0, h, 0.0), centerBrickIndex, indirection, lodScale);
    let dz = sampleGradientOffset(voxelPos + vec3f(0.0, 0.0, h), centerBrickIndex, indirection, lodScale) -
             sampleGradientOffset(voxelPos - vec3f(0.0, 0.0, h), centerBrickIndex, indirection, lodScale);
    return vec3f(dx, dy, dz);
}
`,pl=`// Axis-aligned slice planes: three instanced quads (X, Y, Z) sampled from the atlas.

struct VertexOut {
    @builtin(position) position: vec4f,
    @location(0)       voxelPos: vec3f,
}

@vertex
fn vs(
    @builtin(vertex_index)   vi: u32,
    @builtin(instance_index) ii: u32,
) -> VertexOut {
    var out: VertexOut;
    out.voxelPos = vec3f(0.0);

    // Per-instance enable check \u2014 clip away disabled planes
    var enabled = false;
    if      (ii == 0u) { enabled = uniforms.sliceXEnabled != 0u; }
    else if (ii == 1u) { enabled = uniforms.sliceYEnabled != 0u; }
    else               { enabled = uniforms.sliceZEnabled != 0u; }

    if (!enabled) {
        out.position = vec4f(2.0, 2.0, 2.0, 1.0); // outside NDC, triangle discarded
        return out;
    }

    // Two-triangle quad (CCW): UV at each corner
    let quad_uv = array<vec2f, 6>(
        vec2f(0.0, 0.0), vec2f(1.0, 0.0), vec2f(0.0, 1.0),
        vec2f(1.0, 0.0), vec2f(1.0, 1.0), vec2f(0.0, 1.0),
    );
    let uv = quad_uv[vi];
    let ns = uniforms.normalizedSize;
    var pos = vec3f(0.0);

    if (ii == 0u) {
        // X-slice: YZ quad, X locked
        pos = vec3f(
            (uniforms.slicePositions.x - 0.5) * ns.x,
            (uv.x - 0.5) * ns.y,
            (uv.y - 0.5) * ns.z,
        );
    } else if (ii == 1u) {
        // Y-slice: XZ quad, Y locked
        pos = vec3f(
            (uv.x - 0.5) * ns.x,
            (uniforms.slicePositions.y - 0.5) * ns.y,
            (uv.y - 0.5) * ns.z,
        );
    } else {
        // Z-slice: XY quad, Z locked
        pos = vec3f(
            (uv.x - 0.5) * ns.x,
            (uv.y - 0.5) * ns.y,
            (uniforms.slicePositions.z - 0.5) * ns.z,
        );
    }

    out.position = uniforms.mvp * vec4f(pos, 1.0);
    out.voxelPos = normalizedToVoxel(pos, ns, uniforms.datasetSize);
    return out;
}

@fragment
fn fs(@location(0) voxelPos: vec3f) -> @location(0) vec4f {
    let brickIndex = floor(voxelPos / LOGICAL_BRICK_SIZE);
    let indirection = lookupIndirection(brickIndex);
    if (indirection.w == 0u || indirection.w == 255u) { return vec4f(0.0); }
    let lodScale = getLodScale(indirection);

    if (uniforms.numChannels > 1u) {
        // Multi-channel opacity-weighted average (VTK.js ImageMapper approach):
        // each channel contributes color weighted by its windowed intensity,
        // normalized by total weight so relative proportions are preserved
        // without being too dim (additive) or too sensitive (maxDensity norm).
        var weightedColor = vec3f(0.0);
        var totalWeight: f32 = 0.0;
        // Normalise raw float samples to [0,1] before per-channel windowing
        // (identity for uint data where floatMin=0 / floatMax=1)
        let floatInvRange = 1.0 / max(uniforms.floatMax - uniforms.floatMin, 0.0001);
        for (var ch = 0u; ch < uniforms.numChannels; ch++) {
            let rawSample = sampleAtlasCh(ch, voxelPos, indirection, lodScale);
            let raw = clamp((rawSample - uniforms.floatMin) * floatInvRange, 0.0, 1.0);
            let wc = chWindowCenter(ch);
            let ww = max(chWindowWidth(ch), 0.0001);
            let intensity = clamp((raw - (wc - ww * 0.5)) / ww, 0.0, 1.0);
            let chColor = uniforms.channelColors[ch];
            let weight = intensity * chColor.a;
            weightedColor += chColor.rgb * weight;
            totalWeight += weight;
        }
        if (totalWeight > 0.001) {
            weightedColor /= totalWeight;
        }
        return vec4f(weightedColor, step(0.001, totalWeight));
    } else {
        // Single channel: TF-based with windowing and float normalisation
        let rawDensity = sampleAtlas(voxelPos, indirection, lodScale);
        let density = clamp((rawDensity - uniforms.floatMin) / max(uniforms.floatMax - uniforms.floatMin, 0.0001), 0.0, 1.0);
        let windowed = applyWindow(density, uniforms.windowCenter, uniforms.windowWidth);
        return textureSampleLevel(tfTexture, tfSampler, vec2f(windowed, 0.5), 0.0);
    }
}
`,gl=`// Per-slot channel maxima for empty-space skipping. One workgroup reduces one
// job (slot * SLOT_STRIDE + channel) over the whole physical brick \u2014 border
// included, since trilinear samples near a brick face blend in border voxels.

const PHYSICAL_BRICK_SIZE: u32 = 66u;
const ATLAS_GRID: u32 = 10u;
const SLOT_STRIDE: u32 = 8u;
const THREADS: u32 = 128u;

@group(0) @binding(0) var<storage, read> jobs: array<u32>;
@group(0) @binding(1) var<storage, read_write> slotMax: array<f32>;
@group(0) @binding(2) var atlas0: texture_3d<f32>;
@group(0) @binding(3) var atlas1: texture_3d<f32>;
@group(0) @binding(4) var atlas2: texture_3d<f32>;
@group(0) @binding(5) var atlas3: texture_3d<f32>;
@group(0) @binding(6) var atlas4: texture_3d<f32>;
@group(0) @binding(7) var atlas5: texture_3d<f32>;

var<workgroup> partial: array<f32, THREADS>;

// Max over this thread's share of the brick's rows (one row = 66 voxels in x).
fn rowsMax(atlas: texture_3d<f32>, origin: vec3u, thread: u32) -> f32 {
    let b = PHYSICAL_BRICK_SIZE;
    var m = -1e30;
    for (var row = thread; row < b * b; row += THREADS) {
        let start = origin + vec3u(0u, row % b, row / b);
        for (var x = 0u; x < b; x++) {
            m = max(m, textureLoad(atlas, start + vec3u(x, 0u, 0u), 0).r);
        }
    }
    return m;
}

@compute @workgroup_size(THREADS)
fn main(
    @builtin(workgroup_id) wg: vec3u,
    @builtin(local_invocation_index) thread: u32,
) {
    let job = jobs[wg.x];
    let slot = job / SLOT_STRIDE;
    let g = ATLAS_GRID;
    let origin = vec3u(slot % g, (slot / g) % g, slot / (g * g)) * PHYSICAL_BRICK_SIZE;

    var m: f32;
    switch (job % SLOT_STRIDE) {
        case 0u: { m = rowsMax(atlas0, origin, thread); }
        case 1u: { m = rowsMax(atlas1, origin, thread); }
        case 2u: { m = rowsMax(atlas2, origin, thread); }
        case 3u: { m = rowsMax(atlas3, origin, thread); }
        case 4u: { m = rowsMax(atlas4, origin, thread); }
        default: { m = rowsMax(atlas5, origin, thread); }
    }
    partial[thread] = m;
    workgroupBarrier();

    for (var stride = THREADS / 2u; stride > 0u; stride /= 2u) {
        if (thread < stride) {
            partial[thread] = max(partial[thread], partial[thread + stride]);
        }
        workgroupBarrier();
    }
    if (thread == 0u) {
        slotMax[job] = partial[0];
    }
}
`;function wl(i){switch(i){case"f32":case"u32":case"i32":return{size:4,align:4};case"vec2f":return{size:8,align:8};case"vec3f":return{size:12,align:16};case"vec4f":return{size:16,align:16};case"mat4x4f":return{size:64,align:16};default:{const t=i.match(/^array<vec4f, (\d+)>$/);if(!t)throw new Error(`Unknown WGSL type: ${i}`);return{size:16*Number(t[1]),align:16}}}}function On(i,t){return i+t-1&~(t-1)}function $n(i){let t=0,e=0;const r={},s=[];for(const{name:n,type:a}of i){const c=wl(a);t=On(t,c.align),r[n]=t,s.push(`    ${n}: ${a},`),t+=c.size,e=Math.max(e,c.align)}return t=On(t,e),{fields:s.join(`
`),offsets:r,size:t}}const Ei=$n([{name:"inverseViewProj",type:"mat4x4f"},{name:"cameraPos",type:"vec3f"},{name:"datasetSize",type:"vec3f"},{name:"normalizedSize",type:"vec3f"},{name:"isoValue",type:"f32"},{name:"screenSize",type:"vec2f"},{name:"frameIndex",type:"u32"},{name:"jitter",type:"u32"},{name:"windowCenter",type:"f32"},{name:"windowWidth",type:"f32"},{name:"floatMin",type:"f32"},{name:"floatMax",type:"f32"},{name:"clipMin",type:"vec3f"},{name:"densityScale",type:"f32"},{name:"clipMax",type:"vec3f"},{name:"channelColors",type:"array<vec4f, 6>"},{name:"channelWindowCenter",type:"array<vec4f, 2>"},{name:"channelWindowWidth",type:"array<vec4f, 2>"},{name:"background",type:"vec4f"},{name:"earlyExitAlpha",type:"f32"},{name:"stepScale",type:"f32"},{name:"depthCueNear",type:"f32"},{name:"depthCueScale",type:"f32"}]),Ui=$n([{name:"mvp",type:"mat4x4f"},{name:"normalizedSize",type:"vec3f"},{name:"datasetSize",type:"vec3f"},{name:"windowCenter",type:"f32"},{name:"windowWidth",type:"f32"},{name:"floatMin",type:"f32"},{name:"floatMax",type:"f32"},{name:"slicePositions",type:"vec3f"},{name:"sliceXEnabled",type:"u32"},{name:"sliceYEnabled",type:"u32"},{name:"sliceZEnabled",type:"u32"},{name:"numChannels",type:"u32"},{name:"channelColors",type:"array<vec4f, 6>"},{name:"channelWindowCenter",type:"array<vec4f, 2>"},{name:"channelWindowWidth",type:"array<vec4f, 2>"}]),yl=`// Wireframe rendering shader for proxy box outline

struct Uniforms {
    mvp: mat4x4f,
}

@group(0) @binding(0) var<uniform> uniforms: Uniforms;

@vertex
fn vs(@location(0) pos: vec3f) -> @builtin(position) vec4f {
    return uniforms.mvp * vec4f(pos, 1.0);
}

@fragment
fn fs() -> @location(0) vec4f {
    return vec4f(1.0, 1.0, 1.0, 1.0);
}
`;function Rn(i,t=di){return i.replace(/LOGICAL_BRICK_SIZE: f32 = \d+\.0/,`LOGICAL_BRICK_SIZE: f32 = ${At}.0`).replace(/PHYSICAL_BRICK_SIZE: f32 = \d+\.0/,`PHYSICAL_BRICK_SIZE: f32 = ${Ct}.0`).replace(/ATLAS_SIZE: f32 = \d+\.0/,`ATLAS_SIZE: f32 = ${t}.0`).replace(/ATLAS_GRID: u32 = \d+u/,`ATLAS_GRID: u32 = ${t/Ct}u`).replace(/MAX_BRICK_TRAVERSALS: u32 = \d+u/,`MAX_BRICK_TRAVERSALS: u32 = ${va}u`)}const Nn=`
@group(0) @binding(1) var volumeSampler: sampler;
@group(0) @binding(2) var volumeTexture: texture_3d<f32>;
@group(0) @binding(3) var tfSampler: sampler;
@group(0) @binding(4) var tfTexture: texture_2d<f32>;
@group(0) @binding(6) var indirectionTexture: texture_3d<u32>;
@group(0) @binding(8) var volumeTexture1: texture_3d<f32>;
@group(0) @binding(9) var volumeTexture2: texture_3d<f32>;
@group(0) @binding(10) var volumeTexture3: texture_3d<f32>;
@group(0) @binding(11) var volumeTexture4: texture_3d<f32>;
@group(0) @binding(12) var volumeTexture5: texture_3d<f32>;
`;function bl(i){return[Rn(Dn,i),Fn,ul].join(`
`)}const Gr={dvr:0,mip:1,iso:2};function vl(i=di){return`
override RENDER_MODE: u32 = 0u;
override NUM_CHANNELS: u32 = 1u;

struct Uniforms {
${Ei.fields}
}

${bl(i)}

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
${Nn}
@group(0) @binding(7) var outputTexture: texture_storage_2d<rgba16float, write>;
@group(0) @binding(13) var<storage, read> slotMax: array<vec4f>;

${ml}
${hl}
${fl}
${dl}

@compute @workgroup_size(8, 8, 1)
fn main(@builtin(global_invocation_id) globalId: vec3u) {
    let pixelCoord = vec2i(globalId.xy);
    let screenSize = vec2i(uniforms.screenSize);

    if (pixelCoord.x >= screenSize.x || pixelCoord.y >= screenSize.y) { return; }

    let ndc = vec2f(
        (f32(pixelCoord.x) + 0.5) / f32(screenSize.x) * 2.0 - 1.0,
        1.0 - (f32(pixelCoord.y) + 0.5) / f32(screenSize.y) * 2.0
    );

    let nearPoint = uniforms.inverseViewProj * vec4f(ndc, -1.0, 1.0);
    let farPoint = uniforms.inverseViewProj * vec4f(ndc, 1.0, 1.0);
    let near = nearPoint.xyz / nearPoint.w;
    let far = farPoint.xyz / farPoint.w;

    let rayOrigin = uniforms.cameraPos;
    let rayDir = normalize(far - near);

    // The clip box (0\u20131 per axis) lies inside the volume, so one
    // intersection covers both.
    let ns = uniforms.normalizedSize;
    let hit = intersectBox(
        rayOrigin, 1.0 / rayDir,
        (clamp(uniforms.clipMin, vec3f(0.0), vec3f(1.0)) - 0.5) * ns,
        (clamp(uniforms.clipMax, vec3f(0.0), vec3f(1.0)) - 0.5) * ns
    );
    let tStart = max(hit.x, 0.0);

    let bg = uniforms.background;
    if (tStart >= hit.y) {
        textureStore(outputTexture, pixelCoord, bg);
        return;
    }

    var result: vec4f;
    if (RENDER_MODE == ${Gr.mip}u) {
        result = rayMarchMIP(rayOrigin, rayDir, tStart, hit.y, ns, uniforms.datasetSize);
    } else if (RENDER_MODE == ${Gr.iso}u) {
        result = rayMarchISO(rayOrigin, rayDir, tStart, hit.y, ns, uniforms.datasetSize, uniforms.isoValue);
    } else {
        result = rayMarchDVR(rayOrigin, rayDir, tStart, hit.y, ns, uniforms.datasetSize);
    }

    // Premultiplied "over" onto the background (bg.a = 0 keeps the volume's alpha).
    let finalColor = result.rgb + bg.rgb * (1.0 - result.a);
    let finalAlpha = result.a + bg.a * (1.0 - result.a);
    textureStore(outputTexture, pixelCoord, vec4f(finalColor, finalAlpha));
}
`}function xl(i){return gl.replace(/PHYSICAL_BRICK_SIZE: u32 = \d+u/,`PHYSICAL_BRICK_SIZE: u32 = ${Ct}u`).replace(/ATLAS_GRID: u32 = \d+u/,`ATLAS_GRID: u32 = ${i/Ct}u`)}const Ml=yl,Sl=cl,kl=ll,Al=ol;function Cl(i=di){return[`struct Uniforms {
${Ui.fields}
}`,"@group(0) @binding(0) var<uniform> uniforms: Uniforms;",Nn,Rn(Dn,i),Fn,pl].join(`
`)}function zl(i){const[t,e,r]=i,s=t/2,n=e/2,a=r/2,c=new Float32Array([-s,-n,-a,s,-n,-a,s,n,-a,-s,n,-a,-s,-n,a,s,-n,a,s,n,a,-s,n,a]),u=new Uint16Array([0,1,2,0,2,3,5,4,7,5,7,6,3,2,6,3,6,7,4,5,1,4,1,0,1,5,6,1,6,2,4,0,3,4,3,7]),h=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]);return{vertices:c,indices:u,wireframeIndices:h}}function Pl(i){return{vertices:new Float32Array([0,0,0,1,0,0,i,0,0,1,0,0,0,0,0,0,1,0,0,i,0,0,1,0,0,0,0,0,0,1,0,0,i,0,0,1])}}class Il{constructor(t,e,r,s){this.showWireframe=!1,this.densityScale=1,this.showAxis=!1,this.enableJitter=!0,this.enableTAA=!0,this.volumeRenderMode="dvr",this.isoValue=.2,this.windowCenter=.5,this.windowWidth=1,this.floatMin=0,this.floatMax=1,this.clipMin=new Float32Array([0,0,0]),this.clipMax=new Float32Array([1,1,1]),this.sliceX=.5,this.sliceY=.5,this.sliceZ=.5,this.showSliceX=!0,this.showSliceY=!0,this.showSliceZ=!0,this.renderScale=1,this.maxAccumFrames=16,this.background=new Float32Array([.05,.05,.05,1]),this.earlyExitAlpha=.95,this.stepScale=1,this.depthCue=0,this.computePipelines=new Map,this.scaleSets=new Map,this.prevVP=null,this.screenWidth=1,this.screenHeight=1,this.frameIndex=0,this.channelColors=new Float32Array([1,0,0,1,0,1,0,1,0,0,1,1,0,1,1,1,1,0,1,1,1,1,0,1]),this.channelWindowCenter=new Float32Array([.5,.5,.5,.5,.5,.5,0,0]),this.channelWindowWidth=new Float32Array([1,1,1,1,1,1,0,0]),this.vpScratch=new Float32Array(16),this.invVPScratch=new Float32Array(16),this.computeUniformScratch=new Float32Array(Ei.size/4),this.computeUniformView=new DataView(this.computeUniformScratch.buffer),this.accumScratch=new Float32Array(4),this.sliceUniformScratch=new Float32Array(Ui.size/4),this.sliceUniformView=new DataView(this.sliceUniformScratch.buffer),this.device=t,this.config=s,this.resources=r;const n=zl(s.normalizedSize);this.vertexBuffer=t.createBuffer({size:n.vertices.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),t.queue.writeBuffer(this.vertexBuffer,0,n.vertices),this.wireframeIndexBuffer=t.createBuffer({size:n.wireframeIndices.byteLength,usage:GPUBufferUsage.INDEX|GPUBufferUsage.COPY_DST}),t.queue.writeBuffer(this.wireframeIndexBuffer,0,n.wireframeIndices),this.wireframeIndexCount=n.wireframeIndices.length;const a=Pl(.6);this.axisVertexBuffer=t.createBuffer({size:a.vertices.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),t.queue.writeBuffer(this.axisVertexBuffer,0,a.vertices),this.wireframeUniformBuffer=t.createBuffer({size:64,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.axisUniformBuffer=t.createBuffer({size:64,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.tfTexture=null,this.volumeSampler=t.createSampler({magFilter:"linear",minFilter:"linear"}),this.tfSampler=t.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge"}),this.blitSampler=t.createSampler({magFilter:"linear",minFilter:"linear"});const c={depthWriteEnabled:!0,depthCompare:"less",format:"depth24plus"};this.depthTexture=t.createTexture({size:[1,1],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),this.depthView=this.depthTexture.createView();const u={arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]},h=t.createShaderModule({code:Ml});this.wireframePipeline=t.createRenderPipeline({layout:"auto",vertex:{module:h,entryPoint:"vs",buffers:[u]},fragment:{module:h,entryPoint:"fs",targets:[{format:e}]},primitive:{topology:"line-list"},depthStencil:c});const m=t.createShaderModule({code:Sl}),v={arrayStride:24,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"}]};this.axisPipeline=t.createRenderPipeline({layout:"auto",vertex:{module:m,entryPoint:"vs",buffers:[v]},fragment:{module:m,entryPoint:"fs",targets:[{format:e}]},primitive:{topology:"line-list"},depthStencil:c}),this.sliceUniformBuffer=t.createBuffer({size:Ui.size,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});const f=t.createShaderModule({code:Cl(r.atlasSize)});this.slicePipeline=t.createRenderPipeline({layout:"auto",vertex:{module:f,entryPoint:"vs"},fragment:{module:f,entryPoint:"fs",targets:[{format:e,blend:{color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}}}]},primitive:{topology:"triangle-list",cullMode:"none"},depthStencil:c}),this.sliceBindGroup=null,this.wireframeBindGroup=t.createBindGroup({layout:this.wireframePipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.wireframeUniformBuffer}}]}),this.axisBindGroup=t.createBindGroup({layout:this.axisPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.axisUniformBuffer}}]}),this.computeUniformBuffer=t.createBuffer({size:Ei.size,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.computeModule=t.createShaderModule({code:vl(r.atlasSize)});const x=GPUShaderStage.COMPUTE,S=E=>({binding:E,visibility:x,texture:{sampleType:"float",viewDimension:"3d"}});this.computeLayout=t.createBindGroupLayout({label:"raymarch",entries:[{binding:0,visibility:x,buffer:{type:"uniform"}},{binding:1,visibility:x,sampler:{type:"filtering"}},S(2),{binding:3,visibility:x,sampler:{type:"filtering"}},{binding:4,visibility:x,texture:{sampleType:"float"}},{binding:6,visibility:x,texture:{sampleType:"uint",viewDimension:"3d"}},{binding:7,visibility:x,storageTexture:{access:"write-only",format:"rgba16float"}},S(8),S(9),S(10),S(11),S(12),{binding:13,visibility:x,buffer:{type:"read-only-storage"}}]}),this.computePipeline("dvr");for(const E of["mip","iso"])t.createComputePipelineAsync(this.computePipelineDescriptor(E)).then(U=>{this.computePipelines.has(E)||this.computePipelines.set(E,U)}).catch(()=>{});const B=t.createShaderModule({code:kl});this.blitPipeline=t.createRenderPipeline({layout:"auto",vertex:{module:B,entryPoint:"vs"},fragment:{module:B,entryPoint:"fs",targets:[{format:e}]},primitive:{topology:"triangle-list"},depthStencil:{depthWriteEnabled:!1,depthCompare:"always",format:"depth24plus"}});const _=t.createShaderModule({code:Al});this.accumPipeline=t.createComputePipeline({layout:"auto",compute:{module:_,entryPoint:"main"}}),this.accumUniformBuffer=t.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.active=this.buildScaleSet(this.renderScale),this.scaleSets.set(this.renderScale,this.active)}get numChannels(){return this.resources.numChannels}get canvas(){return this.resources.canvas}markDirty(){var t;(t=this.onDirty)==null||t.call(this)}resetAccumulation(){var t;for(const e of this.scaleSets.values())e.accumFrameCount=0;(t=this.onDirty)==null||t.call(this)}get isSliceMode(){return this.volumeRenderMode==="slice"}computePipelineDescriptor(t){return{label:`raymarch:${t}`,layout:this.device.createPipelineLayout({bindGroupLayouts:[this.computeLayout]}),compute:{module:this.computeModule,entryPoint:"main",constants:{RENDER_MODE:Gr[t],NUM_CHANNELS:this.numChannels}}}}computePipeline(t){let e=this.computePipelines.get(t);return e||(e=this.device.createComputePipeline(this.computePipelineDescriptor(t)),this.computePipelines.set(t,e)),e}get isConverged(){return this.isSliceMode||!this.enableTAA||this.active.accumFrameCount>=this.maxAccumFrames}setChannelColor(t,e,r,s,n=1){const a=Math.min(Math.max(0,t),5)*4;this.channelColors[a]=e,this.channelColors[a+1]=r,this.channelColors[a+2]=s,this.channelColors[a+3]=n,this.resetAccumulation()}setChannelWindow(t,e,r){const s=Math.min(Math.max(0,t),5);this.channelWindowCenter[s]=e,this.channelWindowWidth[s]=r,this.resetAccumulation()}setTransferFunction(t){this.tfTexture=t.texture,this.recreateVolumeBindGroups()}recreateVolumeBindGroups(){if(this.tfTexture){this.sliceBindGroup=this.device.createBindGroup({layout:this.slicePipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.sliceUniformBuffer}},{binding:1,resource:this.volumeSampler},{binding:2,resource:this.resources.atlasView(0)},{binding:3,resource:this.tfSampler},{binding:4,resource:this.tfTexture.createView()},{binding:6,resource:this.resources.indirection.texture.createView()},{binding:8,resource:this.resources.atlasView(1)},{binding:9,resource:this.resources.atlasView(2)},{binding:10,resource:this.resources.atlasView(3)},{binding:11,resource:this.resources.atlasView(4)},{binding:12,resource:this.resources.atlasView(5)}]});for(const t of this.scaleSets.values())this.rebuildScaleSetBindGroups(t)}}get width(){return this.screenWidth}get height(){return this.screenHeight}resize(t,e){this.screenWidth=t,this.screenHeight=e,this.depthTexture.destroy(),this.depthTexture=this.device.createTexture({size:[t,e],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),this.depthView=this.depthTexture.createView();const r=Array.from(new Set([...this.scaleSets.keys(),this.renderScale]));for(const s of this.scaleSets.values())this.destroyScaleSet(s);this.scaleSets.clear();for(const s of r)this.scaleSets.set(s,this.buildScaleSet(s));this.active=this.scaleSets.get(this.renderScale)}prepareScale(t){this.scaleSets.has(t)||this.scaleSets.set(t,this.buildScaleSet(t))}activateScale(t){if(this.renderScale===t)return;this.renderScale=t;let e=this.scaleSets.get(t);e||(e=this.buildScaleSet(t),this.scaleSets.set(t,e)),this.active=e,this.active.accumFrameCount=0,this.active.accumIndex=0}buildScaleSet(t){const e=Math.max(1,Math.round(this.screenWidth*t)),r=Math.max(1,Math.round(this.screenHeight*t)),s=GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC,n=this.device.createTexture({size:[e,r],format:"rgba16float",usage:s}),a=n.createView(),c=[this.device.createTexture({size:[e,r],format:"rgba16float",usage:s}),this.device.createTexture({size:[e,r],format:"rgba16float",usage:s})],u=[c[0].createView(),c[1].createView()],h={scale:t,width:e,height:r,outputTexture:n,outputView:a,accumTextures:c,accumViews:u,accumBindGroups:[null,null],computeBindGroup:null,directBlitBindGroup:null,blitBindGroups:[null,null],accumIndex:0,accumFrameCount:0};return this.rebuildScaleSetBindGroups(h),h}destroyScaleSet(t){t.outputTexture.destroy();for(const e of t.accumTextures)e.destroy()}rebuildScaleSetBindGroups(t){if(!this.tfTexture)return;t.computeBindGroup=this.device.createBindGroup({layout:this.computeLayout,entries:[{binding:0,resource:{buffer:this.computeUniformBuffer}},{binding:1,resource:this.volumeSampler},{binding:2,resource:this.resources.atlasView(0)},{binding:3,resource:this.tfSampler},{binding:4,resource:this.tfTexture.createView()},{binding:6,resource:this.resources.indirection.texture.createView()},{binding:7,resource:t.outputView},{binding:8,resource:this.resources.atlasView(1)},{binding:9,resource:this.resources.atlasView(2)},{binding:10,resource:this.resources.atlasView(3)},{binding:11,resource:this.resources.atlasView(4)},{binding:12,resource:this.resources.atlasView(5)},{binding:13,resource:{buffer:this.resources.slotMax}}]});const e=this.accumPipeline.getBindGroupLayout(0);t.accumBindGroups=[this.device.createBindGroup({layout:e,entries:[{binding:0,resource:{buffer:this.accumUniformBuffer}},{binding:1,resource:t.outputView},{binding:2,resource:t.accumViews[1]},{binding:3,resource:t.accumViews[0]}]}),this.device.createBindGroup({layout:e,entries:[{binding:0,resource:{buffer:this.accumUniformBuffer}},{binding:1,resource:t.outputView},{binding:2,resource:t.accumViews[0]},{binding:3,resource:t.accumViews[1]}]})];const r=this.blitPipeline.getBindGroupLayout(0);t.directBlitBindGroup=this.device.createBindGroup({layout:r,entries:[{binding:0,resource:t.outputView},{binding:1,resource:this.blitSampler}]}),t.blitBindGroups=[this.device.createBindGroup({layout:r,entries:[{binding:0,resource:t.accumViews[0]},{binding:1,resource:this.blitSampler}]}),this.device.createBindGroup({layout:r,entries:[{binding:0,resource:t.accumViews[1]},{binding:1,resource:this.blitSampler}]})]}updateSliceUniforms(t){const e=Ui.offsets,r=this.sliceUniformScratch,s=this.sliceUniformView;r.set(t,e.mvp/4),r.set(this.config.normalizedSize,e.normalizedSize/4),r.set(this.config.dimensions,e.datasetSize/4),r[e.windowCenter/4]=this.windowCenter,r[e.windowWidth/4]=this.windowWidth,r[e.floatMin/4]=this.floatMin,r[e.floatMax/4]=this.floatMax,r[e.slicePositions/4]=this.sliceX,r[e.slicePositions/4+1]=this.sliceY,r[e.slicePositions/4+2]=this.sliceZ,s.setUint32(e.sliceXEnabled,this.showSliceX?1:0,!0),s.setUint32(e.sliceYEnabled,this.showSliceY?1:0,!0),s.setUint32(e.sliceZEnabled,this.showSliceZ?1:0,!0),s.setUint32(e.numChannels,this.numChannels,!0),r.set(this.channelColors,e.channelColors/4),r.set(this.channelWindowCenter,e.channelWindowCenter/4),r.set(this.channelWindowWidth,e.channelWindowWidth/4),this.device.queue.writeBuffer(this.sliceUniformBuffer,0,r)}render(t,e){const r=this.depthTexture.width/this.depthTexture.height,s=e.getViewMatrix(),n=e.getProjectionMatrix(r);Ee.multiply(n,s,this.vpScratch),this.renderCompute(t,e,this.vpScratch),this.frameIndex++}copyResultTo(t,e,r){const s=this.enableTAA?this.active.accumTextures[1-this.active.accumIndex]:this.active.outputTexture;t.copyTextureToTexture({texture:s},{texture:e,origin:[0,0,r]},[Math.min(s.width,e.width),Math.min(s.height,e.height),1])}renderCompute(t,e,r){let s=!0;if(this.prevVP){s=!1;for(let S=0;S<16;S++)if(Math.abs(r[S]-this.prevVP[S])>1e-6){s=!0;break}}if(this.prevVP||(this.prevVP=new Float32Array(16)),this.prevVP.set(r),s)for(const S of this.scaleSets.values())S.accumFrameCount=0;Ee.inverse(r,this.invVPScratch);const n=Ei.offsets,a=this.computeUniformScratch,c=this.computeUniformView;a.set(this.invVPScratch,n.inverseViewProj/4),a.set(e.position,n.cameraPos/4),a.set(this.config.dimensions,n.datasetSize/4),a.set(this.config.normalizedSize,n.normalizedSize/4),a[n.isoValue/4]=this.isoValue,a[n.screenSize/4]=this.active.width,a[n.screenSize/4+1]=this.active.height,c.setUint32(n.frameIndex,this.frameIndex,!0),c.setUint32(n.jitter,this.enableJitter&&this.enableTAA?1:0,!0),a[n.windowCenter/4]=this.windowCenter,a[n.windowWidth/4]=this.windowWidth,a[n.floatMin/4]=this.floatMin,a[n.floatMax/4]=this.floatMax,a.set(this.clipMin,n.clipMin/4),a[n.densityScale/4]=this.densityScale,a.set(this.clipMax,n.clipMax/4),a.set(this.channelColors,n.channelColors/4),a.set(this.channelWindowCenter,n.channelWindowCenter/4),a.set(this.channelWindowWidth,n.channelWindowWidth/4),a.set(this.background,n.background/4),a[n.earlyExitAlpha/4]=this.earlyExitAlpha,a[n.stepScale/4]=this.stepScale;const u=tr(this.config.normalizedSize,this.clipMin,this.clipMax),h=fn(e.position,u.lo,u.hi,this.depthCue);a[n.depthCueNear/4]=h.near,a[n.depthCueScale/4]=h.scale,this.device.queue.writeBuffer(this.computeUniformBuffer,0,a);const m=this.device.createCommandEncoder(),v=Math.ceil(this.active.width/8),f=Math.ceil(this.active.height/8);if(!this.isSliceMode){this.resources.encodeSlotMax(m);const S=m.beginComputePass();if(S.setPipeline(this.computePipeline(this.volumeRenderMode)),S.setBindGroup(0,this.active.computeBindGroup),S.dispatchWorkgroups(v,f,1),S.end(),this.enableTAA){const B=1/(this.active.accumFrameCount+1);this.accumScratch[0]=this.active.width,this.accumScratch[1]=this.active.height,this.accumScratch[2]=B,this.device.queue.writeBuffer(this.accumUniformBuffer,0,this.accumScratch);const _=m.beginComputePass();_.setPipeline(this.accumPipeline),_.setBindGroup(0,this.active.accumBindGroups[this.active.accumIndex]),_.dispatchWorkgroups(v,f,1),_.end()}this.enableTAA&&(this.active.accumIndex=1-this.active.accumIndex,this.active.accumFrameCount<this.maxAccumFrames&&this.active.accumFrameCount++)}this.showWireframe&&this.device.queue.writeBuffer(this.wireframeUniformBuffer,0,r),this.isSliceMode&&this.updateSliceUniforms(r);const x=m.beginRenderPass({colorAttachments:[{view:t,clearValue:[.05,.05,.05,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:this.depthView,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});if(!this.isSliceMode){const S=this.enableTAA?this.active.blitBindGroups[1-this.active.accumIndex]:this.active.directBlitBindGroup;x.setPipeline(this.blitPipeline),x.setBindGroup(0,S),x.draw(3)}this.isSliceMode&&this.sliceBindGroup&&(x.setPipeline(this.slicePipeline),x.setBindGroup(0,this.sliceBindGroup),x.draw(6,3)),this.showWireframe&&(x.setPipeline(this.wireframePipeline),x.setBindGroup(0,this.wireframeBindGroup),x.setVertexBuffer(0,this.vertexBuffer),x.setIndexBuffer(this.wireframeIndexBuffer,"uint16"),x.drawIndexed(this.wireframeIndexCount)),this.showAxis&&(this.device.queue.writeBuffer(this.axisUniformBuffer,0,r),x.setPipeline(this.axisPipeline),x.setBindGroup(0,this.axisBindGroup),x.setVertexBuffer(0,this.axisVertexBuffer),x.draw(6)),x.end(),this.device.queue.submit([m.finish()])}}class _l{constructor(t){this.size=256,this.preset="grayscale",this.histogram=null,this.device=t,this.colorData=new Uint8Array(this.size*3),this.opacityPoints=[{x:0,y:0},{x:.25,y:0},{x:1,y:1}],this.texture=t.createTexture({size:[this.size,1],format:"rgba8unorm",dimension:"2d",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),this.setPreset("grayscale")}setPreset(t){this.preset=t;for(let e=0;e<this.size;e++){const r=e/(this.size-1),[s,n,a]=this.getPresetColor(t,r);this.colorData[e*3+0]=s,this.colorData[e*3+1]=n,this.colorData[e*3+2]=a}t==="seismic"&&(this.opacityPoints=[{x:0,y:.8},{x:.1,y:.2},{x:.25,y:0},{x:.5,y:0},{x:.75,y:0},{x:.9,y:.2},{x:1,y:.8}]),this.updateTexture()}getPresetColor(t,e){switch(t){case"grayscale":{const r=Math.floor(e*255);return[r,r,r]}case"grayscale-inverted":{const r=Math.floor((1-e)*255);return[r,r,r]}case"hot":return e<.33?[Math.floor(e*3*255),0,0]:e<.67?[255,Math.floor((e-.33)*3*255),0]:[255,255,Math.floor((e-.67)*3*255)];case"cool":return[Math.floor(e*255),Math.floor((1-e)*255),255];case"viridis":{const r=[[68,1,84],[72,40,120],[62,74,137],[49,104,142],[38,130,142],[31,158,137],[53,183,121],[109,205,89],[180,222,44],[253,231,37]];return this.interpolateColormap(r,e)}case"plasma":{const r=[[13,8,135],[75,3,161],[125,3,168],[168,34,150],[203,70,121],[229,107,93],[248,148,65],[253,195,40],[240,249,33]];return this.interpolateColormap(r,e)}case"coolwarm":if(e<.5){const r=e*2;return[Math.floor(r*255),Math.floor(r*255),255]}else{const r=(e-.5)*2;return[255,Math.floor((1-r)*255),Math.floor((1-r)*255)]}case"seismic":default:{const r=[[0,255,255],[0,0,255],[128,128,128],[255,128,0],[255,0,0],[255,255,0]];return this.interpolateColormap(r,e)}}}interpolateColormap(t,e){const r=t.length-1,s=e*r,n=Math.min(Math.floor(s),r-1),a=s-n,c=t[n],u=t[n+1];return[Math.floor(c[0]+a*(u[0]-c[0])),Math.floor(c[1]+a*(u[1]-c[1])),Math.floor(c[2]+a*(u[2]-c[2]))]}setOpacityPoints(t){this.opacityPoints=[...t].sort((e,r)=>e.x-r.x),(this.opacityPoints.length===0||this.opacityPoints[0].x>0)&&this.opacityPoints.unshift({x:0,y:0}),this.opacityPoints[this.opacityPoints.length-1].x<1&&this.opacityPoints.push({x:1,y:1}),this.updateTexture()}getOpacityPoints(){return[...this.opacityPoints]}sampleRgba(t){const e=Math.min(1,Math.max(0,t)),r=Math.min(this.size-1,Math.round(e*(this.size-1)));return[(this.colorData[r*3]??0)/255,(this.colorData[r*3+1]??0)/255,(this.colorData[r*3+2]??0)/255,this.sampleOpacity(e)]}sampleOpacity(t){let e=0;for(;e<this.opacityPoints.length-1&&this.opacityPoints[e+1].x<t;)e++;const r=this.opacityPoints[e],s=this.opacityPoints[Math.min(e+1,this.opacityPoints.length-1)];if(r.x===s.x)return r.y;const n=(t-r.x)/(s.x-r.x);return r.y+n*(s.y-r.y)}updateTexture(){const t=new Uint8Array(this.size*4);for(let e=0;e<this.size;e++){const r=e/(this.size-1);t[e*4+0]=this.colorData[e*3+0],t[e*4+1]=this.colorData[e*3+1],t[e*4+2]=this.colorData[e*3+2],t[e*4+3]=Math.floor(this.sampleOpacity(r)*255)}this.device.queue.writeTexture({texture:this.texture},t,{bytesPerRow:this.size*4,rowsPerImage:1},[this.size,1])}setHistogram(t){this.histogram=t}renderPreview(t,e,r){const s=t.getContext("2d");if(!s)return;const n=t.width,a=t.height;s.fillStyle="#1a1a1a",s.fillRect(0,0,n,a);const c=8;s.fillStyle="#2a2a2a";for(let u=0;u<a;u+=c)for(let h=0;h<n;h+=c)(Math.floor(h/c)+Math.floor(u/c))%2===0&&s.fillRect(h,u,c,c);for(let u=0;u<n;u++){const h=u/(n-1),m=Math.floor(h*(this.size-1)),v=this.colorData[m*3+0],f=this.colorData[m*3+1],x=this.colorData[m*3+2],S=this.sampleOpacity(h);s.fillStyle=`rgba(${v}, ${f}, ${x}, ${S})`,s.fillRect(u,0,1,a)}this.histogram&&this.renderHistogram(s,n,a,e,r),s.strokeStyle="rgba(255, 255, 255, 0.8)",s.lineWidth=2,s.beginPath();for(let u=0;u<n;u++){const h=u/(n-1),m=this.sampleOpacity(h),v=a-m*a;u===0?s.moveTo(u,v):s.lineTo(u,v)}s.stroke(),s.fillStyle="#fff";for(const u of this.opacityPoints){const h=u.x*n,m=a-u.y*a;s.beginPath(),s.arc(h,m,5,0,Math.PI*2),s.fill(),s.strokeStyle="#000",s.lineWidth=1,s.stroke()}}renderHistogram(t,e,r,s,n){if(!this.histogram)return;let a=1,c=0;if(s!==void 0&&n!==void 0){const m=n*.5,v=s-m;a=1/n,c=-v*a*e}let u=0;for(let m=0;m<this.histogram.length;m++)u=Math.max(u,this.histogram[m]);if(u===0)return;t.save(),t.translate(c,0),t.scale(a,1);const h=e/this.histogram.length;for(let m=0;m<this.histogram.length;m++){const v=this.histogram[m];if(v===0)continue;const f=m/this.histogram.length*e,x=Math.log(1+v)/Math.log(1+u)*r*.9;t.fillStyle="rgba(0, 0, 0, 0.5)",t.fillRect(f,r-x,Math.max(1,h),x)}t.restore()}}const Bl=30;class Ll{constructor(t=Ji){this.freeList=[],this.gridSize=t,this.totalSlots=t*t*t,this.pinned=new Uint8Array(this.totalSlots),this.lastUsedFrame=new Uint32Array(this.totalSlots),this.slotMetadata=new Array(this.totalSlots).fill(null),this.reset()}touch(t,e){this.lastUsedFrame[t]=e}setMetadata(t,e){this.slotMetadata[t]=e}pin(t){this.pinned[t]=1}hasEvictableSlot(t,e){return this.freeList.length>0?!0:this.findLRUSlot(t,e)!==-1}allocate(t=0,e){const r=this.freeList.pop();if(r!==void 0)return this.lastUsedFrame[r]=t,{slot:this.indexToSlot(r),slotIndex:r,evicted:null};const s=this.findLRUSlot(t,e);if(s===-1)return null;const n=this.slotMetadata[s]??null;return this.lastUsedFrame[s]=t,this.slotMetadata[s]=null,{slot:this.indexToSlot(s),slotIndex:s,evicted:n}}findLRUSlot(t,e){var c;let r=1/0,s=-1,n=1/0,a=-1;for(let u=0;u<this.totalSlots;u++){if(this.pinned[u])continue;const h=this.lastUsedFrame[u]??0;if(!(!e||e.has(((c=this.slotMetadata[u])==null?void 0:c.key)??""))){h<r&&(r=h,s=u);continue}t-h<Bl||h<n&&(n=h,a=u)}return s!==-1?s:a}get freeCount(){return this.freeList.length}get usedCount(){return this.totalSlots-this.freeList.length}reset(){this.pinned.fill(0),this.lastUsedFrame.fill(0),this.slotMetadata.fill(null),this.freeList=[];for(let t=this.totalSlots-1;t>=0;t--)this.freeList.push(t)}indexToSlot(t){const e=t%this.gridSize,r=Math.floor(t/this.gridSize)%this.gridSize,s=Math.floor(t/(this.gridSize*this.gridSize));return{x:e,y:r,z:s}}}class Tl{constructor(t,e){this.device=t,this.gridX=e.datasetGrid[0],this.gridY=e.datasetGrid[1],this.gridZ=e.datasetGrid[2],this.data=new Uint8Array(this.gridX*this.gridY*this.gridZ*4),this.texture=t.createTexture({size:[this.gridX,this.gridY,this.gridZ],format:"rgba8uint",dimension:"3d",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),this.updateFullGPU()}setBrick(t,e,r,s,n,a,c=0){const u=1<<c,h=t*u,m=e*u,v=r*u;for(let f=0;f<u;f++)for(let x=0;x<u;x++)for(let S=0;S<u;S++){const B=h+S,_=m+x,E=v+f;if(B>=this.gridX||_>=this.gridY||E>=this.gridZ)continue;const U=(B+_*this.gridX+E*this.gridX*this.gridY)*4,$=this.data[U+3]??0;$>0&&$<=c+1||(this.data[U+0]=s,this.data[U+1]=n,this.data[U+2]=a,this.data[U+3]=c+1)}this.updateRegionGPU(h,m,v,u)}setEmpty(t,e,r,s=0){const n=1<<s,a=t*n,c=e*n,u=r*n;for(let h=0;h<n;h++)for(let m=0;m<n;m++)for(let v=0;v<n;v++){const f=a+v,x=c+m,S=u+h;if(f>=this.gridX||x>=this.gridY||S>=this.gridZ)continue;const B=(f+x*this.gridX+S*this.gridX*this.gridY)*4,_=this.data[B+3]??0;_>0&&_<255||(this.data[B+0]=0,this.data[B+1]=0,this.data[B+2]=0,this.data[B+3]=255)}this.updateRegionGPU(a,c,u,n)}clearBrick(t,e,r,s=0,n,a){const c=1<<s,u=t*c,h=e*c,m=r*c;for(let v=0;v<c;v++)for(let f=0;f<c;f++)for(let x=0;x<c;x++){const S=u+x,B=h+f,_=m+v;if(S>=this.gridX||B>=this.gridY||_>=this.gridZ)continue;const E=(S+B*this.gridX+_*this.gridX*this.gridY)*4;this.data[E+3]===s+1&&(n&&a!==void 0?(this.data[E+0]=n[0],this.data[E+1]=n[1],this.data[E+2]=n[2],this.data[E+3]=a+1):(this.data[E+0]=0,this.data[E+1]=0,this.data[E+2]=0,this.data[E+3]=0))}this.updateRegionGPU(u,h,m,c)}clearAll(){this.data.fill(0),this.updateFullGPU()}updateRegionGPU(t,e,r,s){const n=Math.min(t+s,this.gridX),a=Math.min(e+s,this.gridY),c=Math.min(r+s,this.gridZ),u=n-t,h=a-e,m=c-r;if(!(u<=0||h<=0||m<=0))if(s===1){const v=(t+e*this.gridX+r*this.gridX*this.gridY)*4;this.device.queue.writeTexture({texture:this.texture,origin:[t,e,r]},new Uint8Array(this.data.buffer,v,4),{bytesPerRow:4,rowsPerImage:1},[1,1,1])}else{const v=new Uint8Array(u*h*m*4);let f=0;for(let x=r;x<c;x++)for(let S=e;S<a;S++){const B=(t+S*this.gridX+x*this.gridX*this.gridY)*4;for(let _=0;_<u;_++)v[f++]=this.data[B+_*4+0],v[f++]=this.data[B+_*4+1],v[f++]=this.data[B+_*4+2],v[f++]=this.data[B+_*4+3]}this.device.queue.writeTexture({texture:this.texture,origin:[t,e,r]},v,{bytesPerRow:u*4,rowsPerImage:h},[u,h,m])}}updateFullGPU(){this.device.queue.writeTexture({texture:this.texture},this.data,{bytesPerRow:this.gridX*4,rowsPerImage:this.gridY},[this.gridX,this.gridY,this.gridZ])}}const Gn=8,El=1e30,Ul=new Float32Array([-1e30]);class Dl{constructor(t,e,r,s,n=1,a=Ji){this.pendingMax=new Set,this.zeroBrick=null,this.numChannels=Math.min(Math.max(1,n),ge),this.gridSize=a,this.atlasSize=a*Ct;const c=[];let u,h;try{for(let v=0;v<this.numChannels;v++){const f=this.atlasSize;c.push({texture:t.createTexture({label:`atlas:ch${v}`,size:[f,f,f],format:r,dimension:"3d",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),size:f,bitDepth:e,format:r})}u=t.createTexture({size:[1,1,1],format:r,dimension:"3d",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),h=new Tl(t,s)}catch(v){for(const f of c)try{f.texture.destroy()}catch{}try{u==null||u.destroy()}catch{}try{h==null||h.texture.destroy()}catch{}throw v}this.canvases=c,this.dummyTexture=u,this.indirection=h,this.allocator=new Ll(a),this.device=t;const m=a**3*Gn;this.slotMax=t.createBuffer({label:"atlas:slot-max",size:m*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST,mappedAtCreation:!0}),new Float32Array(this.slotMax.getMappedRange()).fill(El),this.slotMax.unmap(),this.jobs=t.createBuffer({label:"atlas:slot-max-jobs",size:m*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.jobScratch=new Uint32Array(m),this.maxPipeline=t.createComputePipeline({label:"atlas:slot-max",layout:"auto",compute:{module:t.createShaderModule({code:xl(this.atlasSize)}),entryPoint:"main"}}),this.maxBindGroup=t.createBindGroup({layout:this.maxPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.jobs}},{binding:1,resource:{buffer:this.slotMax}},...Array.from({length:ge},(v,f)=>({binding:2+f,resource:this.atlasView(f)}))]})}get canvas(){return this.canvases[0]}maxJob(t,e){const r=this.gridSize;return((t.z*r+t.y)*r+t.x)*Gn+e}writeBrick(t,e,r){const s=this.canvases[e],n=Ct,a=r??this.zeros(s.bitDepth);this.device.queue.writeTexture({texture:s.texture,origin:[t.x*n,t.y*n,t.z*n]},a.buffer,{offset:a.byteOffset,bytesPerRow:n*(s.bitDepth===16?2:1),rowsPerImage:n},[n,n,n]),this.pendingMax.add(this.maxJob(t,e))}clearChannel(t,e){const r=this.maxJob(t,e);this.pendingMax.delete(r),this.device.queue.writeBuffer(this.slotMax,r*4,Ul)}encodeSlotMax(t){const e=this.pendingMax.size;if(e===0)return;let r=0;for(const n of this.pendingMax)this.jobScratch[r++]=n;this.pendingMax.clear(),this.device.queue.writeBuffer(this.jobs,0,this.jobScratch,0,e);const s=t.beginComputePass({label:"atlas:slot-max"});s.setPipeline(this.maxPipeline),s.setBindGroup(0,this.maxBindGroup),s.dispatchWorkgroups(e),s.end()}zeros(t){var r;const e=Ct**3;return((r=this.zeroBrick)==null?void 0:r.BYTES_PER_ELEMENT)!==t/8&&(this.zeroBrick=t===16?new Uint16Array(e):new Uint8Array(e)),this.zeroBrick}destroy(){for(const t of this.canvases)try{t.texture.destroy()}catch{}try{this.dummyTexture.destroy()}catch{}try{this.indirection.texture.destroy()}catch{}this.slotMax.destroy(),this.jobs.destroy()}atlasView(t){return t<this.numChannels?this.canvases[t].texture.createView():this.dummyTexture.createView()}}const Fl=`enable subgroups;
diagnostic(off, subgroup_uniformity);
`,Ol=6*3600*1e3,$l="kiln-brush",Wn=10;function Di(i){if(i!=null&&i.aborted)throw new DOMException("Splat build cancelled","AbortError")}let Fi=null,Wr=!1;function Rl(i){const t=i.createShaderModule.bind(i);i.createShaderModule=e=>t(/\bsubgroup[A-Z]/.test(e.code)&&!/enable subgroups/.test(e.code)?{...e,code:`${Fl}${e.code}`}:e)}async function Nl(){const i=await import("./brushJs-yqiPeGOW.js");await i.default();const t=new i.BrushApp,e=GPUAdapter.prototype.requestDevice;let r=null;GPUAdapter.prototype.requestDevice=async function(n){const a=await e.call(this,n);return Rl(a),r=a,a};try{await t.init()}finally{GPUAdapter.prototype.requestDevice=e}const s=r;if(!s)throw new Error("Brush did not create a GPU device");return s.lost.then(()=>{Fi=null}),{app:t,device:s}}function Gl(){return Wr?Promise.reject(new Error("Brush crashed earlier; reload the page to train again")):(Fi??(Fi=Nl().catch(i=>{throw Fi=null,i})),Fi)}const Wl=(()=>{const i=new Uint32Array(256);for(let t=0;t<256;t++){let e=t;for(let r=0;r<8;r++)e=e&1?3988292384^e>>>1:e>>>1;i[t]=e>>>0}return i})();function Vl(i){let t=4294967295;for(let e=0;e<i.length;e++)t=Wl[(t^i[e])&255]^t>>>8;return(t^4294967295)>>>0}function Vr(i,t){const e=new Uint8Array(12+t.length),r=new DataView(e.buffer);r.setUint32(0,t.length);for(let s=0;s<4;s++)e[4+s]=i.charCodeAt(s);return e.set(t,8),r.setUint32(8+t.length,Vl(e.subarray(4,8+t.length))),e}async function ql(i){const t=new Blob([i]).stream().pipeThrough(new CompressionStream("deflate"));return new Uint8Array(await new Response(t).arrayBuffer())}async function Yl(i,t,e){const r=new Uint8Array(13),s=new DataView(r.buffer);s.setUint32(0,t),s.setUint32(4,e),r.set([8,6,0,0,0],8);const n=new Uint8Array((t*4+1)*e);for(let h=0;h<e;h++)n.set(i.subarray(h*t*4,(h+1)*t*4),h*(t*4+1)+1);const a=[new Uint8Array([137,80,78,71,13,10,26,10]),Vr("IHDR",r),Vr("IDAT",await ql(n)),Vr("IEND",new Uint8Array(0))],c=new Uint8Array(a.reduce((h,m)=>h+m.length,0));let u=0;for(const h of a)c.set(h,u),u+=h.length;return c}const Hl=2/255,jl=16,Vn=`
struct Convert { layer: u32, gain: f32, _a: u32, _b: u32 }
@group(0) @binding(0) var<uniform> convert: Convert;
@group(0) @binding(1) var views: texture_2d_array<f32>;
@group(0) @binding(2) var<storage, read_write> rgba: array<u32>;
@group(0) @binding(3) var<storage, read_write> maxBits: atomic<u32>;

var<workgroup> wgMax: atomic<u32>;

/** Largest straight colour (premultiplied colour \xF7 alpha) of all views. */
@compute @workgroup_size(16, 16)
fn maxStraight(
  @builtin(global_invocation_id) gid: vec3u,
  @builtin(local_invocation_index) lid: u32,
) {
  if (all(gid.xy < textureDimensions(views))) {
    let t = textureLoad(views, gid.xy, gid.z, 0);
    if (t.a >= ${Hl}) {
      let s = max(t.r, max(t.g, t.b)) / t.a;
      // Positive floats order like their bits.
      if (s > 0.0) { atomicMax(&wgMax, bitcast<u32>(s)); }
    }
  }
  workgroupBarrier();
  if (lid == 0u) { atomicMax(&maxBits, atomicLoad(&wgMax)); }
}

/** View \`convert.layer\` \xF7 gain \u2192 straight RGBA8, one u32 per pixel. */
@compute @workgroup_size(16, 16)
fn toRgba8(@builtin(global_invocation_id) gid: vec3u) {
  let size = textureDimensions(views);
  if (any(gid.xy >= size)) { return; }
  let t = textureLoad(views, gid.xy, convert.layer, 0);
  let inv = select(0.0, 1.0 / (t.a * convert.gain), t.a > 1e-6);
  rgba[gid.y * size.x + gid.x] = pack4x8unorm(vec4f(t.rgb * inv, t.a));
}
`,qn=new WeakMap;function Xl(i){let t=qn.get(i);if(!t){const e=["uniform","texture-unfilterable-array","storage","storage"];t={max:Xt(i,"brush:max-straight",Vn,"maxStraight",e),convert:Xt(i,"brush:to-rgba8",Vn,"toRgba8",e)},qn.set(i,t)}return t}function Kl(i){const t=Ee.inverse(Float32Array.from(i));return[0,1,2,3].map(e=>[0,1,2,3].map(r=>t[r*4+e]))}async function qr(i,t,e){const r=await(await i.getFileHandle(t,{create:!0})).createWritable();await r.write(e),await r.close()}async function Zl(i,t,e,r,s){var N;const{width:n,height:a}=r,c=r.cameras.length,u=await t.getDirectoryHandle("images",{create:!0}),h=Xl(i),m=vt(i,"brush:convert",16,GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST),v=vt(i,"brush:rgba8",n*a*4,It),f=vt(i,"brush:max-straight",4,It),x=vt(i,"brush:readback",n*a*4,Ii),S=[m,r.texture.createView({dimension:"2d-array"}),v,f],B=(W,I,F)=>{const V=i.createCommandEncoder(),O=V.beginComputePass();O.setPipeline(W.pipeline),O.setBindGroup(0,ie(i,W,S)),O.dispatchWorkgroups(Math.ceil(n/16),Math.ceil(a/16),I),O.end(),V.copyBufferToBuffer(F,0,x,0,Math.min(F.size,x.size)),i.queue.submit([V.finish()])},_=[];let E=1;try{B(h.max,c,f);const W=await He(x,V=>new Float32Array(V,0,1)[0]);E=Math.min(jl,Math.max(1,W)),E>1&&console.log(`[Kiln] Brush targets scaled by 1/${E.toFixed(2)}`);const I=new ArrayBuffer(16);new Float32Array(I)[1]=E;let F=Promise.resolve();for(const[V,O]of r.cameras.entries()){Di(s.signal),new Uint32Array(I)[0]=V,i.queue.writeBuffer(m,0,I),B(h.convert,1,v);const X=await He(x,st=>new Uint8Array(st,0,n*a*4).slice());await F;const at=`${String(V).padStart(4,"0")}.png`;F=Yl(X,n,a).then(st=>qr(u,at,st)),F.catch(()=>{}),_.push({file_path:`images/${at}`,transform_matrix:Kl(O.view)}),(N=s.onProgress)==null||N.call(s,.1*(V+1)/c,`Writing training view ${V+1}/${c} for Brush`)}await F}finally{for(const W of[m,v,f,x])W.destroy()}const U=r.cameras[0],$={w:n,h:a,fl_x:U.fx,fl_y:U.fy,cx:U.cx,cy:U.cy,ply_file_path:"init.ply",frames:_};return await qr(t,"transforms.json",new TextEncoder().encode(JSON.stringify($))),await qr(t,"init.ply",Lr(e,1/E)),E}function Jl(i,t,e,r,s,n){const a=new Float32Array(r*Tt);let c=0;for(let u=0;u<r;u++){const h=u*Wn,m=c*Tt;for(let f=0;f<3;f++)a[m+Ae+f]=i[h+f],a[m+he+f]=i[h+7+f],a[m+Ce+f]=Ye(n*(.5+Ir*t[u*s*3+f]));for(let f=0;f<4;f++)a[m+ee+f]=i[h+3+f];a[m+qe]=e[u];let v=!0;for(let f=0;f<Tt;f++)Number.isFinite(a[m+f])||(v=!1);v&&c++}return c<r&&console.warn(`[Kiln] Dropped ${r-c} Brush splats with NaN values`),{params:c<r?a.slice(0,c*Tt):a,count:c}}async function Ql(i,t,e){const r=t.currentSplats();if(!r)throw new Error("Brush produced no splats");const s=r.numSplats,n=(r.shDegree+1)**2,a=r.buffers();if(!a)throw new Error("Brush is not running on WebGPU");const[c,u,h]=await Promise.all([_i(i,a.transforms,0,s*Wn*4),_i(i,a.shCoeffs,0,s*n*3*4),_i(i,a.rawOpacities,0,s*4)]).then(m=>m.map(v=>new Float32Array(v)));return a.free(),r.free(),Jl(c,u,h,s,n,e)}async function tu(i){const t=i;for await(const e of t.keys()){const r=Number.parseInt(e.split("-")[1]??"",36);Number.isFinite(r)&&Date.now()-r>Ol&&await i.removeEntry(e,{recursive:!0}).catch(()=>{})}}function eu(i,t){for(const e of Object.keys(t))e in i||console.warn(`[Kiln] Brush has no option "${e}"`);return{...i,...t}}async function iu(i,t,e,r){const s=r.onProgress??(()=>{});s(0,"Loading Brush\u2026");const{app:n,device:a}=await Gl(),c=await(await navigator.storage.getDirectory()).getDirectoryHandle($l,{create:!0});await tu(c);const u=`run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`,h=await c.getDirectoryHandle(u,{create:!0});let m=null,v=()=>{};try{const f=await Zl(i,h,t,e,r),x=Math.max(1,Math.round(r.iterations));m=n.startTrainingFromDirectory(h,async F=>eu(F,{"total-train-iters":x,"sh-degree":0,"render-mode":"mip","alpha-mode":"transparent","background-color":[0,0,0],"max-splats":r.maxSplats,"max-resolution":Math.max(e.width,e.height),"growth-stop-iter":Math.min(Number(F["growth-stop-iter"]??x),Math.floor(x*.6)),"eval-split-every":null,"eval-every":x+1,"export-every":x+1}));let S=()=>{};const B=new Promise((F,V)=>{S=V});B.catch(()=>{});const _=F=>S(new Error(`Brush GPU error: ${F.error.message}`)),E=F=>{const V="reason"in F?F.reason:F.error;V instanceof WebAssembly.RuntimeError&&(Wr=!0,S(new Error(`Brush crashed: ${V.message} (see the console)`)))};a.addEventListener("uncapturederror",_),addEventListener("error",E),addEventListener("unhandledrejection",E),v=()=>{a.removeEventListener("uncapturederror",_),removeEventListener("error",E),removeEventListener("unhandledrejection",E)};const U=Math.max(1,Math.min(50,Math.floor(x/100)));let $=0,N=t.count;for(;;){Di(r.signal);const F=await Promise.race([m.trainSteps(U),B]);if(F.length===0)break;for(const V of F)V.iter!==void 0&&($=V.iter),V.numSplats!==void 0&&(N=V.numSplats),V.text&&console.warn(`[Kiln] Brush: ${V.text}`),V.free();if(s(.1+.9*Math.min($,x)/x,`Training with Brush ${Math.min($,x)}/${x} \xB7 ${N.toLocaleString()} Gaussians`,N),$>=x)break}const{params:W,count:I}=await Ql(a,m,f);return Br(W,I,{worldScale:t.worldScale,worldUnit:t.worldUnit})}finally{v(),Wr||(m==null||m.free()),await c.removeEntry(u,{recursive:!0}).catch(()=>{})}}const Nt=16,fe=0,Ot=1,yt=4,re=10,Yr=13,Hr=14,jr=15,li=class li{constructor(t,e,r=!0){this.params=e,this.f16=ir(),this.weightLuts=new Map,this.occupiedVoxels=0,this.dims=t.dims;const s=t.dims0??t.dims,n=t.dims0?t.lodScale??1:1;this.h=[t.normalizedSize[0]/s[0]*n,t.normalizedSize[1]/s[1]*n,t.normalizedSize[2]/s[2]*n],this.nsize=t.normalizedSize,this.origin=[-t.normalizedSize[0]/2,-t.normalizedSize[1]/2,-t.normalizedSize[2]/2],this.grid1=[Math.ceil(t.dims[0]/2),Math.ceil(t.dims[1]/2),Math.ceil(t.dims[2]/2)],this.nodes1=new Float32Array(r?this.grid1[0]*this.grid1[1]*this.grid1[2]*Nt:0)}takeNodes(){const t=this.nodes1;return this.nodes1=new Float32Array(0),t}setNodes(t,e){this.nodes1=t,this.occupiedVoxels=e}addBrick(t,e,r,s){const n=this.classifyBrick(t,e,r,s);n&&this.addBlock(t,e,r,n.block,n.occupied)}addBlock(t,e,r,s,n){const a=li.BLOCK,[c,u,h]=this.grid1,m=this.nodes1;for(let v=0;v<a;v++){const f=r*a+v;if(f>=h)break;for(let x=0;x<a;x++){const S=e*a+x;if(S>=u)break;const B=t*a,_=Math.min(a,c-B);if(_<=0)continue;const E=(v*a+x)*a*Nt,U=((f*u+S)*c+B)*Nt;m.set(s.subarray(E,E+_*Nt),U)}}this.occupiedVoxels+=n}static estimateBytes(t){return Math.ceil(t[0]/2)*Math.ceil(t[1]/2)*Math.ceil(t[2]/2)*Nt*4*1.15}classifyBrick(t,e,r,s){const n=this.params,a=Math.min(ge,Math.max(1,n.numChannels)),c=a>1,u=new Float32Array(ge),h=new Float32Array(ge),m=[];for(let tt=0;tt<a;tt++){const J=Math.max(1e-4,n.channelWindowWidth[tt]??1);u[tt]=(n.channelWindowCenter[tt]??.5)-J*.5,h[tt]=1/J,(!c||(n.channelColors[tt*4+3]??0)>0)&&s[tt]&&m.push(tt)}if(m.length===0)return null;const v=li.BLOCK,f=new Float32Array(v*v*v*Nt);let x=0;const S=n.densityScale*n.maxDim0*.5,[B,_,E]=this.dims,[U,$,N]=this.h,W=U*$*N,I=n.tf,F=m.map(tt=>s[tt]),V=m.map((tt,J)=>c?this.weightLut(F[J],`${tt}`,u[tt],h[tt]):this.weightLut(F[J],"single",n.windowCenter-n.windowWidth/2,1/Math.max(.001,n.windowWidth))),O=(tt,J)=>n.channelColors[tt*4+J]??(J===3?1:0),X=m.map(tt=>O(tt,0)),at=m.map(tt=>O(tt,1)),st=m.map(tt=>O(tt,2)),Y=m.map(tt=>O(tt,3)),q=m.length,[G,Q,Z]=[0,1,2].map(tt=>n.clipMin[tt]??0),[ot,bt,et]=[0,1,2].map(tt=>n.clipMax[tt]??1);for(let tt=0;tt<At;tt++){const J=r*At+tt;if(J>=E)break;const dt=(J+.5)*N/this.nsize[2];if(!(dt<Z||dt>et))for(let ct=0;ct<At;ct++){const ft=e*At+ct;if(ft>=_)break;const mt=(ft+.5)*$/this.nsize[1];if(!(mt<Q||mt>bt))for(let D=0;D<At;D++){const H=t*At+D;if(H>=B)break;const A=(H+.5)*U/this.nsize[0];if(A<G||A>ot)continue;const l=((tt+1)*Ct+(ct+1))*Ct+(D+1);let y=0,w=0,k=0,z=0;if(c){for(let d=0;d<q;d++){const b=V[d][F[d][l]];if(b<=0)continue;const P=Y[d];y+=b*X[d]*P,w+=b*at[d]*P,k+=b*st[d]*P,b>z&&(z=b)}if(z<=.01)continue;y/=z,w/=z,k/=z}else{const d=V[0][F[0][l]];if(d<=.01)continue;if(I){const b=Math.min(255,Math.max(0,d*255)),P=Math.floor(b),C=Math.min(255,P+1),R=b-P;y=I[P*4]*(1-R)+I[C*4]*R,w=I[P*4+1]*(1-R)+I[C*4+1]*R,k=I[P*4+2]*(1-R)+I[C*4+2]*R,z=I[P*4+3]*(1-R)+I[C*4+3]*R}else y=w=k=d,z=d;if(z<=0)continue}const L=z*S,T=L*W,o=((H&1)-.5)*U,M=((ft&1)-.5)*$,g=((J&1)-.5)*N,p=(((tt>>1)*v+(ct>>1))*v+(D>>1))*Nt;f[p+fe]=f[p+fe]+T,f[p+Ot]=f[p+Ot]+T*o,f[p+Ot+1]=f[p+Ot+1]+T*M,f[p+Ot+2]=f[p+Ot+2]+T*g,f[p+yt]=f[p+yt]+T*o*o,f[p+yt+1]=f[p+yt+1]+T*M*M,f[p+yt+2]=f[p+yt+2]+T*g*g,f[p+yt+3]=f[p+yt+3]+T*o*M,f[p+yt+4]=f[p+yt+4]+T*o*g,f[p+yt+5]=f[p+yt+5]+T*M*g,f[p+re]=f[p+re]+T*y,f[p+re+1]=f[p+re+1]+T*w,f[p+re+2]=f[p+re+2]+T*k,f[p+Yr]=f[p+Yr]+T*(y*y+w*w+k*k),f[p+Hr]=f[p+Hr]+1,f[p+jr]=f[p+jr]+T*L,x++}}}return x>0?{block:f,occupied:x}:null}weightLut(t,e,r,s){const n=t instanceof Uint8Array,a=`${e}:${n?8:16}`;let c=this.weightLuts.get(a);if(c)return c;const u=this.params,h=1/Math.max(1e-4,u.floatMax-u.floatMin);c=new Float64Array(n?256:65536);for(let m=0;m<c.length;m++){const v=n?m/255:this.f16[m],f=Math.min(1,Math.max(0,(v-u.floatMin)*h));c[m]=Math.min(1,Math.max(0,(f-r)*s))}return this.weightLuts.set(a,c),c}buildLevels(){const t=[{grid:this.grid1,nodes:this.nodes1,size:2}];for(let e=1;e<3;e++){const r=t[e-1],s=[Math.ceil(r.grid[0]/2),Math.ceil(r.grid[1]/2),Math.ceil(r.grid[2]/2)],n=new Float32Array(s[0]*s[1]*s[2]*Nt),a=r.size;for(let c=0;c<r.grid[2];c++)for(let u=0;u<r.grid[1];u++)for(let h=0;h<r.grid[0];h++){const m=((c*r.grid[1]+u)*r.grid[0]+h)*Nt,v=r.nodes[m+fe];if(v<=0)continue;const f=(((c>>1)*s[1]+(u>>1))*s[0]+(h>>1))*Nt,x=((h&1)-.5)*a*this.h[0],S=((u&1)-.5)*a*this.h[1],B=((c&1)-.5)*a*this.h[2],_=r.nodes[m+Ot],E=r.nodes[m+Ot+1],U=r.nodes[m+Ot+2];n[f+fe]=n[f+fe]+v,n[f+Ot]=n[f+Ot]+_+v*x,n[f+Ot+1]=n[f+Ot+1]+E+v*S,n[f+Ot+2]=n[f+Ot+2]+U+v*B,n[f+yt]=n[f+yt]+r.nodes[m+yt]+2*_*x+v*x*x,n[f+yt+1]=n[f+yt+1]+r.nodes[m+yt+1]+2*E*S+v*S*S,n[f+yt+2]=n[f+yt+2]+r.nodes[m+yt+2]+2*U*B+v*B*B,n[f+yt+3]=n[f+yt+3]+r.nodes[m+yt+3]+_*S+E*x+v*x*S,n[f+yt+4]=n[f+yt+4]+r.nodes[m+yt+4]+_*B+U*x+v*x*B,n[f+yt+5]=n[f+yt+5]+r.nodes[m+yt+5]+E*B+U*S+v*S*B;for(let $=re;$<Nt;$++)n[f+$]=n[f+$]+r.nodes[m+$]}t.push({grid:s,nodes:n,size:a*2})}return t}finish(t={}){const e=Math.max(1,t.targetCount??1e6),r=t.emptyWeight??.5,s=t.densityWeight??.25,n=t.sizeWeight??.002,a=t.minOpacity??.004,c=this.buildLevels(),u=this.h[0]*this.h[1]*this.h[2],h=c.map(({nodes:E,size:U},$)=>{if($===0)return null;const N=E.length/Nt,W=new Float32Array(N),I=U*U*U;for(let F=0;F<N;F++){const V=F*Nt,O=E[V+fe];if(O<=0)continue;const X=E[V+re]/O,at=E[V+re+1]/O,st=E[V+re+2]/O,Y=Math.max(0,E[V+Yr]/O-(X*X+at*at+st*st)),q=E[V+Hr],G=1-q/I,Q=E[V+jr]/O,Z=O/(q*u),ot=Math.max(0,Q/Math.max(1e-12,Z)-1);W[F]=O*(Y+r*G+s*ot+n*U)}return W}),m=su(c,h[1],h[2],e),v=[],f=(E,U,$,N)=>{const W=c[E];if(U>=W.grid[0]||$>=W.grid[1]||N>=W.grid[2])return;const I=(N*W.grid[1]+$)*W.grid[0]+U;if(!(W.nodes[I*Nt+fe]<=0)){if(E>0&&h[E][I]>m){for(let F=0;F<8;F++)f(E-1,U*2+(F&1),$*2+(F>>1&1),N*2+(F>>2));return}v.push([E,I])}},x=c[2];for(let E=0;E<x.grid[2];E++)for(let U=0;U<x.grid[1];U++)for(let $=0;$<x.grid[0];$++)f(2,$,U,E);const S=zi(v.length);let B=0;const _=[this.h[0]**2/4,this.h[1]**2/4,this.h[2]**2/4];for(const[E,U]of v){const $=c[E],N=U*Nt,W=$.nodes,I=W[N+fe],F=U%$.grid[0],V=Math.floor(U/$.grid[0])%$.grid[1],O=Math.floor(U/($.grid[0]*$.grid[1])),X=this.origin[0]+(F+.5)*$.size*this.h[0],at=this.origin[1]+(V+.5)*$.size*this.h[1],st=this.origin[2]+(O+.5)*$.size*this.h[2],Y=W[N+Ot]/I,q=W[N+Ot+1]/I,G=W[N+Ot+2]/I,Q=[W[N+yt]/I-Y*Y+_[0],W[N+yt+3]/I-Y*q,W[N+yt+4]/I-Y*G,W[N+yt+3]/I-Y*q,W[N+yt+1]/I-q*q+_[1],W[N+yt+5]/I-q*G,W[N+yt+4]/I-Y*G,W[N+yt+5]/I-q*G,W[N+yt+2]/I-G*G+_[2]],{values:Z,vectors:ot}=nu(Q),bt=Math.max(Z[0],1e-12),et=Math.max(Z[1],1e-12),tt=Math.max(Z[2],1e-12),J=I/(2*Math.PI*Math.cbrt(bt*et*tt)),dt=Math.min(.98,1-Math.exp(-J));if(dt<a)continue;const ct=au(ot),ft=mt=>Math.max(.002,mt);kc(S,B++,{x:X+Y,y:at+q,z:st+G,sx:Math.sqrt(bt),sy:Math.sqrt(et),sz:Math.sqrt(tt),qw:ct[0],qx:ct[1],qy:ct[2],qz:ct[3],r:ft(W[N+re]/I),g:ft(W[N+re+1]/I),b:ft(W[N+re+2]/I),opacity:dt})}return S.count=B,S.params=S.params.subarray(0,B*16),S}};li.BLOCK=At/2;let Oi=li;const Yn=new Float32Array(1),ru=new Uint32Array(Yn.buffer),$i=2139095040;function su(i,t,e,r){const[s,n,a]=i,c=(I,F)=>I.nodes[F*Nt+fe]>0,u=(I,F,V)=>{const[O,X,at]=I.grid,[st,Y]=F.grid;let q=0;for(let G=0;G<at;G++)for(let Q=0;Q<X;Q++){const Z=((G>>1)*Y+(Q>>1))*st;for(let ot=0;ot<O;ot++,q++)c(I,q)&&V(q,Z+(ot>>1))}},h=new Uint8Array(t.length),m=new Uint8Array(e.length);u(s,n,(I,F)=>{h[F]=h[F]+1}),u(n,a,(I,F)=>{m[F]=m[F]+1});const v=new Uint32Array(t.buffer,t.byteOffset,t.length),f=new Uint32Array(e.buffer,e.byteOffset,e.length),x=[];let S=0,B=0,_=0;const E=(I,F)=>{F<=0||I===0||I>$i||(x.push(I*8+F),B+=F)};for(let I=0;I<e.length;I++)c(a,I)&&(S++,f[I]<=$i&&(_=Math.max(_,f[I])),E(f[I],m[I]-1));if(u(n,a,(I,F)=>{const V=v[I],O=f[F];V<=$i&&(_=Math.max(_,V)),O<=$i&&E(Math.min(V,O),h[I]-1)}),S+B<=r)return 0;const U=Float64Array.from(x).sort(),$=I=>(ru[0]=I,Yn[0]);let N=$(_),W=S;for(let I=U.length-1;I>=0&&W<=r;){const F=Math.floor(U[I]/8);for(N=$(F);I>=0&&Math.floor(U[I]/8)===F;I--)W+=U[I]%8}return N}function nu(i){const t=i.slice(),e=[1,0,0,0,1,0,0,0,1];for(let r=0;r<12&&!(t[1]**2+t[2]**2+t[5]**2<9999999999999999e-46);r++)for(const[s,n]of[[0,1],[0,2],[1,2]]){const a=t[s*3+n];if(Math.abs(a)<9999999999999999e-46)continue;const c=t[s*3+s],u=(t[n*3+n]-c)/(2*a),h=Math.sign(u||1)/(Math.abs(u)+Math.sqrt(u*u+1)),m=1/Math.sqrt(h*h+1),v=h*m;for(let f=0;f<3;f++){const x=t[f*3+s],S=t[f*3+n];t[f*3+s]=m*x-v*S,t[f*3+n]=v*x+m*S}for(let f=0;f<3;f++){const x=t[s*3+f],S=t[n*3+f];t[s*3+f]=m*x-v*S,t[n*3+f]=v*x+m*S}for(let f=0;f<3;f++){const x=e[f*3+s],S=e[f*3+n];e[f*3+s]=m*x-v*S,e[f*3+n]=v*x+m*S}}return e[0]*(e[4]*e[8]-e[5]*e[7])-e[1]*(e[3]*e[8]-e[5]*e[6])+e[2]*(e[3]*e[7]-e[4]*e[6])<0&&(e[2]=-e[2],e[5]=-e[5],e[8]=-e[8]),{values:[t[0],t[4],t[8]],vectors:e}}function au(i){const[t,e,r,s,n,a,c,u,h]=i,m=t+n+h;let v,f,x,S;if(m>0){const _=Math.sqrt(m+1)*2;v=.25*_,f=(u-a)/_,x=(r-c)/_,S=(s-e)/_}else if(t>n&&t>h){const _=Math.sqrt(1+t-n-h)*2;v=(u-a)/_,f=.25*_,x=(e+s)/_,S=(r+c)/_}else if(n>h){const _=Math.sqrt(1+n-t-h)*2;v=(r-c)/_,f=(e+s)/_,x=.25*_,S=(a+u)/_}else{const _=Math.sqrt(1+h-t-n)*2;v=(s-e)/_,f=(r+c)/_,x=(a+u)/_,S=.25*_}const B=Math.hypot(v,f,x,S)||1;return[v/B,f/B,x/B,S/B]}const Hn='const Tt=64,Wt=66,Gt=6,qt=new Float32Array(1);new Uint32Array(qt.buffer);function Bt(L){const t=L>>15&1,n=L>>10&31,o=L&1023;return n===0?(t?-1:1)*2**-14*(o/1024):n===31?o?NaN:t?-1/0:1/0:(t?-1:1)*2**(n-15)*(1+o/1024)}let ht=null;function vt(){if(!ht){ht=new Float32Array(65536);for(let L=0;L<65536;L++)ht[L]=Bt(L)}return ht}const St=16,Mt=0,yt=3,ft=6,pt=10,Et=13;function gt(L){return Math.log(Math.max(1e-4,L))}function Ft(L){const t=Math.min(.999999,Math.max(1e-6,L));return Math.log(t/(1-t))}function Ot(L){return{count:L,params:new Float32Array(L*St)}}function Nt(L,t,n){const o=L.params,a=t*St;o[a+Mt]=n.x,o[a+Mt+1]=n.y,o[a+Mt+2]=n.z,o[a+yt]=Math.log(Math.max(1e-7,n.sx)),o[a+yt+1]=Math.log(Math.max(1e-7,n.sy)),o[a+yt+2]=Math.log(Math.max(1e-7,n.sz)),o[a+ft]=n.qw,o[a+ft+1]=n.qx,o[a+ft+2]=n.qy,o[a+ft+3]=n.qz,o[a+pt]=gt(n.r),o[a+pt+1]=gt(n.g),o[a+pt+2]=gt(n.b),o[a+Et]=Ft(n.opacity)}const B=16,H=0,k=1,M=4,R=10,xt=13,At=14,wt=15;class ct{constructor(t,n,o=!0){this.params=n,this.f16=vt(),this.weightLuts=new Map,this.occupiedVoxels=0,this.dims=t.dims;const a=t.dims0??t.dims,e=t.dims0?t.lodScale??1:1;this.h=[t.normalizedSize[0]/a[0]*e,t.normalizedSize[1]/a[1]*e,t.normalizedSize[2]/a[2]*e],this.nsize=t.normalizedSize,this.origin=[-t.normalizedSize[0]/2,-t.normalizedSize[1]/2,-t.normalizedSize[2]/2],this.grid1=[Math.ceil(t.dims[0]/2),Math.ceil(t.dims[1]/2),Math.ceil(t.dims[2]/2)],this.nodes1=new Float32Array(o?this.grid1[0]*this.grid1[1]*this.grid1[2]*B:0)}static{this.BLOCK=64/2}takeNodes(){const t=this.nodes1;return this.nodes1=new Float32Array(0),t}setNodes(t,n){this.nodes1=t,this.occupiedVoxels=n}addBrick(t,n,o,a){const e=this.classifyBrick(t,n,o,a);e&&this.addBlock(t,n,o,e.block,e.occupied)}addBlock(t,n,o,a,e){const d=ct.BLOCK,[l,I,C]=this.grid1,m=this.nodes1;for(let h=0;h<d;h++){const s=o*d+h;if(s>=C)break;for(let u=0;u<d;u++){const p=n*d+u;if(p>=I)break;const r=t*d,i=Math.min(d,l-r);if(i<=0)continue;const f=(h*d+u)*d*B,x=((s*I+p)*l+r)*B;m.set(a.subarray(f,f+i*B),x)}}this.occupiedVoxels+=e}static estimateBytes(t){return Math.ceil(t[0]/2)*Math.ceil(t[1]/2)*Math.ceil(t[2]/2)*B*4*1.15}classifyBrick(t,n,o,a){const e=this.params,d=Math.min(6,Math.max(1,e.numChannels)),l=d>1,I=new Float32Array(6),C=new Float32Array(6),m=[];for(let y=0;y<d;y++){const F=Math.max(1e-4,e.channelWindowWidth[y]??1);I[y]=(e.channelWindowCenter[y]??.5)-F*.5,C[y]=1/F,(!l||(e.channelColors[y*4+3]??0)>0)&&a[y]&&m.push(y)}if(m.length===0)return null;const h=ct.BLOCK,s=new Float32Array(h*h*h*B);let u=0;const p=e.densityScale*e.maxDim0*.5,[r,i,f]=this.dims,[x,A,_]=this.h,z=x*A*_,c=e.tf,g=m.map(y=>a[y]),b=m.map((y,F)=>l?this.weightLut(g[F],`${y}`,I[y],C[y]):this.weightLut(g[F],"single",e.windowCenter-e.windowWidth/2,1/Math.max(.001,e.windowWidth))),S=(y,F)=>e.channelColors[y*4+F]??(F===3?1:0),X=m.map(y=>S(y,0)),Y=m.map(y=>S(y,1)),V=m.map(y=>S(y,2)),O=m.map(y=>S(y,3)),q=m.length,[v,T,W]=[0,1,2].map(y=>e.clipMin[y]??0),[G,it,at]=[0,1,2].map(y=>e.clipMax[y]??1);for(let y=0;y<64;y++){const F=o*64+y;if(F>=f)break;const tt=(F+.5)*_/this.nsize[2];if(!(tt<W||tt>at))for(let K=0;K<64;K++){const Q=n*64+K;if(Q>=i)break;const rt=(Q+.5)*A/this.nsize[1];if(!(rt<T||rt>it))for(let nt=0;nt<64;nt++){const ut=t*64+nt;if(ut>=r)break;const It=(ut+.5)*x/this.nsize[0];if(It<v||It>G)continue;const Ct=((y+1)*66+(K+1))*66+(nt+1);let $=0,j=0,J=0,Z=0;if(l){for(let N=0;N<q;N++){const U=b[N][g[N][Ct]];if(U<=0)continue;const P=O[N];$+=U*X[N]*P,j+=U*Y[N]*P,J+=U*V[N]*P,U>Z&&(Z=U)}if(Z<=.01)continue;$/=Z,j/=Z,J/=Z}else{const N=b[0][g[0][Ct]];if(N<=.01)continue;if(c){const U=Math.min(255,Math.max(0,N*255)),P=Math.floor(U),lt=Math.min(255,P+1),D=U-P;$=c[P*4]*(1-D)+c[lt*4]*D,j=c[P*4+1]*(1-D)+c[lt*4+1]*D,J=c[P*4+2]*(1-D)+c[lt*4+2]*D,Z=c[P*4+3]*(1-D)+c[lt*4+3]*D}else $=j=J=N,Z=N;if(Z<=0)continue}const Lt=Z*p,E=Lt*z,st=((ut&1)-.5)*x,ot=((Q&1)-.5)*A,et=((F&1)-.5)*_,w=(((y>>1)*h+(K>>1))*h+(nt>>1))*B;s[w+H]=s[w+H]+E,s[w+k]=s[w+k]+E*st,s[w+k+1]=s[w+k+1]+E*ot,s[w+k+2]=s[w+k+2]+E*et,s[w+M]=s[w+M]+E*st*st,s[w+M+1]=s[w+M+1]+E*ot*ot,s[w+M+2]=s[w+M+2]+E*et*et,s[w+M+3]=s[w+M+3]+E*st*ot,s[w+M+4]=s[w+M+4]+E*st*et,s[w+M+5]=s[w+M+5]+E*ot*et,s[w+R]=s[w+R]+E*$,s[w+R+1]=s[w+R+1]+E*j,s[w+R+2]=s[w+R+2]+E*J,s[w+xt]=s[w+xt]+E*($*$+j*j+J*J),s[w+At]=s[w+At]+1,s[w+wt]=s[w+wt]+E*Lt,u++}}}return u>0?{block:s,occupied:u}:null}weightLut(t,n,o,a){const e=t instanceof Uint8Array,d=`${n}:${e?8:16}`;let l=this.weightLuts.get(d);if(l)return l;const I=this.params,C=1/Math.max(1e-4,I.floatMax-I.floatMin);l=new Float64Array(e?256:65536);for(let m=0;m<l.length;m++){const h=e?m/255:this.f16[m],s=Math.min(1,Math.max(0,(h-I.floatMin)*C));l[m]=Math.min(1,Math.max(0,(s-o)*a))}return this.weightLuts.set(d,l),l}buildLevels(){const t=[{grid:this.grid1,nodes:this.nodes1,size:2}];for(let n=1;n<3;n++){const o=t[n-1],a=[Math.ceil(o.grid[0]/2),Math.ceil(o.grid[1]/2),Math.ceil(o.grid[2]/2)],e=new Float32Array(a[0]*a[1]*a[2]*B),d=o.size;for(let l=0;l<o.grid[2];l++)for(let I=0;I<o.grid[1];I++)for(let C=0;C<o.grid[0];C++){const m=((l*o.grid[1]+I)*o.grid[0]+C)*B,h=o.nodes[m+H];if(h<=0)continue;const s=(((l>>1)*a[1]+(I>>1))*a[0]+(C>>1))*B,u=((C&1)-.5)*d*this.h[0],p=((I&1)-.5)*d*this.h[1],r=((l&1)-.5)*d*this.h[2],i=o.nodes[m+k],f=o.nodes[m+k+1],x=o.nodes[m+k+2];e[s+H]=e[s+H]+h,e[s+k]=e[s+k]+i+h*u,e[s+k+1]=e[s+k+1]+f+h*p,e[s+k+2]=e[s+k+2]+x+h*r,e[s+M]=e[s+M]+o.nodes[m+M]+2*i*u+h*u*u,e[s+M+1]=e[s+M+1]+o.nodes[m+M+1]+2*f*p+h*p*p,e[s+M+2]=e[s+M+2]+o.nodes[m+M+2]+2*x*r+h*r*r,e[s+M+3]=e[s+M+3]+o.nodes[m+M+3]+i*p+f*u+h*u*p,e[s+M+4]=e[s+M+4]+o.nodes[m+M+4]+i*r+x*u+h*u*r,e[s+M+5]=e[s+M+5]+o.nodes[m+M+5]+f*r+x*p+h*p*r;for(let A=R;A<B;A++)e[s+A]=e[s+A]+o.nodes[m+A]}t.push({grid:a,nodes:e,size:d*2})}return t}finish(t={}){const n=Math.max(1,t.targetCount??1e6),o=t.emptyWeight??.5,a=t.densityWeight??.25,e=t.sizeWeight??.002,d=t.minOpacity??.004,l=this.buildLevels(),I=this.h[0]*this.h[1]*this.h[2],C=l.map(({nodes:f,size:x},A)=>{if(A===0)return null;const _=f.length/B,z=new Float32Array(_),c=x*x*x;for(let g=0;g<_;g++){const b=g*B,S=f[b+H];if(S<=0)continue;const X=f[b+R]/S,Y=f[b+R+1]/S,V=f[b+R+2]/S,O=Math.max(0,f[b+xt]/S-(X*X+Y*Y+V*V)),q=f[b+At],v=1-q/c,T=f[b+wt]/S,W=S/(q*I),G=Math.max(0,T/Math.max(1e-12,W)-1);z[g]=S*(O+o*v+a*G+e*x)}return z}),m=Kt(l,C[1],C[2],n),h=[],s=(f,x,A,_)=>{const z=l[f];if(x>=z.grid[0]||A>=z.grid[1]||_>=z.grid[2])return;const c=(_*z.grid[1]+A)*z.grid[0]+x;if(!(z.nodes[c*B+H]<=0)){if(f>0&&C[f][c]>m){for(let g=0;g<8;g++)s(f-1,x*2+(g&1),A*2+(g>>1&1),_*2+(g>>2));return}h.push([f,c])}},u=l[2];for(let f=0;f<u.grid[2];f++)for(let x=0;x<u.grid[1];x++)for(let A=0;A<u.grid[0];A++)s(2,A,x,f);const p=Ot(h.length);let r=0;const i=[this.h[0]**2/4,this.h[1]**2/4,this.h[2]**2/4];for(const[f,x]of h){const A=l[f],_=x*B,z=A.nodes,c=z[_+H],g=x%A.grid[0],b=Math.floor(x/A.grid[0])%A.grid[1],S=Math.floor(x/(A.grid[0]*A.grid[1])),X=this.origin[0]+(g+.5)*A.size*this.h[0],Y=this.origin[1]+(b+.5)*A.size*this.h[1],V=this.origin[2]+(S+.5)*A.size*this.h[2],O=z[_+k]/c,q=z[_+k+1]/c,v=z[_+k+2]/c,T=[z[_+M]/c-O*O+i[0],z[_+M+3]/c-O*q,z[_+M+4]/c-O*v,z[_+M+3]/c-O*q,z[_+M+1]/c-q*q+i[1],z[_+M+5]/c-q*v,z[_+M+4]/c-O*v,z[_+M+5]/c-q*v,z[_+M+2]/c-v*v+i[2]],{values:W,vectors:G}=Zt(T),it=Math.max(W[0],1e-12),at=Math.max(W[1],1e-12),y=Math.max(W[2],1e-12),F=c/(2*Math.PI*Math.cbrt(it*at*y)),tt=Math.min(.98,1-Math.exp(-F));if(tt<d)continue;const K=Pt(G),Q=rt=>Math.max(.002,rt);Nt(p,r++,{x:X+O,y:Y+q,z:V+v,sx:Math.sqrt(it),sy:Math.sqrt(at),sz:Math.sqrt(y),qw:K[0],qx:K[1],qy:K[2],qz:K[3],r:Q(z[_+R]/c),g:Q(z[_+R+1]/c),b:Q(z[_+R+2]/c),opacity:tt})}return p.count=r,p.params=p.params.subarray(0,r*16),p}}const bt=new Float32Array(1),Rt=new Uint32Array(bt.buffer),dt=2139095040;function Kt(L,t,n,o){const[a,e,d]=L,l=(c,g)=>c.nodes[g*B+H]>0,I=(c,g,b)=>{const[S,X,Y]=c.grid,[V,O]=g.grid;let q=0;for(let v=0;v<Y;v++)for(let T=0;T<X;T++){const W=((v>>1)*O+(T>>1))*V;for(let G=0;G<S;G++,q++)l(c,q)&&b(q,W+(G>>1))}},C=new Uint8Array(t.length),m=new Uint8Array(n.length);I(a,e,(c,g)=>{C[g]=C[g]+1}),I(e,d,(c,g)=>{m[g]=m[g]+1});const h=new Uint32Array(t.buffer,t.byteOffset,t.length),s=new Uint32Array(n.buffer,n.byteOffset,n.length),u=[];let p=0,r=0,i=0;const f=(c,g)=>{g<=0||c===0||c>dt||(u.push(c*8+g),r+=g)};for(let c=0;c<n.length;c++)l(d,c)&&(p++,s[c]<=dt&&(i=Math.max(i,s[c])),f(s[c],m[c]-1));if(I(e,d,(c,g)=>{const b=h[c],S=s[g];b<=dt&&(i=Math.max(i,b)),S<=dt&&f(Math.min(b,S),C[c]-1)}),p+r<=o)return 0;const x=Float64Array.from(u).sort(),A=c=>(Rt[0]=c,bt[0]);let _=A(i),z=p;for(let c=x.length-1;c>=0&&z<=o;){const g=Math.floor(x[c]/8);for(_=A(g);c>=0&&Math.floor(x[c]/8)===g;c--)z+=x[c]%8}return _}function Zt(L){const t=L.slice(),n=[1,0,0,0,1,0,0,0,1];for(let a=0;a<12&&!(t[1]**2+t[2]**2+t[5]**2<1e-30);a++)for(const[d,l]of[[0,1],[0,2],[1,2]]){const I=t[d*3+l];if(Math.abs(I)<1e-30)continue;const C=t[d*3+d],h=(t[l*3+l]-C)/(2*I),s=Math.sign(h||1)/(Math.abs(h)+Math.sqrt(h*h+1)),u=1/Math.sqrt(s*s+1),p=s*u;for(let r=0;r<3;r++){const i=t[r*3+d],f=t[r*3+l];t[r*3+d]=u*i-p*f,t[r*3+l]=p*i+u*f}for(let r=0;r<3;r++){const i=t[d*3+r],f=t[l*3+r];t[d*3+r]=u*i-p*f,t[l*3+r]=p*i+u*f}for(let r=0;r<3;r++){const i=n[r*3+d],f=n[r*3+l];n[r*3+d]=u*i-p*f,n[r*3+l]=p*i+u*f}}return n[0]*(n[4]*n[8]-n[5]*n[7])-n[1]*(n[3]*n[8]-n[5]*n[6])+n[2]*(n[3]*n[7]-n[4]*n[6])<0&&(n[2]=-n[2],n[5]=-n[5],n[8]=-n[8]),{values:[t[0],t[4],t[8]],vectors:n}}function Pt(L){const[t,n,o,a,e,d,l,I,C]=L,m=t+e+C;let h,s,u,p;if(m>0){const i=Math.sqrt(m+1)*2;h=.25*i,s=(I-d)/i,u=(o-l)/i,p=(a-n)/i}else if(t>e&&t>C){const i=Math.sqrt(1+t-e-C)*2;h=(I-d)/i,s=.25*i,u=(n+a)/i,p=(o+l)/i}else if(e>C){const i=Math.sqrt(1+e-t-C)*2;h=(o-l)/i,s=(n+a)/i,u=.25*i,p=(d+I)/i}else{const i=Math.sqrt(1+C-t-e)*2;h=(a-n)/i,s=(o+l)/i,u=(d+I)/i,p=.25*i}const r=Math.hypot(h,s,u,p)||1;return[h/r,s/r,u/r,p/r]}let zt=null,_t=null,kt=null;const mt=postMessage;self.onmessage=L=>{const t=L.data;try{if(t.type==="init")zt=t.grid,_t=t.params,kt=new ct(zt,_t,!1),mt({type:"ack",id:t.id});else if(t.type==="classify"){const n=kt.classifyBrick(t.bx,t.by,t.bz,t.channels);mt({type:"block",id:t.id,block:n?.block??null,occupied:n?.occupied??0},n?[n.block.buffer]:[])}else if(t.type==="finish"){const n=new ct(zt,_t,!1);n.setNodes(t.nodes,t.occupied);const o=n.finish(t.options);mt({type:"done",id:t.id,params:o.params,count:o.count},[o.params.buffer])}}catch(n){mt({type:"error",id:t.id,message:n instanceof Error?n.message:String(n)})}};\n',jn=typeof self<"u"&&self.Blob&&new Blob(["URL.revokeObjectURL(import.meta.url);",Hn],{type:"text/javascript;charset=utf-8"});function ou(i){let t;try{if(t=jn&&(self.URL||self.webkitURL).createObjectURL(jn),!t)throw"";const e=new Worker(t,{type:"module",name:i==null?void 0:i.name});return e.addEventListener("error",()=>{(self.URL||self.webkitURL).revokeObjectURL(t)}),e}catch{return new Worker("data:text/javascript;charset=utf-8,"+encodeURIComponent(Hn),{type:"module",name:i==null?void 0:i.name})}}function Xn(i=0){return i>0?new Promise(t=>setTimeout(t,i)):new Promise(t=>{const e=new MessageChannel;e.port1.onmessage=()=>t(),e.port2.postMessage(null)})}function cu(){return new ou}function lu(i){const t=i.renderer,e=new Float32Array(256*4);for(let r=0;r<256;r++){const[s,n,a,c]=i.transferFunction.sampleRgba(r/255);e.set([s,n,a,c],r*4)}return{numChannels:t.numChannels,channelColors:Array.from(t.channelColors),channelWindowCenter:Array.from(t.channelWindowCenter),channelWindowWidth:Array.from(t.channelWindowWidth),floatMin:t.floatMin,floatMax:t.floatMax,windowCenter:t.windowCenter,windowWidth:t.windowWidth,tf:e,densityScale:t.densityScale,maxDim0:Math.max(...i.config.dimensions),clipMin:Array.from(t.clipMin),clipMax:Array.from(t.clipMax)}}function uu(i,t){for(const e of[...i.levels].sort((r,s)=>r.lod-s.lod))if(Oi.estimateBytes(e.dimensions)<=t)return e.lod;return i.maxLod}function hu(i){const t=i.voxelSpacing??[1,1,1];return Math.max(i.dimensions[0]*t[0],i.dimensions[1]*t[1],i.dimensions[2]*t[2])}class du{constructor(){this.nextId=0,this.pending=new Map,this.worker=cu(),this.worker.onmessage=t=>{const e=t.data,r=this.pending.get(e.id);r&&(this.pending.delete(e.id),e.type==="error"?r.reject(new Error(e.message)):r.resolve(e))}}call(t,e=[]){const r=++this.nextId;return new Promise((s,n)=>{this.pending.set(r,{resolve:s,reject:n}),this.worker.postMessage({...t,id:r},e)})}terminate(){this.worker.terminate();for(const t of this.pending.values())t.reject(new Error("terminated"))}}const fu=5*60*1e3;let Ke=null,Kn;function mu(){clearTimeout(Kn);const i=Ke;if(Ke=null,i)return i;const t=Math.max(1,Math.min(6,(navigator.hardwareConcurrency||4)-2));return Array.from({length:t},()=>new du)}function pu(i){if(Ke){for(const t of i)t.terminate();return}Ke=i,Kn=setTimeout(()=>{for(const t of i)t.terminate();Ke=null},fu)}async function gu(i,t={}){const e=i.metadata,r=t.fitLod??uu(e,t.fitMemoryBytes??512*1024*1024),s=e.levels.find(f=>f.lod===r),n=t.onProgress??(()=>{}),a=i.config.dimensions,c=2**r,u={dims:s.dimensions,normalizedSize:i.config.normalizedSize,dims0:a,lodScale:c},h=lu(i),m=mu();let v=!1;try{await Promise.all(m.map(et=>et.call({type:"init",id:0,grid:u,params:h})));const f=new Oi(u,h),x=i.renderer.clipMin,S=i.renderer.clipMax,B=(et,tt)=>{const J=At*c/a[et];return[Math.max(0,Math.floor((x[et]??0)/J)),Math.min(tt-1,Math.ceil((S[et]??1)/J)-1)]},[_,E,U]=s.brickGrid,[$,N]=B(0,_),[W,I]=B(1,E),[F,V]=B(2,U),O=[];for(let et=F;et<=V;et++)for(let tt=W;tt<=I;tt++)for(let J=$;J<=N;J++)O.push([J,tt,et]);const X=i.renderer.numChannels,at=Array.from({length:X},(et,tt)=>X===1?!0:(i.renderer.channelColors[tt*4+3]??0)>0),st=i.config.emptyBrickThreshold;let Y=0,q=0,G=0;const Q=async()=>{for(;!v&&q<O.length;){const[et,tt,J]=O[q++];if(Di(t.signal),!await i.provider.isBrickEmpty(r,et,tt,J,st)){const dt=(await Promise.all(at.map((ft,mt)=>ft?i.provider.loadBrick(r,et,tt,J,mt,t.signal):null))).map(ft=>ft?ft.data.slice():null),ct=await m[G++%m.length].call({type:"classify",id:0,bx:et,by:tt,bz:J,channels:dt},dt.flatMap(ft=>ft?[ft.buffer]:[]));ct.type==="block"&&ct.block&&f.addBlock(et,tt,J,ct.block,ct.occupied)}Y++,n({stage:"fit",fraction:.9*Y/O.length,label:`Reading LOD ${r} bricks ${Y}/${O.length}`})}};await Promise.all(Array.from({length:12},Q)),n({stage:"fit",fraction:.92,label:"Fitting Gaussians\u2026"});const Z=f.takeNodes(),ot=await m[0].call({type:"finish",id:0,nodes:Z,occupied:f.occupiedVoxels,options:{targetCount:t.targetCount??1e6}},[Z.buffer]);if(ot.type!=="done")throw new Error("fit worker returned no result");const bt=Br(ot.params,ot.count,{worldScale:hu(e),worldUnit:"micron"});return n({stage:"fit",fraction:1,label:`Fitted ${ot.count.toLocaleString()} Gaussians from ${f.occupiedVoxels.toLocaleString()} voxels (LOD ${r})`,gaussians:ot.count}),bt}finally{v=!0,pu(m)}}function Xr(i){const t=[],e=Math.PI*(3-Math.sqrt(5));for(let r=0;r<i;r++){const s=1-(r+.5)/i*2,n=Math.sqrt(Math.max(0,1-s*s));t.push([Math.cos(e*r)*n,s,Math.sin(e*r)*n])}return t}function wu(i,t){const e=t.startsWith("-")?-1:1,r=t.replace("-",""),s=Math.PI/2-.02,n=c=>Math.max(-s,Math.min(s,c)),a=c=>Math.asin(Math.max(-1,Math.min(1,c)));return r==="x"?{rotX:n(a(i[0]*e)),rotY:Math.atan2(i[2],i[1])}:r==="z"?{rotX:n(a(i[2]*e)),rotY:Math.atan2(i[1],i[0])}:{rotX:n(a(i[1]*e)),rotY:Math.atan2(i[0],i[2])}}async function yu(i,t,e,r=12e4){const s=performance.now();let n=-1;for(i.forceUpdate(t,e);performance.now()-s<r;){i.update(t,e);const a=(i.getStats().pendingCount===0||i.isStalled)&&i.baseLodLoaded;if(a&&(n===-1||++n>=3))return;a||(n=0),await Xn(16)}}function Zn(i){let t=i>>>0;return()=>(t=t*1664525+1013904223>>>0,t/4294967296)}function bu(i){const t=Zn(i),e=t(),r=t()*2*Math.PI,s=t()*2*Math.PI,n=Math.sqrt(1-e),a=Math.sqrt(e);return xc(a*Math.cos(s),n*Math.sin(r),n*Math.cos(r),a*Math.sin(s))}function vu(i,t){const e=Math.max(4,Math.min(256,t.views??96)),{renderer:r,camera:s}=i,{lo:n,hi:a}=tr(i.config.normalizedSize,r.clipMin,r.clipMax),c=[(n[0]+a[0])/2,(n[1]+a[1])/2,(n[2]+a[2])/2],u=.5*Math.hypot(a[0]-n[0],a[1]-n[1],a[2]-n[2]),h=Math.PI/4,m=Math.min(9.5,u/Math.sin(h/2)*1.02),v=Math.max(u*1.05,m*.55),f=Math.floor(e*.3),x=Math.floor(e*.3),S=t.viewSeed??12345,B=t.viewSeed===void 0?null:bu(S),_=F=>B?[B[0]*F[0]+B[1]*F[1]+B[2]*F[2],B[3]*F[0]+B[4]*F[1]+B[5]*F[2],B[6]*F[0]+B[7]*F[1]+B[8]*F[2]]:F,E=Zn(S),U=[];for(const F of Xr(e-f-x))U.push({dir:_(F),dist:m,target:c});for(const F of Xr(f))U.push({dir:_(F),dist:v,target:c});const $=Math.max(.12,m*.32),N=Xr(x),W=[];for(let F=0;F<x;F++){const V=[n[0]+(.15+.7*E())*(a[0]-n[0]),n[1]+(.15+.7*E())*(a[1]-n[1]),n[2]+(.15+.7*E())*(a[2]-n[2])];W.push({dir:_(N[F*7%x]),dist:$,target:V})}const I=F=>{let V=0;const O=[0,1,2].map(X=>Math.min(1023,Math.max(0,Math.floor((F[X]-n[X])/Math.max(1e-9,a[X]-n[X])*1024))));for(let X=9;X>=0;X--)for(let at=0;at<3;at++)V=V*2+(O[at]>>X&1);return V};return W.sort((F,V)=>I(F.target)-I(V.target)),U.push(...W),U.map(({dir:F,dist:V,target:O})=>{const{rotX:X,rotY:at}=wu(F,s.getUpAxis());return[X,at,V,O[0],O[1],O[2]]})}function Jn(i,t={}){return Qn(i,[...vu(i,t),...t.extraViews??[]],t)}async function Qn(i,t,e={}){const{renderer:r,camera:s,canvas:n,device:a}=i,c=t.slice(0,a.limits.maxTextureArrayLayers),u=c.length,h=Math.max(64,e.resolution??640),m=Math.max(1,e.settleFrames??16),v=e.onProgress??(()=>{}),f={width:n.width,height:n.height,orbit:s.getOrbitState(),bg:Float32Array.from(r.background),early:r.earlyExitAlpha,wire:r.showWireframe,axis:r.showAxis,step:r.stepScale,accum:r.maxAccumFrames,depthCue:r.depthCue},x=a.createTexture({label:"splat:train-targets",size:[h,h,u],format:"rgba16float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.COPY_SRC}),S=[],B=a.createTexture({label:"splat:capture-offscreen",size:[h,h],format:navigator.gpu.getPreferredCanvasFormat(),usage:GPUTextureUsage.RENDER_ATTACHMENT}),_=B.createView();n.width=h,n.height=h,r.resize(h,h),r.prepareScale(1),r.activateScale(1),r.background.set([0,0,0,0]),r.earlyExitAlpha=.995,r.stepScale=1,r.depthCue=0,r.maxAccumFrames=Math.max(m,f.accum),r.showWireframe=!1,r.showAxis=!1;try{let E=0;for(const U of c){Di(e.signal),s.setOrbitState(U),r.resetAccumulation(),r.render(_,s),await yu(i.streaming,s,n),r.resetAccumulation();for(let N=0;N<m;N++)r.render(_,s),N%4===3&&await Xn();(typeof document>"u"||!document.hidden)&&r.render(i.presentView(),s);const $=a.createCommandEncoder();r.copyResultTo($,x,E),a.queue.submit([$.finish()]),S.push(zn(s,h,h)),E++,await a.queue.onSubmittedWorkDone(),v({stage:"capture",fraction:E/u,label:`Rendering training view ${E}/${u}`})}}finally{B.destroy(),n.width=f.width,n.height=f.height,r.resize(f.width,f.height),r.prepareScale(1),r.activateScale(1),r.resetAccumulation(),s.setOrbitState(f.orbit),r.background.set(f.bg),r.earlyExitAlpha=f.early,r.showWireframe=f.wire,r.showAxis=f.axis,r.stepScale=f.step,r.maxAccumFrames=f.accum,r.depthCue=f.depthCue}return{texture:x,cameras:S,width:h,height:h}}function xu(i,t,e,r={}){const s=Math.max(1,r.iterations??3e3);return iu(i.device,t,e,{iterations:s,maxSplats:Math.ceil((r.targetCount??t.count)*2),signal:r.signal,onProgress:(n,a,c)=>{var u;return(u=r.onProgress)==null?void 0:u.call(r,{stage:"train",fraction:n,label:a,gaussians:c})}})}async function Mu(i,t,e,r,s){const n=new Cn(i),{width:a,height:c}=r,u=a*c*16,h=Math.ceil(a*8/256)*256,m=h*c,v=vt(i,"splat:eval-readback",u+m+4,Ii),f=ir(),x=[s[0]??0,s[1]??0,s[2]??0],S=_=>{const E=new Uint32Array(_,u+m,1)[0];if(n.reserveIntersections(E))return null;const U=new Float32Array(_,0,a*c*4),$=new Uint16Array(_,u,m/2);let N=0;for(let I=0;I<c;I++)for(let F=0;F<a;F++){const V=(I*a+F)*4,O=I*h/2+F*4,X=U[V+3],at=f[$[O+3]];for(let st=0;st<3;st++){const Y=Math.min(1,U[V+st]+x[st]*(1-X)),q=Math.min(1,f[$[O+st]]+x[st]*(1-at));N+=(Y-q)*(Y-q)}}const W=N/(a*c*3);return 10*Math.log10(1/Math.max(1e-10,W))};let B=0;try{n.resize(a,c),n.setGaussians(t,e);for(let _=0;_<r.cameras.length;_++){const E=i.createCommandEncoder();n.encodeForward(E,r.cameras[_]),E.copyBufferToBuffer(n.image,0,v,0,u),E.copyTextureToBuffer({texture:r.texture,origin:[0,0,_]},{buffer:v,offset:u,bytesPerRow:h},[a,c,1]),n.copyIntersectionTotal(E,v,u+m),i.queue.submit([E.finish()]);const U=await He(v,S);U===null?_--:B+=U}}finally{n.destroy(),v.destroy()}return B/r.cameras.length}const Su=.04;function ku(i,t){const e=[0,1,2].sort((s,n)=>i[n]-i[s]),r=[1,1,1];for(const s of e.slice(0,Math.max(0,Math.min(3,t))))r[s]=2;return r}function Au(i,t={min:[0,0,0],max:[1,1,1]},e=Su){const r=(n,a)=>{const c=i[n],u=t.min[n],h=t.max[n],m=u+(h-u)*a/c,v=u+(h-u)*(a+1)/c;return{core:[a===0?-1/0:m,a===c-1?1/0:v],train:[Math.max(u,m-e),Math.min(h,v+e)]}},s=[];for(let n=0;n<i[2];n++)for(let a=0;a<i[1];a++)for(let c=0;c<i[0];c++){const u=r(0,c),h=r(1,a),m=r(2,n);s.push({core:{min:[u.core[0],h.core[0],m.core[0]],max:[u.core[1],h.core[1],m.core[1]]},train:{min:[u.train[0],h.train[0],m.train[0]],max:[u.train[1],h.train[1],m.train[1]]}})}return s}function Cu(i,t){const e=i.map(({params:a,count:c,core:u})=>{const h=u.min.map((f,x)=>(f-.5)*t[x]),m=u.max.map((f,x)=>(f-.5)*t[x]),v=[];for(let f=0;f<c;f++){const x=f*Tt;let S=!0;for(let B=0;B<3&&S;B++){const _=a[x+B];S=_>=h[B]&&_<m[B]}S&&v.push(f)}return v}),r=e.reduce((a,c)=>a+c.length,0),s=new Float32Array(r*Tt);let n=0;return i.forEach(({params:a},c)=>{for(const u of e[c]){for(let h=0;h<Tt;h++)s[n+h]=a[u*Tt+h];n+=Tt}}),{params:s,count:r}}const zu=256*1024*1024;class Pu{constructor(t=zu){this.cache=new Map,this.totalBytes=0,this.maxBytes=t}get(t){const e=this.cache.get(t);return e&&(this.cache.delete(t),this.cache.set(t,e)),e}put(t,e){const r=this.cache.get(t);for(r&&(this.totalBytes-=r.byteLength,this.cache.delete(t));this.totalBytes+e.byteLength>this.maxBytes&&this.cache.size>0;){const s=this.cache.keys().next().value,n=this.cache.get(s);this.totalBytes-=n.byteLength,this.cache.delete(s)}this.cache.set(t,e),this.totalBytes+=e.byteLength}delete(t){const e=this.cache.get(t);e&&(this.totalBytes-=e.byteLength,this.cache.delete(t))}clear(){this.cache.clear(),this.totalBytes=0}}const Iu=250,_u=8;function Bu(i,t,e){const r=[],s=[];for(const a of i)t.has(a.key)?r.push(a):s.push(a);s.sort((a,c)=>a.distance-c.distance);const n=Math.max(0,e-t.size);return s.length<=n?r.length===0?s:r.concat(s):r.concat(s.slice(0,n))}class Lu{constructor(t,e,r,s,n,a){var u;this.loadedBricks=new Map,this.pinnedBricks=new Set,this.emptyBricks=new Set,this.baseLodLoaded=!1,this.loadStartTime=0,this.timeToFirstRender=null,this.desiredKeys=new Set,this.coarseFallbackKeys=new Set,this.loadQueue=[],this.inFlightRequests=new Map,this.inFlightStaleTime=new Map,this.CANCEL_GRACE_MS=200,this.maxConcurrentRequests=12,this.maxConcurrentChannelJobs=8,this.activeChannelJobs=0,this.channelJobWaiters=[],this.staleOnArrival=new WeakMap,this.latestReload=new Map,this.reloadSeq=0,this.onBaseLodLoaded=null,this.onRangesDerived=null,this.baseLodPending=0,this.frameCount=0,this.resetAccumulationTimer=null,this.uploadAvg=new me,this.bricksDispatched=0,this.bricksCommitted=0,this.bricksCancelled=0,this.bricksDiscarded=0,this.brickLatencyAvg=new me,this.dispatchTimestamps=new Map,this.maxPixelError=1.5,this.pixelRatio=1,this.forcedLod=null,this.clipBox=null,this.cameraFovRad=Math.PI/4,this.projectionFactor=0,this.maxDesiredBricks=1024,this.allocationStalled=!1,this.dispatchGated=!1,this.desiredCount=0,this.loadedCount=0,this.evictedCount=0,this.finestDesiredLod=1/0,this.lastUpdateFrame=-1,this.updateInterval=10,this.lastCameraVersion=-1,this.cameraStillFrames=0,this.cameraStillThreshold=5,this.view=new Float64Array(12),this.settledView=new Float64Array(12).fill(Number.NaN),this.resources=t,this.onResetAccumulation=n,this.dataProvider=e,this.metadata=r,this.config=s,this.maxLod=r.maxLod,this.levelsByLod=[];for(const h of r.levels)this.levelsByLod[h.lod]=h;const c=t.numChannels;this.channelEnabled=Array.from({length:c},()=>!0),this.maxConcurrentRequests=c>1?12:8,this.maxConcurrentChannelJobs=c>1?8:this.maxConcurrentRequests,this.brickCache=new Pu(Math.min(512,128*c)*1024*1024),this.loadStartTime=a??performance.now(),(u=e.setBrickStaleListener)==null||u.call(e,(h,m,v,f,x)=>this.onBrickStale(h,m,v,f,x)),this.loadBaseLod()}setBaseLodLoadedCallback(t){this.onBaseLodLoaded=t}setRangesDerivedCallback(t){this.onRangesDerived=t}setChannelEnabled(t,e){t<0||t>=this.channelEnabled.length||this.channelEnabled[t]!==e&&(this.channelEnabled[t]=e,e&&this.backfillChannel(t))}async backfillChannel(t){const e=[];let r=0;for(const[s,n]of[...this.loadedBricks])if(e.push(this.reloadBrickChannel(t,s,n)),++r%_u===0&&(await new Promise(a=>setTimeout(a,0)),!this.channelEnabled[t]))break;await Promise.all(e)}onBrickStale(t,e,r,s,n){const a=`lod${t}:${s}/${r}/${e}`;this.brickCache.delete(`ch${n}:${a}`);const c=this.inFlightRequests.get(a);if(c){let h=this.staleOnArrival.get(c.signal);h||(h=new Set,this.staleOnArrival.set(c.signal,h)),h.add(n)}const u=this.loadedBricks.get(a);u&&this.reloadBrickChannel(n,a,u)}async reloadBrickChannel(t,e,r){if(!this.channelEnabled[t])return;const s=`ch${t}:${e}`,n=++this.reloadSeq;this.latestReload.set(s,n);const a=()=>this.latestReload.get(s)===n&&this.loadedBricks.get(e)===r&&this.channelEnabled[t];try{let c=this.brickCache.get(s);if(!c){let u;try{u=await this.withChannelJob(async()=>a()?this.dataProvider.loadBrick(r.lod,r.bx,r.by,r.bz,t):null)}catch{return}if(!u||!a())return;this.brickCache.put(s,u.data),c=u.data}if(!a())return;this.resources.writeBrick(r.slot,t,c),this.scheduleAccumulationReset()}finally{this.latestReload.get(s)===n&&this.latestReload.delete(s)}}async acquireChannelJob(t,e=0){if(t!=null&&t.aborted)throw new DOMException("Aborted","AbortError");if(this.activeChannelJobs<this.maxConcurrentChannelJobs){this.activeChannelJobs++;return}await new Promise((r,s)=>{const n={resolve:r,reject:s,signal:t,priority:e};n.onAbort=()=>{const c=this.channelJobWaiters.indexOf(n);c>=0&&(this.channelJobWaiters.splice(c,1),s(new DOMException("Aborted","AbortError")))};let a=this.channelJobWaiters.length;for(;a>0&&this.channelJobWaiters[a-1].priority>e;)a--;this.channelJobWaiters.splice(a,0,n),t==null||t.addEventListener("abort",n.onAbort,{once:!0})})}releaseChannelJob(){var e;const t=this.channelJobWaiters.shift();if(t){if(t.onAbort&&t.signal&&t.signal.removeEventListener("abort",t.onAbort),(e=t.signal)==null?void 0:e.aborted){t.reject(new DOMException("Aborted","AbortError")),this.releaseChannelJob();return}t.resolve();return}this.activeChannelJobs--}async withChannelJob(t,e,r){await this.acquireChannelJob(e,r);try{return await t()}finally{this.releaseChannelJob()}}computeFloatPercentileRange(t,e,r){const s=r-e;if(!(s>0)||t.length===0)return[e,r];const n=ir(),a=65536,c=new Uint32Array(a),u=(a-1)/s;let h=0;for(const _ of t)for(let E=0;E<_.length;E++){const U=n[_[E]];if(!isFinite(U))continue;let $=(U-e)*u|0;$<0?$=0:$>=a&&($=a-1),c[$]=(c[$]??0)+1,h++}if(h===0)return[e,r];const m=h*.001,v=h*.999;let f=e,x=r,S=0,B=!1;for(let _=0;_<a;_++)if(S+=c[_],!B&&S>m&&(f=e+_/a*s,B=!0),S>=v){x=e+(_+1)/a*s;break}return f<x?[f,x]:[e,r]}async loadBaseLod(){var ot,bt,et,tt;const t=performance.now(),e=this.maxLod,r=this.levelsByLod[e];if(!r)return;const[s,n,a]=r.brickGrid,c=this.resources.numChannels,u=[];for(let J=0;J<a;J++)for(let dt=0;dt<n;dt++)for(let ct=0;ct<s;ct++)u.push({bx:ct,by:dt,bz:J,key:`lod${e}:${J}/${dt}/${ct}`});this.baseLodPending=u.length;const h=(s-1)/2,m=(n-1)/2,v=(a-1)/2;u.sort((J,dt)=>{const ct=(J.bx-h)**2+(J.by-m)**2+(J.bz-v)**2,ft=(dt.bx-h)**2+(dt.by-m)**2+(dt.bz-v)**2;return ct-ft});const f=Math.min(u.length,this.maxConcurrentRequests);console.log(`[Kiln] loadBaseLod: ${u.length} bricks \xD7 ${c} channels (concurrency: ${f})`);const x=[];let S=null,B=0,_=0,E=0,U=0;const $=this.metadata.isFloat??!1,N=$&&!this.metadata.window,W=c>1&&!this.metadata.channelWindows;let I=1/0,F=-1/0;const V=W?new Array(c).fill(1/0):[],O=W?new Array(c).fill(-1/0):[],X=[...u],at=async({bx:J,by:dt,bz:ct,key:ft})=>{var mt;try{const D=performance.now(),H=await this.dataProvider.isBrickEmpty(e,J,dt,ct,this.config.emptyBrickThreshold);if(B+=performance.now()-D,H){this.emptyBricks.add(ft),this.resources.indirection.setEmpty(J,dt,ct,e);return}const A=performance.now(),l=await Promise.all(Array.from({length:c},(z,L)=>this.withChannelJob(()=>this.dataProvider.loadBrick(e,J,dt,ct,L))));if(_+=performance.now()-A,!l[0])return;for(let z=0;z<c;z++){const L=l[z];if(L&&(N&&L.rawMin!==void 0&&L.rawMax!==void 0&&(L.rawMin<I&&(I=L.rawMin),L.rawMax>F&&(F=L.rawMax)),W)){const T=$?L.rawMin??L.min:L.min,o=$?L.rawMax??L.max:L.max;T<V[z]&&(V[z]=T),o>O[z]&&(O[z]=o)}}const y=this.resources.allocator.allocate(this.frameCount);if(!y){console.warn("[Kiln] loadBaseLod: atlas allocation failed");return}const w=performance.now();for(let z=0;z<c;z++)this.channelEnabled[z]?this.resources.writeBrick(y.slot,z,((mt=l[z])==null?void 0:mt.data)??null):this.resources.clearChannel(y.slot,z);const k=performance.now()-w;E+=k,this.uploadAvg.add(k),this.resources.indirection.setBrick(J,dt,ct,y.slot.x,y.slot.y,y.slot.z,e),this.resources.allocator.setMetadata(y.slotIndex,{lod:e,bx:J,by:dt,bz:ct,key:ft}),this.resources.allocator.pin(y.slotIndex),this.loadedBricks.set(ft,{slot:y.slot,slotIndex:y.slotIndex,lod:e,bx:J,by:dt,bz:ct}),this.pinnedBricks.add(ft),x.push(l[0].data),U++,S===null&&(S=performance.now()-this.loadStartTime),this.scheduleAccumulationReset()}finally{this.baseLodPending=Math.max(0,this.baseLodPending-1)}};await Promise.all(Array.from({length:f},async()=>{for(;;){const J=X.shift();if(J===void 0)break;await at(J)}}));const st=u.filter(J=>!this.loadedBricks.has(J.key)&&!this.emptyBricks.has(J.key));if(st.length>0){console.warn(`[Kiln] loadBaseLod: ${st.length} bricks failed, retrying sequentially`);for(const J of st)await at(J)}const Y=u.filter(J=>!this.loadedBricks.has(J.key)&&!this.emptyBricks.has(J.key));if(Y.length>0){console.error(`[Kiln] loadBaseLod: ${Y.length} bricks permanently failed \u2014 marking empty to prevent holes`);for(const{bx:J,by:dt,bz:ct,key:ft}of Y)this.emptyBricks.add(ft),this.resources.indirection.setEmpty(J,dt,ct,e)}const q=performance.now()-t,G=S,Q=G!==null?G.toFixed(0):"n/a";this.baseLodPending=0,this.baseLodLoaded=!0,this.timeToFirstRender=G??q,this.onResetAccumulation(),console.log(`[Kiln] loadBaseLod done: ${U}/${u.length} bricks loaded in ${q.toFixed(0)}ms | first brick: ${Q}ms | avg isEmpty: ${(B/u.length).toFixed(1)}ms | avg fetch: ${U>0?(_/U).toFixed(1):"n/a"}ms | avg upload: ${U>0?(E/U).toFixed(1):"n/a"}ms`);const Z={};if(N&&isFinite(I)&&isFinite(F)&&I<F){const J=x.length>0?this.computeFloatPercentileRange(x,I,F):[I,F];Z.dataRange=J,this.metadata.dataRange=J,(bt=(ot=this.dataProvider).setFloatRange)==null||bt.call(ot,J[0],J[1]),console.log(`[Kiln] derived float range: [${J[0]}, ${J[1]}] (raw extremes: [${I}, ${F}])`)}if(W&&V.some(J=>isFinite(J))){const J=this.resources.canvases[0].bitDepth===16?65535:255,dt=$?((et=this.metadata.dataRange)==null?void 0:et[0])??0:0,ct=$?((tt=this.metadata.dataRange)==null?void 0:tt[1])??1:J,ft=[];for(let mt=0;mt<c;mt++){const D=isFinite(V[mt])?V[mt]:0,H=isFinite(O[mt])?O[mt]:isFinite(V[mt])?V[mt]+1:1;ft.push({min:D,max:H})}Z.channelRanges=ft,this.metadata.channelWindows=ft.map(mt=>({start:mt.min,end:mt.max,min:dt,max:ct})),console.log("[Kiln] derived per-channel ranges:",ft.map((mt,D)=>`ch${D}: [${mt.min}, ${mt.max}]`).join(", "))}(Z.dataRange||Z.channelRanges)&&this.onRangesDerived&&this.onRangesDerived(Z),x.length>0&&this.onBaseLodLoaded&&this.onBaseLodLoaded(x)}update(t,e){this.frameCount++,t.version!==this.lastCameraVersion?(this.lastCameraVersion=t.version,this.cameraStillFrames=0):this.cameraStillFrames++;const r=this.frameCount-this.lastUpdateFrame>=this.updateInterval,s=this.cameraStillFrames===this.cameraStillThreshold;this.baseLodLoaded&&((r||s)&&!this.isSettled(t,e)&&this.forceUpdate(t,e),this.dispatchGated=t.isInteracting(),this.processLoadQueue())}isSettled(t,e){const r=this.view;r[0]=t.version,r[1]=e.width,r[2]=e.height,r[3]=this.pixelRatio,r[4]=this.maxPixelError,r[5]=this.forcedLod??-1;for(let s=0;s<3;s++)r[6+s]=this.clipBox?Number(this.clipBox.min[s]):0,r[9+s]=this.clipBox?Number(this.clipBox.max[s]):1;for(let s=0;s<r.length;s++)if(r[s]!==this.settledView[s])return!1;return!0}forceUpdate(t,e){this.lastUpdateFrame=this.frameCount,this.computeDesiredSet(t,e),!this.isLoading&&!this.allocationStalled?(this.isSettled(t,e),this.settledView.set(this.view)):this.settledView.fill(Number.NaN)}clear(){for(const t of this.inFlightRequests.values())t.abort();this.inFlightRequests.clear(),this.inFlightStaleTime.clear(),this.dispatchTimestamps.clear(),this.resources.allocator.reset(),this.loadedBricks.clear(),this.pinnedBricks.clear(),this.emptyBricks.clear(),this.brickCache.clear(),this.desiredKeys.clear(),this.loadQueue=[],this.allocationStalled=!1,this.settledView.fill(Number.NaN),this.baseLodPending=0,this.baseLodLoaded=!1;for(const t of this.channelJobWaiters)t.reject(new DOMException("Cleared","AbortError"));this.channelJobWaiters=[],this.activeChannelJobs=0,this.resources.indirection.clearAll(),this.loadBaseLod()}getFinestStreamLod(){let t=this.finestDesiredLod;if(!Number.isFinite(t))for(const e of this.loadedBricks.values())t=Math.min(t,e.lod);return Number.isFinite(t)?t:this.metadata.maxLod}get isLoading(){return this.loadQueue.length>0||this.inFlightRequests.size>0||this.baseLodPending>0}get isStalled(){return this.allocationStalled&&this.inFlightRequests.size===0}getStats(){var r,s;const t=this.dataProvider.getNetworkStats(),e=((s=(r=this.dataProvider).getPipelineTimings)==null?void 0:s.call(r))??{avgQueueMs:0,avgFetchMs:0,avgAssemblyMs:0,sampleCount:0};return{desiredCount:this.desiredCount,loadedCount:this.loadedCount,pendingCount:this.loadQueue.length+this.inFlightRequests.size+this.baseLodPending,atlasUsage:this.resources.allocator.usedCount,atlasCapacity:this.resources.allocator.totalSlots,evictedCount:this.evictedCount,totalBytesDownloaded:t.totalBytesDownloaded,bytesPerSecond:t.recentBytesPerSecond,requestCount:t.requestCount,timeToFirstRender:this.timeToFirstRender,pipelineTimings:{avgQueueMs:e.avgQueueMs,avgFetchMs:e.avgFetchMs,avgAssemblyMs:e.avgAssemblyMs,avgUploadMs:this.uploadAvg.value,sampleCount:Math.max(e.sampleCount,this.uploadAvg.count),chunkCacheHitRatio:e.chunkCacheHitRatio},bricksDispatched:this.bricksDispatched,bricksCommitted:this.bricksCommitted,bricksCancelled:this.bricksCancelled,bricksDiscarded:this.bricksDiscarded,avgBrickLatencyMs:this.brickLatencyAvg.value}}computeDesiredSet(t,e){var N,W;const r=[t.position[0],t.position[1],t.position[2]];this.allocationStalled=!1;const s=e.width/e.height,n=t.getViewMatrix(),a=t.getProjectionMatrix(s),c=Ee.multiply(a,n),u=nl(c),{lo:h,hi:m}=tr(this.config.normalizedSize,((N=this.clipBox)==null?void 0:N.min)??[-1/0,-1/0,-1/0],((W=this.clipBox)==null?void 0:W.max)??[1/0,1/0,1/0]);this.projectionFactor=e.height/Math.max(.001,this.pixelRatio)/(2*Math.tan(this.cameraFovRad/2));const v=[-n[2],-n[6],-n[10]],f=this.maxLod,x=[],S=(I,F,V,O)=>{const X=this.levelsByLod[O];if(!X)return;const[at,st,Y]=X.brickGrid;if(I<0||I>=at||F<0||F>=st||V<0||V>=Y)return;const q=this.getBrickAABB(I,F,V,O);if(!al(q.min,q.max,u))return;for(let tt=0;tt<3;tt++)if(q.max[tt]<=h[tt]||q.min[tt]>=m[tt])return;const G=this.getAABBCenter(q),Q=this.distance(r,G),Z=Q>1e-6?((G[0]-r[0])*v[0]+(G[1]-r[1])*v[1]+(G[2]-r[2])*v[2])/Q:1,ot=Q*(1+2*(1-Z)),bt=this.getVoxelWorldSize(O)/Math.max(Q,.001)*this.projectionFactor;let et;if(this.forcedLod!==null?et=O>this.forcedLod:bt>this.maxPixelError?et=O>0:O>0&&bt>this.maxPixelError*.7?et=this.hasResidentChildren(I,F,V,O):et=!1,et){const tt=this.levelsByLod[O-1];if(!tt){this.addDesiredBrick(x,I,F,V,O,ot);return}const[J,dt,ct]=tt.brickGrid,ft=O-1;for(let mt=0;mt<2;mt++)for(let D=0;D<2;D++)for(let H=0;H<2;H++){const A=I*2+H,l=F*2+D,y=V*2+mt;A<J&&l<dt&&y<ct&&S(A,l,y,ft)}}else this.addDesiredBrick(x,I,F,V,O,ot)},B=this.levelsByLod[f];if(B){const[I,F,V]=B.brickGrid;for(let O=0;O<V;O++)for(let X=0;X<F;X++)for(let at=0;at<I;at++)S(at,X,O,f)}this.addCoarseFallbacks(x);const _=Bu(x,this.pinnedBricks,this.resources.allocator.totalSlots);this.desiredKeys.clear();let E=1/0;for(const I of _)this.desiredKeys.add(I.key),I.lod<E&&(E=I.lod);this.finestDesiredLod=E;const U=performance.now();for(const[I,F]of this.inFlightRequests.entries())if(this.desiredKeys.has(I))this.inFlightStaleTime.delete(I);else{const V=this.inFlightStaleTime.get(I);V===void 0?this.inFlightStaleTime.set(I,U):U-V>this.CANCEL_GRACE_MS&&(F.abort(),this.inFlightRequests.delete(I),this.inFlightStaleTime.delete(I),this.bricksCancelled++)}let $=0;for(const I of _){const F=this.loadedBricks.get(I.key);F&&(this.resources.allocator.touch(F.slotIndex,this.frameCount),$++)}for(const I of this.pinnedBricks){const F=this.loadedBricks.get(I);F&&this.resources.allocator.touch(F.slotIndex,this.frameCount)}this.loadQueue=_.filter(I=>!this.loadedBricks.has(I.key)&&!this.inFlightRequests.has(I.key)).slice(0,this.maxDesiredBricks),this.desiredCount=_.length,this.loadedCount=$}addCoarseFallbacks(t){const e=this.coarseFallbackKeys;e.clear();const r=[];for(const s of t){const n=s.lod+2;if(n>=this.maxLod||this.loadedBricks.has(s.key))continue;const a=this.findParentBrick(s.bx,s.by,s.bz,s.lod);if(a&&a.lod<n)continue;const c=4,u=Math.floor(s.bx/c),h=Math.floor(s.by/c),m=Math.floor(s.bz/c),v=`lod${n}:${m}/${h}/${u}`;e.has(v)||this.emptyBricks.has(v)||(e.add(v),r.push({lod:n,bx:u,by:h,bz:m,distance:-1,key:v}))}for(const s of r)t.push(s)}addDesiredBrick(t,e,r,s,n,a){const c=`lod${n}:${s}/${r}/${e}`;this.emptyBricks.has(c)||t.push({lod:n,bx:e,by:r,bz:s,distance:a,key:c})}processLoadQueue(){if(!(this.dispatchGated||this.allocationStalled))for(;this.inFlightRequests.size<this.maxConcurrentRequests&&this.loadQueue.length>0;){if(!this.resources.allocator.hasEvictableSlot(this.frameCount,this.desiredKeys.size>0?this.desiredKeys:void 0)){this.allocationStalled=!0;break}const t=this.loadQueue.shift();if(this.loadedBricks.has(t.key)||this.inFlightRequests.has(t.key)||!this.desiredKeys.has(t.key))continue;const e=new AbortController;this.inFlightRequests.set(t.key,e),this.dispatchTimestamps.set(t.key,performance.now()),this.bricksDispatched++,this.loadBrick(t,e.signal).finally(()=>{this.inFlightRequests.get(t.key)===e&&this.inFlightRequests.delete(t.key),this.dispatchTimestamps.delete(t.key),this.processLoadQueue()})}}async loadBrick(t,e){var U,$;const{lod:r,bx:s,by:n,bz:a,key:c}=t;if(e.aborted)return;const u=await this.dataProvider.isBrickEmpty(r,s,n,a,this.config.emptyBrickThreshold);if(e.aborted)return;if(u){this.emptyBricks.add(c),this.resources.indirection.setEmpty(s,n,a,r),this.scheduleAccumulationReset();return}const h=this.resources.numChannels,m=new Array(h).fill(!1),v=await Promise.all(Array.from({length:h},async(N,W)=>{if(!this.channelEnabled[W])return null;const I=`ch${W}:${c}`,F=this.brickCache.get(I);if(F)return m[W]=!0,{data:F,min:0,max:1,avg:0};try{return await this.withChannelJob(()=>this.dataProvider.loadBrick(r,s,n,a,W,e,t.distance),e,t.distance)}catch(V){if(e.aborted||V instanceof DOMException&&V.name==="AbortError")return null;throw V}}));if(e.aborted)return;let f=!1;for(let N=0;N<h;N++)if(this.channelEnabled[N]&&v[N]){f=!0;break}if(!f)return;if(!m.some(N=>N)){const N=this.config.emptyBrickThreshold??1;let W=0;for(let I=0;I<h;I++){if(!this.channelEnabled[I])continue;const F=((U=v[I])==null?void 0:U.max)??0;F>W&&(W=F)}if(W<N){this.emptyBricks.add(c),this.resources.indirection.setEmpty(s,n,a,r),this.scheduleAccumulationReset();return}}const x=this.staleOnArrival.get(e);for(let N=0;N<h;N++){const W=v[N];W&&!m[N]&&!(x!=null&&x.has(N))&&this.brickCache.put(`ch${N}:${c}`,W.data)}if(!this.desiredKeys.has(c)){this.bricksDiscarded++;return}const S=this.resources.allocator.allocate(this.frameCount,this.desiredKeys.size>0?this.desiredKeys:void 0);if(!S){this.allocationStalled=!0;return}if(S.evicted){this.evictedCount++;const N=S.evicted.key,W=this.loadedBricks.get(N);if(!W||W.slotIndex===S.slotIndex){const I=this.findParentBrick(S.evicted.bx,S.evicted.by,S.evicted.bz,S.evicted.lod);I?this.resources.indirection.clearBrick(S.evicted.bx,S.evicted.by,S.evicted.bz,S.evicted.lod,[I.slot.x,I.slot.y,I.slot.z],I.lod):this.hasEmptyAncestor(S.evicted.bx,S.evicted.by,S.evicted.bz,S.evicted.lod)?this.resources.indirection.setEmpty(S.evicted.bx,S.evicted.by,S.evicted.bz,S.evicted.lod):this.resources.indirection.clearBrick(S.evicted.bx,S.evicted.by,S.evicted.bz,S.evicted.lod),this.loadedBricks.delete(N)}}const B=performance.now();for(let N=0;N<h;N++)this.channelEnabled[N]?this.resources.writeBrick(S.slot,N,(($=v[N])==null?void 0:$.data)??null):this.resources.clearChannel(S.slot,N);this.uploadAvg.add(performance.now()-B),this.resources.indirection.setBrick(s,n,a,S.slot.x,S.slot.y,S.slot.z,r),this.resources.allocator.setMetadata(S.slotIndex,{lod:r,bx:s,by:n,bz:a,key:c});const _={slot:S.slot,slotIndex:S.slotIndex,lod:r,bx:s,by:n,bz:a};if(this.loadedBricks.set(c,_),this.bricksCommitted++,x)for(const N of x)this.reloadBrickChannel(N,c,_);const E=this.dispatchTimestamps.get(c);E!==void 0&&this.brickLatencyAvg.add(performance.now()-E),this.scheduleAccumulationReset()}scheduleAccumulationReset(){this.resetAccumulationTimer===null&&(this.resetAccumulationTimer=setTimeout(()=>{this.resetAccumulationTimer=null,this.onResetAccumulation()},Iu))}getBrickAABB(t,e,r,s){const n=this.levelsByLod[s];if(!n)return{min:[0,0,0],max:[0,0,0]};const a=this.config.normalizedSize,[c,u,h]=n.brickGrid,m=[a[0]/c,a[1]/u,a[2]/h],v=[-a[0]*.5+t*m[0],-a[1]*.5+e*m[1],-a[2]*.5+r*m[2]],f=[v[0]+m[0],v[1]+m[1],v[2]+m[2]];return{min:v,max:f}}getAABBCenter(t){return[(t.min[0]+t.max[0])*.5,(t.min[1]+t.max[1])*.5,(t.min[2]+t.max[2])*.5]}distance(t,e){const r=t[0]-e[0],s=t[1]-e[1],n=t[2]-e[2];return Math.sqrt(r*r+s*s+n*n)}getVoxelWorldSize(t){const e=this.config.normalizedSize,r=this.metadata.dimensions,s=Math.max(r[0],r[1],r[2]);return Math.max(e[0],e[1],e[2])/s*(1<<t)}findParentBrick(t,e,r,s){const n=this.maxLod;for(let a=s+1;a<=n;a++){const c=1<<a-s,u=Math.floor(t/c),h=Math.floor(e/c),m=Math.floor(r/c),v=`lod${a}:${m}/${h}/${u}`,f=this.loadedBricks.get(v);if(f)return{slot:f.slot,lod:a}}return null}hasResidentChildren(t,e,r,s){const n=s-1,a=this.levelsByLod[n];if(!a)return!1;const[c,u,h]=a.brickGrid;for(let m=0;m<2;m++)for(let v=0;v<2;v++)for(let f=0;f<2;f++){const x=t*2+f,S=e*2+v,B=r*2+m;if(x>=c||S>=u||B>=h)continue;const _=`lod${n}:${B}/${S}/${x}`;if(!this.loadedBricks.has(_)&&!this.inFlightRequests.has(_)&&!this.emptyBricks.has(_))return!1}return!0}hasEmptyAncestor(t,e,r,s){const n=this.maxLod;for(let a=s+1;a<=n;a++){const c=1<<a-s,u=`lod${a}:${Math.floor(r/c)}/${Math.floor(e/c)}/${Math.floor(t/c)}`;if(this.emptyBricks.has(u))return!0}return!1}}const ta="kiln-atlas-grid-cap";async function ea(i){const t=i.limits,e=["subgroups"].filter(r=>i.features.has(r));return i.requestDevice({requiredFeatures:e,requiredLimits:{maxBufferSize:t.maxBufferSize,maxStorageBufferBindingSize:t.maxStorageBufferBindingSize,maxTextureDimension3D:t.maxTextureDimension3D,maxStorageBuffersPerShaderStage:t.maxStorageBuffersPerShaderStage,maxTextureArrayLayers:t.maxTextureArrayLayers,maxComputeWorkgroupStorageSize:t.maxComputeWorkgroupStorageSize}})}function Tu(){try{const i=Number(sessionStorage.getItem(ta));if(Number.isInteger(i)&&i>=Qi&&i<=32)return i}catch{}}function ia(i){try{sessionStorage.setItem(ta,String(i))}catch{}}async function Eu(i,t,e,r,s,n,a){let c=t,u=a;for(;;){let h;c.lost.then(m=>{h=m});try{const m=new Dl(c,e,r,s,n,u);if(await c.queue.onSubmittedWorkDone(),h&&h.reason!=="destroyed")throw m.destroy(),new Error(h.message||"GPU device lost");return{device:c,resources:m,gridSize:u}}catch(m){const v=ds(u);if(v===null)throw m;console.warn(`[Kiln] atlas ${u}\xB3 failed (${m instanceof Error?m.message:String(m)}); retrying ${v}\xB3`),ia(v),h&&h.reason!=="destroyed"&&(c=await ea(i)),u=v}}}function ra(i,t,e,r,s){const n=s-r;if(!(n>0))return;const a=Math.max(0,Math.min(1,((e.start+e.end)/2-r)/n)),c=Math.max(.01,Math.min(1,(e.end-e.start)/n));i.setChannelWindow(t,a,c)}const sa=.5,Uu=4,Du=2,Fu=16,Ou=150,Ri=new WeakMap,$u=1;class Kr{constructor(t,e,r,s,n,a,c,u,h,m){this.displayMode_="volume",this.splitFraction_=.5,this.splatLayer=null,this.lastSplatVersion=-1,this.building=!1,this.rafHandle=0,this.resizeTimer=0,this.disposed=!1,this.dirty=!0,this.lastCameraVersion=-1,this.paused=!1,this.gpuBusy=!1,this.lastCameraChange=0,this.pixelRatio_=1,this.device=t,this.canvas=e,this.context=r,this.canvasFormat=navigator.gpu.getPreferredCanvasFormat(),Ri.set(e,this),r.configure({device:t,format:this.canvasFormat}),this.renderer=s,this.camera=n,this.transferFunction=a,this.streamingManager=c,this.dataProvider=u,this.metadata=h,this.config=m,this.renderer.onDirty=()=>{this.dirty=!0},this.resizeObserver=new ResizeObserver(()=>{clearTimeout(this.resizeTimer),this.resizeTimer=setTimeout(()=>this.resize(),100)}),this.resizeObserver.observe(e),this.resize(),this.rafHandle=requestAnimationFrame(()=>this.frame())}static async create(t,e,r={}){var st;const s=await((st=navigator.gpu)==null?void 0:st.requestAdapter({powerPreference:"high-performance"}));if(!s)throw new Error("WebGPU not supported");let n=await ea(s);const a=navigator.gpu.getPreferredCanvasFormat(),c=t.getContext("webgpu");if(!c)throw new Error("Failed to get WebGPU canvas context");let u;if(typeof e!="string")u=e;else if(bi(e)&&await hr(e))u=new Us(e);else{const[{isRemoteZarr:Y},{ZarrDataProvider:q},{ShardedDataProvider:G}]=await Promise.all([Promise.resolve().then(()=>cc),import("./zarr-provider-DGsNii2n-BV7xEPjP.js"),import("./sharded-provider-DeqX5JyQ-CaO2uOrv.js")]);u=await Y(e)?new q(e):new G(e)}const h=await u.initialize(),m=h.bitDepth,v=m===16?"r16float":"r8unorm";"setTargetFormat"in u&&await u.setTargetFormat(v);const f=new _a(h.dimensions,h.voxelSpacing),x=v==="r8unorm"?1:2,S=Aa(s,Ca()),B=r.atlasBudgetBytes??ka(S);let{gridSize:_,atlasSize:E}=za(h.numChannels,x,B);const U=Tu();U!==void 0&&U<_&&(_=U,E=_*Ct);const $=await Eu(s,n,m,v,f,h.numChannels,_);n=$.device;const N=$.resources;_=$.gridSize,E=_*Ct;const W=Math.round(h.numChannels*E**3*x/1e6);console.log(`[Kiln] atlas grid ${_}\xB3 (${E}\xB3 voxels) \xD7 ${h.numChannels} channel(s) \u2248 ${W} MB VRAM (budget ${(B/1e6).toFixed(0)} MB${S.isFallbackAdapter?", fallback adapter":""}${S.deviceMemoryGiB!==void 0?`, deviceMemory=${S.deviceMemoryGiB} GiB`:""})`);const I=new Il(n,a,N,f);if(m===16)if(h.window){const{start:Y,end:q,min:G,max:Q}=h.window,Z=Q-G;Z>0&&(I.windowCenter=Math.max(0,Math.min(1,((Y+q)/2-G)/Z)),I.windowWidth=Math.max(.01,Math.min(1,(q-Y)/Z)))}else I.windowCenter=.5,I.windowWidth=1;if(h.channelWindows&&h.numChannels>1){const Y=h.isFloat??!1?h.dataRange:void 0;for(let q=0;q<h.channelWindows.length;q++){const G=h.channelWindows[q];if(!G)continue;const Q=Y?Y[0]:G.min,Z=Y?Y[1]:G.max;ra(I,q,G,Q,Z)}}h.channelColors&&h.channelColors.forEach(([Y,q,G],Q)=>{Q<h.numChannels&&I.setChannelColor(Q,Y,q,G,1)}),h.isFloat&&h.dataRange&&(I.floatMin=h.dataRange[0],I.floatMax=h.dataRange[1]);const F=new _l(n);I.setTransferFunction(F);const V=new sl(t);r.mode!==void 0&&(I.volumeRenderMode=r.mode,I.resetAccumulation()),r.windowCenter!==void 0&&(I.windowCenter=r.windowCenter,I.resetAccumulation()),r.windowWidth!==void 0&&(I.windowWidth=r.windowWidth,I.resetAccumulation()),r.densityScale!==void 0&&(I.densityScale=r.densityScale,I.resetAccumulation()),r.depthCue!==void 0&&(I.depthCue=Math.max(0,Math.min(1,r.depthCue)),I.resetAccumulation()),r.isoValue!==void 0&&(I.isoValue=r.isoValue,I.resetAccumulation()),r.clipMin!==void 0&&(I.clipMin.set(r.clipMin),I.resetAccumulation()),r.clipMax!==void 0&&(I.clipMax.set(r.clipMax),I.resetAccumulation()),r.tfPreset!==void 0&&(F.setPreset(r.tfPreset),I.resetAccumulation()),r.tfPoints!==void 0&&(F.setOpacityPoints(r.tfPoints),I.resetAccumulation()),r.sliceX!==void 0&&(I.sliceX=r.sliceX),r.sliceY!==void 0&&(I.sliceY=r.sliceY),r.sliceZ!==void 0&&(I.sliceZ=r.sliceZ),r.showSliceX!==void 0&&(I.showSliceX=r.showSliceX),r.showSliceY!==void 0&&(I.showSliceY=r.showSliceY),r.showSliceZ!==void 0&&(I.showSliceZ=r.showSliceZ),r.showWireframe!==void 0&&(I.showWireframe=r.showWireframe),r.showAxis!==void 0&&(I.showAxis=r.showAxis),r.upAxis!==void 0&&V.setUpAxis(r.upAxis),r.cam!==void 0&&V.setOrbitState(r.cam);const O=new Lu(N,u,h,f,()=>I.resetAccumulation(),r.pageLoadStart);if(r.maxPixelError!==void 0&&(O.maxPixelError=r.maxPixelError),r.forcedLod!==void 0&&r.forcedLod!==null){const Y=h.maxLod;O.forcedLod=Math.max(0,Math.min(Y,Math.round(r.forcedLod)))}const X=new Kr(n,t,c,I,V,F,O,u,h,f);r.pixelRatio!==void 0&&(X.pixelRatio=r.pixelRatio),O.clipBox={min:I.clipMin,max:I.clipMax},O.setRangesDerivedCallback(Y=>{var q;if(Y.dataRange&&(I.floatMin=Y.dataRange[0],I.floatMax=Y.dataRange[1],I.resetAccumulation()),Y.channelRanges&&h.channelWindows){for(let G=0;G<Y.channelRanges.length;G++){const Q=h.channelWindows[G];Q&&ra(I,G,Q,Q.min,Q.max)}I.resetAccumulation()}(q=X.onChannelWindowsChanged)==null||q.call(X)});const at=_;return n.lost.then(Y=>{if(Y.reason==="destroyed")return;console.warn(`[Kiln] GPU device lost (${Y.reason}): ${Y.message}`);const q=ds(at);q!==null&&ia(q),X.dispose()}),X}get mode(){return this.renderer.volumeRenderMode}set mode(t){this.renderer.volumeRenderMode=t,this.renderer.resetAccumulation()}get isoValue(){return this.renderer.isoValue}set isoValue(t){this.renderer.isoValue=t,this.renderer.resetAccumulation()}get windowCenter(){return this.renderer.windowCenter}set windowCenter(t){this.renderer.windowCenter=t,this.renderer.resetAccumulation()}get windowWidth(){return this.renderer.windowWidth}set windowWidth(t){this.renderer.windowWidth=t,this.renderer.resetAccumulation()}get floatMin(){return this.renderer.floatMin}set floatMin(t){this.renderer.floatMin=t,this.renderer.resetAccumulation()}get floatMax(){return this.renderer.floatMax}set floatMax(t){this.renderer.floatMax=t,this.renderer.resetAccumulation()}get pixelRatio(){return this.pixelRatio_}set pixelRatio(t){const e=Math.max(.25,Math.min(4,t||1));e!==this.pixelRatio_&&(this.pixelRatio_=e,this.streamingManager.pixelRatio=e,this.resize(),this.streamingManager.forceUpdate(this.camera,this.canvas))}get depthCue(){return this.renderer.depthCue}set depthCue(t){const e=Math.max(0,Math.min(1,t||0));e!==this.renderer.depthCue&&(this.renderer.depthCue=e,this.renderer.resetAccumulation(),this.dirty=!0)}splatDepthCue(){const t=this.config.normalizedSize.map(e=>e/2);return fn(this.camera.position,t.map(e=>-e),t,this.renderer.depthCue)}get forcedLod(){return this.streamingManager.forcedLod}set forcedLod(t){if(t===null)this.streamingManager.forcedLod=null;else{const e=this.metadata.maxLod;this.streamingManager.forcedLod=Math.max(0,Math.min(e,Math.round(t)))}this.streamingManager.forceUpdate(this.camera,this.canvas),this.dirty=!0}get finestStreamLod(){return this.streamingManager.getFinestStreamLod()}getState(){const[t,e,r,s,n,a]=this.camera.getOrbitState();return{mode:this.renderer.volumeRenderMode,windowCenter:this.renderer.windowCenter,windowWidth:this.renderer.windowWidth,densityScale:this.renderer.densityScale,isoValue:this.renderer.isoValue,forcedLod:this.streamingManager.forcedLod,tfPreset:this.transferFunction.preset,tfPoints:this.transferFunction.getOpacityPoints(),upAxis:this.camera.getUpAxis(),cam:[t,e,r,s,n,a],clipMin:[this.renderer.clipMin[0]??0,this.renderer.clipMin[1]??0,this.renderer.clipMin[2]??0],clipMax:[this.renderer.clipMax[0]??1,this.renderer.clipMax[1]??1,this.renderer.clipMax[2]??1],sliceX:this.renderer.sliceX,sliceY:this.renderer.sliceY,sliceZ:this.renderer.sliceZ,showSliceX:this.renderer.showSliceX,showSliceY:this.renderer.showSliceY,showSliceZ:this.renderer.showSliceZ,showWireframe:this.renderer.showWireframe,showAxis:this.renderer.showAxis}}dispose(){var t;if(!this.disposed){this.disposed=!0,(t=this.splatLayer)==null||t.destroy(),cancelAnimationFrame(this.rafHandle),clearTimeout(this.resizeTimer),this.resizeObserver.disconnect(),this.renderer.resources.destroy();try{this.device.destroy()}catch{}this.dataProvider.dispose(),Ri.get(this.canvas)===this&&(Ri.delete(this.canvas),this.context.unconfigure())}}setPaused(t){this.paused=t,!t&&!this.disposed&&(this.dirty=!0,cancelAnimationFrame(this.rafHandle),this.rafHandle=requestAnimationFrame(()=>this.frame()))}get splats(){return this.splatLayer||(this.splatLayer=new Pn(this.device,this.canvasFormat)),this.splatLayer}get splatCount(){var t;return((t=this.splatLayer)==null?void 0:t.gaussianCount)??0}get displayMode(){return this.displayMode_}set displayMode(t){this.displayMode_=t,this.renderer.resetAccumulation(),this.dirty=!0}get splitFraction(){return this.splitFraction_}set splitFraction(t){this.splitFraction_=Math.min(1,Math.max(0,t)),this.dirty=!0}setSplats(t){this.splats.setCloud(t),this.dirty=!0}loadSplatPly(t){const e=dn(t instanceof Uint8Array?t:new Uint8Array(t));return this.setSplats(e),e}exportSplatPly(){var e;const t=(e=this.splatLayer)==null?void 0:e.cloud;return t?Lr(t):null}buildHost(){return{device:this.device,renderer:this.renderer,camera:this.camera,streaming:this.streamingManager,provider:this.dataProvider,metadata:this.metadata,config:this.config,transferFunction:this.transferFunction,canvas:this.canvas,presentView:()=>this.context.getCurrentTexture().createView()}}async generateSplats(t={}){var a;if(this.building)throw new Error("A splat build is already running");this.building=!0;const e=this.renderer,r={mode:e.volumeRenderMode,density:e.densityScale,clipMin:Float32Array.from(e.clipMin),clipMax:Float32Array.from(e.clipMax),forcedLod:this.forcedLod,display:this.displayMode_,pixelRatio:this.streamingManager.pixelRatio,colors:Float32Array.from(e.channelColors)},s=t.renderMode??(r.mode==="mip"||r.mode==="iso"?r.mode:"dvr"),n=t.region??{min:[r.clipMin[0],r.clipMin[1],r.clipMin[2]],max:[r.clipMax[0],r.clipMax[1],r.clipMax[2]]};try{e.volumeRenderMode!==s&&(this.mode=s),e.densityScale=s==="mip"?$u:t.density??r.density,this.displayMode_="volume",this.forcedLod=null,this.streamingManager.pixelRatio=1;const c=Au(ku(this.config.normalizedSize,t.tileSplits??0),n),u=[];if(t.perChannel&&e.numChannels>1)for(let B=0;B<e.numChannels;B++)(r.colors[B*4+3]??0)>0&&u.push(B);u.length===0&&u.push(null);const h=Math.ceil((t.targetCount??1e6)/(c.length*u.length)),m=c.length===1?t:{...t,extraViews:void 0,evaluateAt:void 0},v=c.length*u.length;let f=0;const x=[];for(const B of u){B!==null&&(e.channelColors.fill(0),e.channelColors.set([1,1,1,1],B*4));const _=[];for(const $ of c){(a=t.onTile)==null||a.call(t,f++,v),e.clipMin.set($.train.min),e.clipMax.set($.train.max),e.resetAccumulation();const N=await this.buildSplats({...m,targetCount:h});_.push({...N,core:$.core})}const E=_[0];let U=E;if(_.length>1){const $=Cu(_,this.config.normalizedSize);U=Br($.params,$.count,{worldScale:E.worldScale,worldUnit:E.worldUnit})}x.push(U)}const S=u[0]===null?x[0]:_r(x,u,s==="mip"?"add":"over");return this.setSplats(S),S}finally{e.channelColors.set(r.colors),e.clipMin.set(r.clipMin),e.clipMax.set(r.clipMax),e.densityScale=r.density,e.volumeRenderMode!==r.mode&&(this.mode=r.mode),this.forcedLod=r.forcedLod,this.streamingManager.pixelRatio=r.pixelRatio,this.displayMode_=r.display,e.resetAccumulation(),this.building=!1}}async buildSplats(t){var n;const e=this.buildHost();let r=null,s=null;try{let a=await gu(e,t);this.setSplats(a);const c=t.train!==!1&&a.count>0,u=a.count>0?t.evaluateViews??0:0,h=a.count>0?t.evaluateAt??[]:[];this.setPaused(!0),c&&(r=await Jn(e,t));const m={...t,views:u,viewSeed:7919,onProgress:S=>{var B;return(B=t.onProgress)==null?void 0:B.call(t,{...S,label:`Held-out ${S.label.toLowerCase()}`})}};h.length>0?s=await Qn(e,h,m):u>0&&(s=await Jn(e,m)),r&&(a=await xu(e,a,r,t),this.setSplats(a));const v=this.splats.paramsBuffer,f=s&&v?await Mu(this.device,v,a.count,s,this.renderer.background):void 0,x=Number.isFinite(f)?f:void 0;return(n=t.onProgress)==null||n.call(t,{stage:"done",fraction:1,label:`${a.count.toLocaleString()} Gaussians`+(x!==void 0?` \xB7 ${x.toFixed(1)} dB PSNR vs volume`:""),gaussians:a.count,psnr:x}),a}finally{r==null||r.texture.destroy(),s==null||s.texture.destroy(),this.setPaused(!1),this.dirty=!0}}renderNow(){this.renderFrame()}resize(){const t=this.device.limits.maxTextureDimension2D,e=this.pixelRatio_,r=Math.max(1,Math.min(Math.round(this.canvas.clientWidth*e),t)),s=Math.max(1,Math.min(Math.round(this.canvas.clientHeight*e),t));(this.renderer.width!==r||this.renderer.height!==s)&&(this.canvas.width=r,this.canvas.height=s,this.renderer.resize(r,s),this.renderer.prepareScale(1),this.renderer.prepareScale(sa),this.dirty=!0)}frame(){var a,c;if(this.disposed||Ri.get(this.canvas)!==this)return;if(this.paused){this.rafHandle=requestAnimationFrame(()=>this.frame());return}const t=performance.now();this.camera.version!==this.lastCameraVersion&&(this.lastCameraVersion=this.camera.version,this.lastCameraChange=t,this.dirty=!0),this.streamingManager.update(this.camera,this.canvas);const e=((a=this.splatLayer)==null?void 0:a.version)??-1;e!==this.lastSplatVersion&&(this.lastSplatVersion=e,this.dirty=!0);const r=this.camera.isInteracting()||t-this.lastCameraChange<Ou||this.streamingManager.isLoading,s=r?sa:1;this.renderer.renderScale!==s&&(this.renderer.activateScale(s),this.dirty=!0),this.renderer.maxAccumFrames=r?Uu:Fu,this.renderer.stepScale=r?Du:1;const n=this.displayMode_!=="splats";if((this.dirty||n&&!this.renderer.isConverged)&&!this.gpuBusy){this.dirty=!1,(c=this.onBeforeFrame)==null||c.call(this),this.renderFrame(),this.gpuBusy=!0;const u=()=>{this.gpuBusy=!1};this.device.queue.onSubmittedWorkDone().then(u,u)}this.rafHandle=requestAnimationFrame(()=>this.frame())}renderFrame(){var n;const t=this.context.getCurrentTexture().createView(),e=this.displayMode_,r=(((n=this.splatLayer)==null?void 0:n.gaussianCount)??0)>0;if(e==="volume"||!r){this.renderer.render(t,this.camera);return}const s=this.renderer.background;if(e==="splats"){this.splats.render(t,this.camera,this.canvas.width,this.canvas.height,{background:s,channelColors:this.renderer.channelColors,depthCue:this.splatDepthCue()});return}this.renderer.render(t,this.camera),this.splats.render(t,this.camera,this.canvas.width,this.canvas.height,{background:s,splitX:Math.round(this.splitFraction_*this.canvas.width),clear:!1,channelColors:this.renderer.channelColors,depthCue:this.splatDepthCue()})}}ma=Object.freeze(Object.defineProperty({__proto__:null,ImarisDataProvider:Us,KilnViewer:Kr,LocalZarrDataProvider:fc,SplatLayer:Pn,UnsupportedDatasetError:pe,clearHandle:Zi,createCloud:zi,getStoredHandle:Io,getStoredImsHandle:_o,isRemoteIms:hr,isRemoteZarr:rn,looksLikeImsUrl:bi,mergeClouds:_r,preValidateLocalIms:ko,preValidateLocalZarr:on,preValidateRemoteIms:So,preValidateRemoteZarr:an,probeLocalZarr:Pr,probeRemoteZarr:zr,promptForImsFile:zo,promptForZarrDirectory:Co,queryReadPermission:vi,readPly:dn,requestPermission:Po,splitByChannel:Sc,withChannel:Mc,writePly:Lr},Symbol.toStringTag,{value:"Module"}))})();export{ji as B,Xi as N,me as R,ss as T,pe as U,Gu as __tla,ui as a,ns as d,fa as f,ma as k,te as o,hi as r,pa as u};
