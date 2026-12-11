const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./blosc-Df5UkH12-BGDaQoQB.js","./chunk-INHXZS53-8bbm4Nrf-8bbm4Nrf.js","./lz4-BnwBNtrd-D5Bmw2EP.js","./zstd-Cdrn-L9K-xhPXRdo6.js","./zarr-provider-i5hpkNf3-oOQxTXta.js","./index-DzArh6UG.js","./index-icvG4h55.css","./sharded-provider-C4bqv60A-5MPh3C5X.js"])))=>i.map(i=>d[i]);
var __defProp = Object.defineProperty;
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);
import { _ as __vitePreload, __tla as __tla_0 } from "./index-DzArh6UG.js";
let BaseZarrProvider, NetworkTracker, RollingAvg, TolerantFetchStore, UnsupportedDatasetError, openMultiscales, detectCompression, firstChunk, kilnRender, open, root, uint16ToFloat16;
let __tla = Promise.all([
  (() => {
    try {
      return __tla_0;
    } catch {
    }
  })()
]).then(async () => {
  var _overrides, _use_suffix_request, _FetchStore_instances, merge_init_fn, _bytes, _encoder, _data, _stride, _TypedArray, _BYTES_PER_ELEMENT, _shape, _endian, _encoder_config, _decoder_config, _order, _inverseOrder, _shape2, _strides, _metadata, _a, _b, _metadata2, _c, _d;
  const SLICE_PLANE_AXES = {
    xy: [
      0,
      1,
      2
    ],
    xz: [
      0,
      2,
      1
    ],
    yz: [
      2,
      1,
      0
    ]
  };
  const SLICE_AXIS_COLORS = [
    [
      1,
      0.32,
      0.32
    ],
    [
      0.3,
      0.85,
      0.35
    ],
    [
      0.35,
      0.6,
      1
    ]
  ];
  function normalizedToWorld(p, size) {
    return [
      (p[0] - 0.5) * size[0],
      (p[1] - 0.5) * size[1],
      (p[2] - 0.5) * size[2]
    ];
  }
  function panelPointToNormalized(plane, position, dx, dy, zoom, size) {
    const [h, v] = SLICE_PLANE_AXES[plane];
    const p = [
      ...position
    ];
    p[h] += dx / zoom / size[h];
    p[v] += dy / zoom / size[v];
    return p;
  }
  function fitSliceZoom(plane, size, width, height, margin = 0.95) {
    const [h, v] = SLICE_PLANE_AXES[plane];
    return Math.min(width / size[h], height / size[v]) * margin;
  }
  function stepVoxels(p, dim, steps) {
    const i = Math.floor(p * dim) + steps;
    return (Math.min(dim - 1, Math.max(0, i)) + 0.5) / dim;
  }
  function wheelStepVoxels(axis, zoom, size, dimensions, px) {
    const pxPerVoxel = zoom * size[axis] / dimensions[axis];
    return Math.max(1, Math.round(px / pxPerVoxel));
  }
  function snapToVoxel(p, dim) {
    return stepVoxels(p, dim, 0);
  }
  function sliceStreamView(plane, position, zoom, width, height, size, dimensions) {
    const [h, v, n] = SLICE_PLANE_AXES[plane];
    const p = [
      ...position
    ];
    p[n] = snapToVoxel(p[n], dimensions[n]);
    const centre = normalizedToWorld(p, size);
    const min = [
      ...centre
    ];
    const max = [
      ...centre
    ];
    const halfW = width / 2 / zoom;
    const halfH = height / 2 / zoom;
    min[h] -= halfW;
    max[h] += halfW;
    min[v] -= halfH;
    max[v] += halfH;
    return {
      axis: n,
      depth: centre[n],
      min,
      max,
      pixelsPerUnit: zoom
    };
  }
  const LOGICAL_BRICK_SIZE = 64;
  const PHYSICAL_BRICK_SIZE = 66;
  const ATLAS_SIZE = 660;
  const MAX_BRICK_TRAVERSALS = 512;
  const MAX_CHANNELS = 6;
  const GRID_SIZE = Math.floor(ATLAS_SIZE / PHYSICAL_BRICK_SIZE);
  const DEFAULT_ATLAS_BUDGET_BYTES = 2e9;
  const ATLAS_BUDGET_FALLBACK_BYTES = 1;
  const ATLAS_BUDGET_CONSTRAINED_BYTES = 768 * 1024 * 1024;
  const MIB = 1024 * 1024;
  const SMALL_BUFFER_BYTES = 512 * MIB;
  const LARGE_BUFFER_BYTES = 1024 * MIB;
  function guessAtlasBudgetBytes(hints) {
    if (hints.isFallbackAdapter) return ATLAS_BUDGET_FALLBACK_BYTES;
    const tinyRam = hints.deviceMemoryGiB !== void 0 && hints.deviceMemoryGiB <= 4;
    if (hints.maxBufferSize <= SMALL_BUFFER_BYTES || tinyRam) {
      return ATLAS_BUDGET_CONSTRAINED_BYTES;
    }
    if (hints.maxBufferSize >= LARGE_BUFFER_BYTES) {
      return DEFAULT_ATLAS_BUDGET_BYTES;
    }
    return ATLAS_BUDGET_CONSTRAINED_BYTES;
  }
  function adapterMemoryHints(adapter, deviceMemoryGiB) {
    const info = adapter.info;
    const legacy = adapter;
    return {
      maxBufferSize: adapter.limits.maxBufferSize,
      isFallbackAdapter: (info == null ? void 0 : info.isFallbackAdapter) === true || legacy.isFallbackAdapter === true,
      deviceMemoryGiB
    };
  }
  function readDeviceMemoryGiB() {
    var _a2;
    const memory = (_a2 = globalThis.navigator) == null ? void 0 : _a2.deviceMemory;
    return typeof memory === "number" && memory > 0 ? memory : void 0;
  }
  function memoryScale(deviceMemoryGiB = readDeviceMemoryGiB()) {
    if (deviceMemoryGiB === void 0 || deviceMemoryGiB >= 16) return 1;
    return deviceMemoryGiB >= 8 ? 0.5 : 0.25;
  }
  const MIN_GRID_SIZE = 6;
  function nextSmallerAtlasGrid(gridSize) {
    const next = gridSize - 1;
    return next >= MIN_GRID_SIZE ? next : null;
  }
  function computeAtlasGrid(numChannels, bytesPerVoxel, budgetBytes = DEFAULT_ATLAS_BUDGET_BYTES) {
    const bytesPerChannel = budgetBytes / Math.max(1, numChannels);
    const voxelsPerChannel = bytesPerChannel / Math.max(1, bytesPerVoxel);
    const rawGrid = Math.floor(Math.cbrt(voxelsPerChannel) / PHYSICAL_BRICK_SIZE);
    const gridSize = Math.max(MIN_GRID_SIZE, Math.min(GRID_SIZE, rawGrid));
    return {
      gridSize,
      atlasSize: gridSize * PHYSICAL_BRICK_SIZE
    };
  }
  function computeDatasetGrid(dimensions) {
    return [
      Math.ceil(dimensions[0] / LOGICAL_BRICK_SIZE),
      Math.ceil(dimensions[1] / LOGICAL_BRICK_SIZE),
      Math.ceil(dimensions[2] / LOGICAL_BRICK_SIZE)
    ];
  }
  function computeNormalizedSize(dimensions, voxelSpacing) {
    const physicalSize = [
      dimensions[0] * voxelSpacing[0],
      dimensions[1] * voxelSpacing[1],
      dimensions[2] * voxelSpacing[2]
    ];
    const maxDim = Math.max(...physicalSize);
    return [
      physicalSize[0] / maxDim,
      physicalSize[1] / maxDim,
      physicalSize[2] / maxDim
    ];
  }
  class DatasetConfig {
    constructor(dimensions, voxelSpacing = [
      1,
      1,
      1
    ], emptyBrickThreshold = 100) {
      this.dimensions = [
        ...dimensions
      ];
      this.voxelSpacing = [
        ...voxelSpacing
      ];
      this.emptyBrickThreshold = emptyBrickThreshold;
      this.datasetGrid = computeDatasetGrid(dimensions);
      this.normalizedSize = computeNormalizedSize(dimensions, voxelSpacing);
    }
  }
  function clipToWorld(normalizedSize, clipMin, clipMax) {
    const at = (c, a, d) => ((c[a] ?? d) - 0.5) * normalizedSize[a];
    return {
      lo: [
        at(clipMin, 0, 0),
        at(clipMin, 1, 0),
        at(clipMin, 2, 0)
      ],
      hi: [
        at(clipMax, 0, 1),
        at(clipMax, 1, 1),
        at(clipMax, 2, 1)
      ]
    };
  }
  class CombinedProvider {
    constructor(providers) {
      this.providers = providers;
      this.slots = [];
      this.metadata = null;
      if (providers.length === 0) {
        throw new Error("CombinedProvider needs at least one provider");
      }
    }
    async initialize() {
      var _a2, _b2;
      if (this.metadata) return this.metadata;
      const metas = await Promise.all(this.providers.map((p) => p.initialize()));
      const first = metas[0];
      for (const m of metas) {
        if (m.bitDepth !== first.bitDepth || m.dimensions.some((d, a) => d !== first.dimensions[a])) {
          throw new Error(`${m.name} (${m.dimensions.join("\xD7")}) can't be shown with ${first.name} (${first.dimensions.join("\xD7")}): combined volumes need the same size and bit depth`);
        }
      }
      this.slots = metas.flatMap((m, i) => Array.from({
        length: m.numChannels
      }, (_, slot) => ({
        provider: this.providers[i],
        slot
      })));
      if (this.slots.length > MAX_CHANNELS) {
        throw new Error(`${this.slots.length} channels: at most ${MAX_CHANNELS} show at once`);
      }
      for (const [i, m] of metas.entries()) {
        (_b2 = (_a2 = this.providers[i]).setMemoryShare) == null ? void 0 : _b2.call(_a2, m.numChannels / this.slots.length);
      }
      const perSlot = (get2, or) => metas.flatMap((m) => Array.from({
        length: m.numChannels
      }, (_, i) => {
        var _a3;
        return ((_a3 = get2(m)) == null ? void 0 : _a3[i]) ?? or;
      }));
      this.metadata = {
        ...first,
        numChannels: this.slots.length,
        channelWindows: perSlot((m) => m.channelWindows, void 0),
        channelNames: perSlot((m) => m.channelNames, ""),
        channelColors: perSlot((m) => m.channelColors, [
          1,
          1,
          1
        ])
      };
      return this.metadata;
    }
    getMetadata() {
      if (!this.metadata) {
        throw new Error("Metadata not loaded. Call initialize() first.");
      }
      return this.metadata;
    }
    getBrickGrid(lod) {
      return this.providers[0].getBrickGrid(lod);
    }
    async setTargetFormat(format) {
      await Promise.all(this.providers.map((p) => {
        var _a2;
        return (_a2 = p.setTargetFormat) == null ? void 0 : _a2.call(p, format);
      }));
    }
    async loadBrick(lod, bx, by, bz, channelIndex = 0, signal, priority) {
      const s = this.slots[channelIndex];
      if (!s) return null;
      return s.provider.loadBrick(lod, bx, by, bz, s.slot, signal, priority);
    }
    setBrickStaleListener(listener) {
      var _a2;
      for (const p of this.providers) {
        (_a2 = p.setBrickStaleListener) == null ? void 0 : _a2.call(p, listener && ((lod, bx, by, bz, ch) => {
          const slot = this.slots.findIndex((s) => s.provider === p && s.slot === ch);
          if (slot >= 0) listener(lod, bx, by, bz, slot);
        }));
      }
    }
    async isBrickEmpty(lod, bx, by, bz, maxThreshold, channels) {
      const wanted = channels ?? this.slots.map((_, i) => i);
      if (wanted.length === 0) return false;
      const empty = await Promise.all(this.providers.map((p) => {
        const own = wanted.flatMap((i) => {
          const s = this.slots[i];
          return (s == null ? void 0 : s.provider) === p ? [
            s.slot
          ] : [];
        });
        return own.length === 0 ? true : p.isBrickEmpty(lod, bx, by, bz, maxThreshold, own);
      }));
      return empty.every(Boolean);
    }
    getNetworkStats() {
      const total = {
        totalBytesDownloaded: 0,
        recentBytesPerSecond: 0,
        requestCount: 0
      };
      for (const p of this.providers) {
        const s = p.getNetworkStats();
        total.totalBytesDownloaded += s.totalBytesDownloaded;
        total.recentBytesPerSecond += s.recentBytesPerSecond;
        total.requestCount += s.requestCount;
      }
      return total;
    }
    dispose() {
      for (const p of this.providers) p.dispose();
      this.metadata = null;
    }
  }
  UnsupportedDatasetError = class extends Error {
    constructor(reasons) {
      super(reasons.join("; "));
      this.reasons = reasons;
      this.name = "UnsupportedDatasetError";
    }
  };
  const DB_NAME = "kiln-zarr-handles";
  const STORE_NAME = "handles";
  const KEY = "local-zarr-dir";
  const IMS_KEY = "local-ims-file";
  async function withStore(mode, run) {
    const db = await new Promise((resolve2, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve2(request.result);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
          request.result.createObjectStore(STORE_NAME);
        }
      };
    });
    try {
      return await new Promise((resolve2, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const request = run(tx.objectStore(STORE_NAME));
        tx.oncomplete = () => resolve2(request.result);
        tx.onerror = () => reject(tx.error ?? request.error);
        tx.onabort = () => reject(tx.error ?? request.error);
      });
    } finally {
      db.close();
    }
  }
  async function put(key, other, handle) {
    await withStore("readwrite", (store) => {
      store.delete(other);
      return store.put(handle, key);
    });
  }
  async function get(key) {
    try {
      return await withStore("readonly", (store) => store.get(key)) ?? null;
    } catch {
      return null;
    }
  }
  function storeHandle(handle) {
    return put(KEY, IMS_KEY, handle);
  }
  function storeFileHandle(handle) {
    return put(IMS_KEY, KEY, handle);
  }
  function getHandle() {
    return get(KEY);
  }
  function getFileHandle() {
    return get(IMS_KEY);
  }
  async function clearHandle() {
    await withStore("readwrite", (store) => {
      store.delete(KEY);
      return store.delete(IMS_KEY);
    });
  }
  class ByteLru {
    constructor(budget, sizeOf) {
      this.budget = budget;
      this.sizeOf = sizeOf;
      this.map = /* @__PURE__ */ new Map();
      this.total = 0;
    }
    has(key) {
      return this.map.has(key);
    }
    get(key) {
      const v = this.map.get(key);
      if (v !== void 0) {
        this.map.delete(key);
        this.map.set(key, v);
      }
      return v;
    }
    set(key, value) {
      this.delete(key);
      this.map.set(key, value);
      this.total += this.sizeOf(value);
      while (this.total > this.budget && this.map.size > 1) {
        const [oldest, v] = this.map.entries().next().value;
        this.map.delete(oldest);
        this.total -= this.sizeOf(v);
      }
    }
    delete(key) {
      const v = this.map.get(key);
      if (v === void 0) return;
      this.map.delete(key);
      this.total -= this.sizeOf(v);
    }
    clear() {
      this.map.clear();
      this.total = 0;
    }
  }
  class Cursor {
    constructor(buf, pos = 0, sizeOfOffsets = 8, sizeOfLengths = 8) {
      this.buf = buf;
      this.sizeOfOffsets = sizeOfOffsets;
      this.sizeOfLengths = sizeOfLengths;
      this.view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
      this.pos = pos;
    }
    get remaining() {
      return this.buf.length - this.pos;
    }
    sub(start, length) {
      return new Cursor(this.buf.subarray(start, start + length), 0, this.sizeOfOffsets, this.sizeOfLengths);
    }
    need(n) {
      if (this.pos + n > this.buf.length) {
        throw new Error(`HDF5: truncated structure (need ${n} bytes at ${this.pos}, have ${this.buf.length})`);
      }
    }
    u8() {
      this.need(1);
      return this.view.getUint8(this.pos++);
    }
    u16() {
      this.need(2);
      const v = this.view.getUint16(this.pos, true);
      this.pos += 2;
      return v;
    }
    u32() {
      this.need(4);
      const v = this.view.getUint32(this.pos, true);
      this.pos += 4;
      return v;
    }
    uN(n) {
      this.need(n);
      let v = 0;
      let mul = 1;
      for (let i = 0; i < n; i++) {
        v += this.view.getUint8(this.pos + i) * mul;
        mul *= 256;
      }
      this.pos += n;
      return v;
    }
    u64() {
      return this.uN(8);
    }
    offset() {
      const n = this.sizeOfOffsets;
      this.need(n);
      for (let i = 0; i < n; i++) {
        if (this.view.getUint8(this.pos + i) !== 255) return this.uN(n);
      }
      this.pos += n;
      return null;
    }
    length() {
      return this.uN(this.sizeOfLengths);
    }
    lengthOrUndefined() {
      const n = this.sizeOfLengths;
      this.need(n);
      for (let i = 0; i < n; i++) {
        if (this.view.getUint8(this.pos + i) !== 255) return this.uN(n);
      }
      this.pos += n;
      return null;
    }
    bytes(n) {
      this.need(n);
      const b = this.buf.subarray(this.pos, this.pos + n);
      this.pos += n;
      return b;
    }
    skip(n) {
      this.need(n);
      this.pos += n;
    }
    ascii(n) {
      return String.fromCharCode(...this.bytes(n));
    }
    align(a, origin = 0) {
      const rel = this.pos - origin;
      this.pos = origin + Math.ceil(rel / a) * a;
    }
  }
  const utf8 = new TextDecoder("utf-8");
  function decodeCString(b) {
    const z = b.indexOf(0);
    return utf8.decode(z >= 0 ? b.subarray(0, z) : b);
  }
  function decodeUtf8(b) {
    return utf8.decode(b);
  }
  function log2Floor(v) {
    let r = 0;
    while (v >= 2) {
      v = Math.floor(v / 2);
      r++;
    }
    return r;
  }
  function limitEncSize(v) {
    return Math.floor(log2Floor(Math.max(1, v)) / 8) + 1;
  }
  function product(dims) {
    let p = 1;
    for (const d of dims) p *= d;
    return p;
  }
  async function btree1Node(ctx, addr, keySize, kHint = 32) {
    const O = ctx.sizeOfOffsets;
    const headerSize = 8 + 2 * O;
    const guess = headerSize + 2 * kHint * (keySize + O) + keySize;
    const head = await ctx.readAtLeast(addr, headerSize, guess);
    const h = ctx.wrap(head);
    if (h.ascii(4) !== "TREE") {
      throw new Error(`HDF5: expected v1 B-tree node at ${addr}`);
    }
    h.u8();
    const level = h.u8();
    const used2 = h.u16();
    const bodySize = used2 * (keySize + O) + keySize;
    const c = headerSize + bodySize <= head.length ? ctx.wrap(head, headerSize) : await ctx.cursor(addr + headerSize, bodySize);
    const entries = [];
    for (let i = 0; i < used2; i++) {
      const key = c.bytes(keySize);
      const child = c.offset();
      if (child !== null) entries.push({
        key,
        child
      });
    }
    return {
      level,
      entries,
      lastKey: c.bytes(keySize)
    };
  }
  async function btree1Leaves(ctx, addr, keySize, kHint = 32) {
    const node = await btree1Node(ctx, addr, keySize, kHint);
    if (node.level === 0) return node.entries;
    const sub = await Promise.all(node.entries.map((e) => btree1Leaves(ctx, e.child, keySize, kHint)));
    return sub.flat();
  }
  async function btree2Records(ctx, addr) {
    const O = ctx.sizeOfOffsets;
    const h = await ctx.cursor(addr, 16 + O + 2 + ctx.sizeOfLengths);
    if (h.ascii(4) !== "BTHD") {
      throw new Error(`HDF5: expected v2 B-tree header at ${addr}`);
    }
    h.u8();
    h.u8();
    const nodeSize = h.u32();
    const recordSize = h.u16();
    const depth = h.u16();
    h.skip(2);
    const root2 = h.offset();
    const rootRecords = h.u16();
    if (root2 === null || rootRecords === 0) return [];
    const PREFIX = 10;
    const maxNrec = [
      Math.floor((nodeSize - PREFIX) / recordSize)
    ];
    const cumMaxNrec = [
      maxNrec[0]
    ];
    const cumMaxNrecSize = [
      0
    ];
    const maxNrecSize = limitEncSize(maxNrec[0]);
    for (let d = 1; d <= depth; d++) {
      const ptr = O + maxNrecSize + (d > 1 ? cumMaxNrecSize[d - 1] : 0);
      const m = Math.floor((nodeSize - (PREFIX + ptr)) / (recordSize + ptr));
      maxNrec.push(m);
      cumMaxNrec.push((m + 1) * cumMaxNrec[d - 1] + m);
      cumMaxNrecSize.push(limitEncSize(cumMaxNrec[d]));
    }
    const walk = async (nodeAddr, nrec, d) => {
      if (d === 0) {
        const c2 = await ctx.cursor(nodeAddr, 6 + nrec * recordSize);
        if (c2.ascii(4) !== "BTLF") {
          throw new Error(`HDF5: expected v2 B-tree leaf at ${nodeAddr}`);
        }
        c2.skip(2);
        const recs2 = [];
        for (let i = 0; i < nrec; i++) recs2.push(c2.bytes(recordSize));
        return recs2;
      }
      const totalSize = d > 1 ? cumMaxNrecSize[d - 1] : 0;
      const ptrSize = O + maxNrecSize + totalSize;
      const c = await ctx.cursor(nodeAddr, 6 + nrec * recordSize + (nrec + 1) * ptrSize);
      if (c.ascii(4) !== "BTIN") {
        throw new Error(`HDF5: expected v2 B-tree internal node at ${nodeAddr}`);
      }
      c.skip(2);
      const recs = [];
      for (let i = 0; i < nrec; i++) recs.push(c.bytes(recordSize));
      const children = [];
      for (let i = 0; i <= nrec; i++) {
        const child = c.offset();
        const n = c.uN(maxNrecSize);
        if (totalSize) c.skip(totalSize);
        if (child !== null && n > 0) children.push(walk(child, n, d - 1));
      }
      const sub = await Promise.all(children);
      return [
        ...recs,
        ...sub.flat()
      ];
    };
    return walk(root2, rootRecords, depth);
  }
  function boxMeetsRange(lo, hi, a, b) {
    const n = lo.length;
    let k = 0;
    while (k < n && a[k] >= lo[k] && a[k] <= hi[k]) k++;
    if (k === n) return true;
    for (let j = k; j >= 0; j--) {
      const v = Math.max(lo[j], a[j] + 1);
      if (v > hi[j]) continue;
      for (let d = 0; d < n; d++) {
        const p = d < j ? a[d] : d === j ? v : lo[d];
        if (p !== b[d]) return p < b[d];
      }
      return true;
    }
    return false;
  }
  class ChunkTree {
    constructor(ctx, root2, ndims, chunkShape, kHint = 32) {
      this.ctx = ctx;
      this.root = root2;
      this.chunkShape = chunkShape;
      this.kHint = kHint;
      this.inner = /* @__PURE__ */ new Map();
      this.reading = /* @__PURE__ */ new Map();
      this.keySize = 8 + 8 * ndims;
    }
    async search(lo, hi, visit, skip) {
      const walk = async (addr, leaf) => {
        const node = await this.node(addr, leaf);
        if (node.level === 0) {
          visit(addr, this.refs(node));
          return;
        }
        const children = [];
        this.eachChild(node, (child, a, b) => {
          if (!boxMeetsRange(lo, hi, a, b)) return;
          if (node.level === 1 && (skip == null ? void 0 : skip(child))) return;
          children.push(walk(child, node.level === 1));
        });
        await Promise.all(children);
      };
      await walk(this.root, false);
    }
    async readInner(stop) {
      const walk = async (addr) => {
        if (stop()) return false;
        const node = await this.node(addr, false);
        if (node.level <= 1) return true;
        for (const e of node.entries) {
          if (!await walk(e.child)) return false;
        }
        return true;
      };
      await walk(this.root);
    }
    node(addr, leaf) {
      const kept = this.inner.get(addr) ?? this.reading.get(addr);
      if (kept) return kept;
      const p = btree1Node(this.ctx, addr, this.keySize, this.kHint);
      if (leaf) {
        this.reading.set(addr, p);
        void p.then(() => this.reading.delete(addr), () => this.reading.delete(addr));
      } else {
        this.inner.set(addr, p);
        p.catch(() => this.inner.delete(addr));
      }
      return p;
    }
    eachChild(node, fn) {
      const keys = node.entries.map((e) => this.gridKey(e.key));
      keys.push(this.gridKey(node.lastKey));
      for (let i = 0; i < node.entries.length; i++) {
        fn(node.entries[i].child, keys[i], keys[i + 1]);
      }
    }
    gridKey(key) {
      const k = this.ctx.wrap(key);
      k.skip(8);
      return this.chunkShape.map((c) => Math.floor(k.u64() / c));
    }
    refs(node) {
      const rank = this.chunkShape.length;
      return node.entries.map((e) => {
        const k = this.ctx.wrap(e.key);
        const size = k.u32();
        const filterMask = k.u32();
        const offset = [];
        for (let i = 0; i < rank; i++) offset.push(k.u64());
        return {
          offset,
          address: this.ctx.base + e.child,
          size,
          filterMask
        };
      });
    }
  }
  const FILTER_NAMES = {
    1: "deflate",
    2: "shuffle",
    3: "fletcher32",
    4: "szip",
    5: "nbit",
    6: "scaleoffset",
    32001: "blosc",
    32004: "lz4",
    32008: "bitshuffle",
    32015: "zstd"
  };
  async function decodeChunk(stored, filters, filterMask, elementSize) {
    let buf = stored;
    for (let i = filters.length - 1; i >= 0; i--) {
      if (filterMask & 1 << i) continue;
      const f = filters[i];
      switch (f.id) {
        case 1:
          buf = await inflate(buf);
          break;
        case 2:
          buf = unshuffle(buf, f.clientData[0] || elementSize);
          break;
        case 3:
          buf = buf.subarray(0, Math.max(0, buf.length - 4));
          break;
        case 32004:
          buf = lz4HdfDecode(buf);
          break;
        default:
          throw new Error(`HDF5: unsupported filter ${f.id} (${f.name || FILTER_NAMES[f.id] || "unknown"})`);
      }
    }
    return buf;
  }
  async function inflate(data) {
    const stream = new Blob([
      data
    ]).stream().pipeThrough(new DecompressionStream("deflate"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  function unshuffle(src, elementSize) {
    if (elementSize <= 1) return src;
    const n = Math.floor(src.length / elementSize);
    const out = new Uint8Array(src.length);
    for (let b = 0; b < elementSize; b++) {
      const plane = b * n;
      for (let i = 0, o = b; i < n; i++, o += elementSize) {
        out[o] = src[plane + i];
      }
    }
    const tail = n * elementSize;
    if (tail < src.length) out.set(src.subarray(tail), tail);
    return out;
  }
  function lz4HdfDecode(src) {
    const view = new DataView(src.buffer, src.byteOffset, src.byteLength);
    if (src.length < 12) throw new Error("HDF5 LZ4: truncated header");
    const origSize = view.getUint32(0) * 2 ** 32 + view.getUint32(4);
    let blockSize = view.getUint32(8);
    if (blockSize === 0) blockSize = origSize;
    const out = new Uint8Array(origSize);
    let ip = 12;
    let op = 0;
    while (op < origSize) {
      const bs = Math.min(blockSize, origSize - op);
      if (ip + 4 > src.length) throw new Error("HDF5 LZ4: truncated block");
      const cs = view.getUint32(ip);
      ip += 4;
      if (cs === bs) {
        out.set(src.subarray(ip, ip + cs), op);
      } else {
        const n = lz4DecodeBlock(src.subarray(ip, ip + cs), out, op, bs);
        if (n !== bs) {
          throw new Error(`HDF5 LZ4: block decoded to ${n} bytes, expected ${bs}`);
        }
      }
      ip += cs;
      op += bs;
    }
    return out;
  }
  function lz4DecodeBlock(src, dst, dstPos, maxLen) {
    let ip = 0;
    let op = dstPos;
    const end = dstPos + maxLen;
    while (ip < src.length) {
      const token = src[ip++];
      let lit = token >>> 4;
      if (lit === 15) {
        let b;
        do {
          b = src[ip++];
          lit += b;
        } while (b === 255);
      }
      if (op + lit > end || ip + lit > src.length) {
        throw new Error("HDF5 LZ4: corrupt block (literal overrun)");
      }
      dst.set(src.subarray(ip, ip + lit), op);
      ip += lit;
      op += lit;
      if (ip >= src.length) break;
      const offset = src[ip] | src[ip + 1] << 8;
      ip += 2;
      let len = token & 15;
      if (len === 15) {
        let b;
        do {
          b = src[ip++];
          len += b;
        } while (b === 255);
      }
      len += 4;
      let m = op - offset;
      if (offset === 0 || m < dstPos || op + len > end) {
        throw new Error("HDF5 LZ4: corrupt block (bad match)");
      }
      if (offset >= len) {
        dst.copyWithin(op, m, m + len);
        op += len;
      } else {
        for (let k = 0; k < len; k++) dst[op++] = dst[m++];
      }
    }
    return op - dstPos;
  }
  const _f32Scratch = new Float32Array(1);
  const _u32Scratch = new Uint32Array(_f32Scratch.buffer);
  function float32ToFloat16Bits(f322) {
    _f32Scratch[0] = f322;
    const bits = _u32Scratch[0];
    const sign = bits >> 31 & 1;
    let exp = bits >> 23 & 255;
    let frac = bits & 8388607;
    if (exp === 255) {
      return sign << 15 | 31744 | (frac ? 1 : 0);
    }
    if (exp === 0) {
      return sign << 15;
    }
    exp = exp - 127 + 15;
    if (exp >= 31) {
      return sign << 15 | 31744;
    }
    if (exp <= 0) {
      return sign << 15;
    }
    frac = frac >> 13;
    return sign << 15 | exp << 10 | frac;
  }
  function float16BitsToFloat32(bits) {
    const sign = bits >> 15 & 1;
    const exp = bits >> 10 & 31;
    const mant = bits & 1023;
    if (exp === 0) {
      return (sign ? -1 : 1) * 2 ** -14 * (mant / 1024);
    }
    if (exp === 31) {
      return mant ? NaN : sign ? -Infinity : Infinity;
    }
    return (sign ? -1 : 1) * 2 ** (exp - 15) * (1 + mant / 1024);
  }
  let _u16ToF16Lut = null;
  function getUint16ToFloat16Lut() {
    if (!_u16ToF16Lut) {
      _u16ToF16Lut = new Uint16Array(65536);
      for (let i = 0; i < 65536; i++) _u16ToF16Lut[i] = float32ToFloat16Bits(i / 65535);
    }
    return _u16ToF16Lut;
  }
  let _f16ToF32Lut = null;
  function getFloat16ToFloat32Lut() {
    if (!_f16ToF32Lut) {
      _f16ToF32Lut = new Float32Array(65536);
      for (let i = 0; i < 65536; i++) _f16ToF32Lut[i] = float16BitsToFloat32(i);
    }
    return _f16ToF32Lut;
  }
  uint16ToFloat16 = function(uint16Data) {
    const lut = getUint16ToFloat16Lut();
    const float16Data = new Uint16Array(uint16Data.length);
    for (let i = 0; i < uint16Data.length; i++) {
      float16Data[i] = lut[uint16Data[i]];
    }
    return float16Data;
  };
  const MSG = {
    DATASPACE: 1,
    LINK_INFO: 2,
    DATATYPE: 3,
    LINK: 6,
    LAYOUT: 8,
    FILTERS: 11,
    ATTRIBUTE: 12,
    CONTINUATION: 16,
    SYMBOL_TABLE: 17,
    ATTRIBUTE_INFO: 21
  };
  function parseDataspace(c) {
    const version = c.u8();
    const rank = c.u8();
    const flags = c.u8();
    let isNull = false;
    if (version === 1) {
      c.skip(5);
    } else if (version === 2) {
      isNull = c.u8() === 2;
    } else {
      throw new Error(`HDF5: unsupported dataspace version ${version}`);
    }
    const dims = [];
    for (let i = 0; i < rank; i++) dims.push(c.length());
    const maxDims = [];
    if (flags & 1) {
      for (let i = 0; i < rank; i++) {
        maxDims.push(c.lengthOrUndefined() ?? Number.POSITIVE_INFINITY);
      }
    }
    return {
      dims,
      maxDims,
      isNull
    };
  }
  function dataspaceSize(ds) {
    if (ds.isNull) return 0;
    let n = 1;
    for (const d of ds.dims) n *= d;
    return n;
  }
  const DT = {
    FIXED: 0,
    FLOAT: 1,
    STRING: 3,
    ENUM: 8,
    VLEN: 9,
    ARRAY: 10
  };
  function parseDatatype(c) {
    const classAndVersion = c.u8();
    const cls = classAndVersion & 15;
    const version = classAndVersion >> 4;
    const bits = c.u8() | c.u8() << 8 | c.u8() << 16;
    const size = c.u32();
    const dt = {
      cls,
      size,
      littleEndian: (bits & 1) === 0,
      signed: false,
      strPad: 0
    };
    switch (cls) {
      case DT.FIXED:
        dt.signed = (bits & 8) !== 0;
        c.skip(4);
        break;
      case DT.FLOAT:
        dt.signed = true;
        c.skip(12);
        break;
      case DT.STRING:
        dt.strPad = bits & 15;
        dt.littleEndian = true;
        break;
      case DT.ENUM:
        dt.base = parseDatatype(c);
        dt.littleEndian = dt.base.littleEndian;
        dt.signed = dt.base.signed;
        break;
      case DT.VLEN:
        dt.vlenString = (bits & 15) === 1;
        dt.strPad = bits >> 4 & 15;
        dt.base = parseDatatype(c);
        break;
      case DT.ARRAY: {
        const ndims = c.u8();
        if (version < 3) c.skip(3);
        const dims = [];
        for (let i = 0; i < ndims; i++) dims.push(c.u32());
        if (version < 3) c.skip(4 * ndims);
        dt.arrayDims = dims;
        dt.base = parseDatatype(c);
        dt.littleEndian = dt.base.littleEndian;
        dt.signed = dt.base.signed;
        break;
      }
    }
    return dt;
  }
  function parseLayout(c) {
    const version = c.u8();
    if (version === 1 || version === 2) {
      const ndims2 = c.u8();
      const cls2 = c.u8();
      c.skip(5);
      const address = cls2 !== 0 ? c.offset() : null;
      const dims2 = [];
      for (let i = 0; i < ndims2; i++) dims2.push(c.u32());
      if (cls2 === 0) {
        const size = c.u32();
        return {
          kind: "compact",
          data: c.bytes(size)
        };
      }
      if (cls2 === 1) {
        let size = 1;
        for (const d of dims2) size *= d;
        return {
          kind: "contiguous",
          address,
          size
        };
      }
      return {
        kind: "chunked",
        dims: dims2,
        index: {
          type: "btree1",
          address
        }
      };
    }
    if (version < 3 || version > 5) {
      throw new Error(`HDF5: unsupported layout message version ${version}`);
    }
    const cls = c.u8();
    if (cls === 0) {
      const size = c.u16();
      return {
        kind: "compact",
        data: c.bytes(size)
      };
    }
    if (cls === 1) {
      return {
        kind: "contiguous",
        address: c.offset(),
        size: c.length()
      };
    }
    if (cls === 3) return {
      kind: "virtual"
    };
    if (cls !== 2) throw new Error(`HDF5: unknown layout class ${cls}`);
    if (version === 3) {
      const ndims2 = c.u8();
      const address = c.offset();
      const dims2 = [];
      for (let i = 0; i < ndims2; i++) dims2.push(c.u32());
      return {
        kind: "chunked",
        dims: dims2,
        index: {
          type: "btree1",
          address
        }
      };
    }
    const flags = c.u8();
    const ndims = c.u8();
    const encLen = c.u8();
    const dims = [];
    for (let i = 0; i < ndims; i++) dims.push(c.uN(encLen));
    const indexType = c.u8();
    let index;
    switch (indexType) {
      case 1: {
        let filteredSize = null;
        let filterMask = 0;
        if (flags & 2) {
          filteredSize = c.length();
          filterMask = c.u32();
        }
        index = {
          type: "single",
          address: c.offset(),
          filteredSize,
          filterMask
        };
        break;
      }
      case 2:
        index = {
          type: "implicit",
          address: c.offset()
        };
        break;
      case 3:
        c.skip(1);
        index = {
          type: "farray",
          address: c.offset()
        };
        break;
      case 4:
        index = {
          type: "unsupported",
          name: "extensible array"
        };
        break;
      case 5:
        index = {
          type: "unsupported",
          name: "version 2 B-tree"
        };
        break;
      default:
        index = {
          type: "unsupported",
          name: `type ${indexType}`
        };
    }
    return {
      kind: "chunked",
      dims,
      index
    };
  }
  function parseFilters(c) {
    const version = c.u8();
    const n = c.u8();
    if (version === 1) c.skip(6);
    const out = [];
    for (let i = 0; i < n; i++) {
      const id = c.u16();
      const nameLen = version === 1 || id >= 256 ? c.u16() : 0;
      const flags = c.u16();
      const nValues = c.u16();
      let name = "";
      if (nameLen > 0) {
        const raw = c.bytes(nameLen);
        const z = raw.indexOf(0);
        name = decodeUtf8(z >= 0 ? raw.subarray(0, z) : raw);
        if (version === 1) c.skip((8 - nameLen % 8) % 8);
      }
      const clientData = [];
      for (let k = 0; k < nValues; k++) clientData.push(c.u32());
      if (version === 1 && nValues % 2 === 1) c.skip(4);
      out.push({
        id,
        name: name || FILTER_NAMES[id] || `filter ${id}`,
        clientData,
        optional: (flags & 1) !== 0
      });
    }
    return out;
  }
  function parseAttribute(c) {
    const version = c.u8();
    const flags = c.u8();
    const nameSize = c.u16();
    const dtSize = c.u16();
    const dsSize = c.u16();
    if (version === 3) c.skip(1);
    const pad = (n2) => version === 1 ? Math.ceil(n2 / 8) * 8 : n2;
    const nameBytes = c.bytes(nameSize);
    c.skip(pad(nameSize) - nameSize);
    const z = nameBytes.indexOf(0);
    const name = decodeUtf8(z >= 0 ? nameBytes.subarray(0, z) : nameBytes);
    const shared = version > 1 && (flags & 3) !== 0;
    const dtStart = c.pos;
    const datatype = parseDatatype(c.sub(dtStart, dtSize));
    c.pos = dtStart + pad(dtSize);
    const dsStart = c.pos;
    const dataspace = shared ? {
      dims: [],
      maxDims: [],
      isNull: true
    } : parseDataspace(c.sub(dsStart, dsSize));
    c.pos = dsStart + pad(dsSize);
    const n = dataspaceSize(dataspace);
    const data = c.bytes(Math.min(c.remaining, n * datatype.size));
    return {
      name,
      datatype,
      dataspace,
      data,
      shared
    };
  }
  function parseLink(c) {
    const version = c.u8();
    if (version !== 1) throw new Error(`HDF5: unsupported link version ${version}`);
    const flags = c.u8();
    const linkType = flags & 8 ? c.u8() : 0;
    if (flags & 4) c.skip(8);
    if (flags & 16) c.skip(1);
    const nameLen = c.uN(1 << (flags & 3));
    const name = decodeUtf8(c.bytes(nameLen));
    if (linkType === 0) return {
      name,
      linkType,
      address: c.offset()
    };
    if (linkType === 1) {
      const len = c.u16();
      return {
        name,
        linkType,
        address: null,
        target: decodeUtf8(c.bytes(len))
      };
    }
    return {
      name,
      linkType,
      address: null
    };
  }
  function parseLinkInfo(c) {
    c.u8();
    const flags = c.u8();
    if (flags & 1) c.skip(8);
    return {
      heapAddress: c.offset(),
      nameIndexAddress: c.offset()
    };
  }
  function parseAttributeInfo(c) {
    c.u8();
    const flags = c.u8();
    if (flags & 1) c.skip(2);
    return {
      heapAddress: c.offset(),
      nameIndexAddress: c.offset()
    };
  }
  function parseSymbolTable(c) {
    const btreeAddress = c.offset();
    const heapAddress = c.offset();
    if (btreeAddress === null || heapAddress === null) {
      throw new Error("HDF5: symbol table message with undefined address");
    }
    return {
      btreeAddress,
      heapAddress
    };
  }
  const OBJECT_HEADER_GUESS = 1024;
  class Hdf5Context {
    constructor(meta, base, sizeOfOffsets, sizeOfLengths, k) {
      this.meta = meta;
      this.base = base;
      this.sizeOfOffsets = sizeOfOffsets;
      this.sizeOfLengths = sizeOfLengths;
      this.k = k;
      this.headers = /* @__PURE__ */ new Map();
    }
    async read(addr, length) {
      const buf = await this.meta.read(this.base + addr, length);
      if (buf.length < length) {
        throw new Error(`HDF5: unexpected EOF reading ${length} bytes at address ${addr}`);
      }
      return buf;
    }
    async readAtLeast(addr, min, want) {
      const buf = await this.meta.read(this.base + addr, Math.max(min, want));
      if (buf.length < min) {
        throw new Error(`HDF5: unexpected EOF reading ${min} bytes at address ${addr}`);
      }
      return buf;
    }
    async within(head, headAddr, addr, length) {
      const rel = addr - headAddr;
      if (rel >= 0 && rel + length <= head.length) {
        return this.wrap(head.subarray(rel, rel + length));
      }
      return this.cursor(addr, length);
    }
    async cursor(addr, length) {
      return this.wrap(await this.read(addr, length));
    }
    wrap(buf, pos = 0) {
      return new Cursor(buf, pos, this.sizeOfOffsets, this.sizeOfLengths);
    }
    objectHeader(addr) {
      let p = this.headers.get(addr);
      if (!p) {
        p = this.readObjectHeader(addr);
        this.headers.set(addr, p);
        p.catch(() => this.headers.delete(addr));
      }
      return p;
    }
    async readObjectHeader(addr) {
      const sig = await this.readAtLeast(addr, 16, OBJECT_HEADER_GUESS);
      if (sig[0] === 79 && sig[1] === 72 && sig[2] === 68 && sig[3] === 82) {
        return this.readHeaderV2(addr, sig);
      }
      if (sig[0] === 1) return this.readHeaderV1(addr, sig);
      throw new Error(`HDF5: no object header at address ${addr}`);
    }
    async readHeaderV1(addr, head) {
      const p = this.wrap(head);
      p.skip(2);
      const nMessages = p.u16();
      p.skip(4);
      const headerSize = p.u32();
      const out = [];
      const blocks = [
        [
          addr + 16,
          headerSize
        ]
      ];
      while (blocks.length > 0 && out.length < nMessages) {
        const [a, len] = blocks.shift();
        const c = await this.within(head, addr, a, len);
        while (c.remaining >= 8 && out.length < nMessages) {
          const type = c.u16();
          const size = c.u16();
          const flags = c.u8();
          c.skip(3);
          const data = c.bytes(Math.min(size, c.remaining));
          out.push({
            type,
            flags,
            data
          });
          if (type === MSG.CONTINUATION) {
            const cc = this.wrap(data);
            const off = cc.offset();
            const clen = cc.length();
            if (off !== null) blocks.push([
              off,
              clen
            ]);
          }
        }
      }
      return out;
    }
    async readHeaderV2(addr, head) {
      const pre = this.wrap(head);
      pre.skip(5);
      const flags = pre.u8();
      let prefix = 6;
      if (flags & 32) prefix += 16;
      if (flags & 16) prefix += 4;
      const sizeLen = 1 << (flags & 3);
      pre.pos = prefix;
      const chunk0Size = pre.uN(sizeLen);
      prefix += sizeLen;
      const trackOrder = (flags & 4) !== 0;
      const out = [];
      const parse = (c, blocks2) => {
        const hdr = trackOrder ? 6 : 4;
        while (c.remaining >= hdr) {
          const type = c.u8();
          const size = c.u16();
          const mflags = c.u8();
          if (trackOrder) c.skip(2);
          if (size > c.remaining) break;
          const data = c.bytes(size);
          out.push({
            type,
            flags: mflags,
            data
          });
          if (type === MSG.CONTINUATION) {
            const cc = this.wrap(data);
            const off = cc.offset();
            const len = cc.length();
            if (off !== null) blocks2.push([
              off,
              len
            ]);
          }
        }
      };
      const blocks = [];
      parse(await this.within(head, addr, addr + prefix, chunk0Size), blocks);
      while (blocks.length > 0) {
        const [a, len] = blocks.shift();
        parse(await this.cursor(a + 4, len - 8), blocks);
      }
      return out;
    }
  }
  class FractalHeap {
    constructor(ctx, idLength, filtered, maxManagedSize, width, startBlockSize, maxDirectBlockSize, maxHeapBits, rootAddress, rootRows) {
      this.ctx = ctx;
      this.idLength = idLength;
      this.filtered = filtered;
      this.maxManagedSize = maxManagedSize;
      this.width = width;
      this.startBlockSize = startBlockSize;
      this.maxDirectBlockSize = maxDirectBlockSize;
      this.maxHeapBits = maxHeapBits;
      this.rootAddress = rootAddress;
      this.rootRows = rootRows;
      this.iblocks = /* @__PURE__ */ new Map();
    }
    static async open(ctx, addr) {
      const O = ctx.sizeOfOffsets;
      const L = ctx.sizeOfLengths;
      const c = await ctx.cursor(addr, 14 + 12 * L + 3 * O + 8);
      if (c.ascii(4) !== "FRHP") {
        throw new Error(`HDF5: expected fractal heap header at ${addr}`);
      }
      c.u8();
      const idLength = c.u16();
      const filterLen = c.u16();
      c.u8();
      const maxManagedSize = c.u32();
      c.length();
      c.offset();
      c.length();
      c.offset();
      c.length();
      c.length();
      c.length();
      c.length();
      c.length();
      c.length();
      c.length();
      c.length();
      const width = c.u16();
      const startBlockSize = c.length();
      const maxDirectBlockSize = c.length();
      const maxHeapBits = c.u16();
      c.u16();
      const rootAddress = c.offset();
      const rootRows = c.u16();
      return new FractalHeap(ctx, idLength, filterLen > 0, maxManagedSize, width, startBlockSize, maxDirectBlockSize, maxHeapBits, rootAddress, rootRows);
    }
    get offsetSize() {
      return Math.ceil(this.maxHeapBits / 8);
    }
    get lengthSize() {
      const dirBits = log2Floor(this.maxDirectBlockSize);
      return Math.min(Math.ceil(dirBits / 8), Math.floor(log2Floor(Math.max(1, this.maxManagedSize)) / 8) + 1);
    }
    rowBlockSize(r) {
      return r === 0 ? this.startBlockSize : this.startBlockSize * 2 ** (r - 1);
    }
    get maxDirectRows() {
      return log2Floor(this.maxDirectBlockSize) - log2Floor(this.startBlockSize) + 2;
    }
    async get(id) {
      const kind = id[0] >> 4 & 3;
      if (kind === 2) {
        const extended = this.idLength > 17;
        const len = extended ? ((id[0] & 15) << 8 | id[1]) + 1 : (id[0] & 15) + 1;
        const start = extended ? 2 : 1;
        return id.subarray(start, start + len);
      }
      if (kind !== 0) throw new Error("HDF5: huge fractal heap objects unsupported");
      if (this.filtered) throw new Error("HDF5: filtered fractal heaps unsupported");
      const c = this.ctx.wrap(id, 1);
      const offset = c.uN(this.offsetSize);
      const length = c.uN(this.lengthSize);
      const blockAddr = await this.directBlockFor(offset);
      return this.ctx.read(blockAddr.address + (offset - blockAddr.blockOffset), length);
    }
    async directBlockFor(offset) {
      if (this.rootAddress === null) throw new Error("HDF5: empty fractal heap");
      if (this.rootRows === 0) {
        return {
          address: this.rootAddress,
          blockOffset: 0
        };
      }
      let iaddr = this.rootAddress;
      let nrows = this.rootRows;
      let base = 0;
      for (; ; ) {
        const ib = await this.indirectBlock(iaddr, nrows);
        let rel = offset - base;
        let row = 0;
        while (row < ib.nrows) {
          const span = this.rowBlockSize(row) * this.width;
          if (rel < span) break;
          rel -= span;
          row++;
        }
        if (row >= ib.nrows) {
          throw new Error(`HDF5: heap offset ${offset} outside fractal heap`);
        }
        const bs = this.rowBlockSize(row);
        const col = Math.floor(rel / bs);
        const child = ib.children[row * this.width + col];
        if (child === null || child === void 0) {
          throw new Error(`HDF5: heap offset ${offset} in unallocated block`);
        }
        const blockOffset = offset - (rel - col * bs);
        if (row < this.maxDirectRows) return {
          address: child,
          blockOffset
        };
        iaddr = child;
        nrows = log2Floor(bs) - (log2Floor(this.startBlockSize) + log2Floor(this.width)) + 1;
        base = blockOffset;
      }
    }
    indirectBlock(addr, nrows) {
      let p = this.iblocks.get(addr);
      if (!p) {
        p = this.readIndirectBlock(addr, nrows);
        this.iblocks.set(addr, p);
      }
      return p;
    }
    async readIndirectBlock(addr, nrows) {
      const O = this.ctx.sizeOfOffsets;
      const directRows = Math.min(nrows, this.maxDirectRows);
      const nDirect = directRows * this.width;
      const nIndirect = (nrows - directRows) * this.width;
      const headerSize = 5 + O + this.offsetSize;
      const c = await this.ctx.cursor(addr, headerSize + (nDirect + nIndirect) * O);
      if (c.ascii(4) !== "FHIB") {
        throw new Error(`HDF5: expected fractal heap indirect block at ${addr}`);
      }
      c.skip(1 + O + this.offsetSize);
      const children = [];
      for (let i = 0; i < nDirect + nIndirect; i++) children.push(c.offset());
      return {
        children,
        nrows
      };
    }
  }
  const EMPTY = new Uint8Array(0);
  function httpRangeSource(url, opts = {}) {
    const doFetch = opts.fetch ?? globalThis.fetch.bind(globalThis);
    return {
      async read(offset, length, signal) {
        var _a2, _b2, _c2;
        if (length <= 0) return EMPTY;
        const res = await doFetch(url, {
          headers: {
            Range: `bytes=${offset}-${offset + length - 1}`
          },
          cache: "no-store",
          signal
        });
        if (res.status === 416) {
          await ((_a2 = res.body) == null ? void 0 : _a2.cancel());
          return EMPTY;
        }
        if (res.status === 200) {
          await ((_b2 = res.body) == null ? void 0 : _b2.cancel());
          throw new Error(`HDF5: server ignored the HTTP Range header (got 200 instead of 206) for ${url}; byte-range access is required`);
        }
        if (res.status !== 206) {
          await ((_c2 = res.body) == null ? void 0 : _c2.cancel());
          throw new Error(`HDF5: HTTP ${res.status} ${res.statusText} reading bytes ${offset}+${length} of ${url}`);
        }
        const buf = new Uint8Array(await res.arrayBuffer());
        return buf.length > length ? buf.subarray(0, length) : buf;
      }
    };
  }
  function blobRangeSource(blob2) {
    return {
      async read(offset, length) {
        if (length <= 0 || offset >= blob2.size) return EMPTY;
        return new Uint8Array(await blob2.slice(offset, offset + length).arrayBuffer());
      }
    };
  }
  function cachedRangeSource(src, opts = {}) {
    const pageSize = opts.pageSize ?? 64 * 1024;
    let maxPages = Math.max(1, opts.maxPages ?? 512);
    const maxGap = opts.maxGapPages ?? 2;
    const maxRunPages = Math.max(1, Math.floor((opts.maxRequestBytes ?? 8 * 1024 * 1024) / pageSize));
    const pages = /* @__PURE__ */ new Map();
    let pending = /* @__PURE__ */ new Map();
    let flushScheduled = false;
    function evict() {
      while (pages.size > maxPages) {
        const oldest = pages.keys().next().value;
        pages.delete(oldest);
      }
    }
    function insert(i, p) {
      pages.set(i, p);
      p.catch(() => {
        if (pages.get(i) === p) pages.delete(i);
      });
      evict();
    }
    function getPage(i) {
      const hit = pages.get(i);
      if (hit) {
        pages.delete(i);
        pages.set(i, hit);
        return hit;
      }
      let waiter;
      const p = new Promise((resolve2, reject) => {
        waiter = {
          resolve: resolve2,
          reject
        };
      });
      pending.set(i, waiter);
      insert(i, p);
      if (!flushScheduled) {
        flushScheduled = true;
        setTimeout(flush2, 0);
      }
      return p;
    }
    function flush2() {
      flushScheduled = false;
      const batch = pending;
      pending = /* @__PURE__ */ new Map();
      const idx = [
        ...batch.keys()
      ].sort((a, b) => a - b);
      let k = 0;
      while (k < idx.length) {
        const start = idx[k];
        let end = start;
        k++;
        while (k < idx.length && idx[k] - end - 1 <= maxGap && idx[k] - start < maxRunPages) {
          end = idx[k];
          k++;
        }
        fetchRun(start, end, batch);
      }
    }
    function fetchRun(start, end, batch) {
      const n = end - start + 1;
      src.read(start * pageSize, n * pageSize).then((buf) => {
        for (let i = start; i <= end; i++) {
          const lo = Math.min(buf.length, (i - start) * pageSize);
          const page = buf.subarray(lo, Math.min(buf.length, lo + pageSize));
          const w = batch.get(i);
          if (w) w.resolve(page);
          else if (!pages.has(i)) insert(i, Promise.resolve(page));
        }
      }, (err) => {
        var _a2;
        for (let i = start; i <= end; i++) (_a2 = batch.get(i)) == null ? void 0 : _a2.reject(err);
      });
    }
    return {
      setMaxPages(n) {
        maxPages = Math.max(1, n);
        evict();
      },
      async read(offset, length) {
        if (length <= 0) return EMPTY;
        const first = Math.floor(offset / pageSize);
        const last = Math.floor((offset + length - 1) / pageSize);
        const ps = [];
        for (let i = first; i <= last; i++) ps.push(getPage(i));
        const bufs = await Promise.all(ps);
        const skip = offset - first * pageSize;
        if (bufs.length === 1) {
          const b = bufs[0];
          return b.subarray(Math.min(skip, b.length), skip + length);
        }
        const out = new Uint8Array(length);
        let n = 0;
        for (let j = 0; j < bufs.length; j++) {
          const b = bufs[j];
          const from = j === 0 ? Math.min(skip, b.length) : 0;
          const part = b.subarray(from, from + (length - n));
          out.set(part, n);
          n += part.length;
          if (b.length < pageSize) break;
        }
        return n === length ? out : out.subarray(0, n);
      }
    };
  }
  const SIGNATURE = [
    137,
    72,
    68,
    70,
    13,
    10,
    26,
    10
  ];
  function retryable(p, forget) {
    p.catch(forget);
    return p;
  }
  function childPath(parent, name) {
    return parent === "/" ? `/${name}` : `${parent}/${name}`;
  }
  class Hdf5File {
    constructor(ctx, rootAddress) {
      this.ctx = ctx;
      this.rootAddress = rootAddress;
      this.nodes = /* @__PURE__ */ new Map();
    }
    static async open(src, opts = {}) {
      const meta = opts.meta ?? cachedRangeSource(src, opts.cache);
      let sbPos = -1;
      for (let pos = 0; pos <= 1 << 24; pos = pos === 0 ? 512 : pos * 2) {
        const b = await meta.read(pos, 8);
        if (b.length < 8) break;
        if (SIGNATURE.every((v, i) => b[i] === v)) {
          sbPos = pos;
          break;
        }
      }
      if (sbPos < 0) throw new Error("HDF5: superblock signature not found");
      const buf = await meta.read(sbPos, 256);
      const c = new Cursor(buf, 8);
      const version = c.u8();
      let O;
      let L;
      const k = {
        groupLeaf: 4,
        groupInternal: 16,
        chunk: 32
      };
      let base;
      let root2;
      if (version === 0 || version === 1) {
        c.skip(4);
        O = c.u8();
        L = c.u8();
        c.skip(1);
        k.groupLeaf = c.u16();
        k.groupInternal = c.u16();
        c.u32();
        if (version === 1) {
          k.chunk = c.u16();
          c.skip(2);
        }
        const sc = new Cursor(buf, c.pos, O, L);
        base = sc.offset() ?? 0;
        sc.offset();
        sc.offset();
        sc.offset();
        sc.offset();
        root2 = sc.offset();
      } else if (version === 2 || version === 3) {
        O = c.u8();
        L = c.u8();
        c.u8();
        const sc = new Cursor(buf, c.pos, O, L);
        base = sc.offset() ?? 0;
        sc.offset();
        sc.offset();
        root2 = sc.offset();
      } else {
        throw new Error(`HDF5: unsupported superblock version ${version}`);
      }
      if (root2 === null) throw new Error("HDF5: root group address undefined");
      return new Hdf5File(new Hdf5Context(meta, base, O, L, k), root2);
    }
    async root() {
      const node = await this.openAt(this.rootAddress, "/");
      if (!(node instanceof Hdf5Group)) throw new Error("HDF5: root is not a group");
      return node;
    }
    async get(path) {
      const parts = path.split("/").filter((p) => p.length > 0 && p !== ".");
      let node = await this.root();
      for (const part of parts) {
        if (!(node instanceof Hdf5Group)) return null;
        node = await node.get(part);
      }
      return node;
    }
    openAt(addr, path) {
      let p = this.nodes.get(path);
      if (!p) {
        p = this.ctx.objectHeader(addr).then((msgs) => {
          const isDataset = msgs.some((m) => m.type === MSG.LAYOUT);
          return isDataset ? new Hdf5Dataset(this, path, msgs) : new Hdf5Group(this, path, msgs);
        });
        this.nodes.set(path, p);
        p.catch(() => this.nodes.delete(path));
      }
      return p;
    }
  }
  class Hdf5Object {
    constructor(file, path, messages) {
      this.file = file;
      this.path = path;
      this.messages = messages;
    }
    get ctx() {
      return this.file.ctx;
    }
    message(type) {
      return this.messages.find((m) => m.type === type);
    }
    attrs() {
      this.attrsP ?? (this.attrsP = retryable(this.readAttrs(), () => {
        this.attrsP = void 0;
      }));
      return this.attrsP;
    }
    async readAttrs() {
      const ctx = this.ctx;
      const msgs = this.messages.filter((m) => m.type === MSG.ATTRIBUTE && !(m.flags & 2)).map((m) => parseAttribute(ctx.wrap(m.data)));
      const info = this.message(MSG.ATTRIBUTE_INFO);
      if (info) {
        const dense = parseAttributeInfo(ctx.wrap(info.data));
        const objs = await denseObjects(ctx, dense, (rec, idLen) => rec[idLen] & 1 ? null : rec.subarray(0, idLen));
        for (const o of objs) msgs.push(parseAttribute(ctx.wrap(o)));
      }
      const values = await Promise.all(msgs.map((a) => attributeValue(ctx, a)));
      const out = {};
      msgs.forEach((a, i) => {
        out[a.name] = values[i];
      });
      return out;
    }
  }
  class Hdf5Group extends Hdf5Object {
    async keys() {
      const links = await this.links();
      return [
        ...links.keys()
      ].sort();
    }
    async get(name) {
      if (name.includes("/")) {
        return name.startsWith("/") ? this.file.get(name) : this.file.get(childPath(this.path, name));
      }
      const link = (await this.links()).get(name);
      if (!link) return null;
      if (link.linkType === 0 && link.address !== null) {
        return this.file.openAt(link.address, childPath(this.path, name));
      }
      if (link.linkType === 1 && link.target) {
        const t = link.target;
        return this.file.get(t.startsWith("/") ? t : childPath(this.path, t));
      }
      return null;
    }
    links() {
      this.linksP ?? (this.linksP = retryable(this.readLinks(), () => {
        this.linksP = void 0;
      }));
      return this.linksP;
    }
    async readLinks() {
      const ctx = this.ctx;
      const links = this.messages.filter((m) => m.type === MSG.LINK).map((m) => parseLink(ctx.wrap(m.data)));
      const info = this.message(MSG.LINK_INFO);
      if (info) {
        const dense = parseLinkInfo(ctx.wrap(info.data));
        const objs = await denseObjects(ctx, dense, (rec) => rec.subarray(4));
        for (const o of objs) links.push(parseLink(ctx.wrap(o)));
      }
      const st = this.message(MSG.SYMBOL_TABLE);
      if (st) {
        links.push(...await symbolTableLinks(ctx, parseSymbolTable(ctx.wrap(st.data))));
      }
      return new Map(links.map((l) => [
        l.name,
        l
      ]));
    }
  }
  class Hdf5Dataset extends Hdf5Object {
    constructor(file, path, messages) {
      super(file, path, messages);
      const ctx = file.ctx;
      const need = (type, what) => {
        const m = this.message(type);
        if (!m) throw new Error(`HDF5: dataset ${path} has no ${what} message`);
        if (m.flags & 2) {
          throw new Error(`HDF5: shared ${what} message in ${path} unsupported`);
        }
        return ctx.wrap(m.data);
      };
      const space = parseDataspace(need(MSG.DATASPACE, "dataspace"));
      this.shape = space.dims;
      this.maxShape = space.maxDims;
      this.datatype = parseDatatype(need(MSG.DATATYPE, "datatype"));
      this.dtype = publicDtype(this.datatype);
      this.layout = parseLayout(need(MSG.LAYOUT, "layout"));
      const f = this.message(MSG.FILTERS);
      this.filters = f ? parseFilters(ctx.wrap(f.data)) : [];
      if (this.layout.kind === "chunked") {
        const dims = this.layout.dims;
        this.chunkShape = dims.length === this.shape.length + 1 ? dims.slice(0, -1) : dims.slice();
      } else {
        this.chunkShape = null;
      }
    }
    get chunkIndexAddress() {
      const layout = this.layout;
      if (layout.kind !== "chunked" || layout.index.type === "unsupported") {
        return null;
      }
      const a = layout.index.address;
      return a === null ? null : this.ctx.base + a;
    }
    chunkTree() {
      if (this.tree === void 0) {
        const layout = this.layout;
        this.tree = layout.kind === "chunked" && this.chunkShape && layout.index.type === "btree1" && layout.index.address !== null ? new ChunkTree(this.ctx, layout.index.address, layout.dims.length, this.chunkShape, this.ctx.k.chunk) : null;
      }
      return this.tree;
    }
    async readBytes() {
      const layout = this.layout;
      const size = product(this.shape) * this.dtype.size;
      if (layout.kind === "compact") return layout.data.subarray(0, size);
      if (layout.kind === "contiguous") {
        if (layout.address === null) return new Uint8Array(size);
        return this.ctx.read(layout.address, size);
      }
      throw new Error(`HDF5: ${this.path} is ${layout.kind}; only compact or contiguous datasets read whole`);
    }
    get chunkBytes() {
      return product(this.chunkShape ?? []) * this.dtype.size;
    }
    async chunks() {
      const layout = this.layout;
      if (layout.kind !== "chunked" || !this.chunkShape) return [];
      const ctx = this.ctx;
      const rank = this.shape.length;
      const idx = layout.index;
      if (idx.type === "unsupported") {
        throw new Error(`HDF5: unsupported chunk index (${idx.name}) in ${this.path}`);
      }
      if (idx.address === null) return [];
      switch (idx.type) {
        case "btree1": {
          const ndims = layout.dims.length;
          const leaves = await btree1Leaves(ctx, idx.address, 8 + 8 * ndims, ctx.k.chunk);
          return leaves.map((e) => {
            const k = ctx.wrap(e.key);
            const size = k.u32();
            const filterMask = k.u32();
            const offset = [];
            for (let i = 0; i < rank; i++) offset.push(k.u64());
            return {
              offset,
              address: ctx.base + e.child,
              size,
              filterMask
            };
          });
        }
        case "single":
          return [
            {
              offset: new Array(rank).fill(0),
              address: ctx.base + idx.address,
              size: idx.filteredSize ?? this.chunkBytes,
              filterMask: idx.filterMask
            }
          ];
        case "implicit": {
          const grid = this.indexGrid();
          const n = product(grid);
          const refs = [];
          for (let i = 0; i < n; i++) {
            const offset = this.gridOffset(i, grid);
            if (offset) {
              refs.push({
                offset,
                address: ctx.base + idx.address + i * this.chunkBytes,
                size: this.chunkBytes,
                filterMask: 0
              });
            }
          }
          return refs;
        }
        case "farray":
          return this.fixedArrayChunks(idx.address);
      }
    }
    indexGrid() {
      const cs = this.chunkShape;
      return this.shape.map((d, i) => {
        const m = this.maxShape[i];
        const ext = m !== void 0 && Number.isFinite(m) && m >= d ? m : d;
        return Math.ceil(ext / cs[i]);
      });
    }
    gridOffset(i, grid) {
      const cs = this.chunkShape;
      const off = new Array(grid.length);
      for (let d = grid.length - 1; d >= 0; d--) {
        const g = grid[d];
        off[d] = i % g * cs[d];
        i = Math.floor(i / g);
      }
      return off.every((o, d) => o < this.shape[d]) ? off : null;
    }
    async fixedArrayChunks(addr) {
      const ctx = this.ctx;
      const O = ctx.sizeOfOffsets;
      const h = await ctx.cursor(addr, 4 + 1 + 1 + 1 + 1 + ctx.sizeOfLengths + O);
      if (h.ascii(4) !== "FAHD") throw new Error(`HDF5: expected FAHD at ${addr}`);
      h.u8();
      const clientId = h.u8();
      const elemSize = h.u8();
      const pageBits = h.u8();
      const n = h.length();
      const dblock = h.offset();
      if (dblock === null || n === 0) return [];
      const pageElems = 2 ** pageBits;
      const paged = n > pageElems;
      const npages = Math.ceil(n / pageElems);
      const bitmapBytes = paged ? Math.ceil(npages / 8) : 0;
      const prefix = 4 + 1 + 1 + O + bitmapBytes;
      const head = await ctx.cursor(dblock, prefix);
      if (head.ascii(4) !== "FADB") throw new Error(`HDF5: expected FADB at ${dblock}`);
      head.skip(2 + O);
      const bitmap = head.bytes(bitmapBytes);
      const parse = (c, count, first, out2) => {
        const grid = this.indexGrid();
        for (let j = 0; j < count; j++) {
          const start = c.pos;
          const address = c.offset();
          let size = this.chunkBytes;
          let filterMask = 0;
          if (clientId === 1) {
            size = c.uN(elemSize - O - 4);
            filterMask = c.u32();
          }
          c.pos = start + elemSize;
          if (address === null) continue;
          const offset = this.gridOffset(first + j, grid);
          if (offset) out2.push({
            offset,
            address: ctx.base + address,
            size,
            filterMask
          });
        }
      };
      const out = [];
      if (!paged) {
        parse(await ctx.cursor(dblock + prefix, n * elemSize), n, 0, out);
        return out;
      }
      const pageStride = pageElems * elemSize + 4;
      const pagesStart = dblock + prefix + 4;
      const pages = await Promise.all(Array.from({
        length: npages
      }, async (_, p) => {
        if (!(bitmap[p >> 3] & 128 >> (p & 7))) return [];
        const count = Math.min(pageElems, n - p * pageElems);
        const refs = [];
        const c = await ctx.cursor(pagesStart + p * pageStride, count * elemSize);
        parse(c, count, p * pageElems, refs);
        return refs;
      }));
      return pages.flat();
    }
  }
  function publicDtype(dt) {
    const base = dt.cls === DT.ENUM && dt.base ? dt.base : dt;
    let cls = "other";
    if (base.cls === DT.FIXED) cls = base.signed ? "int" : "uint";
    else if (base.cls === DT.FLOAT) cls = "float";
    else if (base.cls === DT.STRING || base.cls === DT.VLEN && base.vlenString) {
      cls = "string";
    }
    return {
      class: cls,
      size: dt.size,
      littleEndian: dt.littleEndian
    };
  }
  async function denseObjects(ctx, info, heapIdOf) {
    if (info.heapAddress === null || info.nameIndexAddress === null) return [];
    const [heap, records] = await Promise.all([
      FractalHeap.open(ctx, info.heapAddress),
      btree2Records(ctx, info.nameIndexAddress)
    ]);
    const ids = records.map((r) => heapIdOf(r, heap.idLength)).filter((id) => id !== null);
    return Promise.all(ids.map((id) => heap.get(id)));
  }
  async function symbolTableLinks(ctx, st) {
    const O = ctx.sizeOfOffsets;
    const L = ctx.sizeOfLengths;
    const heapData = (async () => {
      const h = await ctx.cursor(st.heapAddress, 8 + 2 * L + O);
      if (h.ascii(4) !== "HEAP") throw new Error("HDF5: expected local heap");
      h.skip(4);
      const size = h.length();
      h.length();
      const dataAddr = h.offset();
      return dataAddr === null ? new Uint8Array(0) : ctx.read(dataAddr, size);
    })();
    const leaves = await btree1Leaves(ctx, st.btreeAddress, L, ctx.k.groupInternal);
    const entrySize = 2 * O + 24;
    const nodes = await Promise.all(leaves.map(async (e) => {
      const guess = 8 + 2 * ctx.k.groupLeaf * entrySize;
      const head = await ctx.readAtLeast(e.child, 8, guess);
      const h = ctx.wrap(head);
      if (h.ascii(4) !== "SNOD") {
        throw new Error("HDF5: expected symbol table node");
      }
      h.skip(2);
      const n = h.u16();
      return 8 + n * entrySize <= head.length ? ctx.wrap(head.subarray(8, 8 + n * entrySize)) : ctx.cursor(e.child + 8, n * entrySize);
    }));
    const heap = await heapData;
    const links = [];
    for (const c of nodes) {
      while (c.remaining >= entrySize) {
        const nameOff = c.length();
        const address = c.offset();
        const cacheType = c.u32();
        c.skip(4);
        const scratch = c.bytes(16);
        const name = decodeCString(heap.subarray(nameOff));
        if (cacheType === 2) {
          const off = new DataView(scratch.buffer, scratch.byteOffset, 4).getUint32(0, true);
          links.push({
            name,
            linkType: 1,
            address: null,
            target: decodeCString(heap.subarray(off))
          });
        } else {
          links.push({
            name,
            linkType: 0,
            address
          });
        }
      }
    }
    return links;
  }
  const globalHeaps = /* @__PURE__ */ new WeakMap();
  function globalHeap(ctx, addr) {
    let cache2 = globalHeaps.get(ctx);
    if (!cache2) {
      cache2 = /* @__PURE__ */ new Map();
      globalHeaps.set(ctx, cache2);
    }
    let p = cache2.get(addr);
    if (!p) {
      p = (async () => {
        const L = ctx.sizeOfLengths;
        const h = await ctx.cursor(addr, 8 + L);
        if (h.ascii(4) !== "GCOL") throw new Error("HDF5: expected global heap");
        h.skip(4);
        const size = h.length();
        const c = await ctx.cursor(addr, size);
        c.pos = 8 + L;
        const objs = /* @__PURE__ */ new Map();
        while (c.remaining >= 8 + L) {
          const index = c.u16();
          c.skip(6);
          const osize = c.length();
          if (index === 0) break;
          objs.set(index, c.bytes(osize));
          c.align(8);
        }
        return objs;
      })();
      cache2.set(addr, p);
    }
    return p;
  }
  function readNumber(view, off, dt) {
    const le = dt.littleEndian;
    if (dt.cls === DT.FLOAT) {
      if (dt.size === 4) return view.getFloat32(off, le);
      if (dt.size === 8) return view.getFloat64(off, le);
      if (dt.size === 2) return float16BitsToFloat32(view.getUint16(off, le));
      return Number.NaN;
    }
    switch (dt.size) {
      case 1:
        return dt.signed ? view.getInt8(off) : view.getUint8(off);
      case 2:
        return dt.signed ? view.getInt16(off, le) : view.getUint16(off, le);
      case 4:
        return dt.signed ? view.getInt32(off, le) : view.getUint32(off, le);
      case 8: {
        const v = dt.signed ? view.getBigInt64(off, le) : view.getBigUint64(off, le);
        const n = Number(v);
        return Number.isSafeInteger(n) ? n : v;
      }
      default:
        return Number.NaN;
    }
  }
  function stripString(b, pad) {
    let s = decodeCString(b);
    if (pad === 2) s = s.replace(/ +$/, "");
    return s;
  }
  async function attributeValue(ctx, a) {
    if (a.shared) return "";
    const dt = a.datatype;
    const n = a.dataspace.isNull ? 0 : product(a.dataspace.dims);
    if (n === 0 || a.data.length < n * dt.size) return "";
    if (dt.cls === DT.STRING) {
      const strs = [];
      for (let i = 0; i < n; i++) {
        strs.push(stripString(a.data.subarray(i * dt.size, (i + 1) * dt.size), dt.strPad));
      }
      return dt.size === 1 || n === 1 ? strs.join("") : strs;
    }
    if (dt.cls === DT.VLEN) {
      if (!dt.vlenString) return "";
      try {
        const strs = await Promise.all(Array.from({
          length: n
        }, async (_, i) => {
          const c = ctx.wrap(a.data, i * dt.size);
          const len = c.u32();
          const coll = c.offset();
          const index = c.u32();
          if (coll === null || len === 0) return "";
          const obj = (await globalHeap(ctx, coll)).get(index);
          return obj ? decodeUtf8(obj.subarray(0, len)).replace(/\0+$/, "") : "";
        }));
        return n === 1 ? strs[0] : strs;
      } catch {
        return "";
      }
    }
    let base = dt;
    let count = n;
    if (dt.cls === DT.ARRAY && dt.base) {
      base = dt.base;
      count = n * product(dt.arrayDims ?? []);
    }
    if (base.cls === DT.ENUM && base.base) base = base.base;
    if (base.cls !== DT.FIXED && base.cls !== DT.FLOAT) return "";
    const view = new DataView(a.data.buffer, a.data.byteOffset, a.data.byteLength);
    const vals = [];
    for (let i = 0; i < count; i++) vals.push(readNumber(view, i * base.size, base));
    if (count === 1 && dt.cls !== DT.ARRAY) return vals[0];
    return vals.map((v) => Number(v));
  }
  class Limiter {
    constructor(limit) {
      this.limit = limit;
      this.active = 0;
      this.waiting = [];
    }
    async run(fn, priority = 0) {
      if (this.active < this.limit) {
        this.active++;
      } else {
        await new Promise((start) => {
          let i = this.waiting.length;
          while (i > 0 && this.waiting[i - 1].priority > priority) i--;
          this.waiting.splice(i, 0, {
            start,
            priority
          });
        });
      }
      try {
        return await fn();
      } finally {
        const next = this.waiting.shift();
        if (next) next.start();
        else this.active--;
      }
    }
  }
  const ROOT = "kiln-ims-chunks";
  const READ_CONCURRENCY = 2;
  const WRITE_CONCURRENCY = 2;
  const QUOTA_SHARE = 0.5;
  const EVICT_SLACK = 256 * 2 ** 20;
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }
  const fileName = (address, size) => `${address}-${size}`;
  const isQuotaError = (e) => e instanceof DOMException && e.name === "QuotaExceededError";
  let root$1 = null;
  const chunkRoot = () => {
    root$1 ?? (root$1 = navigator.storage.getDirectory().then((r) => r.getDirectoryHandle(ROOT, {
      create: true
    })));
    return root$1;
  };
  const openDirs = /* @__PURE__ */ new Map();
  let used = 0;
  let cap = Number.POSITIVE_INFINITY;
  let persisting = true;
  let freeing = Promise.resolve();
  async function estimate() {
    const { usage = 0, quota = 0 } = await navigator.storage.estimate();
    return {
      usage,
      quota
    };
  }
  const belowCap = (quota) => quota * QUOTA_SHARE - Math.min(EVICT_SLACK, quota * QUOTA_SHARE * 0.1);
  function shrink(goal) {
    const run = freeing.then(async () => {
      let { usage, quota } = await estimate();
      cap = quota * QUOTA_SHARE;
      const target = goal(quota);
      if (usage > target) {
        const base = await chunkRoot();
        const closed = [];
        for await (const name of base.keys()) if (!openDirs.has(name)) closed.push(name);
        for (const name of closed) {
          await base.removeEntry(name, {
            recursive: true
          }).catch(() => {
          });
          ({ usage } = await estimate());
          if (usage <= target) break;
        }
      }
      for (const opened of openDirs.values()) {
        const d = await opened;
        if (!d) continue;
        for (const [name, size] of d.files) {
          if (usage <= target) break;
          d.files.delete(name);
          await d.dir.removeEntry(name).catch(() => {
          });
          usage -= size;
        }
      }
      used = usage;
      return usage <= target;
    });
    freeing = run.catch(() => {
    });
    return run;
  }
  async function checkUsage() {
    const { usage, quota } = await estimate();
    used = usage;
    cap = quota * QUOTA_SHARE;
    if (used > cap) await shrink(belowCap);
  }
  async function freeChunkCacheFor(bytes) {
    if (!OpfsChunkStore.supported()) return false;
    return shrink((quota) => quota - bytes).catch(() => false);
  }
  async function openDir(name) {
    try {
      const dir = await (await chunkRoot()).getDirectoryHandle(name, {
        create: true
      });
      const files = /* @__PURE__ */ new Map();
      for await (const f of dir.keys()) {
        const size = Number(f.split("-")[1]);
        if (Number.isFinite(size)) files.set(f, size);
      }
      void checkUsage().catch(() => {
      });
      return {
        dir,
        files
      };
    } catch {
      return null;
    }
  }
  class OpfsChunkStore {
    constructor(url) {
      this.files = null;
      this.reads = new Limiter(READ_CONCURRENCY);
      this.writes = new Limiter(WRITE_CONCURRENCY);
      const name = hash(url);
      let opened = openDirs.get(name);
      if (!opened) {
        opened = openDir(name);
        openDirs.set(name, opened);
      }
      this.opened = opened;
      this.ready = opened.then((d) => {
        this.files = (d == null ? void 0 : d.files) ?? null;
      });
    }
    has(address, size) {
      var _a2;
      return !!((_a2 = this.files) == null ? void 0 : _a2.has(fileName(address, size)));
    }
    static supported() {
      var _a2;
      return typeof navigator !== "undefined" && typeof ((_a2 = navigator.storage) == null ? void 0 : _a2.getDirectory) === "function";
    }
    async get(address, size, priority = 0, cancelled) {
      const d = await this.opened;
      const name = fileName(address, size);
      if (!(d == null ? void 0 : d.files.has(name))) return null;
      d.files.delete(name);
      d.files.set(name, size);
      return this.reads.run(async () => {
        if (cancelled == null ? void 0 : cancelled()) {
          throw new DOMException("Chunk read cancelled", "AbortError");
        }
        try {
          const fh = await d.dir.getFileHandle(name);
          const buf = await (await fh.getFile()).arrayBuffer();
          return buf.byteLength === size ? new Uint8Array(buf) : null;
        } catch {
          return null;
        }
      }, priority);
    }
    put(address, size, bytes) {
      void this.opened.then((d) => {
        const name = fileName(address, size);
        if (!d || !persisting || d.files.has(name)) return;
        return this.writes.run(async () => {
          if (!persisting) return;
          const write = async () => {
            const fh = await d.dir.getFileHandle(name, {
              create: true
            });
            const w = await fh.createWritable();
            await w.write(bytes);
            await w.close();
          };
          try {
            if (used + size > cap && !await shrink(belowCap)) {
              persisting = false;
              return;
            }
            try {
              await write();
            } catch (e) {
              if (!isQuotaError(e) || !await shrink(belowCap)) throw e;
              await write();
            }
            used += size;
            d.files.set(name, size);
          } catch {
            persisting = false;
            await d.dir.removeEntry(name).catch(() => {
            });
          }
        });
      });
    }
  }
  const abandoned = (e) => e.wanted !== null && [
    ...e.wanted
  ].every((s) => s.aborted);
  const abortError = () => new DOMException("Chunk read cancelled", "AbortError");
  const urgency = (a, b) => a.priority - b.priority || a.seq - b.seq;
  class ChunkFetcher {
    constructor(source, opts = {}) {
      this.source = source;
      this.entries = /* @__PURE__ */ new Map();
      this.pending = [];
      this.active = 0;
      this.pumpScheduled = false;
      this.disposed = false;
      this.seq = 0;
      this.lru = new ByteLru(opts.budgetBytes ?? 128 * 1024 * 1024, (b) => b.byteLength);
      this.maxConcurrent = opts.maxConcurrent ?? 6;
      this.maxGap = opts.maxGap ?? 64 * 1024;
      this.maxRequest = opts.maxRequestBytes ?? 2 * 1024 * 1024;
      this.onFetched = opts.onFetched;
      this.onCached = opts.onCached;
      this.onIdle = opts.onIdle;
      this.signal = opts.signal;
      this.store = opts.persistKey && OpfsChunkStore.supported() ? new OpfsChunkStore(opts.persistKey) : null;
    }
    get(c, signal, priority = 0) {
      var _a2;
      const hit = this.lru.get(c.address);
      if (hit) return Promise.resolve(hit);
      if (this.disposed) return Promise.reject(abortError());
      const existing = this.entries.get(c.address);
      if (existing) {
        if (!signal) existing.wanted = null;
        else (_a2 = existing.wanted) == null ? void 0 : _a2.add(signal);
        existing.priority = Math.min(existing.priority, priority);
        return existing.promise;
      }
      let resolve2;
      let reject;
      const promise = new Promise((res, rej) => {
        resolve2 = res;
        reject = rej;
      });
      const entry = {
        req: c,
        promise,
        resolve: resolve2,
        reject,
        wanted: signal ? /* @__PURE__ */ new Set([
          signal
        ]) : null,
        priority,
        seq: this.seq++
      };
      this.entries.set(c.address, entry);
      promise.then((b) => {
        var _a3;
        this.entries.delete(c.address);
        if (this.disposed) return;
        this.lru.set(c.address, b);
        (_a3 = this.onCached) == null ? void 0 : _a3.call(this, c.address);
      }, () => this.entries.delete(c.address));
      const store = this.store;
      if (!store) {
        this.enqueue(entry);
        return promise;
      }
      void store.ready.then(() => {
        if (!store.has(c.address, c.size)) {
          this.enqueue(entry);
          return;
        }
        store.get(c.address, c.size, entry.priority, () => abandoned(entry)).then((bytes) => bytes ? entry.resolve(bytes) : this.enqueue(entry), entry.reject);
      });
      return promise;
    }
    has(address, size) {
      var _a2;
      return this.lru.has(address) || !!((_a2 = this.store) == null ? void 0 : _a2.has(address, size));
    }
    get busy() {
      return this.active > 0 || this.pending.length > 0;
    }
    enqueue(e) {
      if (this.disposed) {
        e.reject(abortError());
        return;
      }
      this.pending.push(e);
      if (this.pumpScheduled) return;
      this.pumpScheduled = true;
      setTimeout(() => {
        this.pumpScheduled = false;
        this.pump();
      }, 0);
    }
    pump() {
      var _a2;
      while (this.active < this.maxConcurrent) {
        const group = this.nextGroup();
        if (!group) {
          if (this.active === 0) (_a2 = this.onIdle) == null ? void 0 : _a2.call(this);
          return;
        }
        this.active++;
        void this.read(group).finally(() => {
          this.active--;
          this.pump();
        });
      }
    }
    nextGroup() {
      const live = [];
      for (const e of this.pending) {
        if (abandoned(e)) {
          e.reject(abortError());
        } else {
          live.push(e);
        }
      }
      if (live.length === 0) {
        this.pending = live;
        return null;
      }
      const byUrgency = [
        ...live
      ].sort(urgency);
      const top = byUrgency[0];
      const cutoff = byUrgency[Math.min(live.length, this.maxConcurrent) - 1].priority;
      const near = live.filter((e) => e.priority <= cutoff).sort((a, b) => a.req.address - b.req.address);
      let lo = near.indexOf(top);
      let hi = lo;
      let start = top.req.address;
      let end = start + top.req.size;
      for (let grew = true; grew; ) {
        grew = false;
        const prev = near[lo - 1];
        if (prev && start - (prev.req.address + prev.req.size) <= this.maxGap && end - prev.req.address <= this.maxRequest) {
          lo--;
          start = prev.req.address;
          grew = true;
        }
        const next = near[hi + 1];
        const nextEnd = next ? next.req.address + next.req.size : 0;
        if (next && next.req.address - end <= this.maxGap && Math.max(end, nextEnd) - start <= this.maxRequest) {
          hi++;
          end = Math.max(end, nextEnd);
          grew = true;
        }
      }
      const members = [];
      this.pending = [];
      for (const e of live) {
        if (e.req.address >= start && e.req.address + e.req.size <= end) members.push(e);
        else this.pending.push(e);
      }
      return {
        start,
        end,
        members
      };
    }
    async read({ start, end, members }) {
      var _a2;
      const store = this.store;
      try {
        const bytes = await this.source.read(start, end - start, this.signal);
        (_a2 = this.onFetched) == null ? void 0 : _a2.call(this, end - start, 1);
        for (const m of members) {
          const off = m.req.address - start;
          const chunk = members.length === 1 && off === 0 && bytes.length === m.req.size ? bytes : bytes.slice(off, off + m.req.size);
          m.resolve(chunk);
          store == null ? void 0 : store.put(m.req.address, m.req.size, chunk);
        }
      } catch (e) {
        for (const m of members) m.reject(e);
      }
    }
    dispose() {
      this.disposed = true;
      this.lru.clear();
      for (const e of this.pending) e.reject(abortError());
      this.pending = [];
    }
  }
  function attrString(v) {
    if (v === void 0) return void 0;
    if (typeof v === "string") return v.replace(/\0+$/, "").trim();
    if (Array.isArray(v)) return v.map(String).join("").trim();
    return String(v);
  }
  function attrNumber(v) {
    const s = attrString(v);
    if (s === void 0 || s === "") return void 0;
    const n = Number(s);
    return Number.isFinite(n) ? n : void 0;
  }
  function attrNumbers(v) {
    const s = attrString(v);
    if (!s) return void 0;
    const parts = s.split(/[\s,]+/).filter(Boolean).map(Number);
    return parts.length > 0 && parts.every(Number.isFinite) ? parts : void 0;
  }
  const unnamed = (s) => !s || s === "(name not specified)" ? void 0 : s;
  async function readImsVolumeInfo(file, timepoint) {
    const dataSet = await file.get("/DataSet");
    if (!(dataSet instanceof Hdf5Group)) {
      throw new UnsupportedDatasetError([
        "Not an Imaris 5.5 file (missing /DataSet group)"
      ]);
    }
    const levelNames = (await dataSet.keys()).map((k) => ({
      k,
      m: /^Resolution ?Level (\d+)$/.exec(k)
    })).filter((e) => e.m).sort((a, b) => Number(a.m[1]) - Number(b.m[1]));
    const tp = `TimePoint ${timepoint}`;
    const levels = [];
    const ch0Attrs = [];
    const levelAttrs = await Promise.all(levelNames.map(async ({ k }) => {
      const g = await file.get(`/DataSet/${k}/${tp}/Channel 0`);
      return g instanceof Hdf5Group ? g.attrs() : null;
    }));
    for (let i = 0; i < levelNames.length; i++) {
      const a = levelAttrs[i];
      if (!a) break;
      const x = attrNumber(a.ImageSizeX);
      const y = attrNumber(a.ImageSizeY);
      const z = attrNumber(a.ImageSizeZ);
      if (!x || !y || !z) break;
      levels.push({
        index: Number(levelNames[i].m[1]),
        dims: [
          x,
          y,
          z
        ]
      });
      ch0Attrs.push(a);
    }
    if (levels.length === 0) {
      throw new UnsupportedDatasetError([
        `IMS file has no ResolutionLevel / ${tp} / Channel 0 data`
      ]);
    }
    const tpGroup = await file.get(`/DataSet/${levelNames[0].k}/${tp}`);
    const channelCount = tpGroup instanceof Hdf5Group ? (await tpGroup.keys()).filter((k) => /^Channel \d+$/.test(k)).length : 1;
    const probe = await file.get(`/DataSet/ResolutionLevel ${levels[0].index}/${tp}/Channel 0/Data`);
    if (!(probe instanceof Hdf5Dataset)) {
      throw new Error("IMS dataset missing for the finest level");
    }
    const dt = probe.dtype;
    const info = await file.get("/DataSetInfo");
    const infoGroup = info instanceof Hdf5Group ? info : null;
    const typeMax = dt.class === "float" ? 1 : 2 ** (dt.size * 8) - 1;
    const channels = await Promise.all(Array.from({
      length: channelCount
    }, async (_, c) => {
      const levelAttrs2 = c === 0 ? ch0Attrs[0] : await (async () => {
        const g = await file.get(`/DataSet/${levelNames[0].k}/${tp}/Channel ${c}`);
        return g instanceof Hdf5Group ? g.attrs() : {};
      })();
      const infoCh = infoGroup ? await infoGroup.get(`Channel ${c}`) : null;
      const ia = infoCh instanceof Hdf5Group ? await infoCh.attrs() : {};
      const hMin = attrNumber(levelAttrs2.HistogramMin);
      const hMax = attrNumber(levelAttrs2.HistogramMax);
      let lo = hMin ?? 0;
      let hi = hMax ?? typeMax;
      if (dt.class !== "float") lo = Math.max(0, lo);
      if (!(hi > lo)) hi = lo + 1;
      const rgb = attrNumbers(ia.Color);
      const color = rgb && rgb.length >= 3 ? [
        Math.min(1, Math.max(0, rgb[0])),
        Math.min(1, Math.max(0, rgb[1])),
        Math.min(1, Math.max(0, rgb[2]))
      ] : [
        1,
        1,
        1
      ];
      const cr = attrNumbers(ia.ColorRange);
      return {
        index: c,
        name: unnamed(attrString(ia.Name)) ?? `Channel ${c}`,
        color,
        range: [
          lo,
          hi
        ],
        displayRange: cr && cr.length >= 2 ? [
          cr[0],
          cr[1]
        ] : null
      };
    }));
    let voxelSpacing;
    let name;
    const image = infoGroup ? await infoGroup.get("Image") : null;
    if (image instanceof Hdf5Group) {
      const a = await image.attrs();
      const [sx, sy, sz] = levels[0].dims;
      const ext = (i) => {
        const lo = attrNumber(a[`ExtMin${i}`]);
        const hi = attrNumber(a[`ExtMax${i}`]);
        return lo !== void 0 && hi !== void 0 ? Math.abs(hi - lo) : void 0;
      };
      const dx = ext(0);
      const dy = ext(1);
      const dz = ext(2);
      if (dx && dy && dz) voxelSpacing = [
        dx / sx,
        dy / sy,
        dz / sz
      ];
      name = unnamed(attrString(a.Name));
    }
    return {
      levels,
      dtype: {
        class: dt.class,
        size: dt.size,
        littleEndian: dt.littleEndian
      },
      compression: probe.filters.map((f) => f.name).join("+") || "none",
      ...voxelSpacing ? {
        voxelSpacing
      } : {},
      ...name ? {
        name
      } : {},
      channels
    };
  }
  function imsVolumeProblems(info) {
    const reasons = [];
    if (info.levels[0].dims[2] < 2) {
      reasons.push("IMS volume is not 3D (ImageSizeZ must be greater than 1)");
    }
    const dt = info.dtype;
    if (!(dt.class === "uint" && (dt.size === 1 || dt.size === 2) || dt.class === "int" && dt.size === 2 || dt.class === "float" && dt.size === 4) || !dt.littleEndian) {
      reasons.push(`Data type ${dt.class}${dt.size * 8}${dt.littleEndian ? "" : " (big-endian)"} is not supported`);
    }
    return reasons;
  }
  const isVec3 = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
  function parseImsVolumeInfo(v) {
    var _a2;
    const info = v;
    const ok = !!info && Array.isArray(info.levels) && info.levels.length > 0 && info.levels.every((l) => Number.isInteger(l == null ? void 0 : l.index) && isVec3(l == null ? void 0 : l.dims)) && typeof ((_a2 = info.dtype) == null ? void 0 : _a2.class) === "string" && Number.isInteger(info.dtype.size) && typeof info.compression === "string" && (info.voxelSpacing === void 0 || isVec3(info.voxelSpacing)) && Array.isArray(info.channels) && info.channels.length > 0 && info.channels.every((c, i) => (c == null ? void 0 : c.index) === i && typeof c.name === "string" && isVec3(c.color) && Array.isArray(c.range) && c.range.length === 2);
    return ok ? info : null;
  }
  const MAGIC = "KILN-IDX";
  const VERSION = 1;
  const HEAD_READ = 128 * 1024;
  function gridOf(ds) {
    const cs = ds.chunkShape ?? ds.shape;
    const chunkShape = [
      cs[2],
      cs[1],
      cs[0]
    ];
    const grid = [
      Math.ceil(ds.shape[2] / chunkShape[0]),
      Math.ceil(ds.shape[1] / chunkShape[1]),
      Math.ceil(ds.shape[0] / chunkShape[2])
    ];
    return {
      chunkShape,
      grid
    };
  }
  const UNREAD = -2;
  function emptyChunkTable(ds) {
    const { chunkShape, grid } = gridOf(ds);
    return {
      chunkShape,
      grid,
      address: new Float64Array(grid[0] * grid[1] * grid[2]).fill(UNREAD),
      size: new Uint32Array(grid[0] * grid[1] * grid[2]),
      filterMask: /* @__PURE__ */ new Map()
    };
  }
  function setChunk(table, ref) {
    const { chunkShape: cs, grid } = table;
    const cx = Math.floor(ref.offset[2] / cs[0]);
    const cy = Math.floor(ref.offset[1] / cs[1]);
    const cz = Math.floor(ref.offset[0] / cs[2]);
    if (cx >= grid[0] || cy >= grid[1] || cz >= grid[2]) return;
    const i = (cz * grid[1] + cy) * grid[0] + cx;
    table.address[i] = ref.address;
    table.size[i] = ref.size;
    if (ref.filterMask !== 0) table.filterMask.set(i, ref.filterMask);
    else table.filterMask.delete(i);
  }
  async function readChunkTable(ds) {
    const table = emptyChunkTable(ds);
    table.address.fill(-1);
    if (!ds.chunkShape) return table;
    for (const ref of await ds.chunks()) setChunk(table, ref);
    return table;
  }
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  const align8 = (n) => Math.ceil(n / 8) * 8;
  class ChunkIndexFile {
    constructor(src, header, entries, volume) {
      this.src = src;
      this.header = header;
      this.entries = entries;
      this.volume = volume;
    }
    get timepoint() {
      return this.header.timepoint;
    }
    static async open(src) {
      try {
        let head = await src.read(0, HEAD_READ);
        if (head.length < 16) return null;
        if (new TextDecoder().decode(head.subarray(0, 8)) !== MAGIC) return null;
        const view = new DataView(head.buffer, head.byteOffset, head.length);
        if (view.getUint32(8, true) !== VERSION) return null;
        const length = view.getUint32(12, true);
        if (16 + length > head.length) head = await src.read(0, 16 + length);
        const header = JSON.parse(new TextDecoder().decode(head.subarray(16, 16 + length)));
        const entries = new Map(header.datasets.map((e) => [
          `${e.level}:${e.channel}`,
          e
        ]));
        return new ChunkIndexFile(src, header, entries, parseImsVolumeInfo(header.volume));
      } catch {
        return null;
      }
    }
    changed(level, channel, ds) {
      const e = this.entries.get(`${level}:${channel}`);
      return !!e && e.indexAddress !== ds.chunkIndexAddress;
    }
    async table(level, channel, timepoint, ds) {
      const e = this.entries.get(`${level}:${channel}`);
      const { chunkShape, grid } = gridOf(ds);
      if (!e || timepoint !== this.header.timepoint || e.indexAddress !== ds.chunkIndexAddress || !same(e.chunkShape, chunkShape) || !same(e.grid, grid)) {
        return null;
      }
      const n = grid[0] * grid[1] * grid[2];
      let bytes = await this.src.read(e.offset, n * 12);
      if (bytes.length < n * 12) return null;
      if (bytes.byteOffset % 8 !== 0) bytes = bytes.slice();
      return {
        chunkShape,
        grid,
        address: new Float64Array(bytes.buffer, bytes.byteOffset, n).slice(),
        size: new Uint32Array(bytes.buffer, bytes.byteOffset + n * 8, n).slice(),
        filterMask: new Map(e.filterMask)
      };
    }
  }
  function encodeChunkIndex(timepoint, tables, volume) {
    const datasets = tables.map(({ level, channel, indexAddress, table }) => ({
      level,
      channel,
      indexAddress,
      chunkShape: table.chunkShape,
      grid: table.grid,
      offset: 0,
      filterMask: [
        ...table.filterMask
      ]
    }));
    const enc = new TextEncoder();
    const headerBytes = () => enc.encode(JSON.stringify({
      timepoint,
      volume,
      datasets
    }));
    let header = headerBytes();
    let size = 0;
    for (; ; ) {
      let at = align8(16 + header.length);
      for (const [i, { table }] of tables.entries()) {
        datasets[i].offset = at;
        at = align8(at + table.address.length * 12);
      }
      size = at;
      const next = headerBytes();
      const settled = align8(16 + next.length) === align8(16 + header.length);
      header = next;
      if (settled) break;
    }
    const out = new Uint8Array(size);
    out.set(enc.encode(MAGIC), 0);
    const view = new DataView(out.buffer);
    view.setUint32(8, VERSION, true);
    view.setUint32(12, header.length, true);
    out.set(header, 16);
    for (const [i, { table }] of tables.entries()) {
      const at = datasets[i].offset;
      const n = table.address.length;
      new Float64Array(out.buffer, at, n).set(table.address);
      new Uint32Array(out.buffer, at + n * 8, n).set(table.size);
    }
    return out;
  }
  async function numbered(group, prefix) {
    return (await group.keys()).map((k) => prefix.exec(k)).filter((m) => m !== null).map((m) => Number(m[1])).sort((a, b) => a - b);
  }
  async function buildImsChunkIndex(file, opts = {}) {
    const timepoint = opts.timepoint ?? 0;
    const volume = opts.volume ?? await readImsVolumeInfo(file, timepoint);
    const dataSet = await file.get("/DataSet");
    if (!(dataSet instanceof Hdf5Group)) {
      throw new Error("Not an Imaris file (missing /DataSet)");
    }
    const levels = await numbered(dataSet, /^Resolution ?Level (\d+)$/);
    const tp = await file.get(`/DataSet/ResolutionLevel ${levels[0]}/TimePoint ${timepoint}`);
    if (!(tp instanceof Hdf5Group)) {
      throw new Error(`Imaris time point ${timepoint} missing`);
    }
    const channels = opts.channels ?? await numbered(tp, /^Channel (\d+)$/);
    const total = levels.length * channels.length;
    let done = 0;
    const tables = [];
    for (const level of levels) {
      const got = await Promise.all(channels.map(async (channel) => {
        var _a2;
        const ds = await file.get(`/DataSet/ResolutionLevel ${level}/TimePoint ${timepoint}/Channel ${channel}/Data`);
        const indexAddress = ds instanceof Hdf5Dataset ? ds.chunkIndexAddress : null;
        if (!(ds instanceof Hdf5Dataset) || indexAddress === null) return null;
        const table = await readChunkTable(ds);
        (_a2 = opts.onProgress) == null ? void 0 : _a2.call(opts, ++done, total);
        return {
          level,
          channel,
          indexAddress,
          table
        };
      }));
      for (const t of got) if (t) tables.push(t);
    }
    return encodeChunkIndex(timepoint, tables, volume);
  }
  function imsBrickIsEmpty(args) {
    const self2 = args.getStats(args.lod, args.bx, args.by, args.bz);
    if (self2) return self2.max < args.threshold;
    let lod = args.lod + 1;
    let bx = args.bx >> 1;
    let by = args.by >> 1;
    let bz = args.bz >> 1;
    while (lod <= args.maxLod) {
      const parent = args.getStats(lod, bx, by, bz);
      if (parent && parent.max < 1) return true;
      lod += 1;
      bx >>= 1;
      by >>= 1;
      bz >>= 1;
    }
    return false;
  }
  const jsContent$1 = 'class S{constructor(n,e){this.budget=n,this.sizeOf=e,this.map=new Map,this.total=0}has(n){return this.map.has(n)}get(n){const e=this.map.get(n);return e!==void 0&&(this.map.delete(n),this.map.set(n,e)),e}set(n,e){for(this.delete(n),this.map.set(n,e),this.total+=this.sizeOf(e);this.total>this.budget&&this.map.size>1;){const[r,o]=this.map.entries().next().value;this.map.delete(r),this.total-=this.sizeOf(o)}}delete(n){const e=this.map.get(n);e!==void 0&&(this.map.delete(n),this.total-=this.sizeOf(e))}clear(){this.map.clear(),this.total=0}}const $=new Float32Array(1),Y=new Uint32Array($.buffer);function B(t){$[0]=t;const n=Y[0],e=n>>31&1;let r=n>>23&255,o=n&8388607;return r===255?e<<15|31744|(o?1:0):r===0?e<<15:(r=r-127+15,r>=31?e<<15|31744:r<=0?e<<15:(o=o>>13,e<<15|r<<10|o))}function K(t){const n=t>>15&1,e=t>>10&31,r=t&1023;return e===0?(n?-1:1)*2**-14*(r/1024):e===31?r?NaN:n?-1/0:1/0:(n?-1:1)*2**(e-15)*(1+r/1024)}let U=null;function W(){if(!U){U=new Float32Array(65536);for(let t=0;t<65536;t++)U[t]=K(t)}return U}const _=globalThis.Float16Array;function Z(t){if(_)return new Uint16Array(new _(t).buffer);const n=new Uint16Array(t.length);for(let e=0;e<t.length;e++)n[e]=B(t[e]);return n}const G={1:"deflate",2:"shuffle",3:"fletcher32",4:"szip",5:"nbit",6:"scaleoffset",32001:"blosc",32004:"lz4",32008:"bitshuffle",32015:"zstd"};async function J(t,n,e,r){let o=t;for(let i=n.length-1;i>=0;i--){if(e&1<<i)continue;const c=n[i];switch(c.id){case 1:o=await Q(o);break;case 2:o=X(o,c.clientData[0]||r);break;case 3:o=o.subarray(0,Math.max(0,o.length-4));break;case 32004:o=q(o);break;default:throw new Error(`HDF5: unsupported filter ${c.id} (${c.name||G[c.id]||"unknown"})`)}}return o}async function Q(t){const n=new Blob([t]).stream().pipeThrough(new DecompressionStream("deflate"));return new Uint8Array(await new Response(n).arrayBuffer())}function X(t,n){if(n<=1)return t;const e=Math.floor(t.length/n),r=new Uint8Array(t.length);for(let i=0;i<n;i++){const c=i*e;for(let f=0,s=i;f<e;f++,s+=n)r[s]=t[c+f]}const o=e*n;return o<t.length&&r.set(t.subarray(o),o),r}function q(t){const n=new DataView(t.buffer,t.byteOffset,t.byteLength);if(t.length<12)throw new Error("HDF5 LZ4: truncated header");const e=n.getUint32(0)*2**32+n.getUint32(4);let r=n.getUint32(8);r===0&&(r=e);const o=new Uint8Array(e);let i=12,c=0;for(;c<e;){const f=Math.min(r,e-c);if(i+4>t.length)throw new Error("HDF5 LZ4: truncated block");const s=n.getUint32(i);if(i+=4,s===f)o.set(t.subarray(i,i+s),c);else{const a=tt(t.subarray(i,i+s),o,c,f);if(a!==f)throw new Error(`HDF5 LZ4: block decoded to ${a} bytes, expected ${f}`)}i+=s,c+=f}return o}function tt(t,n,e,r){let o=0,i=e;const c=e+r;for(;o<t.length;){const f=t[o++];let s=f>>>4;if(s===15){let y;do y=t[o++],s+=y;while(y===255)}if(i+s>c||o+s>t.length)throw new Error("HDF5 LZ4: corrupt block (literal overrun)");if(n.set(t.subarray(o,o+s),i),o+=s,i+=s,o>=t.length)break;const a=t[o]|t[o+1]<<8;o+=2;let u=f&15;if(u===15){let y;do y=t[o++],u+=y;while(y===255)}u+=4;let d=i-a;if(a===0||d<e||i+u>c)throw new Error("HDF5 LZ4: corrupt block (bad match)");if(a>=u)n.copyWithin(i,d,d+u),i+=u;else for(let y=0;y<u;y++)n[i++]=n[d++]}return i-e}const M=66,R=W();let D=new S(64*1024*1024,t=>t.byteLength);const N=new Map,C=[];function I(t,n){let e=C[t];return(!e||e.length<n)&&(e=new Float32Array(Math.ceil(n*1.25)),C[t]=e),e.subarray(0,n)}const j=globalThis.Float16Array,L=new Map;function nt(t,n,e){const r=`${t.class}${t.size}:${n}:${e}`;let o=L.get(r);if(!o){const i=t.size===1?256:65536,c=t.class==="int",f=e>n?1/(e-n):0,s=new Float32Array(i);for(let a=0;a<i;a++){const u=((c&&a>=32768?a-65536:a)-n)*f;s[a]=u<0?0:u>1?1:u}o=Z(s),L.size>=16&&L.clear(),L.set(r,o)}return o}function et(t,n,e,r){if(n.class!=="float"){const s=nt(n,e,r),a=t.byteLength/n.size,u=n.size===1?t:t.byteOffset%2===0?new Uint16Array(t.buffer,t.byteOffset,a):new Uint16Array(t.slice().buffer),d=new Uint16Array(a);for(let y=0;y<a;y++)d[y]=s[u[y]];return d}const o=t.byteOffset%4===0?new Float32Array(t.buffer,t.byteOffset,t.byteLength/4):new Float32Array(t.slice().buffer),i=r>e?1/(r-e):0,c=o.length;if(j){const s=new j(c);for(let a=0;a<c;a++){const u=(o[a]-e)*i;s[a]=u<0?0:u>1?1:u}return new Uint16Array(s.buffer)}const f=new Uint16Array(c);for(let s=0;s<c;s++){const a=(o[s]-e)*i;f[s]=B(a<0?0:a>1?1:a)}return f}async function ot(t){let n=D.get(t.address);if(!n){const z=N.get(t.address);if(z)n=await z;else if(t.bytes){const p=J(t.bytes,t.filters,t.filterMask,t.dtype.size).then(l=>{const h=et(l,t.dtype,t.normLo,t.normHi);return D.set(t.address,h),h});N.set(t.address,p);try{n=await p}finally{N.delete(t.address)}}else return{type:"extract",id:t.id,missing:!0}}const[e,r]=t.chunkShape,[o,i,c,f,s,a]=t.region,u=f-o,d=s-i,y=new Uint16Array(u*d*(a-c));let A=0;for(let z=c;z<a;z++)for(let p=i;p<s;p++){const l=(z*r+p)*e;y.set(n.subarray(l+o,l+f),A),A+=u}return{type:"extract",id:t.id,data:y.buffer}}function P(t,n){let e=0;for(const r of t)e+=r.sx*r.sy*r.sz;return e===n}function V(t,n){if(!n.fills)return;const[e,r,o]=n.lo,i=n.hi[0]-e,c=n.hi[1]-r,f=(M-2)*2+1,s=(a,u)=>Math.min(u[f]-1,Math.max(u[2],a));for(const[a,u,d,y,A,z]of n.fills)for(let p=d;p<z;p++){const l=s(p,n.rz);for(let h=u;h<A;h++){const b=s(h,n.ry);for(let g=a;g<y;g++)t[((p-o)*c+(h-r))*i+(g-e)]=t[((l-o)*c+(b-r))*i+(s(g,n.rx)-e)]}}}function O(t){for(let n=0;n<M;n++)if(t[n*2+1]-t[n*2]!==1)return!1;return!0}let H=new Uint16Array(0);function st(t){const[n,e,r]=t.lo,o=t.hi[0]-n,i=t.hi[1]-e,c=t.hi[2]-r,f=o*i*c;H.length<f&&(H=new Uint16Array(Math.ceil(f*1.25)));const s=H.subarray(0,f);P(t.pieces,f)||s.fill(0);for(const l of t.pieces)for(let h=0;h<l.sz;h++)for(let b=0;b<l.sy;b++){const g=(h*l.sy+b)*l.sx,w=((l.z0+h-r)*i+(l.y0+b-e))*o+(l.x0-n);s.set(l.data.subarray(g,g+l.sx),w)}V(s,t);const a=M,u=t.format==="u8",d=u?new Uint8Array(a*a*a):new Uint16Array(a*a*a);let y=Number.POSITIVE_INFINITY,A=0,z=0,p=0;for(let l=0;l<a;l++){const h=(t.rz[l*2]-r)*i;for(let b=0;b<a;b++){const g=(h+t.ry[b*2]-e)*o-n;for(let w=0;w<a;w++){const F=s[g+t.rx[w*2]],m=R[F];d[p++]=u?Math.round(m*255):F;const x=m*65535;x<y&&(y=x),x>A&&(A=x),z+=x}}}return{data:d,min:y,max:A,avg:z/(a*a*a)}}function rt(t){if(O(t.rx)&&O(t.ry)&&O(t.rz))return st(t);const[n,e,r]=t.lo,o=t.hi[0]-n,i=t.hi[1]-e,c=t.hi[2]-r,f=I(0,o*i*c);P(t.pieces,o*i*c)||f.fill(0);for(const l of t.pieces){let h=0;for(let b=0;b<l.sz;b++)for(let g=0;g<l.sy;g++){let w=((l.z0+b-r)*i+(l.y0+g-e))*o+(l.x0-n);for(let F=0;F<l.sx;F++)f[w++]=R[l.data[h++]]}}V(f,t);const s=M,a=I(1,s*i*c);for(let l=0;l<c;l++)for(let h=0;h<i;h++){const b=(l*i+h)*o,g=(l*i+h)*s;for(let w=0;w<s;w++){const F=t.rx[w*2]-n,m=t.rx[w*2+1]-n;let x=0;for(let v=F;v<m;v++)x+=f[b+v];a[g+w]=x/(m-F)}}const u=I(2,s*s*c);for(let l=0;l<c;l++)for(let h=0;h<s;h++){const b=t.ry[h*2]-e,g=t.ry[h*2+1]-e,w=(l*s+h)*s,F=1/(g-b);for(let m=0;m<s;m++){let x=0;for(let v=b;v<g;v++)x+=a[(l*i+v)*s+m];u[w+m]=x*F}}const d=I(3,s*s*s);let y=Number.POSITIVE_INFINITY,A=0,z=0;for(let l=0;l<s;l++){const h=t.rz[l*2]-r,b=t.rz[l*2+1]-r,g=1/(b-h);for(let w=0;w<s;w++){const F=(l*s+w)*s;for(let m=0;m<s;m++){let x=0;for(let T=h;T<b;T++)x+=u[(T*s+w)*s+m];const v=x*g;d[F+m]=v;const k=v*65535;k<y&&(y=k),k>A&&(A=k),z+=k}}}let p;if(t.format==="u8"){p=new Uint8Array(d.length);for(let l=0;l<d.length;l++)p[l]=Math.round(d[l]*255)}else p=Z(d);return{data:p,min:y,max:A,avg:z/(s*s*s)}}const E=postMessage;self.onmessage=t=>{const n=t.data;if(n.type==="init")D=new S(n.chunkBudget,e=>e.byteLength);else if(n.type==="extract")ot(n).then(e=>E(e,e.data?[e.data]:[])).catch(e=>E({type:"extract",id:n.id,error:e instanceof Error?e.message:String(e)}));else if(n.type==="assemble"){const e=performance.now();try{const r=rt(n),o={type:"brick",id:n.id,data:r.data.buffer,min:r.min,max:r.max,avg:r.avg,assemblyMs:performance.now()-e};E(o,[r.data.buffer])}catch(r){E({type:"brick",id:n.id,min:0,max:0,avg:0,assemblyMs:0,error:r instanceof Error?r.message:String(r)})}}};\n';
  const blob$1 = typeof self !== "undefined" && self.Blob && new Blob([
    "URL.revokeObjectURL(import.meta.url);",
    jsContent$1
  ], {
    type: "text/javascript;charset=utf-8"
  });
  function WorkerWrapper$1(options) {
    let objURL;
    try {
      objURL = blob$1 && (self.URL || self.webkitURL).createObjectURL(blob$1);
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
      return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(jsContent$1), {
        type: "module",
        name: options == null ? void 0 : options.name
      });
    }
  }
  const WORKER_CHUNK_BUDGET = 96 * 1024 * 1024;
  const DECODED_CHUNK_BUDGET = 384 * 1024 * 1024;
  function planVirtualPyramid(sources) {
    if (sources.length === 0) return [];
    const base = sources[0].dims;
    const out = [];
    for (let lod = 0; lod < 16; lod++) {
      const f = 2 ** lod;
      const dims = [
        Math.max(1, Math.ceil(base[0] / f)),
        Math.max(1, Math.ceil(base[1] / f)),
        Math.max(1, Math.ceil(base[2] / f))
      ];
      let best = sources[0];
      for (const s of sources) {
        const ok = [
          0,
          1,
          2
        ].every((a) => base[a] / Math.max(1, s.dims[a]) <= f * 1.001);
        if (ok && s.dims[0] * s.dims[1] * s.dims[2] < best.dims[0] * best.dims[1] * best.dims[2]) {
          best = s;
        }
      }
      const ratio = [
        best.dims[0] / dims[0],
        best.dims[1] / dims[1],
        best.dims[2] / dims[2]
      ];
      out.push({
        lod,
        dims,
        brickGrid: [
          Math.ceil(dims[0] / LOGICAL_BRICK_SIZE),
          Math.ceil(dims[1] / LOGICAL_BRICK_SIZE),
          Math.ceil(dims[2] / LOGICAL_BRICK_SIZE)
        ],
        source: best.index,
        ratio
      });
      if (dims[0] <= LOGICAL_BRICK_SIZE && dims[1] <= LOGICAL_BRICK_SIZE && dims[2] <= LOGICAL_BRICK_SIZE) break;
    }
    return out;
  }
  function axisSampling(brick, virtualDim, sourceDim, ratio) {
    const ranges = new Int32Array(PHYSICAL_BRICK_SIZE * 2);
    let lo = Number.POSITIVE_INFINITY;
    let hi = 0;
    for (let i = 0; i < PHYSICAL_BRICK_SIZE; i++) {
      const v = Math.min(virtualDim - 1, Math.max(0, brick * LOGICAL_BRICK_SIZE - 1 + i));
      let s0 = Math.floor(v * ratio + 1e-6);
      let s1 = Math.ceil((v + 1) * ratio - 1e-6);
      s0 = Math.min(sourceDim - 1, Math.max(0, s0));
      s1 = Math.min(sourceDim, Math.max(s0 + 1, s1));
      ranges[i * 2] = s0;
      ranges[i * 2 + 1] = s1;
      lo = Math.min(lo, s0);
      hi = Math.max(hi, s1);
    }
    return {
      ranges,
      lo,
      hi
    };
  }
  const faceBit = (axis, side) => 1 + side << 2 * axis;
  function clampGhost(s, side) {
    const ranges = s.ranges.slice();
    const ghost = side === 0 ? 0 : PHYSICAL_BRICK_SIZE - 1;
    const inner = side === 0 ? 1 : PHYSICAL_BRICK_SIZE - 2;
    ranges[ghost * 2] = ranges[inner * 2];
    ranges[ghost * 2 + 1] = ranges[inner * 2 + 1];
    return side === 0 ? {
      ranges,
      lo: ranges[2],
      hi: s.hi
    } : {
      ranges,
      lo: s.lo,
      hi: ranges[inner * 2 + 1]
    };
  }
  function planBorders(axes, chunk, cached) {
    const c0 = [
      0,
      0,
      0
    ];
    const c1 = [
      0,
      0,
      0
    ];
    const k0 = [
      0,
      0,
      0
    ];
    const k1 = [
      0,
      0,
      0
    ];
    let faces = 0;
    for (let a = 0; a < 3; a++) {
      const s = axes[a];
      const cs = chunk[a];
      c0[a] = Math.floor(s.lo / cs);
      c1[a] = Math.floor((s.hi - 1) / cs);
      k0[a] = Math.floor(s.ranges[2] / cs);
      k1[a] = Math.floor((s.ranges[(PHYSICAL_BRICK_SIZE - 2) * 2 + 1] - 1) / cs);
      if (c0[a] < k0[a]) faces |= faceBit(a, 0);
      if (c1[a] > k1[a]) faces |= faceBit(a, 1);
    }
    const faceMissing = /* @__PURE__ */ new Map();
    const edgeMissing = [];
    if (faces !== 0) {
      for (let cz = c0[2]; cz <= c1[2]; cz++) for (let cy = c0[1]; cy <= c1[1]; cy++) for (let cx = c0[0]; cx <= c1[0]; cx++) {
        const at = [
          cx,
          cy,
          cz
        ];
        let mask = 0;
        for (let a = 0; a < 3; a++) {
          if (at[a] < k0[a]) mask |= faceBit(a, 0);
          else if (at[a] > k1[a]) mask |= faceBit(a, 1);
        }
        if (mask === 0 || cached(cx, cy, cz)) continue;
        if ((mask & mask - 1) !== 0) edgeMissing.push({
          mask,
          at
        });
        else faceMissing.set(mask, [
          ...faceMissing.get(mask) ?? [],
          at
        ]);
      }
    }
    let clamped = 0;
    for (const f of faceMissing.keys()) clamped |= f;
    const filled = edgeMissing.filter((m) => (m.mask & clamped) === 0).map((m) => m.at);
    return {
      clamped,
      filled,
      waiting: [
        ...faceMissing.values(),
        ...filled.map((at) => [
          at
        ])
      ]
    };
  }
  function overlappingChunks(lo, hi, chunk) {
    const out = [];
    const c0 = [
      0,
      1,
      2
    ].map((a) => Math.floor(lo[a] / chunk[a]));
    const c1 = [
      0,
      1,
      2
    ].map((a) => Math.floor((hi[a] - 1) / chunk[a]));
    for (let cz = c0[2]; cz <= c1[2]; cz++) for (let cy = c0[1]; cy <= c1[1]; cy++) for (let cx = c0[0]; cx <= c1[0]; cx++) out.push([
      cx,
      cy,
      cz
    ]);
    return out;
  }
  RollingAvg = class {
    constructor(capacity = 32) {
      this.capacity = capacity;
      this.samples = [];
    }
    add(value) {
      this.samples.push(value);
      if (this.samples.length > this.capacity) this.samples.shift();
    }
    get value() {
      if (!this.samples.length) return 0;
      return this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    }
    get count() {
      return this.samples.length;
    }
  };
  const WINDOW_MS = 1e4;
  NetworkTracker = class {
    constructor() {
      this.totalBytesDownloaded = 0;
      this.requestCount = 0;
      this.recentDownloads = [];
    }
    record(bytes, requests = 1) {
      this.totalBytesDownloaded += bytes;
      this.requestCount += requests;
      const now = performance.now();
      this.recentDownloads.push({
        timestamp: now,
        bytes
      });
      if (this.recentDownloads[0].timestamp <= now - 2 * WINDOW_MS) this.prune(now);
    }
    prune(now) {
      const cutoff = now - WINDOW_MS;
      this.recentDownloads = this.recentDownloads.filter((d) => d.timestamp > cutoff);
    }
    getStats() {
      const now = performance.now();
      this.prune(now);
      const recentBytes = this.recentDownloads.reduce((sum, d) => sum + d.bytes, 0);
      const elapsed = this.recentDownloads.length > 0 ? Math.max(1e3, now - this.recentDownloads[0].timestamp) : 0;
      return {
        totalBytesDownloaded: this.totalBytesDownloaded,
        recentBytesPerSecond: elapsed > 0 ? recentBytes / elapsed * 1e3 : 0,
        requestCount: this.requestCount
      };
    }
  };
  const MAX_STATS_ENTRIES = 2e5;
  const REMOTE_CHUNK_BUDGET = 192 * 1024 * 1024;
  const LOCAL_CHUNK_BUDGET = 64 * 1024 * 1024;
  const META_PAGES = 8192;
  const META_PAGES_AFTER_INDEX = 256;
  const META_READS_WHILE_FETCHING = 2;
  const META_READS_IDLE = 6;
  const MAX_CLAMPED = 65536;
  const STALE_NOTIFY_MS = 100;
  function sampleArray(cls, size) {
    if (cls === "float" && size === 4) return (n) => new Float32Array(n);
    if (cls === "int" && size === 2) return (n) => new Int16Array(n);
    if (cls === "uint" && size === 2) return (n) => new Uint16Array(n);
    if (cls === "uint" && size === 1) return (n) => new Uint8Array(n);
    throw new Error(`IMS voxel type ${cls}${size * 8} is not supported`);
  }
  function createWorker() {
    return new WorkerWrapper$1();
  }
  function channelWindow(ch) {
    const [lo, hi] = ch.range;
    const [a, b] = ch.displayRange ?? ch.range;
    const start = Math.min(hi, Math.max(lo, a));
    const end = Math.min(hi, Math.max(start + (hi - lo) * 1e-3, b));
    return {
      start,
      end,
      min: lo,
      max: hi
    };
  }
  function ownerOf(address, n) {
    let h = Math.floor(address / 4096) ^ address % 4096;
    h = Math.imul(h ^ h >>> 16, 73244475) >>> 0;
    h = Math.imul(h ^ h >>> 16, 73244475) >>> 0;
    return ((h ^ h >>> 16) >>> 0) % n;
  }
  const chunkIndex = (idx, cx, cy, cz) => (cz * idx.grid[1] + cy) * idx.grid[0] + cx;
  class ImarisDataProvider {
    constructor(source, options = {}) {
      this.source = source;
      this.options = options;
      this.tracker = new NetworkTracker();
      this.file = null;
      this.raw = null;
      this.meta = null;
      this.metadata = null;
      this.pyramid = [];
      this.sourceLevels = [];
      this.brickStatsCache = /* @__PURE__ */ new Map();
      this.datasetIndex = /* @__PURE__ */ new Map();
      this.indexReads = 0;
      this.indexReady = /* @__PURE__ */ new Set();
      this.searches = 0;
      this.urgentIndexWaits = 0;
      this.prefetching = false;
      this.closing = new AbortController();
      this.metaReads = 0;
      this.metaWaiting = [];
      this.format = "f16";
      this.workers = [];
      this.fetcher = null;
      this.requestId = 0;
      this.pending = /* @__PURE__ */ new Map();
      this.ownerMirror = [];
      this.load = [];
      this.fetchAvg = new RollingAvg();
      this.assemblyAvg = new RollingAvg();
      this.queueAvg = new RollingAvg();
      this.clamped = /* @__PURE__ */ new Map();
      this.waitingOn = /* @__PURE__ */ new Map();
      this.stale = [];
      this.staleTimer = null;
      this.staleListener = null;
      this.savedIndex = Promise.resolve(null);
      this.opening = null;
      this.info = null;
      this.describedByIndex = false;
      this.allChannels = [];
      this.activeChannels = [];
      this.memoryShare = 1;
      this.chunkIndexUrl = null;
      this.timepoint = options.timepoint ?? 0;
    }
    async setTargetFormat(format) {
      this.format = format === "r8unorm" ? "u8" : "f16";
    }
    setBrickStaleListener(listener) {
      this.staleListener = listener;
    }
    setMemoryShare(share) {
      if (share > 0) this.memoryShare = Math.min(1, share);
    }
    rangeSource() {
      if (typeof this.source !== "string") return blobRangeSource(this.source);
      const inner = httpRangeSource(this.source);
      return {
        async read(offset, length, signal) {
          let lastErr;
          for (let attempt = 0; attempt < 4; attempt++) {
            try {
              return await inner.read(offset, length, signal);
            } catch (e) {
              lastErr = e;
              if (signal == null ? void 0 : signal.aborted) throw e;
              const msg = e instanceof Error ? e.message : String(e);
              if (/HTTP 4\d\d|ignored the HTTP Range/.test(msg)) throw e;
              await new Promise((r) => setTimeout(r, 250 * 2 ** attempt));
            }
          }
          throw lastErr;
        }
      };
    }
    yieldingToChunks(src) {
      return {
        read: async (offset, length, signal) => {
          var _a2;
          const closed = this.closing.signal;
          while (!closed.aborted && this.metaReads >= this.metaReadLimit()) {
            await new Promise((go) => this.metaWaiting.push(go));
          }
          closed.throwIfAborted();
          this.metaReads++;
          try {
            return await src.read(offset, length, signal ?? closed);
          } finally {
            this.metaReads--;
            (_a2 = this.metaWaiting.shift()) == null ? void 0 : _a2();
          }
        }
      };
    }
    metaReadLimit() {
      var _a2;
      const background = this.indexReads + this.searches > 0 && this.urgentIndexWaits === 0;
      if ((_a2 = this.fetcher) == null ? void 0 : _a2.busy) return background ? 0 : META_READS_WHILE_FETCHING;
      return META_READS_IDLE;
    }
    wakeMetaReads() {
      for (const go of this.metaWaiting.splice(0)) go();
    }
    chunksIdle() {
      this.wakeMetaReads();
      void this.prefetchIndexes();
    }
    async prefetchIndexes() {
      var _a2;
      const file = this.file;
      if (this.prefetching || !file) return;
      this.prefetching = true;
      const stop = () => {
        var _a3;
        return this.file !== file || !!((_a3 = this.fetcher) == null ? void 0 : _a3.busy) || this.urgentIndexWaits > 0;
      };
      this.searches++;
      try {
        const levels = [
          ...new Set(this.pyramid.map((l) => l.source))
        ].reverse();
        for (const level of levels) {
          for (const channel of this.activeChannels) {
            if (stop()) return;
            const idx = await this.openDataset(level, channel, true).catch(() => null);
            await ((_a2 = idx == null ? void 0 : idx.tree) == null ? void 0 : _a2.readInner(stop).catch(() => void 0));
          }
        }
      } finally {
        this.searches--;
        this.prefetching = false;
      }
    }
    async openSavedIndex() {
      let url = this.options.chunkIndex;
      if (url === void 0 && typeof this.source === "string") {
        const u = new URL(this.source, location.href);
        u.pathname += ".index";
        url = u.href;
      }
      if (!url) return null;
      const index = await ChunkIndexFile.open(httpRangeSource(url));
      if (index) this.chunkIndexUrl = url;
      return index;
    }
    async chunkIndexInUse() {
      await this.savedIndex;
      return this.chunkIndexUrl;
    }
    async buildChunkIndex(channels, onProgress) {
      return buildImsChunkIndex(await this.openFile(), {
        timepoint: this.timepoint,
        channels,
        ...this.info ? {
          volume: this.info
        } : {},
        onProgress
      });
    }
    async initialize() {
      if (this.metadata) return this.metadata;
      const raw = this.rangeSource();
      this.raw = raw;
      this.meta = cachedRangeSource(this.yieldingToChunks(raw), {
        pageSize: 16 * 1024,
        maxPages: META_PAGES
      });
      this.savedIndex = this.openSavedIndex();
      const saved = await this.savedIndex;
      const described = (saved == null ? void 0 : saved.timepoint) === this.timepoint ? saved.volume : null;
      const info = described ?? await readImsVolumeInfo(await this.openFile(), this.timepoint);
      const reasons = imsVolumeProblems(info);
      if (reasons.length > 0) throw new UnsupportedDatasetError(reasons);
      this.info = info;
      this.describedByIndex = described !== null;
      this.sourceLevels = info.levels;
      this.allChannels = info.channels;
      const channelCount = info.channels.length;
      const requested = (this.options.channels ?? []).filter((c) => Number.isInteger(c) && c >= 0 && c < channelCount).filter((c, i, arr) => arr.indexOf(c) === i);
      this.activeChannels = (requested.length > 0 ? requested : Array.from({
        length: channelCount
      }, (_, i) => i)).slice(0, MAX_CHANNELS);
      if (channelCount > MAX_CHANNELS && requested.length === 0) {
        console.info(`[Kiln] IMS has ${channelCount} channels; showing ${MAX_CHANNELS} at a time (choose with the channel picker)`);
      }
      let name = info.name ?? "ims";
      if (name === "ims" && typeof this.source === "string") {
        name = decodeURIComponent(this.source.split("/").pop() ?? "ims");
      } else if (name === "ims" && typeof this.source !== "string") {
        name = this.source.name;
      }
      this.pyramid = planVirtualPyramid(info.levels);
      const active = this.activeChannels.map((c) => this.allChannels[c]);
      const windowFor = channelWindow;
      this.metadata = {
        name,
        dimensions: info.levels[0].dims,
        voxelSpacing: info.voxelSpacing,
        brickSize: LOGICAL_BRICK_SIZE,
        physicalBrickSize: PHYSICAL_BRICK_SIZE,
        maxLod: this.pyramid.length - 1,
        levels: this.pyramid.map((l) => ({
          lod: l.lod,
          dimensions: l.dims,
          brickGrid: l.brickGrid,
          brickCount: l.brickGrid[0] * l.brickGrid[1] * l.brickGrid[2]
        })),
        bitDepth: this.format === "u8" ? 8 : 16,
        window: active[0] ? windowFor(active[0]) : void 0,
        channelWindows: active.map(windowFor),
        channelNames: active.map((c) => c.name),
        channelColors: active.map((c) => c.color),
        numChannels: Math.max(1, active.length),
        isFloat: false,
        compression: info.compression,
        sourceDataType: `${info.dtype.class}${info.dtype.size * 8}`
      };
      if (!this.describedByIndex) {
        const coarse = this.pyramid[this.pyramid.length - 1].source;
        const dims = info.levels.find((l) => l.index === coarse).dims;
        await Promise.all(this.activeChannels.map(async (c) => this.ensureChunks(await this.openDataset(coarse, c), [
          0,
          0,
          0
        ], dims)));
      }
      return this.metadata;
    }
    openFile() {
      if (!this.opening) {
        const raw = this.raw;
        const meta = this.meta;
        if (!raw || !meta) {
          return Promise.reject(new Error("ImarisDataProvider: not initialized"));
        }
        const opening = (async () => {
          await meta.read(0, 1024 * 1024).catch(() => void 0);
          const file = await Hdf5File.open(raw, {
            meta
          });
          if (this.raw === raw) this.file = file;
          return file;
        })();
        opening.catch(() => {
          if (this.opening === opening) this.opening = null;
        });
        this.opening = opening;
      }
      return this.opening;
    }
    start() {
      if (this.fetcher || !this.raw) return;
      const remote = typeof this.source === "string";
      const cores = navigator.hardwareConcurrency || 4;
      const maxWorkers = remote ? 4 : 8;
      const defaultWorkers = Math.min(remote ? Math.ceil(cores / 2) : cores - 1, maxWorkers);
      const n = Math.max(1, Math.min(this.options.workers ?? Math.round(defaultWorkers * this.memoryShare), maxWorkers));
      const scale = memoryScale() * this.memoryShare;
      this.fetcher = new ChunkFetcher(this.raw, {
        signal: this.closing.signal,
        budgetBytes: (remote ? REMOTE_CHUNK_BUDGET : LOCAL_CHUNK_BUDGET) * scale,
        persistKey: remote && this.options.persistentCache !== false ? new URL(this.source, location.href).href : void 0,
        onFetched: (bytes, requests) => this.tracker.record(bytes, requests),
        onCached: (address) => this.chunkCached(address),
        onIdle: () => this.chunksIdle()
      });
      const chunkBudget = Math.min(WORKER_CHUNK_BUDGET, DECODED_CHUNK_BUDGET * scale / n);
      for (let i = 0; i < n; i++) {
        const w = createWorker();
        w.onmessage = (e) => this.onWorkerMessage(e.data);
        w.onerror = (e) => console.error("[Kiln] IMS worker error", e.message);
        w.postMessage({
          type: "init",
          chunkBudget
        });
        this.workers.push(w);
        this.load.push(0);
        this.ownerMirror.push(new ByteLru(chunkBudget * 0.9, (b) => b));
      }
    }
    onWorkerMessage(msg) {
      const p = this.pending.get(msg.id);
      if (!p) return;
      this.pending.delete(msg.id);
      this.load[p.worker]--;
      if (msg.error) p.reject(new Error(msg.error));
      else p.resolve(msg);
    }
    call(worker, msg, transfer = []) {
      return new Promise((resolve2, reject) => {
        this.pending.set(msg.id, {
          worker,
          resolve: resolve2,
          reject
        });
        this.load[worker]++;
        this.workers[worker].postMessage(msg, transfer);
      });
    }
    leastLoaded() {
      let best = 0;
      for (let i = 1; i < this.load.length; i++) if (this.load[i] < this.load[best]) best = i;
      return best;
    }
    async extract(idx, chunk, region, norm, signal, priority) {
      const address = idx.address[chunk];
      const size = idx.size[chunk];
      const w = ownerOf(address, this.workers.length);
      const decodedBytes = idx.chunkShape[0] * idx.chunkShape[1] * idx.chunkShape[2] * 2;
      const send = async (withBytes) => {
        let bytes = null;
        if (withBytes) {
          if (signal == null ? void 0 : signal.aborted) throw new DOMException("Aborted", "AbortError");
          bytes = await this.fetcher.get({
            address,
            size
          }, signal, priority);
        }
        const msg = {
          type: "extract",
          id: ++this.requestId,
          address,
          bytes,
          filters: idx.dataset.filters,
          filterMask: idx.filterMask.get(chunk) ?? 0,
          dtype: {
            class: idx.dataset.dtype.class,
            size: idx.dataset.dtype.size
          },
          chunkShape: idx.chunkShape,
          normLo: norm[0],
          normHi: norm[1],
          region
        };
        return this.call(w, msg);
      };
      let res = await send(!this.ownerMirror[w].has(address));
      if (res.missing) {
        this.ownerMirror[w].delete(address);
        res = await send(true);
      }
      if (res.error || !res.data) throw new Error(res.error ?? "IMS chunk extract failed");
      this.ownerMirror[w].set(address, decodedBytes);
      return new Uint16Array(res.data);
    }
    openDataset(level, channel, background = false) {
      var _a2;
      const key = `${level}:${channel}`;
      let p = this.datasetIndex.get(key);
      if (!p) {
        if (this.indexReads++ === 0) (_a2 = this.meta) == null ? void 0 : _a2.setMaxPages(META_PAGES);
        p = (async () => {
          const file = await this.openFile();
          const ds = await file.get(`/DataSet/ResolutionLevel ${level}/TimePoint ${this.timepoint}/Channel ${channel}/Data`);
          if (!(ds instanceof Hdf5Dataset)) {
            throw new Error(`IMS dataset missing for level ${level} channel ${channel}`);
          }
          const saved = await this.savedIndex;
          if (this.describedByIndex && (saved == null ? void 0 : saved.changed(level, channel, ds))) {
            throw new Error(`${this.chunkIndexUrl} was built for another version of the volume: rebuild it`);
          }
          const savedTable = await (saved == null ? void 0 : saved.table(level, channel, this.timepoint, ds).catch(() => null));
          const tree = savedTable ? null : ds.chunkTree();
          const table = savedTable ?? (tree ? emptyChunkTable(ds) : await readChunkTable(ds));
          this.indexReady.add(key);
          return {
            dataset: ds,
            ...table,
            tree,
            leaves: /* @__PURE__ */ new Set()
          };
        })().finally(() => {
          var _a3;
          if (--this.indexReads === 0) {
            (_a3 = this.meta) == null ? void 0 : _a3.setMaxPages(META_PAGES_AFTER_INDEX);
          }
        });
        p.catch(() => this.datasetIndex.delete(key));
        this.datasetIndex.set(key, p);
      }
      if (background || this.indexReady.has(key)) return p;
      if (this.urgentIndexWaits++ === 0) this.wakeMetaReads();
      return p.finally(() => {
        this.urgentIndexWaits--;
      });
    }
    async ensureChunks(idx, lo, hi, urgent = true) {
      const tree = idx.tree;
      if (!tree) return;
      const c0 = [
        0,
        1,
        2
      ].map((a) => Math.max(0, Math.floor(lo[a] / idx.chunkShape[a])));
      const c1 = [
        0,
        1,
        2
      ].map((a) => Math.min(idx.grid[a] - 1, Math.floor((hi[a] - 1) / idx.chunkShape[a])));
      const eachChunk = (fn) => {
        for (let cz = c0[2]; cz <= c1[2]; cz++) for (let cy = c0[1]; cy <= c1[1]; cy++) for (let cx = c0[0]; cx <= c1[0]; cx++) fn(chunkIndex(idx, cx, cy, cz));
      };
      let unread = false;
      eachChunk((i) => {
        if (idx.address[i] === UNREAD) unread = true;
      });
      if (!unread) return;
      this.searches++;
      if (urgent && this.urgentIndexWaits++ === 0) this.wakeMetaReads();
      try {
        await tree.search([
          c0[2],
          c0[1],
          c0[0]
        ], [
          c1[2],
          c1[1],
          c1[0]
        ], (leaf, chunks) => {
          for (const ref of chunks) setChunk(idx, ref);
          idx.leaves.add(leaf);
        }, (leaf) => idx.leaves.has(leaf));
      } finally {
        this.searches--;
        if (urgent) this.urgentIndexWaits--;
      }
      eachChunk((i) => {
        if (idx.address[i] === UNREAD) idx.address[i] = -1;
      });
    }
    getMetadata() {
      if (!this.metadata) throw new Error("Metadata not loaded. Call initialize() first.");
      return this.metadata;
    }
    getBrickGrid(lod) {
      const level = this.pyramid[lod];
      if (!level) throw new Error(`LOD level ${lod} not found`);
      return level.brickGrid;
    }
    async loadBrick(lod, bx, by, bz, channelIndex = 0, signal, priority = 0) {
      const level = this.pyramid[lod];
      const channel = this.activeChannels[channelIndex];
      if (!this.metadata || !level || channel === void 0) return null;
      const [gx, gy, gz] = level.brickGrid;
      if (bx < 0 || by < 0 || bz < 0 || bx >= gx || by >= gy || bz >= gz) return null;
      this.start();
      try {
        const idx = await this.openDataset(level.source, channel);
        const src = this.sourceLevels.find((s) => s.index === level.source);
        let sx = axisSampling(bx, level.dims[0], src.dims[0], level.ratio[0]);
        let sy = axisSampling(by, level.dims[1], src.dims[1], level.ratio[1]);
        let sz = axisSampling(bz, level.dims[2], src.dims[2], level.ratio[2]);
        await this.ensureChunks(idx, [
          sx.lo,
          sy.lo,
          sz.lo
        ], [
          sx.hi,
          sy.hi,
          sz.hi
        ]);
        if (signal == null ? void 0 : signal.aborted) return null;
        let plan = null;
        if (lod < this.pyramid.length - 1) {
          plan = planBorders([
            sx,
            sy,
            sz
          ], idx.chunkShape, (cx, cy, cz) => this.isCached(idx, chunkIndex(idx, cx, cy, cz)));
          const c = plan.clamped;
          if (c & faceBit(0, 0)) sx = clampGhost(sx, 0);
          if (c & faceBit(0, 1)) sx = clampGhost(sx, 1);
          if (c & faceBit(1, 0)) sy = clampGhost(sy, 0);
          if (c & faceBit(1, 1)) sy = clampGhost(sy, 1);
          if (c & faceBit(2, 0)) sz = clampGhost(sz, 0);
          if (c & faceBit(2, 1)) sz = clampGhost(sz, 1);
        }
        const lo = [
          sx.lo,
          sy.lo,
          sz.lo
        ];
        const hi = [
          sx.hi,
          sy.hi,
          sz.hi
        ];
        const P = PHYSICAL_BRICK_SIZE;
        const info = this.allChannels[channel];
        const norm = [
          info.range[0],
          info.range[1]
        ];
        const t0 = performance.now();
        const jobs = [];
        const fills = [];
        const unfetched = new Set(plan == null ? void 0 : plan.filled.map(([cx, cy, cz]) => chunkIndex(idx, cx, cy, cz)));
        const [csx, csy, csz] = idx.chunkShape;
        for (const [cx, cy, cz] of overlappingChunks(lo, hi, idx.chunkShape)) {
          const index = chunkIndex(idx, cx, cy, cz);
          if (!(idx.address[index] >= 0)) continue;
          const x0 = Math.max(lo[0], cx * csx);
          const y0 = Math.max(lo[1], cy * csy);
          const z0 = Math.max(lo[2], cz * csz);
          const x1 = Math.min(hi[0], (cx + 1) * csx);
          const y1 = Math.min(hi[1], (cy + 1) * csy);
          const z1 = Math.min(hi[2], (cz + 1) * csz);
          if (unfetched.has(index)) {
            fills.push([
              x0,
              y0,
              z0,
              x1,
              y1,
              z1
            ]);
            continue;
          }
          const region = [
            x0 - cx * csx,
            y0 - cy * csy,
            z0 - cz * csz,
            x1 - cx * csx,
            y1 - cy * csy,
            z1 - cz * csz
          ];
          jobs.push(this.extract(idx, index, region, norm, signal, priority).then((data2) => ({
            x0,
            y0,
            z0,
            sx: x1 - x0,
            sy: y1 - y0,
            sz: z1 - z0,
            data: data2
          })));
        }
        if (jobs.length === 0) {
          const empty = {
            min: 0,
            max: 0,
            avg: 0
          };
          this.cacheBrickStats(lod, bx, by, bz, channelIndex, empty);
          return {
            data: this.format === "u8" ? new Uint8Array(P * P * P) : new Uint16Array(P * P * P),
            ...empty
          };
        }
        const pieces = await Promise.all(jobs);
        if (signal == null ? void 0 : signal.aborted) return null;
        const tPieces = performance.now();
        const result = await this.call(this.leastLoaded(), {
          type: "assemble",
          id: ++this.requestId,
          pieces,
          lo,
          hi,
          fills,
          rx: sx.ranges,
          ry: sy.ranges,
          rz: sz.ranges,
          format: this.format
        }, pieces.map((p) => p.data.buffer));
        if (result.error || !result.data) throw new Error(result.error ?? "IMS brick assembly failed");
        this.fetchAvg.add(tPieces - t0);
        this.assemblyAvg.add(result.assemblyMs);
        this.queueAvg.add(performance.now() - tPieces - result.assemblyMs);
        const brickStats = {
          min: result.min,
          max: result.max,
          avg: result.avg
        };
        this.cacheBrickStats(lod, bx, by, bz, channelIndex, brickStats);
        const data = this.format === "u8" ? new Uint8Array(result.data) : new Uint16Array(result.data);
        this.watchClamped({
          lod,
          bx,
          by,
          bz,
          channelIndex
        }, idx, plan);
        return {
          data,
          ...brickStats
        };
      } catch (e) {
        if ((signal == null ? void 0 : signal.aborted) || this.closing.signal.aborted) return null;
        if (e instanceof Error && e.message === "cancelled") return null;
        console.warn(`[Kiln] IMS brick lod${lod}:${bx}-${by}-${bz} ch${channelIndex} failed:`, e);
        return null;
      }
    }
    isCached(idx, i) {
      var _a2, _b2;
      const address = idx.address[i];
      if (!(address >= 0)) return true;
      const w = ownerOf(address, this.workers.length);
      return !!((_a2 = this.ownerMirror[w]) == null ? void 0 : _a2.has(address)) || !!((_b2 = this.fetcher) == null ? void 0 : _b2.has(address, idx.size[i]));
    }
    watchClamped(brick, idx, plan) {
      const key = `${brick.lod}:${brick.bx}/${brick.by}/${brick.bz}:${brick.channelIndex}`;
      this.unwatchClamped(key);
      if (!plan || plan.waiting.length === 0) return;
      const rec = {
        ...brick,
        key,
        waiting: []
      };
      for (const chunks of plan.waiting) {
        const addresses = /* @__PURE__ */ new Set();
        for (const [cx, cy, cz] of chunks) {
          const i = chunkIndex(idx, cx, cy, cz);
          if (!this.isCached(idx, i)) addresses.add(idx.address[i]);
        }
        rec.waiting.push(addresses);
      }
      if (rec.waiting.some((a) => a.size === 0)) {
        this.markStale(rec);
        return;
      }
      this.clamped.set(key, rec);
      for (const addresses of rec.waiting) {
        for (const a of addresses) {
          let recs = this.waitingOn.get(a);
          if (!recs) {
            recs = /* @__PURE__ */ new Set();
            this.waitingOn.set(a, recs);
          }
          recs.add(rec);
        }
      }
      if (this.clamped.size > MAX_CLAMPED) {
        const oldest = this.clamped.values().next().value;
        this.unwatchClamped(oldest.key);
        this.markStale(oldest);
      }
    }
    unwatchClamped(key) {
      const rec = this.clamped.get(key);
      if (!rec) return;
      this.clamped.delete(key);
      for (const addresses of rec.waiting) {
        for (const a of addresses) {
          const recs = this.waitingOn.get(a);
          recs == null ? void 0 : recs.delete(rec);
          if ((recs == null ? void 0 : recs.size) === 0) this.waitingOn.delete(a);
        }
      }
    }
    chunkCached(address) {
      const recs = this.waitingOn.get(address);
      if (!recs) return;
      this.waitingOn.delete(address);
      for (const rec of recs) {
        let complete = false;
        for (const addresses of rec.waiting) {
          if (addresses.delete(address) && addresses.size === 0) complete = true;
        }
        if (complete) {
          this.unwatchClamped(rec.key);
          this.markStale(rec);
        }
      }
    }
    markStale(rec) {
      this.stale.push(rec);
      this.staleTimer ?? (this.staleTimer = setTimeout(() => {
        var _a2;
        this.staleTimer = null;
        const recs = this.stale;
        this.stale = [];
        for (const r of recs) (_a2 = this.staleListener) == null ? void 0 : _a2.call(this, r.lod, r.bx, r.by, r.bz, r.channelIndex);
      }, STALE_NOTIFY_MS));
    }
    setChannelSource(slot, channel) {
      const meta = this.metadata;
      const info = this.allChannels[channel];
      if (!meta || !info || slot < 0 || slot >= this.activeChannels.length) {
        return false;
      }
      if (this.activeChannels[slot] === channel) return true;
      this.activeChannels[slot] = channel;
      for (const perChannel of this.brickStatsCache.values()) {
        perChannel[slot] = void 0;
      }
      if (meta.channelWindows) meta.channelWindows[slot] = channelWindow(info);
      if (meta.channelNames) meta.channelNames[slot] = info.name;
      if (meta.channelColors) meta.channelColors[slot] = info.color;
      if (slot === 0) meta.window = channelWindow(info);
      return true;
    }
    async channelHistogram(channel) {
      var _a2;
      const level = (_a2 = this.sourceLevels[0]) == null ? void 0 : _a2.index;
      if (level === void 0) return null;
      const file = await this.openFile();
      const path = `/DataSet/ResolutionLevel ${level}/TimePoint ${this.timepoint}/Channel ${channel}`;
      const group = await file.get(path);
      if (!(group instanceof Hdf5Group)) return null;
      const ds = await group.get("Histogram");
      if (!(ds instanceof Hdf5Dataset) || ds.dtype.class !== "uint") return null;
      const attrs = await group.attrs();
      const min = attrNumber(attrs.HistogramMin);
      const max = attrNumber(attrs.HistogramMax);
      if (min === void 0 || max === void 0 || !(max > min)) return null;
      const bytes = await ds.readBytes();
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const size = ds.dtype.size;
      const counts2 = [];
      for (let o = 0; o + size <= bytes.byteLength; o += size) {
        counts2.push(size === 8 ? Number(view.getBigUint64(o, true)) : size === 4 ? view.getUint32(o, true) : size === 2 ? view.getUint16(o, true) : view.getUint8(o));
      }
      return {
        counts: counts2,
        min,
        max
      };
    }
    async channelSample(channel, { minVoxels = 1 << 17, maxVoxels = 1 << 22 } = {}) {
      const raw = this.raw;
      if (!raw || this.sourceLevels.length === 0) {
        throw new Error("ImarisDataProvider: not initialized");
      }
      const count = (d) => d[0] * d[1] * d[2];
      const level = [
        ...this.sourceLevels
      ].reverse().find((l) => count(l.dims) >= minVoxels) ?? this.sourceLevels[0];
      const dims = level.dims;
      let f = Math.min(1, Math.cbrt(maxVoxels / count(dims)));
      let box = dims.map((d) => Math.max(1, Math.min(d, Math.ceil(d * f))));
      while (count(box) > maxVoxels && f > 1e-3) {
        f *= 0.9;
        box = dims.map((d) => Math.max(1, Math.min(d, Math.ceil(d * f))));
      }
      const lo = dims.map((d, a) => Math.floor((d - box[a]) / 2));
      const hi = lo.map((v, a) => v + box[a]);
      const idx = await this.openDataset(level.index, channel);
      await this.ensureChunks(idx, lo, hi);
      const { dtype, filters } = idx.dataset;
      const make = sampleArray(dtype.class, dtype.size);
      const data = make(count(box));
      const cs = idx.chunkShape;
      const chunks = [];
      const c0 = [
        0,
        1,
        2
      ].map((a) => Math.floor(lo[a] / cs[a]));
      const c1 = [
        0,
        1,
        2
      ].map((a) => Math.floor((hi[a] - 1) / cs[a]));
      for (let cz = c0[2]; cz <= c1[2]; cz++) for (let cy = c0[1]; cy <= c1[1]; cy++) for (let cx = c0[0]; cx <= c1[0]; cx++) chunks.push([
        cx,
        cy,
        cz
      ]);
      let next = 0;
      const readOne = async () => {
        while (next < chunks.length) {
          const c = chunks[next++];
          const i = chunkIndex(idx, c[0], c[1], c[2]);
          const address = idx.address[i];
          if (address < 0) continue;
          const stored = await raw.read(address, idx.size[i], this.closing.signal);
          const bytes = await decodeChunk(stored, filters, idx.filterMask.get(i) ?? 0, dtype.size);
          const chunk = make(cs[0] * cs[1] * cs[2]);
          new Uint8Array(chunk.buffer).set(bytes.subarray(0, chunk.byteLength));
          const o = c.map((v, a) => v * cs[a]);
          const s = [
            0,
            1,
            2
          ].map((a) => Math.max(lo[a], o[a]));
          const e = [
            0,
            1,
            2
          ].map((a) => Math.min(hi[a], o[a] + cs[a]));
          for (let z = s[2]; z < e[2]; z++) for (let y = s[1]; y < e[1]; y++) {
            const from = ((z - o[2]) * cs[1] + (y - o[1])) * cs[0] - o[0];
            const to = ((z - lo[2]) * box[1] + (y - lo[1])) * box[0] - lo[0];
            data.set(chunk.subarray(from + s[0], from + e[0]), to + s[0]);
          }
        }
      };
      await Promise.all(Array.from({
        length: 4
      }, readOne));
      return {
        data,
        dims: box,
        origin: lo,
        level: this.sourceLevels.indexOf(level),
        dtype: `${dtype.class}${dtype.size * 8}`
      };
    }
    async isBrickEmpty(lod, bx, by, bz, maxThreshold, channels) {
      const slots = channels ?? this.activeChannels.map((_, slot) => slot);
      if (slots.length === 0) return false;
      return slots.every((slot) => {
        var _a2;
        return imsBrickIsEmpty({
          lod,
          bx,
          by,
          bz,
          maxLod: ((_a2 = this.metadata) == null ? void 0 : _a2.maxLod) ?? lod,
          threshold: maxThreshold ?? 1,
          getStats: (l, x, y, z) => {
            var _a3;
            return ((_a3 = this.brickStatsCache.get(`${l}:${x}/${y}/${z}`)) == null ? void 0 : _a3[slot]) ?? null;
          }
        });
      });
    }
    getNetworkStats() {
      return this.tracker.getStats();
    }
    getPipelineTimings() {
      return {
        avgQueueMs: this.queueAvg.value,
        avgFetchMs: this.fetchAvg.value,
        avgAssemblyMs: this.assemblyAvg.value,
        sampleCount: this.fetchAvg.count
      };
    }
    dispose() {
      var _a2;
      this.closing.abort();
      this.wakeMetaReads();
      for (const w of this.workers) w.terminate();
      this.workers = [];
      this.ownerMirror = [];
      this.load = [];
      (_a2 = this.fetcher) == null ? void 0 : _a2.dispose();
      this.fetcher = null;
      for (const p of this.pending.values()) p.reject(new Error("cancelled"));
      this.pending.clear();
      this.brickStatsCache.clear();
      this.datasetIndex.clear();
      this.clamped.clear();
      this.waitingOn.clear();
      this.stale = [];
      if (this.staleTimer !== null) clearTimeout(this.staleTimer);
      this.staleTimer = null;
      this.staleListener = null;
      this.metadata = null;
      this.info = null;
      this.file = null;
      this.opening = null;
      this.raw = null;
      this.meta = null;
    }
    cacheBrickStats(lod, bx, by, bz, channel, stats) {
      const key = `${lod}:${bx}/${by}/${bz}`;
      const perChannel = this.brickStatsCache.get(key) ?? [];
      perChannel[channel] = stats;
      this.brickStatsCache.set(key, perChannel);
      while (this.brickStatsCache.size > MAX_STATS_ENTRIES) {
        const oldest = this.brickStatsCache.keys().next().value;
        if (oldest === void 0) break;
        this.brickStatsCache.delete(oldest);
      }
    }
  }
  const IMS_EXT = /\.ims$/i;
  const HEADER_BYTES = 1024;
  const HDF5_MAGIC = [
    137,
    72,
    68,
    70,
    13,
    10,
    26,
    10
  ];
  function urlPath(url) {
    try {
      return new URL(url, "http://local.invalid").pathname;
    } catch {
      return url;
    }
  }
  function looksLikeImsUrl(url) {
    return IMS_EXT.test(urlPath(url));
  }
  function isHdf5Magic(bytes) {
    if (bytes.length < HDF5_MAGIC.length) return false;
    return HDF5_MAGIC.every((b, i) => bytes[i] === b);
  }
  async function probeImsHeader(url) {
    try {
      const response = await fetch(url, {
        headers: {
          Range: `bytes=0-${HEADER_BYTES - 1}`
        }
      });
      if (response.status === 404 || response.status === 403) {
        return {
          status: "absent"
        };
      }
      if (!response.ok && response.status !== 206) {
        return {
          status: "error",
          error: new Error(`HTTP ${response.status} probing IMS`)
        };
      }
      const ct = response.headers.get("content-type") ?? "";
      if (ct.includes("text/html")) return {
        status: "absent"
      };
      const bytes = new Uint8Array(await response.arrayBuffer());
      return {
        status: isHdf5Magic(bytes) ? "ims" : "absent"
      };
    } catch (error) {
      return {
        status: "error",
        error
      };
    }
  }
  async function isRemoteIms(url) {
    if (!looksLikeImsUrl(url)) return false;
    const result = await probeImsHeader(url);
    if (result.status === "error") {
      throw result.error ?? new Error("Failed to probe IMS");
    }
    return result.status === "ims";
  }
  async function preValidateRemoteIms(url) {
    if (!await isRemoteIms(url)) {
      return [
        "No Imaris HDF5 file found at this URL (expected .ims with HDF5 magic)"
      ];
    }
    return [];
  }
  async function preValidateLocalIms(file) {
    if (!file.name.toLowerCase().endsWith(".ims")) {
      return [
        "Expected an Imaris .ims file"
      ];
    }
    const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    if (!isHdf5Magic(bytes)) {
      return [
        "Not an Imaris HDF5 file (missing HDF5 magic)"
      ];
    }
    return [];
  }
  function isFileSystemAccessSupported() {
    return "showDirectoryPicker" in window;
  }
  async function promptForZarrDirectory() {
    if (!isFileSystemAccessSupported()) {
      throw new Error("File System Access API not supported");
    }
    const dirHandle = await window.showDirectoryPicker({
      mode: "read"
    });
    await storeHandle(dirHandle);
    return dirHandle;
  }
  async function promptForImsFile() {
    if (!("showOpenFilePicker" in window)) {
      throw new Error("File System Access API not supported");
    }
    const [handle] = await window.showOpenFilePicker({
      multiple: false,
      types: [
        {
          description: "Imaris files",
          accept: {
            "application/octet-stream": [
              ".ims"
            ]
          }
        }
      ]
    });
    if (!handle) throw new Error("No file selected");
    await storeFileHandle(handle);
    return handle;
  }
  async function queryReadPermission(handle) {
    try {
      const status = await handle.queryPermission({
        mode: "read"
      });
      if (status === "granted" || status === "denied" || status === "prompt") {
        return status;
      }
      return "prompt";
    } catch {
      return "denied";
    }
  }
  async function requestPermission(handle) {
    const current = await queryReadPermission(handle);
    if (current === "granted") return true;
    if (current === "denied") return false;
    try {
      const permission = await handle.requestPermission({
        mode: "read"
      });
      return permission === "granted";
    } catch (err) {
      console.warn("[Kiln] requestPermission failed:", err);
      return false;
    }
  }
  async function getStoredHandle() {
    const handle = await getHandle();
    if (!handle) return null;
    try {
      await queryReadPermission(handle);
      return handle;
    } catch {
      await clearHandle();
      return null;
    }
  }
  async function getStoredImsHandle() {
    const handle = await getFileHandle();
    if (!handle) return null;
    try {
      await queryReadPermission(handle);
      return handle;
    } catch {
      await clearHandle();
      return null;
    }
  }
  function fetch_range(url, offset, length, opts = {}) {
    if (offset !== void 0 && length !== void 0) {
      opts = {
        ...opts,
        headers: {
          ...opts.headers,
          Range: `bytes=${offset}-${offset + length - 1}`
        }
      };
    }
    return fetch(url, opts);
  }
  function merge_init(storeOverrides, requestOverrides) {
    return {
      ...storeOverrides,
      ...requestOverrides,
      headers: {
        ...storeOverrides.headers,
        ...requestOverrides.headers
      }
    };
  }
  function resolve(root2, path) {
    const base = typeof root2 === "string" ? new URL(root2) : root2;
    if (!base.pathname.endsWith("/")) {
      base.pathname += "/";
    }
    const resolved = new URL(path.slice(1), base);
    resolved.search = base.search;
    return resolved;
  }
  async function handle_response(response) {
    if (response.status === 404) {
      return void 0;
    }
    if (response.status === 200 || response.status === 206) {
      return new Uint8Array(await response.arrayBuffer());
    }
    throw new Error(`Unexpected response status ${response.status} ${response.statusText}`);
  }
  async function fetch_suffix(url, suffix_length, init, use_suffix_request) {
    if (use_suffix_request) {
      return fetch(url, {
        ...init,
        headers: {
          ...init.headers,
          Range: `bytes=-${suffix_length}`
        }
      });
    }
    let response = await fetch(url, {
      ...init,
      method: "HEAD"
    });
    if (!response.ok) {
      return response;
    }
    let content_length = response.headers.get("Content-Length");
    let length = Number(content_length);
    return fetch_range(url, length - suffix_length, length, init);
  }
  class FetchStore {
    constructor(url, options = {}) {
      __privateAdd(this, _FetchStore_instances);
      __publicField(this, "url");
      __privateAdd(this, _overrides);
      __privateAdd(this, _use_suffix_request);
      this.url = url;
      __privateSet(this, _overrides, options.overrides ?? {});
      __privateSet(this, _use_suffix_request, options.useSuffixRequest ?? false);
    }
    async get(key, options = {}) {
      let href = resolve(this.url, key).href;
      let response = await fetch(href, __privateMethod(this, _FetchStore_instances, merge_init_fn).call(this, options));
      return handle_response(response);
    }
    async getRange(key, range, options = {}) {
      let url = resolve(this.url, key);
      let init = __privateMethod(this, _FetchStore_instances, merge_init_fn).call(this, options);
      let response;
      if ("suffixLength" in range) {
        response = await fetch_suffix(url, range.suffixLength, init, __privateGet(this, _use_suffix_request));
      } else {
        response = await fetch_range(url, range.offset, range.length, init);
      }
      return handle_response(response);
    }
  }
  _overrides = new WeakMap();
  _use_suffix_request = new WeakMap();
  _FetchStore_instances = new WeakSet();
  merge_init_fn = function(overrides) {
    return merge_init(__privateGet(this, _overrides), overrides);
  };
  class BoolArray {
    constructor(x, byteOffset, length) {
      __privateAdd(this, _bytes);
      if (typeof x === "number") {
        __privateSet(this, _bytes, new Uint8Array(x));
      } else if (x instanceof ArrayBuffer) {
        __privateSet(this, _bytes, new Uint8Array(x, byteOffset, length));
      } else {
        __privateSet(this, _bytes, new Uint8Array(Array.from(x, (v) => v ? 1 : 0)));
      }
    }
    get BYTES_PER_ELEMENT() {
      return 1;
    }
    get byteOffset() {
      return __privateGet(this, _bytes).byteOffset;
    }
    get byteLength() {
      return __privateGet(this, _bytes).byteLength;
    }
    get buffer() {
      return __privateGet(this, _bytes).buffer;
    }
    get length() {
      return __privateGet(this, _bytes).length;
    }
    get(idx) {
      let value = __privateGet(this, _bytes)[idx];
      return typeof value === "number" ? value !== 0 : value;
    }
    set(idx, value) {
      __privateGet(this, _bytes)[idx] = value ? 1 : 0;
    }
    fill(value) {
      __privateGet(this, _bytes).fill(value ? 1 : 0);
    }
    *[Symbol.iterator]() {
      for (let i = 0; i < this.length; i++) {
        yield this.get(i);
      }
    }
  }
  _bytes = new WeakMap();
  class ByteStringArray {
    constructor(chars, x, byteOffset, length) {
      __publicField(this, "_data");
      __publicField(this, "chars");
      __privateAdd(this, _encoder);
      this.chars = chars;
      __privateSet(this, _encoder, new TextEncoder());
      if (typeof x === "number") {
        this._data = new Uint8Array(x * chars);
      } else if (x instanceof ArrayBuffer) {
        if (length) length = length * chars;
        this._data = new Uint8Array(x, byteOffset, length);
      } else {
        let values = Array.from(x);
        this._data = new Uint8Array(values.length * chars);
        for (let i = 0; i < values.length; i++) {
          this.set(i, values[i]);
        }
      }
    }
    get BYTES_PER_ELEMENT() {
      return this.chars;
    }
    get byteOffset() {
      return this._data.byteOffset;
    }
    get byteLength() {
      return this._data.byteLength;
    }
    get buffer() {
      return this._data.buffer;
    }
    get length() {
      return this.byteLength / this.BYTES_PER_ELEMENT;
    }
    get(idx) {
      const view = new Uint8Array(this.buffer, this.byteOffset + this.chars * idx, this.chars);
      return new TextDecoder().decode(view).replace(/\x00/g, "");
    }
    set(idx, value) {
      const view = new Uint8Array(this.buffer, this.byteOffset + this.chars * idx, this.chars);
      view.fill(0);
      view.set(__privateGet(this, _encoder).encode(value));
    }
    fill(value) {
      const encoded = __privateGet(this, _encoder).encode(value);
      for (let i = 0; i < this.length; i++) {
        this._data.set(encoded, i * this.chars);
      }
    }
    *[Symbol.iterator]() {
      for (let i = 0; i < this.length; i++) {
        yield this.get(i);
      }
    }
  }
  _encoder = new WeakMap();
  const _UnicodeStringArray = class _UnicodeStringArray {
    constructor(chars, x, byteOffset, length) {
      __privateAdd(this, _data);
      __publicField(this, "chars");
      this.chars = chars;
      if (typeof x === "number") {
        __privateSet(this, _data, new Int32Array(x * chars));
      } else if (x instanceof ArrayBuffer) {
        if (length) length *= chars;
        __privateSet(this, _data, new Int32Array(x, byteOffset, length));
      } else {
        const values = x;
        const d = new _UnicodeStringArray(chars, 1);
        __privateSet(this, _data, new Int32Array(function* () {
          for (let str of values) {
            d.set(0, str);
            yield* __privateGet(d, _data);
          }
        }()));
      }
    }
    get BYTES_PER_ELEMENT() {
      return __privateGet(this, _data).BYTES_PER_ELEMENT * this.chars;
    }
    get byteLength() {
      return __privateGet(this, _data).byteLength;
    }
    get byteOffset() {
      return __privateGet(this, _data).byteOffset;
    }
    get buffer() {
      return __privateGet(this, _data).buffer;
    }
    get length() {
      return __privateGet(this, _data).length / this.chars;
    }
    get(idx) {
      const offset = this.chars * idx;
      let result = "";
      for (let i = 0; i < this.chars; i++) {
        result += String.fromCodePoint(__privateGet(this, _data)[offset + i]);
      }
      return result.replace(/\u0000/g, "");
    }
    set(idx, value) {
      const offset = this.chars * idx;
      const view = __privateGet(this, _data).subarray(offset, offset + this.chars);
      view.fill(0);
      for (let i = 0; i < this.chars; i++) {
        view[i] = value.codePointAt(i) ?? 0;
      }
    }
    fill(value) {
      this.set(0, value);
      let encoded = __privateGet(this, _data).subarray(0, this.chars);
      for (let i = 1; i < this.length; i++) {
        __privateGet(this, _data).set(encoded, i * this.chars);
      }
    }
    *[Symbol.iterator]() {
      for (let i = 0; i < this.length; i++) {
        yield this.get(i);
      }
    }
  };
  _data = new WeakMap();
  let UnicodeStringArray = _UnicodeStringArray;
  function json_decode_object(bytes) {
    const str = new TextDecoder().decode(bytes);
    return JSON.parse(str);
  }
  function byteswap_inplace(view, bytes_per_element2) {
    const numFlips = bytes_per_element2 / 2;
    const endByteIndex = bytes_per_element2 - 1;
    let t = 0;
    for (let i = 0; i < view.length; i += bytes_per_element2) {
      for (let j = 0; j < numFlips; j += 1) {
        t = view[i + j];
        view[i + j] = view[i + endByteIndex - j];
        view[i + endByteIndex - j] = t;
      }
    }
  }
  function get_ctr(data_type) {
    if (data_type === "v2:object") {
      return globalThis.Array;
    }
    let match = data_type.match(/v2:([US])(\d+)/);
    if (match) {
      let [, kind, chars] = match;
      return (kind === "U" ? UnicodeStringArray : ByteStringArray).bind(null, Number(chars));
    }
    if (data_type === "string") {
      return globalThis.Array;
    }
    let ctr = {
      int8: Int8Array,
      int16: Int16Array,
      int32: Int32Array,
      int64: globalThis.BigInt64Array,
      uint8: Uint8Array,
      uint16: Uint16Array,
      uint32: Uint32Array,
      uint64: globalThis.BigUint64Array,
      float16: globalThis.Float16Array,
      float32: Float32Array,
      float64: Float64Array,
      bool: BoolArray
    }[data_type];
    assert(ctr, `Unknown or unsupported data_type: ${data_type}`);
    return ctr;
  }
  function get_strides(shape, order) {
    const rank = shape.length;
    if (typeof order === "string") {
      order = order === "C" ? Array.from({
        length: rank
      }, (_, i) => i) : Array.from({
        length: rank
      }, (_, i) => rank - 1 - i);
    }
    assert(rank === order.length, "Order length must match the number of dimensions.");
    let step = 1;
    let stride = new Array(rank);
    for (let i = order.length - 1; i >= 0; i--) {
      stride[order[i]] = step;
      step *= shape[order[i]];
    }
    return stride;
  }
  function create_chunk_key_encoder({ name, configuration }) {
    if (name === "default") {
      const separator = (configuration == null ? void 0 : configuration.separator) ?? "/";
      return (chunk_coords) => [
        "c",
        ...chunk_coords
      ].join(separator);
    }
    if (name === "v2") {
      const separator = (configuration == null ? void 0 : configuration.separator) ?? ".";
      return (chunk_coords) => chunk_coords.join(separator) || "0";
    }
    throw new Error(`Unknown chunk key encoding: ${name}`);
  }
  function coerce_dtype(dtype) {
    if (dtype === "|O") {
      return {
        data_type: "v2:object"
      };
    }
    let match = dtype.match(/^([<|>])(.*)$/);
    assert(match, `Invalid dtype: ${dtype}`);
    let [, endian, rest] = match;
    let data_type = {
      b1: "bool",
      i1: "int8",
      u1: "uint8",
      i2: "int16",
      u2: "uint16",
      i4: "int32",
      u4: "uint32",
      i8: "int64",
      u8: "uint64",
      f2: "float16",
      f4: "float32",
      f8: "float64"
    }[rest] ?? (rest.startsWith("S") || rest.startsWith("U") ? `v2:${rest}` : void 0);
    assert(data_type, `Unsupported or unknown dtype: ${dtype}`);
    if (endian === "|") {
      return {
        data_type
      };
    }
    return {
      data_type,
      endian: endian === "<" ? "little" : "big"
    };
  }
  function v2_to_v3_array_metadata(meta, attributes = {}) {
    let codecs = [];
    let dtype = coerce_dtype(meta.dtype);
    if (meta.order === "F") {
      codecs.push({
        name: "transpose",
        configuration: {
          order: "F"
        }
      });
    }
    if ("endian" in dtype && dtype.endian === "big") {
      codecs.push({
        name: "bytes",
        configuration: {
          endian: "big"
        }
      });
    }
    for (let { id, ...configuration } of meta.filters ?? []) {
      codecs.push({
        name: id,
        configuration
      });
    }
    if (meta.compressor) {
      let { id, ...configuration } = meta.compressor;
      codecs.push({
        name: id,
        configuration
      });
    }
    return {
      zarr_format: 3,
      node_type: "array",
      shape: meta.shape,
      data_type: dtype.data_type,
      chunk_grid: {
        name: "regular",
        configuration: {
          chunk_shape: meta.chunks
        }
      },
      chunk_key_encoding: {
        name: "v2",
        configuration: {
          separator: meta.dimension_separator ?? "."
        }
      },
      codecs,
      fill_value: meta.fill_value,
      attributes
    };
  }
  function v2_to_v3_group_metadata(_meta, attributes = {}) {
    return {
      zarr_format: 3,
      node_type: "group",
      attributes
    };
  }
  function is_dtype(dtype, query) {
    if (query !== "number" && query !== "bigint" && query !== "boolean" && query !== "object" && query !== "string") {
      return dtype === query;
    }
    let is_boolean = dtype === "bool";
    if (query === "boolean") return is_boolean;
    let is_string = dtype.startsWith("v2:U") || dtype.startsWith("v2:S") || dtype === "string";
    if (query === "string") return is_string;
    let is_bigint = dtype === "int64" || dtype === "uint64";
    if (query === "bigint") return is_bigint;
    let is_object = dtype === "v2:object";
    if (query === "object") return is_object;
    return !is_string && !is_bigint && !is_boolean && !is_object;
  }
  function is_sharding_codec(codec) {
    return (codec == null ? void 0 : codec.name) === "sharding_indexed";
  }
  function ensure_correct_scalar(metadata) {
    if ((metadata.data_type === "uint64" || metadata.data_type === "int64") && metadata.fill_value != null) {
      return BigInt(metadata.fill_value);
    }
    return metadata.fill_value;
  }
  function rethrow_unless(error, ...errors) {
    if (!errors.some((ErrorClass) => error instanceof ErrorClass)) {
      throw error;
    }
  }
  function assert(expression, msg = "") {
    if (!expression) {
      throw new Error(msg);
    }
  }
  async function decompress(data, { format, signal }) {
    const response = data instanceof Response ? data : new Response(data);
    assert(response.body, "Response does not contain body.");
    try {
      const decompressedResponse = new Response(response.body.pipeThrough(new DecompressionStream(format), {
        signal
      }));
      const buffer = await decompressedResponse.arrayBuffer();
      return buffer;
    } catch {
      signal == null ? void 0 : signal.throwIfAborted();
      throw new Error(`Failed to decode ${format}`);
    }
  }
  class BitroundCodec {
    constructor(configuration, _meta) {
      __publicField(this, "kind", "array_to_array");
      assert(configuration.keepbits >= 0, "keepbits must be zero or positive");
    }
    static fromConfig(configuration, meta) {
      return new BitroundCodec(configuration, meta);
    }
    encode(_arr) {
      throw new Error("`BitroundCodec.encode` is not implemented. Please open an issue at https://github.com/manzt/zarrita.js/issues.");
    }
    decode(arr) {
      return arr;
    }
  }
  const LITTLE_ENDIAN_OS = system_is_little_endian();
  function system_is_little_endian() {
    const a = new Uint32Array([
      305419896
    ]);
    const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
    return !(b[0] === 18);
  }
  function bytes_per_element(TypedArray) {
    if ("BYTES_PER_ELEMENT" in TypedArray) {
      return TypedArray.BYTES_PER_ELEMENT;
    }
    return 4;
  }
  const _BytesCodec = class _BytesCodec {
    constructor(configuration, meta) {
      __publicField(this, "kind", "array_to_bytes");
      __privateAdd(this, _stride);
      __privateAdd(this, _TypedArray);
      __privateAdd(this, _BYTES_PER_ELEMENT);
      __privateAdd(this, _shape);
      __privateAdd(this, _endian);
      __privateSet(this, _endian, configuration == null ? void 0 : configuration.endian);
      __privateSet(this, _TypedArray, get_ctr(meta.data_type));
      __privateSet(this, _shape, meta.shape);
      __privateSet(this, _stride, get_strides(meta.shape, "C"));
      const sample = new (__privateGet(this, _TypedArray))(0);
      __privateSet(this, _BYTES_PER_ELEMENT, sample.BYTES_PER_ELEMENT);
    }
    static fromConfig(configuration, meta) {
      return new _BytesCodec(configuration, meta);
    }
    encode(arr) {
      let bytes = new Uint8Array(arr.data.buffer);
      if (LITTLE_ENDIAN_OS && __privateGet(this, _endian) === "big") {
        byteswap_inplace(bytes, bytes_per_element(__privateGet(this, _TypedArray)));
      }
      return bytes;
    }
    decode(bytes) {
      if (LITTLE_ENDIAN_OS && __privateGet(this, _endian) === "big") {
        byteswap_inplace(bytes, bytes_per_element(__privateGet(this, _TypedArray)));
      }
      return {
        data: new (__privateGet(this, _TypedArray))(bytes.buffer, bytes.byteOffset, bytes.byteLength / __privateGet(this, _BYTES_PER_ELEMENT)),
        shape: __privateGet(this, _shape),
        stride: __privateGet(this, _stride)
      };
    }
  };
  _stride = new WeakMap();
  _TypedArray = new WeakMap();
  _BYTES_PER_ELEMENT = new WeakMap();
  _shape = new WeakMap();
  _endian = new WeakMap();
  let BytesCodec = _BytesCodec;
  class Crc32cCodec {
    constructor() {
      __publicField(this, "kind", "bytes_to_bytes");
    }
    static fromConfig() {
      return new Crc32cCodec();
    }
    encode(_) {
      throw new Error("Not implemented");
    }
    decode(arr) {
      return new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength - 4);
    }
  }
  class GzipCodec {
    constructor() {
      __publicField(this, "kind", "bytes_to_bytes");
    }
    static fromConfig(_) {
      return new GzipCodec();
    }
    encode(_bytes2) {
      throw new Error("Gzip encoding is not enabled by default. Please register a custom codec with `numcodecs/gzip`.");
    }
    async decode(bytes) {
      const buffer = await decompress(bytes, {
        format: "gzip"
      });
      return new Uint8Array(buffer);
    }
  }
  function throw_on_nan_replacer(_key, value) {
    assert(!Number.isNaN(value), "JsonCodec allow_nan is false but NaN was encountered during encoding.");
    assert(value !== Number.POSITIVE_INFINITY, "JsonCodec allow_nan is false but Infinity was encountered during encoding.");
    assert(value !== Number.NEGATIVE_INFINITY, "JsonCodec allow_nan is false but -Infinity was encountered during encoding.");
    return value;
  }
  function sort_keys_replacer(_key, value) {
    return value instanceof Object && !Array.isArray(value) ? Object.keys(value).sort().reduce((sorted, key) => {
      sorted[key] = value[key];
      return sorted;
    }, {}) : value;
  }
  const _JsonCodec = class _JsonCodec {
    constructor(configuration = {}) {
      __publicField(this, "configuration");
      __publicField(this, "kind", "array_to_bytes");
      __privateAdd(this, _encoder_config);
      __privateAdd(this, _decoder_config);
      this.configuration = configuration;
      const { encoding = "utf-8", skipkeys = false, ensure_ascii = true, check_circular = true, allow_nan = true, sort_keys = true, indent, strict = true } = configuration;
      let separators = configuration.separators;
      if (!separators) {
        if (!indent) {
          separators = [
            ",",
            ":"
          ];
        } else {
          separators = [
            ", ",
            ": "
          ];
        }
      }
      __privateSet(this, _encoder_config, {
        encoding,
        skipkeys,
        ensure_ascii,
        check_circular,
        allow_nan,
        indent,
        separators,
        sort_keys
      });
      __privateSet(this, _decoder_config, {
        strict
      });
    }
    static fromConfig(configuration) {
      return new _JsonCodec(configuration);
    }
    encode(buf) {
      const { indent, encoding, ensure_ascii, check_circular, allow_nan, sort_keys } = __privateGet(this, _encoder_config);
      assert(encoding === "utf-8", "JsonCodec does not yet support non-utf-8 encoding.");
      const replacer_functions = [];
      assert(check_circular, "JsonCodec does not yet support skipping the check for circular references during encoding.");
      if (!allow_nan) {
        replacer_functions.push(throw_on_nan_replacer);
      }
      if (sort_keys) {
        replacer_functions.push(sort_keys_replacer);
      }
      const items = Array.from(buf.data);
      items.push("|O");
      items.push(buf.shape);
      let replacer;
      if (replacer_functions.length) {
        replacer = (key, value) => {
          let new_value = value;
          for (let sub_replacer of replacer_functions) {
            new_value = sub_replacer(key, new_value);
          }
          return new_value;
        };
      }
      let json_str = JSON.stringify(items, replacer, indent);
      if (ensure_ascii) {
        json_str = json_str.replace(/[\u007F-\uFFFF]/g, (chr) => {
          const full_str = `0000${chr.charCodeAt(0).toString(16)}`;
          const sub_str = full_str.substring(full_str.length - 4);
          return `\\u${sub_str}`;
        });
      }
      return new TextEncoder().encode(json_str);
    }
    decode(bytes) {
      const { strict } = __privateGet(this, _decoder_config);
      assert(strict, "JsonCodec does not yet support non-strict decoding.");
      const items = json_decode_object(bytes);
      const shape = items.pop();
      items.pop();
      assert(shape, "0D not implemented for JsonCodec.");
      const stride = get_strides(shape, "C");
      const data = items;
      return {
        data,
        shape,
        stride
      };
    }
  };
  _encoder_config = new WeakMap();
  _decoder_config = new WeakMap();
  let JsonCodec = _JsonCodec;
  function proxy(arr) {
    if (arr instanceof BoolArray || arr instanceof ByteStringArray || arr instanceof UnicodeStringArray) {
      const arrp = new Proxy(arr, {
        get(target, prop) {
          return target.get(Number(prop));
        },
        set(target, prop, value) {
          target.set(Number(prop), value);
          return true;
        }
      });
      return arrp;
    }
    return arr;
  }
  function empty_like(chunk, order) {
    let data;
    if (chunk.data instanceof ByteStringArray || chunk.data instanceof UnicodeStringArray) {
      data = new chunk.constructor(chunk.data.length, chunk.data.chars);
    } else {
      data = new chunk.constructor(chunk.data.length);
    }
    return {
      data,
      shape: chunk.shape,
      stride: get_strides(chunk.shape, order)
    };
  }
  function convert_array_order(src, target) {
    let out = empty_like(src, target);
    let n_dims = src.shape.length;
    let size = src.data.length;
    let index = Array(n_dims).fill(0);
    let src_data = proxy(src.data);
    let out_data = proxy(out.data);
    for (let src_idx = 0; src_idx < size; src_idx++) {
      let out_idx = 0;
      for (let dim = 0; dim < n_dims; dim++) {
        out_idx += index[dim] * out.stride[dim];
      }
      out_data[out_idx] = src_data[src_idx];
      index[0] += 1;
      for (let dim = 0; dim < n_dims; dim++) {
        if (index[dim] === src.shape[dim]) {
          if (dim + 1 === n_dims) {
            break;
          }
          index[dim] = 0;
          index[dim + 1] += 1;
        }
      }
    }
    return out;
  }
  function get_order(chunk) {
    let rank = chunk.shape.length;
    assert(rank === chunk.stride.length, "Shape and stride must have the same length.");
    return chunk.stride.map((s, i) => ({
      stride: s,
      index: i
    })).sort((a, b) => b.stride - a.stride).map((entry) => entry.index);
  }
  function matches_order(chunk, target) {
    let source = get_order(chunk);
    assert(source.length === target.length, "Orders must match");
    return source.every((dim, i) => dim === target[i]);
  }
  const _TransposeCodec = class _TransposeCodec {
    constructor(configuration, meta) {
      __publicField(this, "kind", "array_to_array");
      __privateAdd(this, _order);
      __privateAdd(this, _inverseOrder);
      let value = configuration.order ?? "C";
      let rank = meta.shape.length;
      let order = new Array(rank);
      let inverseOrder = new Array(rank);
      if (value === "C") {
        for (let i = 0; i < rank; ++i) {
          order[i] = i;
          inverseOrder[i] = i;
        }
      } else if (value === "F") {
        for (let i = 0; i < rank; ++i) {
          order[i] = rank - i - 1;
          inverseOrder[i] = rank - i - 1;
        }
      } else {
        order = value;
        order.forEach((x, i) => {
          assert(inverseOrder[x] === void 0, `Invalid permutation: ${JSON.stringify(value)}`);
          inverseOrder[x] = i;
        });
      }
      __privateSet(this, _order, order);
      __privateSet(this, _inverseOrder, inverseOrder);
    }
    static fromConfig(configuration, meta) {
      return new _TransposeCodec(configuration, meta);
    }
    encode(arr) {
      if (matches_order(arr, __privateGet(this, _inverseOrder))) {
        return arr;
      }
      return convert_array_order(arr, __privateGet(this, _inverseOrder));
    }
    decode(arr) {
      return {
        data: arr.data,
        shape: arr.shape,
        stride: get_strides(arr.shape, __privateGet(this, _order))
      };
    }
  };
  _order = new WeakMap();
  _inverseOrder = new WeakMap();
  let TransposeCodec = _TransposeCodec;
  const _VLenUTF8 = class _VLenUTF8 {
    constructor(shape) {
      __publicField(this, "kind", "array_to_bytes");
      __privateAdd(this, _shape2);
      __privateAdd(this, _strides);
      __privateSet(this, _shape2, shape);
      __privateSet(this, _strides, get_strides(shape, "C"));
    }
    static fromConfig(_, meta) {
      return new _VLenUTF8(meta.shape);
    }
    encode(_chunk) {
      throw new Error("Method not implemented.");
    }
    decode(bytes) {
      let decoder = new TextDecoder();
      let view = new DataView(bytes.buffer);
      let data = Array(view.getUint32(0, true));
      let pos = 4;
      for (let i = 0; i < data.length; i++) {
        let item_length = view.getUint32(pos, true);
        pos += 4;
        data[i] = decoder.decode(bytes.buffer.slice(pos, pos + item_length));
        pos += item_length;
      }
      return {
        data,
        shape: __privateGet(this, _shape2),
        stride: __privateGet(this, _strides)
      };
    }
  };
  _shape2 = new WeakMap();
  _strides = new WeakMap();
  let VLenUTF8 = _VLenUTF8;
  class ZlibCodec {
    constructor() {
      __publicField(this, "kind", "bytes_to_bytes");
    }
    static fromConfig(_) {
      return new ZlibCodec();
    }
    encode(_bytes2) {
      throw new Error("Zlib encoding is not enabled by default. Please register a codec with `numcodecs/zlib`.");
    }
    async decode(bytes) {
      const buffer = await decompress(bytes, {
        format: "deflate"
      });
      return new Uint8Array(buffer);
    }
  }
  function create_default_registry() {
    return (/* @__PURE__ */ new Map()).set("blosc", () => __vitePreload(() => import("./blosc-Df5UkH12-BGDaQoQB.js"), true ? __vite__mapDeps([0,1]) : void 0, import.meta.url).then((m) => m.default)).set("lz4", () => __vitePreload(() => import("./lz4-BnwBNtrd-D5Bmw2EP.js"), true ? __vite__mapDeps([2,1]) : void 0, import.meta.url).then((m) => m.default)).set("zstd", () => __vitePreload(() => import("./zstd-Cdrn-L9K-xhPXRdo6.js"), true ? __vite__mapDeps([3,1]) : void 0, import.meta.url).then((m) => m.default)).set("gzip", () => GzipCodec).set("zlib", () => ZlibCodec).set("transpose", () => TransposeCodec).set("bytes", () => BytesCodec).set("crc32c", () => Crc32cCodec).set("vlen-utf8", () => VLenUTF8).set("json2", () => JsonCodec).set("bitround", () => BitroundCodec);
  }
  const registry = create_default_registry();
  function create_codec_pipeline(chunk_metadata) {
    let codecs;
    return {
      async encode(chunk) {
        if (!codecs) codecs = await load_codecs(chunk_metadata);
        for (const codec of codecs.array_to_array) {
          chunk = await codec.encode(chunk);
        }
        let bytes = await codecs.array_to_bytes.encode(chunk);
        for (const codec of codecs.bytes_to_bytes) {
          bytes = await codec.encode(bytes);
        }
        return bytes;
      },
      async decode(bytes) {
        if (!codecs) codecs = await load_codecs(chunk_metadata);
        for (let i = codecs.bytes_to_bytes.length - 1; i >= 0; i--) {
          bytes = await codecs.bytes_to_bytes[i].decode(bytes);
        }
        let chunk = await codecs.array_to_bytes.decode(bytes);
        for (let i = codecs.array_to_array.length - 1; i >= 0; i--) {
          chunk = await codecs.array_to_array[i].decode(chunk);
        }
        return chunk;
      }
    };
  }
  async function load_codecs(chunk_meta) {
    let promises = chunk_meta.codecs.map(async (meta) => {
      var _a2;
      let Codec = await ((_a2 = registry.get(meta.name)) == null ? void 0 : _a2());
      assert(Codec, `Unknown codec: ${meta.name}`);
      return {
        Codec,
        meta
      };
    });
    let array_to_array = [];
    let array_to_bytes;
    let bytes_to_bytes = [];
    for await (let { Codec, meta } of promises) {
      let codec = Codec.fromConfig(meta.configuration, chunk_meta);
      switch (codec.kind) {
        case "array_to_array":
          array_to_array.push(codec);
          break;
        case "array_to_bytes":
          array_to_bytes = codec;
          break;
        default:
          bytes_to_bytes.push(codec);
      }
    }
    if (!array_to_bytes) {
      assert(is_typed_array_like_meta(chunk_meta), `Cannot encode ${chunk_meta.data_type} to bytes without a codec`);
      array_to_bytes = BytesCodec.fromConfig({
        endian: "little"
      }, chunk_meta);
    }
    return {
      array_to_array,
      array_to_bytes,
      bytes_to_bytes
    };
  }
  function is_typed_array_like_meta(meta) {
    return meta.data_type !== "v2:object" && meta.data_type !== "string";
  }
  class NodeNotFoundError extends Error {
    constructor(context, options = {}) {
      super(`Node not found: ${context}`, options);
      this.name = "NodeNotFoundError";
    }
  }
  class KeyError extends Error {
    constructor(path) {
      super(`Missing key: ${path}`);
      this.name = "KeyError";
    }
  }
  const MAX_BIG_UINT = 18446744073709551615n;
  function create_sharded_chunk_getter(location2, shard_shape, encode_shard_key, sharding_config) {
    assert(location2.store.getRange, "Store does not support range requests");
    let get_range = location2.store.getRange.bind(location2.store);
    let index_shape = shard_shape.map((d, i) => d / sharding_config.chunk_shape[i]);
    let index_codec = create_codec_pipeline({
      data_type: "uint64",
      shape: [
        ...index_shape,
        2
      ],
      codecs: sharding_config.index_codecs
    });
    let checksum_size = 4;
    let index_size = 16 * index_shape.reduce((a, b) => a * b, 1);
    let cache2 = {};
    return async (chunk_coord, options) => {
      let shard_coord = chunk_coord.map((d, i) => Math.floor(d / index_shape[i]));
      let shard_path = location2.resolve(encode_shard_key(shard_coord)).path;
      if (!(shard_path in cache2)) {
        cache2[shard_path] = (async () => {
          let bytes = await get_range(shard_path, {
            suffixLength: index_size + checksum_size
          }, options);
          return bytes ? await index_codec.decode(bytes) : null;
        })().catch((err) => {
          delete cache2[shard_path];
          throw err;
        });
      }
      let index = await cache2[shard_path];
      if (index === null) {
        return void 0;
      }
      let { data, shape, stride } = index;
      let linear_offset = chunk_coord.map((d, i) => d % shape[i]).reduce((acc, sel, idx) => acc + sel * stride[idx], 0);
      let offset = data[linear_offset];
      let length = data[linear_offset + 1];
      if (offset === MAX_BIG_UINT && length === MAX_BIG_UINT) {
        return void 0;
      }
      return get_range(shard_path, {
        offset: Number(offset),
        length: Number(length)
      }, options);
    };
  }
  class Location {
    constructor(store, path = "/") {
      __publicField(this, "store");
      __publicField(this, "path");
      this.store = store;
      this.path = path;
    }
    resolve(path) {
      let root2 = new URL(`file://${this.path.endsWith("/") ? this.path : `${this.path}/`}`);
      return new Location(this.store, decodeURIComponent(new URL(path, root2).pathname));
    }
  }
  root = function(store) {
    return new Location(store ?? /* @__PURE__ */ new Map());
  };
  class Group extends Location {
    constructor(store, path, metadata) {
      super(store, path);
      __publicField(this, "kind", "group");
      __privateAdd(this, _metadata);
      __privateSet(this, _metadata, metadata);
    }
    get attrs() {
      return __privateGet(this, _metadata).attributes;
    }
  }
  _metadata = new WeakMap();
  function get_array_order(codecs) {
    var _a2;
    const maybe_transpose_codec = codecs.find((c) => c.name === "transpose");
    return ((_a2 = maybe_transpose_codec == null ? void 0 : maybe_transpose_codec.configuration) == null ? void 0 : _a2.order) ?? "C";
  }
  const CONTEXT_MARKER = Symbol("zarrita.context");
  function create_context(location2, metadata) {
    let { configuration } = metadata.codecs.find(is_sharding_codec) ?? {};
    let shared_context = {
      encode_chunk_key: create_chunk_key_encoder(metadata.chunk_key_encoding),
      TypedArray: get_ctr(metadata.data_type),
      fill_value: metadata.fill_value
    };
    if (configuration) {
      let native_order2 = get_array_order(configuration.codecs);
      return {
        ...shared_context,
        kind: "sharded",
        chunk_shape: configuration.chunk_shape,
        codec: create_codec_pipeline({
          data_type: metadata.data_type,
          shape: configuration.chunk_shape,
          codecs: configuration.codecs
        }),
        get_strides(shape) {
          return get_strides(shape, native_order2);
        },
        get_chunk_bytes: create_sharded_chunk_getter(location2, metadata.chunk_grid.configuration.chunk_shape, shared_context.encode_chunk_key, configuration)
      };
    }
    let native_order = get_array_order(metadata.codecs);
    return {
      ...shared_context,
      kind: "regular",
      chunk_shape: metadata.chunk_grid.configuration.chunk_shape,
      codec: create_codec_pipeline({
        data_type: metadata.data_type,
        shape: metadata.chunk_grid.configuration.chunk_shape,
        codecs: metadata.codecs
      }),
      get_strides(shape) {
        return get_strides(shape, native_order);
      },
      async get_chunk_bytes(chunk_coords, options) {
        let chunk_key = shared_context.encode_chunk_key(chunk_coords);
        let chunk_path = location2.resolve(chunk_key).path;
        return location2.store.get(chunk_path, options);
      }
    };
  }
  let Array$1 = (_c = class extends (_b = Location, _a = CONTEXT_MARKER, _b) {
    constructor(store, path, metadata) {
      super(store, path);
      __publicField(this, "kind", "array");
      __privateAdd(this, _metadata2);
      __publicField(this, _a);
      __privateSet(this, _metadata2, {
        ...metadata,
        fill_value: ensure_correct_scalar(metadata)
      });
      this[CONTEXT_MARKER] = create_context(this, __privateGet(this, _metadata2));
    }
    get attrs() {
      return __privateGet(this, _metadata2).attributes;
    }
    get shape() {
      return __privateGet(this, _metadata2).shape;
    }
    get chunks() {
      return this[CONTEXT_MARKER].chunk_shape;
    }
    get dtype() {
      return __privateGet(this, _metadata2).data_type;
    }
    async getChunk(chunk_coords, options) {
      let context = this[CONTEXT_MARKER];
      let maybe_bytes = await context.get_chunk_bytes(chunk_coords, options);
      if (!maybe_bytes) {
        let size = context.chunk_shape.reduce((a, b) => a * b, 1);
        let data = new context.TypedArray(size);
        data.fill(context.fill_value);
        return {
          data,
          shape: context.chunk_shape,
          stride: context.get_strides(context.chunk_shape)
        };
      }
      return context.codec.decode(maybe_bytes);
    }
    is(query) {
      return is_dtype(this.dtype, query);
    }
  }, _metadata2 = new WeakMap(), _c);
  let VERSION_COUNTER = create_version_counter();
  function create_version_counter() {
    let version_counts = /* @__PURE__ */ new WeakMap();
    function get_counts(store) {
      let counts2 = version_counts.get(store) ?? {
        v2: 0,
        v3: 0
      };
      version_counts.set(store, counts2);
      return counts2;
    }
    return {
      increment(store, version) {
        get_counts(store)[version] += 1;
      },
      version_max(store) {
        let counts2 = get_counts(store);
        return counts2.v3 > counts2.v2 ? "v3" : "v2";
      }
    };
  }
  async function load_attrs(location2) {
    let meta_bytes = await location2.store.get(location2.resolve(".zattrs").path);
    if (!meta_bytes) return {};
    return json_decode_object(meta_bytes);
  }
  async function open_v2(location2, options = {}) {
    let loc = "store" in location2 ? location2 : new Location(location2);
    let attrs = {};
    if (options.attrs ?? true) attrs = await load_attrs(loc);
    if (options.kind === "array") return open_array_v2(loc, attrs);
    if (options.kind === "group") return open_group_v2(loc, attrs);
    return open_array_v2(loc, attrs).catch((err) => {
      rethrow_unless(err, NodeNotFoundError);
      return open_group_v2(loc, attrs);
    });
  }
  async function open_array_v2(location2, attrs) {
    let { path } = location2.resolve(".zarray");
    let meta = await location2.store.get(path);
    if (!meta) {
      throw new NodeNotFoundError("v2 array", {
        cause: new KeyError(path)
      });
    }
    VERSION_COUNTER.increment(location2.store, "v2");
    return new Array$1(location2.store, location2.path, v2_to_v3_array_metadata(json_decode_object(meta), attrs));
  }
  async function open_group_v2(location2, attrs) {
    let { path } = location2.resolve(".zgroup");
    let meta = await location2.store.get(path);
    if (!meta) {
      throw new NodeNotFoundError("v2 group", {
        cause: new KeyError(path)
      });
    }
    VERSION_COUNTER.increment(location2.store, "v2");
    return new Group(location2.store, location2.path, v2_to_v3_group_metadata(json_decode_object(meta), attrs));
  }
  async function _open_v3(location2) {
    let { store, path } = location2.resolve("zarr.json");
    let meta = await location2.store.get(path);
    if (!meta) {
      throw new NodeNotFoundError("v3 array or group", {
        cause: new KeyError(path)
      });
    }
    let meta_doc = json_decode_object(meta);
    if (meta_doc.node_type === "array") {
      meta_doc.fill_value = ensure_correct_scalar(meta_doc);
    }
    return meta_doc.node_type === "array" ? new Array$1(store, location2.path, meta_doc) : new Group(store, location2.path, meta_doc);
  }
  async function open_v3(location2, options = {}) {
    let loc = "store" in location2 ? location2 : new Location(location2);
    let node = await _open_v3(loc);
    VERSION_COUNTER.increment(loc.store, "v3");
    if (options.kind === void 0) return node;
    if (options.kind === "array" && node instanceof Array$1) return node;
    if (options.kind === "group" && node instanceof Group) return node;
    let kind = node instanceof Array$1 ? "array" : "group";
    throw new Error(`Expected node of kind ${options.kind}, found ${kind}.`);
  }
  open = async function(location2, options = {}) {
    let store = "store" in location2 ? location2.store : location2;
    let version_max = VERSION_COUNTER.version_max(store);
    let open_primary = version_max === "v2" ? open.v2 : open.v3;
    let open_secondary = version_max === "v2" ? open.v3 : open.v2;
    return open_primary(location2, options).catch((err) => {
      rethrow_unless(err, NodeNotFoundError);
      return open_secondary(location2, options);
    });
  };
  open.v2 = open_v2;
  open.v3 = open_v3;
  class FileSystemStore {
    constructor(dirHandle) {
      this.dirs = /* @__PURE__ */ new Map();
      this.dirs.set("", Promise.resolve(dirHandle));
    }
    dir(path) {
      const key = path.join("/");
      let p = this.dirs.get(key);
      if (!p) {
        const name = path[path.length - 1];
        p = this.dir(path.slice(0, -1)).then((parent) => parent.getDirectoryHandle(name));
        p.catch(() => this.dirs.delete(key));
        this.dirs.set(key, p);
      }
      return p;
    }
    async get(key) {
      try {
        const parts = key.split("/").filter((p) => p);
        const dir = await this.dir(parts.slice(0, -1));
        const file = await (await dir.getFileHandle(parts[parts.length - 1])).getFile();
        return new Uint8Array(await file.arrayBuffer());
      } catch {
        return void 0;
      }
    }
  }
  function resolveUrl(base, key) {
    const url = new URL(typeof base === "string" ? base : base.href);
    if (!url.pathname.endsWith("/")) url.pathname += "/";
    const resolved = new URL(key.slice(1), url);
    resolved.search = url.search;
    return resolved.href;
  }
  const MAX_RETRIES = 3;
  const RETRY_DELAYS = [
    250,
    1e3,
    4e3
  ];
  function delay(ms2) {
    return new Promise((r) => setTimeout(r, ms2));
  }
  const METADATA_KEY = /(^|\/)(zarr\.json|\.zarray|\.zattrs|\.zgroup|\.zmetadata)$/;
  TolerantFetchStore = class {
    constructor(url, options) {
      this.bytesFetched = 0;
      this.requestCount = 0;
      this.inner = new FetchStore(url, {
        overrides: options == null ? void 0 : options.overrides
      });
      this.baseUrl = url;
      this.overrides = options == null ? void 0 : options.overrides;
      this.metadata = (options == null ? void 0 : options.metadata) ?? /* @__PURE__ */ new Map();
    }
    async get(key, options) {
      if (!METADATA_KEY.test(key)) return this.fetchKey(key, options);
      const known = this.metadata.get(key);
      if (known !== void 0) return known ?? void 0;
      const bytes = await this.fetchKey(key, options);
      this.metadata.set(key, bytes ?? null);
      return bytes;
    }
    async fetchKey(key, options) {
      const href = resolveUrl(this.baseUrl, key);
      const init = {
        ...this.overrides,
        ...options
      };
      for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        let response;
        this.requestCount++;
        try {
          response = await fetch(href, init);
        } catch (e) {
          if (e instanceof DOMException && e.name === "AbortError") throw e;
          if (attempt < MAX_RETRIES) {
            await delay(RETRY_DELAYS[attempt]);
            continue;
          }
          throw new Error(`Network error fetching ${key} after ${MAX_RETRIES + 1} attempts`);
        }
        if (response.status === 404 || response.status === 403) return void 0;
        if (response.status === 200 || response.status === 206) {
          const ct = response.headers.get("content-type") ?? "";
          if (ct.includes("text/html")) return void 0;
          const bytes = new Uint8Array(await response.arrayBuffer());
          this.bytesFetched += bytes.byteLength;
          return bytes;
        }
        if (attempt < MAX_RETRIES) {
          await delay(RETRY_DELAYS[attempt]);
          continue;
        }
        throw new Error(`HTTP ${response.status} fetching ${key} after ${MAX_RETRIES + 1} attempts`);
      }
      return void 0;
    }
    async getRange(key, range, options) {
      for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        this.requestCount++;
        try {
          const result = await this.inner.getRange(key, range, options);
          if (result) this.bytesFetched += result.byteLength;
          return result;
        } catch (e) {
          if (e instanceof DOMException && e.name === "AbortError") throw e;
          if (e instanceof Error && e.message.includes("403")) {
            return void 0;
          }
          if (attempt < MAX_RETRIES) {
            await delay(RETRY_DELAYS[attempt]);
            continue;
          }
          throw e;
        }
      }
      return void 0;
    }
  };
  openMultiscales = async function(rootGroup) {
    const attrs = rootGroup.attrs;
    const ms2 = extractMultiscales(attrs);
    if (ms2) return {
      group: rootGroup,
      attrs,
      ms: ms2,
      prefix: ""
    };
    try {
      const group = await open(rootGroup.resolve("0"), {
        kind: "group"
      });
      const subAttrs = group.attrs;
      const subMs = extractMultiscales(subAttrs);
      if (subMs) return {
        group,
        attrs: subAttrs,
        ms: subMs,
        prefix: "0/"
      };
    } catch {
    }
    return null;
  };
  const ZARR_ROOT_KEYS = [
    "/zarr.json",
    "/.zgroup",
    "/.zarray"
  ];
  function isZarrRootMetadata(key, data) {
    if (!data || typeof data !== "object") return false;
    const obj = data;
    if (key === "/zarr.json") {
      return obj.zarr_format === 3 && (obj.node_type === "group" || obj.node_type === "array");
    }
    if (key === "/.zgroup") {
      return obj.zarr_format === 2;
    }
    if (key === "/.zarray") {
      return obj.zarr_format === 2 && ("shape" in obj || "chunks" in obj);
    }
    return false;
  }
  async function probeZarrRootKey(baseUrl, key) {
    try {
      const response = await fetch(`${baseUrl}${key}`);
      if (response.status === 404 || response.status === 403) return {
        status: "absent"
      };
      if (!response.ok) {
        return {
          status: "error",
          error: new Error(`HTTP ${response.status} probing ${key}`)
        };
      }
      const ct = response.headers.get("content-type") ?? "";
      if (ct.includes("text/html")) return {
        status: "absent"
      };
      try {
        const json = JSON.parse(await response.text());
        return {
          status: isZarrRootMetadata(key, json) ? "hit" : "absent"
        };
      } catch (error) {
        if (error instanceof SyntaxError) return {
          status: "absent"
        };
        return {
          status: "error",
          error
        };
      }
    } catch (error) {
      return {
        status: "error",
        error
      };
    }
  }
  async function isRemoteZarr(url) {
    if (looksLikeImsUrl(url)) return false;
    const baseUrl = url.replace(/\/$/, "");
    const results = await Promise.all(ZARR_ROOT_KEYS.map((key) => probeZarrRootKey(baseUrl, key)));
    if (results.some((r) => r.status === "hit")) return true;
    if (results.every((r) => r.status === "absent")) return false;
    const first = results.find((r) => r.status === "error");
    throw (first == null ? void 0 : first.error) ?? new Error("Failed to probe zarr metadata");
  }
  function normalizeAxes(raw) {
    if (!raw || !Array.isArray(raw) || raw.length === 0) {
      return [
        {
          name: "z",
          type: "space"
        },
        {
          name: "y",
          type: "space"
        },
        {
          name: "x",
          type: "space"
        }
      ];
    }
    return raw.map((a) => {
      if (typeof a === "string") {
        const type2 = a === "t" ? "time" : a === "c" ? "channel" : "space";
        return {
          name: a,
          type: type2
        };
      }
      const obj = a;
      const name = obj.name ?? "";
      const type = obj.type ?? (name === "t" ? "time" : name === "c" ? "channel" : "space");
      return {
        name,
        type
      };
    });
  }
  function extractMultiscales(attrs) {
    var _a2, _b2;
    const omeAttr = attrs["ome"];
    return ((_a2 = omeAttr == null ? void 0 : omeAttr.multiscales) == null ? void 0 : _a2[0]) ?? ((_b2 = attrs["multiscales"]) == null ? void 0 : _b2[0]) ?? null;
  }
  function validateZarrSupport(ms2, firstArrayShape, dtype, chunks) {
    const reasons = [];
    const axes = normalizeAxes(ms2.axes);
    if (ms2.version && ms2.version !== "0.5") {
      console.warn(`[Kiln] OME-NGFF version "${ms2.version}" detected \u2014 parsing best-effort`);
    }
    if (axes.some((a) => a.type === "time")) {
      console.warn("[Kiln] Time series detected \u2014 loading timepoint 0 only");
    }
    const channelIdx = axes.findIndex((a) => a.type === "channel");
    if (channelIdx >= 0 && (firstArrayShape[channelIdx] ?? 1) > 6) {
      console.warn(`[Kiln] Multi-channel dataset has ${firstArrayShape[channelIdx]} channels \u2014 only first 6 will be rendered`);
    }
    const packed = chunks && packedChannelsReason(channelIdx, firstArrayShape, chunks);
    if (packed) reasons.push(packed);
    if (![
      "uint8",
      "uint16",
      "float32",
      "float64"
    ].includes(dtype)) {
      reasons.push(`Data type "${dtype}" is not supported (only uint8, uint16, or float32)`);
    } else if (dtype === "float64") {
      console.warn("[Kiln] float64 detected \u2014 will be read as float32 (precision loss possible)");
    }
    return reasons;
  }
  function packedChannelsReason(channelIdx, shape, chunks) {
    if (channelIdx < 0 || (shape[channelIdx] ?? 1) <= 1) return null;
    const n = chunks[channelIdx] ?? 1;
    return n > 1 ? `Chunks hold ${n} channels each; only one channel per chunk is supported (re-chunk with a channel chunk size of 1)` : null;
  }
  function countChannels(ms2, shape) {
    const axes = normalizeAxes(ms2.axes);
    const channelIdx = axes.findIndex((a) => a.type === "channel");
    if (channelIdx < 0) return 1;
    return Math.max(1, shape[channelIdx] ?? 1);
  }
  async function probeZarrGroup(rootGroup) {
    var _a2;
    const found = await openMultiscales(rootGroup);
    if (!found) {
      return {
        reasons: [
          "No OME-NGFF multiscales metadata found"
        ],
        numChannels: 1
      };
    }
    const { group, ms: ms2 } = found;
    const firstPath = (_a2 = ms2.datasets[0]) == null ? void 0 : _a2.path;
    if (!firstPath) {
      return {
        reasons: [
          "Dataset has no array entries"
        ],
        numChannels: 1
      };
    }
    const arr = await open(group.resolve(firstPath), {
      kind: "array"
    });
    return {
      reasons: validateZarrSupport(ms2, arr.shape, String(arr.dtype), arr.chunks),
      numChannels: countChannels(ms2, arr.shape)
    };
  }
  async function probeRemoteZarr(url) {
    const store = new TolerantFetchStore(url.replace(/\/$/, ""));
    const rootGroup = await open(root(store), {
      kind: "group"
    });
    return probeZarrGroup(rootGroup);
  }
  async function preValidateRemoteZarr(url) {
    return (await probeRemoteZarr(url)).reasons;
  }
  async function probeLocalZarr(handle) {
    const store = new FileSystemStore(handle);
    const rootGroup = await open(root(store), {
      kind: "group"
    });
    return probeZarrGroup(rootGroup);
  }
  async function preValidateLocalZarr(handle) {
    return (await probeLocalZarr(handle)).reasons;
  }
  const zarrValidator = Object.freeze(Object.defineProperty({
    __proto__: null,
    countChannels,
    extractMultiscales,
    isRemoteZarr,
    normalizeAxes,
    openMultiscales,
    packedChannelsReason,
    preValidateLocalZarr,
    preValidateRemoteZarr,
    probeLocalZarr,
    probeRemoteZarr,
    validateZarrSupport
  }, Symbol.toStringTag, {
    value: "Module"
  }));
  detectCompression = async function(store, arrayPath) {
    const tryParse = async (key) => {
      const bytes = await store.get(key).catch(() => void 0);
      return bytes ? JSON.parse(new TextDecoder().decode(bytes)) : null;
    };
    const v2 = await tryParse(`/${arrayPath}/.zarray`);
    if (v2) {
      const c = v2.compressor;
      if (!c) return void 0;
      return c.id === "blosc" ? `blosc/${c.cname ?? "lz4"}` : String(c.id);
    }
    const v3 = await tryParse(`/${arrayPath}/zarr.json`);
    if (v3 == null ? void 0 : v3.codecs) {
      const comp = v3.codecs.find((c) => [
        "blosc",
        "zstd",
        "gzip",
        "zlib",
        "bz2",
        "lz4"
      ].includes(c.name));
      return comp == null ? void 0 : comp.name;
    }
    return void 0;
  };
  BaseZarrProvider = (_d = class {
    constructor() {
      this.metadata = null;
      this.brickStatsCache = /* @__PURE__ */ new Map();
      this.networkTracker = new NetworkTracker();
    }
    getMetadata() {
      if (!this.metadata) {
        throw new Error("Metadata not loaded. Call initialize() first.");
      }
      return this.metadata;
    }
    getBrickGrid(lod) {
      const meta = this.getMetadata();
      const level = meta.levels.find((l) => l.lod === lod);
      if (!level) {
        throw new Error(`LOD level ${lod} not found`);
      }
      return level.brickGrid;
    }
    async isBrickEmpty(lod, bx, by, bz, maxThreshold, channels) {
      const key = `${lod}:${bx}/${by}/${bz}`;
      const perChannel = this.brickStatsCache.get(key);
      if (!perChannel) return false;
      this.brickStatsCache.delete(key);
      this.brickStatsCache.set(key, perChannel);
      const slots = channels ?? perChannel.flatMap((s, slot) => s ? [
        slot
      ] : []);
      return slots.length > 0 && slots.every((slot) => {
        const stats = perChannel[slot];
        return stats !== void 0 && stats.max < (maxThreshold ?? 1);
      });
    }
    getNetworkStats() {
      return this.networkTracker.getStats();
    }
    recordDownload(bytes, requests = 1) {
      this.networkTracker.record(bytes, requests);
    }
    cacheBrickStats(lod, bx, by, bz, channel, stats) {
      const key = `${lod}:${bx}/${by}/${bz}`;
      const perChannel = this.brickStatsCache.get(key) ?? [];
      perChannel[channel] = stats;
      this.brickStatsCache.delete(key);
      this.brickStatsCache.set(key, perChannel);
      while (this.brickStatsCache.size > BaseZarrProvider.MAX_STATS_ENTRIES) {
        const oldest = this.brickStatsCache.keys().next().value;
        this.brickStatsCache.delete(oldest);
      }
    }
    parseOmeMetadata(attrs, arrays, name) {
      var _a2;
      const omeAttr = attrs["ome"];
      const ms2 = extractMultiscales(attrs);
      if (!ms2) {
        throw new UnsupportedDatasetError([
          "No OME-NGFF multiscales metadata found"
        ]);
      }
      const numScales = ms2.datasets.length;
      const axisNames = normalizeAxes(ms2.axes);
      const channelAxisIdx = axisNames.findIndex((a) => a.type === "channel");
      const numChannels = channelAxisIdx >= 0 ? Math.max(1, arrays[0].shape[channelAxisIdx] ?? 1) : 1;
      const dtype = arrays[0].dtype;
      const validationReasons = validateZarrSupport(ms2, arrays[0].shape, String(dtype), arrays[0].chunks);
      for (const a of arrays.slice(1)) {
        const packed = packedChannelsReason(channelAxisIdx, a.shape, a.chunks);
        if (packed && !validationReasons.includes(packed)) validationReasons.push(packed);
      }
      if (validationReasons.length > 0) throw new UnsupportedDatasetError(validationReasons);
      const dtypeStr = String(dtype);
      let bitDepth;
      let isFloat = false;
      if (dtypeStr === "uint8" || dtypeStr === "int8") {
        bitDepth = 8;
      } else if (dtypeStr === "uint16" || dtypeStr === "int16") {
        bitDepth = 16;
      } else if (dtypeStr === "float32" || dtypeStr === "float64") {
        bitDepth = 16;
        isFloat = true;
      } else {
        bitDepth = 8;
      }
      let voxelSpacing;
      const transforms = ((_a2 = ms2.datasets[0]) == null ? void 0 : _a2.coordinateTransformations) ?? ms2.coordinateTransformations;
      if (transforms) {
        const scaleTransform = transforms.find((t) => t.type === "scale");
        if (scaleTransform == null ? void 0 : scaleTransform.scale) {
          const s = scaleTransform.scale;
          voxelSpacing = [
            s[s.length - 1],
            s[s.length - 2],
            s[s.length - 3]
          ];
        }
      }
      const lod0Shape = arrays[0].shape;
      const lod0Dims = [
        lod0Shape[lod0Shape.length - 1],
        lod0Shape[lod0Shape.length - 2],
        lod0Shape[lod0Shape.length - 3]
      ];
      const lodParams = [];
      const levels = arrays.map((arr, i) => {
        const shape = arr.shape;
        const actualDimX = shape[shape.length - 1];
        const actualDimY = shape[shape.length - 2];
        const actualDimZ = shape[shape.length - 3];
        const virtualDimX = Math.ceil(lod0Dims[0] / (1 << i));
        const virtualDimY = Math.ceil(lod0Dims[1] / (1 << i));
        const virtualDimZ = Math.ceil(lod0Dims[2] / (1 << i));
        const chunkShape = arr.chunks;
        const shapePrefixLength = shape.length - 3;
        lodParams.push({
          scaleX: actualDimX / virtualDimX,
          scaleY: actualDimY / virtualDimY,
          scaleZ: actualDimZ / virtualDimZ,
          actualDimX,
          actualDimY,
          actualDimZ,
          csx: chunkShape[chunkShape.length - 1],
          csy: chunkShape[chunkShape.length - 2],
          csz: chunkShape[chunkShape.length - 3],
          shapePrefixLength,
          channelAxisIdx
        });
        const brickGrid = [
          Math.ceil(virtualDimX / LOGICAL_BRICK_SIZE),
          Math.ceil(virtualDimY / LOGICAL_BRICK_SIZE),
          Math.ceil(virtualDimZ / LOGICAL_BRICK_SIZE)
        ];
        return {
          lod: i,
          dimensions: [
            virtualDimX,
            virtualDimY,
            virtualDimZ
          ],
          brickGrid,
          brickCount: brickGrid[0] * brickGrid[1] * brickGrid[2]
        };
      });
      let windowMeta;
      let channelWindows;
      const omeroAttr = omeAttr == null ? void 0 : omeAttr.omero;
      if (Array.isArray(omeroAttr == null ? void 0 : omeroAttr.channels) && omeroAttr.channels.length > 0) {
        channelWindows = omeroAttr.channels.map((ch) => ch == null ? void 0 : ch.window);
        windowMeta = channelWindows[0];
      }
      let dataRange;
      if (isFloat && windowMeta) {
        dataRange = [
          windowMeta.min,
          windowMeta.max
        ];
      }
      const metadata = {
        name,
        dimensions: levels[0].dimensions,
        voxelSpacing,
        brickSize: LOGICAL_BRICK_SIZE,
        physicalBrickSize: PHYSICAL_BRICK_SIZE,
        maxLod: numScales - 1,
        levels,
        bitDepth,
        window: windowMeta,
        channelWindows,
        numChannels,
        isFloat,
        dataRange
      };
      const p0 = lodParams[0];
      const span = (dim, cs, scale) => Math.max(1, Math.min(Math.ceil(dim / cs), Math.floor((PHYSICAL_BRICK_SIZE - 1) * scale / cs) + 1));
      const fanout = span(p0.actualDimX, p0.csx, p0.scaleX) * span(p0.actualDimY, p0.csy, p0.scaleY) * span(p0.actualDimZ, p0.csz, p0.scaleZ) * numChannels;
      if (fanout > 16) {
        console.warn(`[Kiln] Up to ${fanout} chunk reads per full-resolution brick (chunks ${p0.csx}\xD7${p0.csy}\xD7${p0.csz}${numChannels > 1 ? `, ${numChannels} channels` : ""}); chunks of \u226564 per axis (or Zarr v3 sharding) load faster.`);
      }
      return {
        metadata,
        lodParams
      };
    }
  }, _d.MAX_STATS_ENTRIES = 1e5, _d);
  firstChunk = function(b, scale, chunkSize, logical) {
    return Math.floor(Math.floor(Math.max(0, b * logical - 1) * scale) / chunkSize);
  };
  function planBrick(p, bx, by, bz, logical, physical) {
    const axis = (b, scale, dim, cs) => {
      const vStart = b * logical - 1;
      const aStart = Math.floor(Math.max(0, vStart) * scale);
      const aEnd = Math.min(dim - 1, Math.floor((vStart + physical - 1) * scale));
      const minC = Math.floor(aStart / cs);
      const chunk = new Int32Array(physical);
      const off = new Int32Array(physical);
      for (let i = 0; i < physical; i++) {
        const g = Math.max(aStart, Math.min(aEnd, Math.round((vStart + i) * scale)));
        const c = Math.floor(g / cs);
        chunk[i] = c - minC;
        off[i] = g - c * cs;
      }
      return {
        minC,
        maxC: Math.floor(aEnd / cs),
        chunk,
        off
      };
    };
    const x = axis(bx, p.scaleX, p.actualDimX, p.csx);
    const y = axis(by, p.scaleY, p.actualDimY, p.csy);
    const z = axis(bz, p.scaleZ, p.actualDimZ, p.csz);
    const ncx = x.maxC - x.minC + 1;
    const ncy = y.maxC - y.minC + 1;
    return {
      physical,
      minCx: x.minC,
      minCy: y.minC,
      minCz: z.minC,
      maxCx: x.maxC,
      maxCy: y.maxC,
      maxCz: z.maxC,
      ncx,
      ncy,
      count: ncx * ncy * (z.maxC - z.minC + 1),
      chunkX: x.chunk,
      chunkY: y.chunk,
      chunkZ: z.chunk,
      offX: x.off,
      offY: y.off,
      offZ: z.off
    };
  }
  function chunkCoords(p, channelIndex, cz, cy, cx) {
    const coords = new Array(p.shapePrefixLength + 3).fill(0);
    if (p.channelAxisIdx >= 0 && p.channelAxisIdx < p.shapePrefixLength) {
      coords[p.channelAxisIdx] = channelIndex;
    }
    coords[p.shapePrefixLength] = cz;
    coords[p.shapePrefixLength + 1] = cy;
    coords[p.shapePrefixLength + 2] = cx;
    return coords;
  }
  function assembleBrick(plan, chunks, opts) {
    const P = plan.physical;
    const datas = new Array(plan.count).fill(null);
    const chunkW = new Int32Array(plan.count);
    const chunkWH = new Int32Array(plan.count);
    for (let i = 0; i < plan.count; i++) {
      const c = chunks[i];
      if (!c) continue;
      datas[i] = c.data;
      chunkW[i] = c.shape[c.shape.length - 1];
      chunkWH[i] = chunkW[i] * c.shape[c.shape.length - 2];
    }
    const brick = opts.out === "u16" ? new Uint16Array(P * P * P) : new Uint8Array(P * P * P);
    const { isFloat, floatMin, floatMax } = opts;
    const range = floatMax - floatMin;
    const lut = !isFloat && opts.encode === "f16" ? getUint16ToFloat16Lut() : null;
    const highByte = !isFloat && opts.encode === "high-byte";
    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;
    let sum = 0;
    let rawMin = Number.POSITIVE_INFINITY;
    let rawMax = Number.NEGATIVE_INFINITY;
    for (let lz = 0; lz < P; lz++) {
      const zBase = plan.chunkZ[lz] * plan.ncy * plan.ncx;
      const lcz = plan.offZ[lz];
      for (let ly = 0; ly < P; ly++) {
        const yzBase = zBase + plan.chunkY[ly] * plan.ncx;
        const lcy = plan.offY[ly];
        const row = (lz * P + ly) * P;
        for (let lx = 0; lx < P; lx++) {
          const fi = yzBase + plan.chunkX[lx];
          const data = datas[fi];
          if (!data) continue;
          const raw = data[lcz * chunkWH[fi] + lcy * chunkW[fi] + plan.offX[lx]];
          let stat;
          if (isFloat) {
            const n = range > 0 ? Math.max(0, Math.min(1, (raw - floatMin) / range)) : 0;
            stat = Math.round(n * 65535);
            brick[row + lx] = float32ToFloat16Bits(Math.max(-65504, Math.min(65504, raw)));
            if (Number.isFinite(raw)) {
              if (raw < rawMin) rawMin = raw;
              if (raw > rawMax) rawMax = raw;
            }
          } else {
            stat = raw;
            brick[row + lx] = lut ? lut[raw] : highByte ? raw >> 8 : raw;
          }
          if (stat < min) min = stat;
          if (stat > max) max = stat;
          sum += stat;
        }
      }
    }
    return {
      data: brick,
      min: min === Number.POSITIVE_INFINITY ? 0 : min,
      max: max === Number.NEGATIVE_INFINITY ? 0 : max,
      avg: sum / (P * P * P),
      rawMin: isFloat && Number.isFinite(rawMin) ? rawMin : void 0,
      rawMax: isFloat && Number.isFinite(rawMax) ? rawMax : void 0
    };
  }
  const CHUNK_CACHE_BYTES = 128 * 1024 * 1024;
  class LocalZarrDataProvider extends BaseZarrProvider {
    constructor(dirHandle) {
      super();
      this.arrays = [];
      this.lodParams = [];
      this.targetFormat = "r16float";
      this.chunks = new ByteLru(CHUNK_CACHE_BYTES, (c) => ArrayBuffer.isView(c.data) ? c.data.byteLength : c.data.length * 2);
      this.decoding = /* @__PURE__ */ new Map();
      this.fetchAvg = new RollingAvg();
      this.assemblyAvg = new RollingAvg();
      this.dirHandle = dirHandle;
    }
    setTargetFormat(format) {
      this.targetFormat = format;
    }
    async initialize() {
      if (this.metadata) return this.metadata;
      const store = new FileSystemStore(this.dirHandle);
      const rootGroup = await open(root(store), {
        kind: "group"
      });
      const found = await openMultiscales(rootGroup);
      if (!found) {
        throw new UnsupportedDatasetError([
          "No OME-NGFF multiscales metadata found"
        ]);
      }
      const { group, attrs, ms: ms2, prefix } = found;
      this.arrays = await Promise.all(ms2.datasets.map((ds) => open(group.resolve(ds.path), {
        kind: "array"
      })));
      const name = this.dirHandle.name.replace(/\.ome\.zarr|\.zarr/, "");
      const { metadata, lodParams } = this.parseOmeMetadata(attrs, this.arrays, name);
      if (metadata.isFloat && !metadata.dataRange) {
        metadata.dataRange = [
          0,
          1
        ];
      }
      metadata.compression = await detectCompression(store, `${prefix}${ms2.datasets[0].path}`);
      this.metadata = metadata;
      this.lodParams = lodParams;
      return this.metadata;
    }
    async loadBrick(lod, bx, by, bz, channelIndex = 0) {
      const meta = this.metadata;
      if (!meta) return null;
      const level = meta.levels.find((l) => l.lod === lod);
      if (!level) return null;
      if (bx < 0 || bx >= level.brickGrid[0] || by < 0 || by >= level.brickGrid[1] || bz < 0 || bz >= level.brickGrid[2]) {
        return null;
      }
      try {
        const result = await this.assemble(meta, lod, bx, by, bz, channelIndex);
        const { min, max, avg } = result;
        this.cacheBrickStats(lod, bx, by, bz, channelIndex, {
          min,
          max,
          avg
        });
        this.recordDownload(result.data.byteLength);
        return result;
      } catch (e) {
        console.warn(`Failed to load brick lod${lod}:${bx}-${by}-${bz}:`, e);
        return null;
      }
    }
    getPipelineTimings() {
      return {
        avgQueueMs: 0,
        avgFetchMs: this.fetchAvg.value,
        avgAssemblyMs: this.assemblyAvg.value,
        sampleCount: this.fetchAvg.count
      };
    }
    chunk(lod, channelIndex, cz, cy, cx) {
      const key = `${lod}:${channelIndex}:${cz}/${cy}/${cx}`;
      const hit = this.chunks.get(key);
      if (hit) return Promise.resolve(hit);
      let p = this.decoding.get(key);
      if (!p) {
        const coords = chunkCoords(this.lodParams[lod], channelIndex, cz, cy, cx);
        const arrays = this.arrays;
        p = arrays[lod].getChunk(coords).then((c) => {
          const chunk = {
            data: c.data,
            shape: c.shape
          };
          if (this.arrays === arrays) this.chunks.set(key, chunk);
          return chunk;
        }).finally(() => this.decoding.delete(key));
        this.decoding.set(key, p);
      }
      return p;
    }
    async assemble(meta, lod, bx, by, bz, channelIndex) {
      var _a2, _b2;
      const plan = planBrick(this.lodParams[lod], bx, by, bz, meta.brickSize, meta.physicalBrickSize);
      const t0 = performance.now();
      const reads = [];
      for (let cz = plan.minCz; cz <= plan.maxCz; cz++) for (let cy = plan.minCy; cy <= plan.maxCy; cy++) for (let cx = plan.minCx; cx <= plan.maxCx; cx++) reads.push(this.chunk(lod, channelIndex, cz, cy, cx));
      const chunks = await Promise.all(reads);
      this.fetchAvg.add(performance.now() - t0);
      const t1 = performance.now();
      const is16bit = meta.bitDepth === 16;
      const isFloat = meta.isFloat ?? false;
      const downsampleTo8 = is16bit && !isFloat && this.targetFormat === "r8unorm";
      const brick = assembleBrick(plan, chunks, {
        isFloat,
        floatMin: ((_a2 = meta.dataRange) == null ? void 0 : _a2[0]) ?? 0,
        floatMax: ((_b2 = meta.dataRange) == null ? void 0 : _b2[1]) ?? 1,
        out: is16bit && !downsampleTo8 ? "u16" : "u8",
        encode: downsampleTo8 ? "high-byte" : is16bit ? "f16" : "raw"
      });
      this.assemblyAvg.add(performance.now() - t1);
      return brick;
    }
    dispose() {
      this.brickStatsCache.clear();
      this.chunks.clear();
      this.decoding.clear();
      this.arrays = [];
    }
  }
  async function openDataset(url) {
    if (looksLikeImsUrl(url) && await isRemoteIms(url)) {
      return new ImarisDataProvider(url);
    }
    const [{ isRemoteZarr: isRemoteZarr2 }, { ZarrDataProvider }, { ShardedDataProvider }] = await Promise.all([
      Promise.resolve().then(() => zarrValidator),
      __vitePreload(() => import("./zarr-provider-i5hpkNf3-oOQxTXta.js"), true ? __vite__mapDeps([4,5,6]) : void 0, import.meta.url),
      __vitePreload(() => import("./sharded-provider-C4bqv60A-5MPh3C5X.js"), true ? __vite__mapDeps([7,5,6]) : void 0, import.meta.url)
    ]);
    return await isRemoteZarr2(url) ? new ZarrDataProvider(url) : new ShardedDataProvider(url);
  }
  const PARAM_STRIDE = 16;
  const P_MEAN = 0;
  const P_SCALE = 3;
  const P_QUAT = 6;
  const P_COLOR = 10;
  const P_OPACITY = 13;
  const P_CHANNEL = 14;
  const ALPHA_MIN = 1 / 255;
  const ALPHA_MAX = 0.99;
  const T_MIN = 1e-4;
  const COV2D_DILATION = 0.3;
  const NEAR_Z = 0.01;
  const FRUSTUM_SLACK = 1.3;
  const FOV_Y = Math.PI / 4;
  function colorParam(c) {
    return Math.log(Math.max(1e-4, c));
  }
  function logit(p) {
    const c = Math.min(1 - 1e-6, Math.max(1e-6, p));
    return Math.log(c / (1 - c));
  }
  function intrinsicsFor(view, width, height, fovY = FOV_Y) {
    const f = 0.5 * height / Math.tan(fovY / 2);
    return {
      view,
      fx: f,
      fy: f,
      cx: width / 2,
      cy: height / 2,
      width,
      height
    };
  }
  function quatToRot(w, x, y, z) {
    return [
      1 - 2 * (y * y + z * z),
      2 * (x * y - w * z),
      2 * (x * z + w * y),
      2 * (x * y + w * z),
      1 - 2 * (x * x + z * z),
      2 * (y * z - w * x),
      2 * (x * z - w * y),
      2 * (y * z + w * x),
      1 - 2 * (x * x + y * y)
    ];
  }
  const SH_C0 = 0.28209479177387814;
  function mergeClouds(parts, slots, composite) {
    const first = parts[0];
    if (!first) return createCloud(0);
    const count = parts.reduce((n, c) => n + c.count, 0);
    const params = new Float32Array(count * PARAM_STRIDE);
    let o = 0;
    parts.forEach((c, i) => {
      const n = c.count * PARAM_STRIDE;
      params.set(c.params.subarray(0, n), o);
      const slot = slots == null ? void 0 : slots[i];
      if (slot !== void 0) for (let k = o + P_CHANNEL; k < o + n; k += PARAM_STRIDE) params[k] = slot;
      o += n;
    });
    const merged = {
      ...first,
      count,
      params
    };
    if (slots) merged.channelComposite = composite ?? first.channelComposite ?? "over";
    return merged;
  }
  function splitByChannel(cloud) {
    const src = cloud.params;
    const S = PARAM_STRIDE;
    const runs = [];
    const counts2 = /* @__PURE__ */ new Map();
    for (let i = 0; i < cloud.count; ) {
      const slot = src[i * S + P_CHANNEL];
      let j = i + 1;
      while (j < cloud.count && src[j * S + P_CHANNEL] === slot) j++;
      runs.push(i, j);
      counts2.set(slot, (counts2.get(slot) ?? 0) + j - i);
      i = j;
    }
    const out = /* @__PURE__ */ new Map();
    for (const [slot, n] of counts2) out.set(slot, {
      ...cloud,
      count: 0,
      params: new Float32Array(n * S)
    });
    for (let r = 0; r < runs.length; r += 2) {
      const i = runs[r];
      const j = runs[r + 1];
      const part = out.get(src[i * S + P_CHANNEL]);
      part.params.set(src.subarray(i * S, j * S), part.count * S);
      part.count += j - i;
    }
    return out;
  }
  function createCloud(count) {
    return {
      count,
      params: new Float32Array(count * PARAM_STRIDE)
    };
  }
  function cloudFromParams(params, count, meta = {}) {
    return {
      count,
      params,
      antialiased: true,
      ...meta.worldScale !== void 0 ? {
        worldScale: meta.worldScale
      } : {},
      ...meta.worldUnit !== void 0 ? {
        worldUnit: meta.worldUnit
      } : {}
    };
  }
  function setGaussian(cloud, i, g) {
    const p = cloud.params;
    const b = i * PARAM_STRIDE;
    p[b + P_MEAN] = g.x;
    p[b + P_MEAN + 1] = g.y;
    p[b + P_MEAN + 2] = g.z;
    p[b + P_SCALE] = Math.log(Math.max(1e-7, g.sx));
    p[b + P_SCALE + 1] = Math.log(Math.max(1e-7, g.sy));
    p[b + P_SCALE + 2] = Math.log(Math.max(1e-7, g.sz));
    p[b + P_QUAT] = g.qw;
    p[b + P_QUAT + 1] = g.qx;
    p[b + P_QUAT + 2] = g.qy;
    p[b + P_QUAT + 3] = g.qz;
    p[b + P_COLOR] = colorParam(g.r);
    p[b + P_COLOR + 1] = colorParam(g.g);
    p[b + P_COLOR + 2] = colorParam(g.b);
    p[b + P_OPACITY] = logit(g.opacity);
  }
  const PLY_PROPS = [
    "x",
    "y",
    "z",
    "nx",
    "ny",
    "nz",
    "f_dc_0",
    "f_dc_1",
    "f_dc_2",
    "opacity",
    "scale_0",
    "scale_1",
    "scale_2",
    "rot_0",
    "rot_1",
    "rot_2",
    "rot_3"
  ];
  function writePly(cloud, colorScale = 1) {
    const n = cloud.count;
    const channels = !!cloud.channelComposite;
    const lines = [
      "ply",
      "format binary_little_endian 1.0",
      "comment kiln-render gaussian splats"
    ];
    if (cloud.antialiased) lines.push("comment kiln mip_filter 1");
    if (cloud.channelComposite) lines.push(`comment kiln channel_composite ${cloud.channelComposite}`);
    if (cloud.worldScale) {
      lines.push(`comment kiln world_scale ${cloud.worldScale}`);
      if (cloud.worldUnit) lines.push(`comment kiln world_unit ${cloud.worldUnit}`);
    }
    lines.push(`element vertex ${n}`);
    for (const p2 of PLY_PROPS) lines.push(`property float ${p2}`);
    if (channels) lines.push("property float channel");
    lines.push("end_header\n");
    const utf82 = new TextEncoder();
    let header = utf82.encode(lines.join("\n"));
    if (header.length % 4) {
      lines[2] += " ".repeat(4 - header.length % 4);
      header = utf82.encode(lines.join("\n"));
    }
    const stride = PLY_PROPS.length + (channels ? 1 : 0);
    const out = new Uint8Array(header.length + n * stride * 4);
    out.set(header);
    const body = new Float32Array(out.buffer, header.length, n * stride);
    const p = cloud.params;
    for (let i = 0; i < n; i++) {
      const b = i * PARAM_STRIDE;
      const o = i * stride;
      body[o] = p[b + P_MEAN];
      body[o + 1] = p[b + P_MEAN + 1];
      body[o + 2] = p[b + P_MEAN + 2];
      for (let c = 0; c < 3; c++) {
        body[o + 6 + c] = (Math.exp(p[b + P_COLOR + c]) * colorScale - 0.5) / SH_C0;
      }
      body[o + 9] = p[b + P_OPACITY];
      body[o + 10] = p[b + P_SCALE];
      body[o + 11] = p[b + P_SCALE + 1];
      body[o + 12] = p[b + P_SCALE + 2];
      const qw = p[b + P_QUAT];
      const qx = p[b + P_QUAT + 1];
      const qy = p[b + P_QUAT + 2];
      const qz = p[b + P_QUAT + 3];
      const ql = Math.hypot(qw, qx, qy, qz) || 1;
      body[o + 13] = qw / ql;
      body[o + 14] = qx / ql;
      body[o + 15] = qy / ql;
      body[o + 16] = qz / ql;
      if (channels) body[o + 17] = p[b + P_CHANNEL];
    }
    return out;
  }
  const TYPE_SIZE = {
    char: 1,
    uchar: 1,
    int8: 1,
    uint8: 1,
    short: 2,
    ushort: 2,
    int16: 2,
    uint16: 2,
    int: 4,
    uint: 4,
    int32: 4,
    uint32: 4,
    float: 4,
    float32: 4,
    double: 8,
    float64: 8
  };
  function reader(type) {
    switch (type) {
      case "char":
      case "int8":
        return (v, o) => v.getInt8(o);
      case "uchar":
      case "uint8":
        return (v, o) => v.getUint8(o);
      case "short":
      case "int16":
        return (v, o) => v.getInt16(o, true);
      case "ushort":
      case "uint16":
        return (v, o) => v.getUint16(o, true);
      case "int":
      case "int32":
        return (v, o) => v.getInt32(o, true);
      case "uint":
      case "uint32":
        return (v, o) => v.getUint32(o, true);
      case "double":
      case "float64":
        return (v, o) => v.getFloat64(o, true);
      default:
        return (v, o) => v.getFloat32(o, true);
    }
  }
  const READ_PROPS = [
    "x",
    "y",
    "z",
    "scale_0",
    "scale_1",
    "scale_2",
    "rot_0",
    "rot_1",
    "rot_2",
    "rot_3",
    "f_dc_0",
    "f_dc_1",
    "f_dc_2",
    "red",
    "green",
    "blue",
    "opacity",
    "channel"
  ];
  const DEFAULT_LOG_SCALE = Math.log(2e-3);
  const DEFAULT_OPACITY = logit(0.9);
  function readPly(bytes) {
    const headText = new TextDecoder().decode(bytes.subarray(0, Math.min(bytes.length, 64 * 1024)));
    const end = headText.indexOf("end_header");
    if (!headText.startsWith("ply") || end < 0) throw new Error("Not a PLY file");
    const headerLen = new TextEncoder().encode(headText.slice(0, headText.indexOf("\n", end) + 1)).length;
    const lines = headText.slice(0, end).split(/\r?\n/);
    if (!lines.some((l) => l.startsWith("format binary_little_endian"))) {
      throw new Error("Only binary little-endian PLY files are supported");
    }
    let count = 0;
    let inVertex = false;
    let worldScale;
    let worldUnit;
    let antialiased = false;
    let channelComposite;
    const props = [];
    let stride = 0;
    for (const line of lines) {
      const t = line.trim().split(/\s+/);
      if (t[0] === "comment" && t[1] === "kiln" && t[2] === "world_scale") {
        worldScale = Number(t[3]);
      } else if (t[0] === "comment" && t[1] === "kiln" && t[2] === "mip_filter") {
        antialiased = t[3] === "1";
      } else if (t[0] === "comment" && t[1] === "kiln" && t[2] === "channel_composite") {
        if (t[3] === "over" || t[3] === "add") channelComposite = t[3];
      } else if (t[0] === "comment" && t[1] === "kiln" && t[2] === "world_unit") {
        worldUnit = t[3];
      } else if (t[0] === "element") {
        inVertex = t[1] === "vertex";
        if (inVertex) count = Number(t[2]);
        else if (count > 0 && props.length > 0) break;
      } else if (t[0] === "property" && inVertex) {
        if (t[1] === "list") throw new Error("PLY list properties are not supported");
        const type = t[1];
        props.push({
          name: t[2],
          type,
          offset: stride
        });
        stride += TYPE_SIZE[type] ?? 4;
      }
    }
    const used2 = READ_PROPS.map((name) => props.find((q) => q.name === name));
    let rows;
    let s;
    let col;
    const bodyOffset = bytes.byteOffset + headerLen;
    if (stride % 4 === 0 && props.every((q) => TYPE_SIZE[q.type] === 4 && /^float/.test(q.type))) {
      rows = bodyOffset % 4 === 0 ? new Float32Array(bytes.buffer, bodyOffset, count * stride / 4) : new Float32Array(bytes.slice(headerLen, headerLen + count * stride).buffer);
      s = stride / 4;
      col = used2.map((q) => q ? q.offset / 4 : -1);
    } else {
      const view = new DataView(bytes.buffer, bodyOffset);
      s = READ_PROPS.length;
      rows = new Float32Array(count * s);
      col = used2.map((q, k) => {
        if (!q) return -1;
        const read = reader(q.type);
        for (let i = 0; i < count; i++) rows[i * s + k] = read(view, i * stride + q.offset);
        return k;
      });
    }
    const at = (name) => col[READ_PROPS.indexOf(name)];
    const x = at("x");
    const y = at("y");
    const z = at("z");
    if (x < 0 || y < 0 || z < 0) throw new Error("PLY has no x/y/z");
    const scale = [
      at("scale_0"),
      at("scale_1"),
      at("scale_2")
    ];
    const rot = [
      at("rot_0"),
      at("rot_1"),
      at("rot_2"),
      at("rot_3")
    ];
    const dc = [
      at("f_dc_0"),
      at("f_dc_1"),
      at("f_dc_2")
    ];
    const rgb = [
      at("red"),
      at("green"),
      at("blue")
    ];
    const opacity = at("opacity");
    const channel = at("channel");
    const cloud = createCloud(count);
    cloud.worldScale = worldScale;
    cloud.worldUnit = worldUnit;
    cloud.antialiased = antialiased;
    if (channelComposite) cloud.channelComposite = channelComposite;
    const p = cloud.params;
    for (let i = 0; i < count; i++) {
      const r = i * s;
      const b = i * PARAM_STRIDE;
      p[b] = rows[r + x];
      p[b + 1] = rows[r + y];
      p[b + 2] = rows[r + z];
      for (let k = 0; k < 3; k++) {
        const c = scale[k];
        p[b + P_SCALE + k] = c >= 0 ? rows[r + c] : DEFAULT_LOG_SCALE;
      }
      if (rot[0] >= 0) {
        for (let k = 0; k < 4; k++) {
          const c = rot[k];
          p[b + P_QUAT + k] = c >= 0 ? rows[r + c] : 0;
        }
      } else {
        p[b + P_QUAT] = 1;
      }
      for (let k = 0; k < 3; k++) {
        let c = 1;
        if (dc[k] >= 0) c = 0.5 + SH_C0 * rows[r + dc[k]];
        else if (rgb[k] >= 0) c = rows[r + rgb[k]] / 255;
        p[b + P_COLOR + k] = colorParam(c);
      }
      p[b + P_OPACITY] = opacity >= 0 ? rows[r + opacity] : DEFAULT_OPACITY;
      if (channel >= 0) p[b + P_CHANNEL] = rows[r + channel];
    }
    return cloud;
  }
  const DEPTH_CUE_RANGE = 5;
  const NO_DEPTH_CUE = {
    near: 0,
    scale: 0
  };
  function depthCueFor(eye, lo, hi, strength) {
    if (!(strength > 0)) return NO_DEPTH_CUE;
    let near2 = 0;
    let far2 = 0;
    for (let a = 0; a < 3; a++) {
      const e = eye[a] ?? 0;
      const l = lo[a] ?? 0;
      const h = hi[a] ?? 0;
      const inside = Math.max(l - e, 0, e - h);
      near2 += inside * inside;
      const corner = Math.max(Math.abs(e - l), Math.abs(e - h));
      far2 += corner * corner;
    }
    const near = Math.sqrt(near2);
    const far = Math.sqrt(far2);
    return {
      near,
      scale: Math.min(1, strength) * DEPTH_CUE_RANGE / Math.max(1e-6, far - near)
    };
  }
  const perfOn = (() => {
    var _a2;
    try {
      return ((_a2 = globalThis.localStorage) == null ? void 0 : _a2.getItem("kiln:perf")) === "1";
    } catch {
      return false;
    }
  })();
  const FLUSH_MS = 2e3;
  const counts = /* @__PURE__ */ new Map();
  const samples = /* @__PURE__ */ new Map();
  const plain = /* @__PURE__ */ new Set();
  let timer = null;
  function perfCount(name, n = 1) {
    counts.set(name, (counts.get(name) ?? 0) + n);
    timer ?? (timer = setTimeout(flush, FLUSH_MS));
  }
  function perfSample(name, ms2) {
    let list = samples.get(name);
    if (!list) {
      list = [];
      samples.set(name, list);
    }
    list.push(ms2);
    timer ?? (timer = setTimeout(flush, FLUSH_MS));
  }
  function perfValue(name, value) {
    plain.add(name);
    perfSample(name, value);
  }
  function perfEvent(message) {
    console.log(`[kiln perf] ${message}`);
  }
  const ms = (v) => `${v.toFixed(1)} ms`;
  function flush() {
    timer = null;
    const parts = [];
    for (const [name, list] of samples) {
      list.sort((a, b) => a - b);
      const at = (q) => list[Math.min(list.length - 1, Math.floor(list.length * q))] ?? 0;
      const f = plain.has(name) ? (v) => Math.round(v).toLocaleString() : ms;
      parts.push(`${name}: n=${list.length} p50=${f(at(0.5))} p90=${f(at(0.9))} max=${f(at(1))}`);
    }
    for (const [name, n] of counts) parts.push(`${name}: ${n}`);
    samples.clear();
    counts.clear();
    if (parts.length > 0) console.log(`[kiln perf] ${parts.join(" | ")}`);
  }
  function layoutEntry(binding, kind, visibility) {
    switch (kind) {
      case "uniform":
        return {
          binding,
          visibility,
          buffer: {
            type: "uniform"
          }
        };
      case "uniform-dynamic":
        return {
          binding,
          visibility,
          buffer: {
            type: "uniform",
            hasDynamicOffset: true
          }
        };
      case "storage":
        return {
          binding,
          visibility,
          buffer: {
            type: "storage"
          }
        };
      case "read-only-storage":
        return {
          binding,
          visibility,
          buffer: {
            type: "read-only-storage"
          }
        };
      case "texture-unfilterable-array":
        return {
          binding,
          visibility,
          texture: {
            sampleType: "unfilterable-float",
            viewDimension: "2d-array"
          }
        };
    }
  }
  const moduleCache = /* @__PURE__ */ new WeakMap();
  function shaderModule(device, label, code) {
    let cache2 = moduleCache.get(device);
    if (!cache2) {
      cache2 = /* @__PURE__ */ new Map();
      moduleCache.set(device, cache2);
    }
    let mod = cache2.get(code);
    if (!mod) {
      mod = device.createShaderModule({
        label,
        code
      });
      cache2.set(code, mod);
    }
    return mod;
  }
  function createKernel(device, label, code, entryPoint, bindings, constants) {
    const layout = device.createBindGroupLayout({
      label: `${label}:layout`,
      entries: bindings.map((kind, i) => layoutEntry(i, kind, GPUShaderStage.COMPUTE))
    });
    const pipeline = device.createComputePipeline({
      label,
      layout: device.createPipelineLayout({
        bindGroupLayouts: [
          layout
        ]
      }),
      compute: {
        module: shaderModule(device, label, code),
        entryPoint,
        constants
      }
    });
    return {
      label,
      pipeline,
      layout
    };
  }
  function bindGroup(device, kernel, resources) {
    return device.createBindGroup({
      label: `${kernel.label}:bg`,
      layout: kernel.layout,
      entries: resources.map((r, i) => ({
        binding: i,
        resource: r instanceof GPUBuffer ? {
          buffer: r
        } : r
      }))
    });
  }
  const MAX_WORKGROUPS_PER_DIM = 65535;
  function dispatch1d(pass, kernel, group, workgroups) {
    if (workgroups <= 0) return;
    pass.setPipeline(kernel.pipeline);
    pass.setBindGroup(0, group);
    const n = Math.ceil(workgroups);
    if (n <= MAX_WORKGROUPS_PER_DIM) pass.dispatchWorkgroups(n, 1, 1);
    else pass.dispatchWorkgroups(MAX_WORKGROUPS_PER_DIM, Math.ceil(n / MAX_WORKGROUPS_PER_DIM), 1);
  }
  const WGSL_LINEAR_WORKGROUP = `
fn linearWorkgroup(wid: vec3u, nwg: vec3u) -> u32 {
  return wid.x + wid.y * nwg.x;
}
`;
  function createBuffer(device, label, size, usage) {
    return device.createBuffer({
      label,
      size: Math.max(16, Math.ceil(size / 4) * 4),
      usage
    });
  }
  const STORAGE_RW = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC;
  const READBACK = GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST;
  async function withMapped(buffer, fn) {
    await buffer.mapAsync(GPUMapMode.READ);
    try {
      return fn(buffer.getMappedRange());
    } finally {
      buffer.unmap();
    }
  }
  async function readBuffer(device, src, byteOffset = 0, byteLength = src.size - byteOffset) {
    const size = Math.ceil(byteLength / 4) * 4;
    const staging = createBuffer(device, "readback", size, READBACK);
    const enc = device.createCommandEncoder();
    enc.copyBufferToBuffer(src, byteOffset, staging, 0, size);
    device.queue.submit([
      enc.finish()
    ]);
    try {
      return await withMapped(staging, (d) => d.slice(0, byteLength));
    } finally {
      staging.destroy();
    }
  }
  const SCAN_BLOCK = 1024;
  const MAX_LEVELS = 8;
  const UNIFORM_STRIDE$1 = 256;
  const SCAN_WGSL = `
${WGSL_LINEAR_WORKGROUP}

struct SetupParams { srcIndex: u32, numLevels: u32, capacity: u32, _pad: u32 }
struct LevelParams { level: u32, writeSums: u32, _a: u32, _b: u32 }

@group(0) @binding(0) var<uniform> setupParams: SetupParams;
@group(0) @binding(1) var<storage, read> countSrc: array<u32>;
@group(0) @binding(2) var<storage, read_write> setupInfo: array<u32>;
@group(0) @binding(3) var<storage, read_write> setupIndirect: array<u32>;

@compute @workgroup_size(1)
fn setup() {
  var n = min(countSrc[setupParams.srcIndex], setupParams.capacity);
  for (var l = 0u; l < ${MAX_LEVELS}u; l++) {
    let blocks = (n + ${SCAN_BLOCK - 1}u) / ${SCAN_BLOCK}u;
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
`;
  const SCAN_LEVEL_WGSL = `
${WGSL_LINEAR_WORKGROUP}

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
  let base = block * ${SCAN_BLOCK}u + lid * 4u;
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
  let base = block * ${SCAN_BLOCK}u + lid * 4u;
  for (var k = 0u; k < 4u; k++) {
    let idx = base + k;
    if (idx < n) { data[idx] += add; }
  }
}
`;
  const kernelCache$2 = /* @__PURE__ */ new WeakMap();
  function scanKernels(device) {
    let k = kernelCache$2.get(device);
    if (!k) {
      k = {
        setup: createKernel(device, "scan:setup", SCAN_WGSL, "setup", [
          "uniform",
          "read-only-storage",
          "storage",
          "storage"
        ]),
        local: createKernel(device, "scan:local", SCAN_LEVEL_WGSL, "scanLocal", [
          "read-only-storage",
          "uniform-dynamic",
          "storage",
          "storage"
        ]),
        add: createKernel(device, "scan:add", SCAN_LEVEL_WGSL, "scanAdd", [
          "read-only-storage",
          "uniform-dynamic",
          "storage",
          "storage"
        ])
      };
      kernelCache$2.set(device, k);
    }
    return k;
  }
  function scanLevelCount(capacity) {
    let levels = 1;
    let n = Math.max(1, capacity);
    while (n > SCAN_BLOCK) {
      n = Math.ceil(n / SCAN_BLOCK);
      levels++;
    }
    if (levels > MAX_LEVELS) throw new Error("scan capacity too large");
    return levels;
  }
  class GpuScan {
    constructor(device, capacity) {
      this.device = device;
      this.sums = [];
      this.setupGroups = /* @__PURE__ */ new Map();
      this.levelGroups = /* @__PURE__ */ new Map();
      this.srcIndexWritten = -1;
      this.capacity = Math.max(1, capacity);
      this.kernels = scanKernels(device);
      this.levels = scanLevelCount(this.capacity);
      let n = this.capacity;
      for (let l = 1; l < this.levels; l++) {
        n = Math.ceil(n / SCAN_BLOCK);
        this.sums.push(createBuffer(device, `scan:sums${l}`, n * 4, STORAGE_RW));
      }
      this.info = createBuffer(device, "scan:info", MAX_LEVELS * 4, STORAGE_RW);
      this.indirect = createBuffer(device, "scan:indirect", MAX_LEVELS * 12, GPUBufferUsage.STORAGE | GPUBufferUsage.INDIRECT);
      this.setupParams = createBuffer(device, "scan:setup-params", 16, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST);
      this.levelParams = createBuffer(device, "scan:level-params", UNIFORM_STRIDE$1 * MAX_LEVELS, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST);
      const lp = new Uint32Array(UNIFORM_STRIDE$1 * MAX_LEVELS / 4);
      for (let l = 0; l < this.levels; l++) {
        lp[l * UNIFORM_STRIDE$1 / 4] = l;
        lp[l * UNIFORM_STRIDE$1 / 4 + 1] = l < this.levels - 1 ? 1 : 0;
      }
      device.queue.writeBuffer(this.levelParams, 0, lp);
      this.dummy = createBuffer(device, "scan:dummy", 16, STORAGE_RW);
    }
    encode(pass, data, count) {
      if (count.index !== this.srcIndexWritten) {
        this.device.queue.writeBuffer(this.setupParams, 0, new Uint32Array([
          count.index,
          this.levels,
          this.capacity,
          0
        ]));
        this.srcIndexWritten = count.index;
      }
      const k = this.kernels;
      let sg = this.setupGroups.get(count.buffer);
      if (!sg) {
        sg = bindGroup(this.device, k.setup, [
          this.setupParams,
          count.buffer,
          this.info,
          this.indirect
        ]);
        if (this.setupGroups.size > 8) this.setupGroups.clear();
        this.setupGroups.set(count.buffer, sg);
      }
      pass.setPipeline(k.setup.pipeline);
      pass.setBindGroup(0, sg);
      pass.dispatchWorkgroups(1);
      const groups = this.groupsFor(data);
      for (let l = 0; l < this.levels; l++) {
        pass.setPipeline(k.local.pipeline);
        pass.setBindGroup(0, groups[l][0], [
          l * UNIFORM_STRIDE$1
        ]);
        pass.dispatchWorkgroupsIndirect(this.indirect, l * 12);
      }
      for (let l = this.levels - 2; l >= 0; l--) {
        pass.setPipeline(k.add.pipeline);
        pass.setBindGroup(0, groups[l][1], [
          l * UNIFORM_STRIDE$1
        ]);
        pass.dispatchWorkgroupsIndirect(this.indirect, l * 12);
      }
    }
    groupsFor(data) {
      let g = this.levelGroups.get(data);
      if (g) return g;
      g = [];
      for (let l = 0; l < this.levels; l++) {
        const levelData = l === 0 ? data : this.sums[l - 1];
        const levelSums = l < this.levels - 1 ? this.sums[l] : this.dummy;
        const uniform = {
          buffer: this.levelParams,
          offset: 0,
          size: 16
        };
        g.push([
          bindGroup(this.device, this.kernels.local, [
            this.info,
            uniform,
            levelData,
            levelSums
          ]),
          bindGroup(this.device, this.kernels.add, [
            this.info,
            uniform,
            levelData,
            levelSums
          ])
        ]);
      }
      if (this.levelGroups.size > 8) this.levelGroups.clear();
      this.levelGroups.set(data, g);
      return g;
    }
    destroy() {
      for (const b of this.sums) b.destroy();
      this.info.destroy();
      this.indirect.destroy();
      this.setupParams.destroy();
      this.levelParams.destroy();
      this.dummy.destroy();
    }
  }
  const BLOCK = 256;
  const UNIFORM_STRIDE = 256;
  const MAX_PASSES = 8;
  function setupWgsl(radix) {
    return `
struct SetupParams { srcIndex: u32, capacity: u32, _a: u32, _b: u32 }
struct Info { n: u32, numBlocks: u32, histSize: u32, _pad: u32 }

@group(0) @binding(0) var<uniform> setupParams: SetupParams;
@group(0) @binding(1) var<storage, read> countSrc: array<u32>;
@group(0) @binding(2) var<storage, read_write> setupInfo: Info;
@group(0) @binding(3) var<storage, read_write> setupIndirect: array<u32>;

@compute @workgroup_size(1)
fn setup() {
  let n = min(countSrc[setupParams.srcIndex], setupParams.capacity);
  let blocks = (n + ${BLOCK - 1}u) / ${BLOCK}u;
  setupInfo.n = n;
  setupInfo.numBlocks = blocks;
  setupInfo.histSize = blocks * ${radix}u;
  setupIndirect[0] = min(blocks, 65535u);
  setupIndirect[1] = select(1u, (blocks + 65534u) / 65535u, blocks > 65535u);
  setupIndirect[2] = 1u;
}
`;
  }
  function passHeader(v) {
    return `
${v.subgroups ? "enable subgroups;\ndiagnostic(off, subgroup_uniformity);" : ""}
${WGSL_LINEAR_WORKGROUP}

struct Info { n: u32, numBlocks: u32, histSize: u32, _pad: u32 }
struct PassParams { shift: u32, _a: u32, _b: u32, _c: u32 }

@group(0) @binding(0) var<storage, read> info: Info;
@group(0) @binding(1) var<uniform> passParams: PassParams;
@group(0) @binding(2) var<storage, read> keysIn: array<u32>;
@group(0) @binding(3) var<storage, read> valsIn: array<u32>;
@group(0) @binding(4) var<storage, read_write> keysOut: array<u32>;
@group(0) @binding(5) var<storage, read_write> valsOut: array<u32>;
@group(0) @binding(6) var<storage, read_write> hist: array<u32>;

const RADIX: u32 = ${v.radix}u;
const MASK: u32 = ${v.radix - 1}u;
`;
  }
  function histogramWgsl(v) {
    return `
${passHeader(v)}
var<workgroup> localHist: array<atomic<u32>, ${v.radix}>;

@compute @workgroup_size(${BLOCK})
fn histogram(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
) {
  let block = linearWorkgroup(wid, nwg);
  for (var d = lid; d < RADIX; d += ${BLOCK}u) { atomicStore(&localHist[d], 0u); }
  workgroupBarrier();
  let i = block * ${BLOCK}u + lid;
  if (i < info.n) {
    atomicAdd(&localHist[(keysIn[i] >> passParams.shift) & MASK], 1u);
  }
  workgroupBarrier();
  if (block < info.numBlocks) {
    for (var d = lid; d < RADIX; d += ${BLOCK}u) {
      hist[d * info.numBlocks + block] = atomicLoad(&localHist[d]);
    }
  }
}
`;
  }
  function scatterSubgroupWgsl(v) {
    const tableSize = v.maxSubgroups * v.radix;
    return `
${passHeader(v)}
// counts[sg * RADIX + digit] for this block
var<workgroup> counts: array<u32, ${tableSize}>;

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

@compute @workgroup_size(${BLOCK})
fn scatter(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
  @builtin(subgroup_invocation_id) lane: u32,
  @builtin(subgroup_size) sgSize: u32,
) {
  let block = linearWorkgroup(wid, nwg);
  let numSg = (${BLOCK}u + sgSize - 1u) / sgSize;
  for (var t = lid; t < numSg * RADIX; t += ${BLOCK}u) { counts[t] = 0u; }
  workgroupBarrier();

  let i = block * ${BLOCK}u + lid;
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
  for (var b = 0u; b < ${v.bits}u; b++) {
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
`;
  }
  function scatterPortableWgsl(v) {
    return `
${passHeader(v)}
// 256 threads \xD7 8 packed words (16 digits \xD7 16-bit counters)
var<workgroup> packed: array<u32, ${BLOCK * 8}>;

@compute @workgroup_size(${BLOCK})
fn scatter(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3u,
  @builtin(num_workgroups) nwg: vec3u,
) {
  let block = linearWorkgroup(wid, nwg);
  let i = block * ${BLOCK}u + lid;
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
  for (var off = 1u; off < ${BLOCK}u; off <<= 1u) {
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
`;
  }
  const kernelCache$1 = /* @__PURE__ */ new WeakMap();
  const PASS_BINDINGS = [
    "read-only-storage",
    "uniform-dynamic",
    "read-only-storage",
    "read-only-storage",
    "storage",
    "storage",
    "storage"
  ];
  function pickVariant(device) {
    const info = device.adapterInfo;
    const minSize = (info == null ? void 0 : info.subgroupMinSize) ?? 0;
    const maxSubgroups = minSize > 0 ? Math.ceil(BLOCK / minSize) : 0;
    if (device.features.has("subgroups") && maxSubgroups > 0 && maxSubgroups <= 16) {
      return {
        bits: 8,
        radix: 256,
        subgroups: true,
        maxSubgroups
      };
    }
    return {
      bits: 4,
      radix: 16,
      subgroups: false,
      maxSubgroups: 0
    };
  }
  function radixKernels(device) {
    let k = kernelCache$1.get(device);
    if (!k) {
      const v = pickVariant(device);
      k = {
        variant: v,
        setup: createKernel(device, "radix:setup", setupWgsl(v.radix), "setup", [
          "uniform",
          "read-only-storage",
          "storage",
          "storage"
        ]),
        histogram: createKernel(device, "radix:histogram", histogramWgsl(v), "histogram", PASS_BINDINGS),
        scatter: createKernel(device, "radix:scatter", v.subgroups ? scatterSubgroupWgsl(v) : scatterPortableWgsl(v), "scatter", PASS_BINDINGS)
      };
      kernelCache$1.set(device, k);
    }
    return k;
  }
  function radixPassCount(bits, digitBits) {
    const p = Math.ceil(Math.max(1, Math.min(32, bits)) / digitBits);
    return p % 2 === 0 ? p : p + 1;
  }
  class GpuRadixSort {
    constructor(device, capacity) {
      this.device = device;
      this.groupCache = /* @__PURE__ */ new Map();
      this.setupCache = /* @__PURE__ */ new Map();
      this.lastSrcIndex = -1;
      this.bufferIds = /* @__PURE__ */ new WeakMap();
      this.nextBufferId = 1;
      this.capacity = Math.max(BLOCK, capacity);
      this.kernels = radixKernels(device);
      const radix = this.kernels.variant.radix;
      const maxBlocks = Math.ceil(this.capacity / BLOCK);
      this.tmpKeys = createBuffer(device, "radix:tmp-keys", this.capacity * 4, STORAGE_RW);
      this.tmpVals = createBuffer(device, "radix:tmp-vals", this.capacity * 4, STORAGE_RW);
      this.hist = createBuffer(device, "radix:hist", maxBlocks * radix * 4, STORAGE_RW);
      this.info = createBuffer(device, "radix:info", 16, STORAGE_RW);
      this.indirect = createBuffer(device, "radix:indirect", 12, GPUBufferUsage.STORAGE | GPUBufferUsage.INDIRECT);
      this.setupParams = createBuffer(device, "radix:setup-params", 16, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST);
      this.passParams = createBuffer(device, "radix:pass-params", UNIFORM_STRIDE * MAX_PASSES, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST);
      const digitBits = this.kernels.variant.bits;
      const pp = new Uint32Array(UNIFORM_STRIDE * MAX_PASSES / 4);
      for (let p = 0; p < MAX_PASSES; p++) {
        pp[p * UNIFORM_STRIDE / 4] = Math.min(31, p * digitBits);
      }
      device.queue.writeBuffer(this.passParams, 0, pp);
      this.scan = new GpuScan(device, maxBlocks * radix);
    }
    id(buf) {
      let id = this.bufferIds.get(buf);
      if (id === void 0) {
        id = this.nextBufferId++;
        this.bufferIds.set(buf, id);
      }
      return id;
    }
    encode(pass, keys, vals, count, bits) {
      const k = this.kernels;
      if (count.index !== this.lastSrcIndex) {
        this.device.queue.writeBuffer(this.setupParams, 0, new Uint32Array([
          count.index,
          this.capacity,
          0,
          0
        ]));
        this.lastSrcIndex = count.index;
      }
      let sg = this.setupCache.get(count.buffer);
      if (!sg) {
        sg = bindGroup(this.device, k.setup, [
          this.setupParams,
          count.buffer,
          this.info,
          this.indirect
        ]);
        if (this.setupCache.size > 8) this.setupCache.clear();
        this.setupCache.set(count.buffer, sg);
      }
      pass.setPipeline(k.setup.pipeline);
      pass.setBindGroup(0, sg);
      pass.dispatchWorkgroups(1);
      const groups = this.groupsFor(keys, vals);
      const passes = radixPassCount(bits, k.variant.bits);
      for (let p = 0; p < passes; p++) {
        const set = p % 2 === 0 ? groups.forward : groups.backward;
        const offset = [
          p * UNIFORM_STRIDE
        ];
        pass.setPipeline(k.histogram.pipeline);
        pass.setBindGroup(0, set[0], offset);
        pass.dispatchWorkgroupsIndirect(this.indirect, 0);
        this.scan.encode(pass, this.hist, {
          buffer: this.info,
          index: 2
        });
        pass.setPipeline(k.scatter.pipeline);
        pass.setBindGroup(0, set[1], offset);
        pass.dispatchWorkgroupsIndirect(this.indirect, 0);
      }
    }
    groupsFor(keys, vals) {
      const key = `${this.id(keys)}:${this.id(vals)}`;
      let g = this.groupCache.get(key);
      if (g) return g;
      const uniform = {
        buffer: this.passParams,
        offset: 0,
        size: 16
      };
      const make = (kIn, vIn, kOut, vOut) => [
        this.kernels.histogram,
        this.kernels.scatter
      ].map((kernel) => bindGroup(this.device, kernel, [
        this.info,
        uniform,
        kIn,
        vIn,
        kOut,
        vOut,
        this.hist
      ]));
      g = {
        forward: make(keys, vals, this.tmpKeys, this.tmpVals),
        backward: make(this.tmpKeys, this.tmpVals, keys, vals)
      };
      if (this.groupCache.size > 8) this.groupCache.clear();
      this.groupCache.set(key, g);
      return g;
    }
    destroy() {
      this.tmpKeys.destroy();
      this.tmpVals.destroy();
      this.hist.destroy();
      this.info.destroy();
      this.indirect.destroy();
      this.setupParams.destroy();
      this.passParams.destroy();
      this.scan.destroy();
    }
  }
  const TILE = 16;
  const PROJ_VEC4S = 3;
  const MAX_SPLAT_CHANNELS = 6;
  const CAMERA_UNIFORM_SIZE = (28 + MAX_SPLAT_CHANNELS * 4 + 4) * 4;
  const f32 = (x) => Number.isInteger(x) ? x.toFixed(1) : String(x);
  const CAMERA_WGSL = `
const TILE: u32 = ${TILE}u;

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
  /**
   * Per-channel colour (rgb) and opacity (a, 0 = hidden), as the volume
   * renderer's channel colours: mode 1 scales absorption by it, mode 2 colour.
   */
  channelTint: array<vec4f, ${MAX_SPLAT_CHANNELS}>,
  /** Depth cue (core/depth-cue.ts): colour \xD7 exp(\u2212scale \xB7 max(0, d \u2212 near)) */
  depthCueNear: f32,
  depthCueScale: f32,
}

@group(0) @binding(0) var<uniform> camera: Camera;

${WGSL_LINEAR_WORKGROUP}
`;
  const PROJECT_WGSL = `
${CAMERA_WGSL}
@group(0) @binding(1) var<storage, read> params: array<f32>;
@group(0) @binding(2) var<storage, read_write> projected: array<vec4f>;
@group(0) @binding(3) var<storage, read_write> depthKeys: array<u32>;
@group(0) @binding(4) var<storage, read_write> depthIdx: array<u32>;

const PARAM_STRIDE: u32 = ${PARAM_STRIDE}u;
const ALPHA_MIN: f32 = ${f32(ALPHA_MIN)};
const COV2D_DILATION: f32 = ${f32(COV2D_DILATION)};
const NEAR_Z: f32 = ${f32(NEAR_Z)};
const FRUSTUM_SLACK: f32 = ${f32(FRUSTUM_SLACK)};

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
  p.color = exp(param3(b + ${P_COLOR}u)) * fade;
  let opacityRaw = sigmoid(params[b + ${P_OPACITY}u]);
  p.opacity = opacityRaw;
  if (z < NEAR_Z || opacityRaw < ALPHA_MIN) { return p; }

  let s = exp(param3(b + ${P_SCALE}u));
  let q = vec4f(params[b + ${P_QUAT}u], param3(b + ${P_QUAT + 1}u));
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
    ch = min(u32(max(params[g * PARAM_STRIDE + ${P_CHANNEL}u], 0.0)), ${MAX_SPLAT_CHANNELS - 1}u);
    let tint = camera.channelTint[ch];
    if (camera.channelMode == 1u) {
      // Opacity scales the channel's extinction, as in volume rendering:
      // each Gaussian keeps its colour and lets through T^a of the light.
      p.color *= tint.rgb;
      p.opacity = 1.0 - pow(1.0 - p.opacity, tint.a);
    } else {
      p.color *= tint.rgb * tint.a;
    }
    p.visible = p.visible && tint.a > 0.0 && p.opacity >= ALPHA_MIN;
  }
  let o = g * ${PROJ_VEC4S}u;
  // Zero half-extents mark a culled Gaussian.
  projected[o] = vec4f(p.uv, select(vec2f(0.0), p.extentXY, p.visible));
  projected[o + 1u] = vec4f(p.conic, p.opacity);
  projected[o + 2u] = vec4f(p.color, f32(ch));
  // Positive floats sort correctly as u32; culled Gaussians go last.
  depthKeys[g] = select(0xffffffffu, bitcast<u32>(p.depth), p.visible);
  depthIdx[g] = g;
}
`;
  const TILES_WGSL = `
${CAMERA_WGSL}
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
  let fp = projected[depthIdx[k] * ${PROJ_VEC4S}u];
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
  let fp = projected[g * ${PROJ_VEC4S}u];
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
`;
  const RANGES_WGSL = `
${CAMERA_WGSL}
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
`;
  const RASTERIZE_WGSL = `
${CAMERA_WGSL}
@group(0) @binding(1) var<storage, read> projected: array<vec4f>;
@group(0) @binding(2) var<storage, read> isectVals: array<u32>;
@group(0) @binding(3) var<storage, read> tileRanges: array<u32>;
@group(0) @binding(4) var<storage, read_write> image: array<vec4f>;

override additive: bool = false;

const ALPHA_MIN: f32 = ${f32(ALPHA_MIN)};
const ALPHA_MAX: f32 = ${f32(ALPHA_MAX)};
const T_MIN: f32 = ${f32(T_MIN)};

var<workgroup> shUv: array<vec2f, 256>;
var<workgroup> shConicO: array<vec4f, 256>;
/** rgb + channel */
var<workgroup> shColor: array<vec4f, 256>;
var<workgroup> shRange: vec2u;
var<workgroup> doneCount: atomic<u32>;
var<workgroup> doneFlag: u32;

@compute @workgroup_size(${TILE}, ${TILE})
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
  var Tch = array<f32, ${MAX_SPLAT_CHANNELS}>(${Array(MAX_SPLAT_CHANNELS).fill("1.0").join(", ")});
  var C = vec3f(0.0);
  var done = !inside;
  if (done) { atomicAdd(&doneCount, 1u); }

  for (var batch = range.x; batch < range.y; batch += 256u) {
    workgroupBarrier();
    if (lid == 0u) { doneFlag = atomicLoad(&doneCount); }
    let i = batch + lid;
    if (i < range.y) {
      let o = isectVals[i] * ${PROJ_VEC4S}u;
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
      for (var k = 0u; k < ${MAX_SPLAT_CHANNELS}u; k++) { T *= Tch[k]; }
    }
    image[px.y * camera.width + px.x] = vec4f(C, 1.0 - T);
  }
}
`;
  const kernelCache = /* @__PURE__ */ new WeakMap();
  const CAPACITY_CHECK_MS = 500;
  function rasterKernels(device) {
    let k = kernelCache.get(device);
    if (k) return k;
    const tileBindings = [
      "uniform",
      "read-only-storage",
      "read-only-storage",
      "storage",
      "storage",
      "storage"
    ];
    const rangeBindings = [
      "uniform",
      "read-only-storage",
      "read-only-storage",
      "storage",
      "storage"
    ];
    const rasterBindings = [
      "uniform",
      "read-only-storage",
      "read-only-storage",
      "read-only-storage",
      "storage"
    ];
    k = {
      project: createKernel(device, "splat:project", PROJECT_WGSL, "project", [
        "uniform",
        "read-only-storage",
        "storage",
        "storage",
        "storage"
      ]),
      countTiles: createKernel(device, "splat:count", TILES_WGSL, "countTiles", tileBindings),
      emit: createKernel(device, "splat:emit", TILES_WGSL, "emitIntersections", tileBindings),
      rangesSetup: createKernel(device, "splat:ranges-setup", RANGES_WGSL, "rangesSetup", rangeBindings),
      ranges: createKernel(device, "splat:ranges", RANGES_WGSL, "tileRangesKernel", rangeBindings),
      rasterize: createKernel(device, "splat:rasterize", RASTERIZE_WGSL, "rasterize", rasterBindings),
      rasterizeAdd: createKernel(device, "splat:rasterize-add", RASTERIZE_WGSL, "rasterize", rasterBindings, {
        additive: 1
      })
    };
    kernelCache.set(device, k);
    return k;
  }
  function bitsFor(n) {
    return Math.max(1, Math.ceil(Math.log2(Math.max(2, n))));
  }
  class SplatRasterizer {
    constructor(device) {
      this.gaussianCapacity = 0;
      this.count = 0;
      this.countWritten = -1;
      this.params = null;
      this.isectCapacity = 0;
      this.width = 0;
      this.height = 0;
      this.tilesX = 0;
      this.tilesY = 0;
      this.cameraF32 = new Float32Array(CAMERA_UNIFORM_SIZE / 4);
      this.cameraU32 = new Uint32Array(this.cameraF32.buffer);
      this.groups = null;
      this.mipFilter = true;
      this.channelMode = 0;
      this.channelTint = new Float32Array(MAX_SPLAT_CHANNELS * 4).fill(1);
      this.depthCue = NO_DEPTH_CUE;
      this.lastCapacityCheck = 0;
      this.perfKeys = null;
      this.device = device;
      this.k = rasterKernels(device);
      this.camera = createBuffer(device, "splat:camera", CAMERA_UNIFORM_SIZE, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST);
      this.dummy = createBuffer(device, "splat:dummy", 16, STORAGE_RW);
      this.rangesIndirect = createBuffer(device, "splat:ranges-indirect", 12, GPUBufferUsage.STORAGE | GPUBufferUsage.INDIRECT);
      this.totalReadback = createBuffer(device, "splat:isect-total", 4, READBACK);
    }
    get gaussianCount() {
      return this.count;
    }
    setGaussians(params, count) {
      if (params !== this.params) this.groups = null;
      this.params = params;
      this.count = count;
      if (count > this.gaussianCapacity) {
        this.allocGaussians(Math.max(count, 1024));
      }
      this.ensureIsectCapacity(Math.max(1 << 20, count * 8));
    }
    resize(width, height) {
      var _a2, _b2;
      if (width === this.width && height === this.height) return;
      this.width = width;
      this.height = height;
      this.tilesX = Math.ceil(width / TILE);
      this.tilesY = Math.ceil(height / TILE);
      (_a2 = this.image) == null ? void 0 : _a2.destroy();
      (_b2 = this.tileRanges) == null ? void 0 : _b2.destroy();
      this.image = createBuffer(this.device, "splat:image", width * height * 16, STORAGE_RW);
      this.tileRanges = createBuffer(this.device, "splat:tile-ranges", this.tilesX * this.tilesY * 8, STORAGE_RW);
      this.groups = null;
    }
    allocGaussians(capacity) {
      var _a2, _b2;
      this.groups = null;
      this.gaussianCapacity = capacity;
      for (const b of [
        this.projected,
        this.depthKeys,
        this.depthIdx,
        this.offsets,
        this.countBuf
      ]) b == null ? void 0 : b.destroy();
      (_a2 = this.depthSort) == null ? void 0 : _a2.destroy();
      (_b2 = this.scan) == null ? void 0 : _b2.destroy();
      const d = this.device;
      this.projected = createBuffer(d, "splat:projected", capacity * PROJ_VEC4S * 16, STORAGE_RW);
      this.depthKeys = createBuffer(d, "splat:depth-keys", capacity * 4, STORAGE_RW);
      this.depthIdx = createBuffer(d, "splat:depth-idx", capacity * 4, STORAGE_RW);
      this.offsets = createBuffer(d, "splat:offsets", (capacity + 1) * 4, STORAGE_RW);
      this.countBuf = createBuffer(d, "splat:count", 16, STORAGE_RW);
      this.countWritten = -1;
      this.depthSort = new GpuRadixSort(d, capacity);
      this.scan = new GpuScan(d, capacity + 1);
    }
    ensureIsectCapacity(capacity) {
      var _a2, _b2, _c2;
      if (capacity <= this.isectCapacity) return;
      this.isectCapacity = capacity;
      (_a2 = this.isectKeys) == null ? void 0 : _a2.destroy();
      (_b2 = this.isectVals) == null ? void 0 : _b2.destroy();
      (_c2 = this.isectSort) == null ? void 0 : _c2.destroy();
      this.isectKeys = createBuffer(this.device, "splat:isect-keys", capacity * 4, STORAGE_RW);
      this.isectVals = createBuffer(this.device, "splat:isect-vals", capacity * 4, STORAGE_RW);
      this.isectSort = new GpuRadixSort(this.device, capacity);
      this.groups = null;
    }
    writeCamera(cam) {
      const f = this.cameraF32;
      const u = this.cameraU32;
      for (let i = 0; i < 16; i++) f[i] = cam.view[i];
      f[16] = cam.fx;
      f[17] = cam.fy;
      f[18] = cam.cx;
      f[19] = cam.cy;
      u[20] = this.width;
      u[21] = this.height;
      u[22] = this.tilesX;
      u[23] = this.tilesY;
      u[24] = this.count;
      u[25] = this.isectCapacity;
      u[26] = this.mipFilter ? 1 : 0;
      u[27] = this.channelMode;
      f.set(this.channelTint, 28);
      f[28 + MAX_SPLAT_CHANNELS * 4] = this.depthCue.near;
      f[29 + MAX_SPLAT_CHANNELS * 4] = this.depthCue.scale;
      this.device.queue.writeBuffer(this.camera, 0, f);
      if (this.countWritten !== this.count) {
        this.device.queue.writeBuffer(this.countBuf, 0, new Uint32Array([
          this.count,
          this.count + 1
        ]));
        this.countWritten = this.count;
      }
    }
    bindGroups() {
      if (this.groups) return this.groups;
      const d = this.device;
      const k = this.k;
      if (!this.params) throw new Error("SplatRasterizer: no Gaussians set");
      const tiles = [
        this.camera,
        this.projected,
        this.depthIdx,
        this.offsets,
        this.isectKeys,
        this.isectVals
      ];
      const ranges = [
        this.camera,
        this.offsets,
        this.isectKeys,
        this.tileRanges
      ];
      const raster = [
        this.camera,
        this.projected,
        this.isectVals,
        this.tileRanges,
        this.image
      ];
      this.groups = {
        project: bindGroup(d, k.project, [
          this.camera,
          this.params,
          this.projected,
          this.depthKeys,
          this.depthIdx
        ]),
        countTiles: bindGroup(d, k.countTiles, tiles),
        emit: bindGroup(d, k.emit, tiles),
        rangesSetup: bindGroup(d, k.rangesSetup, [
          ...ranges,
          this.rangesIndirect
        ]),
        ranges: bindGroup(d, k.ranges, [
          ...ranges,
          this.dummy
        ]),
        rasterize: bindGroup(d, k.rasterize, raster),
        rasterizeAdd: bindGroup(d, k.rasterizeAdd, raster)
      };
      return this.groups;
    }
    encodeForward(encoder, cam, timer2) {
      if (!this.params || this.width === 0) return;
      this.writeCamera(cam);
      const g = this.bindGroups();
      const k = this.k;
      const n = this.count;
      encoder.clearBuffer(this.tileRanges);
      if (n === 0) {
        encoder.clearBuffer(this.image);
        return;
      }
      let shared = null;
      const stage = (name, run) => {
        if (!timer2) {
          shared ?? (shared = encoder.beginComputePass({
            label: "splat:forward"
          }));
          run(shared);
          return;
        }
        const pass = encoder.beginComputePass({
          label: `splat:${name}`,
          timestampWrites: timer2.stage(name)
        });
        run(pass);
        pass.end();
      };
      stage("project", (pass) => dispatch1d(pass, k.project, g.project, Math.ceil(n / 256)));
      stage("depth sort", (pass) => this.depthSort.encode(pass, this.depthKeys, this.depthIdx, {
        buffer: this.countBuf,
        index: 0
      }, 32));
      stage("tile counts", (pass) => {
        dispatch1d(pass, k.countTiles, g.countTiles, Math.ceil((n + 1) / 256));
        this.scan.encode(pass, this.offsets, {
          buffer: this.countBuf,
          index: 1
        });
      });
      stage("emit", (pass) => dispatch1d(pass, k.emit, g.emit, Math.ceil(n / 256)));
      stage("tile sort", (pass) => this.isectSort.encode(pass, this.isectKeys, this.isectVals, {
        buffer: this.offsets,
        index: n
      }, bitsFor(this.tilesX * this.tilesY)));
      stage("tile ranges", (pass) => {
        pass.setPipeline(k.rangesSetup.pipeline);
        pass.setBindGroup(0, g.rangesSetup);
        pass.dispatchWorkgroups(1);
        pass.setPipeline(k.ranges.pipeline);
        pass.setBindGroup(0, g.ranges);
        pass.dispatchWorkgroupsIndirect(this.rangesIndirect, 0);
      });
      stage("rasterize", (pass) => {
        const additive = this.channelMode === 2;
        pass.setPipeline((additive ? k.rasterizeAdd : k.rasterize).pipeline);
        pass.setBindGroup(0, additive ? g.rasterizeAdd : g.rasterize);
        pass.dispatchWorkgroups(this.tilesX, this.tilesY, 1);
      });
      shared == null ? void 0 : shared.end();
    }
    copyIntersectionTotal(encoder, dst, dstOffset) {
      encoder.copyBufferToBuffer(this.offsets, this.count * 4, dst, dstOffset, 4);
    }
    checkCapacity() {
      const buf = this.totalReadback;
      if (this.count === 0 || buf.mapState !== "unmapped") return;
      const now = performance.now();
      if (now - this.lastCapacityCheck < CAPACITY_CHECK_MS) return;
      this.lastCapacityCheck = now;
      const enc = this.device.createCommandEncoder();
      this.copyIntersectionTotal(enc, buf, 0);
      this.device.queue.submit([
        enc.finish()
      ]);
      withMapped(buf, (d) => new Uint32Array(d, 0, 1)[0]).then((m) => {
        if (perfOn) perfValue("splat tile intersections", m);
        if (m > this.isectCapacity * 0.85) {
          this.ensureIsectCapacity(Math.ceil(m * 1.5));
        }
      }).catch(() => {
      });
      if (perfOn) this.perfVisible();
    }
    perfVisible() {
      const n = this.count;
      let buf = this.perfKeys;
      if (buf && buf.mapState !== "unmapped") return;
      if (!buf || buf.size < n * 4) {
        buf == null ? void 0 : buf.destroy();
        buf = createBuffer(this.device, "perf:depth-keys", n * 4, READBACK);
        this.perfKeys = buf;
      }
      const enc = this.device.createCommandEncoder();
      enc.copyBufferToBuffer(this.depthKeys, 0, buf, 0, n * 4);
      this.device.queue.submit([
        enc.finish()
      ]);
      withMapped(buf, (d) => {
        const keys = new Uint32Array(d, 0, n);
        let lo = 0;
        let hi = n;
        while (lo < hi) {
          const mid = lo + hi >>> 1;
          if (keys[mid] === 4294967295) hi = mid;
          else lo = mid + 1;
        }
        return lo;
      }).then((visible) => {
        perfValue("splat Gaussians", n);
        perfValue("splat Gaussians visible", visible);
      }).catch(() => {
      });
    }
    async intersectionTotal() {
      const buf = await readBuffer(this.device, this.offsets, this.count * 4, 4);
      return new Uint32Array(buf)[0] ?? 0;
    }
    reserveIntersections(m) {
      if (m <= this.isectCapacity) return false;
      this.ensureIsectCapacity(Math.ceil(m * 1.3));
      return true;
    }
    destroy() {
      var _a2, _b2, _c2;
      for (const b of [
        this.projected,
        this.depthKeys,
        this.depthIdx,
        this.offsets,
        this.countBuf,
        this.isectKeys,
        this.isectVals,
        this.image,
        this.tileRanges,
        this.camera,
        this.rangesIndirect,
        this.dummy,
        this.totalReadback,
        this.perfKeys
      ]) b == null ? void 0 : b.destroy();
      (_a2 = this.depthSort) == null ? void 0 : _a2.destroy();
      (_b2 = this.isectSort) == null ? void 0 : _b2.destroy();
      (_c2 = this.scan) == null ? void 0 : _c2.destroy();
    }
  }
  const MAX_STAGES = 12;
  class GpuStageTimer {
    constructor(device, prefix) {
      this.prefix = prefix;
      this.names = [];
      this.busy = false;
      this.querySet = device.createQuerySet({
        type: "timestamp",
        count: MAX_STAGES * 2
      });
      this.resolved = device.createBuffer({
        label: "perf:timestamps",
        size: MAX_STAGES * 16,
        usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC
      });
      this.readback = device.createBuffer({
        label: "perf:timestamps-read",
        size: MAX_STAGES * 16,
        usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST
      });
    }
    static supported(device) {
      return device.features.has("timestamp-query");
    }
    begin() {
      if (this.busy) return false;
      this.busy = true;
      this.names = [];
      return true;
    }
    stage(name) {
      const i = Math.min(this.names.length, MAX_STAGES - 1);
      this.names[i] = name;
      return {
        querySet: this.querySet,
        beginningOfPassWriteIndex: 2 * i,
        endOfPassWriteIndex: 2 * i + 1
      };
    }
    end(encoder) {
      const n = this.names.length * 2;
      if (n === 0) return;
      encoder.resolveQuerySet(this.querySet, 0, n, this.resolved, 0);
      encoder.copyBufferToBuffer(this.resolved, 0, this.readback, 0, n * 8);
    }
    read() {
      const names = this.names;
      if (names.length === 0) {
        this.busy = false;
        return;
      }
      this.readback.mapAsync(GPUMapMode.READ).then(() => {
        const t = new BigUint64Array(this.readback.getMappedRange(), 0, names.length * 2);
        let total = 0;
        names.forEach((name, i) => {
          const ms2 = Number(t[2 * i + 1] - t[2 * i]) / 1e6;
          total += ms2;
          perfSample(`${this.prefix} ${name}`, ms2);
        });
        perfSample(`${this.prefix} all stages`, total);
        this.readback.unmap();
      }).catch(() => {
      }).finally(() => {
        this.busy = false;
      });
    }
    destroy() {
      this.querySet.destroy();
      this.resolved.destroy();
      this.readback.destroy();
    }
  }
  const COMPOSITE_WGSL = `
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
`;
  function splatCameraFor(camera, width, height) {
    return intrinsicsFor(Float32Array.from(camera.getViewMatrix()), width, height);
  }
  class SplatLayer {
    constructor(device, format) {
      this.device = device;
      this.ownParams = null;
      this.bindGroup = null;
      this.boundImage = null;
      this.count = 0;
      this.uniformData = new ArrayBuffer(32);
      this.cloud = null;
      this.version = 0;
      this.rasterizer = new SplatRasterizer(device);
      const module = device.createShaderModule({
        label: "splat:composite",
        code: COMPOSITE_WGSL
      });
      this.pipeline = device.createRenderPipeline({
        label: "splat:composite",
        layout: "auto",
        vertex: {
          module,
          entryPoint: "vs"
        },
        fragment: {
          module,
          entryPoint: "fs",
          targets: [
            {
              format
            }
          ]
        },
        primitive: {
          topology: "triangle-list"
        }
      });
      this.uniform = createBuffer(device, "splat:composite-params", 32, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST);
      this.timer = perfOn && GpuStageTimer.supported(device) ? new GpuStageTimer(device, "splat GPU:") : null;
    }
    get paramsBuffer() {
      return this.ownParams;
    }
    get gaussianCount() {
      return this.count;
    }
    setCloud(cloud) {
      var _a2;
      this.cloud = cloud;
      (_a2 = this.ownParams) == null ? void 0 : _a2.destroy();
      this.ownParams = null;
      if (!cloud || cloud.count === 0) {
        this.count = 0;
        this.version++;
        return;
      }
      const bytes = cloud.count * PARAM_STRIDE * 4;
      const t0 = perfOn ? performance.now() : 0;
      this.ownParams = createBuffer(this.device, "splat:layer-params", bytes, STORAGE_RW);
      this.device.queue.writeBuffer(this.ownParams, 0, cloud.params.buffer, cloud.params.byteOffset, bytes);
      if (perfOn) {
        perfEvent(`splat cloud set: ${cloud.count.toLocaleString()} Gaussians, ${(bytes / 2 ** 20).toFixed(0)} MB, upload ${ms(performance.now() - t0)} CPU`);
      }
      this.count = cloud.count;
      this.rasterizer.mipFilter = cloud.antialiased ?? false;
      this.rasterizer.channelMode = cloud.channelComposite === "add" ? 2 : cloud.channelComposite === "over" ? 1 : 0;
      this.rasterizer.setGaussians(this.ownParams, cloud.count);
      this.version++;
    }
    render(target, camera, width, height, opts) {
      var _a2;
      const r = this.rasterizer;
      r.resize(width, height);
      r.depthCue = opts.depthCue ?? NO_DEPTH_CUE;
      if (opts.channelColors) {
        const t = r.channelTint;
        for (let i = 0; i < t.length; i++) t[i] = opts.channelColors[i] ?? 0;
      }
      const encoder = this.device.createCommandEncoder({
        label: "splat:frame"
      });
      const timer2 = this.count > 0 && ((_a2 = this.timer) == null ? void 0 : _a2.begin()) ? this.timer : null;
      if (this.count > 0) {
        r.encodeForward(encoder, splatCameraFor(camera, width, height), timer2 ?? void 0);
      } else {
        encoder.clearBuffer(r.image);
      }
      const u = this.uniformData;
      const ui = new Uint32Array(u);
      const uf = new Float32Array(u);
      ui[0] = width;
      ui[1] = height;
      uf[2] = opts.splitX ?? 0;
      uf[4] = opts.background[0] ?? 0;
      uf[5] = opts.background[1] ?? 0;
      uf[6] = opts.background[2] ?? 0;
      uf[7] = 1;
      this.device.queue.writeBuffer(this.uniform, 0, u);
      if (!this.bindGroup || this.boundImage !== r.image) {
        this.bindGroup = this.device.createBindGroup({
          layout: this.pipeline.getBindGroupLayout(0),
          entries: [
            {
              binding: 0,
              resource: {
                buffer: this.uniform
              }
            },
            {
              binding: 1,
              resource: {
                buffer: r.image
              }
            }
          ]
        });
        this.boundImage = r.image;
      }
      const pass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: target,
            loadOp: opts.clear === false ? "load" : "clear",
            clearValue: [
              0,
              0,
              0,
              1
            ],
            storeOp: "store"
          }
        ]
      });
      pass.setPipeline(this.pipeline);
      pass.setBindGroup(0, this.bindGroup);
      pass.draw(3);
      pass.end();
      timer2 == null ? void 0 : timer2.end(encoder);
      this.device.queue.submit([
        encoder.finish()
      ]);
      timer2 == null ? void 0 : timer2.read();
      if (this.count > 0) r.checkCapacity();
    }
    destroy() {
      var _a2, _b2;
      (_a2 = this.timer) == null ? void 0 : _a2.destroy();
      (_b2 = this.ownParams) == null ? void 0 : _b2.destroy();
      this.uniform.destroy();
      this.rasterizer.destroy();
    }
  }
  function wrapConstructor(OriginalConstructor, modifier) {
    return class extends OriginalConstructor {
      constructor(...args) {
        super(...args);
        modifier(this);
      }
    };
  }
  const ZeroArray = wrapConstructor(Array, (a) => a.fill(0));
  let EPSILON = 1e-6;
  function getAPIImpl$5(Ctor) {
    function create(x = 0, y = 0) {
      const newDst = new Ctor(2);
      if (x !== void 0) {
        newDst[0] = x;
        if (y !== void 0) {
          newDst[1] = y;
        }
      }
      return newDst;
    }
    const fromValues = create;
    function set(x, y, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = x;
      newDst[1] = y;
      return newDst;
    }
    function ceil(v, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = Math.ceil(v[0]);
      newDst[1] = Math.ceil(v[1]);
      return newDst;
    }
    function floor(v, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = Math.floor(v[0]);
      newDst[1] = Math.floor(v[1]);
      return newDst;
    }
    function round(v, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = Math.round(v[0]);
      newDst[1] = Math.round(v[1]);
      return newDst;
    }
    function clamp(v, min2 = 0, max2 = 1, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = Math.min(max2, Math.max(min2, v[0]));
      newDst[1] = Math.min(max2, Math.max(min2, v[1]));
      return newDst;
    }
    function add(a, b, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = a[0] + b[0];
      newDst[1] = a[1] + b[1];
      return newDst;
    }
    function addScaled(a, b, scale2, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = a[0] + b[0] * scale2;
      newDst[1] = a[1] + b[1] * scale2;
      return newDst;
    }
    function angle(a, b) {
      const ax = a[0];
      const ay = a[1];
      const bx = b[0];
      const by = b[1];
      const mag1 = Math.sqrt(ax * ax + ay * ay);
      const mag2 = Math.sqrt(bx * bx + by * by);
      const mag = mag1 * mag2;
      const cosine = mag && dot(a, b) / mag;
      return Math.acos(cosine);
    }
    function subtract(a, b, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = a[0] - b[0];
      newDst[1] = a[1] - b[1];
      return newDst;
    }
    const sub = subtract;
    function equalsApproximately(a, b) {
      return Math.abs(a[0] - b[0]) < EPSILON && Math.abs(a[1] - b[1]) < EPSILON;
    }
    function equals(a, b) {
      return a[0] === b[0] && a[1] === b[1];
    }
    function lerp(a, b, t, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = a[0] + t * (b[0] - a[0]);
      newDst[1] = a[1] + t * (b[1] - a[1]);
      return newDst;
    }
    function lerpV(a, b, t, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = a[0] + t[0] * (b[0] - a[0]);
      newDst[1] = a[1] + t[1] * (b[1] - a[1]);
      return newDst;
    }
    function max(a, b, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = Math.max(a[0], b[0]);
      newDst[1] = Math.max(a[1], b[1]);
      return newDst;
    }
    function min(a, b, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = Math.min(a[0], b[0]);
      newDst[1] = Math.min(a[1], b[1]);
      return newDst;
    }
    function mulScalar(v, k, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = v[0] * k;
      newDst[1] = v[1] * k;
      return newDst;
    }
    const scale = mulScalar;
    function divScalar(v, k, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = v[0] / k;
      newDst[1] = v[1] / k;
      return newDst;
    }
    function inverse(v, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = 1 / v[0];
      newDst[1] = 1 / v[1];
      return newDst;
    }
    const invert = inverse;
    function cross(a, b, dst) {
      const newDst = dst ?? new Ctor(3);
      const z = a[0] * b[1] - a[1] * b[0];
      newDst[0] = 0;
      newDst[1] = 0;
      newDst[2] = z;
      return newDst;
    }
    function dot(a, b) {
      return a[0] * b[0] + a[1] * b[1];
    }
    function length(v) {
      const v0 = v[0];
      const v1 = v[1];
      return Math.sqrt(v0 * v0 + v1 * v1);
    }
    const len = length;
    function lengthSq(v) {
      const v0 = v[0];
      const v1 = v[1];
      return v0 * v0 + v1 * v1;
    }
    const lenSq = lengthSq;
    function distance(a, b) {
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      return Math.sqrt(dx * dx + dy * dy);
    }
    const dist = distance;
    function distanceSq(a, b) {
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      return dx * dx + dy * dy;
    }
    const distSq = distanceSq;
    function normalize(v, dst) {
      const newDst = dst ?? new Ctor(2);
      const v0 = v[0];
      const v1 = v[1];
      const lenSq2 = v0 * v0 + v1 * v1;
      const scale2 = lenSq2 > 0 ? 1 / Math.sqrt(lenSq2) : 1;
      newDst[0] = v0 * scale2;
      newDst[1] = v1 * scale2;
      return newDst;
    }
    function negate(v, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = -v[0];
      newDst[1] = -v[1];
      return newDst;
    }
    function copy(v, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = v[0];
      newDst[1] = v[1];
      return newDst;
    }
    const clone = copy;
    function multiply(a, b, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = a[0] * b[0];
      newDst[1] = a[1] * b[1];
      return newDst;
    }
    const mul = multiply;
    function divide(a, b, dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = a[0] / b[0];
      newDst[1] = a[1] / b[1];
      return newDst;
    }
    const div = divide;
    function random(scale2 = 1, dst) {
      const newDst = dst ?? new Ctor(2);
      const angle2 = Math.random() * 2 * Math.PI;
      newDst[0] = Math.cos(angle2) * scale2;
      newDst[1] = Math.sin(angle2) * scale2;
      return newDst;
    }
    function zero(dst) {
      const newDst = dst ?? new Ctor(2);
      newDst[0] = 0;
      newDst[1] = 0;
      return newDst;
    }
    function transformMat4(v, m, dst) {
      const newDst = dst ?? new Ctor(2);
      const x = v[0];
      const y = v[1];
      newDst[0] = x * m[0] + y * m[4] + m[12];
      newDst[1] = x * m[1] + y * m[5] + m[13];
      return newDst;
    }
    function transformMat3(v, m, dst) {
      const newDst = dst ?? new Ctor(2);
      const x = v[0];
      const y = v[1];
      newDst[0] = m[0] * x + m[4] * y + m[8];
      newDst[1] = m[1] * x + m[5] * y + m[9];
      return newDst;
    }
    function rotate(a, b, rad, dst) {
      const newDst = dst ?? new Ctor(2);
      const p0 = a[0] - b[0];
      const p1 = a[1] - b[1];
      const sinC = Math.sin(rad);
      const cosC = Math.cos(rad);
      newDst[0] = p0 * cosC - p1 * sinC + b[0];
      newDst[1] = p0 * sinC + p1 * cosC + b[1];
      return newDst;
    }
    function setLength(a, len2, dst) {
      const newDst = dst ?? new Ctor(2);
      normalize(a, newDst);
      return mulScalar(newDst, len2, newDst);
    }
    function truncate(a, maxLen, dst) {
      const newDst = dst ?? new Ctor(2);
      if (length(a) > maxLen) {
        return setLength(a, maxLen, newDst);
      }
      return copy(a, newDst);
    }
    function midpoint(a, b, dst) {
      const newDst = dst ?? new Ctor(2);
      return lerp(a, b, 0.5, newDst);
    }
    return {
      create,
      fromValues,
      set,
      ceil,
      floor,
      round,
      clamp,
      add,
      addScaled,
      angle,
      subtract,
      sub,
      equalsApproximately,
      equals,
      lerp,
      lerpV,
      max,
      min,
      mulScalar,
      scale,
      divScalar,
      inverse,
      invert,
      cross,
      dot,
      length,
      len,
      lengthSq,
      lenSq,
      distance,
      dist,
      distanceSq,
      distSq,
      normalize,
      negate,
      copy,
      clone,
      multiply,
      mul,
      divide,
      div,
      random,
      zero,
      transformMat4,
      transformMat3,
      rotate,
      setLength,
      truncate,
      midpoint
    };
  }
  const cache$5 = /* @__PURE__ */ new Map();
  function getAPI$5(Ctor) {
    let api = cache$5.get(Ctor);
    if (!api) {
      api = getAPIImpl$5(Ctor);
      cache$5.set(Ctor, api);
    }
    return api;
  }
  function getAPIImpl$4(Ctor) {
    function create(x, y, z) {
      const newDst = new Ctor(3);
      if (x !== void 0) {
        newDst[0] = x;
        if (y !== void 0) {
          newDst[1] = y;
          if (z !== void 0) {
            newDst[2] = z;
          }
        }
      }
      return newDst;
    }
    const fromValues = create;
    function set(x, y, z, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = x;
      newDst[1] = y;
      newDst[2] = z;
      return newDst;
    }
    function ceil(v, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = Math.ceil(v[0]);
      newDst[1] = Math.ceil(v[1]);
      newDst[2] = Math.ceil(v[2]);
      return newDst;
    }
    function floor(v, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = Math.floor(v[0]);
      newDst[1] = Math.floor(v[1]);
      newDst[2] = Math.floor(v[2]);
      return newDst;
    }
    function round(v, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = Math.round(v[0]);
      newDst[1] = Math.round(v[1]);
      newDst[2] = Math.round(v[2]);
      return newDst;
    }
    function clamp(v, min2 = 0, max2 = 1, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = Math.min(max2, Math.max(min2, v[0]));
      newDst[1] = Math.min(max2, Math.max(min2, v[1]));
      newDst[2] = Math.min(max2, Math.max(min2, v[2]));
      return newDst;
    }
    function add(a, b, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = a[0] + b[0];
      newDst[1] = a[1] + b[1];
      newDst[2] = a[2] + b[2];
      return newDst;
    }
    function addScaled(a, b, scale2, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = a[0] + b[0] * scale2;
      newDst[1] = a[1] + b[1] * scale2;
      newDst[2] = a[2] + b[2] * scale2;
      return newDst;
    }
    function angle(a, b) {
      const ax = a[0];
      const ay = a[1];
      const az = a[2];
      const bx = b[0];
      const by = b[1];
      const bz = b[2];
      const mag1 = Math.sqrt(ax * ax + ay * ay + az * az);
      const mag2 = Math.sqrt(bx * bx + by * by + bz * bz);
      const mag = mag1 * mag2;
      const cosine = mag && dot(a, b) / mag;
      return Math.acos(cosine);
    }
    function subtract(a, b, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = a[0] - b[0];
      newDst[1] = a[1] - b[1];
      newDst[2] = a[2] - b[2];
      return newDst;
    }
    const sub = subtract;
    function equalsApproximately(a, b) {
      return Math.abs(a[0] - b[0]) < EPSILON && Math.abs(a[1] - b[1]) < EPSILON && Math.abs(a[2] - b[2]) < EPSILON;
    }
    function equals(a, b) {
      return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
    }
    function lerp(a, b, t, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = a[0] + t * (b[0] - a[0]);
      newDst[1] = a[1] + t * (b[1] - a[1]);
      newDst[2] = a[2] + t * (b[2] - a[2]);
      return newDst;
    }
    function lerpV(a, b, t, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = a[0] + t[0] * (b[0] - a[0]);
      newDst[1] = a[1] + t[1] * (b[1] - a[1]);
      newDst[2] = a[2] + t[2] * (b[2] - a[2]);
      return newDst;
    }
    function max(a, b, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = Math.max(a[0], b[0]);
      newDst[1] = Math.max(a[1], b[1]);
      newDst[2] = Math.max(a[2], b[2]);
      return newDst;
    }
    function min(a, b, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = Math.min(a[0], b[0]);
      newDst[1] = Math.min(a[1], b[1]);
      newDst[2] = Math.min(a[2], b[2]);
      return newDst;
    }
    function mulScalar(v, k, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = v[0] * k;
      newDst[1] = v[1] * k;
      newDst[2] = v[2] * k;
      return newDst;
    }
    const scale = mulScalar;
    function divScalar(v, k, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = v[0] / k;
      newDst[1] = v[1] / k;
      newDst[2] = v[2] / k;
      return newDst;
    }
    function inverse(v, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = 1 / v[0];
      newDst[1] = 1 / v[1];
      newDst[2] = 1 / v[2];
      return newDst;
    }
    const invert = inverse;
    function cross(a, b, dst) {
      const newDst = dst ?? new Ctor(3);
      const t1 = a[2] * b[0] - a[0] * b[2];
      const t2 = a[0] * b[1] - a[1] * b[0];
      newDst[0] = a[1] * b[2] - a[2] * b[1];
      newDst[1] = t1;
      newDst[2] = t2;
      return newDst;
    }
    function dot(a, b) {
      return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    }
    function length(v) {
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      return Math.sqrt(v0 * v0 + v1 * v1 + v2 * v2);
    }
    const len = length;
    function lengthSq(v) {
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      return v0 * v0 + v1 * v1 + v2 * v2;
    }
    const lenSq = lengthSq;
    function distance(a, b) {
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      const dz = a[2] - b[2];
      return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }
    const dist = distance;
    function distanceSq(a, b) {
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      const dz = a[2] - b[2];
      return dx * dx + dy * dy + dz * dz;
    }
    const distSq = distanceSq;
    function normalize(v, dst) {
      const newDst = dst ?? new Ctor(3);
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      const lenSq2 = v0 * v0 + v1 * v1 + v2 * v2;
      const scale2 = lenSq2 > 0 ? 1 / Math.sqrt(lenSq2) : 1;
      newDst[0] = v0 * scale2;
      newDst[1] = v1 * scale2;
      newDst[2] = v2 * scale2;
      return newDst;
    }
    function negate(v, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = -v[0];
      newDst[1] = -v[1];
      newDst[2] = -v[2];
      return newDst;
    }
    function copy(v, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = v[0];
      newDst[1] = v[1];
      newDst[2] = v[2];
      return newDst;
    }
    const clone = copy;
    function multiply(a, b, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = a[0] * b[0];
      newDst[1] = a[1] * b[1];
      newDst[2] = a[2] * b[2];
      return newDst;
    }
    const mul = multiply;
    function divide(a, b, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = a[0] / b[0];
      newDst[1] = a[1] / b[1];
      newDst[2] = a[2] / b[2];
      return newDst;
    }
    const div = divide;
    function random(scale2 = 1, dst) {
      const newDst = dst ?? new Ctor(3);
      const angle2 = Math.random() * 2 * Math.PI;
      const z = Math.random() * 2 - 1;
      const zScale = Math.sqrt(1 - z * z) * scale2;
      newDst[0] = Math.cos(angle2) * zScale;
      newDst[1] = Math.sin(angle2) * zScale;
      newDst[2] = z * scale2;
      return newDst;
    }
    function zero(dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = 0;
      newDst[1] = 0;
      newDst[2] = 0;
      return newDst;
    }
    function transformMat4(v, m, dst) {
      const newDst = dst ?? new Ctor(3);
      const x = v[0];
      const y = v[1];
      const z = v[2];
      const w = m[3] * x + m[7] * y + m[11] * z + m[15] || 1;
      newDst[0] = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
      newDst[1] = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
      newDst[2] = (m[2] * x + m[6] * y + m[10] * z + m[14]) / w;
      return newDst;
    }
    function transformMat4Upper3x3(v, m, dst) {
      const newDst = dst ?? new Ctor(3);
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      newDst[0] = v0 * m[0 * 4 + 0] + v1 * m[1 * 4 + 0] + v2 * m[2 * 4 + 0];
      newDst[1] = v0 * m[0 * 4 + 1] + v1 * m[1 * 4 + 1] + v2 * m[2 * 4 + 1];
      newDst[2] = v0 * m[0 * 4 + 2] + v1 * m[1 * 4 + 2] + v2 * m[2 * 4 + 2];
      return newDst;
    }
    function transformMat3(v, m, dst) {
      const newDst = dst ?? new Ctor(3);
      const x = v[0];
      const y = v[1];
      const z = v[2];
      newDst[0] = x * m[0] + y * m[4] + z * m[8];
      newDst[1] = x * m[1] + y * m[5] + z * m[9];
      newDst[2] = x * m[2] + y * m[6] + z * m[10];
      return newDst;
    }
    function transformQuat(v, q, dst) {
      const newDst = dst ?? new Ctor(3);
      const qx = q[0];
      const qy = q[1];
      const qz = q[2];
      const w2 = q[3] * 2;
      const x = v[0];
      const y = v[1];
      const z = v[2];
      const uvX = qy * z - qz * y;
      const uvY = qz * x - qx * z;
      const uvZ = qx * y - qy * x;
      newDst[0] = x + uvX * w2 + (qy * uvZ - qz * uvY) * 2;
      newDst[1] = y + uvY * w2 + (qz * uvX - qx * uvZ) * 2;
      newDst[2] = z + uvZ * w2 + (qx * uvY - qy * uvX) * 2;
      return newDst;
    }
    function getTranslation(m, dst) {
      const newDst = dst ?? new Ctor(3);
      newDst[0] = m[12];
      newDst[1] = m[13];
      newDst[2] = m[14];
      return newDst;
    }
    function getAxis(m, axis, dst) {
      const newDst = dst ?? new Ctor(3);
      const off = axis * 4;
      newDst[0] = m[off + 0];
      newDst[1] = m[off + 1];
      newDst[2] = m[off + 2];
      return newDst;
    }
    function getScaling(m, dst) {
      const newDst = dst ?? new Ctor(3);
      const xx = m[0];
      const xy = m[1];
      const xz = m[2];
      const yx = m[4];
      const yy = m[5];
      const yz = m[6];
      const zx = m[8];
      const zy = m[9];
      const zz = m[10];
      newDst[0] = Math.sqrt(xx * xx + xy * xy + xz * xz);
      newDst[1] = Math.sqrt(yx * yx + yy * yy + yz * yz);
      newDst[2] = Math.sqrt(zx * zx + zy * zy + zz * zz);
      return newDst;
    }
    function rotateX(a, b, rad, dst) {
      const newDst = dst ?? new Ctor(3);
      const p = [];
      const r = [];
      p[0] = a[0] - b[0];
      p[1] = a[1] - b[1];
      p[2] = a[2] - b[2];
      r[0] = p[0];
      r[1] = p[1] * Math.cos(rad) - p[2] * Math.sin(rad);
      r[2] = p[1] * Math.sin(rad) + p[2] * Math.cos(rad);
      newDst[0] = r[0] + b[0];
      newDst[1] = r[1] + b[1];
      newDst[2] = r[2] + b[2];
      return newDst;
    }
    function rotateY(a, b, rad, dst) {
      const newDst = dst ?? new Ctor(3);
      const p = [];
      const r = [];
      p[0] = a[0] - b[0];
      p[1] = a[1] - b[1];
      p[2] = a[2] - b[2];
      r[0] = p[2] * Math.sin(rad) + p[0] * Math.cos(rad);
      r[1] = p[1];
      r[2] = p[2] * Math.cos(rad) - p[0] * Math.sin(rad);
      newDst[0] = r[0] + b[0];
      newDst[1] = r[1] + b[1];
      newDst[2] = r[2] + b[2];
      return newDst;
    }
    function rotateZ(a, b, rad, dst) {
      const newDst = dst ?? new Ctor(3);
      const p = [];
      const r = [];
      p[0] = a[0] - b[0];
      p[1] = a[1] - b[1];
      p[2] = a[2] - b[2];
      r[0] = p[0] * Math.cos(rad) - p[1] * Math.sin(rad);
      r[1] = p[0] * Math.sin(rad) + p[1] * Math.cos(rad);
      r[2] = p[2];
      newDst[0] = r[0] + b[0];
      newDst[1] = r[1] + b[1];
      newDst[2] = r[2] + b[2];
      return newDst;
    }
    function setLength(a, len2, dst) {
      const newDst = dst ?? new Ctor(3);
      normalize(a, newDst);
      return mulScalar(newDst, len2, newDst);
    }
    function truncate(a, maxLen, dst) {
      const newDst = dst ?? new Ctor(3);
      if (length(a) > maxLen) {
        return setLength(a, maxLen, newDst);
      }
      return copy(a, newDst);
    }
    function midpoint(a, b, dst) {
      const newDst = dst ?? new Ctor(3);
      return lerp(a, b, 0.5, newDst);
    }
    return {
      create,
      fromValues,
      set,
      ceil,
      floor,
      round,
      clamp,
      add,
      addScaled,
      angle,
      subtract,
      sub,
      equalsApproximately,
      equals,
      lerp,
      lerpV,
      max,
      min,
      mulScalar,
      scale,
      divScalar,
      inverse,
      invert,
      cross,
      dot,
      length,
      len,
      lengthSq,
      lenSq,
      distance,
      dist,
      distanceSq,
      distSq,
      normalize,
      negate,
      copy,
      clone,
      multiply,
      mul,
      divide,
      div,
      random,
      zero,
      transformMat4,
      transformMat4Upper3x3,
      transformMat3,
      transformQuat,
      getTranslation,
      getAxis,
      getScaling,
      rotateX,
      rotateY,
      rotateZ,
      setLength,
      truncate,
      midpoint
    };
  }
  const cache$4 = /* @__PURE__ */ new Map();
  function getAPI$4(Ctor) {
    let api = cache$4.get(Ctor);
    if (!api) {
      api = getAPIImpl$4(Ctor);
      cache$4.set(Ctor, api);
    }
    return api;
  }
  function getAPIImpl$3(Ctor) {
    const vec2 = getAPI$5(Ctor);
    const vec3 = getAPI$4(Ctor);
    function create(v0, v1, v2, v3, v4, v5, v6, v7, v8) {
      const newDst = new Ctor(12);
      newDst[3] = 0;
      newDst[7] = 0;
      newDst[11] = 0;
      if (v0 !== void 0) {
        newDst[0] = v0;
        if (v1 !== void 0) {
          newDst[1] = v1;
          if (v2 !== void 0) {
            newDst[2] = v2;
            if (v3 !== void 0) {
              newDst[4] = v3;
              if (v4 !== void 0) {
                newDst[5] = v4;
                if (v5 !== void 0) {
                  newDst[6] = v5;
                  if (v6 !== void 0) {
                    newDst[8] = v6;
                    if (v7 !== void 0) {
                      newDst[9] = v7;
                      if (v8 !== void 0) {
                        newDst[10] = v8;
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      return newDst;
    }
    function set(v0, v1, v2, v3, v4, v5, v6, v7, v8, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = v0;
      newDst[1] = v1;
      newDst[2] = v2;
      newDst[3] = 0;
      newDst[4] = v3;
      newDst[5] = v4;
      newDst[6] = v5;
      newDst[7] = 0;
      newDst[8] = v6;
      newDst[9] = v7;
      newDst[10] = v8;
      newDst[11] = 0;
      return newDst;
    }
    function fromMat4(m4, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = m4[0];
      newDst[1] = m4[1];
      newDst[2] = m4[2];
      newDst[3] = 0;
      newDst[4] = m4[4];
      newDst[5] = m4[5];
      newDst[6] = m4[6];
      newDst[7] = 0;
      newDst[8] = m4[8];
      newDst[9] = m4[9];
      newDst[10] = m4[10];
      newDst[11] = 0;
      return newDst;
    }
    function fromQuat(q, dst) {
      const newDst = dst ?? new Ctor(12);
      const x = q[0];
      const y = q[1];
      const z = q[2];
      const w = q[3];
      const x2 = x + x;
      const y2 = y + y;
      const z2 = z + z;
      const xx = x * x2;
      const yx = y * x2;
      const yy = y * y2;
      const zx = z * x2;
      const zy = z * y2;
      const zz = z * z2;
      const wx = w * x2;
      const wy = w * y2;
      const wz = w * z2;
      newDst[0] = 1 - yy - zz;
      newDst[1] = yx + wz;
      newDst[2] = zx - wy;
      newDst[3] = 0;
      newDst[4] = yx - wz;
      newDst[5] = 1 - xx - zz;
      newDst[6] = zy + wx;
      newDst[7] = 0;
      newDst[8] = zx + wy;
      newDst[9] = zy - wx;
      newDst[10] = 1 - xx - yy;
      newDst[11] = 0;
      return newDst;
    }
    function negate(m, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = -m[0];
      newDst[1] = -m[1];
      newDst[2] = -m[2];
      newDst[4] = -m[4];
      newDst[5] = -m[5];
      newDst[6] = -m[6];
      newDst[8] = -m[8];
      newDst[9] = -m[9];
      newDst[10] = -m[10];
      return newDst;
    }
    function multiplyScalar(m, s, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = m[0] * s;
      newDst[1] = m[1] * s;
      newDst[2] = m[2] * s;
      newDst[4] = m[4] * s;
      newDst[5] = m[5] * s;
      newDst[6] = m[6] * s;
      newDst[8] = m[8] * s;
      newDst[9] = m[9] * s;
      newDst[10] = m[10] * s;
      return newDst;
    }
    const mulScalar = multiplyScalar;
    function add(a, b, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = a[0] + b[0];
      newDst[1] = a[1] + b[1];
      newDst[2] = a[2] + b[2];
      newDst[4] = a[4] + b[4];
      newDst[5] = a[5] + b[5];
      newDst[6] = a[6] + b[6];
      newDst[8] = a[8] + b[8];
      newDst[9] = a[9] + b[9];
      newDst[10] = a[10] + b[10];
      return newDst;
    }
    function copy(m, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = m[0];
      newDst[1] = m[1];
      newDst[2] = m[2];
      newDst[4] = m[4];
      newDst[5] = m[5];
      newDst[6] = m[6];
      newDst[8] = m[8];
      newDst[9] = m[9];
      newDst[10] = m[10];
      return newDst;
    }
    const clone = copy;
    function equalsApproximately(a, b) {
      return Math.abs(a[0] - b[0]) < EPSILON && Math.abs(a[1] - b[1]) < EPSILON && Math.abs(a[2] - b[2]) < EPSILON && Math.abs(a[4] - b[4]) < EPSILON && Math.abs(a[5] - b[5]) < EPSILON && Math.abs(a[6] - b[6]) < EPSILON && Math.abs(a[8] - b[8]) < EPSILON && Math.abs(a[9] - b[9]) < EPSILON && Math.abs(a[10] - b[10]) < EPSILON;
    }
    function equals(a, b) {
      return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[4] === b[4] && a[5] === b[5] && a[6] === b[6] && a[8] === b[8] && a[9] === b[9] && a[10] === b[10];
    }
    function identity(dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = 1;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[4] = 0;
      newDst[5] = 1;
      newDst[6] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = 1;
      return newDst;
    }
    function transpose(m, dst) {
      const newDst = dst ?? new Ctor(12);
      if (newDst === m) {
        let t;
        t = m[1];
        m[1] = m[4];
        m[4] = t;
        t = m[2];
        m[2] = m[8];
        m[8] = t;
        t = m[6];
        m[6] = m[9];
        m[9] = t;
        return newDst;
      }
      const m00 = m[0 * 4 + 0];
      const m01 = m[0 * 4 + 1];
      const m02 = m[0 * 4 + 2];
      const m10 = m[1 * 4 + 0];
      const m11 = m[1 * 4 + 1];
      const m12 = m[1 * 4 + 2];
      const m20 = m[2 * 4 + 0];
      const m21 = m[2 * 4 + 1];
      const m22 = m[2 * 4 + 2];
      newDst[0] = m00;
      newDst[1] = m10;
      newDst[2] = m20;
      newDst[4] = m01;
      newDst[5] = m11;
      newDst[6] = m21;
      newDst[8] = m02;
      newDst[9] = m12;
      newDst[10] = m22;
      return newDst;
    }
    function inverse(m, dst) {
      const newDst = dst ?? new Ctor(12);
      const m00 = m[0 * 4 + 0];
      const m01 = m[0 * 4 + 1];
      const m02 = m[0 * 4 + 2];
      const m10 = m[1 * 4 + 0];
      const m11 = m[1 * 4 + 1];
      const m12 = m[1 * 4 + 2];
      const m20 = m[2 * 4 + 0];
      const m21 = m[2 * 4 + 1];
      const m22 = m[2 * 4 + 2];
      const b01 = m22 * m11 - m12 * m21;
      const b11 = -m22 * m10 + m12 * m20;
      const b21 = m21 * m10 - m11 * m20;
      const invDet = 1 / (m00 * b01 + m01 * b11 + m02 * b21);
      newDst[0] = b01 * invDet;
      newDst[1] = (-m22 * m01 + m02 * m21) * invDet;
      newDst[2] = (m12 * m01 - m02 * m11) * invDet;
      newDst[4] = b11 * invDet;
      newDst[5] = (m22 * m00 - m02 * m20) * invDet;
      newDst[6] = (-m12 * m00 + m02 * m10) * invDet;
      newDst[8] = b21 * invDet;
      newDst[9] = (-m21 * m00 + m01 * m20) * invDet;
      newDst[10] = (m11 * m00 - m01 * m10) * invDet;
      return newDst;
    }
    function determinant(m) {
      const m00 = m[0 * 4 + 0];
      const m01 = m[0 * 4 + 1];
      const m02 = m[0 * 4 + 2];
      const m10 = m[1 * 4 + 0];
      const m11 = m[1 * 4 + 1];
      const m12 = m[1 * 4 + 2];
      const m20 = m[2 * 4 + 0];
      const m21 = m[2 * 4 + 1];
      const m22 = m[2 * 4 + 2];
      return m00 * (m11 * m22 - m21 * m12) - m10 * (m01 * m22 - m21 * m02) + m20 * (m01 * m12 - m11 * m02);
    }
    const invert = inverse;
    function multiply(a, b, dst) {
      const newDst = dst ?? new Ctor(12);
      const a00 = a[0];
      const a01 = a[1];
      const a02 = a[2];
      const a10 = a[4 + 0];
      const a11 = a[4 + 1];
      const a12 = a[4 + 2];
      const a20 = a[8 + 0];
      const a21 = a[8 + 1];
      const a22 = a[8 + 2];
      const b00 = b[0];
      const b01 = b[1];
      const b02 = b[2];
      const b10 = b[4 + 0];
      const b11 = b[4 + 1];
      const b12 = b[4 + 2];
      const b20 = b[8 + 0];
      const b21 = b[8 + 1];
      const b22 = b[8 + 2];
      newDst[0] = a00 * b00 + a10 * b01 + a20 * b02;
      newDst[1] = a01 * b00 + a11 * b01 + a21 * b02;
      newDst[2] = a02 * b00 + a12 * b01 + a22 * b02;
      newDst[4] = a00 * b10 + a10 * b11 + a20 * b12;
      newDst[5] = a01 * b10 + a11 * b11 + a21 * b12;
      newDst[6] = a02 * b10 + a12 * b11 + a22 * b12;
      newDst[8] = a00 * b20 + a10 * b21 + a20 * b22;
      newDst[9] = a01 * b20 + a11 * b21 + a21 * b22;
      newDst[10] = a02 * b20 + a12 * b21 + a22 * b22;
      return newDst;
    }
    const mul = multiply;
    function setTranslation(a, v, dst) {
      const newDst = dst ?? identity();
      if (a !== newDst) {
        newDst[0] = a[0];
        newDst[1] = a[1];
        newDst[2] = a[2];
        newDst[4] = a[4];
        newDst[5] = a[5];
        newDst[6] = a[6];
      }
      newDst[8] = v[0];
      newDst[9] = v[1];
      newDst[10] = 1;
      return newDst;
    }
    function getTranslation(m, dst) {
      const newDst = dst ?? vec2.create();
      newDst[0] = m[8];
      newDst[1] = m[9];
      return newDst;
    }
    function getAxis(m, axis, dst) {
      const newDst = dst ?? vec2.create();
      const off = axis * 4;
      newDst[0] = m[off + 0];
      newDst[1] = m[off + 1];
      return newDst;
    }
    function setAxis(m, v, axis, dst) {
      const newDst = dst === m ? m : copy(m, dst);
      const off = axis * 4;
      newDst[off + 0] = v[0];
      newDst[off + 1] = v[1];
      return newDst;
    }
    function getScaling(m, dst) {
      const newDst = dst ?? vec2.create();
      const xx = m[0];
      const xy = m[1];
      const yx = m[4];
      const yy = m[5];
      newDst[0] = Math.sqrt(xx * xx + xy * xy);
      newDst[1] = Math.sqrt(yx * yx + yy * yy);
      return newDst;
    }
    function get3DScaling(m, dst) {
      const newDst = dst ?? vec3.create();
      const xx = m[0];
      const xy = m[1];
      const xz = m[2];
      const yx = m[4];
      const yy = m[5];
      const yz = m[6];
      const zx = m[8];
      const zy = m[9];
      const zz = m[10];
      newDst[0] = Math.sqrt(xx * xx + xy * xy + xz * xz);
      newDst[1] = Math.sqrt(yx * yx + yy * yy + yz * yz);
      newDst[2] = Math.sqrt(zx * zx + zy * zy + zz * zz);
      return newDst;
    }
    function translation(v, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = 1;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[4] = 0;
      newDst[5] = 1;
      newDst[6] = 0;
      newDst[8] = v[0];
      newDst[9] = v[1];
      newDst[10] = 1;
      return newDst;
    }
    function translate(m, v, dst) {
      const newDst = dst ?? new Ctor(12);
      const v0 = v[0];
      const v1 = v[1];
      const m00 = m[0];
      const m01 = m[1];
      const m02 = m[2];
      const m10 = m[1 * 4 + 0];
      const m11 = m[1 * 4 + 1];
      const m12 = m[1 * 4 + 2];
      const m20 = m[2 * 4 + 0];
      const m21 = m[2 * 4 + 1];
      const m22 = m[2 * 4 + 2];
      if (m !== newDst) {
        newDst[0] = m00;
        newDst[1] = m01;
        newDst[2] = m02;
        newDst[4] = m10;
        newDst[5] = m11;
        newDst[6] = m12;
      }
      newDst[8] = m00 * v0 + m10 * v1 + m20;
      newDst[9] = m01 * v0 + m11 * v1 + m21;
      newDst[10] = m02 * v0 + m12 * v1 + m22;
      return newDst;
    }
    function rotation(angleInRadians, dst) {
      const newDst = dst ?? new Ctor(12);
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[0] = c;
      newDst[1] = s;
      newDst[2] = 0;
      newDst[4] = -s;
      newDst[5] = c;
      newDst[6] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = 1;
      return newDst;
    }
    function rotate(m, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(12);
      const m00 = m[0 * 4 + 0];
      const m01 = m[0 * 4 + 1];
      const m02 = m[0 * 4 + 2];
      const m10 = m[1 * 4 + 0];
      const m11 = m[1 * 4 + 1];
      const m12 = m[1 * 4 + 2];
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[0] = c * m00 + s * m10;
      newDst[1] = c * m01 + s * m11;
      newDst[2] = c * m02 + s * m12;
      newDst[4] = c * m10 - s * m00;
      newDst[5] = c * m11 - s * m01;
      newDst[6] = c * m12 - s * m02;
      if (m !== newDst) {
        newDst[8] = m[8];
        newDst[9] = m[9];
        newDst[10] = m[10];
      }
      return newDst;
    }
    function rotationX(angleInRadians, dst) {
      const newDst = dst ?? new Ctor(12);
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[0] = 1;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[4] = 0;
      newDst[5] = c;
      newDst[6] = s;
      newDst[8] = 0;
      newDst[9] = -s;
      newDst[10] = c;
      return newDst;
    }
    function rotateX(m, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(12);
      const m10 = m[4];
      const m11 = m[5];
      const m12 = m[6];
      const m20 = m[8];
      const m21 = m[9];
      const m22 = m[10];
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[4] = c * m10 + s * m20;
      newDst[5] = c * m11 + s * m21;
      newDst[6] = c * m12 + s * m22;
      newDst[8] = c * m20 - s * m10;
      newDst[9] = c * m21 - s * m11;
      newDst[10] = c * m22 - s * m12;
      if (m !== newDst) {
        newDst[0] = m[0];
        newDst[1] = m[1];
        newDst[2] = m[2];
      }
      return newDst;
    }
    function rotationY(angleInRadians, dst) {
      const newDst = dst ?? new Ctor(12);
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[0] = c;
      newDst[1] = 0;
      newDst[2] = -s;
      newDst[4] = 0;
      newDst[5] = 1;
      newDst[6] = 0;
      newDst[8] = s;
      newDst[9] = 0;
      newDst[10] = c;
      return newDst;
    }
    function rotateY(m, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(12);
      const m00 = m[0 * 4 + 0];
      const m01 = m[0 * 4 + 1];
      const m02 = m[0 * 4 + 2];
      const m20 = m[2 * 4 + 0];
      const m21 = m[2 * 4 + 1];
      const m22 = m[2 * 4 + 2];
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[0] = c * m00 - s * m20;
      newDst[1] = c * m01 - s * m21;
      newDst[2] = c * m02 - s * m22;
      newDst[8] = c * m20 + s * m00;
      newDst[9] = c * m21 + s * m01;
      newDst[10] = c * m22 + s * m02;
      if (m !== newDst) {
        newDst[4] = m[4];
        newDst[5] = m[5];
        newDst[6] = m[6];
      }
      return newDst;
    }
    const rotationZ = rotation;
    const rotateZ = rotate;
    function scaling(v, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = v[0];
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[4] = 0;
      newDst[5] = v[1];
      newDst[6] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = 1;
      return newDst;
    }
    function scale(m, v, dst) {
      const newDst = dst ?? new Ctor(12);
      const v0 = v[0];
      const v1 = v[1];
      newDst[0] = v0 * m[0 * 4 + 0];
      newDst[1] = v0 * m[0 * 4 + 1];
      newDst[2] = v0 * m[0 * 4 + 2];
      newDst[4] = v1 * m[1 * 4 + 0];
      newDst[5] = v1 * m[1 * 4 + 1];
      newDst[6] = v1 * m[1 * 4 + 2];
      if (m !== newDst) {
        newDst[8] = m[8];
        newDst[9] = m[9];
        newDst[10] = m[10];
      }
      return newDst;
    }
    function scaling3D(v, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = v[0];
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[4] = 0;
      newDst[5] = v[1];
      newDst[6] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = v[2];
      return newDst;
    }
    function scale3D(m, v, dst) {
      const newDst = dst ?? new Ctor(12);
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      newDst[0] = v0 * m[0 * 4 + 0];
      newDst[1] = v0 * m[0 * 4 + 1];
      newDst[2] = v0 * m[0 * 4 + 2];
      newDst[4] = v1 * m[1 * 4 + 0];
      newDst[5] = v1 * m[1 * 4 + 1];
      newDst[6] = v1 * m[1 * 4 + 2];
      newDst[8] = v2 * m[2 * 4 + 0];
      newDst[9] = v2 * m[2 * 4 + 1];
      newDst[10] = v2 * m[2 * 4 + 2];
      return newDst;
    }
    function uniformScaling(s, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = s;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[4] = 0;
      newDst[5] = s;
      newDst[6] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = 1;
      return newDst;
    }
    function uniformScale(m, s, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = s * m[0 * 4 + 0];
      newDst[1] = s * m[0 * 4 + 1];
      newDst[2] = s * m[0 * 4 + 2];
      newDst[4] = s * m[1 * 4 + 0];
      newDst[5] = s * m[1 * 4 + 1];
      newDst[6] = s * m[1 * 4 + 2];
      if (m !== newDst) {
        newDst[8] = m[8];
        newDst[9] = m[9];
        newDst[10] = m[10];
      }
      return newDst;
    }
    function uniformScaling3D(s, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = s;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[4] = 0;
      newDst[5] = s;
      newDst[6] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = s;
      return newDst;
    }
    function uniformScale3D(m, s, dst) {
      const newDst = dst ?? new Ctor(12);
      newDst[0] = s * m[0 * 4 + 0];
      newDst[1] = s * m[0 * 4 + 1];
      newDst[2] = s * m[0 * 4 + 2];
      newDst[4] = s * m[1 * 4 + 0];
      newDst[5] = s * m[1 * 4 + 1];
      newDst[6] = s * m[1 * 4 + 2];
      newDst[8] = s * m[2 * 4 + 0];
      newDst[9] = s * m[2 * 4 + 1];
      newDst[10] = s * m[2 * 4 + 2];
      return newDst;
    }
    return {
      add,
      clone,
      copy,
      create,
      determinant,
      equals,
      equalsApproximately,
      fromMat4,
      fromQuat,
      get3DScaling,
      getAxis,
      getScaling,
      getTranslation,
      identity,
      inverse,
      invert,
      mul,
      mulScalar,
      multiply,
      multiplyScalar,
      negate,
      rotate,
      rotateX,
      rotateY,
      rotateZ,
      rotation,
      rotationX,
      rotationY,
      rotationZ,
      scale,
      scale3D,
      scaling,
      scaling3D,
      set,
      setAxis,
      setTranslation,
      translate,
      translation,
      transpose,
      uniformScale,
      uniformScale3D,
      uniformScaling,
      uniformScaling3D
    };
  }
  const cache$3 = /* @__PURE__ */ new Map();
  function getAPI$3(Ctor) {
    let api = cache$3.get(Ctor);
    if (!api) {
      api = getAPIImpl$3(Ctor);
      cache$3.set(Ctor, api);
    }
    return api;
  }
  function getAPIImpl$2(Ctor) {
    const vec3 = getAPI$4(Ctor);
    function create(v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15) {
      const newDst = new Ctor(16);
      if (v0 !== void 0) {
        newDst[0] = v0;
        if (v1 !== void 0) {
          newDst[1] = v1;
          if (v2 !== void 0) {
            newDst[2] = v2;
            if (v3 !== void 0) {
              newDst[3] = v3;
              if (v4 !== void 0) {
                newDst[4] = v4;
                if (v5 !== void 0) {
                  newDst[5] = v5;
                  if (v6 !== void 0) {
                    newDst[6] = v6;
                    if (v7 !== void 0) {
                      newDst[7] = v7;
                      if (v8 !== void 0) {
                        newDst[8] = v8;
                        if (v9 !== void 0) {
                          newDst[9] = v9;
                          if (v10 !== void 0) {
                            newDst[10] = v10;
                            if (v11 !== void 0) {
                              newDst[11] = v11;
                              if (v12 !== void 0) {
                                newDst[12] = v12;
                                if (v13 !== void 0) {
                                  newDst[13] = v13;
                                  if (v14 !== void 0) {
                                    newDst[14] = v14;
                                    if (v15 !== void 0) {
                                      newDst[15] = v15;
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      return newDst;
    }
    function set(v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = v0;
      newDst[1] = v1;
      newDst[2] = v2;
      newDst[3] = v3;
      newDst[4] = v4;
      newDst[5] = v5;
      newDst[6] = v6;
      newDst[7] = v7;
      newDst[8] = v8;
      newDst[9] = v9;
      newDst[10] = v10;
      newDst[11] = v11;
      newDst[12] = v12;
      newDst[13] = v13;
      newDst[14] = v14;
      newDst[15] = v15;
      return newDst;
    }
    function fromMat3(m3, dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = m3[0];
      newDst[1] = m3[1];
      newDst[2] = m3[2];
      newDst[3] = 0;
      newDst[4] = m3[4];
      newDst[5] = m3[5];
      newDst[6] = m3[6];
      newDst[7] = 0;
      newDst[8] = m3[8];
      newDst[9] = m3[9];
      newDst[10] = m3[10];
      newDst[11] = 0;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[14] = 0;
      newDst[15] = 1;
      return newDst;
    }
    function fromQuat(q, dst) {
      const newDst = dst ?? new Ctor(16);
      const x = q[0];
      const y = q[1];
      const z = q[2];
      const w = q[3];
      const x2 = x + x;
      const y2 = y + y;
      const z2 = z + z;
      const xx = x * x2;
      const yx = y * x2;
      const yy = y * y2;
      const zx = z * x2;
      const zy = z * y2;
      const zz = z * z2;
      const wx = w * x2;
      const wy = w * y2;
      const wz = w * z2;
      newDst[0] = 1 - yy - zz;
      newDst[1] = yx + wz;
      newDst[2] = zx - wy;
      newDst[3] = 0;
      newDst[4] = yx - wz;
      newDst[5] = 1 - xx - zz;
      newDst[6] = zy + wx;
      newDst[7] = 0;
      newDst[8] = zx + wy;
      newDst[9] = zy - wx;
      newDst[10] = 1 - xx - yy;
      newDst[11] = 0;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[14] = 0;
      newDst[15] = 1;
      return newDst;
    }
    function negate(m, dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = -m[0];
      newDst[1] = -m[1];
      newDst[2] = -m[2];
      newDst[3] = -m[3];
      newDst[4] = -m[4];
      newDst[5] = -m[5];
      newDst[6] = -m[6];
      newDst[7] = -m[7];
      newDst[8] = -m[8];
      newDst[9] = -m[9];
      newDst[10] = -m[10];
      newDst[11] = -m[11];
      newDst[12] = -m[12];
      newDst[13] = -m[13];
      newDst[14] = -m[14];
      newDst[15] = -m[15];
      return newDst;
    }
    function add(a, b, dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = a[0] + b[0];
      newDst[1] = a[1] + b[1];
      newDst[2] = a[2] + b[2];
      newDst[3] = a[3] + b[3];
      newDst[4] = a[4] + b[4];
      newDst[5] = a[5] + b[5];
      newDst[6] = a[6] + b[6];
      newDst[7] = a[7] + b[7];
      newDst[8] = a[8] + b[8];
      newDst[9] = a[9] + b[9];
      newDst[10] = a[10] + b[10];
      newDst[11] = a[11] + b[11];
      newDst[12] = a[12] + b[12];
      newDst[13] = a[13] + b[13];
      newDst[14] = a[14] + b[14];
      newDst[15] = a[15] + b[15];
      return newDst;
    }
    function multiplyScalar(m, s, dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = m[0] * s;
      newDst[1] = m[1] * s;
      newDst[2] = m[2] * s;
      newDst[3] = m[3] * s;
      newDst[4] = m[4] * s;
      newDst[5] = m[5] * s;
      newDst[6] = m[6] * s;
      newDst[7] = m[7] * s;
      newDst[8] = m[8] * s;
      newDst[9] = m[9] * s;
      newDst[10] = m[10] * s;
      newDst[11] = m[11] * s;
      newDst[12] = m[12] * s;
      newDst[13] = m[13] * s;
      newDst[14] = m[14] * s;
      newDst[15] = m[15] * s;
      return newDst;
    }
    const mulScalar = multiplyScalar;
    function copy(m, dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = m[0];
      newDst[1] = m[1];
      newDst[2] = m[2];
      newDst[3] = m[3];
      newDst[4] = m[4];
      newDst[5] = m[5];
      newDst[6] = m[6];
      newDst[7] = m[7];
      newDst[8] = m[8];
      newDst[9] = m[9];
      newDst[10] = m[10];
      newDst[11] = m[11];
      newDst[12] = m[12];
      newDst[13] = m[13];
      newDst[14] = m[14];
      newDst[15] = m[15];
      return newDst;
    }
    const clone = copy;
    function equalsApproximately(a, b) {
      return Math.abs(a[0] - b[0]) < EPSILON && Math.abs(a[1] - b[1]) < EPSILON && Math.abs(a[2] - b[2]) < EPSILON && Math.abs(a[3] - b[3]) < EPSILON && Math.abs(a[4] - b[4]) < EPSILON && Math.abs(a[5] - b[5]) < EPSILON && Math.abs(a[6] - b[6]) < EPSILON && Math.abs(a[7] - b[7]) < EPSILON && Math.abs(a[8] - b[8]) < EPSILON && Math.abs(a[9] - b[9]) < EPSILON && Math.abs(a[10] - b[10]) < EPSILON && Math.abs(a[11] - b[11]) < EPSILON && Math.abs(a[12] - b[12]) < EPSILON && Math.abs(a[13] - b[13]) < EPSILON && Math.abs(a[14] - b[14]) < EPSILON && Math.abs(a[15] - b[15]) < EPSILON;
    }
    function equals(a, b) {
      return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3] && a[4] === b[4] && a[5] === b[5] && a[6] === b[6] && a[7] === b[7] && a[8] === b[8] && a[9] === b[9] && a[10] === b[10] && a[11] === b[11] && a[12] === b[12] && a[13] === b[13] && a[14] === b[14] && a[15] === b[15];
    }
    function identity(dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = 1;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 0;
      newDst[4] = 0;
      newDst[5] = 1;
      newDst[6] = 0;
      newDst[7] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = 1;
      newDst[11] = 0;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[14] = 0;
      newDst[15] = 1;
      return newDst;
    }
    function transpose(m, dst) {
      const newDst = dst ?? new Ctor(16);
      if (newDst === m) {
        let t;
        t = m[1];
        m[1] = m[4];
        m[4] = t;
        t = m[2];
        m[2] = m[8];
        m[8] = t;
        t = m[3];
        m[3] = m[12];
        m[12] = t;
        t = m[6];
        m[6] = m[9];
        m[9] = t;
        t = m[7];
        m[7] = m[13];
        m[13] = t;
        t = m[11];
        m[11] = m[14];
        m[14] = t;
        return newDst;
      }
      const m00 = m[0 * 4 + 0];
      const m01 = m[0 * 4 + 1];
      const m02 = m[0 * 4 + 2];
      const m03 = m[0 * 4 + 3];
      const m10 = m[1 * 4 + 0];
      const m11 = m[1 * 4 + 1];
      const m12 = m[1 * 4 + 2];
      const m13 = m[1 * 4 + 3];
      const m20 = m[2 * 4 + 0];
      const m21 = m[2 * 4 + 1];
      const m22 = m[2 * 4 + 2];
      const m23 = m[2 * 4 + 3];
      const m30 = m[3 * 4 + 0];
      const m31 = m[3 * 4 + 1];
      const m32 = m[3 * 4 + 2];
      const m33 = m[3 * 4 + 3];
      newDst[0] = m00;
      newDst[1] = m10;
      newDst[2] = m20;
      newDst[3] = m30;
      newDst[4] = m01;
      newDst[5] = m11;
      newDst[6] = m21;
      newDst[7] = m31;
      newDst[8] = m02;
      newDst[9] = m12;
      newDst[10] = m22;
      newDst[11] = m32;
      newDst[12] = m03;
      newDst[13] = m13;
      newDst[14] = m23;
      newDst[15] = m33;
      return newDst;
    }
    function inverse(m, dst) {
      const newDst = dst ?? new Ctor(16);
      const m00 = m[0 * 4 + 0];
      const m01 = m[0 * 4 + 1];
      const m02 = m[0 * 4 + 2];
      const m03 = m[0 * 4 + 3];
      const m10 = m[1 * 4 + 0];
      const m11 = m[1 * 4 + 1];
      const m12 = m[1 * 4 + 2];
      const m13 = m[1 * 4 + 3];
      const m20 = m[2 * 4 + 0];
      const m21 = m[2 * 4 + 1];
      const m22 = m[2 * 4 + 2];
      const m23 = m[2 * 4 + 3];
      const m30 = m[3 * 4 + 0];
      const m31 = m[3 * 4 + 1];
      const m32 = m[3 * 4 + 2];
      const m33 = m[3 * 4 + 3];
      const tmp0 = m22 * m33;
      const tmp1 = m32 * m23;
      const tmp2 = m12 * m33;
      const tmp3 = m32 * m13;
      const tmp4 = m12 * m23;
      const tmp5 = m22 * m13;
      const tmp6 = m02 * m33;
      const tmp7 = m32 * m03;
      const tmp8 = m02 * m23;
      const tmp9 = m22 * m03;
      const tmp10 = m02 * m13;
      const tmp11 = m12 * m03;
      const tmp12 = m20 * m31;
      const tmp13 = m30 * m21;
      const tmp14 = m10 * m31;
      const tmp15 = m30 * m11;
      const tmp16 = m10 * m21;
      const tmp17 = m20 * m11;
      const tmp18 = m00 * m31;
      const tmp19 = m30 * m01;
      const tmp20 = m00 * m21;
      const tmp21 = m20 * m01;
      const tmp22 = m00 * m11;
      const tmp23 = m10 * m01;
      const t0 = tmp0 * m11 + tmp3 * m21 + tmp4 * m31 - (tmp1 * m11 + tmp2 * m21 + tmp5 * m31);
      const t1 = tmp1 * m01 + tmp6 * m21 + tmp9 * m31 - (tmp0 * m01 + tmp7 * m21 + tmp8 * m31);
      const t2 = tmp2 * m01 + tmp7 * m11 + tmp10 * m31 - (tmp3 * m01 + tmp6 * m11 + tmp11 * m31);
      const t3 = tmp5 * m01 + tmp8 * m11 + tmp11 * m21 - (tmp4 * m01 + tmp9 * m11 + tmp10 * m21);
      const d = 1 / (m00 * t0 + m10 * t1 + m20 * t2 + m30 * t3);
      newDst[0] = d * t0;
      newDst[1] = d * t1;
      newDst[2] = d * t2;
      newDst[3] = d * t3;
      newDst[4] = d * (tmp1 * m10 + tmp2 * m20 + tmp5 * m30 - (tmp0 * m10 + tmp3 * m20 + tmp4 * m30));
      newDst[5] = d * (tmp0 * m00 + tmp7 * m20 + tmp8 * m30 - (tmp1 * m00 + tmp6 * m20 + tmp9 * m30));
      newDst[6] = d * (tmp3 * m00 + tmp6 * m10 + tmp11 * m30 - (tmp2 * m00 + tmp7 * m10 + tmp10 * m30));
      newDst[7] = d * (tmp4 * m00 + tmp9 * m10 + tmp10 * m20 - (tmp5 * m00 + tmp8 * m10 + tmp11 * m20));
      newDst[8] = d * (tmp12 * m13 + tmp15 * m23 + tmp16 * m33 - (tmp13 * m13 + tmp14 * m23 + tmp17 * m33));
      newDst[9] = d * (tmp13 * m03 + tmp18 * m23 + tmp21 * m33 - (tmp12 * m03 + tmp19 * m23 + tmp20 * m33));
      newDst[10] = d * (tmp14 * m03 + tmp19 * m13 + tmp22 * m33 - (tmp15 * m03 + tmp18 * m13 + tmp23 * m33));
      newDst[11] = d * (tmp17 * m03 + tmp20 * m13 + tmp23 * m23 - (tmp16 * m03 + tmp21 * m13 + tmp22 * m23));
      newDst[12] = d * (tmp14 * m22 + tmp17 * m32 + tmp13 * m12 - (tmp16 * m32 + tmp12 * m12 + tmp15 * m22));
      newDst[13] = d * (tmp20 * m32 + tmp12 * m02 + tmp19 * m22 - (tmp18 * m22 + tmp21 * m32 + tmp13 * m02));
      newDst[14] = d * (tmp18 * m12 + tmp23 * m32 + tmp15 * m02 - (tmp22 * m32 + tmp14 * m02 + tmp19 * m12));
      newDst[15] = d * (tmp22 * m22 + tmp16 * m02 + tmp21 * m12 - (tmp20 * m12 + tmp23 * m22 + tmp17 * m02));
      return newDst;
    }
    function determinant(m) {
      const m00 = m[0 * 4 + 0];
      const m01 = m[0 * 4 + 1];
      const m02 = m[0 * 4 + 2];
      const m03 = m[0 * 4 + 3];
      const m10 = m[1 * 4 + 0];
      const m11 = m[1 * 4 + 1];
      const m12 = m[1 * 4 + 2];
      const m13 = m[1 * 4 + 3];
      const m20 = m[2 * 4 + 0];
      const m21 = m[2 * 4 + 1];
      const m22 = m[2 * 4 + 2];
      const m23 = m[2 * 4 + 3];
      const m30 = m[3 * 4 + 0];
      const m31 = m[3 * 4 + 1];
      const m32 = m[3 * 4 + 2];
      const m33 = m[3 * 4 + 3];
      const tmp0 = m22 * m33;
      const tmp1 = m32 * m23;
      const tmp2 = m12 * m33;
      const tmp3 = m32 * m13;
      const tmp4 = m12 * m23;
      const tmp5 = m22 * m13;
      const tmp6 = m02 * m33;
      const tmp7 = m32 * m03;
      const tmp8 = m02 * m23;
      const tmp9 = m22 * m03;
      const tmp10 = m02 * m13;
      const tmp11 = m12 * m03;
      const t0 = tmp0 * m11 + tmp3 * m21 + tmp4 * m31 - (tmp1 * m11 + tmp2 * m21 + tmp5 * m31);
      const t1 = tmp1 * m01 + tmp6 * m21 + tmp9 * m31 - (tmp0 * m01 + tmp7 * m21 + tmp8 * m31);
      const t2 = tmp2 * m01 + tmp7 * m11 + tmp10 * m31 - (tmp3 * m01 + tmp6 * m11 + tmp11 * m31);
      const t3 = tmp5 * m01 + tmp8 * m11 + tmp11 * m21 - (tmp4 * m01 + tmp9 * m11 + tmp10 * m21);
      return m00 * t0 + m10 * t1 + m20 * t2 + m30 * t3;
    }
    const invert = inverse;
    function multiply(a, b, dst) {
      const newDst = dst ?? new Ctor(16);
      const a00 = a[0];
      const a01 = a[1];
      const a02 = a[2];
      const a03 = a[3];
      const a10 = a[4 + 0];
      const a11 = a[4 + 1];
      const a12 = a[4 + 2];
      const a13 = a[4 + 3];
      const a20 = a[8 + 0];
      const a21 = a[8 + 1];
      const a22 = a[8 + 2];
      const a23 = a[8 + 3];
      const a30 = a[12 + 0];
      const a31 = a[12 + 1];
      const a32 = a[12 + 2];
      const a33 = a[12 + 3];
      const b00 = b[0];
      const b01 = b[1];
      const b02 = b[2];
      const b03 = b[3];
      const b10 = b[4 + 0];
      const b11 = b[4 + 1];
      const b12 = b[4 + 2];
      const b13 = b[4 + 3];
      const b20 = b[8 + 0];
      const b21 = b[8 + 1];
      const b22 = b[8 + 2];
      const b23 = b[8 + 3];
      const b30 = b[12 + 0];
      const b31 = b[12 + 1];
      const b32 = b[12 + 2];
      const b33 = b[12 + 3];
      newDst[0] = a00 * b00 + a10 * b01 + a20 * b02 + a30 * b03;
      newDst[1] = a01 * b00 + a11 * b01 + a21 * b02 + a31 * b03;
      newDst[2] = a02 * b00 + a12 * b01 + a22 * b02 + a32 * b03;
      newDst[3] = a03 * b00 + a13 * b01 + a23 * b02 + a33 * b03;
      newDst[4] = a00 * b10 + a10 * b11 + a20 * b12 + a30 * b13;
      newDst[5] = a01 * b10 + a11 * b11 + a21 * b12 + a31 * b13;
      newDst[6] = a02 * b10 + a12 * b11 + a22 * b12 + a32 * b13;
      newDst[7] = a03 * b10 + a13 * b11 + a23 * b12 + a33 * b13;
      newDst[8] = a00 * b20 + a10 * b21 + a20 * b22 + a30 * b23;
      newDst[9] = a01 * b20 + a11 * b21 + a21 * b22 + a31 * b23;
      newDst[10] = a02 * b20 + a12 * b21 + a22 * b22 + a32 * b23;
      newDst[11] = a03 * b20 + a13 * b21 + a23 * b22 + a33 * b23;
      newDst[12] = a00 * b30 + a10 * b31 + a20 * b32 + a30 * b33;
      newDst[13] = a01 * b30 + a11 * b31 + a21 * b32 + a31 * b33;
      newDst[14] = a02 * b30 + a12 * b31 + a22 * b32 + a32 * b33;
      newDst[15] = a03 * b30 + a13 * b31 + a23 * b32 + a33 * b33;
      return newDst;
    }
    const mul = multiply;
    function setTranslation(a, v, dst) {
      const newDst = dst ?? identity();
      if (a !== newDst) {
        newDst[0] = a[0];
        newDst[1] = a[1];
        newDst[2] = a[2];
        newDst[3] = a[3];
        newDst[4] = a[4];
        newDst[5] = a[5];
        newDst[6] = a[6];
        newDst[7] = a[7];
        newDst[8] = a[8];
        newDst[9] = a[9];
        newDst[10] = a[10];
        newDst[11] = a[11];
      }
      newDst[12] = v[0];
      newDst[13] = v[1];
      newDst[14] = v[2];
      newDst[15] = 1;
      return newDst;
    }
    function getTranslation(m, dst) {
      const newDst = dst ?? vec3.create();
      newDst[0] = m[12];
      newDst[1] = m[13];
      newDst[2] = m[14];
      return newDst;
    }
    function getAxis(m, axis, dst) {
      const newDst = dst ?? vec3.create();
      const off = axis * 4;
      newDst[0] = m[off + 0];
      newDst[1] = m[off + 1];
      newDst[2] = m[off + 2];
      return newDst;
    }
    function setAxis(m, v, axis, dst) {
      const newDst = dst === m ? dst : copy(m, dst);
      const off = axis * 4;
      newDst[off + 0] = v[0];
      newDst[off + 1] = v[1];
      newDst[off + 2] = v[2];
      return newDst;
    }
    function getScaling(m, dst) {
      const newDst = dst ?? vec3.create();
      const xx = m[0];
      const xy = m[1];
      const xz = m[2];
      const yx = m[4];
      const yy = m[5];
      const yz = m[6];
      const zx = m[8];
      const zy = m[9];
      const zz = m[10];
      newDst[0] = Math.sqrt(xx * xx + xy * xy + xz * xz);
      newDst[1] = Math.sqrt(yx * yx + yy * yy + yz * yz);
      newDst[2] = Math.sqrt(zx * zx + zy * zy + zz * zz);
      return newDst;
    }
    function perspective(fieldOfViewYInRadians, aspect, zNear, zFar, dst) {
      const newDst = dst ?? new Ctor(16);
      const f = Math.tan(Math.PI * 0.5 - 0.5 * fieldOfViewYInRadians);
      newDst[0] = f / aspect;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 0;
      newDst[4] = 0;
      newDst[5] = f;
      newDst[6] = 0;
      newDst[7] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[11] = -1;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[15] = 0;
      if (Number.isFinite(zFar)) {
        const rangeInv = 1 / (zNear - zFar);
        newDst[10] = zFar * rangeInv;
        newDst[14] = zFar * zNear * rangeInv;
      } else {
        newDst[10] = -1;
        newDst[14] = -zNear;
      }
      return newDst;
    }
    function perspectiveReverseZ(fieldOfViewYInRadians, aspect, zNear, zFar = Infinity, dst) {
      const newDst = dst ?? new Ctor(16);
      const f = 1 / Math.tan(fieldOfViewYInRadians * 0.5);
      newDst[0] = f / aspect;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 0;
      newDst[4] = 0;
      newDst[5] = f;
      newDst[6] = 0;
      newDst[7] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[11] = -1;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[15] = 0;
      if (zFar === Infinity) {
        newDst[10] = 0;
        newDst[14] = zNear;
      } else {
        const rangeInv = 1 / (zFar - zNear);
        newDst[10] = zNear * rangeInv;
        newDst[14] = zFar * zNear * rangeInv;
      }
      return newDst;
    }
    function ortho(left, right, bottom, top, near, far, dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = 2 / (right - left);
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 0;
      newDst[4] = 0;
      newDst[5] = 2 / (top - bottom);
      newDst[6] = 0;
      newDst[7] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = 1 / (near - far);
      newDst[11] = 0;
      newDst[12] = (right + left) / (left - right);
      newDst[13] = (top + bottom) / (bottom - top);
      newDst[14] = near / (near - far);
      newDst[15] = 1;
      return newDst;
    }
    function frustum(left, right, bottom, top, near, far, dst) {
      const newDst = dst ?? new Ctor(16);
      const dx = right - left;
      const dy = top - bottom;
      const dz = near - far;
      newDst[0] = 2 * near / dx;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 0;
      newDst[4] = 0;
      newDst[5] = 2 * near / dy;
      newDst[6] = 0;
      newDst[7] = 0;
      newDst[8] = (left + right) / dx;
      newDst[9] = (top + bottom) / dy;
      newDst[10] = far / dz;
      newDst[11] = -1;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[14] = near * far / dz;
      newDst[15] = 0;
      return newDst;
    }
    function frustumReverseZ(left, right, bottom, top, near, far = Infinity, dst) {
      const newDst = dst ?? new Ctor(16);
      const dx = right - left;
      const dy = top - bottom;
      newDst[0] = 2 * near / dx;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 0;
      newDst[4] = 0;
      newDst[5] = 2 * near / dy;
      newDst[6] = 0;
      newDst[7] = 0;
      newDst[8] = (left + right) / dx;
      newDst[9] = (top + bottom) / dy;
      newDst[11] = -1;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[15] = 0;
      if (far === Infinity) {
        newDst[10] = 0;
        newDst[14] = near;
      } else {
        const rangeInv = 1 / (far - near);
        newDst[10] = near * rangeInv;
        newDst[14] = far * near * rangeInv;
      }
      return newDst;
    }
    const xAxis = vec3.create();
    const yAxis = vec3.create();
    const zAxis = vec3.create();
    function aim(position, target, up, dst) {
      const newDst = dst ?? new Ctor(16);
      vec3.normalize(vec3.subtract(target, position, zAxis), zAxis);
      vec3.normalize(vec3.cross(up, zAxis, xAxis), xAxis);
      vec3.normalize(vec3.cross(zAxis, xAxis, yAxis), yAxis);
      newDst[0] = xAxis[0];
      newDst[1] = xAxis[1];
      newDst[2] = xAxis[2];
      newDst[3] = 0;
      newDst[4] = yAxis[0];
      newDst[5] = yAxis[1];
      newDst[6] = yAxis[2];
      newDst[7] = 0;
      newDst[8] = zAxis[0];
      newDst[9] = zAxis[1];
      newDst[10] = zAxis[2];
      newDst[11] = 0;
      newDst[12] = position[0];
      newDst[13] = position[1];
      newDst[14] = position[2];
      newDst[15] = 1;
      return newDst;
    }
    function cameraAim(eye, target, up, dst) {
      const newDst = dst ?? new Ctor(16);
      vec3.normalize(vec3.subtract(eye, target, zAxis), zAxis);
      vec3.normalize(vec3.cross(up, zAxis, xAxis), xAxis);
      vec3.normalize(vec3.cross(zAxis, xAxis, yAxis), yAxis);
      newDst[0] = xAxis[0];
      newDst[1] = xAxis[1];
      newDst[2] = xAxis[2];
      newDst[3] = 0;
      newDst[4] = yAxis[0];
      newDst[5] = yAxis[1];
      newDst[6] = yAxis[2];
      newDst[7] = 0;
      newDst[8] = zAxis[0];
      newDst[9] = zAxis[1];
      newDst[10] = zAxis[2];
      newDst[11] = 0;
      newDst[12] = eye[0];
      newDst[13] = eye[1];
      newDst[14] = eye[2];
      newDst[15] = 1;
      return newDst;
    }
    function lookAt(eye, target, up, dst) {
      const newDst = dst ?? new Ctor(16);
      vec3.normalize(vec3.subtract(eye, target, zAxis), zAxis);
      vec3.normalize(vec3.cross(up, zAxis, xAxis), xAxis);
      vec3.normalize(vec3.cross(zAxis, xAxis, yAxis), yAxis);
      newDst[0] = xAxis[0];
      newDst[1] = yAxis[0];
      newDst[2] = zAxis[0];
      newDst[3] = 0;
      newDst[4] = xAxis[1];
      newDst[5] = yAxis[1];
      newDst[6] = zAxis[1];
      newDst[7] = 0;
      newDst[8] = xAxis[2];
      newDst[9] = yAxis[2];
      newDst[10] = zAxis[2];
      newDst[11] = 0;
      newDst[12] = -(xAxis[0] * eye[0] + xAxis[1] * eye[1] + xAxis[2] * eye[2]);
      newDst[13] = -(yAxis[0] * eye[0] + yAxis[1] * eye[1] + yAxis[2] * eye[2]);
      newDst[14] = -(zAxis[0] * eye[0] + zAxis[1] * eye[1] + zAxis[2] * eye[2]);
      newDst[15] = 1;
      return newDst;
    }
    function translation(v, dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = 1;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 0;
      newDst[4] = 0;
      newDst[5] = 1;
      newDst[6] = 0;
      newDst[7] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = 1;
      newDst[11] = 0;
      newDst[12] = v[0];
      newDst[13] = v[1];
      newDst[14] = v[2];
      newDst[15] = 1;
      return newDst;
    }
    function translate(m, v, dst) {
      const newDst = dst ?? new Ctor(16);
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      const m00 = m[0];
      const m01 = m[1];
      const m02 = m[2];
      const m03 = m[3];
      const m10 = m[1 * 4 + 0];
      const m11 = m[1 * 4 + 1];
      const m12 = m[1 * 4 + 2];
      const m13 = m[1 * 4 + 3];
      const m20 = m[2 * 4 + 0];
      const m21 = m[2 * 4 + 1];
      const m22 = m[2 * 4 + 2];
      const m23 = m[2 * 4 + 3];
      const m30 = m[3 * 4 + 0];
      const m31 = m[3 * 4 + 1];
      const m32 = m[3 * 4 + 2];
      const m33 = m[3 * 4 + 3];
      if (m !== newDst) {
        newDst[0] = m00;
        newDst[1] = m01;
        newDst[2] = m02;
        newDst[3] = m03;
        newDst[4] = m10;
        newDst[5] = m11;
        newDst[6] = m12;
        newDst[7] = m13;
        newDst[8] = m20;
        newDst[9] = m21;
        newDst[10] = m22;
        newDst[11] = m23;
      }
      newDst[12] = m00 * v0 + m10 * v1 + m20 * v2 + m30;
      newDst[13] = m01 * v0 + m11 * v1 + m21 * v2 + m31;
      newDst[14] = m02 * v0 + m12 * v1 + m22 * v2 + m32;
      newDst[15] = m03 * v0 + m13 * v1 + m23 * v2 + m33;
      return newDst;
    }
    function rotationX(angleInRadians, dst) {
      const newDst = dst ?? new Ctor(16);
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[0] = 1;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 0;
      newDst[4] = 0;
      newDst[5] = c;
      newDst[6] = s;
      newDst[7] = 0;
      newDst[8] = 0;
      newDst[9] = -s;
      newDst[10] = c;
      newDst[11] = 0;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[14] = 0;
      newDst[15] = 1;
      return newDst;
    }
    function rotateX(m, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(16);
      const m10 = m[4];
      const m11 = m[5];
      const m12 = m[6];
      const m13 = m[7];
      const m20 = m[8];
      const m21 = m[9];
      const m22 = m[10];
      const m23 = m[11];
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[4] = c * m10 + s * m20;
      newDst[5] = c * m11 + s * m21;
      newDst[6] = c * m12 + s * m22;
      newDst[7] = c * m13 + s * m23;
      newDst[8] = c * m20 - s * m10;
      newDst[9] = c * m21 - s * m11;
      newDst[10] = c * m22 - s * m12;
      newDst[11] = c * m23 - s * m13;
      if (m !== newDst) {
        newDst[0] = m[0];
        newDst[1] = m[1];
        newDst[2] = m[2];
        newDst[3] = m[3];
        newDst[12] = m[12];
        newDst[13] = m[13];
        newDst[14] = m[14];
        newDst[15] = m[15];
      }
      return newDst;
    }
    function rotationY(angleInRadians, dst) {
      const newDst = dst ?? new Ctor(16);
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[0] = c;
      newDst[1] = 0;
      newDst[2] = -s;
      newDst[3] = 0;
      newDst[4] = 0;
      newDst[5] = 1;
      newDst[6] = 0;
      newDst[7] = 0;
      newDst[8] = s;
      newDst[9] = 0;
      newDst[10] = c;
      newDst[11] = 0;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[14] = 0;
      newDst[15] = 1;
      return newDst;
    }
    function rotateY(m, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(16);
      const m00 = m[0 * 4 + 0];
      const m01 = m[0 * 4 + 1];
      const m02 = m[0 * 4 + 2];
      const m03 = m[0 * 4 + 3];
      const m20 = m[2 * 4 + 0];
      const m21 = m[2 * 4 + 1];
      const m22 = m[2 * 4 + 2];
      const m23 = m[2 * 4 + 3];
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[0] = c * m00 - s * m20;
      newDst[1] = c * m01 - s * m21;
      newDst[2] = c * m02 - s * m22;
      newDst[3] = c * m03 - s * m23;
      newDst[8] = c * m20 + s * m00;
      newDst[9] = c * m21 + s * m01;
      newDst[10] = c * m22 + s * m02;
      newDst[11] = c * m23 + s * m03;
      if (m !== newDst) {
        newDst[4] = m[4];
        newDst[5] = m[5];
        newDst[6] = m[6];
        newDst[7] = m[7];
        newDst[12] = m[12];
        newDst[13] = m[13];
        newDst[14] = m[14];
        newDst[15] = m[15];
      }
      return newDst;
    }
    function rotationZ(angleInRadians, dst) {
      const newDst = dst ?? new Ctor(16);
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[0] = c;
      newDst[1] = s;
      newDst[2] = 0;
      newDst[3] = 0;
      newDst[4] = -s;
      newDst[5] = c;
      newDst[6] = 0;
      newDst[7] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = 1;
      newDst[11] = 0;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[14] = 0;
      newDst[15] = 1;
      return newDst;
    }
    function rotateZ(m, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(16);
      const m00 = m[0 * 4 + 0];
      const m01 = m[0 * 4 + 1];
      const m02 = m[0 * 4 + 2];
      const m03 = m[0 * 4 + 3];
      const m10 = m[1 * 4 + 0];
      const m11 = m[1 * 4 + 1];
      const m12 = m[1 * 4 + 2];
      const m13 = m[1 * 4 + 3];
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      newDst[0] = c * m00 + s * m10;
      newDst[1] = c * m01 + s * m11;
      newDst[2] = c * m02 + s * m12;
      newDst[3] = c * m03 + s * m13;
      newDst[4] = c * m10 - s * m00;
      newDst[5] = c * m11 - s * m01;
      newDst[6] = c * m12 - s * m02;
      newDst[7] = c * m13 - s * m03;
      if (m !== newDst) {
        newDst[8] = m[8];
        newDst[9] = m[9];
        newDst[10] = m[10];
        newDst[11] = m[11];
        newDst[12] = m[12];
        newDst[13] = m[13];
        newDst[14] = m[14];
        newDst[15] = m[15];
      }
      return newDst;
    }
    function axisRotation(axis, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(16);
      let x = axis[0];
      let y = axis[1];
      let z = axis[2];
      const n = Math.sqrt(x * x + y * y + z * z);
      x /= n;
      y /= n;
      z /= n;
      const xx = x * x;
      const yy = y * y;
      const zz = z * z;
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      const oneMinusCosine = 1 - c;
      newDst[0] = xx + (1 - xx) * c;
      newDst[1] = x * y * oneMinusCosine + z * s;
      newDst[2] = x * z * oneMinusCosine - y * s;
      newDst[3] = 0;
      newDst[4] = x * y * oneMinusCosine - z * s;
      newDst[5] = yy + (1 - yy) * c;
      newDst[6] = y * z * oneMinusCosine + x * s;
      newDst[7] = 0;
      newDst[8] = x * z * oneMinusCosine + y * s;
      newDst[9] = y * z * oneMinusCosine - x * s;
      newDst[10] = zz + (1 - zz) * c;
      newDst[11] = 0;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[14] = 0;
      newDst[15] = 1;
      return newDst;
    }
    const rotation = axisRotation;
    function axisRotate(m, axis, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(16);
      let x = axis[0];
      let y = axis[1];
      let z = axis[2];
      const n = Math.sqrt(x * x + y * y + z * z);
      x /= n;
      y /= n;
      z /= n;
      const xx = x * x;
      const yy = y * y;
      const zz = z * z;
      const c = Math.cos(angleInRadians);
      const s = Math.sin(angleInRadians);
      const oneMinusCosine = 1 - c;
      const r00 = xx + (1 - xx) * c;
      const r01 = x * y * oneMinusCosine + z * s;
      const r02 = x * z * oneMinusCosine - y * s;
      const r10 = x * y * oneMinusCosine - z * s;
      const r11 = yy + (1 - yy) * c;
      const r12 = y * z * oneMinusCosine + x * s;
      const r20 = x * z * oneMinusCosine + y * s;
      const r21 = y * z * oneMinusCosine - x * s;
      const r22 = zz + (1 - zz) * c;
      const m00 = m[0];
      const m01 = m[1];
      const m02 = m[2];
      const m03 = m[3];
      const m10 = m[4];
      const m11 = m[5];
      const m12 = m[6];
      const m13 = m[7];
      const m20 = m[8];
      const m21 = m[9];
      const m22 = m[10];
      const m23 = m[11];
      newDst[0] = r00 * m00 + r01 * m10 + r02 * m20;
      newDst[1] = r00 * m01 + r01 * m11 + r02 * m21;
      newDst[2] = r00 * m02 + r01 * m12 + r02 * m22;
      newDst[3] = r00 * m03 + r01 * m13 + r02 * m23;
      newDst[4] = r10 * m00 + r11 * m10 + r12 * m20;
      newDst[5] = r10 * m01 + r11 * m11 + r12 * m21;
      newDst[6] = r10 * m02 + r11 * m12 + r12 * m22;
      newDst[7] = r10 * m03 + r11 * m13 + r12 * m23;
      newDst[8] = r20 * m00 + r21 * m10 + r22 * m20;
      newDst[9] = r20 * m01 + r21 * m11 + r22 * m21;
      newDst[10] = r20 * m02 + r21 * m12 + r22 * m22;
      newDst[11] = r20 * m03 + r21 * m13 + r22 * m23;
      if (m !== newDst) {
        newDst[12] = m[12];
        newDst[13] = m[13];
        newDst[14] = m[14];
        newDst[15] = m[15];
      }
      return newDst;
    }
    const rotate = axisRotate;
    function scaling(v, dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = v[0];
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 0;
      newDst[4] = 0;
      newDst[5] = v[1];
      newDst[6] = 0;
      newDst[7] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = v[2];
      newDst[11] = 0;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[14] = 0;
      newDst[15] = 1;
      return newDst;
    }
    function scale(m, v, dst) {
      const newDst = dst ?? new Ctor(16);
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      newDst[0] = v0 * m[0 * 4 + 0];
      newDst[1] = v0 * m[0 * 4 + 1];
      newDst[2] = v0 * m[0 * 4 + 2];
      newDst[3] = v0 * m[0 * 4 + 3];
      newDst[4] = v1 * m[1 * 4 + 0];
      newDst[5] = v1 * m[1 * 4 + 1];
      newDst[6] = v1 * m[1 * 4 + 2];
      newDst[7] = v1 * m[1 * 4 + 3];
      newDst[8] = v2 * m[2 * 4 + 0];
      newDst[9] = v2 * m[2 * 4 + 1];
      newDst[10] = v2 * m[2 * 4 + 2];
      newDst[11] = v2 * m[2 * 4 + 3];
      if (m !== newDst) {
        newDst[12] = m[12];
        newDst[13] = m[13];
        newDst[14] = m[14];
        newDst[15] = m[15];
      }
      return newDst;
    }
    function uniformScaling(s, dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = s;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 0;
      newDst[4] = 0;
      newDst[5] = s;
      newDst[6] = 0;
      newDst[7] = 0;
      newDst[8] = 0;
      newDst[9] = 0;
      newDst[10] = s;
      newDst[11] = 0;
      newDst[12] = 0;
      newDst[13] = 0;
      newDst[14] = 0;
      newDst[15] = 1;
      return newDst;
    }
    function uniformScale(m, s, dst) {
      const newDst = dst ?? new Ctor(16);
      newDst[0] = s * m[0 * 4 + 0];
      newDst[1] = s * m[0 * 4 + 1];
      newDst[2] = s * m[0 * 4 + 2];
      newDst[3] = s * m[0 * 4 + 3];
      newDst[4] = s * m[1 * 4 + 0];
      newDst[5] = s * m[1 * 4 + 1];
      newDst[6] = s * m[1 * 4 + 2];
      newDst[7] = s * m[1 * 4 + 3];
      newDst[8] = s * m[2 * 4 + 0];
      newDst[9] = s * m[2 * 4 + 1];
      newDst[10] = s * m[2 * 4 + 2];
      newDst[11] = s * m[2 * 4 + 3];
      if (m !== newDst) {
        newDst[12] = m[12];
        newDst[13] = m[13];
        newDst[14] = m[14];
        newDst[15] = m[15];
      }
      return newDst;
    }
    return {
      add,
      aim,
      axisRotate,
      axisRotation,
      cameraAim,
      clone,
      copy,
      create,
      determinant,
      equals,
      equalsApproximately,
      fromMat3,
      fromQuat,
      frustum,
      frustumReverseZ,
      getAxis,
      getScaling,
      getTranslation,
      identity,
      inverse,
      invert,
      lookAt,
      mul,
      mulScalar,
      multiply,
      multiplyScalar,
      negate,
      ortho,
      perspective,
      perspectiveReverseZ,
      rotate,
      rotateX,
      rotateY,
      rotateZ,
      rotation,
      rotationX,
      rotationY,
      rotationZ,
      scale,
      scaling,
      set,
      setAxis,
      setTranslation,
      translate,
      translation,
      transpose,
      uniformScale,
      uniformScaling
    };
  }
  const cache$2 = /* @__PURE__ */ new Map();
  function getAPI$2(Ctor) {
    let api = cache$2.get(Ctor);
    if (!api) {
      api = getAPIImpl$2(Ctor);
      cache$2.set(Ctor, api);
    }
    return api;
  }
  function getAPIImpl$1(Ctor) {
    const vec3 = getAPI$4(Ctor);
    function create(x, y, z, w) {
      const newDst = new Ctor(4);
      if (x !== void 0) {
        newDst[0] = x;
        if (y !== void 0) {
          newDst[1] = y;
          if (z !== void 0) {
            newDst[2] = z;
            if (w !== void 0) {
              newDst[3] = w;
            }
          }
        }
      }
      return newDst;
    }
    const fromValues = create;
    function set(x, y, z, w, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = x;
      newDst[1] = y;
      newDst[2] = z;
      newDst[3] = w;
      return newDst;
    }
    function fromAxisAngle(axis, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(4);
      const halfAngle = angleInRadians * 0.5;
      const s = Math.sin(halfAngle);
      newDst[0] = s * axis[0];
      newDst[1] = s * axis[1];
      newDst[2] = s * axis[2];
      newDst[3] = Math.cos(halfAngle);
      return newDst;
    }
    function toAxisAngle(q, dst) {
      const newDst = dst ?? vec3.create(3);
      const angle2 = Math.acos(q[3]) * 2;
      const s = Math.sin(angle2 * 0.5);
      if (s > EPSILON) {
        newDst[0] = q[0] / s;
        newDst[1] = q[1] / s;
        newDst[2] = q[2] / s;
      } else {
        newDst[0] = 1;
        newDst[1] = 0;
        newDst[2] = 0;
      }
      return {
        angle: angle2,
        axis: newDst
      };
    }
    function angle(a, b) {
      const d = dot(a, b);
      return Math.acos(2 * d * d - 1);
    }
    function multiply(a, b, dst) {
      const newDst = dst ?? new Ctor(4);
      const ax = a[0];
      const ay = a[1];
      const az = a[2];
      const aw = a[3];
      const bx = b[0];
      const by = b[1];
      const bz = b[2];
      const bw = b[3];
      newDst[0] = ax * bw + aw * bx + ay * bz - az * by;
      newDst[1] = ay * bw + aw * by + az * bx - ax * bz;
      newDst[2] = az * bw + aw * bz + ax * by - ay * bx;
      newDst[3] = aw * bw - ax * bx - ay * by - az * bz;
      return newDst;
    }
    const mul = multiply;
    function rotateX(q, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(4);
      const halfAngle = angleInRadians * 0.5;
      const qx = q[0];
      const qy = q[1];
      const qz = q[2];
      const qw = q[3];
      const bx = Math.sin(halfAngle);
      const bw = Math.cos(halfAngle);
      newDst[0] = qx * bw + qw * bx;
      newDst[1] = qy * bw + qz * bx;
      newDst[2] = qz * bw - qy * bx;
      newDst[3] = qw * bw - qx * bx;
      return newDst;
    }
    function rotateY(q, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(4);
      const halfAngle = angleInRadians * 0.5;
      const qx = q[0];
      const qy = q[1];
      const qz = q[2];
      const qw = q[3];
      const by = Math.sin(halfAngle);
      const bw = Math.cos(halfAngle);
      newDst[0] = qx * bw - qz * by;
      newDst[1] = qy * bw + qw * by;
      newDst[2] = qz * bw + qx * by;
      newDst[3] = qw * bw - qy * by;
      return newDst;
    }
    function rotateZ(q, angleInRadians, dst) {
      const newDst = dst ?? new Ctor(4);
      const halfAngle = angleInRadians * 0.5;
      const qx = q[0];
      const qy = q[1];
      const qz = q[2];
      const qw = q[3];
      const bz = Math.sin(halfAngle);
      const bw = Math.cos(halfAngle);
      newDst[0] = qx * bw + qy * bz;
      newDst[1] = qy * bw - qx * bz;
      newDst[2] = qz * bw + qw * bz;
      newDst[3] = qw * bw - qz * bz;
      return newDst;
    }
    function slerp(a, b, t, dst) {
      const newDst = dst ?? new Ctor(4);
      const ax = a[0];
      const ay = a[1];
      const az = a[2];
      const aw = a[3];
      let bx = b[0];
      let by = b[1];
      let bz = b[2];
      let bw = b[3];
      let cosOmega = ax * bx + ay * by + az * bz + aw * bw;
      if (cosOmega < 0) {
        cosOmega = -cosOmega;
        bx = -bx;
        by = -by;
        bz = -bz;
        bw = -bw;
      }
      let scale0;
      let scale1;
      if (1 - cosOmega > EPSILON) {
        const omega = Math.acos(cosOmega);
        const sinOmega = Math.sin(omega);
        scale0 = Math.sin((1 - t) * omega) / sinOmega;
        scale1 = Math.sin(t * omega) / sinOmega;
      } else {
        scale0 = 1 - t;
        scale1 = t;
      }
      newDst[0] = scale0 * ax + scale1 * bx;
      newDst[1] = scale0 * ay + scale1 * by;
      newDst[2] = scale0 * az + scale1 * bz;
      newDst[3] = scale0 * aw + scale1 * bw;
      return newDst;
    }
    function inverse(q, dst) {
      const newDst = dst ?? new Ctor(4);
      const a0 = q[0];
      const a1 = q[1];
      const a2 = q[2];
      const a3 = q[3];
      const dot2 = a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3;
      const invDot = dot2 ? 1 / dot2 : 0;
      newDst[0] = -a0 * invDot;
      newDst[1] = -a1 * invDot;
      newDst[2] = -a2 * invDot;
      newDst[3] = a3 * invDot;
      return newDst;
    }
    function conjugate(q, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = -q[0];
      newDst[1] = -q[1];
      newDst[2] = -q[2];
      newDst[3] = q[3];
      return newDst;
    }
    function fromMat(m, dst) {
      const newDst = dst ?? new Ctor(4);
      const trace = m[0] + m[5] + m[10];
      if (trace > 0) {
        const root2 = Math.sqrt(trace + 1);
        newDst[3] = 0.5 * root2;
        const invRoot = 0.5 / root2;
        newDst[0] = (m[6] - m[9]) * invRoot;
        newDst[1] = (m[8] - m[2]) * invRoot;
        newDst[2] = (m[1] - m[4]) * invRoot;
      } else {
        let i = 0;
        if (m[5] > m[0]) {
          i = 1;
        }
        if (m[10] > m[i * 4 + i]) {
          i = 2;
        }
        const j = (i + 1) % 3;
        const k = (i + 2) % 3;
        const root2 = Math.sqrt(m[i * 4 + i] - m[j * 4 + j] - m[k * 4 + k] + 1);
        newDst[i] = 0.5 * root2;
        const invRoot = 0.5 / root2;
        newDst[3] = (m[j * 4 + k] - m[k * 4 + j]) * invRoot;
        newDst[j] = (m[j * 4 + i] + m[i * 4 + j]) * invRoot;
        newDst[k] = (m[k * 4 + i] + m[i * 4 + k]) * invRoot;
      }
      return newDst;
    }
    function fromEuler(xAngleInRadians, yAngleInRadians, zAngleInRadians, order, dst) {
      const newDst = dst ?? new Ctor(4);
      const xHalfAngle = xAngleInRadians * 0.5;
      const yHalfAngle = yAngleInRadians * 0.5;
      const zHalfAngle = zAngleInRadians * 0.5;
      const sx = Math.sin(xHalfAngle);
      const cx = Math.cos(xHalfAngle);
      const sy = Math.sin(yHalfAngle);
      const cy = Math.cos(yHalfAngle);
      const sz = Math.sin(zHalfAngle);
      const cz = Math.cos(zHalfAngle);
      switch (order) {
        case "xyz":
          newDst[0] = sx * cy * cz + cx * sy * sz;
          newDst[1] = cx * sy * cz - sx * cy * sz;
          newDst[2] = cx * cy * sz + sx * sy * cz;
          newDst[3] = cx * cy * cz - sx * sy * sz;
          break;
        case "xzy":
          newDst[0] = sx * cy * cz - cx * sy * sz;
          newDst[1] = cx * sy * cz - sx * cy * sz;
          newDst[2] = cx * cy * sz + sx * sy * cz;
          newDst[3] = cx * cy * cz + sx * sy * sz;
          break;
        case "yxz":
          newDst[0] = sx * cy * cz + cx * sy * sz;
          newDst[1] = cx * sy * cz - sx * cy * sz;
          newDst[2] = cx * cy * sz - sx * sy * cz;
          newDst[3] = cx * cy * cz + sx * sy * sz;
          break;
        case "yzx":
          newDst[0] = sx * cy * cz + cx * sy * sz;
          newDst[1] = cx * sy * cz + sx * cy * sz;
          newDst[2] = cx * cy * sz - sx * sy * cz;
          newDst[3] = cx * cy * cz - sx * sy * sz;
          break;
        case "zxy":
          newDst[0] = sx * cy * cz - cx * sy * sz;
          newDst[1] = cx * sy * cz + sx * cy * sz;
          newDst[2] = cx * cy * sz + sx * sy * cz;
          newDst[3] = cx * cy * cz - sx * sy * sz;
          break;
        case "zyx":
          newDst[0] = sx * cy * cz - cx * sy * sz;
          newDst[1] = cx * sy * cz + sx * cy * sz;
          newDst[2] = cx * cy * sz - sx * sy * cz;
          newDst[3] = cx * cy * cz + sx * sy * sz;
          break;
        default:
          throw new Error(`Unknown rotation order: ${order}`);
      }
      return newDst;
    }
    function copy(q, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = q[0];
      newDst[1] = q[1];
      newDst[2] = q[2];
      newDst[3] = q[3];
      return newDst;
    }
    const clone = copy;
    function add(a, b, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = a[0] + b[0];
      newDst[1] = a[1] + b[1];
      newDst[2] = a[2] + b[2];
      newDst[3] = a[3] + b[3];
      return newDst;
    }
    function subtract(a, b, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = a[0] - b[0];
      newDst[1] = a[1] - b[1];
      newDst[2] = a[2] - b[2];
      newDst[3] = a[3] - b[3];
      return newDst;
    }
    const sub = subtract;
    function mulScalar(v, k, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = v[0] * k;
      newDst[1] = v[1] * k;
      newDst[2] = v[2] * k;
      newDst[3] = v[3] * k;
      return newDst;
    }
    const scale = mulScalar;
    function divScalar(v, k, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = v[0] / k;
      newDst[1] = v[1] / k;
      newDst[2] = v[2] / k;
      newDst[3] = v[3] / k;
      return newDst;
    }
    function dot(a, b) {
      return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
    }
    function lerp(a, b, t, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = a[0] + t * (b[0] - a[0]);
      newDst[1] = a[1] + t * (b[1] - a[1]);
      newDst[2] = a[2] + t * (b[2] - a[2]);
      newDst[3] = a[3] + t * (b[3] - a[3]);
      return newDst;
    }
    function length(v) {
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      const v3 = v[3];
      return Math.sqrt(v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3);
    }
    const len = length;
    function lengthSq(v) {
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      const v3 = v[3];
      return v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3;
    }
    const lenSq = lengthSq;
    function normalize(v, dst) {
      const newDst = dst ?? new Ctor(4);
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      const v3 = v[3];
      const len2 = Math.sqrt(v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3);
      if (len2 > 1e-5) {
        newDst[0] = v0 / len2;
        newDst[1] = v1 / len2;
        newDst[2] = v2 / len2;
        newDst[3] = v3 / len2;
      } else {
        newDst[0] = 0;
        newDst[1] = 0;
        newDst[2] = 0;
        newDst[3] = 1;
      }
      return newDst;
    }
    function equalsApproximately(a, b) {
      return Math.abs(a[0] - b[0]) < EPSILON && Math.abs(a[1] - b[1]) < EPSILON && Math.abs(a[2] - b[2]) < EPSILON && Math.abs(a[3] - b[3]) < EPSILON;
    }
    function equals(a, b) {
      return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
    }
    function identity(dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = 0;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 1;
      return newDst;
    }
    const tempVec3 = vec3.create();
    const xUnitVec3 = vec3.create();
    const yUnitVec3 = vec3.create();
    function rotationTo(aUnit, bUnit, dst) {
      const newDst = dst ?? new Ctor(4);
      const dot2 = vec3.dot(aUnit, bUnit);
      if (dot2 < -0.999999) {
        vec3.cross(xUnitVec3, aUnit, tempVec3);
        if (vec3.len(tempVec3) < 1e-6) {
          vec3.cross(yUnitVec3, aUnit, tempVec3);
        }
        vec3.normalize(tempVec3, tempVec3);
        fromAxisAngle(tempVec3, Math.PI, newDst);
        return newDst;
      } else if (dot2 > 0.999999) {
        newDst[0] = 0;
        newDst[1] = 0;
        newDst[2] = 0;
        newDst[3] = 1;
        return newDst;
      } else {
        vec3.cross(aUnit, bUnit, tempVec3);
        newDst[0] = tempVec3[0];
        newDst[1] = tempVec3[1];
        newDst[2] = tempVec3[2];
        newDst[3] = 1 + dot2;
        return normalize(newDst, newDst);
      }
    }
    const tempQuat1 = new Ctor(4);
    const tempQuat2 = new Ctor(4);
    function sqlerp(a, b, c, d, t, dst) {
      const newDst = dst ?? new Ctor(4);
      slerp(a, d, t, tempQuat1);
      slerp(b, c, t, tempQuat2);
      slerp(tempQuat1, tempQuat2, 2 * t * (1 - t), newDst);
      return newDst;
    }
    return {
      create,
      fromValues,
      set,
      fromAxisAngle,
      toAxisAngle,
      angle,
      multiply,
      mul,
      rotateX,
      rotateY,
      rotateZ,
      slerp,
      inverse,
      conjugate,
      fromMat,
      fromEuler,
      copy,
      clone,
      add,
      subtract,
      sub,
      mulScalar,
      scale,
      divScalar,
      dot,
      lerp,
      length,
      len,
      lengthSq,
      lenSq,
      normalize,
      equalsApproximately,
      equals,
      identity,
      rotationTo,
      sqlerp
    };
  }
  const cache$1 = /* @__PURE__ */ new Map();
  function getAPI$1(Ctor) {
    let api = cache$1.get(Ctor);
    if (!api) {
      api = getAPIImpl$1(Ctor);
      cache$1.set(Ctor, api);
    }
    return api;
  }
  function getAPIImpl(Ctor) {
    function create(x, y, z, w) {
      const newDst = new Ctor(4);
      if (x !== void 0) {
        newDst[0] = x;
        if (y !== void 0) {
          newDst[1] = y;
          if (z !== void 0) {
            newDst[2] = z;
            if (w !== void 0) {
              newDst[3] = w;
            }
          }
        }
      }
      return newDst;
    }
    const fromValues = create;
    function set(x, y, z, w, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = x;
      newDst[1] = y;
      newDst[2] = z;
      newDst[3] = w;
      return newDst;
    }
    function ceil(v, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = Math.ceil(v[0]);
      newDst[1] = Math.ceil(v[1]);
      newDst[2] = Math.ceil(v[2]);
      newDst[3] = Math.ceil(v[3]);
      return newDst;
    }
    function floor(v, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = Math.floor(v[0]);
      newDst[1] = Math.floor(v[1]);
      newDst[2] = Math.floor(v[2]);
      newDst[3] = Math.floor(v[3]);
      return newDst;
    }
    function round(v, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = Math.round(v[0]);
      newDst[1] = Math.round(v[1]);
      newDst[2] = Math.round(v[2]);
      newDst[3] = Math.round(v[3]);
      return newDst;
    }
    function clamp(v, min2 = 0, max2 = 1, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = Math.min(max2, Math.max(min2, v[0]));
      newDst[1] = Math.min(max2, Math.max(min2, v[1]));
      newDst[2] = Math.min(max2, Math.max(min2, v[2]));
      newDst[3] = Math.min(max2, Math.max(min2, v[3]));
      return newDst;
    }
    function add(a, b, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = a[0] + b[0];
      newDst[1] = a[1] + b[1];
      newDst[2] = a[2] + b[2];
      newDst[3] = a[3] + b[3];
      return newDst;
    }
    function addScaled(a, b, scale2, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = a[0] + b[0] * scale2;
      newDst[1] = a[1] + b[1] * scale2;
      newDst[2] = a[2] + b[2] * scale2;
      newDst[3] = a[3] + b[3] * scale2;
      return newDst;
    }
    function subtract(a, b, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = a[0] - b[0];
      newDst[1] = a[1] - b[1];
      newDst[2] = a[2] - b[2];
      newDst[3] = a[3] - b[3];
      return newDst;
    }
    const sub = subtract;
    function equalsApproximately(a, b) {
      return Math.abs(a[0] - b[0]) < EPSILON && Math.abs(a[1] - b[1]) < EPSILON && Math.abs(a[2] - b[2]) < EPSILON && Math.abs(a[3] - b[3]) < EPSILON;
    }
    function equals(a, b) {
      return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
    }
    function lerp(a, b, t, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = a[0] + t * (b[0] - a[0]);
      newDst[1] = a[1] + t * (b[1] - a[1]);
      newDst[2] = a[2] + t * (b[2] - a[2]);
      newDst[3] = a[3] + t * (b[3] - a[3]);
      return newDst;
    }
    function lerpV(a, b, t, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = a[0] + t[0] * (b[0] - a[0]);
      newDst[1] = a[1] + t[1] * (b[1] - a[1]);
      newDst[2] = a[2] + t[2] * (b[2] - a[2]);
      newDst[3] = a[3] + t[3] * (b[3] - a[3]);
      return newDst;
    }
    function max(a, b, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = Math.max(a[0], b[0]);
      newDst[1] = Math.max(a[1], b[1]);
      newDst[2] = Math.max(a[2], b[2]);
      newDst[3] = Math.max(a[3], b[3]);
      return newDst;
    }
    function min(a, b, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = Math.min(a[0], b[0]);
      newDst[1] = Math.min(a[1], b[1]);
      newDst[2] = Math.min(a[2], b[2]);
      newDst[3] = Math.min(a[3], b[3]);
      return newDst;
    }
    function mulScalar(v, k, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = v[0] * k;
      newDst[1] = v[1] * k;
      newDst[2] = v[2] * k;
      newDst[3] = v[3] * k;
      return newDst;
    }
    const scale = mulScalar;
    function divScalar(v, k, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = v[0] / k;
      newDst[1] = v[1] / k;
      newDst[2] = v[2] / k;
      newDst[3] = v[3] / k;
      return newDst;
    }
    function inverse(v, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = 1 / v[0];
      newDst[1] = 1 / v[1];
      newDst[2] = 1 / v[2];
      newDst[3] = 1 / v[3];
      return newDst;
    }
    const invert = inverse;
    function dot(a, b) {
      return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
    }
    function length(v) {
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      const v3 = v[3];
      return Math.sqrt(v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3);
    }
    const len = length;
    function lengthSq(v) {
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      const v3 = v[3];
      return v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3;
    }
    const lenSq = lengthSq;
    function distance(a, b) {
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      const dz = a[2] - b[2];
      const dw = a[3] - b[3];
      return Math.sqrt(dx * dx + dy * dy + dz * dz + dw * dw);
    }
    const dist = distance;
    function distanceSq(a, b) {
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      const dz = a[2] - b[2];
      const dw = a[3] - b[3];
      return dx * dx + dy * dy + dz * dz + dw * dw;
    }
    const distSq = distanceSq;
    function normalize(v, dst) {
      const newDst = dst ?? new Ctor(4);
      const v0 = v[0];
      const v1 = v[1];
      const v2 = v[2];
      const v3 = v[3];
      const lenSq2 = v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3;
      const scale2 = lenSq2 > 0 ? 1 / Math.sqrt(lenSq2) : 1;
      newDst[0] = v0 * scale2;
      newDst[1] = v1 * scale2;
      newDst[2] = v2 * scale2;
      newDst[3] = v3 * scale2;
      return newDst;
    }
    function negate(v, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = -v[0];
      newDst[1] = -v[1];
      newDst[2] = -v[2];
      newDst[3] = -v[3];
      return newDst;
    }
    function copy(v, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = v[0];
      newDst[1] = v[1];
      newDst[2] = v[2];
      newDst[3] = v[3];
      return newDst;
    }
    const clone = copy;
    function multiply(a, b, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = a[0] * b[0];
      newDst[1] = a[1] * b[1];
      newDst[2] = a[2] * b[2];
      newDst[3] = a[3] * b[3];
      return newDst;
    }
    const mul = multiply;
    function divide(a, b, dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = a[0] / b[0];
      newDst[1] = a[1] / b[1];
      newDst[2] = a[2] / b[2];
      newDst[3] = a[3] / b[3];
      return newDst;
    }
    const div = divide;
    function zero(dst) {
      const newDst = dst ?? new Ctor(4);
      newDst[0] = 0;
      newDst[1] = 0;
      newDst[2] = 0;
      newDst[3] = 0;
      return newDst;
    }
    function transformMat4(v, m, dst) {
      const newDst = dst ?? new Ctor(4);
      const x = v[0];
      const y = v[1];
      const z = v[2];
      const w = v[3];
      newDst[0] = m[0] * x + m[4] * y + m[8] * z + m[12] * w;
      newDst[1] = m[1] * x + m[5] * y + m[9] * z + m[13] * w;
      newDst[2] = m[2] * x + m[6] * y + m[10] * z + m[14] * w;
      newDst[3] = m[3] * x + m[7] * y + m[11] * z + m[15] * w;
      return newDst;
    }
    function setLength(a, len2, dst) {
      const newDst = dst ?? new Ctor(4);
      normalize(a, newDst);
      return mulScalar(newDst, len2, newDst);
    }
    function truncate(a, maxLen, dst) {
      const newDst = dst ?? new Ctor(4);
      if (length(a) > maxLen) {
        return setLength(a, maxLen, newDst);
      }
      return copy(a, newDst);
    }
    function midpoint(a, b, dst) {
      const newDst = dst ?? new Ctor(4);
      return lerp(a, b, 0.5, newDst);
    }
    return {
      create,
      fromValues,
      set,
      ceil,
      floor,
      round,
      clamp,
      add,
      addScaled,
      subtract,
      sub,
      equalsApproximately,
      equals,
      lerp,
      lerpV,
      max,
      min,
      mulScalar,
      scale,
      divScalar,
      inverse,
      invert,
      dot,
      length,
      len,
      lengthSq,
      lenSq,
      distance,
      dist,
      distanceSq,
      distSq,
      normalize,
      negate,
      copy,
      clone,
      multiply,
      mul,
      divide,
      div,
      zero,
      transformMat4,
      setLength,
      truncate,
      midpoint
    };
  }
  const cache = /* @__PURE__ */ new Map();
  function getAPI(Ctor) {
    let api = cache.get(Ctor);
    if (!api) {
      api = getAPIImpl(Ctor);
      cache.set(Ctor, api);
    }
    return api;
  }
  function wgpuMatrixAPI(Mat3Ctor, Mat4Ctor, QuatCtor, Vec2Ctor, Vec3Ctor, Vec4Ctor) {
    return {
      mat3: getAPI$3(Mat3Ctor),
      mat4: getAPI$2(Mat4Ctor),
      quat: getAPI$1(QuatCtor),
      vec2: getAPI$5(Vec2Ctor),
      vec3: getAPI$4(Vec3Ctor),
      vec4: getAPI(Vec4Ctor)
    };
  }
  const { mat4 } = wgpuMatrixAPI(Float32Array, Float32Array, Float32Array, Float32Array, Float32Array, Float32Array);
  wgpuMatrixAPI(Float64Array, Float64Array, Float64Array, Float64Array, Float64Array, Float64Array);
  wgpuMatrixAPI(ZeroArray, Array, Array, Array, Array, Array);
  const MIN_DISTANCE = 0.1;
  const MAX_DISTANCE = 10;
  class Camera {
    constructor(canvas) {
      this.target = [
        0,
        0,
        0
      ];
      this.distance = 3;
      this.rotationX = 0.3;
      this.rotationY = 3.5;
      this.isDragging = false;
      this.isPanning = false;
      this.lastInteractionTime = 0;
      this.lastX = 0;
      this.lastY = 0;
      this.viewScratch = new Float32Array(16);
      this.projScratch = new Float32Array(16);
      this.activeTouches = /* @__PURE__ */ new Map();
      this.lastPinchDistance = 0;
      this.lastTouchCenter = {
        x: 0,
        y: 0
      };
      this.isTouchPanning = false;
      this.upAxis = "-y";
      this.upVector = [
        0,
        -1,
        0
      ];
      this.poleEpsilon = 1e-3;
      this.version_ = 0;
      this.position = new Float32Array(3);
      this.updatePosition();
      canvas.addEventListener("contextmenu", (e) => e.preventDefault());
      canvas.addEventListener("mousedown", (e) => {
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        if (e.button === 0) {
          this.isDragging = true;
        } else if (e.button === 2) {
          this.isPanning = true;
        }
      });
      canvas.addEventListener("mousemove", (e) => {
        if (!this.isDragging && !this.isPanning) return;
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        if (this.isDragging) {
          this.applyOrbit(dx, dy);
        } else if (this.isPanning) {
          this.applyPan(dx, dy);
        }
        this.lastInteractionTime = performance.now();
        this.updatePosition();
      });
      canvas.addEventListener("mouseup", () => {
        this.isDragging = false;
        this.isPanning = false;
      });
      canvas.addEventListener("mouseleave", () => {
        this.isDragging = false;
        this.isPanning = false;
      });
      canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.distance *= 1 + e.deltaY * 1e-3;
        this.distance = Math.max(MIN_DISTANCE, Math.min(MAX_DISTANCE, this.distance));
        this.lastInteractionTime = performance.now();
        this.updatePosition();
      }, {
        passive: false
      });
      canvas.addEventListener("touchstart", (e) => {
        e.preventDefault();
        for (const touch of Array.from(e.changedTouches)) {
          this.activeTouches.set(touch.identifier, {
            x: touch.clientX,
            y: touch.clientY
          });
        }
        if (e.touches.length === 1) {
          const touch = e.touches[0];
          this.lastX = touch.clientX;
          this.lastY = touch.clientY;
          this.isDragging = true;
          this.isTouchPanning = false;
        } else if (e.touches.length === 2) {
          const t1 = e.touches[0];
          const t2 = e.touches[1];
          this.lastPinchDistance = this.getTouchDistance(t1, t2);
          this.lastTouchCenter = this.getTouchCenter(t1, t2);
          this.isDragging = false;
          this.isTouchPanning = true;
        }
      }, {
        passive: false
      });
      canvas.addEventListener("touchmove", (e) => {
        e.preventDefault();
        for (const touch of Array.from(e.changedTouches)) {
          if (this.activeTouches.has(touch.identifier)) {
            this.activeTouches.set(touch.identifier, {
              x: touch.clientX,
              y: touch.clientY
            });
          }
        }
        if (e.touches.length === 1 && this.isDragging) {
          const touch = e.touches[0];
          const dx = touch.clientX - this.lastX;
          const dy = touch.clientY - this.lastY;
          this.lastX = touch.clientX;
          this.lastY = touch.clientY;
          this.applyOrbit(dx, dy);
          this.lastInteractionTime = performance.now();
          this.updatePosition();
        } else if (e.touches.length === 2 && this.isTouchPanning) {
          const t1 = e.touches[0];
          const t2 = e.touches[1];
          const currentDistance = this.getTouchDistance(t1, t2);
          if (this.lastPinchDistance > 0) {
            const pinchRatio = this.lastPinchDistance / currentDistance;
            this.distance *= pinchRatio;
            this.distance = Math.max(MIN_DISTANCE, Math.min(MAX_DISTANCE, this.distance));
          }
          this.lastPinchDistance = currentDistance;
          const currentCenter = this.getTouchCenter(t1, t2);
          const dx = currentCenter.x - this.lastTouchCenter.x;
          const dy = currentCenter.y - this.lastTouchCenter.y;
          if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
            this.applyPan(dx, dy);
          }
          this.lastTouchCenter = currentCenter;
          this.lastInteractionTime = performance.now();
          this.updatePosition();
        }
      }, {
        passive: false
      });
      const handleTouchEnd = (e) => {
        e.preventDefault();
        for (const touch of Array.from(e.changedTouches)) {
          this.activeTouches.delete(touch.identifier);
        }
        if (e.touches.length === 1) {
          const touch = e.touches[0];
          this.lastX = touch.clientX;
          this.lastY = touch.clientY;
          this.isDragging = true;
          this.isTouchPanning = false;
          this.lastPinchDistance = 0;
        } else if (e.touches.length === 0) {
          this.isDragging = false;
          this.isPanning = false;
          this.isTouchPanning = false;
          this.lastPinchDistance = 0;
          this.activeTouches.clear();
        }
      };
      canvas.addEventListener("touchend", handleTouchEnd, {
        passive: false
      });
      canvas.addEventListener("touchcancel", handleTouchEnd, {
        passive: false
      });
    }
    get version() {
      return this.version_;
    }
    applyOrbit(dx, dy) {
      const baseAxis = this.upAxis.replace("-", "");
      const isNegative = this.upAxis.startsWith("-");
      let hSign = baseAxis === "z" ? 1 : -1;
      if (baseAxis === "y" && isNegative) hSign = 1;
      this.rotationY += hSign * dx * 0.01;
      this.rotationX += dy * 0.01;
      this.rotationX = Math.max(-Math.PI / 2 + this.poleEpsilon, Math.min(Math.PI / 2 - this.poleEpsilon, this.rotationX));
    }
    applyPan(dx, dy) {
      const panSpeed = this.distance * 2e-3;
      const { right, up } = this.getScreenSpaceVectors();
      this.target[0] -= (dx * right[0] - dy * up[0]) * panSpeed;
      this.target[1] -= (dx * right[1] - dy * up[1]) * panSpeed;
      this.target[2] -= (dx * right[2] - dy * up[2]) * panSpeed;
    }
    getTouchDistance(t1, t2) {
      const dx = t2.clientX - t1.clientX;
      const dy = t2.clientY - t1.clientY;
      return Math.sqrt(dx * dx + dy * dy);
    }
    getTouchCenter(t1, t2) {
      return {
        x: (t1.clientX + t2.clientX) / 2,
        y: (t1.clientY + t2.clientY) / 2
      };
    }
    updatePosition() {
      this.version_++;
      const cosX = Math.cos(this.rotationX);
      const sinX = Math.sin(this.rotationX);
      const cosY = Math.cos(this.rotationY);
      const sinY = Math.sin(this.rotationY);
      const sign = this.upAxis.startsWith("-") ? -1 : 1;
      const baseAxis = this.upAxis.replace("-", "");
      switch (baseAxis) {
        case "x":
          this.position[0] = this.target[0] + sign * sinX * this.distance;
          this.position[1] = this.target[1] + cosY * cosX * this.distance;
          this.position[2] = this.target[2] + sinY * cosX * this.distance;
          break;
        case "y":
          this.position[0] = this.target[0] + sinY * cosX * this.distance;
          this.position[1] = this.target[1] + sign * sinX * this.distance;
          this.position[2] = this.target[2] + cosY * cosX * this.distance;
          break;
        case "z":
          this.position[0] = this.target[0] + cosY * cosX * this.distance;
          this.position[1] = this.target[1] + sinY * cosX * this.distance;
          this.position[2] = this.target[2] + sign * sinX * this.distance;
          break;
      }
    }
    getScreenSpaceVectors() {
      const viewMatrix = this.getViewMatrix();
      return {
        right: [
          viewMatrix[0],
          viewMatrix[4],
          viewMatrix[8]
        ],
        up: [
          viewMatrix[1],
          viewMatrix[5],
          viewMatrix[9]
        ]
      };
    }
    setUpAxis(axis) {
      this.upAxis = axis;
      switch (axis) {
        case "x":
          this.upVector = [
            1,
            0,
            0
          ];
          break;
        case "-x":
          this.upVector = [
            -1,
            0,
            0
          ];
          break;
        case "y":
          this.upVector = [
            0,
            1,
            0
          ];
          break;
        case "-y":
          this.upVector = [
            0,
            -1,
            0
          ];
          break;
        case "z":
          this.upVector = [
            0,
            0,
            1
          ];
          break;
        case "-z":
          this.upVector = [
            0,
            0,
            -1
          ];
          break;
      }
      this.rotationX = 0.3;
      this.rotationY = 0.4;
      this.target = [
        0,
        0,
        0
      ];
      this.updatePosition();
    }
    getUpAxis() {
      return this.upAxis;
    }
    getOrbitState() {
      return [
        this.rotationX,
        this.rotationY,
        this.distance,
        this.target[0],
        this.target[1],
        this.target[2]
      ];
    }
    setOrbitState(state) {
      this.rotationX = state[0];
      this.rotationY = state[1];
      this.distance = Math.max(MIN_DISTANCE, Math.min(MAX_DISTANCE, state[2]));
      if (state.length === 6) {
        this.target = [
          state[3],
          state[4],
          state[5]
        ];
      }
      this.updatePosition();
    }
    isInteracting() {
      return this.isDragging || this.isPanning || this.isTouchPanning || performance.now() - this.lastInteractionTime < 200;
    }
    getViewMatrix() {
      return mat4.lookAt(this.position, this.target, this.upVector, this.viewScratch);
    }
    getProjectionMatrix(aspect) {
      return mat4.perspective(Math.PI / 4, aspect, 0.01, 100, this.projScratch);
    }
  }
  function extractFrustumPlanes(viewProj) {
    const normalizePlane = (p) => {
      const len = Math.sqrt(p[0] * p[0] + p[1] * p[1] + p[2] * p[2]);
      return [
        p[0] / len,
        p[1] / len,
        p[2] / len,
        p[3] / len
      ];
    };
    const left = [
      viewProj[3] + viewProj[0],
      viewProj[7] + viewProj[4],
      viewProj[11] + viewProj[8],
      viewProj[15] + viewProj[12]
    ];
    const right = [
      viewProj[3] - viewProj[0],
      viewProj[7] - viewProj[4],
      viewProj[11] - viewProj[8],
      viewProj[15] - viewProj[12]
    ];
    const bottom = [
      viewProj[3] + viewProj[1],
      viewProj[7] + viewProj[5],
      viewProj[11] + viewProj[9],
      viewProj[15] + viewProj[13]
    ];
    const top = [
      viewProj[3] - viewProj[1],
      viewProj[7] - viewProj[5],
      viewProj[11] - viewProj[9],
      viewProj[15] - viewProj[13]
    ];
    const near = [
      viewProj[3] + viewProj[2],
      viewProj[7] + viewProj[6],
      viewProj[11] + viewProj[10],
      viewProj[15] + viewProj[14]
    ];
    const far = [
      viewProj[3] - viewProj[2],
      viewProj[7] - viewProj[6],
      viewProj[11] - viewProj[10],
      viewProj[15] - viewProj[14]
    ];
    return {
      left: normalizePlane(left),
      right: normalizePlane(right),
      bottom: normalizePlane(bottom),
      top: normalizePlane(top),
      near: normalizePlane(near),
      far: normalizePlane(far)
    };
  }
  function isAABBInFrustum(min, max, frustum) {
    const planes = [
      frustum.left,
      frustum.right,
      frustum.bottom,
      frustum.top,
      frustum.near,
      frustum.far
    ];
    for (const plane of planes) {
      const px = plane[0] >= 0 ? max[0] : min[0];
      const py = plane[1] >= 0 ? max[1] : min[1];
      const pz = plane[2] >= 0 ? max[2] : min[2];
      if (plane[0] * px + plane[1] * py + plane[2] * pz + plane[3] < 0) {
        return false;
      }
    }
    return true;
  }
  const accumulateWGSL = "// Temporal accumulation - progressive average of current frame with history\n\nstruct AccumUniforms {\n    screenSize: vec2f,\n    weight: f32,\n}\n\n@group(0) @binding(0) var<uniform> params: AccumUniforms;\n@group(0) @binding(1) var currentTexture: texture_2d<f32>;\n@group(0) @binding(2) var historyTexture: texture_2d<f32>;\n@group(0) @binding(3) var outputTexture: texture_storage_2d<rgba16float, write>;\n\n@compute @workgroup_size(8, 8, 1)\nfn main(@builtin(global_invocation_id) gid: vec3u) {\n    let coord = vec2i(gid.xy);\n    if (coord.x >= i32(params.screenSize.x) || coord.y >= i32(params.screenSize.y)) { return; }\n\n    let current = textureLoad(currentTexture, coord, 0);\n    let history = textureLoad(historyTexture, coord, 0);\n    let blended = mix(history, current, params.weight);\n    textureStore(outputTexture, coord, blended);\n}\n";
  const axisWGSL = "// Axis helper rendering shader (RGB axes)\n\nstruct Uniforms {\n    vp: mat4x4f,\n}\n\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n\nstruct VertexOut {\n    @builtin(position) position: vec4f,\n    @location(0) color: vec3f,\n}\n\n@vertex\nfn vs(@location(0) pos: vec3f, @location(1) color: vec3f) -> VertexOut {\n    var out: VertexOut;\n    out.position = uniforms.vp * vec4f(pos, 1.0);\n    out.color = color;\n    return out;\n}\n\n@fragment\nfn fs(@location(0) color: vec3f) -> @location(0) vec4f {\n    return vec4f(color, 1.0);\n}\n";
  const blitWGSL = "// Fullscreen blit shader for displaying compute output\n\n@group(0) @binding(0) var blitTexture: texture_2d<f32>;\n@group(0) @binding(1) var blitSampler: sampler;\n\nstruct VertexOut {\n    @builtin(position) position: vec4f,\n    @location(0) uv: vec2f,\n}\n\n@vertex\nfn vs(@builtin(vertex_index) vertexIndex: u32) -> VertexOut {\n    var positions = array<vec2f, 3>(\n        vec2f(-1.0, -1.0),\n        vec2f(3.0, -1.0),\n        vec2f(-1.0, 3.0)\n    );\n    var uvs = array<vec2f, 3>(\n        vec2f(0.0, 1.0),\n        vec2f(2.0, 1.0),\n        vec2f(0.0, -1.0)\n    );\n\n    var out: VertexOut;\n    out.position = vec4f(positions[vertexIndex], 0.0, 1.0);\n    out.uv = uvs[vertexIndex];\n    return out;\n}\n\n@fragment\nfn fs(@location(0) uv: vec2f) -> @location(0) vec4f {\n    return textureSample(blitTexture, blitSampler, uv);\n}\n";
  const commonWGSL = "// Common constants and shared functions for volume rendering\n\nconst LOGICAL_BRICK_SIZE: f32 = 64.0;\nconst PHYSICAL_BRICK_SIZE: f32 = 66.0;\nconst ATLAS_SIZE: f32 = 660.0;\nconst ATLAS_GRID: u32 = 10u; // atlas slots per axis\nconst BORDER: f32 = 1.0;\nconst STEPS_PER_BRICK: f32 = 64.0;\nconst MAX_BRICK_TRAVERSALS: u32 = 512u;\nconst LOG2E: f32 = 1.4426950408889634; // pre computed LOG2E\n\n// Lighting constants\nconst AMBIENT: f32 = 0.3;\nconst DIFFUSE: f32 = 0.9;\nconst SPECULAR: f32 = 0.3;\nconst SHININESS: f32 = 32.0;\n\n// Random number generation\nfn hash(n: u32) -> u32 {\n    var x = n;\n    x = ((x >> 16u) ^ x) * 0x45d9f3bu;\n    x = ((x >> 16u) ^ x) * 0x45d9f3bu;\n    x = (x >> 16u) ^ x;\n    return x;\n}\n\nfn rand(seed: u32) -> f32 {\n    return f32(hash(seed)) / f32(0xffffffffu);\n}\n\nfn rayToSeed(rayDir: vec3f) -> u32 {\n    let x = u32((rayDir.x + 1.0) * 32768.0);\n    let y = u32((rayDir.y + 1.0) * 32768.0);\n    let z = u32((rayDir.z + 1.0) * 32768.0);\n    return x + y * 65536u + z * 17u;\n}\n\n// Coordinate transformations\nfn normalizedToVoxel(normalizedPos: vec3f, normalizedSize: vec3f, datasetSize: vec3f) -> vec3f {\n    let unitPos = (normalizedPos / normalizedSize) + 0.5;\n    return unitPos * datasetSize;\n}\n\nfn voxelToNormalized(voxelPos: vec3f, normalizedSize: vec3f, datasetSize: vec3f) -> vec3f {\n    let unitPos = voxelPos / datasetSize;\n    return (unitPos - 0.5) * normalizedSize;\n}\n\n// Ray-box intersection (invDir = 1 / rayDir); returns (tNear, tFar).\nfn intersectBox(rayOrigin: vec3f, invDir: vec3f, boxMin: vec3f, boxMax: vec3f) -> vec2f {\n    let t0 = (boxMin - rayOrigin) * invDir;\n    let t1 = (boxMax - rayOrigin) * invDir;\n    let tmin = min(t0, t1);\n    let tmax = max(t0, t1);\n    let tNear = max(max(tmin.x, tmin.y), tmin.z);\n    let tFar = min(min(tmax.x, tmax.y), tmax.z);\n    return vec2f(tNear, tFar);\n}\n\n// Phong lighting \u2014 lightDir points away from the surface (headlight: pass -rayDir)\nfn phongLighting(normal: vec3f, lightDir: vec3f, baseColor: vec3f) -> vec3f {\n    let N = normalize(normal);\n    let L = normalize(lightDir);\n    let V = L;\n    let R = reflect(-L, N);\n    let ambient = AMBIENT * baseColor;\n    let diffuse = DIFFUSE * max(dot(N, L), 0.0) * baseColor;\n    let specular = SPECULAR * pow(max(dot(R, V), 0.0), SHININESS) * vec3f(1.0);\n    return ambient + diffuse + specular;\n}\n\n// Window/Level: remap a density sub-range to [0,1] for contrast adjustment.\nfn applyWindow(density: f32, windowCenter: f32, windowWidth: f32) -> f32 {\n    let minVal = windowCenter - windowWidth * 0.5;\n    return clamp((density - minVal) / max(windowWidth, 0.001), 0.0, 1.0);\n}\n";
  const compositingWGSL = "// Volume compositing functions (front-to-back blending)\n\n// Compose a sample using transfer function lookup with windowing; `fade`\n// scales its emission (depth cue), not its opacity.\nfn composeSampleWindowed(density: f32, extinctionScale: f32, windowCenter: f32, windowWidth: f32, fade: f32, color: ptr<function, vec3f>, alpha: ptr<function, f32>) {\n    // Apply windowing to remap density to visible range\n    let windowedDensity = applyWindow(density, windowCenter, windowWidth);\n\n    if (windowedDensity > 0.01) {\n        // Sample 2D transfer function (256x1 texture) - use vec2f(coord, 0.5) for Safari compatibility\n        let tfColor = textureSampleLevel(tfTexture, tfSampler, vec2f(windowedDensity, 0.5), 0.0);\n        let sampleAlpha = 1.0 - exp2(-tfColor.a * extinctionScale);\n        *color += tfColor.rgb * fade * sampleAlpha * (1.0 - *alpha);\n        *alpha += sampleAlpha * (1.0 - *alpha);\n    }\n}\n\n// Compose a multi-channel additive sample (no TF \u2014 each channel has its own color/weight)\n// channelColor: pre-weighted sum of per-channel colors * densities\n// maxDensity: max across all channels (drives absorption)\nfn composeSampleAdditive(channelColor: vec3f, maxDensity: f32, extinctionScale: f32, color: ptr<function, vec3f>, alpha: ptr<function, f32>) {\n    if (maxDensity > 0.01) {\n        let sampleAlpha = 1.0 - exp2(-maxDensity * extinctionScale);\n        let normColor = channelColor / maxDensity; // normalise to avoid over-brightening\n        *color += normColor * sampleAlpha * (1.0 - *alpha);\n        *alpha += sampleAlpha * (1.0 - *alpha);\n    }\n}\n";
  const dvrWGSL = "// Direct Volume Rendering (DVR) - Front-to-back compositing with windowing\n\nfn rayMarchDVR(\n    rayOrigin: vec3f, rayDir: vec3f, tStart: f32, tEnd: f32,\n    normalizedSize: vec3f, datasetSize: vec3f\n) -> vec4f {\n    let maxDim = max(datasetSize.x, max(datasetSize.y, datasetSize.z));\n    let invDir = 1.0 / rayDir;\n\n    let windowCenter = uniforms.windowCenter;\n    let windowWidth = uniforms.windowWidth;\n\n    // precompute per-channel windowing constants, colours and opacities\n    // (colour alpha), plus a bitmask of the visible channels (alpha > 0)\n    var chLower: array<f32, 6>;\n    var chInvWidth: array<f32, 6>;\n    var chColor: array<vec3f, 6>;\n    var chOpacity: array<f32, 6>;\n    var visible = 0u;\n    if (NUM_CHANNELS > 1u) {\n        for (var ch = 0u; ch < NUM_CHANNELS; ch++) {\n            let ww = max(chWindowWidth(ch), 0.0001);\n            chLower[ch] = chWindowCenter(ch) - ww * 0.5;\n            chInvWidth[ch] = 1.0 / ww;\n            let c = uniforms.channelColors[ch];\n            chColor[ch] = c.rgb;\n            chOpacity[ch] = c.a;\n            if (c.a > 0.0) { visible |= 1u << ch; }\n        }\n    }\n\n    // precompute float normalisation \u2014 shared by single- and multi-channel\n    // paths (identity for uint data where floatMin=0, floatMax=1)\n    let floatInvRange = 1.0 / max(uniforms.floatMax - uniforms.floatMin, 0.0001);\n\n    let jitterFrac = rayJitter(rayDir);\n\n    var color = vec3f(0.0);\n    var alpha = 0.0;\n    var t = tStart;\n    var tSample = -1.0;  // sentinel: not yet initialized\n\n    for (var brickIter = 0u; brickIter < MAX_BRICK_TRAVERSALS; brickIter++) {\n        if (t >= tEnd) { break; }\n        if (alpha > uniforms.earlyExitAlpha) { break; }\n\n        let brick = setupBrick(rayOrigin, rayDir, invDir, t, tEnd, normalizedSize, datasetSize);\n\n        // Skip bricks (and, multi-channel, single channels of a brick) whose\n        // stored maximum can't clear the window: a channel below its window\n        // adds nothing, and samples at or below 0.01 composite nothing.\n        var mask = 0u;\n        var peak = 0.0;\n        if (brick.valid) {\n            if (NUM_CHANNELS > 1u) {\n                for (var ch = 0u; ch < NUM_CHANNELS; ch++) {\n                    if ((visible & (1u << ch)) == 0u) { continue; }\n                    let d = clamp((brickMax(brick.slot, ch, floatInvRange) - chLower[ch]) * chInvWidth[ch], 0.0, 1.0);\n                    if (d > 0.0) {\n                        mask |= 1u << ch;\n                        peak = max(peak, d * chOpacity[ch]);\n                    }\n                }\n            } else {\n                peak = applyWindow(brickMax(brick.slot, 0u, floatInvRange), windowCenter, windowWidth);\n            }\n        }\n        if (peak <= 0.01) {\n            t = nextBrickT(brick);\n            continue;\n        }\n\n        let extinctionScale = brick.stepSize * uniforms.densityScale * maxDim * 0.5 * LOG2E;\n\n        if (tSample < 0.0) {\n            // First valid brick: start the sampling comb with jitter\n            tSample = t + jitterFrac * brick.stepSize;\n        } else if (tSample < t) {\n            // after skipping bricks, advance by whole steps\n            // to preserve the jitter phase instead of snapping to t\n            let steps = ceil((t - tSample) / brick.stepSize);\n            tSample += steps * brick.stepSize;\n        }\n\n        for (var i = 0u; i < brick.numSteps; i++) {\n            if (tSample > brick.tEnd) { break; }\n\n            let pos = rayOrigin + rayDir * tSample;\n            let voxel = normalizedToVoxel(pos, normalizedSize, datasetSize);\n            let fade = depthFade(tSample);\n\n            if (NUM_CHANNELS > 1u) {\n                // Multi-channel: per-channel windowing + additive composite.\n                // A channel's opacity scales its density: what it absorbs and\n                // its share of the emitted colour.\n                var weightedColor = vec3f(0.0);\n                var maxDensity = 0.0;\n                for (var ch = 0u; ch < NUM_CHANNELS; ch++) {\n                    if ((mask & (1u << ch)) == 0u) { continue; }\n                    let raw = sampleAtlasChAffine(ch, voxel, brick.atlasOffset, brick.atlasScale);\n                    // Normalise raw float range to [0,1] BEFORE per-channel\n                    // windowing (identity for uint data).\n                    let norm = clamp((raw - uniforms.floatMin) * floatInvRange, 0.0, 1.0);\n                    let density = clamp((norm - chLower[ch]) * chInvWidth[ch], 0.0, 1.0) * chOpacity[ch];\n                    weightedColor += density * chColor[ch];\n                    maxDensity = max(maxDensity, density);\n                }\n                composeSampleAdditive(weightedColor * fade, maxDensity, extinctionScale, &color, &alpha);\n            } else {\n                // Single channel: TF-based DVR with windowing and float normalisation\n                let rawDensity = sampleAtlasAffine(voxel, brick.atlasOffset, brick.atlasScale);\n                let density = clamp((rawDensity - uniforms.floatMin) * floatInvRange, 0.0, 1.0);\n                composeSampleWindowed(density, extinctionScale, windowCenter, windowWidth, fade, &color, &alpha);\n            }\n\n            if (alpha > uniforms.earlyExitAlpha) { break; }\n            tSample += brick.stepSize;\n        }\n\n        t = nextBrickT(brick);\n    }\n\n    return vec4f(color, alpha);\n}\n";
  const isoWGSL = "// Isosurface rendering with Phong shading and windowing\n\nfn rayMarchISO(\n    rayOrigin: vec3f, rayDir: vec3f, tStart: f32, tEnd: f32,\n    normalizedSize: vec3f, datasetSize: vec3f, isoValue: f32\n) -> vec4f {\n    let invDir = 1.0 / rayDir;\n\n    // Get windowing parameters from uniforms\n    let windowCenter = uniforms.windowCenter;\n    let windowWidth = uniforms.windowWidth;\n\n    // precompute float normalisation\n    let floatInvRange = 1.0 / max(uniforms.floatMax - uniforms.floatMin, 0.0001);\n\n    let jitterFrac = rayJitter(rayDir);\n\n    var prevDensity = 0.0;\n    var prevT = tStart;\n    var t = tStart;\n    var tSample = -1.0;  // sentinel: not yet initialized\n\n    for (var brickIter = 0u; brickIter < MAX_BRICK_TRAVERSALS; brickIter++) {\n        if (t >= tEnd) { break; }\n\n        let brick = setupBrick(rayOrigin, rayDir, invDir, t, tEnd, normalizedSize, datasetSize);\n\n        // Unloaded, empty, or entirely below the iso value: no crossing inside.\n        if (!brick.valid ||\n            applyWindow(brickMax(brick.slot, 0u, floatInvRange), windowCenter, windowWidth) < isoValue) {\n            t = nextBrickT(brick);\n            // Below the iso value up to here: restart the bracket at the exit\n            prevDensity = 0.0;\n            prevT = brick.tEnd;\n            continue;\n        }\n\n        if (tSample < 0.0) {\n            tSample = t + jitterFrac * brick.stepSize;\n        } else if (tSample < t) {\n            let steps = ceil((t - tSample) / brick.stepSize);\n            tSample += steps * brick.stepSize;\n        }\n\n        for (var i = 0u; i < brick.numSteps; i++) {\n            if (tSample > brick.tEnd) { break; }\n\n            let pos = rayOrigin + rayDir * tSample;\n            let voxel = normalizedToVoxel(pos, normalizedSize, datasetSize);\n            let rawDensity = sampleAtlasAffine(voxel, brick.atlasOffset, brick.atlasScale);\n            // Normalize from raw float range to [0, 1] (no-op for uint data where floatMin=0, floatMax=1)\n            let normalizedDensity = clamp((rawDensity - uniforms.floatMin) * floatInvRange, 0.0, 1.0);\n            // Apply windowing to density for isosurface comparison\n            let density = applyWindow(normalizedDensity, windowCenter, windowWidth);\n\n            // Check for isosurface crossing (isoValue is in windowed space)\n            if (prevDensity < isoValue && density >= isoValue) {\n                let tSurface = refineIsoSurfaceWindowed(\n                    rayOrigin, rayDir, prevT, tSample, isoValue,\n                    normalizedSize, datasetSize,\n                    windowCenter, windowWidth\n                );\n                let surfacePos = rayOrigin + rayDir * tSurface;\n                let surfaceVoxel = normalizedToVoxel(surfacePos, normalizedSize, datasetSize);\n                // Look up the indirection for the actual surface brick, which may differ\n                // from the current brick when the crossing straddles a brick boundary\n                let surfaceBrickIdx = floor(surfaceVoxel / LOGICAL_BRICK_SIZE);\n                let surfaceIndirection = lookupIndirection(surfaceBrickIdx);\n                let surfaceLodScale = getLodScale(surfaceIndirection);\n                let gradient = computeGradient(surfaceVoxel, surfaceIndirection, surfaceLodScale);\n\n                if (length(gradient) >= 0.001) {\n                    let normal = -normalize(gradient);\n                    let tfColor = textureSampleLevel(tfTexture, tfSampler, vec2f(isoValue, 0.5), 0.0);\n                    let shaded = phongLighting(normal, -rayDir, tfColor.rgb);\n                    return vec4f(shaded * depthFade(tSurface), 1.0);\n                }\n            }\n\n            prevDensity = density;\n            prevT = tSample;\n            tSample += brick.stepSize;\n        }\n\n        t = nextBrickT(brick);\n    }\n\n    // No isosurface found\n    return vec4f(0.0, 0.0, 0.0, 0.0);\n}\n";
  const mipWGSL = "// Maximum Intensity Projection (MIP) rendering with windowing\n\nfn rayMarchMIP(\n    rayOrigin: vec3f, rayDir: vec3f, tStart: f32, tEnd: f32,\n    normalizedSize: vec3f, datasetSize: vec3f\n) -> vec4f {\n    let invDir = 1.0 / rayDir;\n\n    // Get windowing parameters from uniforms\n    let windowCenter = uniforms.windowCenter;\n    let windowWidth = uniforms.windowWidth;\n\n    // precompute per-channel windowing constants and premultiplied colours,\n    // plus a bitmask of the visible channels (alpha > 0)\n    var chLower: array<f32, 6>;\n    var chInvWidth: array<f32, 6>;\n    var chColor: array<vec3f, 6>;\n    var visible = 0u;\n    if (NUM_CHANNELS > 1u) {\n        for (var ch = 0u; ch < NUM_CHANNELS; ch++) {\n            let ww = max(chWindowWidth(ch), 0.0001);\n            chLower[ch] = chWindowCenter(ch) - ww * 0.5;\n            chInvWidth[ch] = 1.0 / ww;\n            let c = uniforms.channelColors[ch];\n            chColor[ch] = c.rgb * c.a;\n            if (c.a > 0.0) { visible |= 1u << ch; }\n        }\n    }\n\n    // precompute float normalisation\n    let floatInvRange = 1.0 / max(uniforms.floatMax - uniforms.floatMin, 0.0001);\n\n    let jitterFrac = rayJitter(rayDir);\n\n    // Windowed, depth-faded maxima: single-channel scalar, multi per channel.\n    // Fading before the maximum (depth-weighted MIP) lets nearer structures\n    // win over brighter ones deep behind them.\n    var maxDensity = 0.0;\n    var chMax: array<f32, 6>;\n    var t = tStart;\n    var tSample = -1.0;\n\n    for (var brickIter = 0u; brickIter < MAX_BRICK_TRAVERSALS; brickIter++) {\n        if (t >= tEnd) { break; }\n\n        let brick = setupBrick(rayOrigin, rayDir, invDir, t, tEnd, normalizedSize, datasetSize);\n\n        // Channels whose stored maximum could still raise their running\n        // maximum; once none can (even at full intensity, faded to here) the\n        // ray is done. The fade only falls along the ray, so the brick's entry\n        // bounds it.\n        let fadeHere = depthFade(t);\n        var mask = 0u;\n        var open = false;\n        if (NUM_CHANNELS > 1u) {\n            for (var ch = 0u; ch < NUM_CHANNELS; ch++) {\n                if ((visible & (1u << ch)) == 0u || chMax[ch] >= fadeHere) { continue; }\n                open = true;\n                if (brick.valid) {\n                    let d = clamp((brickMax(brick.slot, ch, floatInvRange) - chLower[ch]) * chInvWidth[ch], 0.0, 1.0);\n                    if (d * fadeHere > chMax[ch]) { mask |= 1u << ch; }\n                }\n            }\n        } else {\n            open = maxDensity < fadeHere;\n            if (brick.valid && applyWindow(brickMax(brick.slot, 0u, floatInvRange), windowCenter, windowWidth) * fadeHere > maxDensity) {\n                mask = 1u;\n            }\n        }\n        if (!open) { break; }\n        if (mask == 0u) {\n            t = nextBrickT(brick);\n            continue;\n        }\n\n        if (tSample < 0.0) {\n            tSample = t + jitterFrac * brick.stepSize;\n        } else if (tSample < t) {\n            let steps = ceil((t - tSample) / brick.stepSize);\n            tSample += steps * brick.stepSize;\n        }\n\n        for (var i = 0u; i < brick.numSteps; i++) {\n            if (tSample > brick.tEnd) { break; }\n\n            let pos = rayOrigin + rayDir * tSample;\n            let voxel = normalizedToVoxel(pos, normalizedSize, datasetSize);\n            let fade = depthFade(tSample);\n\n            if (NUM_CHANNELS > 1u) {\n                for (var ch = 0u; ch < NUM_CHANNELS; ch++) {\n                    if ((mask & (1u << ch)) == 0u) { continue; }\n                    let raw = sampleAtlasChAffine(ch, voxel, brick.atlasOffset, brick.atlasScale);\n                    let norm = clamp((raw - uniforms.floatMin) * floatInvRange, 0.0, 1.0);\n                    let density = clamp((norm - chLower[ch]) * chInvWidth[ch], 0.0, 1.0);\n                    chMax[ch] = max(chMax[ch], density * fade);\n                }\n            } else {\n                let rawDensity = sampleAtlasAffine(voxel, brick.atlasOffset, brick.atlasScale);\n                let density = clamp((rawDensity - uniforms.floatMin) * floatInvRange, 0.0, 1.0);\n                maxDensity = max(maxDensity, applyWindow(density, windowCenter, windowWidth) * fade);\n            }\n\n            tSample += brick.stepSize;\n        }\n\n        t = nextBrickT(brick);\n    }\n\n    if (NUM_CHANNELS > 1u) {\n        // Composite per-channel max densities with channel colors\n        var rgb = vec3f(0.0);\n        var peak = 0.0;\n        for (var ch = 0u; ch < NUM_CHANNELS; ch++) {\n            if ((visible & (1u << ch)) == 0u) { continue; }\n            rgb += chMax[ch] * chColor[ch];\n            peak = max(peak, chMax[ch]);\n        }\n        return vec4f(rgb, peak);\n    }\n\n    // Single-channel: TF lookup at the (already windowed) maximum\n    let windowedDensity = maxDensity;\n    let tfColor = textureSampleLevel(tfTexture, tfSampler, vec2f(windowedDensity, 0.5), 0.0);\n    // Premultiplied output: alpha = windowed max density so the compute\n    // entry point composites the background correctly.\n    return vec4f(tfColor.rgb * windowedDensity, windowedDensity);\n}\n";
  const raymarchingWGSL = "// Ray marching core - brick traversal and integration\n\n// Brick setup information\nstruct BrickInfo {\n    indirection: vec4u,\n    lodScale: f32,\n    tEnd: f32,\n    numSteps: u32,\n    stepSize: f32,\n    valid: bool,\n    // Linear atlas slot index (for slotMax)\n    slot: u32,\n    // affine atlas transform: atlasPos = atlasOffset + voxelPos * atlasScale\n    // precomputed per brick to replace fmod + divides in the hot loop\n    atlasOffset: vec3f,\n    atlasScale: f32,\n}\n\n// Set up brick traversal parameters\nfn setupBrick(\n    rayOrigin: vec3f, rayDir: vec3f, invDir: vec3f, t: f32, tEnd: f32,\n    normalizedSize: vec3f, datasetSize: vec3f\n) -> BrickInfo {\n    var info: BrickInfo;\n\n    let samplePos = rayOrigin + rayDir * t;\n    let voxelPos = clamp(\n        normalizedToVoxel(samplePos, normalizedSize, datasetSize),\n        vec3f(0.0),\n        datasetSize - vec3f(0.001)\n    );\n    let brickIndex = floor(voxelPos / LOGICAL_BRICK_SIZE);\n\n    let brickMinVoxel = brickIndex * LOGICAL_BRICK_SIZE;\n    let brickMaxVoxel = brickMinVoxel + LOGICAL_BRICK_SIZE;\n    let brickMinWorld = voxelToNormalized(brickMinVoxel, normalizedSize, datasetSize);\n    let brickMaxWorld = voxelToNormalized(brickMaxVoxel, normalizedSize, datasetSize);\n\n    let tBrick = intersectBox(rayOrigin, invDir, brickMinWorld, brickMaxWorld);\n    info.tEnd = min(tBrick.y, tEnd);\n\n    info.indirection = lookupIndirection(brickIndex);\n    // w=0 means not loaded, w=255 means known empty - both are invalid\n    info.valid = info.indirection.w > 0u && info.indirection.w < 255u;\n\n    if (info.valid) {\n        info.lodScale = getLodScale(info.indirection);\n        info.slot = (info.indirection.z * ATLAS_GRID + info.indirection.y) * ATLAS_GRID + info.indirection.x;\n\n        // LOD-adaptive step size \u2014 coarse bricks use larger steps\n        // compositing uses exact Beer-Lambert (1 - exp2)\n        let brickWorldSize = length(brickMaxWorld - brickMinWorld);\n        let brickLength = info.tEnd - t;\n        let lodStepMul = min(info.lodScale, 4.0);\n        info.stepSize = (brickWorldSize / STEPS_PER_BRICK) * lodStepMul * uniforms.stepScale;\n        info.numSteps = max(1u, u32(ceil(brickLength / info.stepSize)) + 1u);\n\n        // precompute affine atlas transform for the hot loop\n        let coarseBrickOrigin = floor(brickIndex / info.lodScale) * info.lodScale * LOGICAL_BRICK_SIZE;\n        info.atlasScale = 1.0 / (info.lodScale * ATLAS_SIZE);\n        // BORDER only \u2014 must match the corrected sampleAtlas / sampleAtlasCh\n        // (no extra half-texel; see sampling.wgsl for the derivation).\n        info.atlasOffset = vec3f(info.indirection.xyz) * PHYSICAL_BRICK_SIZE / ATLAS_SIZE\n                         + BORDER / ATLAS_SIZE\n                         - coarseBrickOrigin * info.atlasScale;\n    }\n\n    return info;\n}\n\n// Sample-comb offset in [0, 1) for this ray: a per-pixel random start\n// advanced by the golden ratio each frame, so the accumulated TAA frames\n// cover the step evenly rather than at random.\nfn rayJitter(rayDir: vec3f) -> f32 {\n    if (uniforms.jitter == 0u) { return 0.0; }\n    return fract(rand(rayToSeed(rayDir)) + f32(uniforms.frameIndex % 4096u) * 0.618034);\n}\n\n// Depth cue (core/depth-cue.ts): emission fades with distance `t` from the\n// camera; 1 = no fade.\nfn depthFade(t: f32) -> f32 {\n    return exp(-uniforms.depthCueScale * max(0.0, t - uniforms.depthCueNear));\n}\n\n// Ray parameter just past a brick's exit (scale-sensitive epsilon)\nfn nextBrickT(brick: BrickInfo) -> f32 {\n    return brick.tEnd + max(0.0001, brick.tEnd * 1e-6);\n}\n\n// Largest normalised value channel `ch` holds in an atlas slot, from the\n// per-slot maxima (slot-max.wgsl). Every sample in the brick is at most this.\nfn brickMax(slot: u32, ch: u32, floatInvRange: f32) -> f32 {\n    let raw = slotMax[slot * 2u + ch / 4u][ch % 4u];\n    return clamp((raw - uniforms.floatMin) * floatInvRange, 0.0, 1.0);\n}\n\n// Refine isosurface position using bisection with windowing.\n// Uses sampleWithIndirection so bisection across brick boundaries is correct.\nfn refineIsoSurfaceWindowed(\n    rayOrigin: vec3f, rayDir: vec3f, tLow: f32, tHigh: f32, isoValue: f32,\n    normalizedSize: vec3f, datasetSize: vec3f,\n    windowCenter: f32, windowWidth: f32\n) -> f32 {\n    var lo = tLow;\n    var hi = tHigh;\n    for (var i = 0u; i < 4u; i++) {\n        let mid = (lo + hi) * 0.5;\n        let pos = rayOrigin + rayDir * mid;\n        let voxel = normalizedToVoxel(pos, normalizedSize, datasetSize);\n        let rawDensity = sampleWithIndirection(voxel);\n        let normalizedDensity = clamp((rawDensity - uniforms.floatMin) / max(uniforms.floatMax - uniforms.floatMin, 0.0001), 0.0, 1.0);\n        let density = applyWindow(normalizedDensity, windowCenter, windowWidth);\n        if (density >= isoValue) { hi = mid; } else { lo = mid; }\n    }\n    return (lo + hi) * 0.5;\n}\n";
  const samplingWGSL = "// Volume sampling functions with indirection table support\n\n// Indirection table lookup (exact integer lookup, no interpolation)\nfn lookupIndirection(brickIndex: vec3f) -> vec4u {\n    return textureLoad(indirectionTexture, vec3i(brickIndex), 0);\n}\n\n// Get the scale factor for a LOD level\nfn getLodScale(indirection: vec4u) -> f32 {\n    // w channel stores lod+1 (0 = not loaded, 1+ = lod level, 255 = empty)\n    let lodLevel = f32(indirection.w) - 1.0;\n    return exp2(lodLevel);\n}\n\n// Sample from the atlas texture using indirection mapping\nfn sampleAtlas(voxelPos: vec3f, indirection: vec4u, lodScale: f32) -> f32 {\n    // Position within the logical brick [0, LOGICAL_BRICK_SIZE)\n    let posInBrick = (voxelPos % (LOGICAL_BRICK_SIZE * lodScale)) / lodScale;\n    // Compute atlas base from integer slot indices (exact, no precision loss)\n    let atlasBase = vec3f(indirection.xyz) * PHYSICAL_BRICK_SIZE / ATLAS_SIZE;\n    // Offset by BORDER to skip the border voxel. posInBrick already carries\n    // the voxel-centre +0.5 (voxel i's centre lies at continuous coord i+0.5),\n    // so an extra +0.5 here shifted every sample by half a texel \u2014 half a\n    // *coarse* voxel at LOD>0 \u2014 misaligning adjacent LODs at transitions.\n    let atlasPos = atlasBase + ((posInBrick + BORDER) / ATLAS_SIZE);\n    return textureSampleLevel(volumeTexture, volumeSampler, atlasPos, 0.0).r;\n}\n\n// Per-channel window uniforms are packed as array<vec4f, 2> (ch0\u20133 in [0],\n// ch4\u20135 in [1].xy). Index with ch/4, ch%4.\nfn chWindowCenter(ch: u32) -> f32 {\n    return uniforms.channelWindowCenter[ch / 4u][ch % 4u];\n}\nfn chWindowWidth(ch: u32) -> f32 {\n    return uniforms.channelWindowWidth[ch / 4u][ch % 4u];\n}\n\nfn sampleAtlasChTexture(ch: u32, atlasPos: vec3f) -> f32 {\n    switch (ch) {\n        case 0u: { return textureSampleLevel(volumeTexture,  volumeSampler, atlasPos, 0.0).r; }\n        case 1u: { return textureSampleLevel(volumeTexture1, volumeSampler, atlasPos, 0.0).r; }\n        case 2u: { return textureSampleLevel(volumeTexture2, volumeSampler, atlasPos, 0.0).r; }\n        case 3u: { return textureSampleLevel(volumeTexture3, volumeSampler, atlasPos, 0.0).r; }\n        case 4u: { return textureSampleLevel(volumeTexture4, volumeSampler, atlasPos, 0.0).r; }\n        default: { return textureSampleLevel(volumeTexture5, volumeSampler, atlasPos, 0.0).r; }\n    }\n}\n\n// Sample from a specific channel atlas using the shared indirection mapping\nfn sampleAtlasCh(ch: u32, voxelPos: vec3f, indirection: vec4u, lodScale: f32) -> f32 {\n    let posInBrick = (voxelPos % (LOGICAL_BRICK_SIZE * lodScale)) / lodScale;\n    let atlasBase = vec3f(indirection.xyz) * PHYSICAL_BRICK_SIZE / ATLAS_SIZE;\n    let atlasPos = atlasBase + ((posInBrick + BORDER) / ATLAS_SIZE);\n    return sampleAtlasChTexture(ch, atlasPos);\n}\n\n// hot-path atlas sampling using precomputed affine transform\n// atlasOffset and atlasScale are computed once per brick in setupBrick\nfn sampleAtlasAffine(voxelPos: vec3f, atlasOffset: vec3f, atlasScale: f32) -> f32 {\n    let atlasPos = atlasOffset + voxelPos * atlasScale;\n    return textureSampleLevel(volumeTexture, volumeSampler, atlasPos, 0.0).r;\n}\n\n// multi-channel variant of the affine hot-path sampler.\nfn sampleAtlasChAffine(ch: u32, voxelPos: vec3f, atlasOffset: vec3f, atlasScale: f32) -> f32 {\n    let atlasPos = atlasOffset + voxelPos * atlasScale;\n    return sampleAtlasChTexture(ch, atlasPos);\n}\n\n// Sample with full indirection lookup\nfn sampleWithIndirection(voxelPos: vec3f) -> f32 {\n    let brickIndex = floor(voxelPos / LOGICAL_BRICK_SIZE);\n    let indirection = lookupIndirection(brickIndex);\n    // w=0: not loaded, w=255: known empty brick - both return 0\n    if (indirection.w == 0u || indirection.w == 255u) { return 0.0; }\n    let lodScale = getLodScale(indirection);\n    return sampleAtlas(voxelPos, indirection, lodScale);\n}\n\n// Sample at an offset, reusing the center brick's indirection when the offset\n// stays in the same brick. Falls back to full lookup at brick boundaries.\nfn sampleGradientOffset(\n    offsetPos: vec3f,\n    centerBrickIndex: vec3f,\n    indirection: vec4u,\n    lodScale: f32,\n) -> f32 {\n    let offsetBrickIndex = floor(offsetPos / LOGICAL_BRICK_SIZE);\n    if (all(offsetBrickIndex == centerBrickIndex)) {\n        return sampleAtlas(offsetPos, indirection, lodScale);\n    }\n    return sampleWithIndirection(offsetPos);\n}\n\n// Compute gradient at a position (for isosurface normals)\nfn computeGradient(voxelPos: vec3f, indirection: vec4u, lodScale: f32) -> vec3f {\n    let h = lodScale;\n    let centerBrickIndex = floor(voxelPos / LOGICAL_BRICK_SIZE);\n    let dx = sampleGradientOffset(voxelPos + vec3f(h, 0.0, 0.0), centerBrickIndex, indirection, lodScale) -\n             sampleGradientOffset(voxelPos - vec3f(h, 0.0, 0.0), centerBrickIndex, indirection, lodScale);\n    let dy = sampleGradientOffset(voxelPos + vec3f(0.0, h, 0.0), centerBrickIndex, indirection, lodScale) -\n             sampleGradientOffset(voxelPos - vec3f(0.0, h, 0.0), centerBrickIndex, indirection, lodScale);\n    let dz = sampleGradientOffset(voxelPos + vec3f(0.0, 0.0, h), centerBrickIndex, indirection, lodScale) -\n             sampleGradientOffset(voxelPos - vec3f(0.0, 0.0, h), centerBrickIndex, indirection, lodScale);\n    return vec3f(dx, dy, dz);\n}\n";
  const slicePlanesWGSL = "// Axis-aligned slice planes: three instanced quads (X, Y, Z) sampled from the atlas.\n\nstruct VertexOut {\n    @builtin(position) position: vec4f,\n    @location(0)       voxelPos: vec3f,\n}\n\n@vertex\nfn vs(\n    @builtin(vertex_index)   vi: u32,\n    @builtin(instance_index) ii: u32,\n) -> VertexOut {\n    var out: VertexOut;\n    out.voxelPos = vec3f(0.0);\n\n    // Per-instance enable check \u2014 clip away disabled planes\n    var enabled = false;\n    if      (ii == 0u) { enabled = uniforms.sliceXEnabled != 0u; }\n    else if (ii == 1u) { enabled = uniforms.sliceYEnabled != 0u; }\n    else               { enabled = uniforms.sliceZEnabled != 0u; }\n\n    if (!enabled) {\n        out.position = vec4f(2.0, 2.0, 2.0, 1.0); // outside NDC, triangle discarded\n        return out;\n    }\n\n    // Two-triangle quad (CCW): UV at each corner\n    let quad_uv = array<vec2f, 6>(\n        vec2f(0.0, 0.0), vec2f(1.0, 0.0), vec2f(0.0, 1.0),\n        vec2f(1.0, 0.0), vec2f(1.0, 1.0), vec2f(0.0, 1.0),\n    );\n    let uv = quad_uv[vi];\n    let ns = uniforms.normalizedSize;\n    var pos = vec3f(0.0);\n\n    if (ii == 0u) {\n        // X-slice: YZ quad, X locked\n        pos = vec3f(\n            (uniforms.slicePositions.x - 0.5) * ns.x,\n            (uv.x - 0.5) * ns.y,\n            (uv.y - 0.5) * ns.z,\n        );\n    } else if (ii == 1u) {\n        // Y-slice: XZ quad, Y locked\n        pos = vec3f(\n            (uv.x - 0.5) * ns.x,\n            (uniforms.slicePositions.y - 0.5) * ns.y,\n            (uv.y - 0.5) * ns.z,\n        );\n    } else {\n        // Z-slice: XY quad, Z locked\n        pos = vec3f(\n            (uv.x - 0.5) * ns.x,\n            (uv.y - 0.5) * ns.y,\n            (uniforms.slicePositions.z - 0.5) * ns.z,\n        );\n    }\n\n    out.position = uniforms.mvp * vec4f(pos, 1.0);\n    out.voxelPos = normalizedToVoxel(pos, ns, uniforms.datasetSize);\n    return out;\n}\n\n@fragment\nfn fs(@location(0) voxelPos: vec3f) -> @location(0) vec4f {\n    // The same image as the 2D slice panels, opaque over the background.\n    return vec4f(sliceOverBackground(sampleSliceColor(voxelPos), uniforms.background), 1.0);\n}\n";
  const sliceSampleWGSL = "// Cross-section colour at one point: shared by the 3D slice planes and the 2D\n// slice panels, so both show the same image. Needs a `uniforms` with\n// datasetSize, numChannels, floatMin/floatMax, windowCenter/windowWidth and\n// the per-channel colours and windows.\n\n// Premultiplied (rgb, alpha) at `voxelPos` (finest-level voxel units).\n// Multichannel adds the windowed channels in their colours, as MIP composites\n// its maxima; one channel is windowed through the transfer function. Bricks\n// not loaded yet, and known-empty ones, are transparent.\nfn sampleSliceColor(voxelPos: vec3f) -> vec4f {\n    let p = clamp(voxelPos, vec3f(0.0), uniforms.datasetSize - vec3f(0.001));\n    let indirection = lookupIndirection(floor(p / LOGICAL_BRICK_SIZE));\n    if (indirection.w == 0u || indirection.w == 255u) { return vec4f(0.0); }\n    let lodScale = getLodScale(indirection);\n    let floatInvRange = 1.0 / max(uniforms.floatMax - uniforms.floatMin, 0.0001);\n\n    if (uniforms.numChannels > 1u) {\n        var rgb = vec3f(0.0);\n        var peak = 0.0;\n        for (var ch = 0u; ch < uniforms.numChannels; ch++) {\n            let c = uniforms.channelColors[ch];\n            if (c.a <= 0.0) { continue; }\n            let raw = sampleAtlasCh(ch, p, indirection, lodScale);\n            let norm = clamp((raw - uniforms.floatMin) * floatInvRange, 0.0, 1.0);\n            let ww = max(chWindowWidth(ch), 0.0001);\n            let d = clamp((norm - (chWindowCenter(ch) - ww * 0.5)) / ww, 0.0, 1.0);\n            rgb += d * c.rgb * c.a;\n            peak = max(peak, d);\n        }\n        return vec4f(rgb, peak);\n    }\n\n    let raw = sampleAtlas(p, indirection, lodScale);\n    let density = clamp((raw - uniforms.floatMin) * floatInvRange, 0.0, 1.0);\n    let w = applyWindow(density, uniforms.windowCenter, uniforms.windowWidth);\n    let tf = textureSampleLevel(tfTexture, tfSampler, vec2f(w, 0.5), 0.0);\n    return vec4f(tf.rgb * tf.a, tf.a);\n}\n\n// Opaque colour of a cross-section point over the background.\nfn sliceOverBackground(c: vec4f, background: vec4f) -> vec3f {\n    return min(c.rgb + background.rgb * (1.0 - c.a), vec3f(1.0));\n}\n";
  const sliceViewWGSL = "// 2D slice panel: one axis-aligned cross-section, looked at straight on, with\n// crosshair lines through the cursor (the panel's centre) marking the other\n// two planes.\n\nstruct VertexOut {\n    @builtin(position) position: vec4f,\n}\n\n@vertex\nfn vs(@builtin(vertex_index) vi: u32) -> VertexOut {\n    let corners = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));\n    var out: VertexOut;\n    out.position = vec4f(corners[vi], 0.0, 1.0);\n    return out;\n}\n\n@fragment\nfn fs(@builtin(position) frag: vec4f) -> @location(0) vec4f {\n    // Device pixels from the panel centre (y down).\n    let px = frag.xy - uniforms.screenSize * 0.5;\n    let world = uniforms.center\n        + uniforms.axisRight * (px.x * uniforms.worldPerPixel)\n        + uniforms.axisDown * (px.y * uniforms.worldPerPixel);\n    let unit = world / uniforms.normalizedSize + 0.5;\n\n    var color = uniforms.outside.rgb;\n    if (all(unit >= vec3f(0.0)) && all(unit <= vec3f(1.0))) {\n        color = sliceOverBackground(sampleSliceColor(unit * uniforms.datasetSize), uniforms.background);\n    }\n\n    let hw = uniforms.crosshairWidth * 0.5;\n    if (hw > 0.0) {\n        let right = uniforms.crosshairRight;\n        let down = uniforms.crosshairDown;\n        if (px.x >= -hw && px.x < hw) {\n            color = mix(color, right.rgb, right.a);\n        } else if (px.y >= -hw && px.y < hw) {\n            color = mix(color, down.rgb, down.a);\n        }\n    }\n    return vec4f(color, 1.0);\n}\n";
  const slotMaxWGSL = "// Per-slot channel maxima for empty-space skipping. One workgroup reduces one\n// job (slot * SLOT_STRIDE + channel) over the whole physical brick \u2014 border\n// included, since trilinear samples near a brick face blend in border voxels.\n\nconst PHYSICAL_BRICK_SIZE: u32 = 66u;\nconst ATLAS_GRID: u32 = 10u;\nconst SLOT_STRIDE: u32 = 8u;\nconst THREADS: u32 = 128u;\n\n@group(0) @binding(0) var<storage, read> jobs: array<u32>;\n@group(0) @binding(1) var<storage, read_write> slotMax: array<f32>;\n@group(0) @binding(2) var atlas0: texture_3d<f32>;\n@group(0) @binding(3) var atlas1: texture_3d<f32>;\n@group(0) @binding(4) var atlas2: texture_3d<f32>;\n@group(0) @binding(5) var atlas3: texture_3d<f32>;\n@group(0) @binding(6) var atlas4: texture_3d<f32>;\n@group(0) @binding(7) var atlas5: texture_3d<f32>;\n\nvar<workgroup> partial: array<f32, THREADS>;\n\n// Max over this thread's share of the brick's rows (one row = 66 voxels in x).\nfn rowsMax(atlas: texture_3d<f32>, origin: vec3u, thread: u32) -> f32 {\n    let b = PHYSICAL_BRICK_SIZE;\n    var m = -1e30;\n    for (var row = thread; row < b * b; row += THREADS) {\n        let start = origin + vec3u(0u, row % b, row / b);\n        for (var x = 0u; x < b; x++) {\n            m = max(m, textureLoad(atlas, start + vec3u(x, 0u, 0u), 0).r);\n        }\n    }\n    return m;\n}\n\n@compute @workgroup_size(THREADS)\nfn main(\n    @builtin(workgroup_id) wg: vec3u,\n    @builtin(local_invocation_index) thread: u32,\n) {\n    let job = jobs[wg.x];\n    let slot = job / SLOT_STRIDE;\n    let g = ATLAS_GRID;\n    let origin = vec3u(slot % g, (slot / g) % g, slot / (g * g)) * PHYSICAL_BRICK_SIZE;\n\n    var m: f32;\n    switch (job % SLOT_STRIDE) {\n        case 0u: { m = rowsMax(atlas0, origin, thread); }\n        case 1u: { m = rowsMax(atlas1, origin, thread); }\n        case 2u: { m = rowsMax(atlas2, origin, thread); }\n        case 3u: { m = rowsMax(atlas3, origin, thread); }\n        case 4u: { m = rowsMax(atlas4, origin, thread); }\n        default: { m = rowsMax(atlas5, origin, thread); }\n    }\n    partial[thread] = m;\n    workgroupBarrier();\n\n    for (var stride = THREADS / 2u; stride > 0u; stride /= 2u) {\n        if (thread < stride) {\n            partial[thread] = max(partial[thread], partial[thread + stride]);\n        }\n        workgroupBarrier();\n    }\n    if (thread == 0u) {\n        slotMax[job] = partial[0];\n    }\n}\n";
  function typeInfo(type) {
    switch (type) {
      case "f32":
      case "u32":
      case "i32":
        return {
          size: 4,
          align: 4
        };
      case "vec2f":
        return {
          size: 8,
          align: 8
        };
      case "vec3f":
        return {
          size: 12,
          align: 16
        };
      case "vec4f":
        return {
          size: 16,
          align: 16
        };
      case "mat4x4f":
        return {
          size: 64,
          align: 16
        };
      default: {
        const m = type.match(/^array<vec4f, (\d+)>$/);
        if (!m) throw new Error(`Unknown WGSL type: ${type}`);
        return {
          size: 16 * Number(m[1]),
          align: 16
        };
      }
    }
  }
  function alignUp(offset, align) {
    return offset + align - 1 & ~(align - 1);
  }
  function defineUniformStruct(fields) {
    let offset = 0;
    let maxAlign = 0;
    const offsets = {};
    const lines = [];
    for (const { name, type } of fields) {
      const info = typeInfo(type);
      offset = alignUp(offset, info.align);
      offsets[name] = offset;
      lines.push(`    ${name}: ${type},`);
      offset += info.size;
      maxAlign = Math.max(maxAlign, info.align);
    }
    offset = alignUp(offset, maxAlign);
    return {
      fields: lines.join("\n"),
      offsets,
      size: offset
    };
  }
  const COMPUTE_UNIFORMS = defineUniformStruct([
    {
      name: "inverseViewProj",
      type: "mat4x4f"
    },
    {
      name: "cameraPos",
      type: "vec3f"
    },
    {
      name: "datasetSize",
      type: "vec3f"
    },
    {
      name: "normalizedSize",
      type: "vec3f"
    },
    {
      name: "isoValue",
      type: "f32"
    },
    {
      name: "screenSize",
      type: "vec2f"
    },
    {
      name: "frameIndex",
      type: "u32"
    },
    {
      name: "jitter",
      type: "u32"
    },
    {
      name: "windowCenter",
      type: "f32"
    },
    {
      name: "windowWidth",
      type: "f32"
    },
    {
      name: "floatMin",
      type: "f32"
    },
    {
      name: "floatMax",
      type: "f32"
    },
    {
      name: "clipMin",
      type: "vec3f"
    },
    {
      name: "densityScale",
      type: "f32"
    },
    {
      name: "clipMax",
      type: "vec3f"
    },
    {
      name: "channelColors",
      type: "array<vec4f, 6>"
    },
    {
      name: "channelWindowCenter",
      type: "array<vec4f, 2>"
    },
    {
      name: "channelWindowWidth",
      type: "array<vec4f, 2>"
    },
    {
      name: "background",
      type: "vec4f"
    },
    {
      name: "earlyExitAlpha",
      type: "f32"
    },
    {
      name: "stepScale",
      type: "f32"
    },
    {
      name: "depthCueNear",
      type: "f32"
    },
    {
      name: "depthCueScale",
      type: "f32"
    }
  ]);
  const SLICE_UNIFORMS = defineUniformStruct([
    {
      name: "mvp",
      type: "mat4x4f"
    },
    {
      name: "normalizedSize",
      type: "vec3f"
    },
    {
      name: "datasetSize",
      type: "vec3f"
    },
    {
      name: "windowCenter",
      type: "f32"
    },
    {
      name: "windowWidth",
      type: "f32"
    },
    {
      name: "floatMin",
      type: "f32"
    },
    {
      name: "floatMax",
      type: "f32"
    },
    {
      name: "slicePositions",
      type: "vec3f"
    },
    {
      name: "sliceXEnabled",
      type: "u32"
    },
    {
      name: "sliceYEnabled",
      type: "u32"
    },
    {
      name: "sliceZEnabled",
      type: "u32"
    },
    {
      name: "numChannels",
      type: "u32"
    },
    {
      name: "channelColors",
      type: "array<vec4f, 6>"
    },
    {
      name: "channelWindowCenter",
      type: "array<vec4f, 2>"
    },
    {
      name: "channelWindowWidth",
      type: "array<vec4f, 2>"
    },
    {
      name: "background",
      type: "vec4f"
    }
  ]);
  const SLICE_VIEW_UNIFORMS = defineUniformStruct([
    {
      name: "center",
      type: "vec3f"
    },
    {
      name: "worldPerPixel",
      type: "f32"
    },
    {
      name: "axisRight",
      type: "vec3f"
    },
    {
      name: "crosshairWidth",
      type: "f32"
    },
    {
      name: "axisDown",
      type: "vec3f"
    },
    {
      name: "numChannels",
      type: "u32"
    },
    {
      name: "normalizedSize",
      type: "vec3f"
    },
    {
      name: "windowCenter",
      type: "f32"
    },
    {
      name: "datasetSize",
      type: "vec3f"
    },
    {
      name: "windowWidth",
      type: "f32"
    },
    {
      name: "screenSize",
      type: "vec2f"
    },
    {
      name: "floatMin",
      type: "f32"
    },
    {
      name: "floatMax",
      type: "f32"
    },
    {
      name: "background",
      type: "vec4f"
    },
    {
      name: "outside",
      type: "vec4f"
    },
    {
      name: "crosshairRight",
      type: "vec4f"
    },
    {
      name: "crosshairDown",
      type: "vec4f"
    },
    {
      name: "channelColors",
      type: "array<vec4f, 6>"
    },
    {
      name: "channelWindowCenter",
      type: "array<vec4f, 2>"
    },
    {
      name: "channelWindowWidth",
      type: "array<vec4f, 2>"
    }
  ]);
  const wireframeWGSL = "// Wireframe rendering shader for proxy box outline\n\nstruct Uniforms {\n    mvp: mat4x4f,\n}\n\n@group(0) @binding(0) var<uniform> uniforms: Uniforms;\n\n@vertex\nfn vs(@location(0) pos: vec3f) -> @builtin(position) vec4f {\n    return uniforms.mvp * vec4f(pos, 1.0);\n}\n\n@fragment\nfn fs() -> @location(0) vec4f {\n    return vec4f(1.0, 1.0, 1.0, 1.0);\n}\n";
  function injectConfig(shader, atlasSize = ATLAS_SIZE) {
    return shader.replace(/LOGICAL_BRICK_SIZE: f32 = \d+\.0/, `LOGICAL_BRICK_SIZE: f32 = ${LOGICAL_BRICK_SIZE}.0`).replace(/PHYSICAL_BRICK_SIZE: f32 = \d+\.0/, `PHYSICAL_BRICK_SIZE: f32 = ${PHYSICAL_BRICK_SIZE}.0`).replace(/ATLAS_SIZE: f32 = \d+\.0/, `ATLAS_SIZE: f32 = ${atlasSize}.0`).replace(/ATLAS_GRID: u32 = \d+u/, `ATLAS_GRID: u32 = ${atlasSize / PHYSICAL_BRICK_SIZE}u`).replace(/MAX_BRICK_TRAVERSALS: u32 = \d+u/, `MAX_BRICK_TRAVERSALS: u32 = ${MAX_BRICK_TRAVERSALS}u`);
  }
  const sharedBindings = `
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
`;
  function buildSharedCode(atlasSize) {
    return [
      injectConfig(commonWGSL, atlasSize),
      samplingWGSL,
      compositingWGSL
    ].join("\n");
  }
  const RENDER_MODE = {
    dvr: 0,
    mip: 1,
    iso: 2
  };
  function buildComputeShader(atlasSize = ATLAS_SIZE) {
    return `
override RENDER_MODE: u32 = 0u;
override NUM_CHANNELS: u32 = 1u;

struct Uniforms {
${COMPUTE_UNIFORMS.fields}
}

${buildSharedCode(atlasSize)}

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
${sharedBindings}
@group(0) @binding(7) var outputTexture: texture_storage_2d<rgba16float, write>;
@group(0) @binding(13) var<storage, read> slotMax: array<vec4f>;

${raymarchingWGSL}
${dvrWGSL}
${mipWGSL}
${isoWGSL}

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
    if (RENDER_MODE == ${RENDER_MODE.mip}u) {
        result = rayMarchMIP(rayOrigin, rayDir, tStart, hit.y, ns, uniforms.datasetSize);
    } else if (RENDER_MODE == ${RENDER_MODE.iso}u) {
        result = rayMarchISO(rayOrigin, rayDir, tStart, hit.y, ns, uniforms.datasetSize, uniforms.isoValue);
    } else {
        result = rayMarchDVR(rayOrigin, rayDir, tStart, hit.y, ns, uniforms.datasetSize);
    }

    // Premultiplied "over" onto the background (bg.a = 0 keeps the volume's alpha).
    let finalColor = result.rgb + bg.rgb * (1.0 - result.a);
    let finalAlpha = result.a + bg.a * (1.0 - result.a);
    textureStore(outputTexture, pixelCoord, vec4f(finalColor, finalAlpha));
}
`;
  }
  function buildSlotMaxShader(atlasSize) {
    return slotMaxWGSL.replace(/PHYSICAL_BRICK_SIZE: u32 = \d+u/, `PHYSICAL_BRICK_SIZE: u32 = ${PHYSICAL_BRICK_SIZE}u`).replace(/ATLAS_GRID: u32 = \d+u/, `ATLAS_GRID: u32 = ${atlasSize / PHYSICAL_BRICK_SIZE}u`);
  }
  const wireframeShader = wireframeWGSL;
  const axisShader = axisWGSL;
  const blitShader = blitWGSL;
  const accumulateShader = accumulateWGSL;
  function buildSlicePlanesShader(atlasSize = ATLAS_SIZE) {
    return [
      `struct Uniforms {
${SLICE_UNIFORMS.fields}
}`,
      `@group(0) @binding(0) var<uniform> uniforms: Uniforms;`,
      sharedBindings,
      injectConfig(commonWGSL, atlasSize),
      samplingWGSL,
      sliceSampleWGSL,
      slicePlanesWGSL
    ].join("\n");
  }
  function buildSliceViewShader(atlasSize = ATLAS_SIZE) {
    return [
      `struct Uniforms {
${SLICE_VIEW_UNIFORMS.fields}
}`,
      `@group(0) @binding(0) var<uniform> uniforms: Uniforms;`,
      sharedBindings,
      injectConfig(commonWGSL, atlasSize),
      samplingWGSL,
      sliceSampleWGSL,
      sliceViewWGSL
    ].join("\n");
  }
  function createBox(size) {
    const [sx, sy, sz] = size;
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const vertices = new Float32Array([
      -hx,
      -hy,
      -hz,
      hx,
      -hy,
      -hz,
      hx,
      hy,
      -hz,
      -hx,
      hy,
      -hz,
      -hx,
      -hy,
      hz,
      hx,
      -hy,
      hz,
      hx,
      hy,
      hz,
      -hx,
      hy,
      hz
    ]);
    const indices = new Uint16Array([
      0,
      1,
      2,
      0,
      2,
      3,
      5,
      4,
      7,
      5,
      7,
      6,
      3,
      2,
      6,
      3,
      6,
      7,
      4,
      5,
      1,
      4,
      1,
      0,
      1,
      5,
      6,
      1,
      6,
      2,
      4,
      0,
      3,
      4,
      3,
      7
    ]);
    const wireframeIndices = new Uint16Array([
      0,
      1,
      1,
      2,
      2,
      3,
      3,
      0,
      4,
      5,
      5,
      6,
      6,
      7,
      7,
      4,
      0,
      4,
      1,
      5,
      2,
      6,
      3,
      7
    ]);
    return {
      vertices,
      indices,
      wireframeIndices
    };
  }
  function createAxis(size) {
    const vertices = new Float32Array([
      0,
      0,
      0,
      1,
      0,
      0,
      size,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      size,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      size,
      0,
      0,
      1
    ]);
    return {
      vertices
    };
  }
  class Renderer {
    constructor(device, format, resources, config) {
      this.showWireframe = false;
      this.densityScale = 1;
      this.showAxis = false;
      this.enableJitter = true;
      this.enableTAA = true;
      this.volumeRenderMode = "dvr";
      this.isoValue = 0.2;
      this.windowCenter = 0.5;
      this.windowWidth = 1;
      this.floatMin = 0;
      this.floatMax = 1;
      this.clipMin = new Float32Array([
        0,
        0,
        0
      ]);
      this.clipMax = new Float32Array([
        1,
        1,
        1
      ]);
      this.sliceX = 0.5;
      this.sliceY = 0.5;
      this.sliceZ = 0.5;
      this.showSliceX = true;
      this.showSliceY = true;
      this.showSliceZ = true;
      this.showSliceOutlines = false;
      this.renderScale = 1;
      this.maxAccumFrames = 16;
      this.background = new Float32Array([
        0.05,
        0.05,
        0.05,
        1
      ]);
      this.earlyExitAlpha = 0.95;
      this.stepScale = 1;
      this.depthCue = 0;
      this.computePipelines = /* @__PURE__ */ new Map();
      this.scaleSets = /* @__PURE__ */ new Map();
      this.prevVP = null;
      this.outlineScratch = new Float32Array(3 * 8 * 6);
      this.outlinePosition = [
        Number.NaN,
        Number.NaN,
        Number.NaN
      ];
      this.screenWidth = 1;
      this.screenHeight = 1;
      this.frameIndex = 0;
      this.channelColors = new Float32Array([
        1,
        0,
        0,
        1,
        0,
        1,
        0,
        1,
        0,
        0,
        1,
        1,
        0,
        1,
        1,
        1,
        1,
        0,
        1,
        1,
        1,
        1,
        0,
        1
      ]);
      this.channelWindowCenter = new Float32Array([
        0.5,
        0.5,
        0.5,
        0.5,
        0.5,
        0.5,
        0,
        0
      ]);
      this.channelWindowWidth = new Float32Array([
        1,
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ]);
      this.vpScratch = new Float32Array(16);
      this.invVPScratch = new Float32Array(16);
      this.computeUniformScratch = new Float32Array(COMPUTE_UNIFORMS.size / 4);
      this.computeUniformView = new DataView(this.computeUniformScratch.buffer);
      this.accumScratch = new Float32Array(4);
      this.sliceUniformScratch = new Float32Array(SLICE_UNIFORMS.size / 4);
      this.sliceUniformView = new DataView(this.sliceUniformScratch.buffer);
      this.device = device;
      this.config = config;
      this.resources = resources;
      const box = createBox(config.normalizedSize);
      this.vertexBuffer = device.createBuffer({
        size: box.vertices.byteLength,
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
      });
      device.queue.writeBuffer(this.vertexBuffer, 0, box.vertices);
      this.wireframeIndexBuffer = device.createBuffer({
        size: box.wireframeIndices.byteLength,
        usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST
      });
      device.queue.writeBuffer(this.wireframeIndexBuffer, 0, box.wireframeIndices);
      this.wireframeIndexCount = box.wireframeIndices.length;
      const axis = createAxis(0.6);
      this.axisVertexBuffer = device.createBuffer({
        size: axis.vertices.byteLength,
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
      });
      device.queue.writeBuffer(this.axisVertexBuffer, 0, axis.vertices);
      this.outlineVertexBuffer = device.createBuffer({
        size: this.outlineScratch.byteLength,
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
      });
      this.wireframeUniformBuffer = device.createBuffer({
        size: 64,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
      });
      this.axisUniformBuffer = device.createBuffer({
        size: 64,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
      });
      this.tfTexture = null;
      this.volumeSampler = device.createSampler({
        magFilter: "linear",
        minFilter: "linear"
      });
      this.tfSampler = device.createSampler({
        magFilter: "linear",
        minFilter: "linear",
        addressModeU: "clamp-to-edge"
      });
      this.blitSampler = device.createSampler({
        magFilter: "linear",
        minFilter: "linear"
      });
      const depthStencil = {
        depthWriteEnabled: true,
        depthCompare: "less",
        format: "depth24plus"
      };
      this.depthTexture = device.createTexture({
        size: [
          1,
          1
        ],
        format: "depth24plus",
        usage: GPUTextureUsage.RENDER_ATTACHMENT
      });
      this.depthView = this.depthTexture.createView();
      const vertexLayout = {
        arrayStride: 12,
        attributes: [
          {
            shaderLocation: 0,
            offset: 0,
            format: "float32x3"
          }
        ]
      };
      const wireframeModule = device.createShaderModule({
        code: wireframeShader
      });
      this.wireframePipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: {
          module: wireframeModule,
          entryPoint: "vs",
          buffers: [
            vertexLayout
          ]
        },
        fragment: {
          module: wireframeModule,
          entryPoint: "fs",
          targets: [
            {
              format
            }
          ]
        },
        primitive: {
          topology: "line-list"
        },
        depthStencil
      });
      const axisModule = device.createShaderModule({
        code: axisShader
      });
      const axisVertexLayout = {
        arrayStride: 24,
        attributes: [
          {
            shaderLocation: 0,
            offset: 0,
            format: "float32x3"
          },
          {
            shaderLocation: 1,
            offset: 12,
            format: "float32x3"
          }
        ]
      };
      this.axisPipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: {
          module: axisModule,
          entryPoint: "vs",
          buffers: [
            axisVertexLayout
          ]
        },
        fragment: {
          module: axisModule,
          entryPoint: "fs",
          targets: [
            {
              format
            }
          ]
        },
        primitive: {
          topology: "line-list"
        },
        depthStencil
      });
      this.sliceUniformBuffer = device.createBuffer({
        size: SLICE_UNIFORMS.size,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
      });
      const sliceModule = device.createShaderModule({
        code: buildSlicePlanesShader(resources.atlasSize)
      });
      this.slicePipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: {
          module: sliceModule,
          entryPoint: "vs"
        },
        fragment: {
          module: sliceModule,
          entryPoint: "fs",
          targets: [
            {
              format
            }
          ]
        },
        primitive: {
          topology: "triangle-list",
          cullMode: "none"
        },
        depthStencil
      });
      this.sliceBindGroup = null;
      this.wireframeBindGroup = device.createBindGroup({
        layout: this.wireframePipeline.getBindGroupLayout(0),
        entries: [
          {
            binding: 0,
            resource: {
              buffer: this.wireframeUniformBuffer
            }
          }
        ]
      });
      this.axisBindGroup = device.createBindGroup({
        layout: this.axisPipeline.getBindGroupLayout(0),
        entries: [
          {
            binding: 0,
            resource: {
              buffer: this.axisUniformBuffer
            }
          }
        ]
      });
      this.computeUniformBuffer = device.createBuffer({
        size: COMPUTE_UNIFORMS.size,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
      });
      this.computeModule = device.createShaderModule({
        code: buildComputeShader(resources.atlasSize)
      });
      const stage = GPUShaderStage.COMPUTE;
      const volume = (binding) => ({
        binding,
        visibility: stage,
        texture: {
          sampleType: "float",
          viewDimension: "3d"
        }
      });
      this.computeLayout = device.createBindGroupLayout({
        label: "raymarch",
        entries: [
          {
            binding: 0,
            visibility: stage,
            buffer: {
              type: "uniform"
            }
          },
          {
            binding: 1,
            visibility: stage,
            sampler: {
              type: "filtering"
            }
          },
          volume(2),
          {
            binding: 3,
            visibility: stage,
            sampler: {
              type: "filtering"
            }
          },
          {
            binding: 4,
            visibility: stage,
            texture: {
              sampleType: "float"
            }
          },
          {
            binding: 6,
            visibility: stage,
            texture: {
              sampleType: "uint",
              viewDimension: "3d"
            }
          },
          {
            binding: 7,
            visibility: stage,
            storageTexture: {
              access: "write-only",
              format: "rgba16float"
            }
          },
          volume(8),
          volume(9),
          volume(10),
          volume(11),
          volume(12),
          {
            binding: 13,
            visibility: stage,
            buffer: {
              type: "read-only-storage"
            }
          }
        ]
      });
      this.computePipeline("dvr");
      for (const mode of [
        "mip",
        "iso"
      ]) {
        device.createComputePipelineAsync(this.computePipelineDescriptor(mode)).then((pipeline) => {
          if (!this.computePipelines.has(mode)) this.computePipelines.set(mode, pipeline);
        }).catch(() => {
        });
      }
      const blitModule = device.createShaderModule({
        code: blitShader
      });
      this.blitPipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: {
          module: blitModule,
          entryPoint: "vs"
        },
        fragment: {
          module: blitModule,
          entryPoint: "fs",
          targets: [
            {
              format
            }
          ]
        },
        primitive: {
          topology: "triangle-list"
        },
        depthStencil: {
          depthWriteEnabled: false,
          depthCompare: "always",
          format: "depth24plus"
        }
      });
      const accumModule = device.createShaderModule({
        code: accumulateShader
      });
      this.accumPipeline = device.createComputePipeline({
        layout: "auto",
        compute: {
          module: accumModule,
          entryPoint: "main"
        }
      });
      this.accumUniformBuffer = device.createBuffer({
        size: 16,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
      });
      this.active = this.buildScaleSet(this.renderScale);
      this.scaleSets.set(this.renderScale, this.active);
    }
    get numChannels() {
      return this.resources.numChannels;
    }
    get canvas() {
      return this.resources.canvas;
    }
    markDirty() {
      var _a2;
      (_a2 = this.onDirty) == null ? void 0 : _a2.call(this);
    }
    resetAccumulation() {
      var _a2;
      for (const set of this.scaleSets.values()) {
        set.accumFrameCount = 0;
      }
      (_a2 = this.onDirty) == null ? void 0 : _a2.call(this);
    }
    get isSliceMode() {
      return this.volumeRenderMode === "slice";
    }
    computePipelineDescriptor(mode) {
      return {
        label: `raymarch:${mode}`,
        layout: this.device.createPipelineLayout({
          bindGroupLayouts: [
            this.computeLayout
          ]
        }),
        compute: {
          module: this.computeModule,
          entryPoint: "main",
          constants: {
            RENDER_MODE: RENDER_MODE[mode],
            NUM_CHANNELS: this.numChannels
          }
        }
      };
    }
    computePipeline(mode) {
      let pipeline = this.computePipelines.get(mode);
      if (!pipeline) {
        pipeline = this.device.createComputePipeline(this.computePipelineDescriptor(mode));
        this.computePipelines.set(mode, pipeline);
      }
      return pipeline;
    }
    get accumulatedFrames() {
      return this.active.accumFrameCount;
    }
    get isConverged() {
      return this.isSliceMode || !this.enableTAA || this.active.accumFrameCount >= this.maxAccumFrames;
    }
    setChannelColor(ch, r, g, b, a = 1) {
      const base = Math.min(Math.max(0, ch), 5) * 4;
      const c = this.channelColors;
      const same2 = c[base] === Math.fround(r) && c[base + 1] === Math.fround(g) && c[base + 2] === Math.fround(b) && c[base + 3] === Math.fround(a);
      if (perfOn) {
        perfCount(same2 ? "channel colour sets, unchanged" : "channel colour sets");
      }
      if (same2) return;
      c[base] = r;
      c[base + 1] = g;
      c[base + 2] = b;
      c[base + 3] = a;
      this.resetAccumulation();
    }
    setChannelWindow(ch, center, width) {
      const i = Math.min(Math.max(0, ch), 5);
      const same2 = this.channelWindowCenter[i] === Math.fround(center) && this.channelWindowWidth[i] === Math.fround(width);
      if (perfOn) {
        perfCount(same2 ? "channel window sets, unchanged" : "channel window sets");
      }
      if (same2) return;
      this.channelWindowCenter[i] = center;
      this.channelWindowWidth[i] = width;
      this.resetAccumulation();
    }
    setTransferFunction(tf) {
      this.tfTexture = tf.texture;
      this.recreateVolumeBindGroups();
    }
    recreateVolumeBindGroups() {
      if (!this.tfTexture) return;
      this.sliceBindGroup = this.device.createBindGroup({
        layout: this.slicePipeline.getBindGroupLayout(0),
        entries: [
          {
            binding: 0,
            resource: {
              buffer: this.sliceUniformBuffer
            }
          },
          {
            binding: 1,
            resource: this.volumeSampler
          },
          {
            binding: 2,
            resource: this.resources.atlasView(0)
          },
          {
            binding: 3,
            resource: this.tfSampler
          },
          {
            binding: 4,
            resource: this.tfTexture.createView()
          },
          {
            binding: 6,
            resource: this.resources.indirection.texture.createView()
          },
          {
            binding: 8,
            resource: this.resources.atlasView(1)
          },
          {
            binding: 9,
            resource: this.resources.atlasView(2)
          },
          {
            binding: 10,
            resource: this.resources.atlasView(3)
          },
          {
            binding: 11,
            resource: this.resources.atlasView(4)
          },
          {
            binding: 12,
            resource: this.resources.atlasView(5)
          }
        ]
      });
      for (const set of this.scaleSets.values()) {
        this.rebuildScaleSetBindGroups(set);
      }
    }
    get width() {
      return this.screenWidth;
    }
    get height() {
      return this.screenHeight;
    }
    resize(width, height) {
      this.screenWidth = width;
      this.screenHeight = height;
      this.depthTexture.destroy();
      this.depthTexture = this.device.createTexture({
        size: [
          width,
          height
        ],
        format: "depth24plus",
        usage: GPUTextureUsage.RENDER_ATTACHMENT
      });
      this.depthView = this.depthTexture.createView();
      const scales = Array.from(/* @__PURE__ */ new Set([
        ...this.scaleSets.keys(),
        this.renderScale
      ]));
      for (const set of this.scaleSets.values()) this.destroyScaleSet(set);
      this.scaleSets.clear();
      for (const scale of scales) {
        this.scaleSets.set(scale, this.buildScaleSet(scale));
      }
      this.active = this.scaleSets.get(this.renderScale);
    }
    prepareScale(scale) {
      if (this.scaleSets.has(scale)) return;
      this.scaleSets.set(scale, this.buildScaleSet(scale));
    }
    activateScale(scale) {
      if (this.renderScale === scale) return;
      this.renderScale = scale;
      let set = this.scaleSets.get(scale);
      if (!set) {
        set = this.buildScaleSet(scale);
        this.scaleSets.set(scale, set);
      }
      this.active = set;
      this.active.accumFrameCount = 0;
      this.active.accumIndex = 0;
    }
    buildScaleSet(scale) {
      const width = Math.max(1, Math.round(this.screenWidth * scale));
      const height = Math.max(1, Math.round(this.screenHeight * scale));
      const usage = GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC;
      const outputTexture = this.device.createTexture({
        size: [
          width,
          height
        ],
        format: "rgba16float",
        usage
      });
      const outputView = outputTexture.createView();
      const accumTextures = [
        this.device.createTexture({
          size: [
            width,
            height
          ],
          format: "rgba16float",
          usage
        }),
        this.device.createTexture({
          size: [
            width,
            height
          ],
          format: "rgba16float",
          usage
        })
      ];
      const accumViews = [
        accumTextures[0].createView(),
        accumTextures[1].createView()
      ];
      const set = {
        scale,
        width,
        height,
        outputTexture,
        outputView,
        accumTextures,
        accumViews,
        accumBindGroups: [
          null,
          null
        ],
        computeBindGroup: null,
        directBlitBindGroup: null,
        blitBindGroups: [
          null,
          null
        ],
        accumIndex: 0,
        accumFrameCount: 0
      };
      this.rebuildScaleSetBindGroups(set);
      return set;
    }
    destroyScaleSet(set) {
      set.outputTexture.destroy();
      for (const tex of set.accumTextures) tex.destroy();
    }
    rebuildScaleSetBindGroups(set) {
      if (!this.tfTexture) return;
      set.computeBindGroup = this.device.createBindGroup({
        layout: this.computeLayout,
        entries: [
          {
            binding: 0,
            resource: {
              buffer: this.computeUniformBuffer
            }
          },
          {
            binding: 1,
            resource: this.volumeSampler
          },
          {
            binding: 2,
            resource: this.resources.atlasView(0)
          },
          {
            binding: 3,
            resource: this.tfSampler
          },
          {
            binding: 4,
            resource: this.tfTexture.createView()
          },
          {
            binding: 6,
            resource: this.resources.indirection.texture.createView()
          },
          {
            binding: 7,
            resource: set.outputView
          },
          {
            binding: 8,
            resource: this.resources.atlasView(1)
          },
          {
            binding: 9,
            resource: this.resources.atlasView(2)
          },
          {
            binding: 10,
            resource: this.resources.atlasView(3)
          },
          {
            binding: 11,
            resource: this.resources.atlasView(4)
          },
          {
            binding: 12,
            resource: this.resources.atlasView(5)
          },
          {
            binding: 13,
            resource: {
              buffer: this.resources.slotMax
            }
          }
        ]
      });
      const accumLayout = this.accumPipeline.getBindGroupLayout(0);
      set.accumBindGroups = [
        this.device.createBindGroup({
          layout: accumLayout,
          entries: [
            {
              binding: 0,
              resource: {
                buffer: this.accumUniformBuffer
              }
            },
            {
              binding: 1,
              resource: set.outputView
            },
            {
              binding: 2,
              resource: set.accumViews[1]
            },
            {
              binding: 3,
              resource: set.accumViews[0]
            }
          ]
        }),
        this.device.createBindGroup({
          layout: accumLayout,
          entries: [
            {
              binding: 0,
              resource: {
                buffer: this.accumUniformBuffer
              }
            },
            {
              binding: 1,
              resource: set.outputView
            },
            {
              binding: 2,
              resource: set.accumViews[0]
            },
            {
              binding: 3,
              resource: set.accumViews[1]
            }
          ]
        })
      ];
      const blitLayout = this.blitPipeline.getBindGroupLayout(0);
      set.directBlitBindGroup = this.device.createBindGroup({
        layout: blitLayout,
        entries: [
          {
            binding: 0,
            resource: set.outputView
          },
          {
            binding: 1,
            resource: this.blitSampler
          }
        ]
      });
      set.blitBindGroups = [
        this.device.createBindGroup({
          layout: blitLayout,
          entries: [
            {
              binding: 0,
              resource: set.accumViews[0]
            },
            {
              binding: 1,
              resource: this.blitSampler
            }
          ]
        }),
        this.device.createBindGroup({
          layout: blitLayout,
          entries: [
            {
              binding: 0,
              resource: set.accumViews[1]
            },
            {
              binding: 1,
              resource: this.blitSampler
            }
          ]
        })
      ];
    }
    updateSliceUniforms(vp) {
      const o = SLICE_UNIFORMS.offsets;
      const d = this.sliceUniformScratch;
      const dv = this.sliceUniformView;
      d.set(vp, o.mvp / 4);
      d.set(this.config.normalizedSize, o.normalizedSize / 4);
      d.set(this.config.dimensions, o.datasetSize / 4);
      d[o.windowCenter / 4] = this.windowCenter;
      d[o.windowWidth / 4] = this.windowWidth;
      d[o.floatMin / 4] = this.floatMin;
      d[o.floatMax / 4] = this.floatMax;
      d[o.slicePositions / 4] = this.sliceX;
      d[o.slicePositions / 4 + 1] = this.sliceY;
      d[o.slicePositions / 4 + 2] = this.sliceZ;
      dv.setUint32(o.sliceXEnabled, this.showSliceX ? 1 : 0, true);
      dv.setUint32(o.sliceYEnabled, this.showSliceY ? 1 : 0, true);
      dv.setUint32(o.sliceZEnabled, this.showSliceZ ? 1 : 0, true);
      dv.setUint32(o.numChannels, this.numChannels, true);
      d.set(this.channelColors, o.channelColors / 4);
      d.set(this.channelWindowCenter, o.channelWindowCenter / 4);
      d.set(this.channelWindowWidth, o.channelWindowWidth / 4);
      d.set(this.background, o.background / 4);
      this.device.queue.writeBuffer(this.sliceUniformBuffer, 0, d);
    }
    updateSliceOutlines() {
      const at = this.outlinePosition;
      if (at[0] === this.sliceX && at[1] === this.sliceY && at[2] === this.sliceZ) {
        return;
      }
      at[0] = this.sliceX;
      at[1] = this.sliceY;
      at[2] = this.sliceZ;
      const ns = this.config.normalizedSize;
      const out = this.outlineScratch;
      let i = 0;
      for (let n = 0; n < 3; n++) {
        const h = (n + 1) % 3;
        const v = (n + 2) % 3;
        for (let e = 0; e < 8; e++) {
          const k = e + 1 >> 1 & 3;
          out[i + n] = (at[n] - 0.5) * ns[n];
          out[i + h] = (k === 1 || k === 2 ? 0.5 : -0.5) * ns[h];
          out[i + v] = (k >= 2 ? 0.5 : -0.5) * ns[v];
          out.set(SLICE_AXIS_COLORS[n], i + 3);
          i += 6;
        }
      }
      this.device.queue.writeBuffer(this.outlineVertexBuffer, 0, out);
    }
    render(colorView, camera) {
      const aspect = this.depthTexture.width / this.depthTexture.height;
      const view = camera.getViewMatrix();
      const proj = camera.getProjectionMatrix(aspect);
      mat4.multiply(proj, view, this.vpScratch);
      this.renderCompute(colorView, camera, this.vpScratch);
      this.frameIndex++;
    }
    copyResultTo(encoder, dst, layer) {
      const src = this.enableTAA ? this.active.accumTextures[1 - this.active.accumIndex] : this.active.outputTexture;
      encoder.copyTextureToTexture({
        texture: src
      }, {
        texture: dst,
        origin: [
          0,
          0,
          layer
        ]
      }, [
        Math.min(src.width, dst.width),
        Math.min(src.height, dst.height),
        1
      ]);
    }
    renderCompute(colorView, camera, vp) {
      let vpChanged = true;
      if (this.prevVP) {
        vpChanged = false;
        for (let i = 0; i < 16; i++) {
          if (Math.abs(vp[i] - this.prevVP[i]) > 1e-6) {
            vpChanged = true;
            break;
          }
        }
      }
      if (!this.prevVP) this.prevVP = new Float32Array(16);
      this.prevVP.set(vp);
      if (vpChanged) {
        for (const set of this.scaleSets.values()) set.accumFrameCount = 0;
      }
      mat4.inverse(vp, this.invVPScratch);
      const o = COMPUTE_UNIFORMS.offsets;
      const d = this.computeUniformScratch;
      const dv = this.computeUniformView;
      d.set(this.invVPScratch, o.inverseViewProj / 4);
      d.set(camera.position, o.cameraPos / 4);
      d.set(this.config.dimensions, o.datasetSize / 4);
      d.set(this.config.normalizedSize, o.normalizedSize / 4);
      d[o.isoValue / 4] = this.isoValue;
      d[o.screenSize / 4] = this.active.width;
      d[o.screenSize / 4 + 1] = this.active.height;
      dv.setUint32(o.frameIndex, this.frameIndex, true);
      dv.setUint32(o.jitter, this.enableJitter && this.enableTAA ? 1 : 0, true);
      d[o.windowCenter / 4] = this.windowCenter;
      d[o.windowWidth / 4] = this.windowWidth;
      d[o.floatMin / 4] = this.floatMin;
      d[o.floatMax / 4] = this.floatMax;
      d.set(this.clipMin, o.clipMin / 4);
      d[o.densityScale / 4] = this.densityScale;
      d.set(this.clipMax, o.clipMax / 4);
      d.set(this.channelColors, o.channelColors / 4);
      d.set(this.channelWindowCenter, o.channelWindowCenter / 4);
      d.set(this.channelWindowWidth, o.channelWindowWidth / 4);
      d.set(this.background, o.background / 4);
      d[o.earlyExitAlpha / 4] = this.earlyExitAlpha;
      d[o.stepScale / 4] = this.stepScale;
      const box = clipToWorld(this.config.normalizedSize, this.clipMin, this.clipMax);
      const cue = depthCueFor(camera.position, box.lo, box.hi, this.depthCue);
      d[o.depthCueNear / 4] = cue.near;
      d[o.depthCueScale / 4] = cue.scale;
      this.device.queue.writeBuffer(this.computeUniformBuffer, 0, d);
      const encoder = this.device.createCommandEncoder();
      const workgroupsX = Math.ceil(this.active.width / 8);
      const workgroupsY = Math.ceil(this.active.height / 8);
      if (!this.isSliceMode) {
        this.resources.encodeSlotMax(encoder);
        const computePass = encoder.beginComputePass();
        computePass.setPipeline(this.computePipeline(this.volumeRenderMode));
        computePass.setBindGroup(0, this.active.computeBindGroup);
        computePass.dispatchWorkgroups(workgroupsX, workgroupsY, 1);
        computePass.end();
        if (this.enableTAA) {
          const weight = 1 / (this.active.accumFrameCount + 1);
          this.accumScratch[0] = this.active.width;
          this.accumScratch[1] = this.active.height;
          this.accumScratch[2] = weight;
          this.device.queue.writeBuffer(this.accumUniformBuffer, 0, this.accumScratch);
          const accumPass = encoder.beginComputePass();
          accumPass.setPipeline(this.accumPipeline);
          accumPass.setBindGroup(0, this.active.accumBindGroups[this.active.accumIndex]);
          accumPass.dispatchWorkgroups(workgroupsX, workgroupsY, 1);
          accumPass.end();
        }
        if (this.enableTAA) {
          this.active.accumIndex = 1 - this.active.accumIndex;
          if (this.active.accumFrameCount < this.maxAccumFrames) {
            this.active.accumFrameCount++;
          }
        }
      }
      if (this.showWireframe) {
        this.device.queue.writeBuffer(this.wireframeUniformBuffer, 0, vp);
      }
      if (this.isSliceMode) {
        this.updateSliceUniforms(vp);
      }
      const overlayPass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: colorView,
            clearValue: [
              0.05,
              0.05,
              0.05,
              1
            ],
            loadOp: "clear",
            storeOp: "store"
          }
        ],
        depthStencilAttachment: {
          view: this.depthView,
          depthClearValue: 1,
          depthLoadOp: "clear",
          depthStoreOp: "discard"
        }
      });
      if (!this.isSliceMode) {
        const blitBG = this.enableTAA ? this.active.blitBindGroups[1 - this.active.accumIndex] : this.active.directBlitBindGroup;
        overlayPass.setPipeline(this.blitPipeline);
        overlayPass.setBindGroup(0, blitBG);
        overlayPass.draw(3);
      }
      if (this.showAxis || this.showSliceOutlines) {
        this.device.queue.writeBuffer(this.axisUniformBuffer, 0, vp);
      }
      if (this.showSliceOutlines) {
        this.updateSliceOutlines();
        overlayPass.setPipeline(this.axisPipeline);
        overlayPass.setBindGroup(0, this.axisBindGroup);
        overlayPass.setVertexBuffer(0, this.outlineVertexBuffer);
        overlayPass.draw(this.outlineScratch.length / 6);
      }
      if (this.isSliceMode && this.sliceBindGroup) {
        overlayPass.setPipeline(this.slicePipeline);
        overlayPass.setBindGroup(0, this.sliceBindGroup);
        overlayPass.draw(6, 3);
      }
      if (this.showWireframe) {
        overlayPass.setPipeline(this.wireframePipeline);
        overlayPass.setBindGroup(0, this.wireframeBindGroup);
        overlayPass.setVertexBuffer(0, this.vertexBuffer);
        overlayPass.setIndexBuffer(this.wireframeIndexBuffer, "uint16");
        overlayPass.drawIndexed(this.wireframeIndexCount);
      }
      if (this.showAxis) {
        overlayPass.setPipeline(this.axisPipeline);
        overlayPass.setBindGroup(0, this.axisBindGroup);
        overlayPass.setVertexBuffer(0, this.axisVertexBuffer);
        overlayPass.draw(6);
      }
      overlayPass.end();
      this.device.queue.submit([
        encoder.finish()
      ]);
    }
  }
  class TransferFunction {
    constructor(device) {
      this.size = 256;
      this.preset = "grayscale";
      this.histogram = null;
      this.device = device;
      this.colorData = new Uint8Array(this.size * 3);
      this.opacityPoints = [
        {
          x: 0,
          y: 0
        },
        {
          x: 0.25,
          y: 0
        },
        {
          x: 1,
          y: 1
        }
      ];
      this.texture = device.createTexture({
        size: [
          this.size,
          1
        ],
        format: "rgba8unorm",
        dimension: "2d",
        usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
      });
      this.setPreset("grayscale");
    }
    setPreset(preset) {
      this.preset = preset;
      for (let i = 0; i < this.size; i++) {
        const t = i / (this.size - 1);
        const [r, g, b] = this.getPresetColor(preset, t);
        this.colorData[i * 3 + 0] = r;
        this.colorData[i * 3 + 1] = g;
        this.colorData[i * 3 + 2] = b;
      }
      if (preset === "seismic") {
        this.opacityPoints = [
          {
            x: 0,
            y: 0.8
          },
          {
            x: 0.1,
            y: 0.2
          },
          {
            x: 0.25,
            y: 0
          },
          {
            x: 0.5,
            y: 0
          },
          {
            x: 0.75,
            y: 0
          },
          {
            x: 0.9,
            y: 0.2
          },
          {
            x: 1,
            y: 0.8
          }
        ];
      }
      this.updateTexture();
    }
    getPresetColor(preset, t) {
      switch (preset) {
        case "grayscale": {
          const v = Math.floor(t * 255);
          return [
            v,
            v,
            v
          ];
        }
        case "grayscale-inverted": {
          const v = Math.floor((1 - t) * 255);
          return [
            v,
            v,
            v
          ];
        }
        case "hot":
          if (t < 0.33) {
            return [
              Math.floor(t * 3 * 255),
              0,
              0
            ];
          } else if (t < 0.67) {
            return [
              255,
              Math.floor((t - 0.33) * 3 * 255),
              0
            ];
          } else {
            return [
              255,
              255,
              Math.floor((t - 0.67) * 3 * 255)
            ];
          }
        case "cool":
          return [
            Math.floor(t * 255),
            Math.floor((1 - t) * 255),
            255
          ];
        case "viridis": {
          const viridis = [
            [
              68,
              1,
              84
            ],
            [
              72,
              40,
              120
            ],
            [
              62,
              74,
              137
            ],
            [
              49,
              104,
              142
            ],
            [
              38,
              130,
              142
            ],
            [
              31,
              158,
              137
            ],
            [
              53,
              183,
              121
            ],
            [
              109,
              205,
              89
            ],
            [
              180,
              222,
              44
            ],
            [
              253,
              231,
              37
            ]
          ];
          return this.interpolateColormap(viridis, t);
        }
        case "plasma": {
          const plasma = [
            [
              13,
              8,
              135
            ],
            [
              75,
              3,
              161
            ],
            [
              125,
              3,
              168
            ],
            [
              168,
              34,
              150
            ],
            [
              203,
              70,
              121
            ],
            [
              229,
              107,
              93
            ],
            [
              248,
              148,
              65
            ],
            [
              253,
              195,
              40
            ],
            [
              240,
              249,
              33
            ]
          ];
          return this.interpolateColormap(plasma, t);
        }
        case "coolwarm":
          if (t < 0.5) {
            const s = t * 2;
            return [
              Math.floor(s * 255),
              Math.floor(s * 255),
              255
            ];
          } else {
            const s = (t - 0.5) * 2;
            return [
              255,
              Math.floor((1 - s) * 255),
              Math.floor((1 - s) * 255)
            ];
          }
        case "seismic":
        default: {
          const seismicColors = [
            [
              0,
              255,
              255
            ],
            [
              0,
              0,
              255
            ],
            [
              128,
              128,
              128
            ],
            [
              255,
              128,
              0
            ],
            [
              255,
              0,
              0
            ],
            [
              255,
              255,
              0
            ]
          ];
          return this.interpolateColormap(seismicColors, t);
        }
      }
    }
    interpolateColormap(colors, t) {
      const n = colors.length - 1;
      const idx = t * n;
      const i = Math.min(Math.floor(idx), n - 1);
      const f = idx - i;
      const c0 = colors[i];
      const c1 = colors[i + 1];
      return [
        Math.floor(c0[0] + f * (c1[0] - c0[0])),
        Math.floor(c0[1] + f * (c1[1] - c0[1])),
        Math.floor(c0[2] + f * (c1[2] - c0[2]))
      ];
    }
    setOpacityPoints(points) {
      this.opacityPoints = [
        ...points
      ].sort((a, b) => a.x - b.x);
      if (this.opacityPoints.length === 0 || this.opacityPoints[0].x > 0) {
        this.opacityPoints.unshift({
          x: 0,
          y: 0
        });
      }
      if (this.opacityPoints[this.opacityPoints.length - 1].x < 1) {
        this.opacityPoints.push({
          x: 1,
          y: 1
        });
      }
      this.updateTexture();
    }
    getOpacityPoints() {
      return [
        ...this.opacityPoints
      ];
    }
    sampleRgba(t) {
      const u = Math.min(1, Math.max(0, t));
      const i = Math.min(this.size - 1, Math.round(u * (this.size - 1)));
      return [
        (this.colorData[i * 3] ?? 0) / 255,
        (this.colorData[i * 3 + 1] ?? 0) / 255,
        (this.colorData[i * 3 + 2] ?? 0) / 255,
        this.sampleOpacity(u)
      ];
    }
    sampleOpacity(t) {
      let i = 0;
      while (i < this.opacityPoints.length - 1 && this.opacityPoints[i + 1].x < t) {
        i++;
      }
      const p0 = this.opacityPoints[i];
      const p1 = this.opacityPoints[Math.min(i + 1, this.opacityPoints.length - 1)];
      if (p0.x === p1.x) return p0.y;
      const f = (t - p0.x) / (p1.x - p0.x);
      return p0.y + f * (p1.y - p0.y);
    }
    updateTexture() {
      const data = new Uint8Array(this.size * 4);
      for (let i = 0; i < this.size; i++) {
        const t = i / (this.size - 1);
        data[i * 4 + 0] = this.colorData[i * 3 + 0];
        data[i * 4 + 1] = this.colorData[i * 3 + 1];
        data[i * 4 + 2] = this.colorData[i * 3 + 2];
        data[i * 4 + 3] = Math.floor(this.sampleOpacity(t) * 255);
      }
      this.device.queue.writeTexture({
        texture: this.texture
      }, data, {
        bytesPerRow: this.size * 4,
        rowsPerImage: 1
      }, [
        this.size,
        1
      ]);
    }
    setHistogram(histogram) {
      this.histogram = histogram;
    }
    renderPreview(canvas, windowCenter, windowWidth) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = "#1a1a1a";
      ctx.fillRect(0, 0, w, h);
      const checkSize = 8;
      ctx.fillStyle = "#2a2a2a";
      for (let y = 0; y < h; y += checkSize) {
        for (let x = 0; x < w; x += checkSize) {
          if ((Math.floor(x / checkSize) + Math.floor(y / checkSize)) % 2 === 0) {
            ctx.fillRect(x, y, checkSize, checkSize);
          }
        }
      }
      for (let x = 0; x < w; x++) {
        const t = x / (w - 1);
        const i = Math.floor(t * (this.size - 1));
        const r = this.colorData[i * 3 + 0];
        const g = this.colorData[i * 3 + 1];
        const b = this.colorData[i * 3 + 2];
        const a = this.sampleOpacity(t);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
        ctx.fillRect(x, 0, 1, h);
      }
      if (this.histogram) {
        this.renderHistogram(ctx, w, h, windowCenter, windowWidth);
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const t = x / (w - 1);
        const opacity = this.sampleOpacity(t);
        const y = h - opacity * h;
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.fillStyle = "#fff";
      for (const point of this.opacityPoints) {
        const x = point.x * w;
        const y = h - point.y * h;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    renderHistogram(ctx, w, h, windowCenter, windowWidth) {
      if (!this.histogram) return;
      let scale = 1;
      let offsetX = 0;
      if (windowCenter !== void 0 && windowWidth !== void 0) {
        const halfWidth = windowWidth * 0.5;
        const windowMin = windowCenter - halfWidth;
        scale = 1 / windowWidth;
        offsetX = -windowMin * scale * w;
      }
      let maxCount = 0;
      for (let i = 0; i < this.histogram.length; i++) {
        maxCount = Math.max(maxCount, this.histogram[i]);
      }
      if (maxCount === 0) return;
      ctx.save();
      ctx.translate(offsetX, 0);
      ctx.scale(scale, 1);
      const barWidth = w / this.histogram.length;
      for (let i = 0; i < this.histogram.length; i++) {
        const count = this.histogram[i];
        if (count === 0) continue;
        const x = i / this.histogram.length * w;
        const normalizedHeight = Math.log(1 + count) / Math.log(1 + maxCount);
        const barHeight = normalizedHeight * h * 0.9;
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(x, h - barHeight, Math.max(1, barWidth), barHeight);
      }
      ctx.restore();
    }
  }
  const MIN_EVICTION_AGE = 30;
  class AtlasAllocator {
    constructor(gridSize = GRID_SIZE) {
      this.freeList = [];
      this.gridSize = gridSize;
      this.totalSlots = gridSize * gridSize * gridSize;
      this.pinned = new Uint8Array(this.totalSlots);
      this.lastUsedFrame = new Uint32Array(this.totalSlots);
      this.slotMetadata = new Array(this.totalSlots).fill(null);
      this.reset();
    }
    touch(slotIndex, frame) {
      this.lastUsedFrame[slotIndex] = frame;
    }
    setMetadata(slotIndex, meta) {
      this.slotMetadata[slotIndex] = meta;
    }
    pin(slotIndex) {
      this.pinned[slotIndex] = 1;
    }
    hasEvictableSlot(currentFrame, keepKeys) {
      if (this.freeList.length > 0) return true;
      return this.findLRUSlot(currentFrame, keepKeys) !== -1;
    }
    allocate(frame = 0, keepKeys) {
      const free = this.freeList.pop();
      if (free !== void 0) {
        this.lastUsedFrame[free] = frame;
        return {
          slot: this.indexToSlot(free),
          slotIndex: free,
          evicted: null
        };
      }
      const victim = this.findLRUSlot(frame, keepKeys);
      if (victim === -1) {
        return null;
      }
      const evicted = this.slotMetadata[victim] ?? null;
      this.lastUsedFrame[victim] = frame;
      this.slotMetadata[victim] = null;
      return {
        slot: this.indexToSlot(victim),
        slotIndex: victim,
        evicted
      };
    }
    findLRUSlot(currentFrame, keepKeys) {
      var _a2;
      let droppedOldest = Infinity;
      let droppedIdx = -1;
      let keptOldest = Infinity;
      let keptIdx = -1;
      for (let i = 0; i < this.totalSlots; i++) {
        if (this.pinned[i]) continue;
        const frameNum = this.lastUsedFrame[i] ?? 0;
        const kept = keepKeys ? keepKeys.has(((_a2 = this.slotMetadata[i]) == null ? void 0 : _a2.key) ?? "") : true;
        if (!kept) {
          if (frameNum < droppedOldest) {
            droppedOldest = frameNum;
            droppedIdx = i;
          }
          continue;
        }
        if (currentFrame - frameNum < MIN_EVICTION_AGE) continue;
        if (frameNum < keptOldest) {
          keptOldest = frameNum;
          keptIdx = i;
        }
      }
      return droppedIdx !== -1 ? droppedIdx : keptIdx;
    }
    get freeCount() {
      return this.freeList.length;
    }
    get usedCount() {
      return this.totalSlots - this.freeList.length;
    }
    reset() {
      this.pinned.fill(0);
      this.lastUsedFrame.fill(0);
      this.slotMetadata.fill(null);
      this.freeList = [];
      for (let i = this.totalSlots - 1; i >= 0; i--) {
        this.freeList.push(i);
      }
    }
    indexToSlot(idx) {
      const x = idx % this.gridSize;
      const y = Math.floor(idx / this.gridSize) % this.gridSize;
      const z = Math.floor(idx / (this.gridSize * this.gridSize));
      return {
        x,
        y,
        z
      };
    }
  }
  class IndirectionTable {
    constructor(device, config) {
      this.device = device;
      this.gridX = config.datasetGrid[0];
      this.gridY = config.datasetGrid[1];
      this.gridZ = config.datasetGrid[2];
      this.data = new Uint8Array(this.gridX * this.gridY * this.gridZ * 4);
      this.texture = device.createTexture({
        size: [
          this.gridX,
          this.gridY,
          this.gridZ
        ],
        format: "rgba8uint",
        dimension: "3d",
        usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
      });
      this.updateFullGPU();
    }
    setBrick(virtualX, virtualY, virtualZ, atlasX, atlasY, atlasZ, lod = 0) {
      const scale = 1 << lod;
      const baseX = virtualX * scale;
      const baseY = virtualY * scale;
      const baseZ = virtualZ * scale;
      for (let dz = 0; dz < scale; dz++) {
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const x = baseX + dx;
            const y = baseY + dy;
            const z = baseZ + dz;
            if (x >= this.gridX || y >= this.gridY || z >= this.gridZ) continue;
            const idx = (x + y * this.gridX + z * this.gridX * this.gridY) * 4;
            const existingLod = this.data[idx + 3] ?? 0;
            if (existingLod > 0 && existingLod <= lod + 1) {
              continue;
            }
            this.data[idx + 0] = atlasX;
            this.data[idx + 1] = atlasY;
            this.data[idx + 2] = atlasZ;
            this.data[idx + 3] = lod + 1;
          }
        }
      }
      this.updateRegionGPU(baseX, baseY, baseZ, scale);
    }
    setEmpty(virtualX, virtualY, virtualZ, lod = 0) {
      const scale = 1 << lod;
      const baseX = virtualX * scale;
      const baseY = virtualY * scale;
      const baseZ = virtualZ * scale;
      for (let dz = 0; dz < scale; dz++) {
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const x = baseX + dx;
            const y = baseY + dy;
            const z = baseZ + dz;
            if (x >= this.gridX || y >= this.gridY || z >= this.gridZ) continue;
            const idx = (x + y * this.gridX + z * this.gridX * this.gridY) * 4;
            const existingLod = this.data[idx + 3] ?? 0;
            if (existingLod > 0 && existingLod < 255) {
              continue;
            }
            this.data[idx + 0] = 0;
            this.data[idx + 1] = 0;
            this.data[idx + 2] = 0;
            this.data[idx + 3] = 255;
          }
        }
      }
      this.updateRegionGPU(baseX, baseY, baseZ, scale);
    }
    clearEmpty(virtualX, virtualY, virtualZ, lod = 0, fallbackAtlas, fallbackLod) {
      const scale = 1 << lod;
      const baseX = virtualX * scale;
      const baseY = virtualY * scale;
      const baseZ = virtualZ * scale;
      const fallback = fallbackAtlas && fallbackLod !== void 0;
      for (let dz = 0; dz < scale; dz++) {
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const x = baseX + dx;
            const y = baseY + dy;
            const z = baseZ + dz;
            if (x >= this.gridX || y >= this.gridY || z >= this.gridZ) continue;
            const idx = (x + y * this.gridX + z * this.gridX * this.gridY) * 4;
            if (this.data[idx + 3] !== 255) continue;
            this.data[idx + 0] = fallback ? fallbackAtlas[0] : 0;
            this.data[idx + 1] = fallback ? fallbackAtlas[1] : 0;
            this.data[idx + 2] = fallback ? fallbackAtlas[2] : 0;
            this.data[idx + 3] = fallback ? fallbackLod + 1 : 0;
          }
        }
      }
      this.updateRegionGPU(baseX, baseY, baseZ, scale);
    }
    clearBrick(virtualX, virtualY, virtualZ, lod = 0, fallbackAtlas, fallbackLod) {
      const scale = 1 << lod;
      const baseX = virtualX * scale;
      const baseY = virtualY * scale;
      const baseZ = virtualZ * scale;
      for (let dz = 0; dz < scale; dz++) {
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const x = baseX + dx;
            const y = baseY + dy;
            const z = baseZ + dz;
            if (x >= this.gridX || y >= this.gridY || z >= this.gridZ) continue;
            const idx = (x + y * this.gridX + z * this.gridX * this.gridY) * 4;
            const existingLod = this.data[idx + 3];
            if (existingLod !== lod + 1) continue;
            if (fallbackAtlas && fallbackLod !== void 0) {
              this.data[idx + 0] = fallbackAtlas[0];
              this.data[idx + 1] = fallbackAtlas[1];
              this.data[idx + 2] = fallbackAtlas[2];
              this.data[idx + 3] = fallbackLod + 1;
            } else {
              this.data[idx + 0] = 0;
              this.data[idx + 1] = 0;
              this.data[idx + 2] = 0;
              this.data[idx + 3] = 0;
            }
          }
        }
      }
      this.updateRegionGPU(baseX, baseY, baseZ, scale);
    }
    clearAll() {
      this.data.fill(0);
      this.updateFullGPU();
    }
    updateRegionGPU(baseX, baseY, baseZ, size) {
      const endX = Math.min(baseX + size, this.gridX);
      const endY = Math.min(baseY + size, this.gridY);
      const endZ = Math.min(baseZ + size, this.gridZ);
      const actualSizeX = endX - baseX;
      const actualSizeY = endY - baseY;
      const actualSizeZ = endZ - baseZ;
      if (actualSizeX <= 0 || actualSizeY <= 0 || actualSizeZ <= 0) return;
      if (size === 1) {
        const idx = (baseX + baseY * this.gridX + baseZ * this.gridX * this.gridY) * 4;
        this.device.queue.writeTexture({
          texture: this.texture,
          origin: [
            baseX,
            baseY,
            baseZ
          ]
        }, new Uint8Array(this.data.buffer, idx, 4), {
          bytesPerRow: 4,
          rowsPerImage: 1
        }, [
          1,
          1,
          1
        ]);
      } else {
        const regionData = new Uint8Array(actualSizeX * actualSizeY * actualSizeZ * 4);
        let writeIdx = 0;
        for (let z = baseZ; z < endZ; z++) {
          for (let y = baseY; y < endY; y++) {
            const rowStart = (baseX + y * this.gridX + z * this.gridX * this.gridY) * 4;
            for (let x = 0; x < actualSizeX; x++) {
              regionData[writeIdx++] = this.data[rowStart + x * 4 + 0];
              regionData[writeIdx++] = this.data[rowStart + x * 4 + 1];
              regionData[writeIdx++] = this.data[rowStart + x * 4 + 2];
              regionData[writeIdx++] = this.data[rowStart + x * 4 + 3];
            }
          }
        }
        this.device.queue.writeTexture({
          texture: this.texture,
          origin: [
            baseX,
            baseY,
            baseZ
          ]
        }, regionData, {
          bytesPerRow: actualSizeX * 4,
          rowsPerImage: actualSizeY
        }, [
          actualSizeX,
          actualSizeY,
          actualSizeZ
        ]);
      }
    }
    updateFullGPU() {
      this.device.queue.writeTexture({
        texture: this.texture
      }, this.data, {
        bytesPerRow: this.gridX * 4,
        rowsPerImage: this.gridY
      }, [
        this.gridX,
        this.gridY,
        this.gridZ
      ]);
    }
  }
  const SLOT_MAX_STRIDE = 8;
  const SLOT_MAX_UNKNOWN = 1e30;
  const SLOT_MAX_NONE = new Float32Array([
    -1e30
  ]);
  class VolumeResources {
    constructor(device, bitDepth, textureFormat, config, numChannels = 1, gridSize = GRID_SIZE) {
      this.pendingMax = /* @__PURE__ */ new Set();
      this.zeroBrick = null;
      this.numChannels = Math.min(Math.max(1, numChannels), MAX_CHANNELS);
      this.gridSize = gridSize;
      this.atlasSize = gridSize * PHYSICAL_BRICK_SIZE;
      const canvases = [];
      let dummyTexture;
      let indirection;
      try {
        for (let i = 0; i < this.numChannels; i++) {
          const size = this.atlasSize;
          canvases.push({
            texture: device.createTexture({
              label: `atlas:ch${i}`,
              size: [
                size,
                size,
                size
              ],
              format: textureFormat,
              dimension: "3d",
              usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
            }),
            size,
            bitDepth,
            format: textureFormat
          });
        }
        dummyTexture = device.createTexture({
          size: [
            1,
            1,
            1
          ],
          format: textureFormat,
          dimension: "3d",
          usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
        });
        indirection = new IndirectionTable(device, config);
      } catch (err) {
        for (const canvas of canvases) {
          try {
            canvas.texture.destroy();
          } catch {
          }
        }
        try {
          dummyTexture == null ? void 0 : dummyTexture.destroy();
        } catch {
        }
        try {
          indirection == null ? void 0 : indirection.texture.destroy();
        } catch {
        }
        throw err;
      }
      this.canvases = canvases;
      this.dummyTexture = dummyTexture;
      this.indirection = indirection;
      this.allocator = new AtlasAllocator(gridSize);
      this.device = device;
      const entries = gridSize ** 3 * SLOT_MAX_STRIDE;
      this.slotMax = device.createBuffer({
        label: "atlas:slot-max",
        size: entries * 4,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
        mappedAtCreation: true
      });
      new Float32Array(this.slotMax.getMappedRange()).fill(SLOT_MAX_UNKNOWN);
      this.slotMax.unmap();
      this.jobs = device.createBuffer({
        label: "atlas:slot-max-jobs",
        size: entries * 4,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
      });
      this.jobScratch = new Uint32Array(entries);
      this.maxPipeline = device.createComputePipeline({
        label: "atlas:slot-max",
        layout: "auto",
        compute: {
          module: device.createShaderModule({
            code: buildSlotMaxShader(this.atlasSize)
          }),
          entryPoint: "main"
        }
      });
      this.maxBindGroup = device.createBindGroup({
        layout: this.maxPipeline.getBindGroupLayout(0),
        entries: [
          {
            binding: 0,
            resource: {
              buffer: this.jobs
            }
          },
          {
            binding: 1,
            resource: {
              buffer: this.slotMax
            }
          },
          ...Array.from({
            length: MAX_CHANNELS
          }, (_, ch) => ({
            binding: 2 + ch,
            resource: this.atlasView(ch)
          }))
        ]
      });
    }
    get canvas() {
      return this.canvases[0];
    }
    maxJob(slot, ch) {
      const g = this.gridSize;
      return ((slot.z * g + slot.y) * g + slot.x) * SLOT_MAX_STRIDE + ch;
    }
    writeBrick(slot, ch, data) {
      const canvas = this.canvases[ch];
      const size = PHYSICAL_BRICK_SIZE;
      const src = data ?? this.zeros(canvas.bitDepth);
      this.device.queue.writeTexture({
        texture: canvas.texture,
        origin: [
          slot.x * size,
          slot.y * size,
          slot.z * size
        ]
      }, src.buffer, {
        offset: src.byteOffset,
        bytesPerRow: size * (canvas.bitDepth === 16 ? 2 : 1),
        rowsPerImage: size
      }, [
        size,
        size,
        size
      ]);
      this.pendingMax.add(this.maxJob(slot, ch));
    }
    clearChannel(slot, ch) {
      const job = this.maxJob(slot, ch);
      this.pendingMax.delete(job);
      this.device.queue.writeBuffer(this.slotMax, job * 4, SLOT_MAX_NONE);
    }
    encodeSlotMax(encoder) {
      const count = this.pendingMax.size;
      if (count === 0) return;
      let i = 0;
      for (const job of this.pendingMax) this.jobScratch[i++] = job;
      this.pendingMax.clear();
      this.device.queue.writeBuffer(this.jobs, 0, this.jobScratch, 0, count);
      const pass = encoder.beginComputePass({
        label: "atlas:slot-max"
      });
      pass.setPipeline(this.maxPipeline);
      pass.setBindGroup(0, this.maxBindGroup);
      pass.dispatchWorkgroups(count);
      pass.end();
    }
    zeros(bitDepth) {
      var _a2;
      const voxels = PHYSICAL_BRICK_SIZE ** 3;
      if (((_a2 = this.zeroBrick) == null ? void 0 : _a2.BYTES_PER_ELEMENT) !== bitDepth / 8) this.zeroBrick = bitDepth === 16 ? new Uint16Array(voxels) : new Uint8Array(voxels);
      return this.zeroBrick;
    }
    destroy() {
      for (const canvas of this.canvases) {
        try {
          canvas.texture.destroy();
        } catch {
        }
      }
      try {
        this.dummyTexture.destroy();
      } catch {
      }
      try {
        this.indirection.texture.destroy();
      } catch {
      }
      this.slotMax.destroy();
      this.jobs.destroy();
    }
    atlasView(ch) {
      return ch < this.numChannels ? this.canvases[ch].texture.createView() : this.dummyTexture.createView();
    }
  }
  function createSliceViewPipeline(device, format, atlasSize) {
    const module = device.createShaderModule({
      label: "slice view",
      code: buildSliceViewShader(atlasSize)
    });
    return {
      pipeline: device.createRenderPipeline({
        label: "slice view",
        layout: "auto",
        vertex: {
          module,
          entryPoint: "vs"
        },
        fragment: {
          module,
          entryPoint: "fs",
          targets: [
            {
              format
            }
          ]
        },
        primitive: {
          topology: "triangle-list"
        }
      }),
      sampler: device.createSampler({
        magFilter: "linear",
        minFilter: "linear"
      })
    };
  }
  const canvasPanel = /* @__PURE__ */ new WeakMap();
  const TRACKPAD_STEP_PX = 25;
  const MOUSE_NOTCH_PX = 100;
  const MOUSE_MIN_PX = 50;
  const WHEEL_STEP_PX = 2;
  const NOTCH_ZOOM = 1.25;
  class SliceView {
    constructor(host, canvas, plane) {
      var _a2;
      this.scratch = new Float32Array(SLICE_VIEW_UNIFORMS.size / 4);
      this.scratchView = new DataView(this.scratch.buffer);
      this.listeners = new AbortController();
      this.dirty = true;
      this.disposed = false;
      this.cssWidth = 0;
      this.cssHeight = 0;
      this.pointers = /* @__PURE__ */ new Map();
      this.pinch = null;
      this.wheelAccum = 0;
      if (!(plane in SLICE_PLANE_AXES)) {
        throw new Error(`Unknown slice plane "${plane}" (xy, xz or yz)`);
      }
      this.host = host;
      this.canvas = canvas;
      this.plane = plane;
      const context = canvas.getContext("webgpu");
      if (!context) throw new Error("Failed to get WebGPU canvas context");
      this.context = context;
      (_a2 = canvasPanel.get(canvas)) == null ? void 0 : _a2.dispose();
      canvasPanel.set(canvas, this);
      context.configure({
        device: host.device,
        format: host.canvasFormat
      });
      const { device, renderer, transferFunction, pipeline } = host;
      const resources = renderer.resources;
      this.uniformBuffer = device.createBuffer({
        label: `slice view ${plane}`,
        size: SLICE_VIEW_UNIFORMS.size,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
      });
      this.bindGroup = device.createBindGroup({
        layout: pipeline.pipeline.getBindGroupLayout(0),
        entries: [
          {
            binding: 0,
            resource: {
              buffer: this.uniformBuffer
            }
          },
          {
            binding: 1,
            resource: pipeline.sampler
          },
          {
            binding: 2,
            resource: resources.atlasView(0)
          },
          {
            binding: 3,
            resource: pipeline.sampler
          },
          {
            binding: 4,
            resource: transferFunction.texture.createView()
          },
          {
            binding: 6,
            resource: resources.indirection.texture.createView()
          },
          {
            binding: 8,
            resource: resources.atlasView(1)
          },
          {
            binding: 9,
            resource: resources.atlasView(2)
          },
          {
            binding: 10,
            resource: resources.atlasView(3)
          },
          {
            binding: 11,
            resource: resources.atlasView(4)
          },
          {
            binding: 12,
            resource: resources.atlasView(5)
          }
        ]
      });
      canvas.style.touchAction = "none";
      const signal = this.listeners.signal;
      canvas.addEventListener("pointerdown", (e) => this.onPointerDown(e), {
        signal
      });
      canvas.addEventListener("pointermove", (e) => this.onPointerMove(e), {
        signal
      });
      const end = (e) => this.onPointerUp(e);
      canvas.addEventListener("pointerup", end, {
        signal
      });
      canvas.addEventListener("pointercancel", end, {
        signal
      });
      canvas.addEventListener("wheel", (e) => this.onWheel(e), {
        signal,
        passive: false
      });
      canvas.addEventListener("dblclick", (e) => this.onDoubleClick(e), {
        signal
      });
      const [h, v] = SLICE_PLANE_AXES[plane];
      const o = SLICE_VIEW_UNIFORMS.offsets;
      const d = this.scratch;
      d[o.axisRight / 4 + h] = 1;
      d[o.axisDown / 4 + v] = 1;
      d.set(SLICE_AXIS_COLORS[h], o.crosshairRight / 4);
      d[o.crosshairRight / 4 + 3] = 0.85;
      d.set(SLICE_AXIS_COLORS[v], o.crosshairDown / 4);
      d[o.crosshairDown / 4 + 3] = 0.85;
      d.set(host.config.normalizedSize, o.normalizedSize / 4);
      d.set(host.config.dimensions, o.datasetSize / 4);
      d[o.outside / 4 + 3] = 1;
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas);
      this.resize();
    }
    pointAt(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const p = panelPointToNormalized(this.plane, this.host.slicePosition, clientX - (rect.left + rect.width / 2), clientY - (rect.top + rect.height / 2), this.host.zoom, this.host.config.normalizedSize);
      return p.every((v) => v >= 0 && v <= 1) ? p : null;
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.listeners.abort();
      this.resizeObserver.disconnect();
      this.uniformBuffer.destroy();
      canvasPanel.delete(this.canvas);
      this.context.unconfigure();
      this.host.detach(this);
    }
    get cssSize() {
      return [
        this.cssWidth,
        this.cssHeight
      ];
    }
    get needsRender() {
      return this.dirty && !this.disposed;
    }
    markDirty() {
      this.dirty = true;
    }
    streamView() {
      if (this.disposed || this.cssWidth < 1 || this.cssHeight < 1) return null;
      return sliceStreamView(this.plane, this.host.slicePosition, this.host.zoom, this.cssWidth, this.cssHeight, this.host.config.normalizedSize, this.host.config.dimensions);
    }
    resize() {
      if (this.disposed) return;
      const maxDim = this.host.device.limits.maxTextureDimension2D;
      const r = this.host.pixelRatio;
      this.cssWidth = this.canvas.clientWidth;
      this.cssHeight = this.canvas.clientHeight;
      const width = Math.max(1, Math.min(Math.round(this.cssWidth * r), maxDim));
      const height = Math.max(1, Math.min(Math.round(this.cssHeight * r), maxDim));
      if (this.canvas.width !== width || this.canvas.height !== height) {
        this.canvas.width = width;
        this.canvas.height = height;
      }
      this.dirty = true;
      this.host.layoutChanged();
    }
    render(encoder) {
      this.dirty = false;
      const { renderer, config } = this.host;
      const n = SLICE_PLANE_AXES[this.plane][2];
      const o = SLICE_VIEW_UNIFORMS.offsets;
      const d = this.scratch;
      const size = config.normalizedSize;
      const pos = this.host.slicePosition;
      const ratio = this.canvas.width / Math.max(1, this.cssWidth);
      for (let a = 0; a < 3; a++) {
        const p = a === n ? snapToVoxel(pos[a], config.dimensions[a]) : pos[a];
        d[o.center / 4 + a] = (p - 0.5) * size[a];
      }
      d[o.worldPerPixel / 4] = 1 / (this.host.zoom * ratio);
      d[o.crosshairWidth / 4] = Math.max(1, Math.round(ratio));
      this.scratchView.setUint32(o.numChannels, renderer.numChannels, true);
      d[o.windowCenter / 4] = renderer.windowCenter;
      d[o.windowWidth / 4] = renderer.windowWidth;
      d[o.screenSize / 4] = this.canvas.width;
      d[o.screenSize / 4 + 1] = this.canvas.height;
      d[o.floatMin / 4] = renderer.floatMin;
      d[o.floatMax / 4] = renderer.floatMax;
      const bg = renderer.background;
      d.set(bg, o.background / 4);
      for (let c = 0; c < 3; c++) d[o.outside / 4 + c] = bg[c] * 0.55;
      d.set(renderer.channelColors, o.channelColors / 4);
      d.set(renderer.channelWindowCenter, o.channelWindowCenter / 4);
      d.set(renderer.channelWindowWidth, o.channelWindowWidth / 4);
      this.host.device.queue.writeBuffer(this.uniformBuffer, 0, d);
      const pass = encoder.beginRenderPass({
        label: `slice view ${this.plane}`,
        colorAttachments: [
          {
            view: this.context.getCurrentTexture().createView(),
            clearValue: [
              0,
              0,
              0,
              1
            ],
            loadOp: "clear",
            storeOp: "store"
          }
        ]
      });
      pass.setPipeline(this.host.pipeline.pipeline);
      pass.setBindGroup(0, this.bindGroup);
      pass.draw(3);
      pass.end();
    }
    onPointerDown(e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      this.canvas.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY
      });
      this.pinch = this.pointers.size === 2 ? this.pinchState() : null;
    }
    onPointerMove(e) {
      const last = this.pointers.get(e.pointerId);
      if (!last) return;
      if (this.pointers.size === 1) {
        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;
        last.x = e.clientX;
        last.y = e.clientY;
        this.pan(dx, dy);
        return;
      }
      last.x = e.clientX;
      last.y = e.clientY;
      const next = this.pinchState();
      if (this.pinch && next) {
        if (this.pinch.dist > 0) this.host.zoomBy(next.dist / this.pinch.dist);
        this.pan(next.cx - this.pinch.cx, next.cy - this.pinch.cy);
      }
      this.pinch = next;
    }
    onPointerUp(e) {
      if (!this.pointers.delete(e.pointerId)) return;
      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }
      this.pinch = this.pointers.size === 2 ? this.pinchState() : null;
    }
    pinchState() {
      const [a, b] = [
        ...this.pointers.values()
      ];
      if (!a || !b) return null;
      return {
        dist: Math.hypot(b.x - a.x, b.y - a.y),
        cx: (a.x + b.x) / 2,
        cy: (a.y + b.y) / 2
      };
    }
    pan(dx, dy) {
      if (dx === 0 && dy === 0) return;
      this.host.moveCursor(panelPointToNormalized(this.plane, this.host.slicePosition, -dx, -dy, this.host.zoom, this.host.config.normalizedSize));
    }
    onWheel(e) {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1;
      const delta = e.deltaY * unit;
      if (delta === 0) return;
      if (e.ctrlKey) {
        const factor = Math.abs(delta) >= MOUSE_MIN_PX ? delta > 0 ? 1 / NOTCH_ZOOM : NOTCH_ZOOM : Math.exp(-delta * 0.01);
        this.host.zoomBy(factor);
        return;
      }
      let steps;
      if (Math.abs(delta) >= MOUSE_MIN_PX) {
        steps = Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta) / MOUSE_NOTCH_PX));
        this.wheelAccum = 0;
      } else {
        this.wheelAccum += delta;
        steps = Math.trunc(this.wheelAccum / TRACKPAD_STEP_PX);
        this.wheelAccum -= steps * TRACKPAD_STEP_PX;
      }
      if (steps === 0) return;
      this.stepSlices(steps);
    }
    stepSlices(steps) {
      const n = SLICE_PLANE_AXES[this.plane][2];
      const { dimensions, normalizedSize } = this.host.config;
      const voxels = wheelStepVoxels(n, this.host.zoom, normalizedSize, dimensions, WHEEL_STEP_PX);
      const p = this.host.slicePosition;
      p[n] = stepVoxels(p[n], dimensions[n], steps * voxels);
      this.host.moveCursor(p);
    }
    onDoubleClick(e) {
      const p = this.pointAt(e.clientX, e.clientY);
      if (!p) return;
      const dims = this.host.config.dimensions;
      const [h, v] = SLICE_PLANE_AXES[this.plane];
      p[h] = snapToVoxel(p[h], dims[h]);
      p[v] = snapToVoxel(p[v], dims[v]);
      this.host.moveCursor(p);
    }
  }
  const SUBGROUP_PRELUDE = "enable subgroups;\ndiagnostic(off, subgroup_uniformity);\n";
  const STALE_RUN_MS = 6 * 3600 * 1e3;
  const OPFS_ROOT = "kiln-brush";
  const TRANSFORM_STRIDE = 10;
  function throwIfAborted(signal) {
    if (signal == null ? void 0 : signal.aborted) throw new DOMException("Splat build cancelled", "AbortError");
  }
  let brush = null;
  let crashed = false;
  function addSubgroupDirective(device) {
    const createShaderModule = device.createShaderModule.bind(device);
    device.createShaderModule = (d) => createShaderModule(/\bsubgroup[A-Z]/.test(d.code) && !/enable subgroups/.test(d.code) ? {
      ...d,
      code: `${SUBGROUP_PRELUDE}${d.code}`
    } : d);
  }
  async function createBrush() {
    const m = await __vitePreload(() => import("./brush_js-C_rqs-iI.js"), true ? [] : void 0, import.meta.url);
    await m.default();
    const app = new m.BrushApp();
    const requestDevice = GPUAdapter.prototype.requestDevice;
    let device = null;
    GPUAdapter.prototype.requestDevice = async function(desc) {
      const d = await requestDevice.call(this, desc);
      addSubgroupDirective(d);
      device = d;
      return d;
    };
    try {
      await app.init();
    } finally {
      GPUAdapter.prototype.requestDevice = requestDevice;
    }
    const created = device;
    if (!created) throw new Error("Brush did not create a GPU device");
    void created.lost.then(() => {
      brush = null;
    });
    return {
      app,
      device: created
    };
  }
  function brushRuntime() {
    if (crashed) return Promise.reject(new Error("Brush crashed earlier; reload the page to train again"));
    brush ?? (brush = createBrush().catch((e) => {
      brush = null;
      throw e;
    }));
    return brush;
  }
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    let c = 4294967295;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ c >>> 8;
    return (c ^ 4294967295) >>> 0;
  }
  function pngChunk(type, data) {
    const out = new Uint8Array(12 + data.length);
    const view = new DataView(out.buffer);
    view.setUint32(0, data.length);
    for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
    out.set(data, 8);
    view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
    return out;
  }
  async function deflate(data) {
    const stream = new Blob([
      data
    ]).stream().pipeThrough(new CompressionStream("deflate"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function encodePng(rgba, width, height) {
    const ihdr = new Uint8Array(13);
    const v = new DataView(ihdr.buffer);
    v.setUint32(0, width);
    v.setUint32(4, height);
    ihdr.set([
      8,
      6,
      0,
      0,
      0
    ], 8);
    const raw = new Uint8Array((width * 4 + 1) * height);
    for (let y = 0; y < height; y++) {
      raw.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), y * (width * 4 + 1) + 1);
    }
    const parts = [
      new Uint8Array([
        137,
        80,
        78,
        71,
        13,
        10,
        26,
        10
      ]),
      pngChunk("IHDR", ihdr),
      pngChunk("IDAT", await deflate(raw)),
      pngChunk("IEND", new Uint8Array(0))
    ];
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let o = 0;
    for (const p of parts) {
      out.set(p, o);
      o += p.length;
    }
    return out;
  }
  const GAIN_MIN_ALPHA = 2 / 255;
  const MAX_GAIN = 16;
  const TARGETS_WGSL = `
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
    if (t.a >= ${GAIN_MIN_ALPHA}) {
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
`;
  const targetKernelCache = /* @__PURE__ */ new WeakMap();
  function targetKernels(device) {
    let k = targetKernelCache.get(device);
    if (!k) {
      const bindings = [
        "uniform",
        "texture-unfilterable-array",
        "storage",
        "storage"
      ];
      k = {
        max: createKernel(device, "brush:max-straight", TARGETS_WGSL, "maxStraight", bindings),
        convert: createKernel(device, "brush:to-rgba8", TARGETS_WGSL, "toRgba8", bindings)
      };
      targetKernelCache.set(device, k);
    }
    return k;
  }
  function cameraToWorldRows(view) {
    const c2w = mat4.inverse(Float32Array.from(view));
    return [
      0,
      1,
      2,
      3
    ].map((r) => [
      0,
      1,
      2,
      3
    ].map((c) => c2w[c * 4 + r]));
  }
  async function writeFile(dir, name, bytes) {
    const fh = await dir.getFileHandle(name, {
      create: true
    });
    const w = await fh.createWritable();
    await w.write(bytes);
    await w.close();
  }
  async function writeDataset(device, dir, init, views, opts) {
    var _a2;
    const { width: w, height: h } = views;
    const n = views.cameras.length;
    const images = await dir.getDirectoryHandle("images", {
      create: true
    });
    const k = targetKernels(device);
    const convert = createBuffer(device, "brush:convert", 16, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST);
    const rgba = createBuffer(device, "brush:rgba8", w * h * 4, STORAGE_RW);
    const maxBits = createBuffer(device, "brush:max-straight", 4, STORAGE_RW);
    const staging = createBuffer(device, "brush:readback", w * h * 4, READBACK);
    const resources = [
      convert,
      views.texture.createView({
        dimension: "2d-array"
      }),
      rgba,
      maxBits
    ];
    const run = (kernel, layers, result) => {
      const enc = device.createCommandEncoder();
      const pass = enc.beginComputePass();
      pass.setPipeline(kernel.pipeline);
      pass.setBindGroup(0, bindGroup(device, kernel, resources));
      pass.dispatchWorkgroups(Math.ceil(w / 16), Math.ceil(h / 16), layers);
      pass.end();
      enc.copyBufferToBuffer(result, 0, staging, 0, Math.min(result.size, staging.size));
      device.queue.submit([
        enc.finish()
      ]);
    };
    const frames = [];
    let gain = 1;
    try {
      run(k.max, n, maxBits);
      const brightest = await withMapped(staging, (d) => new Float32Array(d, 0, 1)[0]);
      gain = Math.min(MAX_GAIN, Math.max(1, brightest));
      if (gain > 1) console.log(`[Kiln] Brush targets scaled by 1/${gain.toFixed(2)}`);
      const params = new ArrayBuffer(16);
      new Float32Array(params)[1] = gain;
      let writing = Promise.resolve();
      for (const [i, cam2] of views.cameras.entries()) {
        throwIfAborted(opts.signal);
        new Uint32Array(params)[0] = i;
        device.queue.writeBuffer(convert, 0, params);
        run(k.convert, 1, rgba);
        const pixels = await withMapped(staging, (d) => new Uint8Array(d, 0, w * h * 4).slice());
        await writing;
        const name = `${String(i).padStart(4, "0")}.png`;
        writing = encodePng(pixels, w, h).then((png) => writeFile(images, name, png));
        writing.catch(() => {
        });
        frames.push({
          file_path: `images/${name}`,
          transform_matrix: cameraToWorldRows(cam2.view)
        });
        (_a2 = opts.onProgress) == null ? void 0 : _a2.call(opts, 0.1 * (i + 1) / n, `Writing training view ${i + 1}/${n} for Brush`);
      }
      await writing;
    } finally {
      for (const b of [
        convert,
        rgba,
        maxBits,
        staging
      ]) b.destroy();
    }
    const cam = views.cameras[0];
    const transforms = {
      w,
      h,
      fl_x: cam.fx,
      fl_y: cam.fy,
      cx: cam.cx,
      cy: cam.cy,
      ply_file_path: "init.ply",
      frames
    };
    await writeFile(dir, "transforms.json", new TextEncoder().encode(JSON.stringify(transforms)));
    await writeFile(dir, "init.ply", writePly(init, 1 / gain));
    return gain;
  }
  function kilnParamsFromBrush(transforms, sh, opacity, n, nCoeffs, gain) {
    const params = new Float32Array(n * PARAM_STRIDE);
    let count = 0;
    for (let i = 0; i < n; i++) {
      const t = i * TRANSFORM_STRIDE;
      const b = count * PARAM_STRIDE;
      for (let k = 0; k < 3; k++) {
        params[b + P_MEAN + k] = transforms[t + k];
        params[b + P_SCALE + k] = transforms[t + 7 + k];
        params[b + P_COLOR + k] = colorParam(gain * (0.5 + SH_C0 * sh[i * nCoeffs * 3 + k]));
      }
      for (let k = 0; k < 4; k++) params[b + P_QUAT + k] = transforms[t + 3 + k];
      params[b + P_OPACITY] = opacity[i];
      let finite = true;
      for (let k = 0; k < PARAM_STRIDE; k++) if (!Number.isFinite(params[b + k])) finite = false;
      if (finite) count++;
    }
    if (count < n) console.warn(`[Kiln] Dropped ${n - count} Brush splats with NaN values`);
    return {
      params: count < n ? params.slice(0, count * PARAM_STRIDE) : params,
      count
    };
  }
  async function readSplats(device, training, gain) {
    const splats = training.currentSplats();
    if (!splats) throw new Error("Brush produced no splats");
    const n = splats.numSplats;
    const nCoeffs = (splats.shDegree + 1) ** 2;
    const buffers = splats.buffers();
    if (!buffers) throw new Error("Brush is not running on WebGPU");
    const [transforms, sh, opacity] = await Promise.all([
      readBuffer(device, buffers.transforms, 0, n * TRANSFORM_STRIDE * 4),
      readBuffer(device, buffers.shCoeffs, 0, n * nCoeffs * 3 * 4),
      readBuffer(device, buffers.rawOpacities, 0, n * 4)
    ]).then((bufs) => bufs.map((b) => new Float32Array(b)));
    buffers.free();
    splats.free();
    return kilnParamsFromBrush(transforms, sh, opacity, n, nCoeffs, gain);
  }
  async function writeDatasetWithRoom(device, dir, init, views, opts) {
    const bytes = views.cameras.length * views.width * views.height * 4 + init.count * 128;
    await freeChunkCacheFor(bytes);
    try {
      return await writeDataset(device, dir, init, views, opts);
    } catch (e) {
      if (!isQuotaError(e)) throw e;
    }
    await freeChunkCacheFor(Number.POSITIVE_INFINITY);
    try {
      return await writeDataset(device, dir, init, views, opts);
    } catch (e) {
      if (!isQuotaError(e)) throw e;
      const { usage = 0, quota = 0 } = await navigator.storage.estimate().catch(() => ({
        usage: 0,
        quota: 0
      }));
      const mb = (b) => `${Math.round(b / 2 ** 20).toLocaleString()} MB`;
      throw new Error(`Not enough browser storage for Brush's ${views.cameras.length} training views (up to ${mb(bytes)}; the site uses ${mb(usage)} of its ${mb(quota)} quota). Free disk space, or export from a regular (not Incognito or Guest) window.`);
    }
  }
  async function removeStaleRuns(root2) {
    const listing = root2;
    for await (const name of listing.keys()) {
      const started = Number.parseInt(name.split("-")[1] ?? "", 36);
      if (Number.isFinite(started) && Date.now() - started > STALE_RUN_MS) await root2.removeEntry(name, {
        recursive: true
      }).catch(() => {
      });
    }
  }
  function withOverrides(config, overrides) {
    for (const key of Object.keys(overrides)) if (!(key in config)) console.warn(`[Kiln] Brush has no option "${key}"`);
    return {
      ...config,
      ...overrides
    };
  }
  async function trainWithBrush(device, init, views, opts) {
    const onProgress = opts.onProgress ?? (() => {
    });
    onProgress(0, "Loading Brush\u2026");
    const { app, device: brushDevice } = await brushRuntime();
    const root2 = await (await navigator.storage.getDirectory()).getDirectoryHandle(OPFS_ROOT, {
      create: true
    });
    await removeStaleRuns(root2);
    const runName = `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const dir = await root2.getDirectoryHandle(runName, {
      create: true
    });
    let training = null;
    let removeListener = () => {
    };
    try {
      const gain = await writeDatasetWithRoom(device, dir, init, views, opts);
      const iterations = Math.max(1, Math.round(opts.iterations));
      training = app.startTrainingFromDirectory(dir, async (config) => withOverrides(config, {
        "total-train-iters": iterations,
        "sh-degree": 0,
        "render-mode": "mip",
        "alpha-mode": "transparent",
        "background-color": [
          0,
          0,
          0
        ],
        "max-splats": opts.maxSplats,
        "max-resolution": Math.max(views.width, views.height),
        "growth-stop-iter": Math.min(Number(config["growth-stop-iter"] ?? iterations), Math.floor(iterations * 0.6)),
        "eval-split-every": null,
        "eval-every": iterations + 1,
        "export-every": iterations + 1
      }));
      let fail = () => {
      };
      const failed = new Promise((_, reject) => {
        fail = reject;
      });
      failed.catch(() => {
      });
      const onGpuError = (e) => fail(new Error(`Brush GPU error: ${e.error.message}`));
      const onTrap = (e) => {
        const err = "reason" in e ? e.reason : e.error;
        if (!(err instanceof WebAssembly.RuntimeError)) return;
        crashed = true;
        fail(new Error(`Brush crashed: ${err.message} (see the console)`));
      };
      brushDevice.addEventListener("uncapturederror", onGpuError);
      addEventListener("error", onTrap);
      addEventListener("unhandledrejection", onTrap);
      removeListener = () => {
        brushDevice.removeEventListener("uncapturederror", onGpuError);
        removeEventListener("error", onTrap);
        removeEventListener("unhandledrejection", onTrap);
      };
      const step = Math.max(1, Math.min(50, Math.floor(iterations / 100)));
      let iter = 0;
      let splats = init.count;
      for (; ; ) {
        throwIfAborted(opts.signal);
        const msgs = await Promise.race([
          training.trainSteps(step),
          failed
        ]);
        if (msgs.length === 0) break;
        for (const m of msgs) {
          if (m.iter !== void 0) iter = m.iter;
          if (m.numSplats !== void 0) splats = m.numSplats;
          if (m.text) console.warn(`[Kiln] Brush: ${m.text}`);
          m.free();
        }
        onProgress(0.1 + 0.9 * Math.min(iter, iterations) / iterations, `Training with Brush ${Math.min(iter, iterations)}/${iterations} \xB7 ${splats.toLocaleString()} Gaussians`, splats);
        if (iter >= iterations) break;
      }
      const { params, count } = await readSplats(brushDevice, training, gain);
      return cloudFromParams(params, count, {
        worldScale: init.worldScale,
        worldUnit: init.worldUnit
      });
    } finally {
      removeListener();
      if (!crashed) training == null ? void 0 : training.free();
      await root2.removeEntry(runName, {
        recursive: true
      }).catch(() => {
      });
    }
  }
  const N_STRIDE = 16;
  const A_M = 0;
  const A_S1 = 1;
  const A_S2 = 4;
  const A_C1 = 10;
  const A_C2 = 13;
  const A_N = 14;
  const A_Q = 15;
  const _VolumeFitter = class _VolumeFitter {
    constructor(grid, params, allocate = true) {
      this.params = params;
      this.f16 = getFloat16ToFloat32Lut();
      this.weightLuts = /* @__PURE__ */ new Map();
      this.occupiedVoxels = 0;
      this.dims = grid.dims;
      const d0 = grid.dims0 ?? grid.dims;
      const k = grid.dims0 ? grid.lodScale ?? 1 : 1;
      this.h = [
        grid.normalizedSize[0] / d0[0] * k,
        grid.normalizedSize[1] / d0[1] * k,
        grid.normalizedSize[2] / d0[2] * k
      ];
      this.nsize = grid.normalizedSize;
      this.origin = [
        -grid.normalizedSize[0] / 2,
        -grid.normalizedSize[1] / 2,
        -grid.normalizedSize[2] / 2
      ];
      this.grid1 = [
        Math.ceil(grid.dims[0] / 2),
        Math.ceil(grid.dims[1] / 2),
        Math.ceil(grid.dims[2] / 2)
      ];
      this.nodes1 = new Float32Array(allocate ? this.grid1[0] * this.grid1[1] * this.grid1[2] * N_STRIDE : 0);
    }
    takeNodes() {
      const n = this.nodes1;
      this.nodes1 = new Float32Array(0);
      return n;
    }
    setNodes(nodes, occupied) {
      this.nodes1 = nodes;
      this.occupiedVoxels = occupied;
    }
    addBrick(bx, by, bz, channels) {
      const r = this.classifyBrick(bx, by, bz, channels);
      if (r) this.addBlock(bx, by, bz, r.block, r.occupied);
    }
    addBlock(bx, by, bz, block, occupied) {
      const B = _VolumeFitter.BLOCK;
      const [g1x, g1y, g1z] = this.grid1;
      const nodes = this.nodes1;
      for (let z = 0; z < B; z++) {
        const nz = bz * B + z;
        if (nz >= g1z) break;
        for (let y = 0; y < B; y++) {
          const ny = by * B + y;
          if (ny >= g1y) break;
          const nx0 = bx * B;
          const len = Math.min(B, g1x - nx0);
          if (len <= 0) continue;
          const src = (z * B + y) * B * N_STRIDE;
          const dst = ((nz * g1y + ny) * g1x + nx0) * N_STRIDE;
          nodes.set(block.subarray(src, src + len * N_STRIDE), dst);
        }
      }
      this.occupiedVoxels += occupied;
    }
    static estimateBytes(dims) {
      return Math.ceil(dims[0] / 2) * Math.ceil(dims[1] / 2) * Math.ceil(dims[2] / 2) * N_STRIDE * 4 * 1.15;
    }
    classifyBrick(bx, by, bz, channels) {
      const p = this.params;
      const nch = Math.min(MAX_CHANNELS, Math.max(1, p.numChannels));
      const multi = nch > 1;
      const lower = new Float32Array(MAX_CHANNELS);
      const invW = new Float32Array(MAX_CHANNELS);
      const vis = [];
      for (let ch = 0; ch < nch; ch++) {
        const ww = Math.max(1e-4, p.channelWindowWidth[ch] ?? 1);
        lower[ch] = (p.channelWindowCenter[ch] ?? 0.5) - ww * 0.5;
        invW[ch] = 1 / ww;
        if (!multi || (p.channelColors[ch * 4 + 3] ?? 0) > 0) {
          if (channels[ch]) vis.push(ch);
        }
      }
      if (vis.length === 0) return null;
      const B = _VolumeFitter.BLOCK;
      const nodes = new Float32Array(B * B * B * N_STRIDE);
      let occupied = 0;
      const sigmaScale = p.densityScale * p.maxDim0 * 0.5;
      const [dx, dy, dz] = this.dims;
      const [hx, hy, hz] = this.h;
      const V = hx * hy * hz;
      const tf = p.tf;
      const data = vis.map((ch) => channels[ch]);
      const luts = vis.map((ch, k) => multi ? this.weightLut(data[k], `${ch}`, lower[ch], invW[ch]) : this.weightLut(data[k], "single", p.windowCenter - p.windowWidth / 2, 1 / Math.max(1e-3, p.windowWidth)));
      const colour = (ch, c) => p.channelColors[ch * 4 + c] ?? (c === 3 ? 1 : 0);
      const cr = vis.map((ch) => colour(ch, 0));
      const cg = vis.map((ch) => colour(ch, 1));
      const cb = vis.map((ch) => colour(ch, 2));
      const ca = vis.map((ch) => colour(ch, 3));
      const nv = vis.length;
      const [cminX, cminY, cminZ] = [
        0,
        1,
        2
      ].map((a) => p.clipMin[a] ?? 0);
      const [cmaxX, cmaxY, cmaxZ] = [
        0,
        1,
        2
      ].map((a) => p.clipMax[a] ?? 1);
      for (let lz = 0; lz < LOGICAL_BRICK_SIZE; lz++) {
        const vz = bz * LOGICAL_BRICK_SIZE + lz;
        if (vz >= dz) break;
        const uz = (vz + 0.5) * hz / this.nsize[2];
        if (uz < cminZ || uz > cmaxZ) continue;
        for (let ly = 0; ly < LOGICAL_BRICK_SIZE; ly++) {
          const vy = by * LOGICAL_BRICK_SIZE + ly;
          if (vy >= dy) break;
          const uy = (vy + 0.5) * hy / this.nsize[1];
          if (uy < cminY || uy > cmaxY) continue;
          for (let lx = 0; lx < LOGICAL_BRICK_SIZE; lx++) {
            const vx = bx * LOGICAL_BRICK_SIZE + lx;
            if (vx >= dx) break;
            const ux = (vx + 0.5) * hx / this.nsize[0];
            if (ux < cminX || ux > cmaxX) continue;
            const idx = ((lz + 1) * PHYSICAL_BRICK_SIZE + (ly + 1)) * PHYSICAL_BRICK_SIZE + (lx + 1);
            let r = 0;
            let g = 0;
            let b = 0;
            let dens = 0;
            if (multi) {
              for (let k = 0; k < nv; k++) {
                const d = luts[k][data[k][idx]] * ca[k];
                if (d <= 0) continue;
                r += d * cr[k];
                g += d * cg[k];
                b += d * cb[k];
                if (d > dens) dens = d;
              }
              if (dens <= 0.01) continue;
              r /= dens;
              g /= dens;
              b /= dens;
            } else {
              const w = luts[0][data[0][idx]];
              if (w <= 0.01) continue;
              if (tf) {
                const t = Math.min(255, Math.max(0, w * 255));
                const i0 = Math.floor(t);
                const i1 = Math.min(255, i0 + 1);
                const f = t - i0;
                r = tf[i0 * 4] * (1 - f) + tf[i1 * 4] * f;
                g = tf[i0 * 4 + 1] * (1 - f) + tf[i1 * 4 + 1] * f;
                b = tf[i0 * 4 + 2] * (1 - f) + tf[i1 * 4 + 2] * f;
                dens = tf[i0 * 4 + 3] * (1 - f) + tf[i1 * 4 + 3] * f;
              } else {
                r = g = b = w;
                dens = w;
              }
              if (dens <= 0) continue;
            }
            const sigma = dens * sigmaScale;
            const m = sigma * V;
            const ox = ((vx & 1) - 0.5) * hx;
            const oy = ((vy & 1) - 0.5) * hy;
            const oz = ((vz & 1) - 0.5) * hz;
            const n = (((lz >> 1) * B + (ly >> 1)) * B + (lx >> 1)) * N_STRIDE;
            nodes[n + A_M] = nodes[n + A_M] + m;
            nodes[n + A_S1] = nodes[n + A_S1] + m * ox;
            nodes[n + A_S1 + 1] = nodes[n + A_S1 + 1] + m * oy;
            nodes[n + A_S1 + 2] = nodes[n + A_S1 + 2] + m * oz;
            nodes[n + A_S2] = nodes[n + A_S2] + m * ox * ox;
            nodes[n + A_S2 + 1] = nodes[n + A_S2 + 1] + m * oy * oy;
            nodes[n + A_S2 + 2] = nodes[n + A_S2 + 2] + m * oz * oz;
            nodes[n + A_S2 + 3] = nodes[n + A_S2 + 3] + m * ox * oy;
            nodes[n + A_S2 + 4] = nodes[n + A_S2 + 4] + m * ox * oz;
            nodes[n + A_S2 + 5] = nodes[n + A_S2 + 5] + m * oy * oz;
            nodes[n + A_C1] = nodes[n + A_C1] + m * r;
            nodes[n + A_C1 + 1] = nodes[n + A_C1 + 1] + m * g;
            nodes[n + A_C1 + 2] = nodes[n + A_C1 + 2] + m * b;
            nodes[n + A_C2] = nodes[n + A_C2] + m * (r * r + g * g + b * b);
            nodes[n + A_N] = nodes[n + A_N] + 1;
            nodes[n + A_Q] = nodes[n + A_Q] + m * sigma;
            occupied++;
          }
        }
      }
      return occupied > 0 ? {
        block: nodes,
        occupied
      } : null;
    }
    weightLut(data, channel, lo, inv) {
      const u8 = data instanceof Uint8Array;
      const key = `${channel}:${u8 ? 8 : 16}`;
      let lut = this.weightLuts.get(key);
      if (lut) return lut;
      const p = this.params;
      const floatInv = 1 / Math.max(1e-4, p.floatMax - p.floatMin);
      lut = new Float64Array(u8 ? 256 : 65536);
      for (let v = 0; v < lut.length; v++) {
        const raw = u8 ? v / 255 : this.f16[v];
        const norm = Math.min(1, Math.max(0, (raw - p.floatMin) * floatInv));
        lut[v] = Math.min(1, Math.max(0, (norm - lo) * inv));
      }
      this.weightLuts.set(key, lut);
      return lut;
    }
    buildLevels() {
      const levels = [
        {
          grid: this.grid1,
          nodes: this.nodes1,
          size: 2
        }
      ];
      for (let l = 1; l < 3; l++) {
        const prev = levels[l - 1];
        const grid = [
          Math.ceil(prev.grid[0] / 2),
          Math.ceil(prev.grid[1] / 2),
          Math.ceil(prev.grid[2] / 2)
        ];
        const nodes = new Float32Array(grid[0] * grid[1] * grid[2] * N_STRIDE);
        const childSize = prev.size;
        for (let cz = 0; cz < prev.grid[2]; cz++) for (let cy = 0; cy < prev.grid[1]; cy++) for (let cx = 0; cx < prev.grid[0]; cx++) {
          const c = ((cz * prev.grid[1] + cy) * prev.grid[0] + cx) * N_STRIDE;
          const M = prev.nodes[c + A_M];
          if (M <= 0) continue;
          const pn = (((cz >> 1) * grid[1] + (cy >> 1)) * grid[0] + (cx >> 1)) * N_STRIDE;
          const d0 = ((cx & 1) - 0.5) * childSize * this.h[0];
          const d1 = ((cy & 1) - 0.5) * childSize * this.h[1];
          const d2 = ((cz & 1) - 0.5) * childSize * this.h[2];
          const s0 = prev.nodes[c + A_S1];
          const s1 = prev.nodes[c + A_S1 + 1];
          const s2 = prev.nodes[c + A_S1 + 2];
          nodes[pn + A_M] = nodes[pn + A_M] + M;
          nodes[pn + A_S1] = nodes[pn + A_S1] + s0 + M * d0;
          nodes[pn + A_S1 + 1] = nodes[pn + A_S1 + 1] + s1 + M * d1;
          nodes[pn + A_S1 + 2] = nodes[pn + A_S1 + 2] + s2 + M * d2;
          nodes[pn + A_S2] = nodes[pn + A_S2] + prev.nodes[c + A_S2] + 2 * s0 * d0 + M * d0 * d0;
          nodes[pn + A_S2 + 1] = nodes[pn + A_S2 + 1] + prev.nodes[c + A_S2 + 1] + 2 * s1 * d1 + M * d1 * d1;
          nodes[pn + A_S2 + 2] = nodes[pn + A_S2 + 2] + prev.nodes[c + A_S2 + 2] + 2 * s2 * d2 + M * d2 * d2;
          nodes[pn + A_S2 + 3] = nodes[pn + A_S2 + 3] + prev.nodes[c + A_S2 + 3] + s0 * d1 + s1 * d0 + M * d0 * d1;
          nodes[pn + A_S2 + 4] = nodes[pn + A_S2 + 4] + prev.nodes[c + A_S2 + 4] + s0 * d2 + s2 * d0 + M * d0 * d2;
          nodes[pn + A_S2 + 5] = nodes[pn + A_S2 + 5] + prev.nodes[c + A_S2 + 5] + s1 * d2 + s2 * d1 + M * d1 * d2;
          for (let k = A_C1; k < N_STRIDE; k++) nodes[pn + k] = nodes[pn + k] + prev.nodes[c + k];
        }
        levels.push({
          grid,
          nodes,
          size: childSize * 2
        });
      }
      return levels;
    }
    finish(opts = {}) {
      const target = Math.max(1, opts.targetCount ?? 1e6);
      const emptyW = opts.emptyWeight ?? 0.5;
      const densW = opts.densityWeight ?? 0.25;
      const sizeW = opts.sizeWeight ?? 2e-3;
      const minOpacity = opts.minOpacity ?? 4e-3;
      const levels = this.buildLevels();
      const V = this.h[0] * this.h[1] * this.h[2];
      const errors = levels.map(({ nodes, size }, li) => {
        if (li === 0) return null;
        const count = nodes.length / N_STRIDE;
        const e = new Float32Array(count);
        const nTot = size * size * size;
        for (let i = 0; i < count; i++) {
          const b = i * N_STRIDE;
          const M = nodes[b + A_M];
          if (M <= 0) continue;
          const cr = nodes[b + A_C1] / M;
          const cg = nodes[b + A_C1 + 1] / M;
          const cb = nodes[b + A_C1 + 2] / M;
          const colorVar = Math.max(0, nodes[b + A_C2] / M - (cr * cr + cg * cg + cb * cb));
          const nOcc = nodes[b + A_N];
          const empty = 1 - nOcc / nTot;
          const meanSigmaByMass = nodes[b + A_Q] / M;
          const meanSigma = M / (nOcc * V);
          const hetero = Math.max(0, meanSigmaByMass / Math.max(1e-12, meanSigma) - 1);
          e[i] = M * (colorVar + emptyW * empty + densW * hetero + sizeW * size);
        }
        return e;
      });
      const thr = splitThreshold(levels, errors[1], errors[2], target);
      const selected = [];
      const rec = (li, x, y, z) => {
        const L = levels[li];
        if (x >= L.grid[0] || y >= L.grid[1] || z >= L.grid[2]) return;
        const i = (z * L.grid[1] + y) * L.grid[0] + x;
        if (L.nodes[i * N_STRIDE + A_M] <= 0) return;
        if (li > 0 && errors[li][i] > thr) {
          for (let k = 0; k < 8; k++) rec(li - 1, x * 2 + (k & 1), y * 2 + (k >> 1 & 1), z * 2 + (k >> 2));
          return;
        }
        selected.push([
          li,
          i
        ]);
      };
      const top = levels[2];
      for (let z = 0; z < top.grid[2]; z++) for (let y = 0; y < top.grid[1]; y++) for (let x = 0; x < top.grid[0]; x++) rec(2, x, y, z);
      const cloud = createCloud(selected.length);
      let out = 0;
      const reg = [
        this.h[0] ** 2 / 4,
        this.h[1] ** 2 / 4,
        this.h[2] ** 2 / 4
      ];
      for (const [li, i] of selected) {
        const L = levels[li];
        const b = i * N_STRIDE;
        const nd = L.nodes;
        const M = nd[b + A_M];
        const x = i % L.grid[0];
        const y = Math.floor(i / L.grid[0]) % L.grid[1];
        const z = Math.floor(i / (L.grid[0] * L.grid[1]));
        const cx = this.origin[0] + (x + 0.5) * L.size * this.h[0];
        const cy = this.origin[1] + (y + 0.5) * L.size * this.h[1];
        const cz = this.origin[2] + (z + 0.5) * L.size * this.h[2];
        const m0 = nd[b + A_S1] / M;
        const m1 = nd[b + A_S1 + 1] / M;
        const m2 = nd[b + A_S1 + 2] / M;
        const cov = [
          nd[b + A_S2] / M - m0 * m0 + reg[0],
          nd[b + A_S2 + 3] / M - m0 * m1,
          nd[b + A_S2 + 4] / M - m0 * m2,
          nd[b + A_S2 + 3] / M - m0 * m1,
          nd[b + A_S2 + 1] / M - m1 * m1 + reg[1],
          nd[b + A_S2 + 5] / M - m1 * m2,
          nd[b + A_S2 + 4] / M - m0 * m2,
          nd[b + A_S2 + 5] / M - m1 * m2,
          nd[b + A_S2 + 2] / M - m2 * m2 + reg[2]
        ];
        const { values, vectors } = symmetricEigen3(cov);
        const l0 = Math.max(values[0], 1e-12);
        const l1 = Math.max(values[1], 1e-12);
        const l2 = Math.max(values[2], 1e-12);
        const tau = M / (2 * Math.PI * Math.cbrt(l0 * l1 * l2));
        const opacity = Math.min(0.98, 1 - Math.exp(-tau));
        if (opacity < minOpacity) continue;
        const q = rotationToQuat(vectors);
        const clamp = (v) => Math.max(2e-3, v);
        setGaussian(cloud, out++, {
          x: cx + m0,
          y: cy + m1,
          z: cz + m2,
          sx: Math.sqrt(l0),
          sy: Math.sqrt(l1),
          sz: Math.sqrt(l2),
          qw: q[0],
          qx: q[1],
          qy: q[2],
          qz: q[3],
          r: clamp(nd[b + A_C1] / M),
          g: clamp(nd[b + A_C1 + 1] / M),
          b: clamp(nd[b + A_C1 + 2] / M),
          opacity
        });
      }
      cloud.count = out;
      cloud.params = cloud.params.subarray(0, out * 16);
      return cloud;
    }
  };
  _VolumeFitter.BLOCK = LOGICAL_BRICK_SIZE / 2;
  let VolumeFitter = _VolumeFitter;
  const bitsF32 = new Float32Array(1);
  const bitsU32 = new Uint32Array(bitsF32.buffer);
  const INF_BITS = 2139095040;
  function splitThreshold(levels, e1, e2, target) {
    const [l0, l1, l2] = levels;
    const filled = (L, i) => L.nodes[i * N_STRIDE + A_M] > 0;
    const eachFilled = (child, parent, fn) => {
      const [gx, gy, gz] = child.grid;
      const [px, py] = parent.grid;
      let i = 0;
      for (let z = 0; z < gz; z++) for (let y = 0; y < gy; y++) {
        const row = ((z >> 1) * py + (y >> 1)) * px;
        for (let x = 0; x < gx; x++, i++) if (filled(child, i)) fn(i, row + (x >> 1));
      }
    };
    const kids1 = new Uint8Array(e1.length);
    const kids2 = new Uint8Array(e2.length);
    eachFilled(l0, l1, (_, up) => {
      kids1[up] = kids1[up] + 1;
    });
    eachFilled(l1, l2, (_, up) => {
      kids2[up] = kids2[up] + 1;
    });
    const bits1 = new Uint32Array(e1.buffer, e1.byteOffset, e1.length);
    const bits2 = new Uint32Array(e2.buffer, e2.byteOffset, e2.length);
    const events = [];
    let T = 0;
    let total = 0;
    let maxBits = 0;
    const push = (key, w) => {
      if (w <= 0 || key === 0 || key > INF_BITS) return;
      events.push(key * 8 + w);
      total += w;
    };
    for (let i = 0; i < e2.length; i++) {
      if (!filled(l2, i)) continue;
      T++;
      if (bits2[i] <= INF_BITS) maxBits = Math.max(maxBits, bits2[i]);
      push(bits2[i], kids2[i] - 1);
    }
    eachFilled(l1, l2, (i, up) => {
      const own = bits1[i];
      const parent = bits2[up];
      if (own <= INF_BITS) maxBits = Math.max(maxBits, own);
      if (parent <= INF_BITS) push(Math.min(own, parent), kids1[i] - 1);
    });
    if (T + total <= target) return 0;
    const sorted = Float64Array.from(events).sort();
    const toFloat = (b) => {
      bitsU32[0] = b;
      return bitsF32[0];
    };
    let thr = toFloat(maxBits);
    let n = T;
    for (let i = sorted.length - 1; i >= 0 && n <= target; ) {
      const key = Math.floor(sorted[i] / 8);
      thr = toFloat(key);
      for (; i >= 0 && Math.floor(sorted[i] / 8) === key; i--) n += sorted[i] % 8;
    }
    return thr;
  }
  function symmetricEigen3(a) {
    const m = a.slice();
    const v = [
      1,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      1
    ];
    for (let sweep = 0; sweep < 12; sweep++) {
      const off = m[1] ** 2 + m[2] ** 2 + m[5] ** 2;
      if (off < 1e-30) break;
      for (const [p, q] of [
        [
          0,
          1
        ],
        [
          0,
          2
        ],
        [
          1,
          2
        ]
      ]) {
        const apq = m[p * 3 + q];
        if (Math.abs(apq) < 1e-30) continue;
        const app = m[p * 3 + p];
        const aqq = m[q * 3 + q];
        const theta = (aqq - app) / (2 * apq);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < 3; k++) {
          const mkp = m[k * 3 + p];
          const mkq = m[k * 3 + q];
          m[k * 3 + p] = c * mkp - s * mkq;
          m[k * 3 + q] = s * mkp + c * mkq;
        }
        for (let k = 0; k < 3; k++) {
          const mpk = m[p * 3 + k];
          const mqk = m[q * 3 + k];
          m[p * 3 + k] = c * mpk - s * mqk;
          m[q * 3 + k] = s * mpk + c * mqk;
        }
        for (let k = 0; k < 3; k++) {
          const vkp = v[k * 3 + p];
          const vkq = v[k * 3 + q];
          v[k * 3 + p] = c * vkp - s * vkq;
          v[k * 3 + q] = s * vkp + c * vkq;
        }
      }
    }
    const det = v[0] * (v[4] * v[8] - v[5] * v[7]) - v[1] * (v[3] * v[8] - v[5] * v[6]) + v[2] * (v[3] * v[7] - v[4] * v[6]);
    if (det < 0) {
      v[2] = -v[2];
      v[5] = -v[5];
      v[8] = -v[8];
    }
    return {
      values: [
        m[0],
        m[4],
        m[8]
      ],
      vectors: v
    };
  }
  function rotationToQuat(r) {
    const [m00, m01, m02, m10, m11, m12, m20, m21, m22] = r;
    const tr = m00 + m11 + m22;
    let w;
    let x;
    let y;
    let z;
    if (tr > 0) {
      const s = Math.sqrt(tr + 1) * 2;
      w = 0.25 * s;
      x = (m21 - m12) / s;
      y = (m02 - m20) / s;
      z = (m10 - m01) / s;
    } else if (m00 > m11 && m00 > m22) {
      const s = Math.sqrt(1 + m00 - m11 - m22) * 2;
      w = (m21 - m12) / s;
      x = 0.25 * s;
      y = (m01 + m10) / s;
      z = (m02 + m20) / s;
    } else if (m11 > m22) {
      const s = Math.sqrt(1 + m11 - m00 - m22) * 2;
      w = (m02 - m20) / s;
      x = (m01 + m10) / s;
      y = 0.25 * s;
      z = (m12 + m21) / s;
    } else {
      const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
      w = (m10 - m01) / s;
      x = (m02 + m20) / s;
      y = (m12 + m21) / s;
      z = 0.25 * s;
    }
    const n = Math.hypot(w, x, y, z) || 1;
    return [
      w / n,
      x / n,
      y / n,
      z / n
    ];
  }
  const jsContent = 'const Tt=64,Wt=66,Gt=6,qt=new Float32Array(1);new Uint32Array(qt.buffer);function Bt(L){const t=L>>15&1,n=L>>10&31,o=L&1023;return n===0?(t?-1:1)*2**-14*(o/1024):n===31?o?NaN:t?-1/0:1/0:(t?-1:1)*2**(n-15)*(1+o/1024)}let ht=null;function vt(){if(!ht){ht=new Float32Array(65536);for(let L=0;L<65536;L++)ht[L]=Bt(L)}return ht}const St=16,Mt=0,yt=3,ft=6,pt=10,Et=13;function gt(L){return Math.log(Math.max(1e-4,L))}function Ft(L){const t=Math.min(.999999,Math.max(1e-6,L));return Math.log(t/(1-t))}function Ot(L){return{count:L,params:new Float32Array(L*St)}}function Nt(L,t,n){const o=L.params,a=t*St;o[a+Mt]=n.x,o[a+Mt+1]=n.y,o[a+Mt+2]=n.z,o[a+yt]=Math.log(Math.max(1e-7,n.sx)),o[a+yt+1]=Math.log(Math.max(1e-7,n.sy)),o[a+yt+2]=Math.log(Math.max(1e-7,n.sz)),o[a+ft]=n.qw,o[a+ft+1]=n.qx,o[a+ft+2]=n.qy,o[a+ft+3]=n.qz,o[a+pt]=gt(n.r),o[a+pt+1]=gt(n.g),o[a+pt+2]=gt(n.b),o[a+Et]=Ft(n.opacity)}const B=16,U=0,k=1,M=4,R=10,xt=13,At=14,wt=15;class ct{constructor(t,n,o=!0){this.params=n,this.f16=vt(),this.weightLuts=new Map,this.occupiedVoxels=0,this.dims=t.dims;const a=t.dims0??t.dims,e=t.dims0?t.lodScale??1:1;this.h=[t.normalizedSize[0]/a[0]*e,t.normalizedSize[1]/a[1]*e,t.normalizedSize[2]/a[2]*e],this.nsize=t.normalizedSize,this.origin=[-t.normalizedSize[0]/2,-t.normalizedSize[1]/2,-t.normalizedSize[2]/2],this.grid1=[Math.ceil(t.dims[0]/2),Math.ceil(t.dims[1]/2),Math.ceil(t.dims[2]/2)],this.nodes1=new Float32Array(o?this.grid1[0]*this.grid1[1]*this.grid1[2]*B:0)}static{this.BLOCK=64/2}takeNodes(){const t=this.nodes1;return this.nodes1=new Float32Array(0),t}setNodes(t,n){this.nodes1=t,this.occupiedVoxels=n}addBrick(t,n,o,a){const e=this.classifyBrick(t,n,o,a);e&&this.addBlock(t,n,o,e.block,e.occupied)}addBlock(t,n,o,a,e){const d=ct.BLOCK,[l,I,C]=this.grid1,m=this.nodes1;for(let h=0;h<d;h++){const s=o*d+h;if(s>=C)break;for(let u=0;u<d;u++){const p=n*d+u;if(p>=I)break;const r=t*d,i=Math.min(d,l-r);if(i<=0)continue;const f=(h*d+u)*d*B,x=((s*I+p)*l+r)*B;m.set(a.subarray(f,f+i*B),x)}}this.occupiedVoxels+=e}static estimateBytes(t){return Math.ceil(t[0]/2)*Math.ceil(t[1]/2)*Math.ceil(t[2]/2)*B*4*1.15}classifyBrick(t,n,o,a){const e=this.params,d=Math.min(6,Math.max(1,e.numChannels)),l=d>1,I=new Float32Array(6),C=new Float32Array(6),m=[];for(let y=0;y<d;y++){const F=Math.max(1e-4,e.channelWindowWidth[y]??1);I[y]=(e.channelWindowCenter[y]??.5)-F*.5,C[y]=1/F,(!l||(e.channelColors[y*4+3]??0)>0)&&a[y]&&m.push(y)}if(m.length===0)return null;const h=ct.BLOCK,s=new Float32Array(h*h*h*B);let u=0;const p=e.densityScale*e.maxDim0*.5,[r,i,f]=this.dims,[x,A,_]=this.h,z=x*A*_,c=e.tf,g=m.map(y=>a[y]),b=m.map((y,F)=>l?this.weightLut(g[F],`${y}`,I[y],C[y]):this.weightLut(g[F],"single",e.windowCenter-e.windowWidth/2,1/Math.max(.001,e.windowWidth))),S=(y,F)=>e.channelColors[y*4+F]??(F===3?1:0),H=m.map(y=>S(y,0)),X=m.map(y=>S(y,1)),Y=m.map(y=>S(y,2)),O=m.map(y=>S(y,3)),q=m.length,[v,P,T]=[0,1,2].map(y=>e.clipMin[y]??0),[W,it,at]=[0,1,2].map(y=>e.clipMax[y]??1);for(let y=0;y<64;y++){const F=o*64+y;if(F>=f)break;const tt=(F+.5)*_/this.nsize[2];if(!(tt<T||tt>at))for(let K=0;K<64;K++){const D=n*64+K;if(D>=i)break;const rt=(D+.5)*A/this.nsize[1];if(!(rt<P||rt>it))for(let nt=0;nt<64;nt++){const ut=t*64+nt;if(ut>=r)break;const It=(ut+.5)*x/this.nsize[0];if(It<v||It>W)continue;const Ct=((y+1)*66+(K+1))*66+(nt+1);let Q=0,$=0,j=0,Z=0;if(l){for(let N=0;N<q;N++){const G=b[N][g[N][Ct]]*O[N];G<=0||(Q+=G*H[N],$+=G*X[N],j+=G*Y[N],G>Z&&(Z=G))}if(Z<=.01)continue;Q/=Z,$/=Z,j/=Z}else{const N=b[0][g[0][Ct]];if(N<=.01)continue;if(c){const G=Math.min(255,Math.max(0,N*255)),J=Math.floor(G),lt=Math.min(255,J+1),V=G-J;Q=c[J*4]*(1-V)+c[lt*4]*V,$=c[J*4+1]*(1-V)+c[lt*4+1]*V,j=c[J*4+2]*(1-V)+c[lt*4+2]*V,Z=c[J*4+3]*(1-V)+c[lt*4+3]*V}else Q=$=j=N,Z=N;if(Z<=0)continue}const Lt=Z*p,E=Lt*z,st=((ut&1)-.5)*x,ot=((D&1)-.5)*A,et=((F&1)-.5)*_,w=(((y>>1)*h+(K>>1))*h+(nt>>1))*B;s[w+U]=s[w+U]+E,s[w+k]=s[w+k]+E*st,s[w+k+1]=s[w+k+1]+E*ot,s[w+k+2]=s[w+k+2]+E*et,s[w+M]=s[w+M]+E*st*st,s[w+M+1]=s[w+M+1]+E*ot*ot,s[w+M+2]=s[w+M+2]+E*et*et,s[w+M+3]=s[w+M+3]+E*st*ot,s[w+M+4]=s[w+M+4]+E*st*et,s[w+M+5]=s[w+M+5]+E*ot*et,s[w+R]=s[w+R]+E*Q,s[w+R+1]=s[w+R+1]+E*$,s[w+R+2]=s[w+R+2]+E*j,s[w+xt]=s[w+xt]+E*(Q*Q+$*$+j*j),s[w+At]=s[w+At]+1,s[w+wt]=s[w+wt]+E*Lt,u++}}}return u>0?{block:s,occupied:u}:null}weightLut(t,n,o,a){const e=t instanceof Uint8Array,d=`${n}:${e?8:16}`;let l=this.weightLuts.get(d);if(l)return l;const I=this.params,C=1/Math.max(1e-4,I.floatMax-I.floatMin);l=new Float64Array(e?256:65536);for(let m=0;m<l.length;m++){const h=e?m/255:this.f16[m],s=Math.min(1,Math.max(0,(h-I.floatMin)*C));l[m]=Math.min(1,Math.max(0,(s-o)*a))}return this.weightLuts.set(d,l),l}buildLevels(){const t=[{grid:this.grid1,nodes:this.nodes1,size:2}];for(let n=1;n<3;n++){const o=t[n-1],a=[Math.ceil(o.grid[0]/2),Math.ceil(o.grid[1]/2),Math.ceil(o.grid[2]/2)],e=new Float32Array(a[0]*a[1]*a[2]*B),d=o.size;for(let l=0;l<o.grid[2];l++)for(let I=0;I<o.grid[1];I++)for(let C=0;C<o.grid[0];C++){const m=((l*o.grid[1]+I)*o.grid[0]+C)*B,h=o.nodes[m+U];if(h<=0)continue;const s=(((l>>1)*a[1]+(I>>1))*a[0]+(C>>1))*B,u=((C&1)-.5)*d*this.h[0],p=((I&1)-.5)*d*this.h[1],r=((l&1)-.5)*d*this.h[2],i=o.nodes[m+k],f=o.nodes[m+k+1],x=o.nodes[m+k+2];e[s+U]=e[s+U]+h,e[s+k]=e[s+k]+i+h*u,e[s+k+1]=e[s+k+1]+f+h*p,e[s+k+2]=e[s+k+2]+x+h*r,e[s+M]=e[s+M]+o.nodes[m+M]+2*i*u+h*u*u,e[s+M+1]=e[s+M+1]+o.nodes[m+M+1]+2*f*p+h*p*p,e[s+M+2]=e[s+M+2]+o.nodes[m+M+2]+2*x*r+h*r*r,e[s+M+3]=e[s+M+3]+o.nodes[m+M+3]+i*p+f*u+h*u*p,e[s+M+4]=e[s+M+4]+o.nodes[m+M+4]+i*r+x*u+h*u*r,e[s+M+5]=e[s+M+5]+o.nodes[m+M+5]+f*r+x*p+h*p*r;for(let A=R;A<B;A++)e[s+A]=e[s+A]+o.nodes[m+A]}t.push({grid:a,nodes:e,size:d*2})}return t}finish(t={}){const n=Math.max(1,t.targetCount??1e6),o=t.emptyWeight??.5,a=t.densityWeight??.25,e=t.sizeWeight??.002,d=t.minOpacity??.004,l=this.buildLevels(),I=this.h[0]*this.h[1]*this.h[2],C=l.map(({nodes:f,size:x},A)=>{if(A===0)return null;const _=f.length/B,z=new Float32Array(_),c=x*x*x;for(let g=0;g<_;g++){const b=g*B,S=f[b+U];if(S<=0)continue;const H=f[b+R]/S,X=f[b+R+1]/S,Y=f[b+R+2]/S,O=Math.max(0,f[b+xt]/S-(H*H+X*X+Y*Y)),q=f[b+At],v=1-q/c,P=f[b+wt]/S,T=S/(q*I),W=Math.max(0,P/Math.max(1e-12,T)-1);z[g]=S*(O+o*v+a*W+e*x)}return z}),m=Kt(l,C[1],C[2],n),h=[],s=(f,x,A,_)=>{const z=l[f];if(x>=z.grid[0]||A>=z.grid[1]||_>=z.grid[2])return;const c=(_*z.grid[1]+A)*z.grid[0]+x;if(!(z.nodes[c*B+U]<=0)){if(f>0&&C[f][c]>m){for(let g=0;g<8;g++)s(f-1,x*2+(g&1),A*2+(g>>1&1),_*2+(g>>2));return}h.push([f,c])}},u=l[2];for(let f=0;f<u.grid[2];f++)for(let x=0;x<u.grid[1];x++)for(let A=0;A<u.grid[0];A++)s(2,A,x,f);const p=Ot(h.length);let r=0;const i=[this.h[0]**2/4,this.h[1]**2/4,this.h[2]**2/4];for(const[f,x]of h){const A=l[f],_=x*B,z=A.nodes,c=z[_+U],g=x%A.grid[0],b=Math.floor(x/A.grid[0])%A.grid[1],S=Math.floor(x/(A.grid[0]*A.grid[1])),H=this.origin[0]+(g+.5)*A.size*this.h[0],X=this.origin[1]+(b+.5)*A.size*this.h[1],Y=this.origin[2]+(S+.5)*A.size*this.h[2],O=z[_+k]/c,q=z[_+k+1]/c,v=z[_+k+2]/c,P=[z[_+M]/c-O*O+i[0],z[_+M+3]/c-O*q,z[_+M+4]/c-O*v,z[_+M+3]/c-O*q,z[_+M+1]/c-q*q+i[1],z[_+M+5]/c-q*v,z[_+M+4]/c-O*v,z[_+M+5]/c-q*v,z[_+M+2]/c-v*v+i[2]],{values:T,vectors:W}=Zt(P),it=Math.max(T[0],1e-12),at=Math.max(T[1],1e-12),y=Math.max(T[2],1e-12),F=c/(2*Math.PI*Math.cbrt(it*at*y)),tt=Math.min(.98,1-Math.exp(-F));if(tt<d)continue;const K=Pt(W),D=rt=>Math.max(.002,rt);Nt(p,r++,{x:H+O,y:X+q,z:Y+v,sx:Math.sqrt(it),sy:Math.sqrt(at),sz:Math.sqrt(y),qw:K[0],qx:K[1],qy:K[2],qz:K[3],r:D(z[_+R]/c),g:D(z[_+R+1]/c),b:D(z[_+R+2]/c),opacity:tt})}return p.count=r,p.params=p.params.subarray(0,r*16),p}}const bt=new Float32Array(1),Rt=new Uint32Array(bt.buffer),dt=2139095040;function Kt(L,t,n,o){const[a,e,d]=L,l=(c,g)=>c.nodes[g*B+U]>0,I=(c,g,b)=>{const[S,H,X]=c.grid,[Y,O]=g.grid;let q=0;for(let v=0;v<X;v++)for(let P=0;P<H;P++){const T=((v>>1)*O+(P>>1))*Y;for(let W=0;W<S;W++,q++)l(c,q)&&b(q,T+(W>>1))}},C=new Uint8Array(t.length),m=new Uint8Array(n.length);I(a,e,(c,g)=>{C[g]=C[g]+1}),I(e,d,(c,g)=>{m[g]=m[g]+1});const h=new Uint32Array(t.buffer,t.byteOffset,t.length),s=new Uint32Array(n.buffer,n.byteOffset,n.length),u=[];let p=0,r=0,i=0;const f=(c,g)=>{g<=0||c===0||c>dt||(u.push(c*8+g),r+=g)};for(let c=0;c<n.length;c++)l(d,c)&&(p++,s[c]<=dt&&(i=Math.max(i,s[c])),f(s[c],m[c]-1));if(I(e,d,(c,g)=>{const b=h[c],S=s[g];b<=dt&&(i=Math.max(i,b)),S<=dt&&f(Math.min(b,S),C[c]-1)}),p+r<=o)return 0;const x=Float64Array.from(u).sort(),A=c=>(Rt[0]=c,bt[0]);let _=A(i),z=p;for(let c=x.length-1;c>=0&&z<=o;){const g=Math.floor(x[c]/8);for(_=A(g);c>=0&&Math.floor(x[c]/8)===g;c--)z+=x[c]%8}return _}function Zt(L){const t=L.slice(),n=[1,0,0,0,1,0,0,0,1];for(let a=0;a<12&&!(t[1]**2+t[2]**2+t[5]**2<1e-30);a++)for(const[d,l]of[[0,1],[0,2],[1,2]]){const I=t[d*3+l];if(Math.abs(I)<1e-30)continue;const C=t[d*3+d],h=(t[l*3+l]-C)/(2*I),s=Math.sign(h||1)/(Math.abs(h)+Math.sqrt(h*h+1)),u=1/Math.sqrt(s*s+1),p=s*u;for(let r=0;r<3;r++){const i=t[r*3+d],f=t[r*3+l];t[r*3+d]=u*i-p*f,t[r*3+l]=p*i+u*f}for(let r=0;r<3;r++){const i=t[d*3+r],f=t[l*3+r];t[d*3+r]=u*i-p*f,t[l*3+r]=p*i+u*f}for(let r=0;r<3;r++){const i=n[r*3+d],f=n[r*3+l];n[r*3+d]=u*i-p*f,n[r*3+l]=p*i+u*f}}return n[0]*(n[4]*n[8]-n[5]*n[7])-n[1]*(n[3]*n[8]-n[5]*n[6])+n[2]*(n[3]*n[7]-n[4]*n[6])<0&&(n[2]=-n[2],n[5]=-n[5],n[8]=-n[8]),{values:[t[0],t[4],t[8]],vectors:n}}function Pt(L){const[t,n,o,a,e,d,l,I,C]=L,m=t+e+C;let h,s,u,p;if(m>0){const i=Math.sqrt(m+1)*2;h=.25*i,s=(I-d)/i,u=(o-l)/i,p=(a-n)/i}else if(t>e&&t>C){const i=Math.sqrt(1+t-e-C)*2;h=(I-d)/i,s=.25*i,u=(n+a)/i,p=(o+l)/i}else if(e>C){const i=Math.sqrt(1+e-t-C)*2;h=(o-l)/i,s=(n+a)/i,u=.25*i,p=(d+I)/i}else{const i=Math.sqrt(1+C-t-e)*2;h=(a-n)/i,s=(o+l)/i,u=(d+I)/i,p=.25*i}const r=Math.hypot(h,s,u,p)||1;return[h/r,s/r,u/r,p/r]}let zt=null,_t=null,kt=null;const mt=postMessage;self.onmessage=L=>{const t=L.data;try{if(t.type==="init")zt=t.grid,_t=t.params,kt=new ct(zt,_t,!1),mt({type:"ack",id:t.id});else if(t.type==="classify"){const n=kt.classifyBrick(t.bx,t.by,t.bz,t.channels);mt({type:"block",id:t.id,block:n?.block??null,occupied:n?.occupied??0},n?[n.block.buffer]:[])}else if(t.type==="finish"){const n=new ct(zt,_t,!1);n.setNodes(t.nodes,t.occupied);const o=n.finish(t.options);mt({type:"done",id:t.id,params:o.params,count:o.count},[o.params.buffer])}}catch(n){mt({type:"error",id:t.id,message:n instanceof Error?n.message:String(n)})}};\n';
  const blob = typeof self !== "undefined" && self.Blob && new Blob([
    "URL.revokeObjectURL(import.meta.url);",
    jsContent
  ], {
    type: "text/javascript;charset=utf-8"
  });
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
      return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(jsContent), {
        type: "module",
        name: options == null ? void 0 : options.name
      });
    }
  }
  function yieldTask(delayMs = 0) {
    if (delayMs > 0) return new Promise((r) => setTimeout(r, delayMs));
    return new Promise((r) => {
      const ch = new MessageChannel();
      ch.port1.onmessage = () => r();
      ch.port2.postMessage(null);
    });
  }
  function createFitWorker() {
    return new WorkerWrapper();
  }
  function classifyParamsFor(host) {
    const r = host.renderer;
    const tf = new Float32Array(256 * 4);
    for (let i = 0; i < 256; i++) {
      const [cr, cg, cb, ca] = host.transferFunction.sampleRgba(i / 255);
      tf.set([
        cr,
        cg,
        cb,
        ca
      ], i * 4);
    }
    return {
      numChannels: r.numChannels,
      channelColors: Array.from(r.channelColors),
      channelWindowCenter: Array.from(r.channelWindowCenter),
      channelWindowWidth: Array.from(r.channelWindowWidth),
      floatMin: r.floatMin,
      floatMax: r.floatMax,
      windowCenter: r.windowCenter,
      windowWidth: r.windowWidth,
      tf,
      densityScale: r.densityScale,
      maxDim0: Math.max(...host.config.dimensions),
      clipMin: Array.from(r.clipMin),
      clipMax: Array.from(r.clipMax)
    };
  }
  function chooseFitLod(metadata, budget) {
    for (const level of [
      ...metadata.levels
    ].sort((a, b) => a.lod - b.lod)) {
      if (VolumeFitter.estimateBytes(level.dimensions) <= budget) return level.lod;
    }
    return metadata.maxLod;
  }
  function worldScaleOf(metadata) {
    const s = metadata.voxelSpacing ?? [
      1,
      1,
      1
    ];
    return Math.max(metadata.dimensions[0] * s[0], metadata.dimensions[1] * s[1], metadata.dimensions[2] * s[2]);
  }
  class FitWorker {
    constructor() {
      this.nextId = 0;
      this.pending = /* @__PURE__ */ new Map();
      this.worker = createFitWorker();
      this.worker.onmessage = (e) => {
        const r = e.data;
        const p = this.pending.get(r.id);
        if (!p) return;
        this.pending.delete(r.id);
        if (r.type === "error") p.reject(new Error(r.message));
        else p.resolve(r);
      };
    }
    call(msg, transfer = []) {
      const id = ++this.nextId;
      return new Promise((resolve2, reject) => {
        this.pending.set(id, {
          resolve: resolve2,
          reject
        });
        this.worker.postMessage({
          ...msg,
          id
        }, transfer);
      });
    }
    terminate() {
      this.worker.terminate();
      for (const p of this.pending.values()) p.reject(new Error("terminated"));
    }
  }
  const POOL_IDLE_MS = 5 * 60 * 1e3;
  let idlePool = null;
  let idleTimer;
  function takePool() {
    clearTimeout(idleTimer);
    const pool = idlePool;
    idlePool = null;
    if (pool) return pool;
    const n = Math.max(1, Math.min(6, (navigator.hardwareConcurrency || 4) - 2));
    return Array.from({
      length: n
    }, () => new FitWorker());
  }
  function releasePool(pool) {
    if (idlePool) {
      for (const w of pool) w.terminate();
      return;
    }
    idlePool = pool;
    idleTimer = setTimeout(() => {
      for (const w of pool) w.terminate();
      idlePool = null;
    }, POOL_IDLE_MS);
  }
  async function fitVolume(host, opts = {}) {
    const meta = host.metadata;
    const lod = opts.fitLod ?? chooseFitLod(meta, opts.fitMemoryBytes ?? 512 * 1024 * 1024);
    const level = meta.levels.find((l) => l.lod === lod);
    const onProgress = opts.onProgress ?? (() => {
    });
    const dims0 = host.config.dimensions;
    const lodScale = 2 ** lod;
    const grid = {
      dims: level.dimensions,
      normalizedSize: host.config.normalizedSize,
      dims0,
      lodScale
    };
    const params = classifyParamsFor(host);
    const pool = takePool();
    let stop = false;
    try {
      await Promise.all(pool.map((w) => w.call({
        type: "init",
        id: 0,
        grid,
        params
      })));
      const merged = new VolumeFitter(grid, params);
      const clipMin = host.renderer.clipMin;
      const clipMax = host.renderer.clipMax;
      const span = (a, n) => {
        const b = LOGICAL_BRICK_SIZE * lodScale / dims0[a];
        return [
          Math.max(0, Math.floor((clipMin[a] ?? 0) / b)),
          Math.min(n - 1, Math.ceil((clipMax[a] ?? 1) / b) - 1)
        ];
      };
      const [gx, gy, gz] = level.brickGrid;
      const [x0, x1] = span(0, gx);
      const [y0, y1] = span(1, gy);
      const [z0, z1] = span(2, gz);
      const bricks = [];
      for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) bricks.push([
        x,
        y,
        z
      ]);
      const nch = host.renderer.numChannels;
      const visible = Array.from({
        length: nch
      }, (_, ch) => nch === 1 ? true : (host.renderer.channelColors[ch * 4 + 3] ?? 0) > 0);
      const threshold = host.config.emptyBrickThreshold;
      let done = 0;
      let next = 0;
      let rr = 0;
      const loader = async () => {
        while (!stop && next < bricks.length) {
          const [bx, by, bz] = bricks[next++];
          throwIfAborted(opts.signal);
          if (!await host.provider.isBrickEmpty(lod, bx, by, bz, threshold)) {
            const results = await Promise.all(visible.map((v, ch) => v ? host.provider.loadBrick(lod, bx, by, bz, ch, opts.signal) : null));
            const channels = results.map((r) => r ? r.data.slice() : null);
            const w = pool[rr++ % pool.length];
            const res2 = await w.call({
              type: "classify",
              id: 0,
              bx,
              by,
              bz,
              channels
            }, channels.flatMap((c) => c ? [
              c.buffer
            ] : []));
            if (res2.type === "block" && res2.block) {
              merged.addBlock(bx, by, bz, res2.block, res2.occupied);
            }
          }
          done++;
          onProgress({
            stage: "fit",
            fraction: 0.9 * done / bricks.length,
            label: `Reading LOD ${lod} bricks ${done}/${bricks.length}`
          });
        }
      };
      await Promise.all(Array.from({
        length: 12
      }, loader));
      onProgress({
        stage: "fit",
        fraction: 0.92,
        label: "Fitting Gaussians\u2026"
      });
      const nodes = merged.takeNodes();
      const res = await pool[0].call({
        type: "finish",
        id: 0,
        nodes,
        occupied: merged.occupiedVoxels,
        options: {
          targetCount: opts.targetCount ?? 1e6
        }
      }, [
        nodes.buffer
      ]);
      if (res.type !== "done") throw new Error("fit worker returned no result");
      const cloud = cloudFromParams(res.params, res.count, {
        worldScale: worldScaleOf(meta),
        worldUnit: "micron"
      });
      onProgress({
        stage: "fit",
        fraction: 1,
        label: `Fitted ${res.count.toLocaleString()} Gaussians from ${merged.occupiedVoxels.toLocaleString()} voxels (LOD ${lod})`,
        gaussians: res.count
      });
      return cloud;
    } finally {
      stop = true;
      releasePool(pool);
    }
  }
  function sphereDirections(n) {
    const out = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i + 0.5) / n * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      out.push([
        Math.cos(golden * i) * r,
        y,
        Math.sin(golden * i) * r
      ]);
    }
    return out;
  }
  function orbitForDirection(dir, upAxis) {
    const sign = upAxis.startsWith("-") ? -1 : 1;
    const base = upAxis.replace("-", "");
    const lim = Math.PI / 2 - 0.02;
    const clampX = (v) => Math.max(-lim, Math.min(lim, v));
    const asin = (v) => Math.asin(Math.max(-1, Math.min(1, v)));
    if (base === "x") return {
      rotX: clampX(asin(dir[0] * sign)),
      rotY: Math.atan2(dir[2], dir[1])
    };
    if (base === "z") return {
      rotX: clampX(asin(dir[2] * sign)),
      rotY: Math.atan2(dir[1], dir[0])
    };
    return {
      rotX: clampX(asin(dir[1] * sign)),
      rotY: Math.atan2(dir[0], dir[2])
    };
  }
  async function waitForBricks(streaming, camera, canvas, timeoutMs = 12e4) {
    const t0 = performance.now();
    let idle = -1;
    streaming.forceUpdate(camera, canvas);
    while (performance.now() - t0 < timeoutMs) {
      streaming.update(camera, canvas);
      const s = streaming.getStats();
      const settled = (s.pendingCount === 0 || streaming.isStalled) && streaming.baseLodLoaded;
      if (settled && (idle === -1 || ++idle >= 3)) return;
      if (!settled) idle = 0;
      await yieldTask(16);
    }
  }
  function lcg(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  function randomRotation(seed) {
    const r = lcg(seed);
    const u1 = r();
    const u2 = r() * 2 * Math.PI;
    const u3 = r() * 2 * Math.PI;
    const a = Math.sqrt(1 - u1);
    const b = Math.sqrt(u1);
    return quatToRot(b * Math.cos(u3), a * Math.sin(u2), a * Math.cos(u2), b * Math.sin(u3));
  }
  function planViews(host, opts) {
    const n = Math.max(4, Math.min(256, opts.views ?? 96));
    const { renderer, camera } = host;
    const { lo, hi } = clipToWorld(host.config.normalizedSize, renderer.clipMin, renderer.clipMax);
    const center = [
      (lo[0] + hi[0]) / 2,
      (lo[1] + hi[1]) / 2,
      (lo[2] + hi[2]) / 2
    ];
    const radius = 0.5 * Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
    const fov = Math.PI / 4;
    const outer = Math.min(9.5, radius / Math.sin(fov / 2) * 1.02);
    const inner = Math.max(radius * 1.05, outer * 0.55);
    const nMid = Math.floor(n * 0.3);
    const nDetail = Math.floor(n * 0.3);
    const seed = opts.viewSeed ?? 12345;
    const rot = opts.viewSeed === void 0 ? null : randomRotation(seed);
    const turn = (d) => rot ? [
      rot[0] * d[0] + rot[1] * d[1] + rot[2] * d[2],
      rot[3] * d[0] + rot[4] * d[1] + rot[5] * d[2],
      rot[6] * d[0] + rot[7] * d[1] + rot[8] * d[2]
    ] : d;
    const rand = lcg(seed);
    const shots = [];
    for (const dir of sphereDirections(n - nMid - nDetail)) shots.push({
      dir: turn(dir),
      dist: outer,
      target: center
    });
    for (const dir of sphereDirections(nMid)) shots.push({
      dir: turn(dir),
      dist: inner,
      target: center
    });
    const detailDist = Math.max(0.12, outer * 0.32);
    const detailDirs = sphereDirections(nDetail);
    const detail = [];
    for (let i = 0; i < nDetail; i++) {
      const t = [
        lo[0] + (0.15 + 0.7 * rand()) * (hi[0] - lo[0]),
        lo[1] + (0.15 + 0.7 * rand()) * (hi[1] - lo[1]),
        lo[2] + (0.15 + 0.7 * rand()) * (hi[2] - lo[2])
      ];
      detail.push({
        dir: turn(detailDirs[i * 7 % nDetail]),
        dist: detailDist,
        target: t
      });
    }
    const morton = (t) => {
      let code = 0;
      const q = [
        0,
        1,
        2
      ].map((a) => Math.min(1023, Math.max(0, Math.floor((t[a] - lo[a]) / Math.max(1e-9, hi[a] - lo[a]) * 1024))));
      for (let bit = 9; bit >= 0; bit--) for (let a = 0; a < 3; a++) code = code * 2 + (q[a] >> bit & 1);
      return code;
    };
    detail.sort((a, b) => morton(a.target) - morton(b.target));
    shots.push(...detail);
    return shots.map(({ dir, dist, target }) => {
      const { rotX, rotY } = orbitForDirection(dir, camera.getUpAxis());
      return [
        rotX,
        rotY,
        dist,
        target[0],
        target[1],
        target[2]
      ];
    });
  }
  const MIN_FRAME_SHARE = 0.05;
  function framingClipBox(host, orbits) {
    const { renderer, camera } = host;
    const { lo, hi } = clipToWorld(host.config.normalizedSize, renderer.clipMin, renderer.clipMax);
    const saved = camera.getOrbitState();
    try {
      return orbits.filter((orbit) => {
        camera.setOrbitState(orbit);
        const v = camera.getViewMatrix();
        const k = intrinsicsFor(v, 1, 1);
        let behind = 0;
        let u0 = Infinity;
        let u1 = -Infinity;
        let v0 = Infinity;
        let v1 = -Infinity;
        for (let i = 0; i < 8; i++) {
          const x = (i & 1 ? hi : lo)[0];
          const y = (i & 2 ? hi : lo)[1];
          const z = (i & 4 ? hi : lo)[2];
          const cx = v[0] * x + v[4] * y + v[8] * z + v[12];
          const cy = v[1] * x + v[5] * y + v[9] * z + v[13];
          const cz = v[2] * x + v[6] * y + v[10] * z + v[14];
          if (cz > -1e-3) {
            behind++;
            continue;
          }
          const pu = k.fx * cx / -cz + k.cx;
          const pv = k.fy * cy / -cz + k.cy;
          u0 = Math.min(u0, pu);
          u1 = Math.max(u1, pu);
          v0 = Math.min(v0, pv);
          v1 = Math.max(v1, pv);
        }
        if (behind === 8) return false;
        if (behind > 0) return true;
        const w = Math.max(0, Math.min(1, u1) - Math.max(0, u0));
        const h = Math.max(0, Math.min(1, v1) - Math.max(0, v0));
        return w * h >= MIN_FRAME_SHARE;
      });
    } finally {
      camera.setOrbitState(saved);
    }
  }
  function captureViews(host, opts = {}) {
    return captureViewsAt(host, [
      ...planViews(host, opts),
      ...opts.extraViews ?? []
    ], opts);
  }
  async function captureViewsAt(host, orbits, opts = {}) {
    const { renderer, camera, canvas, device } = host;
    const shots = orbits.slice(0, device.limits.maxTextureArrayLayers);
    const n = shots.length;
    const size = Math.max(64, opts.resolution ?? 640);
    const settle = Math.max(1, opts.settleFrames ?? 16);
    const onProgress = opts.onProgress ?? (() => {
    });
    const saved = {
      width: canvas.width,
      height: canvas.height,
      orbit: camera.getOrbitState(),
      bg: Float32Array.from(renderer.background),
      early: renderer.earlyExitAlpha,
      wire: renderer.showWireframe,
      axis: renderer.showAxis,
      step: renderer.stepScale,
      accum: renderer.maxAccumFrames,
      depthCue: renderer.depthCue
    };
    const texture = device.createTexture({
      label: "splat:train-targets",
      size: [
        size,
        size,
        n
      ],
      format: "rgba16float",
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC
    });
    const cameras = [];
    const offscreen = device.createTexture({
      label: "splat:capture-offscreen",
      size: [
        size,
        size
      ],
      format: navigator.gpu.getPreferredCanvasFormat(),
      usage: GPUTextureUsage.RENDER_ATTACHMENT
    });
    const offscreenView = offscreen.createView();
    canvas.width = size;
    canvas.height = size;
    renderer.resize(size, size);
    renderer.prepareScale(1);
    renderer.activateScale(1);
    renderer.background.set([
      0,
      0,
      0,
      0
    ]);
    renderer.earlyExitAlpha = 0.995;
    renderer.stepScale = 1;
    renderer.depthCue = 0;
    renderer.maxAccumFrames = Math.max(settle, saved.accum);
    renderer.showWireframe = false;
    renderer.showAxis = false;
    try {
      let index = 0;
      for (const shot of shots) {
        throwIfAborted(opts.signal);
        camera.setOrbitState(shot);
        renderer.resetAccumulation();
        renderer.render(offscreenView, camera);
        await waitForBricks(host.streaming, camera, canvas);
        renderer.resetAccumulation();
        for (let f = 0; f < settle; f++) {
          renderer.render(offscreenView, camera);
          if (f % 4 === 3) await yieldTask();
        }
        if (typeof document === "undefined" || !document.hidden) {
          renderer.render(host.presentView(), camera);
        }
        const enc = device.createCommandEncoder();
        renderer.copyResultTo(enc, texture, index);
        device.queue.submit([
          enc.finish()
        ]);
        cameras.push(splatCameraFor(camera, size, size));
        index++;
        await device.queue.onSubmittedWorkDone();
        onProgress({
          stage: "capture",
          fraction: index / n,
          label: `Rendering training view ${index}/${n}`
        });
      }
    } finally {
      offscreen.destroy();
      canvas.width = saved.width;
      canvas.height = saved.height;
      renderer.resize(saved.width, saved.height);
      renderer.prepareScale(1);
      renderer.activateScale(1);
      renderer.resetAccumulation();
      camera.setOrbitState(saved.orbit);
      renderer.background.set(saved.bg);
      renderer.earlyExitAlpha = saved.early;
      renderer.showWireframe = saved.wire;
      renderer.showAxis = saved.axis;
      renderer.stepScale = saved.step;
      renderer.maxAccumFrames = saved.accum;
      renderer.depthCue = saved.depthCue;
    }
    return {
      texture,
      cameras,
      width: size,
      height: size
    };
  }
  function trainCloud(host, init, views, opts = {}) {
    const iterations = Math.max(1, opts.iterations ?? 3e3);
    return trainWithBrush(host.device, init, views, {
      iterations,
      maxSplats: Math.ceil((opts.targetCount ?? init.count) * 2),
      signal: opts.signal,
      onProgress: (fraction, label, gaussians) => {
        var _a2;
        return (_a2 = opts.onProgress) == null ? void 0 : _a2.call(opts, {
          stage: "train",
          fraction,
          label,
          gaussians
        });
      }
    });
  }
  async function evaluateCloud(device, params, count, views, background) {
    const r = new SplatRasterizer(device);
    const { width: w, height: h } = views;
    const imageBytes = w * h * 16;
    const rowBytes = Math.ceil(w * 8 / 256) * 256;
    const targetBytes = rowBytes * h;
    const staging = createBuffer(device, "splat:eval-readback", imageBytes + targetBytes + 4, READBACK);
    const f16 = getFloat16ToFloat32Lut();
    const bg = [
      background[0] ?? 0,
      background[1] ?? 0,
      background[2] ?? 0
    ];
    const psnrOf = (data) => {
      const m = new Uint32Array(data, imageBytes + targetBytes, 1)[0];
      if (r.reserveIntersections(m)) return null;
      const img = new Float32Array(data, 0, w * h * 4);
      const tgt = new Uint16Array(data, imageBytes, targetBytes / 2);
      let se = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const p = (y * w + x) * 4;
        const t = y * rowBytes / 2 + x * 4;
        const pa = img[p + 3];
        const ta = f16[tgt[t + 3]];
        for (let c = 0; c < 3; c++) {
          const a = Math.min(1, img[p + c] + bg[c] * (1 - pa));
          const b = Math.min(1, f16[tgt[t + c]] + bg[c] * (1 - ta));
          se += (a - b) * (a - b);
        }
      }
      const mse = se / (w * h * 3);
      return 10 * Math.log10(1 / Math.max(1e-10, mse));
    };
    let psnrSum = 0;
    try {
      r.resize(w, h);
      r.setGaussians(params, count);
      for (let v = 0; v < views.cameras.length; v++) {
        const enc = device.createCommandEncoder();
        r.encodeForward(enc, views.cameras[v]);
        enc.copyBufferToBuffer(r.image, 0, staging, 0, imageBytes);
        enc.copyTextureToBuffer({
          texture: views.texture,
          origin: [
            0,
            0,
            v
          ]
        }, {
          buffer: staging,
          offset: imageBytes,
          bytesPerRow: rowBytes
        }, [
          w,
          h,
          1
        ]);
        r.copyIntersectionTotal(enc, staging, imageBytes + targetBytes);
        device.queue.submit([
          enc.finish()
        ]);
        const psnr = await withMapped(staging, psnrOf);
        if (psnr === null) v--;
        else psnrSum += psnr;
      }
    } finally {
      r.destroy();
      staging.destroy();
    }
    return psnrSum / views.cameras.length;
  }
  const TILE_MARGIN = 0.04;
  function chooseTiles(normalizedSize, splits) {
    const order = [
      0,
      1,
      2
    ].sort((a, b) => normalizedSize[b] - normalizedSize[a]);
    const tiles = [
      1,
      1,
      1
    ];
    for (const axis of order.slice(0, Math.max(0, Math.min(3, splits)))) {
      tiles[axis] = 2;
    }
    return tiles;
  }
  function tileBoxes(tiles, region = {
    min: [
      0,
      0,
      0
    ],
    max: [
      1,
      1,
      1
    ]
  }, margin = TILE_MARGIN) {
    const along = (a, i) => {
      const n = tiles[a];
      const r0 = region.min[a];
      const r1 = region.max[a];
      const lo = r0 + (r1 - r0) * i / n;
      const hi = r0 + (r1 - r0) * (i + 1) / n;
      return {
        core: [
          i === 0 ? -Infinity : lo,
          i === n - 1 ? Infinity : hi
        ],
        train: [
          Math.max(r0, lo - margin),
          Math.min(r1, hi + margin)
        ]
      };
    };
    const out = [];
    for (let k = 0; k < tiles[2]; k++) for (let j = 0; j < tiles[1]; j++) for (let i = 0; i < tiles[0]; i++) {
      const x = along(0, i);
      const y = along(1, j);
      const z = along(2, k);
      out.push({
        core: {
          min: [
            x.core[0],
            y.core[0],
            z.core[0]
          ],
          max: [
            x.core[1],
            y.core[1],
            z.core[1]
          ]
        },
        train: {
          min: [
            x.train[0],
            y.train[0],
            z.train[0]
          ],
          max: [
            x.train[1],
            y.train[1],
            z.train[1]
          ]
        }
      });
    }
    return out;
  }
  function mergeTileParams(parts, normalizedSize) {
    const keep = parts.map(({ params: params2, count: count2, core }) => {
      const lo = core.min.map((c, a) => (c - 0.5) * normalizedSize[a]);
      const hi = core.max.map((c, a) => (c - 0.5) * normalizedSize[a]);
      const idx = [];
      for (let g = 0; g < count2; g++) {
        const o = g * PARAM_STRIDE;
        let inside = true;
        for (let a = 0; a < 3 && inside; a++) {
          const v = params2[o + a];
          inside = v >= lo[a] && v < hi[a];
        }
        if (inside) idx.push(g);
      }
      return idx;
    });
    const count = keep.reduce((n, k) => n + k.length, 0);
    const params = new Float32Array(count * PARAM_STRIDE);
    let at = 0;
    parts.forEach(({ params: src }, p) => {
      for (const g of keep[p]) {
        for (let k = 0; k < PARAM_STRIDE; k++) params[at + k] = src[g * PARAM_STRIDE + k];
        at += PARAM_STRIDE;
      }
    });
    return {
      params,
      count
    };
  }
  const DEFAULT_MAX_BYTES = 256 * 1024 * 1024;
  class BrickCache {
    constructor(maxBytes = DEFAULT_MAX_BYTES) {
      this.cache = /* @__PURE__ */ new Map();
      this.totalBytes = 0;
      this.maxBytes = maxBytes;
    }
    get(key) {
      const data = this.cache.get(key);
      if (data) {
        this.cache.delete(key);
        this.cache.set(key, data);
      }
      return data;
    }
    put(key, data) {
      const existing = this.cache.get(key);
      if (existing) {
        this.totalBytes -= existing.byteLength;
        this.cache.delete(key);
      }
      while (this.totalBytes + data.byteLength > this.maxBytes && this.cache.size > 0) {
        const oldest = this.cache.keys().next().value;
        const oldData = this.cache.get(oldest);
        this.totalBytes -= oldData.byteLength;
        this.cache.delete(oldest);
      }
      this.cache.set(key, data);
      this.totalBytes += data.byteLength;
    }
    delete(key) {
      const existing = this.cache.get(key);
      if (!existing) return;
      this.totalBytes -= existing.byteLength;
      this.cache.delete(key);
    }
    deletePrefix(prefix) {
      for (const [key, data] of this.cache) {
        if (!key.startsWith(prefix)) continue;
        this.totalBytes -= data.byteLength;
        this.cache.delete(key);
      }
    }
    clear() {
      this.cache.clear();
      this.totalBytes = 0;
    }
  }
  const RESET_COALESCE_MS = 250;
  const BACKFILL_BATCH = 8;
  const SLICE_UPDATE_FRAMES = 3;
  function slicePriority(d) {
    return -1 / (2 + d);
  }
  function selectResidentSet(candidates, pinnedKeys, capacity, coarsestLod) {
    const pinned = [];
    let unpinned = [];
    for (const brick of candidates) {
      if (pinnedKeys.has(brick.key)) pinned.push(brick);
      else unpinned.push(brick);
    }
    unpinned.sort((a, b) => a.distance - b.distance);
    const budget = Math.max(0, capacity - pinnedKeys.size);
    if (unpinned.length <= budget) {
      return pinned.length === 0 ? unpinned : pinned.concat(unpinned);
    }
    if (coarsestLod !== void 0) {
      while (unpinned.length > budget) {
        const next = coarsenTail(unpinned, pinnedKeys, budget, coarsestLod);
        if (!next) break;
        unpinned = next;
      }
    }
    return pinned.concat(unpinned.slice(0, budget));
  }
  function coarsenTail(sorted, pinnedKeys, budget, coarsestLod) {
    const set = new Map(sorted.map((b) => [
      b.key,
      b
    ]));
    let lifted = false;
    for (let i = sorted.length - 1; i >= 0 && set.size > budget; i--) {
      const b = sorted[i];
      if (b.lod >= coarsestLod || !set.has(b.key)) continue;
      lifted = true;
      set.delete(b.key);
      const lod = b.lod + 1;
      const bx = b.bx >> 1;
      const by = b.by >> 1;
      const bz = b.bz >> 1;
      const key = `lod${lod}:${bz}/${by}/${bx}`;
      if (!pinnedKeys.has(key) && !set.has(key)) {
        set.set(key, {
          lod,
          bx,
          by,
          bz,
          distance: b.distance,
          key
        });
      }
    }
    if (!lifted) return null;
    return [
      ...set.values()
    ].sort((a, b) => a.distance - b.distance);
  }
  class StreamingManager {
    constructor(resources, dataProvider, metadata, config, onResetAccumulation, pageLoadStartTime) {
      var _a2;
      this.loadedBricks = /* @__PURE__ */ new Map();
      this.pinnedBricks = /* @__PURE__ */ new Set();
      this.emptyBricks = /* @__PURE__ */ new Set();
      this.emptyFor = /* @__PURE__ */ new Map();
      this.baseLodLoaded = false;
      this.loadStartTime = 0;
      this.timeToFirstRender = null;
      this.desiredKeys = /* @__PURE__ */ new Set();
      this.coarseFallbackKeys = /* @__PURE__ */ new Set();
      this.loadQueue = [];
      this.inFlightRequests = /* @__PURE__ */ new Map();
      this.inFlightStaleTime = /* @__PURE__ */ new Map();
      this.CANCEL_GRACE_MS = 200;
      this.maxConcurrentRequests = 12;
      this.maxConcurrentChannelJobs = 8;
      this.activeChannelJobs = 0;
      this.channelJobWaiters = [];
      this.staleOnArrival = /* @__PURE__ */ new WeakMap();
      this.replacedOnArrival = /* @__PURE__ */ new WeakMap();
      this.latestReload = /* @__PURE__ */ new Map();
      this.reloadSeq = 0;
      this.reloadsInFlight = 0;
      this.perfBackfills = 0;
      this.onBaseLodLoaded = null;
      this.onRangesDerived = null;
      this.baseLodPending = 0;
      this.frameCount = 0;
      this.resetAccumulationTimer = null;
      this.uploadAvg = new RollingAvg();
      this.bricksDispatched = 0;
      this.bricksCommitted = 0;
      this.bricksCancelled = 0;
      this.bricksDiscarded = 0;
      this.brickLatencyAvg = new RollingAvg();
      this.dispatchTimestamps = /* @__PURE__ */ new Map();
      this.maxPixelError = 1.5;
      this.pixelRatio = 1;
      this.forcedLod = null;
      this.clipBox = null;
      this.sliceViews = [];
      this.sliceVersion = 0;
      this.computedSliceVersion = 0;
      this.cameraFovRad = Math.PI / 4;
      this.projectionFactor = 0;
      this.maxDesiredBricks = 1024;
      this.allocationStalled = false;
      this.dispatchGated = false;
      this.desiredCount = 0;
      this.loadedCount = 0;
      this.evictedCount = 0;
      this.finestDesiredLod = Infinity;
      this.lastUpdateFrame = -1;
      this.updateInterval = 10;
      this.lastCameraVersion = -1;
      this.cameraStillFrames = 0;
      this.cameraStillThreshold = 5;
      this.view = new Float64Array(13);
      this.settledView = new Float64Array(13).fill(Number.NaN);
      this.resources = resources;
      this.onResetAccumulation = onResetAccumulation;
      this.dataProvider = dataProvider;
      this.metadata = metadata;
      this.config = config;
      this.maxLod = metadata.maxLod;
      this.levelsByLod = [];
      for (const level of metadata.levels) this.levelsByLod[level.lod] = level;
      const numChannels = resources.numChannels;
      this.channelEnabled = Array.from({
        length: numChannels
      }, () => true);
      this.hideAborts = Array.from({
        length: numChannels
      }, () => new AbortController());
      this.maxConcurrentRequests = numChannels > 1 ? 12 : 8;
      this.maxConcurrentChannelJobs = numChannels > 1 ? 8 : this.maxConcurrentRequests;
      this.brickCache = new BrickCache(Math.min(512, 128 * numChannels) * 1024 * 1024 * memoryScale());
      this.loadStartTime = pageLoadStartTime ?? performance.now();
      (_a2 = dataProvider.setBrickStaleListener) == null ? void 0 : _a2.call(dataProvider, (lod, bx, by, bz, ch) => this.onBrickStale(lod, bx, by, bz, ch));
      this.loadBaseLod();
    }
    setBaseLodLoadedCallback(callback) {
      this.onBaseLodLoaded = callback;
    }
    setRangesDerivedCallback(callback) {
      this.onRangesDerived = callback;
    }
    setChannelEnabled(ch, enabled) {
      if (ch < 0 || ch >= this.channelEnabled.length) return;
      if (this.channelEnabled[ch] === enabled) return;
      this.channelEnabled[ch] = enabled;
      if (enabled) {
        this.forgetEmptyWithout(ch);
        void this.backfillChannel(ch);
      } else {
        this.hideAborts[ch].abort();
        this.hideAborts[ch] = new AbortController();
      }
    }
    channelSignal(ch, signal) {
      const hidden = this.hideAborts[ch].signal;
      return signal ? AbortSignal.any([
        signal,
        hidden
      ]) : hidden;
    }
    loadChannel(lod, bx, by, bz, ch, signal, priority) {
      const chSignal = this.channelSignal(ch, signal);
      return this.withChannelJob(() => this.dataProvider.loadBrick(lod, bx, by, bz, ch, chSignal, priority), chSignal, priority).catch((err) => {
        if (chSignal.aborted) {
          if (perfOn && !(signal == null ? void 0 : signal.aborted)) perfCount("channel loads cancelled");
          return null;
        }
        throw err;
      });
    }
    shownChannels() {
      return this.channelEnabled.flatMap((on, ch) => on ? [
        ch
      ] : []);
    }
    markEmpty(key, lod, bx, by, bz, channels) {
      this.emptyBricks.add(key);
      this.emptyFor.set(key, {
        channels: channels.reduce((mask, ch) => mask | 1 << ch, 0),
        lod,
        bx,
        by,
        bz
      });
      this.resources.indirection.setEmpty(bx, by, bz, lod);
    }
    forgetEmptyWithout(ch) {
      const bit = 1 << ch;
      this.forgetEmpty((channels) => !(channels & bit), `showing slot ${ch}`);
    }
    forgetEmpty(matches, why) {
      const forgotten = [];
      for (const [key, verdict] of this.emptyFor) {
        if (!matches(verdict.channels)) continue;
        this.emptyFor.delete(key);
        this.emptyBricks.delete(key);
        forgotten.push(verdict);
      }
      if (forgotten.length === 0) return;
      for (const { lod, bx, by, bz } of forgotten) {
        if (this.hasEmptyAncestor(bx, by, bz, lod)) continue;
        const parent = this.findParentBrick(bx, by, bz, lod);
        this.resources.indirection.clearEmpty(bx, by, bz, lod, parent ? [
          parent.slot.x,
          parent.slot.y,
          parent.slot.z
        ] : void 0, parent == null ? void 0 : parent.lod);
      }
      this.settledView.fill(Number.NaN);
      this.scheduleAccumulationReset();
      if (perfOn) {
        perfEvent(`${why}: ${forgotten.length} bricks judged empty will load again`);
      }
    }
    replaceChannel(ch) {
      if (ch < 0 || ch >= this.channelEnabled.length) return;
      this.hideAborts[ch].abort();
      this.hideAborts[ch] = new AbortController();
      const prefix = `ch${ch}:`;
      this.brickCache.deletePrefix(prefix);
      for (const key of [
        ...this.latestReload.keys()
      ]) {
        if (key.startsWith(prefix)) this.latestReload.delete(key);
      }
      for (const controller of this.inFlightRequests.values()) {
        let chs = this.replacedOnArrival.get(controller.signal);
        if (!chs) {
          chs = /* @__PURE__ */ new Set();
          this.replacedOnArrival.set(controller.signal, chs);
        }
        chs.add(ch);
      }
      for (const info of this.loadedBricks.values()) {
        this.resources.clearChannel(info.slot, ch);
      }
      this.forgetEmpty(() => true, `slot ${ch} replaced`);
      if (this.channelEnabled[ch]) void this.backfillChannel(ch);
      this.scheduleAccumulationReset();
    }
    get reloading() {
      return this.reloadsInFlight > 0;
    }
    async backfillChannel(ch) {
      const stats = perfOn ? {
        start: performance.now(),
        resident: this.loadedBricks.size,
        loads: 0,
        cacheHits: 0,
        skipped: 0
      } : void 0;
      if (stats) this.perfBackfills++;
      const jobs = [];
      let started = 0;
      for (const [key, info] of [
        ...this.loadedBricks
      ]) {
        jobs.push(this.reloadBrickChannel(ch, key, info, stats));
        if (++started % BACKFILL_BATCH === 0) {
          await new Promise((r) => setTimeout(r, 0));
          if (!this.channelEnabled[ch]) break;
        }
      }
      await Promise.all(jobs);
      if (stats) {
        this.perfBackfills--;
        perfEvent(`backfill slot ${ch}: ${stats.resident} resident bricks \u2192 ${stats.loads} loaded from the provider, ${stats.cacheHits} from the CPU cache, ${stats.skipped} skipped, in ${ms(performance.now() - stats.start)}`);
      }
    }
    onBrickStale(lod, bx, by, bz, ch) {
      const key = `lod${lod}:${bz}/${by}/${bx}`;
      this.brickCache.delete(`ch${ch}:${key}`);
      const inFlight = this.inFlightRequests.get(key);
      if (inFlight) {
        let chs = this.staleOnArrival.get(inFlight.signal);
        if (!chs) {
          chs = /* @__PURE__ */ new Set();
          this.staleOnArrival.set(inFlight.signal, chs);
        }
        chs.add(ch);
      }
      const info = this.loadedBricks.get(key);
      if (info) void this.reloadBrickChannel(ch, key, info);
    }
    async reloadBrickChannel(ch, key, info, stats) {
      if (!this.channelEnabled[ch]) {
        if (stats) stats.skipped++;
        return;
      }
      const cacheKey = `ch${ch}:${key}`;
      const seq = ++this.reloadSeq;
      this.latestReload.set(cacheKey, seq);
      const current = () => this.latestReload.get(cacheKey) === seq && this.loadedBricks.get(key) === info && this.channelEnabled[ch];
      this.reloadsInFlight++;
      try {
        let data = this.brickCache.get(cacheKey);
        if (!data) {
          let result;
          const chSignal = this.channelSignal(ch);
          try {
            result = await this.withChannelJob(async () => current() ? this.dataProvider.loadBrick(info.lod, info.bx, info.by, info.bz, ch, chSignal) : null, chSignal);
          } catch {
            if (stats) stats.skipped++;
            return;
          }
          if (!result || !current()) {
            if (stats) stats.skipped++;
            return;
          }
          this.brickCache.put(cacheKey, result.data);
          data = result.data;
          if (stats) stats.loads++;
        } else if (stats) {
          stats.cacheHits++;
        }
        if (!current()) return;
        this.resources.writeBrick(info.slot, ch, data);
        this.scheduleAccumulationReset();
      } finally {
        this.reloadsInFlight--;
        if (this.latestReload.get(cacheKey) === seq) this.latestReload.delete(cacheKey);
      }
    }
    async acquireChannelJob(signal, priority = 0) {
      if (signal == null ? void 0 : signal.aborted) throw new DOMException("Aborted", "AbortError");
      if (this.activeChannelJobs < this.maxConcurrentChannelJobs) {
        this.activeChannelJobs++;
        return;
      }
      await new Promise((resolve2, reject) => {
        const entry = {
          resolve: resolve2,
          reject,
          signal,
          priority
        };
        entry.onAbort = () => {
          const i2 = this.channelJobWaiters.indexOf(entry);
          if (i2 >= 0) {
            this.channelJobWaiters.splice(i2, 1);
            reject(new DOMException("Aborted", "AbortError"));
          }
        };
        let i = this.channelJobWaiters.length;
        while (i > 0 && this.channelJobWaiters[i - 1].priority > priority) i--;
        this.channelJobWaiters.splice(i, 0, entry);
        signal == null ? void 0 : signal.addEventListener("abort", entry.onAbort, {
          once: true
        });
      });
    }
    releaseChannelJob() {
      var _a2;
      const next = this.channelJobWaiters.shift();
      if (next) {
        if (next.onAbort && next.signal) {
          next.signal.removeEventListener("abort", next.onAbort);
        }
        if ((_a2 = next.signal) == null ? void 0 : _a2.aborted) {
          next.reject(new DOMException("Aborted", "AbortError"));
          this.releaseChannelJob();
          return;
        }
        next.resolve();
        return;
      }
      this.activeChannelJobs--;
    }
    async withChannelJob(fn, signal, priority) {
      await this.acquireChannelJob(signal, priority);
      try {
        return await fn();
      } finally {
        this.releaseChannelJob();
      }
    }
    computeFloatPercentileRange(bricks, rawMin, rawMax) {
      const range = rawMax - rawMin;
      if (!(range > 0) || bricks.length === 0) return [
        rawMin,
        rawMax
      ];
      const lut = getFloat16ToFloat32Lut();
      const BINS = 65536;
      const histogram = new Uint32Array(BINS);
      const invRange = (BINS - 1) / range;
      let total = 0;
      for (const brick of bricks) {
        for (let i = 0; i < brick.length; i++) {
          const v = lut[brick[i]];
          if (!isFinite(v)) continue;
          let bin = (v - rawMin) * invRange | 0;
          if (bin < 0) bin = 0;
          else if (bin >= BINS) bin = BINS - 1;
          histogram[bin] = (histogram[bin] ?? 0) + 1;
          total++;
        }
      }
      if (total === 0) return [
        rawMin,
        rawMax
      ];
      const loTarget = total * 1e-3;
      const hiTarget = total * 0.999;
      let lo = rawMin;
      let hi = rawMax;
      let count = 0;
      let loFound = false;
      for (let b = 0; b < BINS; b++) {
        count += histogram[b];
        if (!loFound && count > loTarget) {
          lo = rawMin + b / BINS * range;
          loFound = true;
        }
        if (count >= hiTarget) {
          hi = rawMin + (b + 1) / BINS * range;
          break;
        }
      }
      return lo < hi ? [
        lo,
        hi
      ] : [
        rawMin,
        rawMax
      ];
    }
    async loadBaseLod() {
      var _a2, _b2, _c2, _d2;
      const t0 = performance.now();
      const maxLod = this.maxLod;
      const level = this.levelsByLod[maxLod];
      if (!level) return;
      const [gridX, gridY, gridZ] = level.brickGrid;
      const numChannels = this.resources.numChannels;
      const bricks = [];
      for (let bz = 0; bz < gridZ; bz++) {
        for (let by = 0; by < gridY; by++) {
          for (let bx = 0; bx < gridX; bx++) {
            bricks.push({
              bx,
              by,
              bz,
              key: `lod${maxLod}:${bz}/${by}/${bx}`
            });
          }
        }
      }
      this.baseLodPending = bricks.length;
      const ccx = (gridX - 1) / 2, ccy = (gridY - 1) / 2, ccz = (gridZ - 1) / 2;
      bricks.sort((a, b) => {
        const da = (a.bx - ccx) ** 2 + (a.by - ccy) ** 2 + (a.bz - ccz) ** 2;
        const db = (b.bx - ccx) ** 2 + (b.by - ccy) ** 2 + (b.bz - ccz) ** 2;
        return da - db;
      });
      const concurrency = Math.min(bricks.length, this.maxConcurrentRequests);
      console.log(`[Kiln] loadBaseLod: ${bricks.length} bricks \xD7 ${numChannels} channels (concurrency: ${concurrency})`);
      const allBrickData = [];
      let firstBrickMs = null;
      let sumIsEmptyMs = 0, sumFetchMs = 0, sumUploadMs = 0, brickCount = 0;
      const isFloat = this.metadata.isFloat ?? false;
      const needsFloatRange = isFloat && !this.metadata.window;
      const needsChannelRanges = numChannels > 1 && !this.metadata.channelWindows;
      let floatRangeMin = Infinity, floatRangeMax = -Infinity;
      const channelMins = needsChannelRanges ? new Array(numChannels).fill(Infinity) : [];
      const channelMaxs = needsChannelRanges ? new Array(numChannels).fill(-Infinity) : [];
      const queue = [
        ...bricks
      ];
      const processBrick = async ({ bx, by, bz, key }) => {
        var _a3;
        try {
          const tIsEmpty = performance.now();
          const shown = this.shownChannels();
          const isEmpty = await this.dataProvider.isBrickEmpty(maxLod, bx, by, bz, this.config.emptyBrickThreshold, shown);
          sumIsEmptyMs += performance.now() - tIsEmpty;
          if (isEmpty) {
            this.markEmpty(key, maxLod, bx, by, bz, shown);
            return;
          }
          const tFetch = performance.now();
          const requested = Array.from({
            length: numChannels
          }, (_, ch) => this.channelEnabled[ch] === true);
          const channelResults = await Promise.all(requested.map((want, ch) => want ? this.loadChannel(maxLod, bx, by, bz, ch) : null));
          sumFetchMs += performance.now() - tFetch;
          if (requested.some(Boolean) && !channelResults.some(Boolean)) return;
          for (let ch = 0; ch < numChannels; ch++) {
            const r = channelResults[ch];
            if (!r) continue;
            if (needsFloatRange && r.rawMin !== void 0 && r.rawMax !== void 0) {
              if (r.rawMin < floatRangeMin) floatRangeMin = r.rawMin;
              if (r.rawMax > floatRangeMax) floatRangeMax = r.rawMax;
            }
            if (needsChannelRanges) {
              const chMin = isFloat ? r.rawMin ?? r.min : r.min;
              const chMax = isFloat ? r.rawMax ?? r.max : r.max;
              if (chMin < channelMins[ch]) channelMins[ch] = chMin;
              if (chMax > channelMaxs[ch]) channelMaxs[ch] = chMax;
            }
          }
          const result = this.resources.allocator.allocate(this.frameCount);
          if (!result) {
            console.warn("[Kiln] loadBaseLod: atlas allocation failed");
            return;
          }
          const tUpload = performance.now();
          for (let ch = 0; ch < numChannels; ch++) {
            if (this.channelEnabled[ch]) this.resources.writeBrick(result.slot, ch, ((_a3 = channelResults[ch]) == null ? void 0 : _a3.data) ?? null);
            else this.resources.clearChannel(result.slot, ch);
          }
          const uploadMs = performance.now() - tUpload;
          sumUploadMs += uploadMs;
          this.uploadAvg.add(uploadMs);
          this.resources.indirection.setBrick(bx, by, bz, result.slot.x, result.slot.y, result.slot.z, maxLod);
          this.resources.allocator.setMetadata(result.slotIndex, {
            lod: maxLod,
            bx,
            by,
            bz,
            key
          });
          this.resources.allocator.pin(result.slotIndex);
          const info = {
            slot: result.slot,
            slotIndex: result.slotIndex,
            lod: maxLod,
            bx,
            by,
            bz
          };
          this.loadedBricks.set(key, info);
          this.pinnedBricks.add(key);
          for (let ch = 0; ch < numChannels; ch++) {
            if (!channelResults[ch] && this.channelEnabled[ch]) {
              void this.reloadBrickChannel(ch, key, info);
            }
          }
          const firstLoaded = channelResults.find(Boolean);
          if (firstLoaded) allBrickData.push(firstLoaded.data);
          brickCount++;
          if (firstBrickMs === null) {
            firstBrickMs = performance.now() - this.loadStartTime;
          }
          this.scheduleAccumulationReset();
        } finally {
          this.baseLodPending = Math.max(0, this.baseLodPending - 1);
        }
      };
      await Promise.all(Array.from({
        length: concurrency
      }, async () => {
        for (; ; ) {
          const brick = queue.shift();
          if (brick === void 0) break;
          await processBrick(brick);
        }
      }));
      const failed = bricks.filter((b) => !this.loadedBricks.has(b.key) && !this.emptyBricks.has(b.key));
      if (failed.length > 0) {
        console.warn(`[Kiln] loadBaseLod: ${failed.length} bricks failed, retrying sequentially`);
        for (const brick of failed) {
          await processBrick(brick);
        }
      }
      const stillFailed = bricks.filter((b) => !this.loadedBricks.has(b.key) && !this.emptyBricks.has(b.key));
      if (stillFailed.length > 0) {
        console.error(`[Kiln] loadBaseLod: ${stillFailed.length} bricks permanently failed \u2014 marking empty to prevent holes`);
        for (const { bx, by, bz, key } of stillFailed) {
          this.emptyBricks.add(key);
          this.resources.indirection.setEmpty(bx, by, bz, maxLod);
        }
      }
      const totalMs = performance.now() - t0;
      const firstBrickMsValue = firstBrickMs;
      const firstBrickStr = firstBrickMsValue !== null ? firstBrickMsValue.toFixed(0) : "n/a";
      this.baseLodPending = 0;
      this.baseLodLoaded = true;
      this.timeToFirstRender = firstBrickMsValue ?? totalMs;
      this.onResetAccumulation();
      console.log(`[Kiln] loadBaseLod done: ${brickCount}/${bricks.length} bricks loaded in ${totalMs.toFixed(0)}ms | first brick: ${firstBrickStr}ms | avg isEmpty: ${(sumIsEmptyMs / bricks.length).toFixed(1)}ms | avg fetch: ${brickCount > 0 ? (sumFetchMs / brickCount).toFixed(1) : "n/a"}ms | avg upload: ${brickCount > 0 ? (sumUploadMs / brickCount).toFixed(1) : "n/a"}ms`);
      const derivedRanges = {};
      if (needsFloatRange && isFinite(floatRangeMin) && isFinite(floatRangeMax) && floatRangeMin < floatRangeMax) {
        const clipped = allBrickData.length > 0 ? this.computeFloatPercentileRange(allBrickData, floatRangeMin, floatRangeMax) : [
          floatRangeMin,
          floatRangeMax
        ];
        derivedRanges.dataRange = clipped;
        this.metadata.dataRange = clipped;
        (_b2 = (_a2 = this.dataProvider).setFloatRange) == null ? void 0 : _b2.call(_a2, clipped[0], clipped[1]);
        console.log(`[Kiln] derived float range: [${clipped[0]}, ${clipped[1]}] (raw extremes: [${floatRangeMin}, ${floatRangeMax}])`);
      }
      if (needsChannelRanges && channelMins.some((v) => isFinite(v))) {
        const effectiveBitDepth = this.resources.canvases[0].bitDepth;
        const dtypeMax = effectiveBitDepth === 16 ? 65535 : 255;
        const winMin = isFloat ? ((_c2 = this.metadata.dataRange) == null ? void 0 : _c2[0]) ?? 0 : 0;
        const winMax = isFloat ? ((_d2 = this.metadata.dataRange) == null ? void 0 : _d2[1]) ?? 1 : dtypeMax;
        const ranges = [];
        for (let ch = 0; ch < numChannels; ch++) {
          const cMin = isFinite(channelMins[ch]) ? channelMins[ch] : 0;
          const cMax = isFinite(channelMaxs[ch]) ? channelMaxs[ch] : isFinite(channelMins[ch]) ? channelMins[ch] + 1 : 1;
          ranges.push({
            min: cMin,
            max: cMax
          });
        }
        derivedRanges.channelRanges = ranges;
        this.metadata.channelWindows = ranges.map((r) => ({
          start: r.min,
          end: r.max,
          min: winMin,
          max: winMax
        }));
        console.log("[Kiln] derived per-channel ranges:", ranges.map((r, i) => `ch${i}: [${r.min}, ${r.max}]`).join(", "));
      }
      if ((derivedRanges.dataRange || derivedRanges.channelRanges) && this.onRangesDerived) {
        this.onRangesDerived(derivedRanges);
      }
      if (allBrickData.length > 0 && this.onBaseLodLoaded) {
        this.onBaseLodLoaded(allBrickData);
      }
    }
    update(camera, canvas) {
      this.frameCount++;
      if (camera.version !== this.lastCameraVersion) {
        this.lastCameraVersion = camera.version;
        this.cameraStillFrames = 0;
      } else {
        this.cameraStillFrames++;
      }
      const regularUpdate = this.frameCount - this.lastUpdateFrame >= this.updateInterval;
      const cameraJustStopped = this.cameraStillFrames === this.cameraStillThreshold;
      const slicesDue = this.sliceVersion !== this.computedSliceVersion && this.frameCount - this.lastUpdateFrame >= SLICE_UPDATE_FRAMES;
      if (!this.baseLodLoaded) {
        return;
      }
      if ((regularUpdate || cameraJustStopped || slicesDue) && !this.isSettled(camera, canvas)) {
        this.forceUpdate(camera, canvas);
      }
      this.dispatchGated = camera.isInteracting();
      this.processLoadQueue();
    }
    isSettled(camera, canvas) {
      const v = this.view;
      v[0] = camera.version;
      v[1] = canvas.width;
      v[2] = canvas.height;
      v[3] = this.pixelRatio;
      v[4] = this.maxPixelError;
      v[5] = this.forcedLod ?? -1;
      for (let a = 0; a < 3; a++) {
        v[6 + a] = this.clipBox ? Number(this.clipBox.min[a]) : 0;
        v[9 + a] = this.clipBox ? Number(this.clipBox.max[a]) : 1;
      }
      v[12] = this.sliceVersion;
      for (let i = 0; i < v.length; i++) {
        if (v[i] !== this.settledView[i]) return false;
      }
      return true;
    }
    forceUpdate(camera, canvas) {
      this.lastUpdateFrame = this.frameCount;
      this.computeDesiredSet(camera, canvas);
      if (!this.isLoading && !this.allocationStalled) {
        this.isSettled(camera, canvas);
        this.settledView.set(this.view);
      } else {
        this.settledView.fill(Number.NaN);
      }
    }
    setSliceViews(views) {
      this.sliceViews = views;
      this.sliceVersion++;
    }
    clear() {
      for (const controller of this.inFlightRequests.values()) {
        controller.abort();
      }
      this.inFlightRequests.clear();
      this.inFlightStaleTime.clear();
      this.dispatchTimestamps.clear();
      this.resources.allocator.reset();
      this.loadedBricks.clear();
      this.pinnedBricks.clear();
      this.emptyBricks.clear();
      this.emptyFor.clear();
      this.brickCache.clear();
      this.desiredKeys.clear();
      this.loadQueue = [];
      this.allocationStalled = false;
      this.settledView.fill(Number.NaN);
      this.baseLodPending = 0;
      this.baseLodLoaded = false;
      for (const w of this.channelJobWaiters) {
        w.reject(new DOMException("Cleared", "AbortError"));
      }
      this.channelJobWaiters = [];
      this.activeChannelJobs = 0;
      this.resources.indirection.clearAll();
      this.loadBaseLod();
    }
    getFinestStreamLod() {
      let finest = this.finestDesiredLod;
      if (!Number.isFinite(finest)) {
        for (const info of this.loadedBricks.values()) finest = Math.min(finest, info.lod);
      }
      return Number.isFinite(finest) ? finest : this.metadata.maxLod;
    }
    get isLoading() {
      return this.loadQueue.length > 0 || this.inFlightRequests.size > 0 || this.baseLodPending > 0;
    }
    get isStalled() {
      return this.allocationStalled && this.inFlightRequests.size === 0;
    }
    getStats() {
      var _a2, _b2;
      const networkStats = this.dataProvider.getNetworkStats();
      const providerTimings = ((_b2 = (_a2 = this.dataProvider).getPipelineTimings) == null ? void 0 : _b2.call(_a2)) ?? {
        avgQueueMs: 0,
        avgFetchMs: 0,
        avgAssemblyMs: 0,
        sampleCount: 0
      };
      return {
        desiredCount: this.desiredCount,
        loadedCount: this.loadedCount,
        pendingCount: this.loadQueue.length + this.inFlightRequests.size + this.baseLodPending,
        atlasUsage: this.resources.allocator.usedCount,
        atlasCapacity: this.resources.allocator.totalSlots,
        evictedCount: this.evictedCount,
        totalBytesDownloaded: networkStats.totalBytesDownloaded,
        bytesPerSecond: networkStats.recentBytesPerSecond,
        requestCount: networkStats.requestCount,
        timeToFirstRender: this.timeToFirstRender,
        pipelineTimings: {
          avgQueueMs: providerTimings.avgQueueMs,
          avgFetchMs: providerTimings.avgFetchMs,
          avgAssemblyMs: providerTimings.avgAssemblyMs,
          avgUploadMs: this.uploadAvg.value,
          sampleCount: Math.max(providerTimings.sampleCount, this.uploadAvg.count),
          chunkCacheHitRatio: providerTimings.chunkCacheHitRatio
        },
        bricksDispatched: this.bricksDispatched,
        bricksCommitted: this.bricksCommitted,
        bricksCancelled: this.bricksCancelled,
        bricksDiscarded: this.bricksDiscarded,
        avgBrickLatencyMs: this.brickLatencyAvg.value
      };
    }
    computeDesiredSet(camera, canvas) {
      var _a2, _b2;
      const cameraPos = [
        camera.position[0],
        camera.position[1],
        camera.position[2]
      ];
      this.allocationStalled = false;
      const aspect = canvas.width / canvas.height;
      const viewMatrix = camera.getViewMatrix();
      const projMatrix = camera.getProjectionMatrix(aspect);
      const viewProj = mat4.multiply(projMatrix, viewMatrix);
      const frustum = extractFrustumPlanes(viewProj);
      const { lo: clipLo, hi: clipHi } = clipToWorld(this.config.normalizedSize, ((_a2 = this.clipBox) == null ? void 0 : _a2.min) ?? [
        -Infinity,
        -Infinity,
        -Infinity
      ], ((_b2 = this.clipBox) == null ? void 0 : _b2.max) ?? [
        Infinity,
        Infinity,
        Infinity
      ]);
      this.projectionFactor = canvas.height / Math.max(1e-3, this.pixelRatio) / (2 * Math.tan(this.cameraFovRad / 2));
      const forward = [
        -viewMatrix[2],
        -viewMatrix[6],
        -viewMatrix[10]
      ];
      const maxLod = this.maxLod;
      const desiredBricks = [];
      const traverse = (bx, by, bz, lod) => {
        const level = this.levelsByLod[lod];
        if (!level) return;
        const [gridX, gridY, gridZ] = level.brickGrid;
        if (bx < 0 || bx >= gridX || by < 0 || by >= gridY || bz < 0 || bz >= gridZ) return;
        const aabb = this.getBrickAABB(bx, by, bz, lod);
        if (!isAABBInFrustum(aabb.min, aabb.max, frustum)) {
          return;
        }
        for (let a = 0; a < 3; a++) {
          if (aabb.max[a] <= clipLo[a] || aabb.min[a] >= clipHi[a]) {
            return;
          }
        }
        const center = this.getAABBCenter(aabb);
        const dist = this.distance(cameraPos, center);
        const cosToAxis = dist > 1e-6 ? ((center[0] - cameraPos[0]) * forward[0] + (center[1] - cameraPos[1]) * forward[1] + (center[2] - cameraPos[2]) * forward[2]) / dist : 1;
        const priority = dist * (1 + 2 * (1 - cosToAxis));
        const voxelWorldSize = this.getVoxelWorldSize(lod);
        const projectedError = voxelWorldSize / Math.max(dist, 1e-3) * this.projectionFactor;
        let shouldSplit;
        if (this.forcedLod !== null) {
          shouldSplit = lod > this.forcedLod;
        } else if (projectedError > this.maxPixelError) {
          shouldSplit = lod > 0;
        } else if (lod > 0 && projectedError > this.maxPixelError * 0.7) {
          shouldSplit = this.hasResidentChildren(bx, by, bz, lod);
        } else {
          shouldSplit = false;
        }
        if (shouldSplit) {
          const finerLevel = this.levelsByLod[lod - 1];
          if (!finerLevel) {
            this.addDesiredBrick(desiredBricks, bx, by, bz, lod, priority);
            return;
          }
          const [finerGridX, finerGridY, finerGridZ] = finerLevel.brickGrid;
          const nextLod = lod - 1;
          for (let dz = 0; dz < 2; dz++) {
            for (let dy = 0; dy < 2; dy++) {
              for (let dx = 0; dx < 2; dx++) {
                const cx = bx * 2 + dx;
                const cy = by * 2 + dy;
                const cz = bz * 2 + dz;
                if (cx < finerGridX && cy < finerGridY && cz < finerGridZ) {
                  traverse(cx, cy, cz, nextLod);
                }
              }
            }
          }
        } else {
          this.addDesiredBrick(desiredBricks, bx, by, bz, lod, priority);
        }
      };
      const rootLevel = this.levelsByLod[maxLod];
      if (rootLevel) {
        const [gridX, gridY, gridZ] = rootLevel.brickGrid;
        for (let bz = 0; bz < gridZ; bz++) {
          for (let by = 0; by < gridY; by++) {
            for (let bx = 0; bx < gridX; bx++) {
              traverse(bx, by, bz, maxLod);
            }
          }
        }
      }
      this.addSliceBricks(desiredBricks);
      this.computedSliceVersion = this.sliceVersion;
      this.addCoarseFallbacks(desiredBricks);
      const residentBricks = selectResidentSet(desiredBricks, this.pinnedBricks, this.resources.allocator.totalSlots, this.forcedLod === null ? this.maxLod : void 0);
      this.desiredKeys.clear();
      let finest = Infinity;
      for (const brick of residentBricks) {
        this.desiredKeys.add(brick.key);
        if (brick.lod < finest) finest = brick.lod;
      }
      this.finestDesiredLod = finest;
      const now = performance.now();
      for (const [key, controller] of this.inFlightRequests.entries()) {
        if (this.desiredKeys.has(key)) {
          this.inFlightStaleTime.delete(key);
        } else {
          const staleTime = this.inFlightStaleTime.get(key);
          if (staleTime === void 0) {
            this.inFlightStaleTime.set(key, now);
          } else if (now - staleTime > this.CANCEL_GRACE_MS) {
            controller.abort();
            this.inFlightRequests.delete(key);
            this.inFlightStaleTime.delete(key);
            this.bricksCancelled++;
          }
        }
      }
      let loadedCount = 0;
      for (const brick of residentBricks) {
        const entry = this.loadedBricks.get(brick.key);
        if (entry) {
          this.resources.allocator.touch(entry.slotIndex, this.frameCount);
          loadedCount++;
        }
      }
      for (const key of this.pinnedBricks) {
        const entry = this.loadedBricks.get(key);
        if (entry) {
          this.resources.allocator.touch(entry.slotIndex, this.frameCount);
        }
      }
      this.loadQueue = residentBricks.filter((b) => !this.loadedBricks.has(b.key) && !this.inFlightRequests.has(b.key)).slice(0, this.maxDesiredBricks);
      this.desiredCount = residentBricks.length;
      this.loadedCount = loadedCount;
    }
    addSliceBricks(bricks) {
      if (this.sliceViews.length === 0) return;
      const root2 = this.levelsByLod[this.maxLod];
      if (!root2) return;
      const byKey = /* @__PURE__ */ new Map();
      for (const b of bricks) byKey.set(b.key, b);
      for (const view of this.sliceViews) {
        const n = view.axis;
        const centre = [
          0,
          1,
          2
        ].map((a) => a === n ? view.depth : (view.min[a] + view.max[a]) / 2);
        const visit = (bx, by, bz, lod) => {
          const level = this.levelsByLod[lod];
          if (!level) return;
          const [gx2, gy2, gz2] = level.brickGrid;
          if (bx >= gx2 || by >= gy2 || bz >= gz2) return;
          const aabb = this.getBrickAABB(bx, by, bz, lod);
          if (view.depth < aabb.min[n] || view.depth > aabb.max[n]) return;
          let d2 = 0;
          for (let a = 0; a < 3; a++) {
            if (a === n) continue;
            const lo = aabb.min[a];
            const hi = aabb.max[a];
            if (hi <= view.min[a] || lo >= view.max[a]) return;
            const c = centre[a];
            const d = c - Math.min(hi, Math.max(lo, c));
            d2 += d * d;
          }
          const error = this.inPlaneVoxelSize(lod, n) * view.pixelsPerUnit;
          let split;
          if (this.forcedLod !== null) {
            split = lod > this.forcedLod;
          } else if (error > this.maxPixelError) {
            split = lod > 0;
          } else if (lod > 0 && error > this.maxPixelError * 0.7) {
            split = this.hasResidentChildren(bx, by, bz, lod, view);
          } else {
            split = false;
          }
          if (split && this.levelsByLod[lod - 1]) {
            for (let dz = 0; dz < 2; dz++) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) visit(bx * 2 + dx, by * 2 + dy, bz * 2 + dz, lod - 1);
            return;
          }
          const key = `lod${lod}:${bz}/${by}/${bx}`;
          if (this.emptyBricks.has(key)) return;
          const priority = slicePriority(Math.sqrt(d2));
          const known = byKey.get(key);
          if (known) {
            known.distance = Math.min(known.distance, priority);
          } else {
            const brick = {
              lod,
              bx,
              by,
              bz,
              distance: priority,
              key
            };
            bricks.push(brick);
            byKey.set(key, brick);
          }
        };
        const [gx, gy, gz] = root2.brickGrid;
        for (let bz = 0; bz < gz; bz++) for (let by = 0; by < gy; by++) for (let bx = 0; bx < gx; bx++) visit(bx, by, bz, this.maxLod);
      }
    }
    inPlaneVoxelSize(lod, normal) {
      const size = this.config.normalizedSize;
      const dims = this.metadata.dimensions;
      let s = 0;
      for (let a = 0; a < 3; a++) {
        if (a !== normal) s = Math.max(s, size[a] / dims[a]);
      }
      return s * (1 << lod);
    }
    addCoarseFallbacks(bricks) {
      const seen = this.coarseFallbackKeys;
      seen.clear();
      const fallbacks = [];
      for (const b of bricks) {
        const target = b.lod + 2;
        if (target >= this.maxLod || this.loadedBricks.has(b.key)) continue;
        const parent = this.findParentBrick(b.bx, b.by, b.bz, b.lod);
        if (parent && parent.lod < target) continue;
        const s = 1 << 2;
        const ax = Math.floor(b.bx / s);
        const ay = Math.floor(b.by / s);
        const az = Math.floor(b.bz / s);
        const key = `lod${target}:${az}/${ay}/${ax}`;
        if (seen.has(key) || this.emptyBricks.has(key)) continue;
        seen.add(key);
        fallbacks.push({
          lod: target,
          bx: ax,
          by: ay,
          bz: az,
          distance: -1,
          key
        });
      }
      for (const f of fallbacks) bricks.push(f);
    }
    addDesiredBrick(bricks, bx, by, bz, lod, priority) {
      const key = `lod${lod}:${bz}/${by}/${bx}`;
      if (!this.emptyBricks.has(key)) bricks.push({
        lod,
        bx,
        by,
        bz,
        distance: priority,
        key
      });
    }
    processLoadQueue() {
      if (this.dispatchGated || this.allocationStalled) return;
      while (this.inFlightRequests.size < this.maxConcurrentRequests && this.loadQueue.length > 0) {
        if (!this.resources.allocator.hasEvictableSlot(this.frameCount, this.desiredKeys.size > 0 ? this.desiredKeys : void 0)) {
          this.allocationStalled = true;
          break;
        }
        const request = this.loadQueue.shift();
        if (this.loadedBricks.has(request.key)) continue;
        if (this.inFlightRequests.has(request.key)) continue;
        if (!this.desiredKeys.has(request.key)) continue;
        const controller = new AbortController();
        this.inFlightRequests.set(request.key, controller);
        this.dispatchTimestamps.set(request.key, performance.now());
        this.bricksDispatched++;
        this.loadBrick(request, controller.signal).finally(() => {
          if (this.inFlightRequests.get(request.key) === controller) {
            this.inFlightRequests.delete(request.key);
          }
          this.dispatchTimestamps.delete(request.key);
          this.processLoadQueue();
        });
      }
    }
    async loadBrick(request, signal) {
      var _a2;
      const { lod, bx, by, bz, key } = request;
      if (signal.aborted) return;
      const shown = this.shownChannels();
      const isEmpty = await this.dataProvider.isBrickEmpty(lod, bx, by, bz, this.config.emptyBrickThreshold, shown);
      if (signal.aborted) return;
      if (isEmpty) {
        this.markEmpty(key, lod, bx, by, bz, shown);
        this.scheduleAccumulationReset();
        return;
      }
      const numChannels = this.resources.numChannels;
      const fromCache = new Array(numChannels).fill(false);
      const channelResults = await Promise.all(Array.from({
        length: numChannels
      }, async (_, ch) => {
        if (!this.channelEnabled[ch]) return null;
        const cacheKey = `ch${ch}:${key}`;
        const cached = this.brickCache.get(cacheKey);
        if (cached) {
          fromCache[ch] = true;
          return {
            data: cached,
            min: 0,
            max: 1,
            avg: 0
          };
        }
        try {
          return await this.loadChannel(lod, bx, by, bz, ch, signal, request.distance);
        } catch (err) {
          if (signal.aborted || err instanceof DOMException && err.name === "AbortError") {
            return null;
          }
          throw err;
        }
      }));
      if (signal.aborted) return;
      const replaced = this.replacedOnArrival.get(signal);
      if (replaced) for (const ch of replaced) channelResults[ch] = null;
      let haveVisibleData = false;
      for (let ch = 0; ch < numChannels; ch++) {
        if (this.channelEnabled[ch] && channelResults[ch]) {
          haveVisibleData = true;
          break;
        }
      }
      if (!haveVisibleData) return;
      if (!fromCache.some((v) => v)) {
        const threshold = this.config.emptyBrickThreshold ?? 1;
        const judged = [];
        let maxAcrossChannels = 0;
        let unknown = false;
        for (let ch = 0; ch < numChannels; ch++) {
          if (!this.channelEnabled[ch]) continue;
          const result2 = channelResults[ch];
          if (!result2) {
            unknown = true;
            continue;
          }
          judged.push(ch);
          if (result2.max > maxAcrossChannels) maxAcrossChannels = result2.max;
        }
        if (!unknown && maxAcrossChannels < threshold) {
          this.markEmpty(key, lod, bx, by, bz, judged);
          this.scheduleAccumulationReset();
          return;
        }
      }
      const stale = this.staleOnArrival.get(signal);
      for (let ch = 0; ch < numChannels; ch++) {
        const r = channelResults[ch];
        if (r && !fromCache[ch] && !(stale == null ? void 0 : stale.has(ch))) {
          this.brickCache.put(`ch${ch}:${key}`, r.data);
        }
      }
      if (!this.desiredKeys.has(key)) {
        this.bricksDiscarded++;
        return;
      }
      const result = this.resources.allocator.allocate(this.frameCount, this.desiredKeys.size > 0 ? this.desiredKeys : void 0);
      if (!result) {
        this.allocationStalled = true;
        return;
      }
      if (result.evicted) {
        this.evictedCount++;
        const evictedKey = result.evicted.key;
        const evictedEntry = this.loadedBricks.get(evictedKey);
        if (!evictedEntry || evictedEntry.slotIndex === result.slotIndex) {
          const fallback = this.findParentBrick(result.evicted.bx, result.evicted.by, result.evicted.bz, result.evicted.lod);
          if (fallback) {
            this.resources.indirection.clearBrick(result.evicted.bx, result.evicted.by, result.evicted.bz, result.evicted.lod, [
              fallback.slot.x,
              fallback.slot.y,
              fallback.slot.z
            ], fallback.lod);
          } else if (this.hasEmptyAncestor(result.evicted.bx, result.evicted.by, result.evicted.bz, result.evicted.lod)) {
            this.resources.indirection.setEmpty(result.evicted.bx, result.evicted.by, result.evicted.bz, result.evicted.lod);
          } else {
            this.resources.indirection.clearBrick(result.evicted.bx, result.evicted.by, result.evicted.bz, result.evicted.lod);
          }
          this.loadedBricks.delete(evictedKey);
        }
      }
      const tUpload = performance.now();
      for (let ch = 0; ch < numChannels; ch++) {
        if (this.channelEnabled[ch]) this.resources.writeBrick(result.slot, ch, ((_a2 = channelResults[ch]) == null ? void 0 : _a2.data) ?? null);
        else this.resources.clearChannel(result.slot, ch);
      }
      this.uploadAvg.add(performance.now() - tUpload);
      this.resources.indirection.setBrick(bx, by, bz, result.slot.x, result.slot.y, result.slot.z, lod);
      this.resources.allocator.setMetadata(result.slotIndex, {
        lod,
        bx,
        by,
        bz,
        key
      });
      const info = {
        slot: result.slot,
        slotIndex: result.slotIndex,
        lod,
        bx,
        by,
        bz
      };
      this.loadedBricks.set(key, info);
      this.bricksCommitted++;
      if (stale) for (const ch of stale) void this.reloadBrickChannel(ch, key, info);
      for (let ch = 0; ch < numChannels; ch++) {
        if (this.channelEnabled[ch] && !channelResults[ch] && !(stale == null ? void 0 : stale.has(ch))) {
          void this.reloadBrickChannel(ch, key, info);
        }
      }
      const dispatchTime = this.dispatchTimestamps.get(key);
      if (dispatchTime !== void 0) {
        this.brickLatencyAvg.add(performance.now() - dispatchTime);
      }
      this.scheduleAccumulationReset();
    }
    scheduleAccumulationReset() {
      if (this.resetAccumulationTimer !== null) return;
      this.resetAccumulationTimer = setTimeout(() => {
        this.resetAccumulationTimer = null;
        if (perfOn && this.perfBackfills > 0 && !this.isLoading) {
          perfCount("restarts from a backfill, rendered as final (not loading)");
        }
        this.onResetAccumulation();
      }, RESET_COALESCE_MS);
    }
    getBrickAABB(bx, by, bz, lod) {
      const level = this.levelsByLod[lod];
      if (!level) return {
        min: [
          0,
          0,
          0
        ],
        max: [
          0,
          0,
          0
        ]
      };
      const normalizedSize = this.config.normalizedSize;
      const dims = this.metadata.dimensions;
      const span = LOGICAL_BRICK_SIZE * (1 << lod);
      const index = [
        bx,
        by,
        bz
      ];
      const min = [
        0,
        0,
        0
      ];
      const max = [
        0,
        0,
        0
      ];
      for (let a = 0; a < 3; a++) {
        const half = normalizedSize[a] * 0.5;
        const perVoxel = normalizedSize[a] / dims[a];
        const lo = -half + index[a] * span * perVoxel;
        min[a] = lo;
        max[a] = Math.min(half, lo + span * perVoxel);
      }
      return {
        min,
        max
      };
    }
    getAABBCenter(aabb) {
      return [
        (aabb.min[0] + aabb.max[0]) * 0.5,
        (aabb.min[1] + aabb.max[1]) * 0.5,
        (aabb.min[2] + aabb.max[2]) * 0.5
      ];
    }
    distance(a, b) {
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      const dz = a[2] - b[2];
      return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }
    getVoxelWorldSize(lod) {
      const normalizedSize = this.config.normalizedSize;
      const dims = this.metadata.dimensions;
      const maxDim = Math.max(dims[0], dims[1], dims[2]);
      const baseVoxelSize = Math.max(normalizedSize[0], normalizedSize[1], normalizedSize[2]) / maxDim;
      return baseVoxelSize * (1 << lod);
    }
    findParentBrick(bx, by, bz, lod) {
      const maxLod = this.maxLod;
      for (let parentLod = lod + 1; parentLod <= maxLod; parentLod++) {
        const scale = 1 << parentLod - lod;
        const parentBx = Math.floor(bx / scale);
        const parentBy = Math.floor(by / scale);
        const parentBz = Math.floor(bz / scale);
        const parentKey = `lod${parentLod}:${parentBz}/${parentBy}/${parentBx}`;
        const parentEntry = this.loadedBricks.get(parentKey);
        if (parentEntry) {
          return {
            slot: parentEntry.slot,
            lod: parentLod
          };
        }
      }
      return null;
    }
    hasResidentChildren(bx, by, bz, lod, plane) {
      const finerLod = lod - 1;
      const finer = this.levelsByLod[finerLod];
      if (!finer) return false;
      const [gx, gy, gz] = finer.brickGrid;
      for (let dz = 0; dz < 2; dz++) {
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            const cx = bx * 2 + dx;
            const cy = by * 2 + dy;
            const cz = bz * 2 + dz;
            if (cx >= gx || cy >= gy || cz >= gz) continue;
            if (plane) {
              const { min, max } = this.getBrickAABB(cx, cy, cz, finerLod);
              const n = plane.axis;
              if (plane.depth < min[n] || plane.depth > max[n]) continue;
            }
            const childKey = `lod${finerLod}:${cz}/${cy}/${cx}`;
            if (!this.loadedBricks.has(childKey) && !this.inFlightRequests.has(childKey) && !this.emptyBricks.has(childKey)) {
              return false;
            }
          }
        }
      }
      return true;
    }
    hasEmptyAncestor(bx, by, bz, lod) {
      const maxLod = this.maxLod;
      for (let parentLod = lod + 1; parentLod <= maxLod; parentLod++) {
        const scale = 1 << parentLod - lod;
        const parentKey = `lod${parentLod}:${Math.floor(bz / scale)}/${Math.floor(by / scale)}/${Math.floor(bx / scale)}`;
        if (this.emptyBricks.has(parentKey)) return true;
      }
      return false;
    }
  }
  const ATLAS_GRID_CAP_KEY = "kiln-atlas-grid-cap";
  async function requestKilnDevice(adapter) {
    const limits = adapter.limits;
    const wanted = perfOn ? [
      "subgroups",
      "timestamp-query"
    ] : [
      "subgroups"
    ];
    const features = wanted.filter((f) => adapter.features.has(f));
    return adapter.requestDevice({
      requiredFeatures: features,
      requiredLimits: {
        maxBufferSize: limits.maxBufferSize,
        maxStorageBufferBindingSize: limits.maxStorageBufferBindingSize,
        maxTextureDimension3D: limits.maxTextureDimension3D,
        maxStorageBuffersPerShaderStage: limits.maxStorageBuffersPerShaderStage,
        maxTextureArrayLayers: limits.maxTextureArrayLayers,
        maxComputeWorkgroupStorageSize: limits.maxComputeWorkgroupStorageSize
      }
    });
  }
  function readStoredAtlasGridCap() {
    try {
      const n = Number(sessionStorage.getItem(ATLAS_GRID_CAP_KEY));
      if (Number.isInteger(n) && n >= MIN_GRID_SIZE && n <= 32) return n;
    } catch {
    }
    return void 0;
  }
  function storeAtlasGridCap(gridSize) {
    try {
      sessionStorage.setItem(ATLAS_GRID_CAP_KEY, String(gridSize));
    } catch {
    }
  }
  async function createVolumeResourcesFittingDevice(adapter, device, bitDepth, textureFormat, config, numChannels, startGridSize) {
    let gpu = device;
    let gridSize = startGridSize;
    for (; ; ) {
      let lost;
      void gpu.lost.then((info) => {
        lost = info;
      });
      try {
        const resources = new VolumeResources(gpu, bitDepth, textureFormat, config, numChannels, gridSize);
        await gpu.queue.onSubmittedWorkDone();
        if (lost && lost.reason !== "destroyed") {
          resources.destroy();
          throw new Error(lost.message || "GPU device lost");
        }
        return {
          device: gpu,
          resources,
          gridSize
        };
      } catch (err) {
        const next = nextSmallerAtlasGrid(gridSize);
        if (next === null) throw err;
        console.warn(`[Kiln] atlas ${gridSize}\xB3 failed (${err instanceof Error ? err.message : String(err)}); retrying ${next}\xB3`);
        storeAtlasGridCap(next);
        if (lost && lost.reason !== "destroyed") {
          gpu = await requestKilnDevice(adapter);
        }
        gridSize = next;
      }
    }
  }
  function setChannelWindowFromRange(renderer, ch, w, lo, hi) {
    const range = hi - lo;
    if (!(range > 0)) return;
    const center = Math.max(0, Math.min(1, ((w.start + w.end) / 2 - lo) / range));
    const width = Math.max(0.01, Math.min(1, (w.end - w.start) / range));
    renderer.setChannelWindow(ch, center, width);
  }
  const DRAFT_SCALE = 0.5;
  const DRAFT_ACCUM_FRAMES = 4;
  const DRAFT_STEP_SCALE = 2;
  const FINAL_ACCUM_FRAMES = 16;
  const DRAFT_AFTER_MOVE_MS = 150;
  const canvasOwner = /* @__PURE__ */ new WeakMap();
  const latestCreate = /* @__PURE__ */ new WeakMap();
  let creates = 0;
  const MIP_FIT_DENSITY = 1;
  class KilnViewer {
    constructor(device, canvas, context, renderer, camera, transferFunction, streamingManager, dataProvider, metadata, config, latest) {
      this.sliceViews_ = [];
      this.sliceHost_ = null;
      this.sliceZoom_ = null;
      this.seenSlicePosition = [
        Number.NaN,
        Number.NaN,
        Number.NaN
      ];
      this.sliceStreamsStale = false;
      this.displayMode_ = "volume";
      this.splitFraction_ = 0.5;
      this.splatLayer = null;
      this.lastSplatVersion = -1;
      this.building = false;
      this.rafHandle = 0;
      this.resizeTimer = 0;
      this.disposed = false;
      this.dirty = true;
      this.lastCameraVersion = -1;
      this.paused = false;
      this.gpuBusy = false;
      this.lastCameraChange = 0;
      this.pixelRatio_ = 1;
      this.perfMove = null;
      this.perfRun = null;
      this.perfSplatInputs = /* @__PURE__ */ new Map();
      this.perfCloudSet = null;
      this.device = device;
      this.canvas = canvas;
      this.context = context;
      this.canvasFormat = navigator.gpu.getPreferredCanvasFormat();
      if (latest) {
        canvasOwner.set(canvas, this);
        context.configure({
          device,
          format: this.canvasFormat
        });
      }
      this.renderer = renderer;
      this.camera = camera;
      this.transferFunction = transferFunction;
      this.streamingManager = streamingManager;
      this.dataProvider = dataProvider;
      this.metadata = metadata;
      this.config = config;
      this.renderer.onDirty = () => {
        this.dirty = true;
        for (const view of this.sliceViews_) view.markDirty();
      };
      this.resizeObserver = new ResizeObserver(() => {
        clearTimeout(this.resizeTimer);
        this.resizeTimer = setTimeout(() => this.resize(), 100);
      });
      this.resizeObserver.observe(canvas);
      this.resize();
      this.rafHandle = requestAnimationFrame(() => this.frame());
    }
    static async create(canvas, dataProvider, options = {}) {
      var _a2;
      const call = ++creates;
      latestCreate.set(canvas, call);
      const superseded = (gpu, resources2) => {
        if (latestCreate.get(canvas) === call) return null;
        resources2 == null ? void 0 : resources2.destroy();
        try {
          gpu.destroy();
        } catch {
        }
        dataProvider.dispose();
        return new DOMException("Superseded by a newer KilnViewer.create on this canvas", "AbortError");
      };
      const adapter = await ((_a2 = navigator.gpu) == null ? void 0 : _a2.requestAdapter({
        powerPreference: "high-performance"
      }));
      if (!adapter) throw new Error("WebGPU not supported");
      let device = await requestKilnDevice(adapter);
      const format = navigator.gpu.getPreferredCanvasFormat();
      const context = canvas.getContext("webgpu");
      if (!context) throw new Error("Failed to get WebGPU canvas context");
      const metadata = await dataProvider.initialize();
      const effectiveBitDepth = metadata.bitDepth;
      const textureFormat = effectiveBitDepth === 16 ? "r16float" : "r8unorm";
      if ("setTargetFormat" in dataProvider) {
        await dataProvider.setTargetFormat(textureFormat);
      }
      const before = superseded(device);
      if (before) throw before;
      const config = new DatasetConfig(metadata.dimensions, metadata.voxelSpacing);
      const bytesPerVoxel = textureFormat === "r8unorm" ? 1 : 2;
      const hints = adapterMemoryHints(adapter, readDeviceMemoryGiB());
      const budgetBytes = options.atlasBudgetBytes ?? guessAtlasBudgetBytes(hints);
      let { gridSize, atlasSize } = computeAtlasGrid(metadata.numChannels, bytesPerVoxel, budgetBytes);
      const storedCap = readStoredAtlasGridCap();
      if (storedCap !== void 0 && storedCap < gridSize) {
        gridSize = storedCap;
        atlasSize = gridSize * PHYSICAL_BRICK_SIZE;
      }
      const created = await createVolumeResourcesFittingDevice(adapter, device, effectiveBitDepth, textureFormat, config, metadata.numChannels, gridSize);
      device = created.device;
      const resources = created.resources;
      const after = superseded(device, resources);
      if (after) throw after;
      gridSize = created.gridSize;
      atlasSize = gridSize * PHYSICAL_BRICK_SIZE;
      const atlasVramMB = Math.round(metadata.numChannels * atlasSize ** 3 * bytesPerVoxel / 1e6);
      console.log(`[Kiln] atlas grid ${gridSize}\xB3 (${atlasSize}\xB3 voxels) \xD7 ${metadata.numChannels} channel(s) \u2248 ${atlasVramMB} MB VRAM (budget ${(budgetBytes / 1e6).toFixed(0)} MB${hints.isFallbackAdapter ? ", fallback adapter" : ""}${hints.deviceMemoryGiB !== void 0 ? `, deviceMemory=${hints.deviceMemoryGiB} GiB` : ""})`);
      const renderer = new Renderer(device, format, resources, config);
      if (effectiveBitDepth === 16) {
        if (metadata.window) {
          const { start, end, min, max } = metadata.window;
          const range = max - min;
          if (range > 0) {
            renderer.windowCenter = Math.max(0, Math.min(1, ((start + end) / 2 - min) / range));
            renderer.windowWidth = Math.max(0.01, Math.min(1, (end - start) / range));
          }
        } else {
          renderer.windowCenter = 0.5;
          renderer.windowWidth = 1;
        }
      }
      if (metadata.channelWindows && metadata.numChannels > 1) {
        const dataRange = metadata.isFloat ?? false ? metadata.dataRange : void 0;
        for (let ch = 0; ch < metadata.channelWindows.length; ch++) {
          const w = metadata.channelWindows[ch];
          if (!w) continue;
          const lo = dataRange ? dataRange[0] : w.min;
          const hi = dataRange ? dataRange[1] : w.max;
          setChannelWindowFromRange(renderer, ch, w, lo, hi);
        }
      }
      if (metadata.channelColors) {
        metadata.channelColors.forEach(([r, g, b], ch) => {
          if (ch < metadata.numChannels) renderer.setChannelColor(ch, r, g, b, 1);
        });
      }
      if (metadata.isFloat && metadata.dataRange) {
        renderer.floatMin = metadata.dataRange[0];
        renderer.floatMax = metadata.dataRange[1];
      }
      const transferFunction = new TransferFunction(device);
      renderer.setTransferFunction(transferFunction);
      const camera = new Camera(canvas);
      if (options.mode !== void 0) {
        renderer.volumeRenderMode = options.mode;
        renderer.resetAccumulation();
      }
      if (options.windowCenter !== void 0) {
        renderer.windowCenter = options.windowCenter;
        renderer.resetAccumulation();
      }
      if (options.windowWidth !== void 0) {
        renderer.windowWidth = options.windowWidth;
        renderer.resetAccumulation();
      }
      if (options.densityScale !== void 0) {
        renderer.densityScale = options.densityScale;
        renderer.resetAccumulation();
      }
      if (options.depthCue !== void 0) {
        renderer.depthCue = Math.max(0, Math.min(1, options.depthCue));
        renderer.resetAccumulation();
      }
      if (options.isoValue !== void 0) {
        renderer.isoValue = options.isoValue;
        renderer.resetAccumulation();
      }
      if (options.clipMin !== void 0) {
        renderer.clipMin.set(options.clipMin);
        renderer.resetAccumulation();
      }
      if (options.clipMax !== void 0) {
        renderer.clipMax.set(options.clipMax);
        renderer.resetAccumulation();
      }
      if (options.tfPreset !== void 0) {
        transferFunction.setPreset(options.tfPreset);
        renderer.resetAccumulation();
      }
      if (options.tfPoints !== void 0) {
        transferFunction.setOpacityPoints(options.tfPoints);
        renderer.resetAccumulation();
      }
      if (options.sliceX !== void 0) renderer.sliceX = options.sliceX;
      if (options.sliceY !== void 0) renderer.sliceY = options.sliceY;
      if (options.sliceZ !== void 0) renderer.sliceZ = options.sliceZ;
      if (options.showSliceX !== void 0) renderer.showSliceX = options.showSliceX;
      if (options.showSliceY !== void 0) renderer.showSliceY = options.showSliceY;
      if (options.showSliceZ !== void 0) renderer.showSliceZ = options.showSliceZ;
      if (options.showSliceOutlines !== void 0) renderer.showSliceOutlines = options.showSliceOutlines;
      if (options.showWireframe !== void 0) renderer.showWireframe = options.showWireframe;
      if (options.showAxis !== void 0) renderer.showAxis = options.showAxis;
      if (options.upAxis !== void 0) {
        camera.setUpAxis(options.upAxis);
      }
      if (options.cam !== void 0) {
        camera.setOrbitState(options.cam);
      }
      const streamingManager = new StreamingManager(resources, dataProvider, metadata, config, () => renderer.resetAccumulation(), options.pageLoadStart);
      if (options.maxPixelError !== void 0) {
        streamingManager.maxPixelError = options.maxPixelError;
      }
      if (options.forcedLod !== void 0 && options.forcedLod !== null) {
        const maxLod = metadata.maxLod;
        streamingManager.forcedLod = Math.max(0, Math.min(maxLod, Math.round(options.forcedLod)));
      }
      const viewer = new KilnViewer(device, canvas, context, renderer, camera, transferFunction, streamingManager, dataProvider, metadata, config, latestCreate.get(canvas) === call);
      if (options.pixelRatio !== void 0) viewer.pixelRatio = options.pixelRatio;
      if (options.sliceZoom !== void 0) viewer.sliceZoom = options.sliceZoom;
      streamingManager.clipBox = {
        min: renderer.clipMin,
        max: renderer.clipMax
      };
      streamingManager.setRangesDerivedCallback((opts) => {
        var _a3;
        if (opts.dataRange) {
          renderer.floatMin = opts.dataRange[0];
          renderer.floatMax = opts.dataRange[1];
          renderer.resetAccumulation();
        }
        if (opts.channelRanges && metadata.channelWindows) {
          for (let ch = 0; ch < opts.channelRanges.length; ch++) {
            const w = metadata.channelWindows[ch];
            if (w) setChannelWindowFromRange(renderer, ch, w, w.min, w.max);
          }
          renderer.resetAccumulation();
        }
        (_a3 = viewer.onChannelWindowsChanged) == null ? void 0 : _a3.call(viewer);
      });
      const atlasGridSize = gridSize;
      device.lost.then((info) => {
        if (info.reason === "destroyed") return;
        console.warn(`[Kiln] GPU device lost (${info.reason}): ${info.message}`);
        const next = nextSmallerAtlasGrid(atlasGridSize);
        if (next !== null) storeAtlasGridCap(next);
        viewer.dispose();
      });
      return viewer;
    }
    get mode() {
      return this.renderer.volumeRenderMode;
    }
    set mode(value) {
      this.renderer.volumeRenderMode = value;
      this.renderer.resetAccumulation();
    }
    get isoValue() {
      return this.renderer.isoValue;
    }
    set isoValue(value) {
      this.renderer.isoValue = value;
      this.renderer.resetAccumulation();
    }
    get windowCenter() {
      return this.renderer.windowCenter;
    }
    set windowCenter(value) {
      this.renderer.windowCenter = value;
      this.renderer.resetAccumulation();
    }
    get windowWidth() {
      return this.renderer.windowWidth;
    }
    set windowWidth(value) {
      this.renderer.windowWidth = value;
      this.renderer.resetAccumulation();
    }
    get floatMin() {
      return this.renderer.floatMin;
    }
    set floatMin(value) {
      this.renderer.floatMin = value;
      this.renderer.resetAccumulation();
    }
    get floatMax() {
      return this.renderer.floatMax;
    }
    set floatMax(value) {
      this.renderer.floatMax = value;
      this.renderer.resetAccumulation();
    }
    get pixelRatio() {
      return this.pixelRatio_;
    }
    set pixelRatio(value) {
      const next = Math.max(0.25, Math.min(4, value || 1));
      if (next === this.pixelRatio_) return;
      this.pixelRatio_ = next;
      this.streamingManager.pixelRatio = next;
      this.resize();
      for (const view of this.sliceViews_) view.resize();
      this.streamingManager.forceUpdate(this.camera, this.canvas);
    }
    get depthCue() {
      return this.renderer.depthCue;
    }
    set depthCue(value) {
      const next = Math.max(0, Math.min(1, value || 0));
      if (next === this.renderer.depthCue) return;
      this.renderer.depthCue = next;
      this.renderer.resetAccumulation();
      this.dirty = true;
    }
    splatDepthCue() {
      const h = this.config.normalizedSize.map((s) => s / 2);
      return depthCueFor(this.camera.position, h.map((v) => -v), h, this.renderer.depthCue);
    }
    addSliceView(canvas, plane) {
      if (this.disposed) throw new Error("The viewer has been disposed");
      const view = new SliceView(this.sliceHost(), canvas, plane);
      this.sliceViews_.push(view);
      return view;
    }
    get slicePosition() {
      const r = this.renderer;
      return [
        r.sliceX,
        r.sliceY,
        r.sliceZ
      ];
    }
    set slicePosition(p) {
      const r = this.renderer;
      const at = (a, d) => Math.min(1, Math.max(0, Number.isFinite(p[a]) ? p[a] : d));
      r.sliceX = at(0, r.sliceX);
      r.sliceY = at(1, r.sliceY);
      r.sliceZ = at(2, r.sliceZ);
    }
    get sliceZoom() {
      return this.sliceZoom_;
    }
    set sliceZoom(value) {
      this.sliceZoom_ = value === null || !Number.isFinite(value) ? null : Math.min(this.maxSliceZoom(), Math.max(1e-3, value));
      this.sliceStreamsStale = true;
      for (const view of this.sliceViews_) view.markDirty();
    }
    effectiveSliceZoom() {
      return this.sliceZoom_ ?? this.fittedSliceZoom();
    }
    fittedSliceZoom() {
      let zoom = Number.POSITIVE_INFINITY;
      for (const view of this.sliceViews_) {
        const [w, h] = view.cssSize;
        if (w >= 1 && h >= 1) {
          zoom = Math.min(zoom, fitSliceZoom(view.plane, this.config.normalizedSize, w, h));
        }
      }
      return Number.isFinite(zoom) ? zoom : 1;
    }
    maxSliceZoom() {
      const { normalizedSize: size, dimensions: dims } = this.config;
      const voxel = Math.min(size[0] / dims[0], size[1] / dims[1], size[2] / dims[2]);
      return 64 / voxel;
    }
    sliceHost() {
      if (this.sliceHost_) return this.sliceHost_;
      const viewer = this;
      this.sliceHost_ = {
        device: this.device,
        canvasFormat: this.canvasFormat,
        renderer: this.renderer,
        config: this.config,
        transferFunction: this.transferFunction,
        pipeline: createSliceViewPipeline(this.device, this.canvasFormat, this.renderer.resources.atlasSize),
        get pixelRatio() {
          return viewer.pixelRatio_;
        },
        get slicePosition() {
          return viewer.slicePosition;
        },
        get zoom() {
          return viewer.effectiveSliceZoom();
        },
        moveCursor: (p) => {
          var _a2;
          const before = this.slicePosition;
          this.slicePosition = p;
          const after = this.slicePosition;
          if (after.some((v, a) => v !== before[a])) {
            (_a2 = this.onSlicePositionChange) == null ? void 0 : _a2.call(this, after);
          }
        },
        zoomBy: (factor) => {
          const fit = this.fittedSliceZoom();
          this.sliceZoom = Math.max(fit / 8, this.effectiveSliceZoom() * factor);
        },
        layoutChanged: () => this.slicePanelsChanged(),
        detach: (view) => {
          this.sliceViews_ = this.sliceViews_.filter((v) => v !== view);
          this.slicePanelsChanged();
        }
      };
      return this.sliceHost_;
    }
    slicePanelsChanged() {
      this.sliceStreamsStale = true;
      if (this.sliceZoom_ === null) {
        for (const view of this.sliceViews_) view.markDirty();
      }
    }
    syncSlicePosition() {
      const r = this.renderer;
      const seen = this.seenSlicePosition;
      if (seen[0] === r.sliceX && seen[1] === r.sliceY && seen[2] === r.sliceZ) {
        return;
      }
      seen[0] = r.sliceX;
      seen[1] = r.sliceY;
      seen[2] = r.sliceZ;
      this.sliceStreamsStale = true;
      for (const view of this.sliceViews_) view.markDirty();
      if (r.showSliceOutlines || r.volumeRenderMode === "slice") {
        this.dirty = true;
      }
    }
    get forcedLod() {
      return this.streamingManager.forcedLod;
    }
    set forcedLod(value) {
      if (value === null) {
        this.streamingManager.forcedLod = null;
      } else {
        const maxLod = this.metadata.maxLod;
        this.streamingManager.forcedLod = Math.max(0, Math.min(maxLod, Math.round(value)));
      }
      this.streamingManager.forceUpdate(this.camera, this.canvas);
      this.dirty = true;
    }
    get finestStreamLod() {
      return this.streamingManager.getFinestStreamLod();
    }
    getState() {
      const [rx, ry, dist, tx, ty, tz] = this.camera.getOrbitState();
      return {
        mode: this.renderer.volumeRenderMode,
        windowCenter: this.renderer.windowCenter,
        windowWidth: this.renderer.windowWidth,
        densityScale: this.renderer.densityScale,
        isoValue: this.renderer.isoValue,
        forcedLod: this.streamingManager.forcedLod,
        tfPreset: this.transferFunction.preset,
        tfPoints: this.transferFunction.getOpacityPoints(),
        upAxis: this.camera.getUpAxis(),
        cam: [
          rx,
          ry,
          dist,
          tx,
          ty,
          tz
        ],
        clipMin: [
          this.renderer.clipMin[0] ?? 0,
          this.renderer.clipMin[1] ?? 0,
          this.renderer.clipMin[2] ?? 0
        ],
        clipMax: [
          this.renderer.clipMax[0] ?? 1,
          this.renderer.clipMax[1] ?? 1,
          this.renderer.clipMax[2] ?? 1
        ],
        sliceX: this.renderer.sliceX,
        sliceY: this.renderer.sliceY,
        sliceZ: this.renderer.sliceZ,
        showSliceX: this.renderer.showSliceX,
        showSliceY: this.renderer.showSliceY,
        showSliceZ: this.renderer.showSliceZ,
        sliceZoom: this.sliceZoom_,
        showSliceOutlines: this.renderer.showSliceOutlines,
        showWireframe: this.renderer.showWireframe,
        showAxis: this.renderer.showAxis
      };
    }
    dispose() {
      var _a2;
      if (this.disposed) return;
      this.disposed = true;
      for (const view of this.sliceViews_) view.dispose();
      (_a2 = this.splatLayer) == null ? void 0 : _a2.destroy();
      cancelAnimationFrame(this.rafHandle);
      clearTimeout(this.resizeTimer);
      this.resizeObserver.disconnect();
      this.renderer.resources.destroy();
      try {
        this.device.destroy();
      } catch {
      }
      this.dataProvider.dispose();
      if (canvasOwner.get(this.canvas) === this) {
        canvasOwner.delete(this.canvas);
        this.context.unconfigure();
      }
    }
    setPaused(paused) {
      this.paused = paused;
      if (!paused && !this.disposed) {
        this.dirty = true;
        cancelAnimationFrame(this.rafHandle);
        this.rafHandle = requestAnimationFrame(() => this.frame());
      }
    }
    get splats() {
      if (!this.splatLayer) {
        this.splatLayer = new SplatLayer(this.device, this.canvasFormat);
      }
      return this.splatLayer;
    }
    get splatCount() {
      var _a2;
      return ((_a2 = this.splatLayer) == null ? void 0 : _a2.gaussianCount) ?? 0;
    }
    get displayMode() {
      return this.displayMode_;
    }
    set displayMode(mode) {
      this.displayMode_ = mode;
      this.renderer.resetAccumulation();
      this.dirty = true;
    }
    get splitFraction() {
      return this.splitFraction_;
    }
    set splitFraction(v) {
      this.splitFraction_ = Math.min(1, Math.max(0, v));
      this.dirty = true;
    }
    setChannelSource(slot, channel) {
      var _a2, _b2;
      if (!((_b2 = (_a2 = this.dataProvider).setChannelSource) == null ? void 0 : _b2.call(_a2, slot, channel))) return false;
      this.streamingManager.replaceChannel(slot);
      this.dirty = true;
      return true;
    }
    setSplats(cloud) {
      this.splats.setCloud(cloud);
      this.dirty = true;
      if (perfOn && cloud) this.perfCloudSet = performance.now();
    }
    loadSplatPly(bytes) {
      const cloud = readPly(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
      this.setSplats(cloud);
      return cloud;
    }
    exportSplatPly() {
      var _a2;
      const cloud = (_a2 = this.splatLayer) == null ? void 0 : _a2.cloud;
      return cloud ? writePly(cloud) : null;
    }
    buildHost() {
      return {
        device: this.device,
        renderer: this.renderer,
        camera: this.camera,
        streaming: this.streamingManager,
        provider: this.dataProvider,
        metadata: this.metadata,
        config: this.config,
        transferFunction: this.transferFunction,
        canvas: this.canvas,
        presentView: () => this.context.getCurrentTexture().createView()
      };
    }
    async generateSplats(opts = {}) {
      var _a2;
      if (this.building) throw new Error("A splat build is already running");
      this.building = true;
      const r = this.renderer;
      const saved = {
        mode: r.volumeRenderMode,
        density: r.densityScale,
        clipMin: Float32Array.from(r.clipMin),
        clipMax: Float32Array.from(r.clipMax),
        forcedLod: this.forcedLod,
        display: this.displayMode_,
        pixelRatio: this.streamingManager.pixelRatio,
        colors: Float32Array.from(r.channelColors)
      };
      const mode = opts.renderMode ?? (saved.mode === "mip" || saved.mode === "iso" ? saved.mode : "dvr");
      const region = opts.region ?? {
        min: [
          saved.clipMin[0],
          saved.clipMin[1],
          saved.clipMin[2]
        ],
        max: [
          saved.clipMax[0],
          saved.clipMax[1],
          saved.clipMax[2]
        ]
      };
      try {
        if (r.volumeRenderMode !== mode) this.mode = mode;
        r.densityScale = mode === "mip" ? MIP_FIT_DENSITY : opts.density ?? saved.density;
        this.displayMode_ = "volume";
        this.forcedLod = null;
        this.streamingManager.pixelRatio = 1;
        const boxes = tileBoxes(chooseTiles(this.config.normalizedSize, opts.tileSplits ?? 0), region);
        const channels = [];
        if (opts.perChannel && r.numChannels > 1) {
          for (let ch = 0; ch < r.numChannels; ch++) if ((saved.colors[ch * 4 + 3] ?? 0) > 0) channels.push(ch);
        }
        if (channels.length === 0) channels.push(null);
        const targetCount = Math.ceil((opts.targetCount ?? 1e6) / (boxes.length * channels.length));
        const steps = boxes.length * channels.length;
        let step = 0;
        const built = [];
        for (const ch of channels) {
          if (ch !== null) {
            r.channelColors.fill(0);
            r.channelColors.set([
              1,
              1,
              1,
              1
            ], ch * 4);
          }
          const parts = [];
          for (const box of boxes) {
            (_a2 = opts.onTile) == null ? void 0 : _a2.call(opts, step++, steps);
            r.clipMin.set(box.train.min);
            r.clipMax.set(box.train.max);
            r.resetAccumulation();
            const extraViews = boxes.length > 1 && opts.extraViews ? framingClipBox(this.buildHost(), opts.extraViews) : opts.extraViews;
            const cloud3 = await this.buildSplats({
              ...opts,
              extraViews,
              targetCount
            });
            parts.push({
              ...cloud3,
              core: box.core
            });
          }
          const first = parts[0];
          let cloud2 = first;
          if (parts.length > 1) {
            const merged = mergeTileParams(parts, this.config.normalizedSize);
            cloud2 = cloudFromParams(merged.params, merged.count, {
              worldScale: first.worldScale,
              worldUnit: first.worldUnit
            });
          }
          r.clipMin.set(region.min);
          r.clipMax.set(region.max);
          r.resetAccumulation();
          await this.scoreSplats(cloud2, opts);
          built.push(cloud2);
        }
        const cloud = channels[0] === null ? built[0] : mergeClouds(built, channels, mode === "mip" ? "add" : "over");
        this.setSplats(cloud);
        return cloud;
      } finally {
        r.channelColors.set(saved.colors);
        r.clipMin.set(saved.clipMin);
        r.clipMax.set(saved.clipMax);
        r.densityScale = saved.density;
        if (r.volumeRenderMode !== saved.mode) this.mode = saved.mode;
        this.forcedLod = saved.forcedLod;
        this.streamingManager.pixelRatio = saved.pixelRatio;
        this.displayMode_ = saved.display;
        r.resetAccumulation();
        this.building = false;
      }
    }
    async buildSplats(opts) {
      const host = this.buildHost();
      let views = null;
      try {
        let cloud = await fitVolume(host, opts);
        this.setSplats(cloud);
        if (opts.train === false || cloud.count === 0) return cloud;
        this.setPaused(true);
        views = await captureViews(host, opts);
        cloud = await trainCloud(host, cloud, views, opts);
        this.setSplats(cloud);
        return cloud;
      } finally {
        views == null ? void 0 : views.texture.destroy();
        this.setPaused(false);
        this.dirty = true;
      }
    }
    async scoreSplats(cloud, opts) {
      var _a2;
      const host = this.buildHost();
      const nEval = cloud.count > 0 ? opts.evaluateViews ?? 0 : 0;
      const at = cloud.count > 0 ? opts.evaluateAt ?? [] : [];
      const evalOpts = {
        ...opts,
        views: nEval,
        viewSeed: 7919,
        extraViews: void 0,
        onProgress: (p) => {
          var _a3;
          return (_a3 = opts.onProgress) == null ? void 0 : _a3.call(opts, {
            ...p,
            stage: "evaluate",
            label: `Held-out ${p.label.toLowerCase()}`
          });
        }
      };
      this.setSplats(cloud);
      const params = this.splats.paramsBuffer;
      const score = async (views) => {
        try {
          const psnr = params ? await evaluateCloud(this.device, params, cloud.count, views, this.renderer.background) : void 0;
          return Number.isFinite(psnr) ? psnr : void 0;
        } finally {
          views.texture.destroy();
        }
      };
      this.setPaused(true);
      try {
        const psnr = nEval > 0 ? await score(await captureViews(host, evalOpts)) : void 0;
        const psnrAt = at.length > 0 ? await score(await captureViewsAt(host, at, evalOpts)) : void 0;
        (_a2 = opts.onProgress) == null ? void 0 : _a2.call(opts, {
          stage: "done",
          fraction: 1,
          label: `${cloud.count.toLocaleString()} Gaussians` + (psnr !== void 0 ? ` \xB7 ${psnr.toFixed(1)} dB held out` : "") + (psnrAt !== void 0 ? ` \xB7 ${psnrAt.toFixed(1)} dB at the given views` : ""),
          gaussians: cloud.count,
          psnr,
          psnrAt
        });
      } finally {
        this.setPaused(false);
        this.dirty = true;
      }
    }
    renderNow() {
      this.renderFrame();
      this.renderSlices(this.sliceViews_);
    }
    renderSlices(views) {
      if (views.length === 0) return;
      const encoder = this.device.createCommandEncoder({
        label: "slice views"
      });
      for (const view of views) view.render(encoder);
      this.device.queue.submit([
        encoder.finish()
      ]);
    }
    resize() {
      const maxDim = this.device.limits.maxTextureDimension2D;
      const r = this.pixelRatio_;
      const width = Math.max(1, Math.min(Math.round(this.canvas.clientWidth * r), maxDim));
      const height = Math.max(1, Math.min(Math.round(this.canvas.clientHeight * r), maxDim));
      if (this.renderer.width !== width || this.renderer.height !== height) {
        this.canvas.width = width;
        this.canvas.height = height;
        this.renderer.resize(width, height);
        this.renderer.prepareScale(1);
        this.renderer.prepareScale(DRAFT_SCALE);
        this.dirty = true;
      }
    }
    frame() {
      var _a2, _b2;
      if (this.disposed || canvasOwner.get(this.canvas) !== this) return;
      if (this.paused) {
        this.rafHandle = requestAnimationFrame(() => this.frame());
        return;
      }
      const now = performance.now();
      if (this.camera.version !== this.lastCameraVersion) {
        if (perfOn && now - this.lastCameraChange >= DRAFT_AFTER_MOVE_MS) {
          this.perfMove ?? (this.perfMove = now);
        }
        this.lastCameraVersion = this.camera.version;
        this.lastCameraChange = now;
        this.dirty = true;
      }
      this.syncSlicePosition();
      if (this.sliceStreamsStale) {
        this.sliceStreamsStale = false;
        this.streamingManager.setSliceViews(this.sliceViews_.flatMap((v) => v.streamView() ?? []));
      }
      this.streamingManager.update(this.camera, this.canvas);
      if (perfOn && this.displayMode_ === "splats") {
        perfSample("streaming update CPU, splats shown", performance.now() - now);
      }
      const splatVersion = ((_a2 = this.splatLayer) == null ? void 0 : _a2.version) ?? -1;
      if (splatVersion !== this.lastSplatVersion) {
        this.lastSplatVersion = splatVersion;
        this.dirty = true;
      }
      const draft = this.camera.isInteracting() || now - this.lastCameraChange < DRAFT_AFTER_MOVE_MS || this.streamingManager.isLoading;
      const scale = draft ? DRAFT_SCALE : 1;
      if (this.renderer.renderScale !== scale) {
        this.renderer.activateScale(scale);
        this.dirty = true;
      }
      this.renderer.maxAccumFrames = draft ? DRAFT_ACCUM_FRAMES : FINAL_ACCUM_FRAMES;
      this.renderer.stepScale = draft ? DRAFT_STEP_SCALE : 1;
      const volumeVisible = this.displayMode_ !== "splats";
      const needsRender = this.dirty || volumeVisible && !this.renderer.isConverged;
      const slicesNeedRender = this.sliceViews_.some((v) => v.needsRender);
      if ((needsRender || slicesNeedRender) && !this.gpuBusy) {
        let perf = null;
        if (needsRender) {
          this.dirty = false;
          (_b2 = this.onBeforeFrame) == null ? void 0 : _b2.call(this);
          perf = perfOn ? this.perfFrameStart(draft) : null;
          this.renderFrame();
          if (perf == null ? void 0 : perf.label.startsWith("splats")) {
            perfSample("splat frame encode CPU", performance.now() - perf.start);
          }
        }
        if (slicesNeedRender) {
          this.renderSlices(this.sliceViews_.filter((v) => v.needsRender));
        }
        this.gpuBusy = true;
        const idle = () => {
          this.gpuBusy = false;
          if (perf) this.perfFrameDone(perf);
        };
        this.device.queue.onSubmittedWorkDone().then(idle, idle);
      }
      this.rafHandle = requestAnimationFrame(() => this.frame());
    }
    perfFrameStart(draft) {
      var _a2;
      const r = this.renderer;
      const move = this.perfMove;
      this.perfMove = null;
      const splats = this.displayMode_ === "splats" && this.splatCount > 0;
      let cloudSet = null;
      if (splats) {
        const inputs = [
          [
            "camera",
            this.camera.version
          ],
          [
            "canvas size",
            `${this.canvas.width}\xD7${this.canvas.height}`
          ],
          [
            "cloud",
            (_a2 = this.splatLayer) == null ? void 0 : _a2.version
          ],
          [
            "channel colours",
            r.channelColors.join()
          ],
          [
            "depth cue",
            r.depthCue
          ]
        ];
        const changed = inputs.find(([name, v]) => this.perfSplatInputs.get(name) !== String(v));
        perfCount(`splat frames, new ${(changed == null ? void 0 : changed[0]) ?? "nothing (volume redraw)"}`);
        for (const [name, v] of inputs) this.perfSplatInputs.set(name, String(v));
        cloudSet = this.perfCloudSet;
        this.perfCloudSet = null;
      }
      let shown = 0;
      for (let ch = 0; ch < r.numChannels; ch++) {
        if ((r.channelColors[ch * 4 + 3] ?? 0) > 0) shown++;
      }
      return {
        start: performance.now(),
        move,
        label: splats ? `splats ${this.canvas.width}\xD7${this.canvas.height}` : `${draft ? "draft" : "final"} ${r.volumeRenderMode} \xD7${r.renderScale} ${shown}ch`,
        final: !splats && !draft,
        accumulated: r.accumulatedFrames,
        cloudSet
      };
    }
    perfFrameDone(f) {
      const now = performance.now();
      const gpu = now - f.start;
      perfSample(`${f.label} frame GPU`, gpu);
      if (f.move !== null) {
        perfSample("camera move \u2192 first frame done", now - f.move);
      }
      if (f.cloudSet !== null) {
        perfEvent(`first frame of a new splat cloud done ${ms(now - f.cloudSet)} after it was set (${ms(gpu)} GPU)`);
      }
      if (this.perfRun && (!f.final || f.accumulated === 0)) {
        perfCount("final images restarted before converging");
        perfSample("GPU spent on restarted final images", this.perfRun.gpu);
        this.perfRun = null;
      }
      if (!f.final) return;
      const run = this.perfRun ?? {
        start: f.start,
        frames: 0,
        gpu: 0
      };
      this.perfRun = run;
      run.frames++;
      run.gpu += gpu;
      if (this.renderer.isConverged) {
        perfEvent(`converged: ${run.frames} final frames, ${ms(now - run.start)} wall, ${ms(run.gpu)} GPU (${f.label}, ${this.canvas.width}\xD7${this.canvas.height})`);
        this.perfRun = null;
      }
    }
    renderFrame() {
      var _a2;
      const view = this.context.getCurrentTexture().createView();
      const mode = this.displayMode_;
      const hasSplats = (((_a2 = this.splatLayer) == null ? void 0 : _a2.gaussianCount) ?? 0) > 0;
      if (mode === "volume" || !hasSplats) {
        this.renderer.render(view, this.camera);
        return;
      }
      const bg = this.renderer.background;
      if (mode === "splats") {
        this.splats.render(view, this.camera, this.canvas.width, this.canvas.height, {
          background: bg,
          channelColors: this.renderer.channelColors,
          depthCue: this.splatDepthCue()
        });
        return;
      }
      this.renderer.render(view, this.camera);
      this.splats.render(view, this.camera, this.canvas.width, this.canvas.height, {
        background: bg,
        splitX: Math.round(this.splitFraction_ * this.canvas.width),
        clear: false,
        channelColors: this.renderer.channelColors,
        depthCue: this.splatDepthCue()
      });
    }
  }
  kilnRender = Object.freeze(Object.defineProperty({
    __proto__: null,
    CombinedProvider,
    ImarisDataProvider,
    KilnViewer,
    LocalZarrDataProvider,
    SLICE_AXIS_COLORS,
    SLICE_PLANE_AXES,
    SplatLayer,
    UnsupportedDatasetError,
    clearHandle,
    createCloud,
    getStoredHandle,
    getStoredImsHandle,
    isRemoteIms,
    isRemoteZarr,
    looksLikeImsUrl,
    mergeClouds,
    openDataset,
    preValidateLocalIms,
    preValidateLocalZarr,
    preValidateRemoteIms,
    preValidateRemoteZarr,
    probeLocalZarr,
    probeRemoteZarr,
    promptForImsFile,
    promptForZarrDirectory,
    queryReadPermission,
    readPly,
    requestPermission,
    splitByChannel,
    writePly
  }, Symbol.toStringTag, {
    value: "Module"
  }));
});
export {
  BaseZarrProvider as B,
  NetworkTracker as N,
  RollingAvg as R,
  TolerantFetchStore as T,
  UnsupportedDatasetError as U,
  __tla,
  openMultiscales as a,
  detectCompression as d,
  firstChunk as f,
  kilnRender as k,
  open as o,
  root as r,
  uint16ToFloat16 as u
};
