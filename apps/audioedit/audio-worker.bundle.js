(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb2, mod) => function __require() {
    return mod || (0, cb2[__getOwnPropNames(cb2)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to2, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to2, key) && key !== except)
          __defProp(to2, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to2;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // apps/audioedit/audio-core.js?v=6936f91e
  var require_audio_core = __commonJS({
    "apps/audioedit/audio-core.js?v=6936f91e"(exports, module) {
      (function(root, factory) {
        "use strict";
        const api = factory();
        if (typeof module === "object" && module.exports) module.exports = api;
        root.AudioEditCore = api;
      })(typeof globalThis !== "undefined" ? globalThis : exports, function() {
        "use strict";
        const LIMITS = Object.freeze({ inputBytes: 512 * 1024 ** 2, outputBytes: 384 * 1024 ** 2, seconds: 4 * 3600 });
        function checkFile(file) {
          if (!file || !Number.isSafeInteger(file.size) || file.size <= 0) throw new Error("\u7A7A\u3067\u306A\u3044\u97F3\u58F0\u30D5\u30A1\u30A4\u30EB\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
          if (file.size > LIMITS.inputBytes) throw new Error("512MiB\u4EE5\u4E0B\u306E\u97F3\u58F0\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
        }
        function selection(duration, start, end) {
          const fields = [];
          if (!Number.isFinite(start) || start < 0 || start >= duration) fields.push("start");
          if (!Number.isFinite(end) || end <= 0 || end > duration + 1e-7) fields.push("end");
          if (!fields.length && start >= end) fields.push("start", "end");
          if (!Number.isFinite(duration) || duration <= 0 || fields.length) {
            const error = new Error("\u958B\u59CB\u3068\u7D42\u4E86\u3092\u97F3\u58F0\u306E\u6642\u9593\u5185\u3067\u6307\u5B9A\u3057\u3001\u7D42\u4E86\u3092\u958B\u59CB\u3088\u308A\u5F8C\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
            error.fields = fields.length ? fields : ["start", "end"];
            throw error;
          }
          return { start, end: Math.min(end, duration) };
        }
        function bytes(size) {
          if (size < 1024) return size + " B";
          if (size < 1024 ** 2) return (size / 1024).toFixed(1) + " KiB";
          return (size / 1024 ** 2).toFixed(1) + " MiB";
        }
        function parseTime(value) {
          if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
          const text = String(value).trim();
          if (!/^\d+(?::[0-5]?\d){0,2}(?:\.\d{1,6})?$/.test(text)) return NaN;
          return text.split(":").reduce((total, part) => total * 60 + Number(part), 0);
        }
        function time(seconds) {
          if (!Number.isFinite(seconds)) return "--:--:--.---";
          const ms = Math.max(0, Math.round(seconds * 1e3));
          return [Math.floor(ms / 36e5), Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60].map((v) => String(v).padStart(2, "0")).join(":") + "." + String(ms % 1e3).padStart(3, "0");
        }
        function filename(name, range, extension) {
          const base = String(name || "\u97F3\u58F0").normalize("NFC").replace(/\.[^.]*$/, "").replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, "_").replace(/[. ]+$/g, "").slice(0, 75) || "\u97F3\u58F0";
          const stamp = (seconds) => time(seconds).replace(/[:.]/g, "");
          return base + "_" + stamp(range.start) + "-" + stamp(range.end) + "." + extension;
        }
        function parts(duration, minutes) {
          if (!Number.isFinite(duration) || duration <= 0 || !Number.isInteger(minutes) || minutes < 1 || minutes > 240)
            throw new Error("\u5206\u5272\u6642\u9593\u306F1\u301C240\u5206\u306E\u6574\u6570\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
          return Array.from({ length: Math.ceil(duration / (minutes * 60)) }, (_, i12) => ({ start: i12 * minutes * 60, end: Math.min(duration, (i12 + 1) * minutes * 60) }));
        }
        class History {
          constructor(initial) {
            this.values = [{ ...initial }];
            this.index = 0;
          }
          get current() {
            return { ...this.values[this.index] };
          }
          push(value) {
            if (value.start === this.current.start && value.end === this.current.end) return false;
            this.values.splice(this.index + 1);
            this.values.push({ ...value });
            if (this.values.length > 100) this.values.shift();
            this.index = this.values.length - 1;
            return true;
          }
          undo() {
            if (this.index > 0) this.index--;
            return this.current;
          }
          redo() {
            if (this.index < this.values.length - 1) this.index++;
            return this.current;
          }
        }
        class ByteStore {
          constructor(maximum = LIMITS.outputBytes, pageSize = 1024 ** 2) {
            this.maximum = maximum;
            this.pageSize = pageSize;
            this.pages = [];
            this.size = 0;
          }
          write({ position, data }) {
            const end = position + data.byteLength;
            if (!Number.isSafeInteger(position) || position < 0 || !Number.isSafeInteger(end) || end > this.maximum)
              throw new Error("\u51FA\u529B\u304C384MiB\u3092\u8D85\u3048\u307E\u3059\u3002\u77ED\u3044\u7BC4\u56F2\u3092\u9078\u3073\u3001\u5206\u3051\u3066\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
            let offset = 0;
            while (offset < data.byteLength) {
              const index = Math.floor((position + offset) / this.pageSize), within = (position + offset) % this.pageSize;
              if (!this.pages[index]) this.pages[index] = new Uint8Array(Math.min(this.pageSize, this.maximum - index * this.pageSize));
              const count = Math.min(data.byteLength - offset, this.pages[index].length - within);
              this.pages[index].set(data.subarray(offset, offset + count), within);
              offset += count;
            }
            this.size = Math.max(this.size, end);
          }
          blob(type) {
            const pieces = Array.from({ length: Math.ceil(this.size / this.pageSize) }, (_, index) => {
              const length = Math.min(this.pageSize, this.size - index * this.pageSize);
              return (this.pages[index] || new Uint8Array(length)).subarray(0, length);
            });
            return new Blob(pieces, { type });
          }
          clear() {
            this.pages = [];
            this.size = 0;
          }
        }
        return Object.freeze({ LIMITS, checkFile, selection, bytes, parseTime, time, filename, parts, History, ByteStore });
      });
    }
  });

  // apps/audioedit/vendor/mediabunny-1.66.1.mjs?v=19062c19
  var Bp = Object.create;
  var ud = Object.defineProperty;
  var Op = Object.getOwnPropertyDescriptor;
  var Dp = Object.getOwnPropertyNames;
  var Vp = Object.getPrototypeOf;
  var Up = Object.prototype.hasOwnProperty;
  var cd = (i12, t) => (t = Symbol[i12]) ? t : Symbol.for("Symbol." + i12);
  var ld = (i12) => {
    throw TypeError(i12);
  };
  var zp = (i12, t) => () => (t || i12((t = { exports: {} }).exports, t), t.exports);
  var Np = (i12, t, e, r) => {
    if (t && typeof t == "object" || typeof t == "function") for (let n of Dp(t)) !Up.call(i12, n) && n !== e && ud(i12, n, { get: () => t[n], enumerable: !(r = Op(t, n)) || r.enumerable });
    return i12;
  };
  var dd = (i12, t, e) => (e = i12 != null ? Bp(Vp(i12)) : {}, Np(t || !i12 || !i12.__esModule ? ud(e, "default", { value: i12, enumerable: true }) : e, i12));
  var pt = (i12, t, e) => {
    if (t != null) {
      typeof t != "object" && typeof t != "function" && ld("Object expected");
      var r, n;
      e && (r = t[cd("asyncDispose")]), r === void 0 && (r = t[cd("dispose")], e && (n = r)), typeof r != "function" && ld("Object not disposable"), n && (r = function() {
        try {
          n.call(this);
        } catch (a) {
          return Promise.reject(a);
        }
      }), i12.push([e, r, t]);
    } else e && i12.push([e]);
    return t;
  };
  var ht = (i12, t, e) => {
    var r = typeof SuppressedError == "function" ? SuppressedError : function(s, o, c, l) {
      return l = Error(c), l.name = "SuppressedError", l.error = s, l.suppressed = o, l;
    }, n = (s) => t = e ? new r(s, t, "An error was suppressed during disposal") : (e = true, s), a = (s) => {
      for (; s = i12.pop(); ) try {
        var o = s[1] && s[1].call(s[2]);
        if (s[0]) return Promise.resolve(o).then(a, (c) => (n(c), a()));
      } catch (c) {
        n(c);
      }
      if (e) throw t;
    };
    return a();
  };
  var Jl = zp(() => {
  });
  function b(i12) {
    if (!i12) throw new Error("Assertion failed.");
  }
  var Wc = Math.PI / 180;
  var es = 180 / Math.PI;
  var ti = (i12) => {
    let t = (i12 % 360 + 360) % 360;
    if (t === 0 || t === 90 || t === 180 || t === 270) return t;
    throw new Error(`Invalid rotation ${i12}.`);
  };
  var ri = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  var ts = (i12, t, e) => {
    let [r, n, , a, s] = i12, o = Math.abs(r) * t + Math.abs(a) * e, c = Math.abs(n) * t + Math.abs(s) * e;
    return ir(ir(md(-t / 2, -e / 2), i12), md(o / 2, c / 2));
  };
  var vi = (i12) => {
    let [t, e] = i12, r = Math.atan2(e, qc(i12) ? -t : t);
    return ti(ss(r * es, 90));
  };
  var qc = (i12) => {
    let [t, e, , r, n] = i12;
    return t * n - e * r < 0;
  };
  var cn = (i12) => {
    let t = i12 * Wc, e = Math.round(Math.cos(t)), r = Math.round(Math.sin(t));
    return [e, r, 0, -r, e, 0, 0, 0, 1];
  };
  var md = (i12, t) => [1, 0, 0, 0, 1, 0, i12, t, 1];
  var rs = (i12, t) => [i12, 0, 0, 0, t, 0, 0, 0, 1];
  var ir = (i12, t) => {
    let e = new Array(9);
    for (let r = 0; r < 3; r++) for (let n = 0; n < 3; n++) e[3 * r + n] = i12[3 * r] * t[n] + i12[3 * r + 1] * t[3 + n] + i12[3 * r + 2] * t[6 + n];
    return e;
  };
  var J = (i12) => i12 && i12[i12.length - 1];
  var nr = (i12) => i12 >= 0 && i12 < 2 ** 32;
  var Kc = (i12) => i12 >= -(2 ** 31) && i12 < 2 ** 31;
  var V = (i12) => {
    let t = 0;
    for (; i12.readBits(1) === 0 && t < 32; ) t++;
    if (t >= 32) throw new Error("Invalid exponential-Golomb code.");
    return 2 ** t - 1 + i12.readBits(t);
  };
  var ar = (i12) => {
    let t = V(i12);
    return t % 2 === 0 ? -(t / 2) : (t + 1) / 2;
  };
  var G = (i12) => i12.constructor === Uint8Array ? i12 : ArrayBuffer.isView(i12) ? new Uint8Array(i12.buffer, i12.byteOffset, i12.byteLength) : new Uint8Array(i12);
  var N = (i12) => i12.constructor === DataView ? i12 : ArrayBuffer.isView(i12) ? new DataView(i12.buffer, i12.byteOffset, i12.byteLength) : new DataView(i12);
  var Lp = typeof globalThis.TextEncoder < "u" ? globalThis.TextEncoder : class {
    constructor() {
      this.encoding = "utf-8";
    }
    encode(t = "") {
      let e = new Uint8Array(3 * t.length), r = 0;
      for (let n = 0; n < t.length; n++) {
        let a = t.charCodeAt(n);
        if (a < 128) e[r++] = a;
        else if (a < 2048) e[r++] = 192 | a >> 6, e[r++] = 128 | a & 63;
        else if (a < 55296 || a > 57343) e[r++] = 224 | a >> 12, e[r++] = 128 | a >> 6 & 63, e[r++] = 128 | a & 63;
        else {
          let s = n + 1 < t.length ? t.charCodeAt(n + 1) : 0;
          a < 56320 && s >= 56320 && s <= 57343 ? (a = 65536 + (a - 55296 << 10) + (s - 56320), n++, e[r++] = 240 | a >> 18, e[r++] = 128 | a >> 12 & 63, e[r++] = 128 | a >> 6 & 63, e[r++] = 128 | a & 63) : (e[r++] = 239, e[r++] = 191, e[r++] = 189);
        }
      }
      return e.slice(0, r);
    }
  };
  var ii = typeof globalThis.TextDecoder < "u" ? globalThis.TextDecoder : class {
    constructor(t = "utf-8") {
      let e = t.trim().toLowerCase();
      if (e === "utf-8" || e === "utf8" || e === "unicode-1-1-utf-8") this.encoding = "utf-8";
      else if (e === "utf-16le" || e === "utf-16") this.encoding = "utf-16le";
      else if (e === "utf-16be") this.encoding = "utf-16be";
      else throw new RangeError(`The encoding label provided ('${t}') is invalid.`);
    }
    decode(t) {
      let e = t ? G(t) : new Uint8Array(0), r = [];
      if (this.encoding === "utf-8") {
        let a = e.length >= 3 && e[0] === 239 && e[1] === 187 && e[2] === 191 ? 3 : 0;
        for (; a < e.length; ) {
          let s = e[a];
          if (s < 128) {
            r.push(s), a++;
            continue;
          }
          let o, c;
          if (s >= 194 && s < 224) o = 1, c = s & 31;
          else if (s >= 224 && s < 240) o = 2, c = s & 15;
          else if (s >= 240 && s < 245) o = 3, c = s & 7;
          else {
            r.push(65533), a++;
            continue;
          }
          let l = s === 224 ? 160 : s === 240 ? 144 : 128, u = s === 237 ? 159 : s === 244 ? 143 : 191, d = 1;
          for (; d <= o; d++) {
            let m = a + d < e.length ? e[a + d] : 0;
            if (m < l || m > u) break;
            c = c << 6 | m & 63, l = 128, u = 191;
          }
          a += d, d <= o ? r.push(65533) : c >= 65536 ? (c -= 65536, r.push(55296 | c >> 10, 56320 | c & 1023)) : r.push(c);
        }
      } else {
        let a = this.encoding === "utf-16le", s = a ? 255 : 254, o = a ? 254 : 255, c = e.length >= 2 && e[0] === s && e[1] === o ? 2 : 0;
        for (; c + 1 < e.length; ) {
          let l = a ? e[c] | e[c + 1] << 8 : e[c] << 8 | e[c + 1];
          if (c += 2, l >= 55296 && l <= 56319) {
            let u = c + 1 < e.length ? a ? e[c] | e[c + 1] << 8 : e[c] << 8 | e[c + 1] : -1;
            u >= 56320 && u <= 57343 ? (r.push(l, u), c += 2) : (r.push(65533), c + 1 === e.length && c++);
          } else l >= 56320 && l <= 57343 ? r.push(65533) : r.push(l);
        }
        c < e.length && r.push(65533);
      }
      let n = "";
      for (let a = 0; a < r.length; a += 8192) n += String.fromCharCode(...r.slice(a, a + 8192));
      return n;
    }
  };
  var ge = new ii();
  var pd = new ii("utf-8", { fatal: true });
  var Y = new Lp();
  var Ht = (i12) => {
    for (let t = 0; t < i12.length; t++) if (i12.charCodeAt(t) > 255) return false;
    return true;
  };
  var Gc = (i12) => Object.fromEntries(Object.entries(i12).map(([t, e]) => [e, t]));
  var vt = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12 };
  var bt = Gc(vt);
  var _t = { bt709: 1, smpte170m: 6, linear: 8, "iec61966-2-1": 13, pq: 16, hlg: 18 };
  var yt = Gc(_t);
  var Rt = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, "bt2020-ncl": 9 };
  var kt = Gc(Rt);
  var ln = (i12) => !!i12 && !!i12.primaries && !!i12.transfer && !!i12.matrix && i12.fullRange != null;
  var ns = (i12) => !i12 || i12.primaries == null && i12.transfer == null && i12.matrix == null && i12.fullRange == null;
  var as = { primaries: void 0, transfer: void 0, matrix: void 0, fullRange: void 0 };
  var Rr = (i12) => i12 instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && i12 instanceof SharedArrayBuffer || ArrayBuffer.isView(i12);
  var Pe = class {
    constructor() {
      this.currentPromise = Promise.resolve();
      this.pending = 0;
    }
    async acquire() {
      let t, e = new Promise((n) => {
        let a = false;
        t = () => {
          a || (n(), this.pending--, a = true);
        };
      }), r = this.currentPromise;
      return this.currentPromise = e, this.pending++, await r, t;
    }
  };
  var hd = /^[0-9a-fA-F]+$/;
  var ni = (i12) => [...i12].map((t) => t.toString(16).padStart(2, "0")).join("");
  var gd = (i12) => {
    b(i12.length % 2 === 0);
    let t = new Uint8Array(i12.length / 2);
    for (let e = 0; e < i12.length; e += 2) t[e / 2] = parseInt(i12.slice(e, e + 2), 16);
    return t;
  };
  var Qc = (i12) => (i12 = i12 >> 1 & 1431655765 | (i12 & 1431655765) << 1, i12 = i12 >> 2 & 858993459 | (i12 & 858993459) << 2, i12 = i12 >> 4 & 252645135 | (i12 & 252645135) << 4, i12 = i12 >> 8 & 16711935 | (i12 & 16711935) << 8, i12 = i12 >> 16 & 65535 | (i12 & 65535) << 16, i12 >>> 0);
  var Mr = (i12, t, e) => {
    let r = 0, n = i12.length - 1, a = -1;
    for (; r <= n; ) {
      let s = r + n >> 1, o = e(i12[s]);
      o === t ? (a = s, n = s - 1) : o < t ? r = s + 1 : n = s - 1;
    }
    return a;
  };
  var j = (i12, t, e) => {
    let r = 0, n = i12.length - 1, a = -1;
    for (; r <= n; ) {
      let s = r + (n - r + 1) / 2 | 0;
      e(i12[s]) <= t ? (a = s, r = s + 1) : n = s - 1;
    }
    return a;
  };
  var te = () => {
    let i12, t;
    return { promise: new Promise((r, n) => {
      i12 = r, t = n;
    }), resolve: i12, reject: t };
  };
  var un = (i12, t) => {
    let e = i12.indexOf(t);
    e !== -1 && i12.splice(e, 1);
  };
  var Xc = (i12, t) => {
    for (let e = i12.length - 1; e >= 0; e--) if (t(i12[e])) return i12[e];
  };
  var sr = (i12, t) => {
    for (let e = i12.length - 1; e >= 0; e--) if (t(i12[e])) return e;
    return -1;
  };
  var Z = (i12) => {
    throw new Error(`Unexpected value: ${i12}`);
  };
  var Ri = (i12, t, e) => {
    let r = i12.getUint8(t), n = i12.getUint8(t + 1), a = i12.getUint8(t + 2);
    return e ? r | n << 8 | a << 16 : r << 16 | n << 8 | a;
  };
  var Mi = (i12, t, e, r) => {
    e = e >>> 0, e = e & 16777215, r ? (i12.setUint8(t, e & 255), i12.setUint8(t + 1, e >>> 8 & 255), i12.setUint8(t + 2, e >>> 16 & 255)) : (i12.setUint8(t, e >>> 16 & 255), i12.setUint8(t + 1, e >>> 8 & 255), i12.setUint8(t + 2, e & 255));
  };
  var ne = (i12, t, e) => Math.max(t, Math.min(e, i12));
  var Sd = (i12, t, e) => i12 + (t - i12) * e;
  var $c = (i12, t) => i12 - Math.floor(i12 / t) * t;
  var ce = "und";
  var Me = (i12) => {
    let t = Math.round(i12);
    return Math.abs(i12 / t - 1) < 10 * Number.EPSILON ? t : i12;
  };
  var ss = (i12, t) => Math.round(i12 / t) * t;
  var Mt = (i12, t) => Math.round(i12 * t) / t;
  var dn = (i12, t) => Math.floor(i12 / t) * t;
  var Ad = (i12) => {
    let t = 0;
    for (; i12; ) t++, i12 >>= 1;
    return t;
  };
  var os = (i12) => {
    let t = 0;
    for (; i12 !== 0; ) i12 &= i12 - 1, t++;
    return t;
  };
  var Hp = /^[a-z]{3}$/;
  var Fr = (i12) => Hp.test(i12);
  var or = 1e6 * (1 + Number.EPSILON);
  var xd = (i12, t) => {
    let e = i12 < 0 ? -1 : 1;
    i12 = Math.abs(i12);
    let r = 0, n = 1, a = 1, s = 0, o = i12;
    for (; ; ) {
      let c = Math.floor(o), l = c * a + r, u = c * s + n;
      if (u > t) return { num: e * a, den: s };
      if (r = a, n = s, a = l, s = u, o = 1 / (o - c), !isFinite(o)) break;
    }
    return { num: e * a, den: s };
  };
  var Vc = null;
  var Je = () => Vc !== null ? Vc : Vc = !!(typeof navigator < "u" && (navigator.vendor?.match(/apple/i) || /AppleWebKit/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent) || /\b(iPad|iPhone|iPod)\b/.test(navigator.userAgent)));
  var zc = null;
  var Fi = () => zc !== null ? zc : zc = !!(typeof navigator < "u" && (navigator.vendor?.includes("Google Inc") || /Chrome/.test(navigator.userAgent)));
  var Nc = null;
  var Cd = () => {
    if (Nc !== null) return Nc;
    if (typeof navigator > "u") return null;
    let i12 = /\bChrome\/(\d+)/.exec(navigator.userAgent);
    return i12 ? Nc = Number(i12[1]) : null;
  };
  var Wp = (async () => {
  })().constructor;
  var R = (i12) => i12 instanceof Wp || i12 instanceof Promise ? true : typeof i12?.then == "function";
  var Bi = (i12, t) => i12 !== -1 ? i12 : t;
  var ls = (i12, t, e, r) => i12 <= r && e <= t;
  var qt = function* (i12) {
    for (let t in i12) {
      let e = i12[t];
      e !== void 0 && (yield { key: t, value: e });
    }
  };
  var Oi = (i12) => {
    let t;
    try {
      t = atob(i12);
    } catch {
      throw new Error("Invalid base64 string.");
    }
    let e = new Uint8Array(t.length);
    for (let r = 0; r < t.length; r++) e[r] = t.charCodeAt(r);
    return e;
  };
  var us = (i12, t) => {
    if (i12.length !== t.length) return false;
    for (let e = 0; e < i12.length; e++) if (i12[e] !== t[e]) return false;
    return true;
  };
  var fn = () => {
    Symbol.dispose ??= Symbol("Symbol.dispose");
  };
  var Ee = (i12) => typeof i12 == "number" && !Number.isNaN(i12);
  var Ie = (i12, t) => {
    if (/^(?:[a-z][a-z0-9+.-]*:\/\/|(?:data|blob):)/i.test(t)) return t;
    if (i12.includes("://")) {
      let l = i12.search(/[?#]/);
      l !== -1 && (i12 = i12.slice(0, l));
    }
    let e = t.search(/[?#]/), r = e === -1 ? "" : t.slice(e);
    e !== -1 && (t = t.slice(0, e));
    let n;
    if (t === "") n = i12;
    else if (t.startsWith("/")) {
      let l = i12.indexOf("://");
      if (l === -1) n = t;
      else if (t.startsWith("//")) n = i12.slice(0, l + 1) + t;
      else {
        let u = i12.indexOf("/", l + 3);
        u === -1 ? n = i12 + t : n = i12.slice(0, u) + t;
      }
    } else {
      let l = i12.indexOf("://"), u = i12.lastIndexOf("/");
      l !== -1 && u === l + 2 ? n = i12 + "/" + t : u === -1 ? n = t : n = i12.slice(0, u + 1) + t;
    }
    let a = "", s = n.indexOf("://");
    if (s !== -1) {
      let l = n.indexOf("/", s + 3);
      l !== -1 && (a = n.slice(0, l), n = n.slice(l));
    }
    let o = n.split("/"), c = [];
    for (let l of o) l === ".." ? c.length === 0 || c[c.length - 1] === ".." ? c.push("..") : (c.length !== 1 || c[0] !== "") && c.pop() : l !== "." && c.push(l);
    return a + c.join("/") + r;
  };
  var _d = (i12, t) => {
    let e = i12.indexOf("#"), r = e === -1 ? i12 : i12.slice(0, e), n = r.indexOf("?");
    return n === -1 ? null : new URLSearchParams(r.slice(n + 1)).get(t);
  };
  var Di = (i12, t) => {
    let e = 0;
    for (let r = 0; r < i12.length; r++) t(i12[r]) && e++;
    return e;
  };
  var ai = (i12, t) => {
    let e = -1, r = 1 / 0;
    for (let n = 0; n < i12.length; n++) {
      let a = t(i12[n]);
      (e === -1 || a < r) && (r = a, e = n);
    }
    return e;
  };
  var Br = (i12) => {
    b(Number.isInteger(i12.num)), b(Number.isInteger(i12.den)), b(i12.den !== 0);
    let t = Math.abs(i12.num), e = Math.abs(i12.den);
    for (; e !== 0; ) {
      let n = t % e;
      t = e, e = n;
    }
    let r = t || 1;
    return { num: i12.num / r, den: i12.den / r };
  };
  var Or = (i12) => new Promise((t) => setTimeout(t, i12));
  var Ft = (i12) => Array.isArray(i12) ? i12 : [i12];
  var gt = class {
    constructor() {
      this._listeners = /* @__PURE__ */ new Map();
    }
    on(t, e, r) {
      this._listeners.has(t) || this._listeners.set(t, /* @__PURE__ */ new Set());
      let n = { fn: e, once: r?.once ?? false };
      return this._listeners.get(t).add(n), () => {
        this._listeners.get(t)?.delete(n);
      };
    }
    _emit(...t) {
      let [e, r] = t, n = this._listeners.get(e);
      if (n) {
        for (let a of [...n]) if (n.has(a)) {
          a.once && n.delete(a);
          try {
            a.fn(r);
          } catch (s) {
            console.error(s);
          }
        }
      }
    }
  };
  var ds = (i12) => i12 !== null && typeof i12 == "object" && Object.getPrototypeOf(i12) === Object.prototype && Object.values(i12).every((t) => typeof t == "string");
  var pn = (i12, t = 0, e = 1) => {
    let r = /* @__PURE__ */ new Date(0);
    return r.setUTCFullYear(i12, t, e), r;
  };
  var Gp = /^(\d{4})(?:-(\d{2})(?:-(\d{2})(?:[T ](\d{2})(?::(\d{2})(?::(\d{2})(?:\.(\d+))?)?)?)?)?)?(?:Z|([+-])(\d{2})(?::?(\d{2}))?)?$/;
  var Kt = (i12) => {
    let t = Gp.exec(i12);
    if (!t) return null;
    let [, e, r = "01", n = "01", a = "00", s = "00", o = "00", c = "", l = "+", u = "00", d = "00"] = t, m = `${e}-${r}-${n}T${a}:${s}:${o}`, f = /* @__PURE__ */ new Date(`${m}.${c.padEnd(3, "0").slice(0, 3)}Z`);
    if (Number.isNaN(f.getTime()) || !f.toISOString().startsWith(m) || Number(u) > 23 || Number(d) > 59) return null;
    let p = (l === "-" ? -1 : 1) * (60 * Number(u) + Number(d));
    return f.setTime(f.getTime() - 6e4 * p), f;
  };
  var Vd = ((n) => (n[n.Silent = 0] = "Silent", n[n.Errors = 1] = "Errors", n[n.Warnings = 2] = "Warnings", n[n.Info = 3] = "Info", n))(Vd || {});
  var nt = class nt2 {
    constructor() {
    }
    static get level() {
      return nt2._level;
    }
    static set level(t) {
      if (t !== 0 && t !== 1 && t !== 2 && t !== 3) throw new TypeError("Invalid log level. Use one of the values of the LogLevel enum.");
      nt2._level = t;
    }
    static get _emitter() {
      return nt2._emitterInstance ??= new gt();
    }
    static on(t, e, r) {
      return nt2._emitter.on(t, e, r);
    }
    static _error(...t) {
      nt2._emitter._emit("error", t), nt2._level >= 1 && console.error(...t);
    }
    static _warn(...t) {
      nt2._emitter._emit("warn", t), nt2._level >= 2 && console.warn(...t);
    }
    static _info(...t) {
      nt2._emitter._emit("info", t), nt2._level >= 3 && console.info(...t);
    }
  };
  nt._level = 3, nt._emitterInstance = null;
  var O = nt;
  var Bt = class {
    constructor(t, e) {
      this.data = t;
      this.mimeType = e;
      if (!(t instanceof Uint8Array)) throw new TypeError("data must be a Uint8Array.");
      if (typeof e != "string") throw new TypeError("mimeType must be a string.");
    }
  };
  var si = class {
    constructor(t, e, r, n) {
      this.data = t;
      this.mimeType = e;
      this.name = r;
      this.description = n;
      if (!(t instanceof Uint8Array)) throw new TypeError("data must be a Uint8Array.");
      if (e !== void 0 && typeof e != "string") throw new TypeError("mimeType, when provided, must be a string.");
      if (r !== void 0 && typeof r != "string") throw new TypeError("name, when provided, must be a string.");
      if (n !== void 0 && typeof n != "string") throw new TypeError("description, when provided, must be a string.");
    }
  };
  var ra = (i12) => {
    if (!i12 || typeof i12 != "object") throw new TypeError("tags must be an object.");
    if (i12.title !== void 0 && typeof i12.title != "string") throw new TypeError("tags.title, when provided, must be a string.");
    if (i12.description !== void 0 && typeof i12.description != "string") throw new TypeError("tags.description, when provided, must be a string.");
    if (i12.artist !== void 0 && typeof i12.artist != "string") throw new TypeError("tags.artist, when provided, must be a string.");
    if (i12.album !== void 0 && typeof i12.album != "string") throw new TypeError("tags.album, when provided, must be a string.");
    if (i12.albumArtist !== void 0 && typeof i12.albumArtist != "string") throw new TypeError("tags.albumArtist, when provided, must be a string.");
    if (i12.trackNumber !== void 0 && (!Number.isInteger(i12.trackNumber) || i12.trackNumber <= 0)) throw new TypeError("tags.trackNumber, when provided, must be a positive integer.");
    if (i12.tracksTotal !== void 0 && (!Number.isInteger(i12.tracksTotal) || i12.tracksTotal <= 0)) throw new TypeError("tags.tracksTotal, when provided, must be a positive integer.");
    if (i12.discNumber !== void 0 && (!Number.isInteger(i12.discNumber) || i12.discNumber <= 0)) throw new TypeError("tags.discNumber, when provided, must be a positive integer.");
    if (i12.discsTotal !== void 0 && (!Number.isInteger(i12.discsTotal) || i12.discsTotal <= 0)) throw new TypeError("tags.discsTotal, when provided, must be a positive integer.");
    if (i12.genre !== void 0 && typeof i12.genre != "string") throw new TypeError("tags.genre, when provided, must be a string.");
    if (i12.date !== void 0 && (!(i12.date instanceof Date) || Number.isNaN(i12.date.getTime()))) throw new TypeError("tags.date, when provided, must be a valid Date.");
    if (i12.creationTime !== void 0 && i12.creationTime !== null && (!(i12.creationTime instanceof Date) || Number.isNaN(i12.creationTime.getTime()))) throw new TypeError("tags.creationTime, when provided, must be a valid Date or null.");
    if (i12.beatsPerMinute !== void 0 && (!Number.isInteger(i12.beatsPerMinute) || i12.beatsPerMinute <= 0)) throw new TypeError("tags.beatsPerMinute, when provided, must be a positive integer.");
    if (i12.lyrics !== void 0 && typeof i12.lyrics != "string") throw new TypeError("tags.lyrics, when provided, must be a string.");
    if (i12.images !== void 0) {
      if (!Array.isArray(i12.images)) throw new TypeError("tags.images, when provided, must be an array.");
      for (let t of i12.images) {
        if (!t || typeof t != "object") throw new TypeError("Each image in tags.images must be an object.");
        if (!(t.data instanceof Uint8Array)) throw new TypeError("Each image.data must be a Uint8Array.");
        if (typeof t.mimeType != "string") throw new TypeError("Each image.mimeType must be a string.");
        if (!["coverFront", "coverBack", "unknown"].includes(t.kind)) throw new TypeError("Each image.kind must be 'coverFront', 'coverBack', or 'unknown'.");
        if (t.name !== void 0 && typeof t.name != "string") throw new TypeError("Each image.name, when provided, must be a string.");
        if (t.description !== void 0 && typeof t.description != "string") throw new TypeError("Each image.description, when provided, must be a string.");
      }
    }
    if (i12.comment !== void 0 && typeof i12.comment != "string") throw new TypeError("tags.comment, when provided, must be a string.");
    if (i12.raw !== void 0) {
      if (!i12.raw || typeof i12.raw != "object") throw new TypeError("tags.raw, when provided, must be an object.");
      for (let t of Object.values(i12.raw)) if (t !== null && typeof t != "string" && !(Array.isArray(t) && t.every((e) => typeof e == "string")) && !(t instanceof Uint8Array) && !(Array.isArray(t) && t.every((e) => e instanceof Uint8Array)) && !(t instanceof Bt) && !(t instanceof si) && !ds(t)) throw new TypeError("Each value in tags.raw must be a string, string array, Uint8Array, Uint8Array array, RichImageData, AttachedFile, Record<string, string>, or null.");
    }
  };
  var Dr = (i12) => i12.title === void 0 && i12.description === void 0 && i12.artist === void 0 && i12.album === void 0 && i12.albumArtist === void 0 && i12.trackNumber === void 0 && i12.tracksTotal === void 0 && i12.discNumber === void 0 && i12.discsTotal === void 0 && i12.genre === void 0 && i12.beatsPerMinute === void 0 && i12.date === void 0 && i12.lyrics === void 0 && (!i12.images || i12.images.length === 0) && i12.comment === void 0 && (i12.raw === void 0 || Object.keys(i12.raw).length === 0);
  var De = { default: true, primary: true, forced: false, original: false, commentary: false, hearingImpaired: false, visuallyImpaired: false };
  var Ud = (i12) => {
    if (!i12 || typeof i12 != "object") throw new TypeError("disposition must be an object.");
    if (i12.default !== void 0 && typeof i12.default != "boolean") throw new TypeError("disposition.default must be a boolean.");
    if (i12.primary !== void 0 && typeof i12.primary != "boolean") throw new TypeError("disposition.primary must be a boolean.");
    if (i12.forced !== void 0 && typeof i12.forced != "boolean") throw new TypeError("disposition.forced must be a boolean.");
    if (i12.original !== void 0 && typeof i12.original != "boolean") throw new TypeError("disposition.original must be a boolean.");
    if (i12.commentary !== void 0 && typeof i12.commentary != "boolean") throw new TypeError("disposition.commentary must be a boolean.");
    if (i12.hearingImpaired !== void 0 && typeof i12.hearingImpaired != "boolean") throw new TypeError("disposition.hearingImpaired must be a boolean.");
    if (i12.visuallyImpaired !== void 0 && typeof i12.visuallyImpaired != "boolean") throw new TypeError("disposition.visuallyImpaired must be a boolean.");
  };
  var K = class i {
    constructor(t) {
      this.bytes = t;
      this.pos = 0;
    }
    seekToByte(t) {
      this.pos = 8 * t;
    }
    readBit() {
      let t = Math.floor(this.pos / 8), e = this.bytes[t] ?? 0, r = 7 - (this.pos & 7), n = (e & 1 << r) >> r;
      return this.pos++, n;
    }
    readBits(t) {
      if (t === 1) return this.readBit();
      let e = 0;
      for (let r = 0; r < t; r++) e = 2 * e + this.readBit();
      return e;
    }
    writeBits(t, e) {
      let r = this.pos + t;
      for (let n = this.pos; n < r; n++) {
        let a = Math.floor(n / 8), s = this.bytes[a], o = 7 - (n & 7), c = Math.floor(e / 2 ** (r - n - 1)) & 1;
        s &= ~(1 << o), s |= c << o, this.bytes[a] = s;
      }
      this.pos = r;
    }
    copyBits(t, e) {
      let r = 0;
      for (r; r < t - 7; r += 8) this.writeBits(8, e.readBits(8));
      let n = t - r;
      n > 0 && this.writeBits(n, e.readBits(n));
    }
    readAlignedByte() {
      if (this.pos % 8 !== 0) throw new Error("Bitstream is not byte-aligned.");
      let t = this.pos / 8, e = this.bytes[t] ?? 0;
      return this.pos += 8, e;
    }
    skipBits(t) {
      this.pos += t;
    }
    getBitsLeft() {
      return this.bytes.length * 8 - this.pos;
    }
    clone() {
      let t = new i(this.bytes);
      return t.pos = this.pos, t;
    }
  };
  var Qe = [96e3, 88200, 64e3, 48e3, 44100, 32e3, 24e3, 22050, 16e3, 12e3, 11025, 8e3, 7350];
  var cr = [-1, 1, 2, 3, 4, 5, 6, 8];
  var Qp = [1, 2, 3, 4, 6, 7, 17, 19, 20, 21, 22];
  var Tt = (i12) => {
    if (!i12 || i12.byteLength < 2) throw new TypeError("AAC description must be at least 2 bytes long.");
    let t = new K(i12), e = el(t), { frequencyIndex: r, sampleRate: n } = tl(t), a = t.readBits(4), s = null;
    a >= 1 && a <= 7 && (s = cr[a]);
    let o = e, c = false, l = n;
    (e === 5 || e === 29) && (c = e === 29, l = tl(t).sampleRate, o = el(t), o === 22 && t.skipBits(4));
    let u = 1024, d = null;
    if (Qp.includes(o) && (u = t.readBits(1) ? 960 : 1024, a === 0 && (t.readBits(1) && t.skipBits(14), t.skipBits(1), d = Wd(t), s = Vr(d))), e !== 5 && e !== 29) for (; t.getBitsLeft() > 15; ) {
      let m = t.pos;
      if (t.readBits(11) !== 695) {
        t.pos = m + 1;
        continue;
      }
      el(t) === 5 && t.readBits(1) && (l = tl(t).sampleRate, t.getBitsLeft() > 11 && t.readBits(11) === 1352 && (c = !!t.readBits(1)));
      break;
    }
    return s !== null && s > 1 && (c = false), { objectType: e, coreObjectType: o, frequencyIndex: r, channelConfiguration: a, coreSampleRate: n, outputSampleRate: l, outputNumberOfChannels: c && s === 1 ? 2 : s, frameLength: u, programConfigElement: d };
  };
  var el = (i12) => {
    let t = i12.readBits(5);
    return t === 31 ? 32 + i12.readBits(6) : t;
  };
  var tl = (i12) => {
    let t = i12.readBits(4);
    return t === 15 ? { frequencyIndex: t, sampleRate: i12.readBits(24) } : { frequencyIndex: t, sampleRate: t < Qe.length ? Qe[t] : null };
  };
  var oi = (i12) => {
    let t = i12.objectType === 5 || i12.objectType === 29, e = i12.objectType === 29, r = t ? i12.outputSampleRate / 2 : i12.outputSampleRate, n = e ? 1 : i12.outputNumberOfChannels, a = i12.programConfigElement ? 0 : cr.indexOf(n);
    if (a === -1) throw new TypeError(`Unsupported number of channels: ${i12.outputNumberOfChannels}`);
    let s = 16;
    i12.objectType >= 32 && (s += 6), rl(r) === 15 && (s += 24), t && (s += 9, rl(i12.outputSampleRate) === 15 && (s += 24));
    let o = Math.ceil(s / 8) + (i12.programConfigElement ? Ld(i12.programConfigElement) : 0), c = new Uint8Array(o), l = new K(c);
    return zd(l, i12.objectType), Nd(l, r), l.writeBits(4, a), t && (Nd(l, i12.outputSampleRate), zd(l, 2)), l.writeBits(3, 0), i12.programConfigElement && Hd(l, i12.programConfigElement), c.subarray(0, Math.ceil(l.pos / 8));
  };
  var zd = (i12, t) => {
    t < 32 ? i12.writeBits(5, t) : (i12.writeBits(5, 31), i12.writeBits(6, t - 32));
  };
  var Nd = (i12, t) => {
    let e = rl(t);
    i12.writeBits(4, e), e === 15 && i12.writeBits(24, t);
  };
  var rl = (i12) => {
    let t = Qe.indexOf(i12);
    return t === -1 ? 15 : t;
  };
  var Ld = (i12) => 64 + i12.comment.byteLength;
  var Hd = (i12, t) => {
    i12.writeBits(4, t.elementInstanceTag), i12.writeBits(2, t.objectType), i12.writeBits(4, t.samplingFrequencyIndex), i12.writeBits(4, t.frontElements.length), i12.writeBits(4, t.sideElements.length), i12.writeBits(4, t.backElements.length), i12.writeBits(2, t.lfeElementTags.length), i12.writeBits(3, t.assocDataElementTags.length), i12.writeBits(4, t.ccElements.length), i12.writeBits(1, +(t.monoMixdownElementNumber !== null)), t.monoMixdownElementNumber !== null && i12.writeBits(4, t.monoMixdownElementNumber), i12.writeBits(1, +(t.stereoMixdownElementNumber !== null)), t.stereoMixdownElementNumber !== null && i12.writeBits(4, t.stereoMixdownElementNumber), i12.writeBits(1, +(t.matrixMixdown !== null)), t.matrixMixdown && (i12.writeBits(2, t.matrixMixdown.index), i12.writeBits(1, +t.matrixMixdown.pseudoSurroundEnabled));
    for (let e of [...t.frontElements, ...t.sideElements, ...t.backElements]) i12.writeBits(1, +e.isCpe), i12.writeBits(4, e.tagSelect);
    for (let e of [...t.lfeElementTags, ...t.assocDataElementTags]) i12.writeBits(4, e);
    for (let e of t.ccElements) i12.writeBits(1, +e.isIndependentlySwitched), i12.writeBits(4, e.tagSelect);
    i12.pos = 8 * Math.ceil(i12.pos / 8), i12.writeBits(8, t.comment.byteLength), i12.bytes.set(t.comment, i12.pos / 8), i12.pos += 8 * t.comment.byteLength;
  };
  var lr = (i12) => {
    let t = new K(i12);
    if (t.readBits(3) !== 5) return null;
    let e = Wd(t), r = t.pos / 8;
    if (r > i12.byteLength) throw new Error("Invalid ADTS frame: its program config element extends past the end of the frame.");
    return { programConfigElement: e, size: r };
  };
  var Wd = (i12) => {
    let t = i12.readBits(4), e = i12.readBits(2), r = i12.readBits(4), n = i12.readBits(4), a = i12.readBits(4), s = i12.readBits(4), o = i12.readBits(2), c = i12.readBits(3), l = i12.readBits(4), u = i12.readBits(1) ? i12.readBits(4) : null, d = i12.readBits(1) ? i12.readBits(4) : null, m = i12.readBits(1) ? { index: i12.readBits(2), pseudoSurroundEnabled: !!i12.readBits(1) } : null, f = (A) => Array.from({ length: A }, () => ({ isCpe: !!i12.readBits(1), tagSelect: i12.readBits(4) })), p = f(n), g = f(a), h = f(s), y = Array.from({ length: o }, () => i12.readBits(4)), k = Array.from({ length: c }, () => i12.readBits(4)), T = Array.from({ length: l }, () => ({ isIndependentlySwitched: !!i12.readBits(1), tagSelect: i12.readBits(4) }));
    i12.pos = 8 * Math.ceil(i12.pos / 8);
    let S = i12.readBits(8), w = i12.bytes.slice(i12.pos / 8, i12.pos / 8 + S);
    return i12.pos += 8 * S, { elementInstanceTag: t, objectType: e, samplingFrequencyIndex: r, frontElements: p, sideElements: g, backElements: h, lfeElementTags: y, assocDataElementTags: k, ccElements: T, monoMixdownElementNumber: u, stereoMixdownElementNumber: d, matrixMixdown: m, comment: w };
  };
  var Vr = (i12) => [...i12.frontElements, ...i12.sideElements, ...i12.backElements].reduce((e, r) => e + (r.isCpe ? 2 : 1), i12.lfeElementTags.length);
  var il = [44100, 48e3, 32e3];
  var ps = [-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, -1, -1, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384, -1, -1, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, -1, -1, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, -1, -1, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256, -1];
  var Ur = 1483304551;
  var ci = 1231971951;
  var qd = 1447187017;
  var hs = (i12, t, e, r, n) => t === 0 ? 0 : t === 1 ? Math.floor(144 * e / (r << i12)) + n : t === 2 ? Math.floor(144 * e / r) + n : (Math.floor(12 * e / r) + n) * 4;
  var Kd = (i12, t, e, r) => t === 0 ? 0 : t === 1 ? 144 * e / (r << i12) : t === 2 ? 144 * e / r : 12 * e / r * 4;
  var li = (i12, t) => i12 === 3 ? t === 3 ? 21 : 36 : t === 3 ? 13 : 21;
  var ur = (i12, t) => {
    let e = i12 >>> 24, r = i12 >>> 16 & 255, n = i12 >>> 8 & 255, a = i12 & 255;
    if (e !== 255 && r !== 255 && n !== 255 && a !== 255) return { header: null, bytesAdvanced: 4 };
    if (e !== 255) return { header: null, bytesAdvanced: 1 };
    if ((r & 224) !== 224) return { header: null, bytesAdvanced: 1 };
    let s = 0, o = 0;
    r & 16 ? s = r & 8 ? 0 : 1 : (s = 1, o = 1);
    let c = r >> 3 & 3, l = r >> 1 & 3, u = n >> 4 & 15, d = n >> 2 & 3;
    if (c === 1 || d === 3) return { header: null, bytesAdvanced: 1 };
    let m = n >> 1 & 1, f = a >> 6 & 3, p = a >> 4 & 3, g = a >> 3 & 1, h = a >> 2 & 1, y = a & 3, k = ps[s * 16 * 4 + l * 16 + u];
    if (k === -1) return { header: null, bytesAdvanced: 1 };
    let T = k * 1e3, S = il[d] >> s + o, w = hs(s, l, T, S, m);
    if (t !== null && t < w) return { header: null, bytesAdvanced: 1 };
    let A;
    return c === 3 ? A = l === 3 ? 384 : 1152 : l === 3 ? A = 384 : l === 2 ? A = 1152 : A = 576, { header: { totalSize: w, mpegVersionId: c, lowSamplingFrequency: s, layer: l, bitrate: T, frequencyIndex: d, sampleRate: S, channel: f, modeExtension: p, copyright: g, original: h, emphasis: y, audioSamplesInFrame: A }, bytesAdvanced: 1 };
  };
  var Gd = (i12) => {
    let t = 127, e = 0, r = i12;
    for (; (t ^ 2147483647) !== 0; ) e = r & ~t, e <<= 1, e |= r & t, t = (t + 1 << 8) - 1, r = e;
    return e;
  };
  var ia = (i12) => {
    let t = 2130706432, e = 0;
    for (; t !== 0; ) e >>= 1, e |= i12 & t, t >>= 8;
    return e;
  };
  var ui = (i12) => i12 === 3 ? 1 : 2;
  var Ui = [48e3, 44100, 32e3];
  var nl = [24e3, 22050, 16e3];
  var jp = "1.66.1";
  var zr = `Mediabunny v${jp}`;
  var di = function* (i12) {
    let t = 0, e = -1;
    for (; t < i12.length - 2; ) {
      let r = i12.indexOf(0, t);
      if (r === -1 || r >= i12.length - 2) break;
      t = r;
      let n = 0;
      if (t + 3 < i12.length && i12[t + 1] === 0 && i12[t + 2] === 0 && i12[t + 3] === 1 ? n = 4 : i12[t + 1] === 0 && i12[t + 2] === 1 && (n = 3), n === 0) {
        t++;
        continue;
      }
      e !== -1 && t > e && (yield { offset: e, length: t - e }), e = t + n, t = e;
    }
    e !== -1 && e < i12.length && (yield { offset: e, length: i12.length - e });
  };
  var bs = function* (i12, t) {
    let e = 0, r = new DataView(i12.buffer, i12.byteOffset, i12.byteLength);
    for (; e + t <= i12.length; ) {
      let n;
      t === 1 ? n = r.getUint8(e) : t === 2 ? n = r.getUint16(e, false) : t === 3 ? n = Ri(r, e, false) : (b(t === 4), n = r.getUint32(e, false)), e += t, yield { offset: e, length: n }, e += n;
    }
  };
  var sl = (i12, t) => {
    if (t.description) {
      let n = (G(t.description)[4] & 3) + 1;
      return bs(i12, n);
    } else return di(i12);
  };
  var dr = (i12) => i12 & 31;
  var ys = (i12) => {
    let t = new Uint8Array(i12.length), e = i12.length, r = 0;
    for (let n = 0; n < e; n++) n + 2 < e && i12[n] === 0 && i12[n + 1] === 0 && i12[n + 2] === 3 ? (t[r++] = 0, t[r++] = 0, n += 2) : t[r++] = i12[n];
    return t.subarray(0, r);
  };
  var al = new Uint8Array([0, 0, 0, 1]);
  var ks = (i12, t) => {
    let e = i12.reduce((a, s) => a + t + s.byteLength, 0), r = new Uint8Array(e), n = 0;
    for (let a of i12) {
      let s = new DataView(r.buffer, r.byteOffset, r.byteLength);
      switch (t) {
        case 1:
          s.setUint8(n, a.byteLength);
          break;
        case 2:
          s.setUint16(n, a.byteLength, false);
          break;
        case 3:
          Mi(s, n, a.byteLength, false);
          break;
        case 4:
          s.setUint32(n, a.byteLength, false);
          break;
      }
      n += t, r.set(a, n), n += a.byteLength;
    }
    return r;
  };
  var mr = (i12) => {
    try {
      let t = [], e = [], r = [];
      for (let o of di(i12)) {
        let c = i12.subarray(o.offset, o.offset + o.length), l = dr(c[0]);
        l === 7 && t.length < 31 ? t.push(c) : l === 8 && e.length < 255 ? e.push(c) : l === 13 && r.length < 255 && r.push(c);
      }
      if (t.length === 0 || e.length === 0) return null;
      let n = t[0], a = Gt(n);
      if (!a) return null;
      let s = ol(a.profileIdc);
      return { configurationVersion: 1, avcProfileIndication: a.profileIdc, profileCompatibility: a.constraintFlags, avcLevelIndication: a.levelIdc, lengthSizeMinusOne: 3, sequenceParameterSets: t, pictureParameterSets: e, chromaFormat: s ? a.chromaFormatIdc : null, bitDepthLumaMinus8: s ? a.bitDepthLumaMinus8 : null, bitDepthChromaMinus8: s ? a.bitDepthChromaMinus8 : null, sequenceParameterSetExt: s ? r : null };
    } catch (t) {
      return O._error("Error building AVC Decoder Configuration Record:", t), null;
    }
  };
  var hn = (i12) => {
    let t = [];
    t.push(i12.configurationVersion), t.push(i12.avcProfileIndication), t.push(i12.profileCompatibility), t.push(i12.avcLevelIndication), t.push(252 | i12.lengthSizeMinusOne & 3), t.push(224 | i12.sequenceParameterSets.length & 31);
    for (let e of i12.sequenceParameterSets) {
      let r = e.byteLength;
      t.push(r >> 8), t.push(r & 255);
      for (let n = 0; n < r; n++) t.push(e[n]);
    }
    t.push(i12.pictureParameterSets.length);
    for (let e of i12.pictureParameterSets) {
      let r = e.byteLength;
      t.push(r >> 8), t.push(r & 255);
      for (let n = 0; n < r; n++) t.push(e[n]);
    }
    if (ol(i12.avcProfileIndication) && i12.chromaFormat !== null) {
      b(i12.bitDepthLumaMinus8 !== null), b(i12.bitDepthChromaMinus8 !== null), b(i12.sequenceParameterSetExt !== null), t.push(252 | i12.chromaFormat & 3), t.push(248 | i12.bitDepthLumaMinus8 & 7), t.push(248 | i12.bitDepthChromaMinus8 & 7), t.push(i12.sequenceParameterSetExt.length);
      for (let e of i12.sequenceParameterSetExt) {
        let r = e.byteLength;
        t.push(r >> 8), t.push(r & 255);
        for (let n = 0; n < r; n++) t.push(e[n]);
      }
    }
    return new Uint8Array(t);
  };
  var fr = (i12) => {
    try {
      let t = N(i12), e = 0, r = t.getUint8(e++), n = t.getUint8(e++), a = t.getUint8(e++), s = t.getUint8(e++), o = t.getUint8(e++) & 3, c = t.getUint8(e++) & 31, l = [];
      for (let f = 0; f < c; f++) {
        let p = t.getUint16(e, false);
        e += 2, l.push(i12.subarray(e, e + p)), e += p;
      }
      let u = t.getUint8(e++), d = [];
      for (let f = 0; f < u; f++) {
        let p = t.getUint16(e, false);
        e += 2, d.push(i12.subarray(e, e + p)), e += p;
      }
      let m = { configurationVersion: r, avcProfileIndication: n, profileCompatibility: a, avcLevelIndication: s, lengthSizeMinusOne: o, sequenceParameterSets: l, pictureParameterSets: d, chromaFormat: null, bitDepthLumaMinus8: null, bitDepthChromaMinus8: null, sequenceParameterSetExt: null };
      if (ol(n) && e + 4 <= i12.length) {
        let f = t.getUint8(e++) & 3, p = t.getUint8(e++) & 7, g = t.getUint8(e++) & 7, h = t.getUint8(e++);
        m.chromaFormat = f, m.bitDepthLumaMinus8 = p, m.bitDepthChromaMinus8 = g;
        let y = [];
        for (let k = 0; k < h; k++) {
          let T = t.getUint16(e, false);
          e += 2, y.push(i12.subarray(e, e + T)), e += T;
        }
        m.sequenceParameterSetExt = y;
      }
      return m;
    } catch (t) {
      return O._error("Error deserializing AVC Decoder Configuration Record:", t), null;
    }
  };
  var ol = (i12) => i12 !== 66 && i12 !== 77 && i12 !== 88;
  var Yd = { 1: { num: 1, den: 1 }, 2: { num: 12, den: 11 }, 3: { num: 10, den: 11 }, 4: { num: 16, den: 11 }, 5: { num: 40, den: 33 }, 6: { num: 24, den: 11 }, 7: { num: 20, den: 11 }, 8: { num: 32, den: 11 }, 9: { num: 80, den: 33 }, 10: { num: 18, den: 11 }, 11: { num: 15, den: 11 }, 12: { num: 64, den: 33 }, 13: { num: 160, den: 99 }, 14: { num: 4, den: 3 }, 15: { num: 3, den: 2 }, 16: { num: 2, den: 1 } };
  var Gt = (i12) => {
    try {
      let t = ys(i12), e = new K(t);
      if (e.skipBits(1), e.skipBits(2), e.readBits(5) !== 7) return null;
      let n = e.readAlignedByte(), a = e.readAlignedByte(), s = e.readAlignedByte();
      V(e);
      let o = 1, c = 0, l = 0, u = 0;
      if ((n === 100 || n === 110 || n === 122 || n === 244 || n === 44 || n === 83 || n === 86 || n === 118 || n === 128 || n === 138 || n === 139 || n === 134 || n === 135 || n === 144) && (o = V(e), o === 3 && (u = e.readBits(1)), c = V(e), l = V(e), e.skipBits(1), e.readBits(1))) {
        for (let z = 0; z < (o !== 3 ? 8 : 12); z++) if (e.readBits(1)) {
          let fe = z < 6 ? 16 : 64, ye = 8, we = 8;
          for (let Ye = 0; Ye < fe; Ye++) {
            if (we !== 0) {
              let it = ar(e);
              we = (ye + it + 256) % 256;
            }
            ye = we === 0 ? ye : we;
          }
        }
      }
      V(e);
      let d = V(e);
      if (d === 0) V(e);
      else if (d === 1) {
        e.skipBits(1), ar(e), ar(e);
        let L = V(e);
        for (let z = 0; z < L; z++) ar(e);
      }
      let m = V(e);
      e.skipBits(1);
      let f = V(e), p = V(e), g = e.readBits(1);
      g || e.skipBits(1);
      let h = 16 * (f + 1), y = 16 * (2 - g) * (p + 1), k = h, T = y;
      if (e.skipBits(1), e.readBits(1)) {
        let L = V(e), z = V(e), $ = V(e), fe = V(e), ye, we;
        if ((u === 0 ? o : 0) === 0) ye = 1, we = 2 - g;
        else {
          let it = o === 3 ? 1 : 2, Ne = o === 1 ? 2 : 1;
          ye = it, we = Ne * (2 - g);
        }
        k -= ye * (L + z), T -= we * ($ + fe);
      }
      if (k <= 0 || T <= 0) return null;
      let w = 2, A = 2, C = 2, E = 0, I = { num: 1, den: 1 }, x = null, P = null, v = null, _ = null, F = e.pos;
      if (e.readBits(1)) {
        if (e.readBits(1)) {
          let it = e.readBits(8);
          if (it === 255) I = { num: e.readBits(16), den: e.readBits(16) };
          else {
            let Ne = Yd[it];
            Ne && (I = Ne);
          }
        }
        e.readBits(1) && e.skipBits(1), e.readBits(1) && (e.skipBits(3), E = e.readBits(1), e.readBits(1) && (w = e.readBits(8), A = e.readBits(8), C = e.readBits(8))), e.readBits(1) && (V(e), V(e)), e.readBits(1) && (e.skipBits(32), e.skipBits(32), e.skipBits(1));
        let we = e.readBits(1);
        we && Qd(e);
        let Ye = e.readBits(1);
        Ye && Qd(e), (we || Ye) && e.skipBits(1), e.skipBits(1), v = e.pos, _ = e.readBits(1), _ && (e.skipBits(1), V(e), V(e), V(e), V(e), x = Math.min(V(e), 16), P = Math.min(V(e), 16));
      }
      if (x === null) {
        b(P === null);
        let L = a & 16;
        if ((n === 44 || n === 86 || n === 100 || n === 110 || n === 122 || n === 244) && L) x = 0, P = 0;
        else {
          let z = f + 1, $ = p + 1, fe = (2 - g) * $, ye = s === 11 && L && (n === 66 || n === 77 || n === 88), we = aa.find((it) => it.level >= (ye ? 10 : s)) ?? J(aa), Ye = Math.min(Math.floor(we.maxDpbMbs / (z * fe)), 16);
          x = Ye, P = Math.min(Math.max(Ye, m), 16);
        }
      }
      return b(P !== null), { emulationUnpreventedBytes: t, profileIdc: n, constraintFlags: a, levelIdc: s, frameMbsOnlyFlag: g, chromaFormatIdc: o, bitDepthLumaMinus8: c, bitDepthChromaMinus8: l, codedWidth: h, codedHeight: y, displayWidth: k, displayHeight: T, pixelAspectRatio: I, colourPrimaries: w, matrixCoefficients: C, transferCharacteristics: A, fullRangeFlag: E, numReorderFrames: x, maxDecFrameBuffering: P, vuiParametersFlagBitOffset: F, bitstreamRestrictionFlagBitOffset: v, bitstreamRestrictionFlag: _ };
    } catch (t) {
      return O._error("Error parsing AVC SPS:", t), null;
    }
  };
  var Qd = (i12) => {
    let t = V(i12);
    i12.skipBits(4), i12.skipBits(4);
    for (let e = 0; e <= t; e++) V(i12), V(i12), i12.skipBits(1);
    i12.skipBits(5), i12.skipBits(5), i12.skipBits(5), i12.skipBits(5);
  };
  var na = (i12, t) => {
    if (t.description) {
      let n = (G(t.description)[21] & 3) + 1;
      return bs(i12, n);
    } else return di(i12);
  };
  var Qt = (i12) => i12 >> 1 & 63;
  var Ni = (i12) => {
    try {
      let t = new K(ys(i12));
      t.skipBits(16), t.readBits(4);
      let e = t.readBits(3), r = t.readBits(1), { general_profile_space: n, general_tier_flag: a, general_profile_idc: s, general_profile_compatibility_flags: o, general_constraint_indicator_flags: c, general_level_idc: l } = Yp(t, e);
      V(t);
      let u = V(t), d = 0;
      u === 3 && (d = t.readBits(1));
      let m = V(t), f = V(t), p = m, g = f;
      if (t.readBits(1)) {
        let _ = V(t), F = V(t), D = V(t), L = V(t), z = 1, $ = 1, fe = d === 0 ? u : 0;
        fe === 1 ? (z = 2, $ = 2) : fe === 2 && (z = 2, $ = 1), p -= (_ + F) * z, g -= (D + L) * $;
      }
      if (p <= 0 || g <= 0) return null;
      let h = V(t), y = V(t), k = V(t), S = t.readBits(1) ? 0 : e, w = 0;
      for (let _ = S; _ <= e; _++) V(t), w = V(t), V(t);
      V(t), V(t), V(t), V(t), V(t), V(t), t.readBits(1) && t.readBits(1) && Zp(t), t.skipBits(1), t.skipBits(1), t.readBits(1) && (t.skipBits(4), t.skipBits(4), V(t), V(t), t.skipBits(1));
      let A = V(t);
      if (Jp(t, A), t.readBits(1)) {
        let _ = V(t);
        for (let F = 0; F < _; F++) t.skipBits(k + 4), t.skipBits(1);
      }
      t.skipBits(1), t.skipBits(1);
      let C = 2, E = 2, I = 2, x = 0, P = 0, v = { num: 1, den: 1 };
      if (t.readBits(1)) {
        let _ = th(t, e);
        v = _.pixelAspectRatio, C = _.colourPrimaries, E = _.transferCharacteristics, I = _.matrixCoefficients, x = _.fullRangeFlag, P = _.minSpatialSegmentationIdc;
      }
      return { displayWidth: p, displayHeight: g, pixelAspectRatio: v, colourPrimaries: C, transferCharacteristics: E, matrixCoefficients: I, fullRangeFlag: x, maxDecFrameBuffering: Math.min(w + 1, 16), spsMaxSubLayersMinus1: e, spsTemporalIdNestingFlag: r, generalProfileSpace: n, generalTierFlag: a, generalProfileIdc: s, generalProfileCompatibilityFlags: o, generalConstraintIndicatorFlags: c, generalLevelIdc: l, chromaFormatIdc: u, bitDepthLumaMinus8: h, bitDepthChromaMinus8: y, minSpatialSegmentationIdc: P };
    } catch (t) {
      return O._error("Error parsing HEVC SPS:", t), null;
    }
  };
  var pr = (i12) => {
    try {
      let t = [], e = [], r = [], n = [], a = [];
      for (let d of di(i12)) {
        let m = i12.subarray(d.offset, d.offset + d.length), f = Qt(m[0]);
        f === 32 && t.length < 65535 ? t.push(m) : f === 33 && e.length < 65535 ? e.push(m) : f === 34 && r.length < 65535 ? r.push(m) : f === 39 && n.length < 65535 ? n.push(m) : f === 40 && a.length < 65535 && a.push(m);
      }
      if (e.length === 0 || r.length === 0) return null;
      let o = Ni(e[0]);
      if (!o) return null;
      let c = 0;
      if (r.length > 0) {
        let d = r[0], m = new K(ys(d));
        m.skipBits(16), V(m), V(m), m.skipBits(1), m.skipBits(1), m.skipBits(3), m.skipBits(1), m.skipBits(1), V(m), V(m), ar(m), m.skipBits(1), m.skipBits(1), m.readBits(1) && V(m), ar(m), ar(m), m.skipBits(1), m.skipBits(1), m.skipBits(1), m.skipBits(1);
        let f = m.readBits(1), p = m.readBits(1);
        !f && !p ? c = 0 : f && !p ? c = 2 : !f && p ? c = 3 : c = 0;
      }
      let l = [...t.length ? [{ arrayCompleteness: 1, nalUnitType: 32, nalUnits: t }] : [], ...e.length ? [{ arrayCompleteness: 1, nalUnitType: 33, nalUnits: e }] : [], ...r.length ? [{ arrayCompleteness: 1, nalUnitType: 34, nalUnits: r }] : [], ...n.length ? [{ arrayCompleteness: 0, nalUnitType: 39, nalUnits: n }] : [], ...a.length ? [{ arrayCompleteness: 0, nalUnitType: 40, nalUnits: a }] : []];
      return { configurationVersion: 1, generalProfileSpace: o.generalProfileSpace, generalTierFlag: o.generalTierFlag, generalProfileIdc: o.generalProfileIdc, generalProfileCompatibilityFlags: o.generalProfileCompatibilityFlags, generalConstraintIndicatorFlags: o.generalConstraintIndicatorFlags, generalLevelIdc: o.generalLevelIdc, minSpatialSegmentationIdc: o.minSpatialSegmentationIdc, parallelismType: c, chromaFormatIdc: o.chromaFormatIdc, bitDepthLumaMinus8: o.bitDepthLumaMinus8, bitDepthChromaMinus8: o.bitDepthChromaMinus8, avgFrameRate: 0, constantFrameRate: 0, numTemporalLayers: o.spsMaxSubLayersMinus1 + 1, temporalIdNested: o.spsTemporalIdNestingFlag, lengthSizeMinusOne: 3, arrays: l };
    } catch (t) {
      return O._error("Error building HEVC Decoder Configuration Record:", t), null;
    }
  };
  var Yp = (i12, t) => {
    let e = i12.readBits(2), r = i12.readBits(1), n = i12.readBits(5), a = 0;
    for (let u = 0; u < 32; u++) a = a << 1 | i12.readBits(1);
    let s = new Uint8Array(6);
    for (let u = 0; u < 6; u++) s[u] = i12.readBits(8);
    let o = i12.readBits(8), c = [], l = [];
    for (let u = 0; u < t; u++) c.push(i12.readBits(1)), l.push(i12.readBits(1));
    if (t > 0) for (let u = t; u < 8; u++) i12.skipBits(2);
    for (let u = 0; u < t; u++) c[u] && i12.skipBits(88), l[u] && i12.skipBits(8);
    return { general_profile_space: e, general_tier_flag: r, general_profile_idc: n, general_profile_compatibility_flags: a, general_constraint_indicator_flags: s, general_level_idc: o };
  };
  var Zp = (i12) => {
    for (let t = 0; t < 4; t++) for (let e = 0; e < (t === 3 ? 2 : 6); e++) if (!i12.readBits(1)) V(i12);
    else {
      let n = Math.min(64, 1 << 4 + (t << 1));
      t > 1 && ar(i12);
      for (let a = 0; a < n; a++) ar(i12);
    }
  };
  var Jp = (i12, t) => {
    let e = [];
    for (let r = 0; r < t; r++) e[r] = eh(i12, r, t, e);
  };
  var eh = (i12, t, e, r) => {
    let n = 0, a = 0, s = 0;
    if (t !== 0 && (a = i12.readBits(1)), a) {
      if (t === e) {
        let c = V(i12);
        s = t - (c + 1);
      } else s = t - 1;
      i12.readBits(1), V(i12);
      let o = r[s] ?? 0;
      for (let c = 0; c <= o; c++) (i12.readBits(1) || i12.readBits(1)) && n++;
    } else {
      let o = V(i12), c = V(i12);
      for (let l = 0; l < o; l++) V(i12), i12.readBits(1);
      for (let l = 0; l < c; l++) V(i12), i12.readBits(1);
      n = o + c;
    }
    return n;
  };
  var th = (i12, t) => {
    let e = 2, r = 2, n = 2, a = 0, s = 0, o = { num: 1, den: 1 };
    if (i12.readBits(1)) {
      let c = i12.readBits(8);
      if (c === 255) o = { num: i12.readBits(16), den: i12.readBits(16) };
      else {
        let l = Yd[c];
        l && (o = l);
      }
    }
    return i12.readBits(1) && i12.readBits(1), i12.readBits(1) && (i12.readBits(3), a = i12.readBits(1), i12.readBits(1) && (e = i12.readBits(8), r = i12.readBits(8), n = i12.readBits(8))), i12.readBits(1) && (V(i12), V(i12)), i12.readBits(1), i12.readBits(1), i12.readBits(1), i12.readBits(1) && (V(i12), V(i12), V(i12), V(i12)), i12.readBits(1) && (i12.readBits(32), i12.readBits(32), i12.readBits(1) && V(i12), i12.readBits(1) && rh(i12, true, t)), i12.readBits(1) && (i12.readBits(1), i12.readBits(1), i12.readBits(1), s = V(i12), V(i12), V(i12), V(i12), V(i12)), { pixelAspectRatio: o, colourPrimaries: e, transferCharacteristics: r, matrixCoefficients: n, fullRangeFlag: a, minSpatialSegmentationIdc: s };
  };
  var rh = (i12, t, e) => {
    let r = false, n = false, a = false;
    t && (r = i12.readBits(1) === 1, n = i12.readBits(1) === 1, (r || n) && (a = i12.readBits(1) === 1, a && (i12.readBits(8), i12.readBits(5), i12.readBits(1), i12.readBits(5)), i12.readBits(4), i12.readBits(4), a && i12.readBits(4), i12.readBits(5), i12.readBits(5), i12.readBits(5)));
    for (let s = 0; s <= e; s++) {
      let o = i12.readBits(1) === 1, c = true;
      o || (c = i12.readBits(1) === 1);
      let l = false;
      c ? V(i12) : l = i12.readBits(1) === 1;
      let u = 1;
      l || (u = V(i12) + 1), r && jd(i12, u, a), n && jd(i12, u, a);
    }
  };
  var jd = (i12, t, e) => {
    for (let r = 0; r < t; r++) V(i12), V(i12), e && (V(i12), V(i12)), i12.readBits(1);
  };
  var Zd = (i12) => {
    let t = [];
    t.push(i12.configurationVersion), t.push((i12.generalProfileSpace & 3) << 6 | (i12.generalTierFlag & 1) << 5 | i12.generalProfileIdc & 31), t.push(i12.generalProfileCompatibilityFlags >>> 24 & 255), t.push(i12.generalProfileCompatibilityFlags >>> 16 & 255), t.push(i12.generalProfileCompatibilityFlags >>> 8 & 255), t.push(i12.generalProfileCompatibilityFlags & 255), t.push(...i12.generalConstraintIndicatorFlags), t.push(i12.generalLevelIdc & 255), t.push(240 | i12.minSpatialSegmentationIdc >> 8 & 15), t.push(i12.minSpatialSegmentationIdc & 255), t.push(252 | i12.parallelismType & 3), t.push(252 | i12.chromaFormatIdc & 3), t.push(248 | i12.bitDepthLumaMinus8 & 7), t.push(248 | i12.bitDepthChromaMinus8 & 7), t.push(i12.avgFrameRate >> 8 & 255), t.push(i12.avgFrameRate & 255), t.push((i12.constantFrameRate & 3) << 6 | (i12.numTemporalLayers & 7) << 3 | (i12.temporalIdNested & 1) << 2 | i12.lengthSizeMinusOne & 3), t.push(i12.arrays.length & 255);
    for (let e of i12.arrays) {
      t.push((e.arrayCompleteness & 1) << 7 | 0 | e.nalUnitType & 63), t.push(e.nalUnits.length >> 8 & 255), t.push(e.nalUnits.length & 255);
      for (let r of e.nalUnits) {
        t.push(r.length >> 8 & 255), t.push(r.length & 255);
        for (let n = 0; n < r.length; n++) t.push(r[n]);
      }
    }
    return new Uint8Array(t);
  };
  var gn = (i12) => {
    try {
      let t = N(i12), e = 0, r = t.getUint8(e++), n = t.getUint8(e++), a = n >> 6 & 3, s = n >> 5 & 1, o = n & 31, c = t.getUint32(e, false);
      e += 4;
      let l = i12.subarray(e, e + 6);
      e += 6;
      let u = t.getUint8(e++), d = (t.getUint8(e++) & 15) << 8 | t.getUint8(e++), m = t.getUint8(e++) & 3, f = t.getUint8(e++) & 3, p = t.getUint8(e++) & 7, g = t.getUint8(e++) & 7, h = t.getUint16(e, false);
      e += 2;
      let y = t.getUint8(e++), k = y >> 6 & 3, T = y >> 3 & 7, S = y >> 2 & 1, w = y & 3, A = t.getUint8(e++), C = [];
      for (let E = 0; E < A; E++) {
        let I = t.getUint8(e++), x = I >> 7 & 1, P = I & 63, v = t.getUint16(e, false);
        e += 2;
        let _ = [];
        for (let F = 0; F < v; F++) {
          let D = t.getUint16(e, false);
          e += 2, _.push(i12.subarray(e, e + D)), e += D;
        }
        C.push({ arrayCompleteness: x, nalUnitType: P, nalUnits: _ });
      }
      return { configurationVersion: r, generalProfileSpace: a, generalTierFlag: s, generalProfileIdc: o, generalProfileCompatibilityFlags: c, generalConstraintIndicatorFlags: l, generalLevelIdc: u, minSpatialSegmentationIdc: d, parallelismType: m, chromaFormatIdc: f, bitDepthLumaMinus8: p, bitDepthChromaMinus8: g, avgFrameRate: h, constantFrameRate: k, numTemporalLayers: T, temporalIdNested: S, lengthSizeMinusOne: w, arrays: C };
    } catch (t) {
      return O._error("Error deserializing HEVC Decoder Configuration Record:", t), null;
    }
  };
  var ih = { 1: { colourPrimaries: 5, transferCharacteristics: 6, matrixCoefficients: 5 }, 2: { colourPrimaries: 1, transferCharacteristics: 1, matrixCoefficients: 1 }, 3: { colourPrimaries: 6, transferCharacteristics: 6, matrixCoefficients: 6 }, 4: { colourPrimaries: 7, transferCharacteristics: 7, matrixCoefficients: 7 }, 5: { colourPrimaries: 9, transferCharacteristics: 14, matrixCoefficients: 9 }, 7: { colourPrimaries: 1, transferCharacteristics: 13, matrixCoefficients: 0 } };
  var bn = (i12) => {
    let t = new K(i12);
    if (t.readBits(2) !== 2) return null;
    let r = t.readBits(1), a = (t.readBits(1) << 1) + r;
    if (a === 3 && t.skipBits(1), t.readBits(1) === 1 || t.readBits(1) !== 0 || (t.skipBits(2), t.readBits(24) !== 4817730)) return null;
    let l = 8;
    a >= 2 && (l = t.readBits(1) ? 12 : 10);
    let u = t.readBits(3), d = 0, m = 0;
    if (u !== 7) if (m = t.readBits(1), a === 1 || a === 3) {
      let E = t.readBits(1), I = t.readBits(1);
      d = !E && !I ? 3 : E && !I ? 2 : 1, t.skipBits(1);
    } else d = 1;
    else d = 3, m = 1, (a === 1 || a === 3) && t.skipBits(1);
    let f = t.readBits(16), p = t.readBits(16), g = f + 1, h = p + 1, y = g * h, k = J(zi).level;
    for (let C of zi) if (y <= C.maxPictureSize) {
      k = C.level;
      break;
    }
    let T = ih[u], S = T?.colourPrimaries ?? 2, w = T?.transferCharacteristics ?? 2, A = T?.matrixCoefficients ?? 2;
    return { profile: a, level: k, bitDepth: l, chromaSubsampling: d, videoFullRangeFlag: m, colourPrimaries: S, transferCharacteristics: w, matrixCoefficients: A };
  };
  var em = (i12) => i12.colourPrimaries !== 2 || i12.transferCharacteristics !== 2 || i12.matrixCoefficients !== 2;
  var tm = function* (i12) {
    let t = new K(i12), e = () => {
      let r = 0;
      for (let n = 0; n < 8; n++) {
        let a = t.readAlignedByte();
        if (r += (a & 127) * 2 ** (n * 7), !(a & 128)) break;
        if (n === 7 && a & 128) return null;
      }
      return r > 2 ** 32 - 1 ? null : r;
    };
    for (; t.getBitsLeft() >= 8; ) {
      t.skipBits(1);
      let r = t.readBits(4), n = t.readBits(1), a = t.readBits(1);
      t.skipBits(1), n && t.skipBits(8);
      let s;
      if (a) {
        let o = e();
        if (o === null) return;
        s = o;
      } else s = Math.floor(t.getBitsLeft() / 8);
      b(t.pos % 8 === 0), yield { type: r, data: i12.subarray(t.pos / 8, t.pos / 8 + s) }, t.skipBits(s * 8);
    }
  };
  var mi = (i12) => {
    for (let { type: t, data: e } of tm(i12)) {
      if (t !== 1) continue;
      let r = new K(e), n = r.readBits(3), a = r.readBits(1), s = r.readBits(1), o = 0, c = 0, l = 0;
      if (s) o = r.readBits(5);
      else {
        let x = r.readBits(1), P = 0;
        if (x) {
          if (r.skipBits(32), r.skipBits(32), r.readBits(1)) {
            let D = 0;
            for (; D < 32 && !r.readBits(1); ) D++;
            D < 32 && r.skipBits(D);
          }
          P = r.readBits(1), P && (l = r.readBits(5), r.skipBits(32), r.skipBits(5), r.skipBits(5));
        }
        let v = r.readBits(1), _ = r.readBits(5);
        for (let F = 0; F <= _; F++) {
          r.skipBits(12);
          let D = r.readBits(5);
          if (F === 0 && (o = D), D > 7) {
            let L = r.readBits(1);
            F === 0 && (c = L);
          }
          if (P && r.readBits(1)) {
            let z = l + 1;
            r.skipBits(z), r.skipBits(z), r.skipBits(1);
          }
          v && r.readBits(1) && r.skipBits(4);
        }
      }
      let u = r.readBits(4), d = r.readBits(4), m = u + 1;
      r.skipBits(m);
      let f = d + 1;
      r.skipBits(f);
      let p = 0;
      if (s ? p = 0 : p = r.readBits(1), p && (r.skipBits(4), r.skipBits(3)), r.skipBits(1), r.skipBits(1), r.skipBits(1), !s) {
        r.skipBits(1), r.skipBits(1), r.skipBits(1), r.skipBits(1);
        let x = r.readBits(1);
        x && (r.skipBits(1), r.skipBits(1));
        let P = r.readBits(1), v = 0;
        P ? v = 2 : v = r.readBits(1), v > 0 && (r.readBits(1) || r.skipBits(1)), x && r.skipBits(3);
      }
      r.skipBits(1), r.skipBits(1), r.skipBits(1);
      let g = r.readBits(1), h = 8;
      n === 2 && g ? h = r.readBits(1) ? 12 : 10 : n <= 2 && (h = g ? 10 : 8);
      let y = 0;
      n !== 1 && (y = r.readBits(1));
      let k = 2, T = 2, S = 2;
      r.readBits(1) && (k = r.readBits(8), T = r.readBits(8), S = r.readBits(8));
      let A = 0, C = 1, E = 1, I = 0;
      return y ? A = r.readBits(1) : k === 1 && T === 13 && S === 0 ? (A = 1, C = 0, E = 0) : (A = r.readBits(1), n === 0 ? (C = 1, E = 1) : n === 1 ? (C = 0, E = 0) : h === 12 ? (C = r.readBits(1), E = C ? r.readBits(1) : 0) : (C = 1, E = 0), C && E && (I = r.readBits(2))), { profile: n, level: o, tier: c, bitDepth: h, monochrome: y, chromaSubsamplingX: C, chromaSubsamplingY: E, chromaSamplePosition: I, videoFullRangeFlag: A, colourPrimaries: k, transferCharacteristics: T, matrixCoefficients: S };
    }
    return null;
  };
  var Ts = (i12) => i12.colourPrimaries !== 2 || i12.transferCharacteristics !== 2 || i12.matrixCoefficients !== 2;
  var ws = (i12) => {
    if (i12.length < 28) return null;
    let e = N(i12);
    return e.getUint32(4) !== 1768124518 || e.getUint16(8) < 20 ? null : { fullRange: false, colourPrimaries: e.getUint8(22), transferCharacteristics: e.getUint8(23), matrixCoefficients: e.getUint8(24) };
  };
  var hr = (i12) => {
    if (i12.byteLength < 19) throw new Error("Invalid Opus identification header: too short.");
    let t = N(i12), e = t.getUint8(9), r = t.getUint16(10, true), n = t.getUint32(12, true), a = t.getInt16(16, true), s = t.getUint8(18), o = null;
    return s && (o = i12.subarray(19)), { outputChannelCount: e, preSkip: r, inputSampleRate: n, outputGain: a, channelMappingFamily: s, channelMappingTable: o };
  };
  var nh = [480, 960, 1920, 2880, 480, 960, 1920, 2880, 480, 960, 1920, 2880, 480, 960, 480, 960, 120, 240, 480, 960, 120, 240, 480, 960, 120, 240, 480, 960, 120, 240, 480, 960];
  var Ss = (i12) => {
    let t = i12[0] >> 3, e = i12[0] & 3, r;
    return e === 0 ? r = 1 : e === 1 || e === 2 ? r = 2 : r = i12[1] & 63, { durationInSamples: nh[t] * r };
  };
  var As = (i12) => {
    if (i12.length < 7) throw new Error("Setup header is too short.");
    if (i12[0] !== 5) throw new Error("Wrong packet type in Setup header.");
    if (String.fromCharCode(...i12.slice(1, 7)) !== "vorbis") throw new Error("Invalid packet signature in Setup header.");
    let e = i12.length, r = new Uint8Array(e);
    for (let d = 0; d < e; d++) r[d] = i12[e - 1 - d];
    let n = new K(r), a = 0;
    for (; n.getBitsLeft() > 97; ) if (n.readBits(1) === 1) {
      a = n.pos;
      break;
    }
    if (a === 0) throw new Error("Invalid Setup header: framing bit not found.");
    let s = 0, o = false, c = 0;
    for (; n.getBitsLeft() >= 97; ) {
      let d = n.pos, m = n.readBits(8), f = n.readBits(16), p = n.readBits(16);
      if (m > 63 || f !== 0 || p !== 0) {
        n.pos = d;
        break;
      }
      if (n.skipBits(1), s++, s > 64) break;
      n.clone().readBits(6) + 1 === s && (o = true, c = s);
    }
    if (!o) throw new Error("Invalid Setup header: mode header not found.");
    if (c > 63) throw new Error(`Unsupported mode count: ${c}.`);
    let l = c;
    n.pos = 0, n.skipBits(a);
    let u = Array(l).fill(0);
    for (let d = l - 1; d >= 0; d--) n.skipBits(40), u[d] = n.readBits(1);
    return { modeBlockflags: u };
  };
  var fi = (i12, t, e) => {
    switch (i12) {
      case "avc": {
        for (let r of sl(e, t)) {
          let n = e[r.offset], a = dr(n);
          if (a >= 1 && a <= 4) return "delta";
          if (a === 5) return "key";
          if (a === 6 && !Fi()) {
            let s = e.subarray(r.offset, r.offset + r.length), o = ys(s), c = 1;
            do {
              let l = 0;
              for (; ; ) {
                let m = o[c++];
                if (m === void 0 || (l += m, m < 255)) break;
              }
              let u = 0;
              for (; ; ) {
                let m = o[c++];
                if (m === void 0 || (u += m, m < 255)) break;
              }
              if (l === 6) {
                let m = new K(o);
                m.pos = 8 * c;
                let f = -1;
                try {
                  f = V(m);
                } catch {
                }
                let p = m.readBits(1);
                if (f === 0 && p === 1) return "key";
              }
              c += u;
            } while (c < o.length - 1);
          }
        }
        return "delta";
      }
      case "hevc": {
        for (let r of na(e, t)) {
          let n = Qt(e[r.offset]);
          if (n < 16) return "delta";
          if (n <= 23) return "key";
        }
        return "delta";
      }
      case "vp8":
        return (e[0] & 1) === 0 ? "key" : "delta";
      case "vp9": {
        let r = new K(e);
        if (r.readBits(2) !== 2) return null;
        let n = r.readBits(1);
        return (r.readBits(1) << 1) + n === 3 && r.skipBits(1), r.readBits(1) ? null : r.readBits(1) === 0 ? "key" : "delta";
      }
      case "av1": {
        let r = false;
        for (let { type: n, data: a } of tm(e)) if (n === 1) {
          let s = new K(a);
          s.skipBits(4), r = !!s.readBits(1);
        } else if (n === 3 || n === 6 || n === 7) {
          if (r) return "key";
          let s = new K(a);
          if (s.readBits(1)) return null;
          let c = s.readBits(2), l = s.readBits(1);
          return c === 0 && l === 1 ? "key" : "delta";
        }
        return null;
      }
      case "prores":
        return "key";
      default:
        Z(i12), b(false);
    }
  };
  var yn = (i12, t) => i12 === "truehd" ? (t.byteLength >= 8 ? N(t).getUint32(4) : null) === 4168249274 ? "key" : "delta" : "key";
  var oa = (i12, t) => {
    let e = N(i12), r = 0;
    if (i12.length < 4) return;
    let n = e.getUint32(r, true);
    r += 4;
    let a = ge.decode(i12.subarray(r, r + n));
    if (r += n, n > 0 && (t.raw ??= {}, t.raw.vendor ??= a), r + 4 > i12.length) return;
    let s = e.getUint32(r, true);
    r += 4;
    for (let o = 0; o < s && !(r + 4 > i12.length); o++) {
      let c = e.getUint32(r, true);
      r += 4;
      let l = ge.decode(i12.subarray(r, r + c));
      r += c;
      let u = l.indexOf("=");
      if (u === -1) continue;
      let d = l.slice(0, u).toUpperCase(), m = l.slice(u + 1);
      switch (t.raw ??= {}, Array.isArray(t.raw[d]) ? t.raw[d].push(m) : typeof t.raw[d] == "string" ? t.raw[d] = [t.raw[d], m] : t.raw[d] ??= m, d) {
        case "TITLE":
          t.title ??= m;
          break;
        case "DESCRIPTION":
          t.description ??= m;
          break;
        case "ARTIST":
          t.artist ??= m;
          break;
        case "ALBUM":
          t.album ??= m;
          break;
        case "ALBUMARTIST":
          t.albumArtist ??= m;
          break;
        case "COMMENT":
          t.comment ??= m;
          break;
        case "LYRICS":
          t.lyrics ??= m;
          break;
        case "TRACKNUMBER":
          {
            let f = m.split("/"), p = Number.parseInt(f[0], 10), g = f[1] && Number.parseInt(f[1], 10);
            Number.isInteger(p) && p > 0 && (t.trackNumber ??= p), g && Number.isInteger(g) && g > 0 && (t.tracksTotal ??= g);
          }
          break;
        case "TRACKTOTAL":
          {
            let f = Number.parseInt(m, 10);
            Number.isInteger(f) && f > 0 && (t.tracksTotal ??= f);
          }
          break;
        case "DISCNUMBER":
          {
            let f = m.split("/"), p = Number.parseInt(f[0], 10), g = f[1] && Number.parseInt(f[1], 10);
            Number.isInteger(p) && p > 0 && (t.discNumber ??= p), g && Number.isInteger(g) && g > 0 && (t.discsTotal ??= g);
          }
          break;
        case "DISCTOTAL":
          {
            let f = Number.parseInt(m, 10);
            Number.isInteger(f) && f > 0 && (t.discsTotal ??= f);
          }
          break;
        case "DATE":
          {
            let f = Kt(m);
            f && (t.date ??= f);
          }
          break;
        case "BPM":
          {
            let f = Number.parseInt(m, 10);
            Number.isInteger(f) && f > 0 && (t.beatsPerMinute ??= f);
          }
          break;
        case "GENRE":
          t.genre ??= m;
          break;
        case "METADATA_BLOCK_PICTURE":
          try {
            let f = Oi(m), p = N(f), g = p.getUint32(0, false), h = p.getUint32(4, false), y = ge.decode(f.subarray(8, 8 + h)), k = p.getUint32(8 + h, false), T = ge.decode(f.subarray(12 + h, 12 + h + k)), S = p.getUint32(h + k + 28), w = f.subarray(h + k + 32, h + k + 32 + S);
            t.images ??= [], t.images.push({ data: w, mimeType: y, kind: g === 3 ? "coverFront" : g === 4 ? "coverBack" : "unknown", name: void 0, description: T || void 0 });
          } catch {
          }
          break;
      }
    }
  };
  var la = [2, 1, 2, 3, 3, 4, 4, 5];
  var xs = (i12) => {
    if (i12.length < 7 || i12[0] !== 11 || i12[1] !== 119) return null;
    let t = new K(i12);
    t.skipBits(16), t.skipBits(16);
    let e = t.readBits(2);
    if (e === 3) return null;
    let r = t.readBits(6), n = t.readBits(5);
    if (n > 8) return null;
    let a = t.readBits(3), s = t.readBits(3);
    (s & 1) !== 0 && s !== 1 && t.skipBits(2), (s & 4) !== 0 && t.skipBits(2), s === 2 && t.skipBits(2);
    let o = t.readBits(1), c = Math.floor(r / 2);
    return { fscod: e, bsid: n, bsmod: a, acmod: s, lfeon: o, bitRateCode: c };
  };
  var im = [64 * 2, 69 * 2, 96 * 2, 64 * 2, 70 * 2, 96 * 2, 80 * 2, 87 * 2, 120 * 2, 80 * 2, 88 * 2, 120 * 2, 96 * 2, 104 * 2, 144 * 2, 96 * 2, 105 * 2, 144 * 2, 112 * 2, 121 * 2, 168 * 2, 112 * 2, 122 * 2, 168 * 2, 128 * 2, 139 * 2, 192 * 2, 128 * 2, 140 * 2, 192 * 2, 160 * 2, 174 * 2, 240 * 2, 160 * 2, 175 * 2, 240 * 2, 192 * 2, 208 * 2, 288 * 2, 192 * 2, 209 * 2, 288 * 2, 224 * 2, 243 * 2, 336 * 2, 224 * 2, 244 * 2, 336 * 2, 256 * 2, 278 * 2, 384 * 2, 256 * 2, 279 * 2, 384 * 2, 320 * 2, 348 * 2, 480 * 2, 320 * 2, 349 * 2, 480 * 2, 384 * 2, 417 * 2, 576 * 2, 384 * 2, 418 * 2, 576 * 2, 448 * 2, 487 * 2, 672 * 2, 448 * 2, 488 * 2, 672 * 2, 512 * 2, 557 * 2, 768 * 2, 512 * 2, 558 * 2, 768 * 2, 640 * 2, 696 * 2, 960 * 2, 640 * 2, 697 * 2, 960 * 2, 768 * 2, 835 * 2, 1152 * 2, 768 * 2, 836 * 2, 1152 * 2, 896 * 2, 975 * 2, 1344 * 2, 896 * 2, 976 * 2, 1344 * 2, 1024 * 2, 1114 * 2, 1536 * 2, 1024 * 2, 1115 * 2, 1536 * 2, 1152 * 2, 1253 * 2, 1728 * 2, 1152 * 2, 1254 * 2, 1728 * 2, 1280 * 2, 1393 * 2, 1920 * 2, 1280 * 2, 1394 * 2, 1920 * 2];
  var nm = 1536;
  var ua = new Uint8Array([5, 4, 65, 67, 45, 51]);
  var da = new Uint8Array([5, 4, 69, 65, 67, 51]);
  var Cs = [1, 2, 3, 6];
  var Ps = (i12) => {
    if (i12.length < 6 || i12[0] !== 11 || i12[1] !== 119) return null;
    let t = new K(i12);
    t.skipBits(16);
    let e = t.readBits(2);
    if (t.skipBits(3), e !== 0 && e !== 2) return null;
    let r = t.readBits(11), n = t.readBits(2), a = 0, s;
    n === 3 ? (a = t.readBits(2), s = 3) : s = t.readBits(2);
    let o = t.readBits(3), c = t.readBits(1), l = t.readBits(5);
    if (l < 11 || l > 16) return null;
    let u = Cs[s], d;
    n < 3 ? d = Ui[n] / 1e3 : d = nl[a] / 1e3;
    let m = Math.round((r + 1) * d / (u * 16)), f = 0, p = 0, g = 0, h = 2 * (r + 1);
    for (; h + 2 <= i12.length && (t.seekToByte(h), !(t.readBits(16) !== 2935 || t.readBits(2) !== 1)); ) {
      t.skipBits(3);
      let k = t.readBits(11);
      t.skipBits(4);
      let T = t.readBits(3);
      if (t.skipBits(11), t.readBits(1) && t.skipBits(8), T === 0 && (t.skipBits(5), t.readBits(1) && t.skipBits(8)), t.readBits(1)) {
        let S = t.readBits(16);
        for (let w = 0; w < 8; w++) S & 1 << 10 - w && (g |= 1 << w);
        S & 2 && (g |= 256);
      }
      p++, h += 2 * (k + 1);
    }
    return { dataRate: m, substreams: [{ fscod: n, fscod2: a, bsid: l, bsmod: f, acmod: o, lfeon: c, numDepSub: p, chanLoc: g }] };
  };
  var Es = (i12) => {
    let t = [], e = 0;
    for (; e < i12.length; ) {
      if (e + 6 > i12.length || i12[e] !== 11 || i12[e + 1] !== 119) return null;
      let r = i12[e + 2] >> 6, n = (i12[e + 2] & 7) << 8 | i12[e + 3], s = i12[e + 4] >> 6 === 3 ? 3 : i12[e + 4] >> 4 & 3, o = i12[e + 5] >> 3, c = 2 * (n + 1);
      if (o <= 10 || e + c > i12.length) return null;
      if (r === 1) {
        let l = J(t);
        if (!l) return null;
        l.size += c;
      } else t.push({ offset: e, size: c, blockCount: Cs[s] });
      e += c;
    }
    return t;
  };
  var am = (i12) => {
    if (i12.length < 2) return null;
    let t = new K(i12), e = t.readBits(13), r = t.readBits(3), n = [];
    for (let a = 0; a <= r && !(Math.ceil(t.pos / 8) + 3 > i12.length); a++) {
      let s = t.readBits(2), o = t.readBits(5);
      t.skipBits(1), t.skipBits(1);
      let c = t.readBits(3), l = t.readBits(3), u = t.readBits(1);
      t.skipBits(3);
      let d = t.readBits(4), m = 0;
      d > 0 ? m = t.readBits(9) : t.skipBits(1), n.push({ fscod: s, fscod2: null, bsid: o, bsmod: c, acmod: l, lfeon: u, numDepSub: d, chanLoc: m });
    }
    return n.length === 0 ? null : { dataRate: e, substreams: n };
  };
  var Is = (i12) => {
    let t = i12.substreams[0];
    return b(t), t.fscod < 3 ? Ui[t.fscod] : t.fscod2 !== null && t.fscod2 < 3 ? nl[t.fscod2] : null;
  };
  var vs = (i12) => {
    let t = i12.substreams[0];
    b(t);
    let e = la[t.acmod] + t.lfeon;
    if (t.numDepSub > 0) {
      let r = [2, 2, 1, 1, 2, 2, 2, 1, 1];
      for (let n = 0; n < 9; n++) t.chanLoc & 1 << n && (e += r[n]);
    }
    return e;
  };
  var ah = 1683496997;
  var ma = 18;
  var _s = 10;
  var sm = 4096;
  var Xd = 32;
  var Rs = 20;
  var sh = 8;
  var oh = [0, 8e3, 16e3, 32e3, 0, 0, 11025, 22050, 44100, 0, 0, 12e3, 24e3, 48e3, 96e3, 192e3];
  var ch = [32e3, 56e3, 64e3, 96e3, 112e3, 128e3, 192e3, 224e3, 256e3, 32e4, 384e3, 448e3, 512e3, 576e3, 64e4, 768e3, 96e4, 1024e3, 1152e3, 128e4, 1344e3, 1408e3, 1411200, 1472e3, 1536e3, 192e4, 2048e3, 3072e3, 384e4, 0, 0, 0];
  var lh = [16, 16, 20, 20, 0, 24, 24, 0];
  var gs = [1, 2, 2, 2, 2, 3, 3, 4, 4, 5, 6, 6, 6, 7, 8, 8];
  var uh = [1, 2, 2, 2, 2, 3, 18, 19, 6, 7, 518, 323, 83, 519, 582, 535];
  var dh = 8;
  var mh = 44646;
  var fh = [32e3, 44100, 48e3, 0];
  var ph = [8e3, 16e3, 32e3, 64e3, 128e3, 22050, 44100, 88200, 176400, 352800, 12e3, 24e3, 48e3, 96e3, 192e3, 384e3];
  var om = [512, 1024, 2048, 4096];
  var fa = (i12) => {
    let t = ll(i12), e = N(i12), r = t ? Math.ceil(t.frameSize / 4) * 4 : 0, n = null;
    for (; r + 4 <= i12.length && e.getUint32(r) === ah; ) {
      let s = pa(i12.subarray(r));
      if (!s) break;
      n ??= s, r += s.frameSize;
    }
    if (t) return { frameSize: n ? r : t.frameSize, sampleRate: t.sampleRate, numberOfChannels: t.numberOfChannels, sampleCount: t.sampleCount, channelLayout: t.channelLayout, pcmResolution: t.pcmResolution, bitRate: t.bitRate, core: t, hasExtensions: n !== null };
    if (!n?.asset) return null;
    let { asset: a } = n;
    return { frameSize: r, sampleRate: a.sampleRate, numberOfChannels: a.numberOfChannels, sampleCount: a.sampleCount, channelLayout: a.channelLayout, pcmResolution: a.pcmResolution, bitRate: 0, core: null, hasExtensions: true };
  };
  var Ms = (i12) => {
    let t = fa(i12);
    return t?.core ? t.hasExtensions ? "dtsh" : "dtsc" : null;
  };
  var ll = (i12) => {
    if (i12.length < ma || i12[0] !== 127 || i12[1] !== 254 || i12[2] !== 128 || i12[3] !== 1) return null;
    let t = new K(i12);
    if (t.skipBits(32), t.skipBits(1), t.readBits(5) !== Xd - 1) return null;
    let e = t.readBits(1), r = t.readBits(7) + 1;
    if (r % sh !== 0) return null;
    let n = t.readBits(14) + 1;
    if (n < 96) return null;
    let a = t.readBits(6);
    if (a >= gs.length) return null;
    let s = oh[t.readBits(4)];
    if (s === 0) return null;
    let o = ch[t.readBits(5)];
    if (t.readBits(1) !== 0) return null;
    t.skipBits(4);
    let c = t.readBits(3), l = t.readBits(1);
    t.skipBits(1);
    let u = t.readBits(2);
    if (u === 3) return null;
    t.skipBits(1), e && t.skipBits(16), t.skipBits(7);
    let d = lh[t.readBits(3)];
    if (d === 0) return null;
    let m = u !== 0;
    return { frameSize: n, sampleRate: s, numberOfChannels: gs[a] + (m ? 1 : 0), sampleCount: r * Xd, channelLayout: uh[a] | (m ? dh : 0), amode: a, lfePresent: m, bitRate: o, pcmResolution: d, extAudioId: l ? c : null };
  };
  var pa = (i12) => {
    if (i12.length < _s || i12[0] !== 100 || i12[1] !== 88 || i12[2] !== 32 || i12[3] !== 37) return null;
    let t = new K(i12);
    t.skipBits(32), t.skipBits(8);
    let e = t.readBits(2), r = t.readBits(1), n = 8 + 4 * r, a = 16 + 4 * r;
    t.skipBits(n);
    let s = t.readBits(a) + 1, o = { frameSize: s, asset: null };
    if (!t.readBits(1)) return o;
    let c = fh[t.readBits(2)], l = 512 * (t.readBits(3) + 1);
    t.readBits(1) && t.skipBits(36);
    let u = t.readBits(3) + 1, d = t.readBits(3) + 1, m = [];
    for (let y = 0; y < u; y++) m.push(t.readBits(e + 1));
    for (let y of m) t.skipBits(8 * os(y));
    if (t.readBits(1)) {
      t.skipBits(2);
      let y = t.readBits(2) + 1 << 2, k = t.readBits(2) + 1;
      t.skipBits(k * y);
    }
    for (let y = 0; y < d; y++) t.skipBits(a);
    t.skipBits(9), t.skipBits(3), t.readBits(1) && t.skipBits(4), t.readBits(1) && t.skipBits(24), t.readBits(1) && t.skipBits(8 * (t.readBits(10) + 1));
    let f = t.readBits(5) + 1, p = ph[t.readBits(4)], g = t.readBits(8) + 1, h = 0;
    if (t.readBits(1) && (g > 2 && t.skipBits(1), g > 6 && t.skipBits(1), t.readBits(1))) {
      let y = t.readBits(2) + 1 << 2;
      h = t.readBits(y);
    }
    return c === 0 || t.getBitsLeft() < 0 ? o : { frameSize: s, asset: { sampleRate: p, numberOfChannels: g, sampleCount: Math.round(l * p / c), channelLayout: h, pcmResolution: f } };
  };
  var cm = (i12) => {
    if (i12.length < Rs) return null;
    let t = N(i12), e = t.getUint32(0);
    if (e === 0) return null;
    let r = new K(i12);
    r.seekToByte(13);
    let n = r.readBits(2);
    r.skipBits(5);
    let a = r.readBits(1), s = r.readBits(6);
    r.skipBits(14), r.skipBits(1), r.skipBits(3);
    let o = r.readBits(16), c = null;
    return o !== 0 ? c = gh(o) : s < gs.length && (c = gs[s] + a), { sampleRate: e, maxBitrate: t.getUint32(4), avgBitrate: t.getUint32(8), pcmSampleDepth: i12[12], sampleCount: om[n], channelLayout: o, numberOfChannels: c };
  };
  var hh = { 0: 2, 2: 4, 6: 3 };
  var lm = (i12) => {
    let t = new Uint8Array(Rs), e = N(t);
    e.setUint32(0, i12.sampleRate), e.setUint32(4, i12.bitRate), e.setUint32(8, i12.bitRate), t[12] = i12.pcmResolution;
    let r = 0;
    if (i12.core && !i12.hasExtensions) {
      let { extAudioId: a } = i12.core;
      r = a === null ? 1 : hh[a] ?? 0;
    }
    let n = new K(t);
    return n.seekToByte(13), n.writeBits(2, Math.max(om.indexOf(i12.sampleCount), 0)), n.writeBits(5, r), n.writeBits(1, i12.core?.lfePresent ? 1 : 0), n.writeBits(6, i12.core?.amode ?? 0), n.writeBits(14, i12.core ? i12.core.frameSize - 1 : 0), n.writeBits(1, 0), n.writeBits(3, 0), n.writeBits(16, i12.channelLayout), n.writeBits(1, 0), n.writeBits(1, 0), n.writeBits(1, 0), n.writeBits(5, 0), t;
  };
  var gh = (i12) => os(i12) + os(i12 & mh);
  var kn = /<(?:(\d{2,}):)?(\d{2}):(\d{2}).(\d{3})>/g;
  var Os = (i12) => {
    let t = Math.round(1e3 * i12), e = Math.floor(t / (60 * 60 * 1e3)), r = Math.floor(t % (60 * 60 * 1e3) / (60 * 1e3)), n = Math.floor(t % (60 * 1e3) / 1e3), a = t % 1e3;
    return e.toString().padStart(2, "0") + ":" + r.toString().padStart(2, "0") + ":" + n.toString().padStart(2, "0") + "." + a.toString().padStart(3, "0");
  };
  fn();
  var km = -1 / 0;
  var Tm = -1 / 0;
  var ka = null;
  typeof FinalizationRegistry < "u" && (ka = new FinalizationRegistry((i12) => {
    let t = performance.now();
    i12.type === "video" ? (t - km >= 1e3 && (O._error("A VideoSample was garbage collected without first being closed. For proper resource management, make sure to call close() on all your VideoSamples as soon as you're done using them."), km = t), typeof VideoFrame < "u" && i12.data instanceof VideoFrame && i12.data.close()) : (t - Tm >= 1e3 && (O._error("An AudioSample was garbage collected without first being closed. For proper resource management, make sure to call close() on all your AudioSamples as soon as you're done using them."), Tm = t), typeof AudioData < "u" && i12.data instanceof AudioData && i12.data.close());
  }));
  var Ls = ["I420", "I420P10", "I420P12", "I420A", "I420AP10", "I420AP12", "I422", "I422P10", "I422P12", "I422A", "I422AP10", "I422AP12", "I444", "I444P10", "I444P12", "I444A", "I444AP10", "I444AP12", "NV12", "RGBA", "RGBX", "BGRA", "BGRX"];
  var Ah = new Set(Ls);
  var de = class {
    constructor(t) {
      if ((typeof t == "number" || typeof t == "string") && (t = { quality: t }), !t || typeof t != "object") throw new TypeError("options must be an object.");
      if (t.bitrateMode !== void 0 && !["constant", "variable"].includes(t.bitrateMode)) throw new TypeError("options.bitrateMode, when provided, must be 'constant' or 'variable'.");
      if ("quality" in t) {
        if (typeof t.quality == "string" ? !Object.prototype.hasOwnProperty.call(vm, t.quality) : typeof t.quality != "number" || Number.isNaN(t.quality)) throw new TypeError("options.quality must be a number, or one of 'very-low', 'low', 'medium', 'high' or 'very-high'.");
        if (t.preferBitrate !== void 0 && typeof t.preferBitrate != "boolean") throw new TypeError("options.preferBitrate, when provided, must be a boolean.");
        if ("bitrate" in t || "quantizer" in t) throw new TypeError("options.quality cannot be combined with options.bitrate or options.quantizer.");
        this._quality = typeof t.quality == "string" ? vm[t.quality] : t.quality, this._preferBitrate = t.preferBitrate ?? false, this._bitrate = void 0, this._quantizer = void 0;
      } else {
        if (t.bitrate !== void 0 && (!Number.isInteger(t.bitrate) || t.bitrate <= 0)) throw new TypeError("options.bitrate, when provided, must be a positive integer.");
        if (t.quantizer !== void 0 && (!Number.isInteger(t.quantizer) || t.quantizer < 0)) throw new TypeError("options.quantizer, when provided, must be a non-negative integer.");
        if (t.bitrate === void 0 && t.quantizer === void 0) throw new TypeError("At least one of options.bitrate or options.quantizer must be set.");
        if ("preferBitrate" in t) throw new TypeError("options.preferBitrate can only be combined with options.quality.");
        this._quality = void 0, this._preferBitrate = false, this._bitrate = t.bitrate, this._quantizer = t.quantizer;
      }
      this._bitrateMode = t.bitrateMode;
    }
    _toVideoRateControl(t, e, r, n) {
      let a = Rh[t], s = null, o = this._bitrateMode ?? n ?? "variable";
      if (this._quantizer !== void 0) {
        if (a) if (this._quantizer < a.min || this._quantizer > a.max) {
          if (this._bitrate === void 0) throw new Error(`Quantizer ${this._quantizer} is out of range for codec '${t}'; must be between ${a.min} and ${a.max}.`);
        } else s = this._quantizer, this._bitrate === void 0 && (o = "quantizer");
        else if (this._bitrate === void 0) throw new Error(`Codec '${t}' does not support quantizer-based encoding. Provide a bitrate in the Quality to define a fallback.`);
      } else this._bitrate === void 0 && a && !this._preferBitrate && (b(this._quality !== void 0), s = ne(Math.round(Sd(a.worst, a.best, this._quality)), a.min, a.max));
      let c;
      if (this._bitrate !== void 0) c = this._bitrate;
      else {
        let l = this._quality;
        l === void 0 && (b(s !== null && a), l = ne((s - a.worst) / (a.best - a.worst), 0, 1)), c = _m(t, e, r, pl(l));
      }
      return { quantizer: s, bitrate: c, bitrateMode: o };
    }
    _toVideoBitrate(t, e, r) {
      return this._bitrate !== void 0 ? this._bitrate : (b(this._quality !== void 0), _m(t, e, r, pl(this._quality)));
    }
    _toAudioBitrate(t, e) {
      if (oe.includes(t) || t === "flac" || t === "truehd") return;
      if (this._bitrate !== void 0) return this._bitrate;
      if (this._quality === void 0) throw new Error("This Quality defines neither a quality level nor a bitrate and therefore cannot be used for audio encoding.");
      let r = pl(this._quality), a = { aac: 128e3, opus: 64e3, mp3: 16e4, vorbis: 64e3, ac3: 384e3, eac3: 192e3, dts: 768e3 }[t];
      if (!a) throw new Error(`Unhandled codec: ${t}`);
      let s = a * r;
      return (t === "opus" || t === "vorbis") && (s *= e / 2), t === "aac" ? s = [96e3, 128e3, 16e4, 192e3].reduce((c, l) => Math.abs(l - s) < Math.abs(c - s) ? l : c) : t === "opus" || t === "vorbis" ? s = Math.max(6e3, s) : t === "mp3" && (s = [8e3, 16e3, 24e3, 32e3, 4e4, 48e3, 64e3, 8e4, 96e3, 112e3, 128e3, 16e4, 192e3, 224e3, 256e3, 32e4].reduce((c, l) => Math.abs(l - s) < Math.abs(c - s) ? l : c)), Math.round(s / 1e3) * 1e3;
    }
  };
  var vm = { "very-low": 0, low: 0.25, medium: 0.5, high: 0.75, "very-high": 1 };
  var Rh = { avc: { min: 0, max: 51, worst: 41, best: 16 }, hevc: { min: 0, max: 51, worst: 41, best: 16 }, vp9: (Cd() ?? 1 / 0) < 145 ? { min: 0, max: 63, worst: 52, best: 20 } : { min: 0, max: 255, worst: 208, best: 80 }, av1: { min: 0, max: 255, worst: 208, best: 80 } };
  var pl = (i12) => 0.3 * Math.exp(2.5538 * i12);
  var _m = (i12, t, e, r) => {
    let n = t * e, a = 1920 * 1080, s = 3e6, o = Math.pow(n / a, 0.95), c = s * o, l = { avc: 1, hevc: 0.6, vp9: 0.6, av1: 0.4, vp8: 1.2, prores: 22e7 / s }, d = c * l[i12] * r;
    return Math.ceil(d / 1e3) * 1e3;
  };
  var Mh = new de("very-low");
  var Fh = new de("low");
  var Bh = new de("medium");
  var Oh = new de("high");
  var Dh = new de("very-high");
  var pi = [];
  var hi = [];
  var Ae = new Uint8Array(0);
  var ee = class i2 {
    constructor(t, e, r, n, a = -1, s, o) {
      this.data = t;
      this.type = e;
      this.timestamp = r;
      this.duration = n;
      this.sequenceNumber = a;
      if (t === Ae && s === void 0) throw new Error("Internal error: byteLength must be explicitly provided when constructing metadata-only packets.");
      if (s === void 0 && (s = t.byteLength), !(t instanceof Uint8Array)) throw new TypeError("data must be a Uint8Array.");
      if (e !== "key" && e !== "delta") throw new TypeError('type must be either "key" or "delta".');
      if (!Number.isFinite(r)) throw new TypeError("timestamp must be a number.");
      if (!Number.isFinite(n) || n < 0) throw new TypeError("duration must be a non-negative number.");
      if (!Number.isFinite(a)) throw new TypeError("sequenceNumber must be a number.");
      if (!Number.isInteger(s) || s < 0) throw new TypeError("byteLength must be a non-negative integer.");
      if (o !== void 0 && (typeof o != "object" || !o)) throw new TypeError("sideData, when provided, must be an object.");
      if (o?.alpha !== void 0 && !(o.alpha instanceof Uint8Array)) throw new TypeError("sideData.alpha, when provided, must be a Uint8Array.");
      if (o?.alphaByteLength !== void 0 && (!Number.isInteger(o.alphaByteLength) || o.alphaByteLength < 0)) throw new TypeError("sideData.alphaByteLength, when provided, must be a non-negative integer.");
      this.byteLength = s, this.sideData = o ?? {}, this.sideData.alpha && this.sideData.alphaByteLength === void 0 && (this.sideData.alphaByteLength = this.sideData.alpha.byteLength);
    }
    get isMetadataOnly() {
      return this.data === Ae;
    }
    get microsecondTimestamp() {
      return Math.trunc(or * this.timestamp);
    }
    get microsecondDuration() {
      return Math.trunc(or * this.duration);
    }
    toEncodedVideoChunk() {
      if (this.isMetadataOnly) throw new TypeError("Metadata-only packets cannot be converted to a video chunk.");
      if (typeof EncodedVideoChunk > "u") throw new Error("EncodedVideoChunk is not available in this environment.");
      return new EncodedVideoChunk({ data: this.data, type: this.type, timestamp: this.microsecondTimestamp, duration: this.microsecondDuration });
    }
    alphaToEncodedVideoChunk(t = this.type) {
      if (!this.sideData.alpha) throw new TypeError("This packet does not contain alpha side data.");
      if (this.isMetadataOnly) throw new TypeError("Metadata-only packets cannot be converted to a video chunk.");
      if (typeof EncodedVideoChunk > "u") throw new Error("EncodedVideoChunk is not available in this environment.");
      return new EncodedVideoChunk({ data: this.sideData.alpha, type: t, timestamp: this.microsecondTimestamp, duration: this.microsecondDuration });
    }
    toEncodedAudioChunk() {
      if (this.isMetadataOnly) throw new TypeError("Metadata-only packets cannot be converted to an audio chunk.");
      if (typeof EncodedAudioChunk > "u") throw new Error("EncodedAudioChunk is not available in this environment.");
      return new EncodedAudioChunk({ data: this.data, type: this.type, timestamp: this.microsecondTimestamp, duration: this.microsecondDuration });
    }
    static fromEncodedChunk(t, e) {
      if (!(t instanceof EncodedVideoChunk || t instanceof EncodedAudioChunk)) throw new TypeError("chunk must be an EncodedVideoChunk or EncodedAudioChunk.");
      let r = new Uint8Array(t.byteLength);
      return t.copyTo(r), new i2(r, t.type, t.timestamp / 1e6, (t.duration ?? 0) / 1e6, void 0, void 0, e);
    }
    clone(t) {
      if (t !== void 0 && (typeof t != "object" || t === null)) throw new TypeError("options, when provided, must be an object.");
      if (t?.data !== void 0 && !(t.data instanceof Uint8Array)) throw new TypeError("options.data, when provided, must be a Uint8Array.");
      if (t?.type !== void 0 && t.type !== "key" && t.type !== "delta") throw new TypeError('options.type, when provided, must be either "key" or "delta".');
      if (t?.timestamp !== void 0 && !Number.isFinite(t.timestamp)) throw new TypeError("options.timestamp, when provided, must be a number.");
      if (t?.duration !== void 0 && !Number.isFinite(t.duration)) throw new TypeError("options.duration, when provided, must be a number.");
      if (t?.sequenceNumber !== void 0 && !Number.isFinite(t.sequenceNumber)) throw new TypeError("options.sequenceNumber, when provided, must be a number.");
      if (t?.sideData !== void 0 && (typeof t.sideData != "object" || t.sideData === null)) throw new TypeError("options.sideData, when provided, must be an object.");
      return new i2(t?.data ?? this.data, t?.type ?? this.type, t?.timestamp ?? this.timestamp, t?.duration ?? this.duration, t?.sequenceNumber ?? this.sequenceNumber, t?.data?.byteLength ?? this.byteLength, t?.sideData ?? this.sideData);
    }
  };
  var _e = class {
    constructor(t) {
      this.input = t;
    }
    dispose() {
    }
  };
  var to = 2082844800;
  var ro = (i12) => {
    let e = (i12.hasVideo ? "video/" : i12.hasAudio ? "audio/" : "application/") + (i12.isQuickTime ? "quicktime" : "mp4");
    if (i12.codecStrings.length > 0) {
      let r = [...new Set(i12.codecStrings)];
      e += `; codecs="${r.join(", ")}"`;
    }
    return e;
  };
  var io = (i12) => {
    if (i12.length < 24) throw new Error("Invalid pssh box: too small.");
    let t = N(i12), e = 0, r = t.getUint8(e);
    e += 1, e += 3;
    let n = ni(i12.subarray(e, e + 16));
    e += 16;
    let a = null;
    if (r > 0) {
      let o = t.getUint32(e);
      if (e += 4, e + 16 * o + 4 > i12.length) throw new Error("Invalid pssh box: key ID count exceeds box size.");
      if (o > 0) {
        a = [];
        for (let c = 0; c < o; c++) a.push(ni(i12.subarray(e, e + 16))), e += 16;
      }
    }
    let s = t.getUint32(e);
    return e += 4, { systemId: n, keyIds: a, data: i12.slice(e, e + s) };
  };
  var no = (i12, t) => {
    if (i12.systemId !== t.systemId || !us(i12.data, t.data)) return false;
    let e = i12.keyIds, r = t.keyIds;
    return !e || !r ? e === r : e.length === r.length && e.every((n, a) => n === r[a]);
  };
  var jt = 16;
  var Nr = new Uint32Array(256);
  var xn = new Uint32Array(256);
  var Cn = new Uint32Array(256);
  var Pn = new Uint32Array(256);
  var En = new Uint32Array(256);
  var We = new Uint32Array(256);
  var Dm = new Uint32Array(10);
  var Vm = false;
  var Wh = () => {
    let i12 = new Uint8Array(256), t = new Uint8Array(256), e = new Uint8Array(256);
    for (let a = 0, s = 1; a < 256; a++) e[a] = s, t[s] = a, s = s ^ s << 1 ^ (s & 128 ? 283 : 0);
    let r = (a, s) => a && s ? e[(t[a] + t[s]) % 255] : 0;
    i12[0] = 99;
    for (let a = 1; a < 256; a++) {
      let s = e[255 - t[a]], o = s ^ s << 1 ^ s << 2 ^ s << 3 ^ s << 4;
      o = o >>> 8 ^ o & 255 ^ 99, i12[a] = o;
    }
    for (let a = 0; a < 256; a++) {
      let s = i12[a], o = i12.indexOf(a);
      Nr[a] = s << 24 | s << 16 | s << 8 | s, We[a] = o << 24 | o << 16 | o << 8 | o;
      let c = r(o, 14), l = r(o, 9), u = r(o, 13), d = r(o, 11), m = c << 24 | l << 16 | u << 8 | d;
      xn[a] = m, Cn[a] = m >>> 8 | m << 24, Pn[a] = m >>> 16 | m << 16, En[a] = m >>> 24 | m << 8;
    }
    let n = 1;
    for (let a = 0; a < 10; a++) Dm[a] = n << 24, n = n << 1 ^ (n & 128 ? 283 : 0);
    Vm = true;
  };
  var Sa = class {
    constructor() {
      this.roundkey = new Uint32Array(44);
      this.iv = new Uint32Array(jt / Uint32Array.BYTES_PER_ELEMENT);
      this.in = new Uint8Array(jt);
      this.out = new Uint8Array(jt);
      this.inView = new DataView(this.in.buffer);
      this.outView = new DataView(this.out.buffer);
    }
    init({ key: t, iv: e }) {
      b(t.byteLength === 16), b(e.byteLength === 16), Vm || Wh();
      let r = new DataView(t.buffer, t.byteOffset, t.byteLength), n = new DataView(e.buffer, e.byteOffset, e.byteLength);
      this.roundkey[0] = r.getUint32(0, false), this.roundkey[1] = r.getUint32(4, false), this.roundkey[2] = r.getUint32(8, false), this.roundkey[3] = r.getUint32(12, false), this.iv[0] = n.getUint32(0, false), this.iv[1] = n.getUint32(4, false), this.iv[2] = n.getUint32(8, false), this.iv[3] = n.getUint32(12, false);
      for (let a = 4; a < 44; a += 4) {
        let s = this.roundkey[a - 1];
        this.roundkey[a] = this.roundkey[a - 4] ^ Nr[s >>> 16 & 255] & 4278190080 ^ Nr[s >>> 8 & 255] & 16711680 ^ Nr[s >>> 0 & 255] & 65280 ^ Nr[s >>> 24 & 255] & 255 ^ Dm[a / 4 - 1], this.roundkey[a + 1] = this.roundkey[a - 3] ^ this.roundkey[a], this.roundkey[a + 2] = this.roundkey[a - 2] ^ this.roundkey[a + 1], this.roundkey[a + 3] = this.roundkey[a - 1] ^ this.roundkey[a + 2];
      }
      for (let a = 0, s = 40; a < s; a += 4, s -= 4) for (let o = 0; o < 4; o++) {
        let c = this.roundkey[a + o];
        this.roundkey[a + o] = this.roundkey[s + o], this.roundkey[s + o] = c;
      }
      for (let a = 4; a < 40; a += 4) for (let s = 0; s < 4; s++) {
        let o = this.roundkey[a + s];
        this.roundkey[a + s] = xn[Nr[o >>> 24 & 255] & 255] ^ Cn[Nr[o >>> 16 & 255] & 255] ^ Pn[Nr[o >>> 8 & 255] & 255] ^ En[Nr[o >>> 0 & 255] & 255];
      }
    }
    decrypt() {
      let t = this.inView.getUint32(0, false) ^ this.roundkey[0], e = this.inView.getUint32(4, false) ^ this.roundkey[1], r = this.inView.getUint32(8, false) ^ this.roundkey[2], n = this.inView.getUint32(12, false) ^ this.roundkey[3], a = this.inView.getUint32(0, false), s = this.inView.getUint32(4, false), o = this.inView.getUint32(8, false), c = this.inView.getUint32(12, false), l, u, d, m;
      for (let y = 1; y < 10; y++) {
        let k = y * 4;
        l = xn[t >>> 24] ^ Cn[n >>> 16 & 255] ^ Pn[r >>> 8 & 255] ^ En[e & 255] ^ this.roundkey[k], u = xn[e >>> 24] ^ Cn[t >>> 16 & 255] ^ Pn[n >>> 8 & 255] ^ En[r & 255] ^ this.roundkey[k + 1], d = xn[r >>> 24] ^ Cn[e >>> 16 & 255] ^ Pn[t >>> 8 & 255] ^ En[n & 255] ^ this.roundkey[k + 2], m = xn[n >>> 24] ^ Cn[r >>> 16 & 255] ^ Pn[e >>> 8 & 255] ^ En[t & 255] ^ this.roundkey[k + 3], t = l, e = u, r = d, n = m;
      }
      let f = We[t >>> 24 & 255] & 4278190080 ^ We[n >>> 16 & 255] & 16711680 ^ We[r >>> 8 & 255] & 65280 ^ We[e >>> 0 & 255] & 255 ^ this.roundkey[40], p = We[e >>> 24 & 255] & 4278190080 ^ We[t >>> 16 & 255] & 16711680 ^ We[n >>> 8 & 255] & 65280 ^ We[r >>> 0 & 255] & 255 ^ this.roundkey[41], g = We[r >>> 24 & 255] & 4278190080 ^ We[e >>> 16 & 255] & 16711680 ^ We[t >>> 8 & 255] & 65280 ^ We[n >>> 0 & 255] & 255 ^ this.roundkey[42], h = We[n >>> 24 & 255] & 4278190080 ^ We[r >>> 16 & 255] & 16711680 ^ We[e >>> 8 & 255] & 65280 ^ We[t >>> 0 & 255] & 255 ^ this.roundkey[43];
      this.outView.setUint32(0, f ^ this.iv[0], false), this.outView.setUint32(4, p ^ this.iv[1], false), this.outView.setUint32(8, g ^ this.iv[2], false), this.outView.setUint32(12, h ^ this.iv[3], false), this.iv[0] = a, this.iv[1] = s, this.iv[2] = o, this.iv[3] = c;
    }
  };
  var Um = (i12, t, e) => {
    let r = false, n = false, a = 0, s = 2 ** 16, o = 16, c = new Sa(), l = () => {
      n || (n = true, e());
    };
    return new ReadableStream({ pull: async (u) => {
      try {
        r || (c.init(await t()), r = true);
        let d = s + o, m = i12.requestSliceRange(a, 0, d);
        if (R(m) && (m = await m), !m || m.length === 0) throw new Error("Invalid ciphertext.");
        let f = m.length;
        if (f % 16 !== 0) throw new Error("Invalid ciphertext.");
        let p = f === d ? f - o : f, g = U(m, p), h = new Uint8Array(p);
        for (let y = 0; y < p; y += 16) c.in.set(g.subarray(y, y + 16)), c.decrypt(), h.set(c.out, y);
        if (p < f) u.enqueue(h), a += p;
        else {
          let y = h[p - 1];
          if (y === 0 || y > 16) throw new Error("Invalid PKCS#7 padding. Incorrect key or corrupted data.");
          let k = h.subarray(0, p - y);
          u.enqueue(k), u.close(), l();
        }
      } catch (d) {
        throw l(), d;
      }
    }, cancel: () => {
      l();
    } });
  };
  var zm = [2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 1, 1];
  var qh = 64;
  var oo = class i3 extends _e {
    constructor(e) {
      super(e);
      this.moovSlice = null;
      this.currentTrack = null;
      this.tracks = [];
      this.idToTrack = /* @__PURE__ */ new Map();
      this.metadataPromise = null;
      this.movieTimescale = -1;
      this.movieDurationInTimescale = -1;
      this.movieMatrix = ri;
      this.isQuickTime = false;
      this.metadataTags = {};
      this.currentMetadataKeys = null;
      this.isFragmented = false;
      this.fragmentTrackDefaults = /* @__PURE__ */ new Map();
      this.psshBoxes = [];
      this.currentFragment = null;
      this.isReadingTraf = false;
      this.currentFragmentTrackState = null;
      this.lastReadFragment = null;
      this.fragmentSummaries = /* @__PURE__ */ new Map();
      this.decryptionKeyCache = /* @__PURE__ */ new Map();
      this.boxNestingDepth = 0;
      this.reader = e._reader;
    }
    async getTrackBackings() {
      return await this.readMetadata(), this.tracks.map((e) => e.trackBacking);
    }
    async getMimeType() {
      await this.readMetadata();
      let e = await this.getTrackBackings(), r = await Promise.all(e.map((n) => n.getDecoderConfig().then((a) => a?.codec ?? null)));
      return ro({ isQuickTime: this.isQuickTime, hasVideo: this.tracks.some((n) => n.info?.type === "video"), hasAudio: this.tracks.some((n) => n.info?.type === "audio"), codecStrings: r.filter(Boolean) });
    }
    async getMetadataTags() {
      return await this.readMetadata(), this.metadataTags;
    }
    readMetadata() {
      return this.metadataPromise ??= (async () => {
        let e = 0, r = false, n = false;
        for (; ; ) {
          let a = this.reader.requestSliceRange(e, Ot, br);
          if (R(a) && (a = await a), !a) break;
          let s = e, o = Lr(a);
          if (!o) break;
          if ((o.name === "ftyp" || o.name === "styp") && a.remainingLength >= 4) {
            let c = ae(a, 4);
            this.isQuickTime = c === "qt  ";
          } else if (o.name === "moov") {
            let c = this.reader.requestSlice(a.filePos, o.contentSize);
            if (R(c) && (c = await c), !c) break;
            if (this.moovSlice = c, this.readContiguousBoxes(this.moovSlice), this.movieTimescale === -1) throw new Error("Invalid moov box: missing mvhd box.");
            for (let l of this.tracks) {
              let u = l.editListPreviousSegmentDurations / this.movieTimescale;
              l.editListOffset -= Math.round(u * l.timescale);
            }
            r = this.isFragmented && this.reader.fileSize !== null && this.reader.fileSize > s + o.totalSize, n = true;
            break;
          } else if (o.name === "moof") {
            if (!this.input._initInput) throw new Error('"moof" box encountered with no "moov" box present; this file is likely a Segment as described in ISO/IEC 14496-12 Section 8.16. A separate init file that contains a "moov" box is required to read this file, please provide it using InputOptions.initInput.');
            await this.copyMetadataFromInitInput(this.input._initInput), r = false, n = true;
            break;
          }
          e = s + o.totalSize;
        }
        if (!n && this.input._initInput && await this.copyMetadataFromInitInput(this.input._initInput), r) {
          b(this.reader.fileSize !== null);
          let a = this.reader.requestSlice(this.reader.fileSize - 4, 4);
          R(a) && (a = await a), b(a);
          let s = B(a), o = this.reader.fileSize - s;
          if (o >= 0 && o <= this.reader.fileSize - br) {
            let c = this.reader.requestSliceRange(o, Ot, br);
            if (R(c) && (c = await c), c) {
              let l = Lr(c);
              if (l && l.name === "mfra") {
                let u = this.reader.requestSlice(c.filePos, l.contentSize);
                R(u) && (u = await u), u && this.readContiguousBoxes(u);
              }
            }
          }
        }
        for (let a of this.tracks) {
          let s = a.fragmentLookupTable;
          s.sort((c, l) => c.timestamp - l.timestamp);
          let o = 0;
          for (let c of s) (o === 0 || c.timestamp !== s[o - 1].timestamp) && (s[o++] = c);
          s.length = o;
        }
      })();
    }
    async copyMetadataFromInitInput(e) {
      let r = await e._getDemuxer();
      if (r.constructor !== i3) throw new Error("Init input must match the input's format.");
      await r.readMetadata(), this.movieTimescale = r.movieTimescale, this.movieDurationInTimescale = r.movieDurationInTimescale, this.movieMatrix = r.movieMatrix, this.metadataTags = r.metadataTags, this.isFragmented = true, this.fragmentTrackDefaults = r.fragmentTrackDefaults, this.psshBoxes = r.psshBoxes;
      for (let n of r.tracks) {
        let a = { id: n.id, demuxer: this, trackBacking: null, disposition: n.disposition, timescale: n.timescale, durationInMediaTimescale: n.durationInMediaTimescale, durationInMovieTimescale: n.durationInMovieTimescale, matrix: n.matrix, internalCodecId: n.internalCodecId, name: n.name, languageCode: n.languageCode, sampleTableByteOffset: null, sampleTable: null, fragmentLookupTable: [], fragmentPositionCache: [], editListPreviousSegmentDurations: n.editListPreviousSegmentDurations, editListOffset: n.editListOffset, encryptionInfo: n.encryptionInfo, encryptionAuxInfo: null, frmaCodecString: null, maxBitrate: n.maxBitrate, avgBitrate: n.avgBitrate, info: n.info };
        if (n.trackBacking) {
          if (b(a.info), a.info.type === "video" && a.info.width !== -1) {
            let s = a;
            a.trackBacking = new lo(s), this.tracks.push(a), this.idToTrack.set(a.id, a);
          } else if (a.info.type === "audio" && a.info.numberOfChannels !== -1) {
            let s = a;
            a.trackBacking = new uo(s), this.tracks.push(a), this.idToTrack.set(a.id, a);
          }
        }
      }
    }
    getSampleTableForTrack(e) {
      if (e.sampleTable) return e.sampleTable;
      let r = { sampleTimingEntries: [], sampleCompositionTimeOffsets: [], sampleSizes: [], sampleCount: 0, cumulativeSampleSizes: null, keySampleIndices: null, chunkOffsets: [], sampleToChunk: [], sortedCompositionTimeOffsets: null };
      if (e.sampleTable = r, e.sampleTableByteOffset === null) return r;
      b(this.moovSlice);
      let n = this.moovSlice.slice(e.sampleTableByteOffset);
      this.currentTrack = e;
      try {
        this.traverseBox(n);
      } catch (l) {
        throw e.sampleTable = null, l;
      } finally {
        this.currentTrack = null;
      }
      let a = J(r.sampleTimingEntries), s = j(r.sampleToChunk, r.chunkOffsets.length - 1, (l) => l.startChunkIndex), o = r.sampleToChunk[s];
      if (r.sampleCount = Math.min(r.sampleCount, a ? a.startIndex + a.count : 0, o ? o.startSampleIndex + (r.chunkOffsets.length - o.startChunkIndex) * o.samplesPerChunk : 0), Hm(r.sampleTimingEntries, r.sampleCount), Hm(r.sampleCompositionTimeOffsets, r.sampleCount), e.info?.type === "audio" && e.info.codec && oe.includes(e.info.codec) && r.sampleCompositionTimeOffsets.length === 0 && r.sampleTimingEntries.length > 0) {
        b(e.info?.type === "audio");
        let l = Fe(e.info.codec), u = [], d = [];
        for (let m = 0; m < r.sampleToChunk.length; m++) {
          let f = r.sampleToChunk[m], p = r.sampleToChunk[m + 1], g = Math.min(p ? p.startChunkIndex : 1 / 0, r.chunkOffsets.length) - f.startChunkIndex, h = d.length;
          for (let y = 0; y < g; y++) {
            let k = f.startSampleIndex + y * f.samplesPerChunk, T = k + f.samplesPerChunk, S = j(r.sampleTimingEntries, k, (F) => F.startIndex), w = r.sampleTimingEntries[S], A = j(r.sampleTimingEntries, T, (F) => F.startIndex), C = r.sampleTimingEntries[A], E = w.startDecodeTimestamp + (k - w.startIndex) * w.delta, x = C.startDecodeTimestamp + (T - C.startIndex) * C.delta - E, P = J(u);
            P && P.delta === x ? P.count++ : u.push({ startIndex: d.length, startDecodeTimestamp: E, count: 1, delta: x });
            let _ = Math.round(x * e.info.sampleRate / e.timescale) * l.sampleSize * e.info.numberOfChannels;
            d.push(_);
          }
          f.startSampleIndex = h, f.samplesPerChunk = 1;
        }
        r.sampleTimingEntries = u, r.sampleSizes = d, r.sampleCount = d.length;
      }
      if (r.sampleCompositionTimeOffsets.length > 0) {
        let l = r.sampleCompositionTimeOffsets, u = J(l), d = u.startIndex + u.count;
        d < r.sampleCount && l.push({ startIndex: d, count: r.sampleCount - d, offset: 0, startTimestamp: -1, lastTimestamp: -1, maxLastTimestamp: -1 });
        let m = l.filter((y) => y.count > 0), f = r.sampleTimingEntries, p = 0, g = (y) => {
          for (; p + 1 < f.length && f[p + 1].startIndex <= y; ) p++;
          let k = f[p];
          return k.startDecodeTimestamp + (y - k.startIndex) * k.delta;
        };
        for (let y of m) {
          let k = y.startIndex + y.count - 1;
          y.startTimestamp = g(y.startIndex) + y.offset, y.lastTimestamp = g(k) + y.offset;
        }
        m.sort((y, k) => y.startTimestamp - k.startTimestamp || y.startIndex - k.startIndex);
        let h = -1 / 0;
        for (let y of m) h = Math.max(h, y.lastTimestamp), y.maxLastTimestamp = h;
        r.sortedCompositionTimeOffsets = m;
      }
      if (r.sampleSizes.length > 1) {
        r.cumulativeSampleSizes = [0];
        for (let l = 0; l < r.sampleSizes.length; l++) r.cumulativeSampleSizes.push(r.cumulativeSampleSizes[l] + r.sampleSizes[l]);
      }
      return r;
    }
    readFragment(e) {
      if (this.lastReadFragment?.moofOffset === e) return this.lastReadFragment.promise;
      let r = (async () => {
        let n = this.reader.requestSliceRange(e, Ot, br);
        R(n) && (n = await n), b(n);
        let a = Lr(n);
        b(a?.name === "moof");
        let s = this.reader.requestSlice(e, a.totalSize);
        if (R(s) && (s = await s), !s) return null;
        this.traverseBox(s);
        let o = this.currentFragment;
        b(o && o.moofOffset === e), this.currentFragment = null, this.fragmentSummaries.set(e, { moofSize: o.moofSize, trackIds: new Set(o.trackData.keys()) });
        for (let [, c] of o.trackData) {
          let l = c.track, { fragmentPositionCache: u } = l;
          if (!c.startTimestampIsFinal) {
            let p = Mr(l.fragmentLookupTable, o.moofOffset, (y) => y.moofOffset), g = l.fragmentLookupTable[p];
            if (g && c.trunSampleCounts.length >= g.trunNumber && c.trunSampleCounts[g.trunNumber - 1] >= g.sampleNumber) {
              let y = 0;
              for (let S = 1; S < g.trunNumber; S++) y += c.trunSampleCounts[S - 1];
              y += g.sampleNumber - 1;
              let k = c.samples[y];
              b(k);
              let T = g.timestamp - k.presentationTimestamp;
              ao(c, T);
            } else {
              let y = j(u, o.moofOffset - 1, (k) => k.moofOffset);
              if (y !== -1) {
                let k = u[y];
                ao(c, k.endDecodeTimestamp);
              } else {
                let k = J(this.getSampleTableForTrack(l).sampleTimingEntries);
                if (k) {
                  let { startDecodeTimestamp: T, count: S, delta: w } = k;
                  ao(c, T + S * w);
                }
              }
            }
            c.startTimestampIsFinal = true;
          }
          let d = j(u, c.startTimestamp, (p) => p.startTimestamp), m = u[d], f = u[d + 1];
          if ((!m || m.moofOffset < o.moofOffset) && (!f || f.moofOffset > o.moofOffset) && u.splice(d + 1, 0, { moofOffset: o.moofOffset, startTimestamp: c.startTimestamp, endDecodeTimestamp: c.endDecodeTimestamp, hasKeyFrame: c.firstKeyFrameTimestamp !== null }), c.encryptionAuxInfo && l.encryptionInfo) {
            let p = await Xm(this.reader, l.encryptionInfo, c.encryptionAuxInfo);
            for (let g = 0; g < Math.min(c.samples.length, p.length); g++) {
              let h = p[g];
              c.samples[g].encryption = h;
            }
          }
        }
        return o;
      })();
      return this.lastReadFragment = { moofOffset: e, promise: r }, r.catch(() => {
        this.lastReadFragment?.promise === r && (this.lastReadFragment = null);
      }), r;
    }
    readContiguousBoxes(e) {
      if (this.boxNestingDepth === qh) throw new Error("Invalid file: boxes are nested too deeply.");
      let r = e.filePos;
      this.boxNestingDepth++;
      try {
        for (; e.filePos - r <= e.length - Ot && this.traverseBox(e); ) ;
      } finally {
        this.boxNestingDepth--;
      }
    }
    *iterateContiguousBoxes(e) {
      let r = e.filePos;
      for (; e.filePos - r <= e.length - Ot; ) {
        let n = e.filePos, a = Lr(e);
        if (!a) break;
        yield { boxInfo: a, slice: e }, e.filePos = n + a.totalSize;
      }
    }
    traverseBox(e) {
      let r = e.filePos, n = Lr(e);
      if (!n) return false;
      let a = e.filePos, s = r + n.totalSize;
      switch (n.name) {
        case "mdia":
        case "minf":
        case "dinf":
        case "mfra":
        case "edts":
        case "sinf":
        case "schi":
          this.readContiguousBoxes(e.slice(a, n.contentSize));
          break;
        case "mvhd":
          {
            let o = H(e);
            e.skip(3);
            let c;
            if (o === 1 ? (c = qe(e), e.skip(8), this.movieTimescale = B(e), this.movieDurationInTimescale = qe(e)) : (c = B(e), e.skip(4), this.movieTimescale = B(e), this.movieDurationInTimescale = B(e)), c !== 0 && (this.metadataTags.creationTime = new Date(1e3 * (c - to))), this.movieTimescale === 0) throw new Error("Invalid mvhd box: timescale must not be 0.");
            e.skip(8 + 2 * 4), this.movieMatrix = Nm(e);
          }
          break;
        case "trak":
          {
            if (this.currentFragment || this.currentTrack) break;
            let o = { id: -1, demuxer: this, trackBacking: null, disposition: { ...De, primary: false }, info: null, timescale: -1, durationInMovieTimescale: -1, durationInMediaTimescale: -1, matrix: ri, internalCodecId: null, name: null, languageCode: ce, sampleTableByteOffset: -1, sampleTable: null, fragmentLookupTable: [], fragmentPositionCache: [], editListPreviousSegmentDurations: 0, editListOffset: 0, encryptionInfo: null, encryptionAuxInfo: null, frmaCodecString: null, maxBitrate: null, avgBitrate: null };
            if (this.currentTrack = o, this.readContiguousBoxes(e.slice(a, n.contentSize)), o.id !== -1 && o.timescale !== -1 && o.info !== null && o.sampleTableByteOffset !== -1) {
              if (o.info.type === "video" && o.info.width !== -1) {
                let c = o;
                o.trackBacking = new lo(c), this.tracks.push(o), this.idToTrack.set(o.id, o);
              } else if (o.info.type === "audio" && o.info.numberOfChannels !== -1) {
                let c = o;
                o.trackBacking = new uo(c), this.tracks.push(o), this.idToTrack.set(o.id, o);
              }
            }
            this.currentTrack = null;
          }
          break;
        case "tkhd":
          {
            let o = this.currentTrack;
            if (!o || this.currentFragment) break;
            let c = H(e), u = !!(Xt(e) & 1);
            if (o.disposition.default = u, c === 0) e.skip(8), o.id = B(e), e.skip(4), o.durationInMovieTimescale = B(e);
            else if (c === 1) e.skip(16), o.id = B(e), e.skip(4), o.durationInMovieTimescale = qe(e);
            else throw new Error(`Incorrect track header version ${c}.`);
            e.skip(2 * 4 + 2 + 2 + 2 + 2);
            let d = Nm(e);
            o.matrix = ir(d, this.movieMatrix);
          }
          break;
        case "elst":
          {
            let o = this.currentTrack;
            if (!o) break;
            let c = H(e);
            e.skip(3);
            let l = false, u = 0, d = B(e);
            for (let m = 0; m < d; m++) {
              let f = c === 1 ? qe(e) : B(e), p = c === 1 ? Ym(e) : Hr(e), g = ki(e);
              if (l) {
                O._warn("Unsupported edit list: multiple edits are not currently supported. Only using first edit.");
                break;
              }
              if (p === -1) {
                u += f;
                continue;
              }
              if (g !== 1) {
                O._warn("Unsupported edit list entry: media rate must be 1.");
                break;
              }
              o.editListPreviousSegmentDurations = u, o.editListOffset = p, l = true;
            }
          }
          break;
        case "mdhd":
          {
            let o = this.currentTrack;
            if (!o) break;
            let c = H(e);
            if (e.skip(3), c === 0 ? (e.skip(8), o.timescale = B(e), o.durationInMediaTimescale = B(e)) : c === 1 && (e.skip(16), o.timescale = B(e), o.durationInMediaTimescale = qe(e)), o.durationInMediaTimescale === 2 ** (c === 1 ? 64 : 32) - 1 && (o.durationInMediaTimescale = -1), o.timescale === 0) throw new Error("Invalid mdhd box: timescale must not be 0.");
            let l = me(e);
            if (l > 0) {
              o.languageCode = "";
              for (let u = 0; u < 3; u++) o.languageCode = String.fromCharCode(96 + (l & 31)) + o.languageCode, l >>= 5;
              Fr(o.languageCode) || (o.languageCode = ce);
            }
          }
          break;
        case "hdlr":
          {
            let o = this.currentTrack;
            if (!o) break;
            e.skip(8);
            let c = ae(e, 4);
            c === "vide" ? o.info = { type: "video", width: -1, height: -1, squarePixelWidth: -1, squarePixelHeight: -1, codec: null, codecDescription: null, colorSpace: { ...as }, avcType: null, avcCodecInfo: null, hevcType: null, hevcCodecInfo: null, vp9CodecInfo: null, av1CodecInfo: null, proresCodecInfo: null, proresFormat: null } : c === "soun" && (o.info = { type: "audio", numberOfChannels: -1, sampleRate: -1, codec: null, codecDescription: null, aacCodecInfo: null, dtsFormat: null, pcmLittleEndian: false, pcmSampleSize: null });
          }
          break;
        case "stbl":
          {
            let o = this.currentTrack;
            if (!o) break;
            o.sampleTableByteOffset = r, this.readContiguousBoxes(e.slice(a, n.contentSize));
          }
          break;
        case "stsd":
          {
            let o = this.currentTrack;
            if (!o || o.info === null || o.sampleTable) break;
            let c = H(e);
            e.skip(3);
            let l = B(e);
            for (let u = 0; u < l; u++) {
              let d = e.filePos, m = Lr(e);
              if (!m) break;
              o.internalCodecId = m.name;
              let f = m.name.toLowerCase();
              if (o.info.type === "video") {
                e.skip(6 * 1 + 2 + 2 + 2 + 3 * 4), o.info.width = me(e), o.info.height = me(e), o.info.squarePixelWidth = o.info.width, o.info.squarePixelHeight = o.info.height, e.skip(50), o.frmaCodecString = null, this.readContiguousBoxes(e.slice(e.filePos, d + m.totalSize - e.filePos));
                let p = f === "encv" ? o.frmaCodecString : f;
                o.frmaCodecString = null, p === "avc1" || p === "avc3" ? (o.info.codec = "avc", o.info.avcType = p === "avc1" ? 1 : 3) : p === "hvc1" || p === "hev1" ? (o.info.codec = "hevc", o.info.hevcType = p) : p === "vp08" ? o.info.codec = "vp8" : p === "vp09" ? o.info.codec = "vp9" : p === "av01" ? o.info.codec = "av1" : Wr.includes(f) ? (o.info.codec = "prores", o.info.proresFormat = f) : p === null ? O._warn("Unknown encrypted video codec due to missing frma box.") : O._warn(`Unsupported video codec (sample entry type '${m.name}').`);
              } else {
                e.skip(6 * 1 + 2);
                let p = me(e);
                e.skip(3 * 2);
                let g = me(e), h = me(e);
                e.skip(2 * 2);
                let y = B(e) / 65536, k = null;
                c === 0 && p > 0 && (p === 1 ? (e.skip(4), h = 8 * B(e), e.skip(2 * 4)) : p === 2 && (e.skip(4), y = fo(e), g = B(e), e.skip(4), h = B(e), k = B(e), e.skip(2 * 4))), o.info.numberOfChannels = g, o.info.sampleRate = y || o.timescale, o.frmaCodecString = null, this.readContiguousBoxes(e.slice(e.filePos, d + m.totalSize - e.filePos));
                let T = f === "enca" ? o.frmaCodecString : f;
                if (o.frmaCodecString = null, T !== "mp4a") if (T === ".mp3") o.info.codec = "mp3";
                else if (T === "opus") o.info.codec = "opus", o.info.sampleRate = tt;
                else if (T === "flac") o.info.codec = "flac";
                else if (T === "ulaw") o.info.codec = "ulaw";
                else if (T === "alaw") o.info.codec = "alaw";
                else if (T === "ac-3") o.info.codec = "ac3";
                else if (T === "ec-3") o.info.codec = "eac3";
                else if (xa.includes(T)) o.info.codec = "dts", o.info.dtsFormat = T;
                else if (T === "mlpa") o.info.codec = "truehd";
                else if (T === "twos") h === 8 ? o.info.codec = "pcm-s8" : h === 16 ? o.info.codec = o.info.pcmLittleEndian ? "pcm-s16" : "pcm-s16be" : (O._warn(`Unsupported sample size ${h} for codec 'twos'.`), o.info.codec = null);
                else if (T === "sowt") h === 8 ? o.info.codec = "pcm-s8" : h === 16 ? o.info.codec = "pcm-s16" : (O._warn(`Unsupported sample size ${h} for codec 'sowt'.`), o.info.codec = null);
                else if (T === "raw ") o.info.codec = "pcm-u8";
                else if (T === "in24") o.info.codec = o.info.pcmLittleEndian ? "pcm-s24" : "pcm-s24be";
                else if (T === "in32") o.info.codec = o.info.pcmLittleEndian ? "pcm-s32" : "pcm-s32be";
                else if (T === "fl32") o.info.codec = o.info.pcmLittleEndian ? "pcm-f32" : "pcm-f32be";
                else if (T === "fl64") o.info.codec = o.info.pcmLittleEndian ? "pcm-f64" : "pcm-f64be";
                else if (T === "ipcm") {
                  let S = o.info.pcmSampleSize;
                  o.info.pcmLittleEndian ? S === 16 ? o.info.codec = "pcm-s16" : S === 24 ? o.info.codec = "pcm-s24" : S === 32 ? o.info.codec = "pcm-s32" : (O._warn(`Invalid ipcm sample size ${S}.`), o.info.codec = null) : S === 16 ? o.info.codec = "pcm-s16be" : S === 24 ? o.info.codec = "pcm-s24be" : S === 32 ? o.info.codec = "pcm-s32be" : (O._warn(`Invalid ipcm sample size ${S}.`), o.info.codec = null);
                } else if (T === "fpcm") {
                  let S = o.info.pcmSampleSize;
                  o.info.pcmLittleEndian ? S === 32 ? o.info.codec = "pcm-f32" : S === 64 ? o.info.codec = "pcm-f64" : (O._warn(`Invalid fpcm sample size ${S}.`), o.info.codec = null) : S === 32 ? o.info.codec = "pcm-f32be" : S === 64 ? o.info.codec = "pcm-f64be" : (O._warn(`Invalid fpcm sample size ${S}.`), o.info.codec = null);
                } else if (T === "lpcm" && k !== null) {
                  let S = h + 7 >> 3, w = !!(k & 1), A = !!(k & 2), C = k & 4 ? -1 : 0;
                  h > 0 && h <= 64 && (w ? h === 32 ? o.info.codec = A ? "pcm-f32be" : "pcm-f32" : h === 64 && (o.info.codec = A ? "pcm-f64be" : "pcm-f64") : C & 1 << S - 1 ? S === 1 ? o.info.codec = "pcm-s8" : S === 2 ? o.info.codec = A ? "pcm-s16be" : "pcm-s16" : S === 3 ? o.info.codec = A ? "pcm-s24be" : "pcm-s24" : S === 4 && (o.info.codec = A ? "pcm-s32be" : "pcm-s32") : S === 1 && (o.info.codec = "pcm-u8")), o.info.codec === null && O._warn("Unsupported PCM format.");
                } else T === null ? O._warn("Unknown encrypted audio codec due to missing frma box.") : O._warn(`Unsupported audio codec (sample entry type '${m.name}').`);
              }
              e.filePos = d + m.totalSize;
            }
          }
          break;
        case "frma":
          {
            let o = this.currentTrack;
            if (!o) break;
            let l = ae(e, 4).toLowerCase();
            o.frmaCodecString = l;
          }
          break;
        case "schm":
          {
            let o = this.currentTrack;
            if (!o) break;
            e.skip(4);
            let c = ae(e, 4);
            c === "cenc" || c === "cens" || c === "cbcs" ? o.encryptionInfo = { scheme: c, defaultKid: null, defaultIsProtected: null, defaultPerSampleIvSize: null, defaultConstantIv: null, defaultCryptByteBlock: null, defaultSkipByteBlock: null } : O._warn(`Unsupported encryption scheme '${c}'.`);
          }
          break;
        case "tenc":
          {
            let o = this.currentTrack;
            if (!o || !o.encryptionInfo) break;
            let c = H(e);
            e.skip(3), e.skip(1);
            let l = H(e);
            if (c > 0 ? (o.encryptionInfo.defaultCryptByteBlock = l >> 4, o.encryptionInfo.defaultSkipByteBlock = l & 15) : (o.encryptionInfo.defaultCryptByteBlock = 0, o.encryptionInfo.defaultSkipByteBlock = 0), o.encryptionInfo.defaultIsProtected = H(e) !== 0, o.encryptionInfo.defaultPerSampleIvSize = H(e), o.encryptionInfo.defaultKid = ni(U(e, 16)), o.encryptionInfo.defaultPerSampleIvSize > 16) throw new Error("Invalid tenc box: IV size must not exceed 16 bytes.");
            if (o.encryptionInfo.defaultIsProtected && o.encryptionInfo.defaultPerSampleIvSize === 0) {
              let u = H(e);
              if (u > 16) throw new Error("Invalid tenc box: IV size must not exceed 16 bytes.");
              let d = new Uint8Array(16);
              d.set(U(e, u), 0), o.encryptionInfo.defaultConstantIv = d;
            }
          }
          break;
        case "avcC":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "video" || n.contentSize === 0) break;
            o.info.codecDescription = U(e, n.contentSize);
            let c = fr(o.info.codecDescription)?.sequenceParameterSets[0], l = c && Gt(c);
            l && Lm(o, l.pixelAspectRatio);
          }
          break;
        case "hvcC":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "video" || n.contentSize === 0) break;
            o.info.codecDescription = U(e, n.contentSize);
            let c = gn(o.info.codecDescription)?.arrays.find((u) => u.nalUnitType === 33)?.nalUnits[0], l = c && Ni(c);
            l && Lm(o, l.pixelAspectRatio);
          }
          break;
        case "vpcC":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "video") break;
            e.skip(4);
            let c = H(e), l = H(e), u = H(e), d = u >> 4, m = u >> 1 & 7, f = u & 1, p = H(e), g = H(e), h = H(e);
            o.info.vp9CodecInfo = { profile: c, level: l, bitDepth: d, chromaSubsampling: m, videoFullRangeFlag: f, colourPrimaries: p, transferCharacteristics: g, matrixCoefficients: h };
          }
          break;
        case "av1C":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "video") break;
            e.skip(1);
            let c = H(e), l = c >> 5, u = c & 31, d = H(e), m = d >> 7, f = d >> 6 & 1, p = d >> 5 & 1, g = d >> 4 & 1, h = d >> 3 & 1, y = d >> 2 & 1, k = d & 3, T = l === 2 && f ? p ? 12 : 10 : f ? 10 : 8;
            e.skip(1);
            let S = U(e, n.contentSize - 4), w = mi(S);
            o.info.av1CodecInfo = { profile: l, level: u, tier: m, bitDepth: T, monochrome: g, chromaSubsamplingX: h, chromaSubsamplingY: y, chromaSamplePosition: k, videoFullRangeFlag: w?.videoFullRangeFlag ?? 0, colourPrimaries: w?.colourPrimaries ?? 2, transferCharacteristics: w?.transferCharacteristics ?? 2, matrixCoefficients: w?.matrixCoefficients ?? 2 };
          }
          break;
        case "colr":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "video") break;
            let c = ae(e, 4);
            if (c !== "nclx" && c !== "nclc") break;
            let l = me(e), u = me(e), d = me(e), m;
            c === "nclx" && (m = !!(H(e) & 128)), o.info.colorSpace = { primaries: bt[l], transfer: yt[u], matrix: kt[d], fullRange: m };
          }
          break;
        case "pasp":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "video") break;
            let c = B(e), l = B(e);
            c > 0 && l > 0 && (o.info.squarePixelWidth = o.info.width, o.info.squarePixelHeight = o.info.height, c > l ? o.info.squarePixelWidth = Math.round(o.info.width * c / l) : o.info.squarePixelHeight = Math.round(o.info.height * l / c));
          }
          break;
        case "btrt":
          {
            let o = this.currentTrack;
            if (!o) break;
            e.skip(4);
            let c = B(e), l = B(e);
            o.maxBitrate = c > 0 ? c : null, o.avgBitrate = l > 0 ? l : null;
          }
          break;
        case "wave":
          this.readContiguousBoxes(e.slice(a, n.contentSize));
          break;
        case "esds":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "audio") break;
            e.skip(4);
            let { objectTypeIndication: c, decoderSpecificInfo: l } = po(e);
            if (c === 64 || c === 103 ? (o.info.codec = "aac", o.info.aacCodecInfo = { isMpeg2: c === 103, objectType: null }) : c === 105 || c === 107 ? o.info.codec = "mp3" : c === 221 ? o.info.codec = "vorbis" : c === 169 ? o.info.codec = "dts" : O._warn(`Unsupported audio codec (objectTypeIndication ${c}) - discarding track.`), l && (o.info.codecDescription = l, o.info.codec === "aac")) {
              let u = Tt(o.info.codecDescription);
              u.outputNumberOfChannels !== null && (o.info.numberOfChannels = u.outputNumberOfChannels), u.outputSampleRate !== null && (o.info.sampleRate = u.outputSampleRate);
            }
          }
          break;
        case "enda":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "audio") break;
            o.info.pcmLittleEndian = !!(me(e) & 255);
          }
          break;
        case "pcmC":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "audio") break;
            e.skip(4);
            let c = H(e);
            o.info.pcmLittleEndian = !!(c & 1), o.info.pcmSampleSize = H(e);
          }
          break;
        case "srat":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "audio") break;
            e.skip(4), o.info.sampleRate = B(e);
          }
          break;
        case "dOps":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "audio") break;
            e.skip(1);
            let c = H(e), l = me(e), u = B(e), d = Aa(e), m = H(e), f = m !== 0 ? U(e, n.contentSize - 11) : new Uint8Array(0), p = new Uint8Array(19 + f.byteLength), g = new DataView(p.buffer);
            g.setUint32(0, 1332770163, false), g.setUint32(4, 1214603620, false), g.setUint8(8, 1), g.setUint8(9, c), g.setUint16(10, l, true), g.setUint32(12, u, true), g.setInt16(16, d, true), g.setUint8(18, m), p.set(f, 19), o.info.codecDescription = p, o.info.numberOfChannels = c;
          }
          break;
        case "dfLa":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "audio") break;
            e.skip(4);
            let c = 127, l = 128, u = e.filePos;
            for (; e.filePos < s; ) {
              let g = H(e), h = Xt(e);
              if ((g & c) === 0) {
                e.skip(10);
                let k = B(e), T = k >>> 12, S = (k >> 9 & 7) + 1;
                o.info.sampleRate = T, o.info.numberOfChannels = S, e.skip(20);
              } else e.skip(h);
              if (g & l) break;
            }
            let d = e.filePos;
            e.filePos = u;
            let m = U(e, d - u), f = new Uint8Array(4 + m.byteLength);
            new DataView(f.buffer).setUint32(0, 1716281667, false), f.set(m, 4), o.info.codecDescription = f;
          }
          break;
        case "dac3":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "audio") break;
            let c = U(e, 3), l = new K(c), u = l.readBits(2);
            l.skipBits(8);
            let d = l.readBits(3), m = l.readBits(1);
            u < 3 && (o.info.sampleRate = Ui[u]), o.info.numberOfChannels = la[d] + m;
          }
          break;
        case "dec3":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "audio") break;
            let c = U(e, n.contentSize), l = am(c);
            if (!l) {
              O._warn("Invalid dec3 box contents, ignoring.");
              break;
            }
            let u = Is(l);
            u !== null && (o.info.sampleRate = u), o.info.numberOfChannels = vs(l);
          }
          break;
        case "ddts":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "audio") break;
            let c = U(e, Math.min(n.contentSize, Rs)), l = cm(c);
            if (!l) {
              O._warn("Invalid ddts box contents, ignoring.");
              break;
            }
            o.info.sampleRate = l.sampleRate, l.numberOfChannels !== null && (o.info.numberOfChannels = l.numberOfChannels);
          }
          break;
        case "dmlp":
          {
            let o = this.currentTrack;
            if (!o || o.info?.type !== "audio") break;
            let c = B(e), l = c >>> 28;
            if (l === 15) {
              O._warn("Invalid dmlp box contents, ignoring.");
              break;
            }
            o.info.sampleRate = (l & 8 ? 44100 : 48e3) << (l & 7);
            let u = c >>> 15 & 31, m = c & 8191 || u, f = 0;
            for (let p = 0; p < zm.length; p++) m & 1 << p && (f += zm[p]);
            o.info.numberOfChannels = f;
          }
          break;
        case "stts":
          {
            let o = this.currentTrack;
            if (!o || !o.sampleTable) break;
            e.skip(4);
            let c = B(e), l = 0, u = 0;
            for (let d = 0; d < c; d++) {
              let m = B(e), f = B(e);
              o.sampleTable.sampleTimingEntries.push({ startIndex: l, startDecodeTimestamp: u, count: m, delta: f }), l += m, u += m * f;
            }
          }
          break;
        case "ctts":
          {
            let o = this.currentTrack;
            if (!o || !o.sampleTable) break;
            e.skip(4);
            let c = B(e), l = 0;
            for (let u = 0; u < c; u++) {
              let d = B(e), m = Hr(e);
              o.sampleTable.sampleCompositionTimeOffsets.push({ startIndex: l, count: d, offset: m, startTimestamp: -1, lastTimestamp: -1, maxLastTimestamp: -1 }), l += d;
            }
          }
          break;
        case "stsz":
          {
            let o = this.currentTrack;
            if (!o || !o.sampleTable) break;
            e.skip(4);
            let c = B(e), l = B(e);
            if (c === 0) for (let u = 0; u < l; u++) {
              let d = B(e);
              o.sampleTable.sampleSizes.push(d);
            }
            else o.sampleTable.sampleSizes.push(c);
            o.sampleTable.sampleCount = l;
          }
          break;
        case "stz2":
          {
            let o = this.currentTrack;
            if (!o || !o.sampleTable) break;
            e.skip(4), e.skip(3);
            let c = H(e), l = B(e);
            if (c !== 4 && c !== 8 && c !== 16) throw new Error(`Invalid stz2 box: unsupported field size ${c}.`);
            let u = U(e, Math.ceil(l * c / 8)), d = new K(u);
            for (let m = 0; m < l; m++) {
              let f = d.readBits(c);
              o.sampleTable.sampleSizes.push(f);
            }
            o.sampleTable.sampleCount = l;
          }
          break;
        case "stss":
          {
            let o = this.currentTrack;
            if (!o || !o.sampleTable) break;
            e.skip(4), o.sampleTable.keySampleIndices = [];
            let c = B(e);
            for (let l = 0; l < c; l++) {
              let u = B(e) - 1;
              o.sampleTable.keySampleIndices.push(u);
            }
            o.sampleTable.keySampleIndices.sort((l, u) => l - u), o.sampleTable.keySampleIndices[0] !== 0 && o.sampleTable.keySampleIndices.unshift(0);
          }
          break;
        case "stsc":
          {
            let o = this.currentTrack;
            if (!o || !o.sampleTable) break;
            e.skip(4);
            let c = B(e), l = 0;
            for (let d = 0; d < c; d++) {
              let m = B(e) - 1, f = B(e), p = B(e), g = J(o.sampleTable.sampleToChunk);
              if (g && m <= g.startChunkIndex) {
                l++;
                continue;
              }
              o.sampleTable.sampleToChunk.push({ startSampleIndex: -1, startChunkIndex: m, samplesPerChunk: f, sampleDescriptionIndex: p });
            }
            l > 0 && O._warn(`Skipped ${l} invalid stsc entries whose chunk indices weren't strictly increasing.`);
            let u = 0;
            for (let d = 0; d < o.sampleTable.sampleToChunk.length; d++) if (o.sampleTable.sampleToChunk[d].startSampleIndex = u, d < o.sampleTable.sampleToChunk.length - 1) {
              let f = o.sampleTable.sampleToChunk[d + 1].startChunkIndex - o.sampleTable.sampleToChunk[d].startChunkIndex;
              u += f * o.sampleTable.sampleToChunk[d].samplesPerChunk;
            }
          }
          break;
        case "stco":
          {
            let o = this.currentTrack;
            if (!o || !o.sampleTable) break;
            e.skip(4);
            let c = B(e);
            for (let l = 0; l < c; l++) {
              let u = B(e);
              o.sampleTable.chunkOffsets.push(u);
            }
          }
          break;
        case "co64":
          {
            let o = this.currentTrack;
            if (!o || !o.sampleTable) break;
            e.skip(4);
            let c = B(e);
            for (let l = 0; l < c; l++) {
              let u = qe(e);
              o.sampleTable.chunkOffsets.push(u);
            }
          }
          break;
        case "mvex":
          this.isFragmented = true, this.readContiguousBoxes(e.slice(a, n.contentSize));
          break;
        case "mehd":
          {
            let o = H(e);
            e.skip(3);
            let c = o === 1 ? qe(e) : B(e);
            this.movieDurationInTimescale = c;
          }
          break;
        case "trex":
          {
            e.skip(4);
            let o = B(e), c = B(e), l = B(e), u = B(e), d = B(e);
            this.fragmentTrackDefaults.set(o, { trackId: o, defaultSampleDescriptionIndex: c, defaultSampleDuration: l, defaultSampleSize: u, defaultSampleFlags: d });
          }
          break;
        case "tfra":
          {
            let o = H(e);
            e.skip(3);
            let c = B(e), l = this.idToTrack.get(c);
            if (!l) break;
            let u = B(e), d = (u & 48) >> 4, m = (u & 12) >> 2, f = u & 3, p = [H, me, Xt, B], g = p[d], h = p[m], y = p[f], k = B(e);
            for (let T = 0; T < k; T++) {
              let S = o === 1 ? qe(e) : B(e), w = o === 1 ? qe(e) : B(e);
              g(e);
              let A = h(e), C = y(e);
              A >= 1 && C >= 1 && l.fragmentLookupTable.push({ timestamp: S, moofOffset: w, trunNumber: A, sampleNumber: C });
            }
          }
          break;
        case "moof":
          {
            if (this.currentFragment) break;
            this.currentFragment = { moofOffset: r, moofSize: n.totalSize, implicitBaseDataOffset: r, trackData: /* @__PURE__ */ new Map(), psshBoxes: [], sampleCount: 0 };
            try {
              this.readContiguousBoxes(e.slice(a, n.contentSize));
            } catch (o) {
              throw this.currentFragment = null, o;
            } finally {
              this.currentTrack = null, this.currentFragmentTrackState = null;
            }
          }
          break;
        case "traf":
          {
            if (!this.currentFragment || this.isReadingTraf) break;
            this.isReadingTraf = true;
            try {
              this.readContiguousBoxes(e.slice(a, n.contentSize));
            } finally {
              this.isReadingTraf = false;
            }
            let o = this.currentFragmentTrackState;
            if (this.currentFragmentTrackState = null, this.currentTrack) {
              b(o);
              let c = this.currentFragment.trackData.get(this.currentTrack.id);
              e: if (c) {
                if (c.samples.length === 0) {
                  this.currentFragment.trackData.delete(this.currentTrack.id);
                  break e;
                }
                c.presentationTimestamps = c.samples.map((d, m) => ({ presentationTimestamp: d.presentationTimestamp, sampleIndex: m })).sort((d, m) => d.presentationTimestamp - m.presentationTimestamp);
                for (let d = 0; d < c.presentationTimestamps.length; d++) {
                  let m = c.presentationTimestamps[d], f = c.samples[m.sampleIndex];
                  if (c.firstKeyFrameTimestamp === null && f.isKeyFrame && (c.firstKeyFrameTimestamp = f.presentationTimestamp), d < c.presentationTimestamps.length - 1) {
                    let g = c.presentationTimestamps[d + 1].presentationTimestamp - m.presentationTimestamp;
                    f.duration = g;
                  }
                }
                let l = c.samples[c.presentationTimestamps[0].sampleIndex], u = c.samples[J(c.presentationTimestamps).sampleIndex];
                c.startTimestamp = l.presentationTimestamp, c.endTimestamp = u.presentationTimestamp + u.duration, c.endDecodeTimestamp = o.currentTimestamp, o.startTimestamp !== null && (ao(c, o.startTimestamp), c.startTimestampIsFinal = true), o.encryptionAuxInfo && !c.samples[0].encryption && (c.encryptionAuxInfo = o.encryptionAuxInfo);
              }
              this.currentTrack = null;
            }
          }
          break;
        case "pssh":
          {
            if (this.input._formatOptions.isobmff?._suppressPsshParsing) break;
            let o = io(U(e, n.contentSize));
            this.currentFragment ? this.currentFragment.psshBoxes.push(o) : this.currentTrack || this.psshBoxes.push(o);
          }
          break;
        case "tfhd":
          {
            if (!this.currentFragment || !this.isReadingTraf || this.currentFragmentTrackState) break;
            e.skip(1);
            let o = Xt(e), c = !!(o & 1), l = !!(o & 2), u = !!(o & 8), d = !!(o & 16), m = !!(o & 32), f = !!(o & 65536), p = !!(o & 131072), g = B(e), h = this.fragmentTrackDefaults.get(g), y = { baseDataOffset: this.currentFragment.implicitBaseDataOffset, sampleDescriptionIndex: h?.defaultSampleDescriptionIndex ?? null, defaultSampleDuration: h?.defaultSampleDuration ?? null, defaultSampleSize: h?.defaultSampleSize ?? null, defaultSampleFlags: h?.defaultSampleFlags ?? null, startTimestamp: null, encryptionAuxInfo: null, currentOffset: null, currentTimestamp: 0 };
            this.currentFragmentTrackState = y, c ? y.baseDataOffset = qe(e) : p && (y.baseDataOffset = this.currentFragment.moofOffset), l && (y.sampleDescriptionIndex = B(e)), u && (y.defaultSampleDuration = B(e)), d && (y.defaultSampleSize = B(e)), m && (y.defaultSampleFlags = B(e)), f && (y.defaultSampleDuration = 0);
            let k = this.idToTrack.get(g);
            if (!k) break;
            if (this.currentFragment.trackData.has(g)) {
              O._warn(`Multiple traf boxes for track ${g} in the same moof box; ignoring the samples of all but the first.`);
              break;
            }
            this.currentTrack = k;
          }
          break;
        case "tfdt":
          {
            if (!this.currentFragmentTrackState) break;
            let o = H(e);
            e.skip(3);
            let c = o === 0 ? B(e) : qe(e);
            this.currentFragmentTrackState.startTimestamp = c;
          }
          break;
        case "trun":
          {
            let o = this.currentFragmentTrackState;
            if (!o || !this.currentFragment) break;
            let c = this.currentTrack;
            e.skip(1);
            let l = Xt(e), u = !!(l & 1), d = !!(l & 4), m = !!(l & 256), f = !!(l & 512), p = !!(l & 1024), g = !!(l & 2048), h = B(e), { defaultSampleDuration: y, defaultSampleSize: k, defaultSampleFlags: T } = o;
            if (h > 0 && (!m && y === null || !f && k === null || !p && T === null)) throw new Error("Invalid trun box: sample values are missing and there are no defaults.");
            if (this.currentFragment.sampleCount += h, this.currentFragment.sampleCount > 2 ** 20) throw new Error("Too many (> 2^20) samples in fragment.");
            let S = null;
            u && (S = Hr(e));
            let w = null;
            d && (w = B(e));
            let A = S !== null ? o.baseDataOffset + S : o.currentOffset ?? o.baseDataOffset, C = null;
            c && (C = this.currentFragment.trackData.get(c.id) ?? null, C || (C = { track: c, startTimestamp: 0, endTimestamp: 0, endDecodeTimestamp: 0, firstKeyFrameTimestamp: null, samples: [], presentationTimestamps: [], startTimestampIsFinal: false, trunSampleCounts: [], encryptionAuxInfo: null }, this.currentFragment.trackData.set(c.id, C)), C.trunSampleCounts.push(h));
            for (let E = 0; E < h; E++) {
              let I;
              m ? I = B(e) : I = y;
              let x;
              f ? x = B(e) : x = k;
              let P;
              p ? P = B(e) : P = T, E === 0 && w !== null && (P = w);
              let v = 0;
              g && (v = Hr(e)), C?.samples.push({ presentationTimestamp: o.currentTimestamp + v, duration: I, byteOffset: A, byteSize: x, isKeyFrame: !(P & 65536), encryption: null }), A += x, o.currentTimestamp += I;
            }
            o.currentOffset = A, this.currentFragment.implicitBaseDataOffset = A;
          }
          break;
        case "saiz":
          {
            let o = this.currentTrack;
            if (!o || !o.encryptionInfo) break;
            if (e.skip(1), Xt(e) & 1) {
              let f = ae(e, 4), p = B(e);
              if (f !== o.encryptionInfo.scheme || p !== 0) break;
            }
            let l = H(e), u = B(e), d = null;
            l === 0 && u > 0 && (d = U(e, u));
            let m = Wm(o, this.currentFragmentTrackState);
            m.defaultSampleInfoSize = l, m.sampleSizes = d, m.sampleCount = u;
          }
          break;
        case "saio":
          {
            let o = this.currentTrack;
            if (!o || !o.encryptionInfo) break;
            let c = H(e);
            if (Xt(e) & 1) {
              let f = ae(e, 4), p = B(e);
              if (f !== o.encryptionInfo.scheme || p !== 0) break;
            }
            let u = B(e);
            if (u === 0) break;
            u > 1 && O._warn("Multiple saio entries are not supported; using the first offset only.");
            let d = c === 0 ? B(e) : Number(qe(e));
            this.currentFragment && (b(this.currentFragmentTrackState), d += this.currentFragmentTrackState.baseDataOffset);
            let m = Wm(o, this.currentFragmentTrackState);
            m.offset = d;
          }
          break;
        case "senc":
          {
            let o = this.currentTrack;
            if (!o || !o.encryptionInfo) break;
            let c = this.currentFragment?.trackData.get(o.id);
            if (!c) break;
            e.skip(1);
            let u = !!(Xt(e) & 2), d = B(e), m = o.encryptionInfo.defaultPerSampleIvSize;
            if (m === null) throw new Error("Invalid file: encrypted track is missing its tenc box.");
            for (let f = 0; f < Math.min(d, c.samples.length); f++) {
              let p = new Uint8Array(16);
              if (m > 0) p.set(U(e, m), 0);
              else if (o.encryptionInfo.defaultConstantIv) p.set(o.encryptionInfo.defaultConstantIv, 0);
              else throw new Error("Invalid file: encrypted sample has no IV.");
              let g = null;
              if (u) {
                let y = me(e);
                g = [];
                for (let k = 0; k < y; k++) {
                  let T = me(e), S = B(e);
                  g.push({ clearLen: T, protectedLen: S });
                }
              }
              let h = c.samples[f];
              h.encryption = { iv: p, subsamples: g };
            }
          }
          break;
        case "udta":
          {
            let o = this.iterateContiguousBoxes(e.slice(a, n.contentSize));
            for (let { boxInfo: c, slice: l } of o) {
              if (c.name !== "meta" && !this.currentTrack) {
                let u = l.filePos;
                this.metadataTags.raw ??= {}, c.name[0] === "\xA9" ? this.metadataTags.raw[c.name] ??= St(l) : this.metadataTags.raw[c.name] ??= U(l, c.contentSize), l.filePos = u;
              }
              switch (c.name) {
                case "meta":
                  l.skip(-c.headerSize), this.traverseBox(l);
                  break;
                case "\xA9nam":
                  this.currentTrack ? this.currentTrack.name = St(l) : this.metadataTags.title ??= St(l);
                  break;
                case "name":
                  this.currentTrack ? this.currentTrack.name = ge.decode(U(l, c.contentSize)) : this.metadataTags.title ??= St(l);
                  break;
                case "\xA9des":
                  this.currentTrack || (this.metadataTags.description ??= St(l));
                  break;
                case "\xA9ART":
                  this.currentTrack || (this.metadataTags.artist ??= St(l));
                  break;
                case "\xA9alb":
                  this.currentTrack || (this.metadataTags.album ??= St(l));
                  break;
                case "albr":
                  this.currentTrack || (this.metadataTags.albumArtist ??= St(l));
                  break;
                case "\xA9gen":
                  this.currentTrack || (this.metadataTags.genre ??= St(l));
                  break;
                case "\xA9day":
                  if (!this.currentTrack) {
                    let u = Kt(St(l));
                    u && (this.metadataTags.date ??= u);
                  }
                  break;
                case "\xA9cmt":
                  this.currentTrack || (this.metadataTags.comment ??= St(l));
                  break;
                case "\xA9lyr":
                  this.currentTrack || (this.metadataTags.lyrics ??= St(l));
                  break;
              }
            }
          }
          break;
        case "meta":
          {
            if (this.currentTrack) break;
            let c = B(e) !== 0;
            this.currentMetadataKeys = /* @__PURE__ */ new Map(), c ? this.readContiguousBoxes(e.slice(a, n.contentSize)) : this.readContiguousBoxes(e.slice(a + 4, n.contentSize - 4)), this.currentMetadataKeys = null;
          }
          break;
        case "keys":
          {
            if (!this.currentMetadataKeys) break;
            e.skip(4);
            let o = B(e);
            for (let c = 0; c < o; c++) {
              let l = B(e);
              if (l < 8) throw new Error("Invalid keys box: key size must be at least 8.");
              e.skip(4);
              let u = ge.decode(U(e, l - 8));
              this.currentMetadataKeys.set(c + 1, u);
            }
          }
          break;
        case "ilst":
          {
            if (!this.currentMetadataKeys) break;
            let o = this.iterateContiguousBoxes(e.slice(a, n.contentSize));
            for (let { boxInfo: c, slice: l } of o) {
              let u = c.name, d = (u.charCodeAt(0) << 24) + (u.charCodeAt(1) << 16) + (u.charCodeAt(2) << 8) + u.charCodeAt(3);
              this.currentMetadataKeys.has(d) && (u = this.currentMetadataKeys.get(d));
              let m = Zm(l);
              switch (this.metadataTags.raw ??= {}, this.metadataTags.raw[u] ??= m, u) {
                case "\xA9nam":
                case "titl":
                case "com.apple.quicktime.title":
                case "title":
                  typeof m == "string" && (this.metadataTags.title ??= m);
                  break;
                case "\xA9des":
                case "desc":
                case "dscp":
                case "com.apple.quicktime.description":
                case "description":
                  typeof m == "string" && (this.metadataTags.description ??= m);
                  break;
                case "\xA9ART":
                case "com.apple.quicktime.artist":
                case "artist":
                  typeof m == "string" && (this.metadataTags.artist ??= m);
                  break;
                case "\xA9alb":
                case "albm":
                case "com.apple.quicktime.album":
                case "album":
                  typeof m == "string" && (this.metadataTags.album ??= m);
                  break;
                case "aART":
                case "album_artist":
                  typeof m == "string" && (this.metadataTags.albumArtist ??= m);
                  break;
                case "\xA9cmt":
                case "com.apple.quicktime.comment":
                case "comment":
                  typeof m == "string" && (this.metadataTags.comment ??= m);
                  break;
                case "\xA9gen":
                case "gnre":
                case "com.apple.quicktime.genre":
                case "genre":
                  typeof m == "string" && (this.metadataTags.genre ??= m);
                  break;
                case "\xA9lyr":
                case "lyrics":
                  typeof m == "string" && (this.metadataTags.lyrics ??= m);
                  break;
                case "\xA9day":
                case "rldt":
                case "com.apple.quicktime.creationdate":
                case "date":
                  if (typeof m == "string") {
                    let f = Kt(m);
                    f && (this.metadataTags.date ??= f);
                  }
                  break;
                case "tmpo":
                  if (m instanceof Uint8Array && m.length >= 2) {
                    let f = N(m).getInt16(0, false);
                    f > 0 && (this.metadataTags.beatsPerMinute ??= f);
                  }
                  break;
                case "covr":
                case "com.apple.quicktime.artwork":
                  m instanceof Bt ? (this.metadataTags.images ??= [], this.metadataTags.images.push({ data: m.data, kind: "coverFront", mimeType: m.mimeType })) : m instanceof Uint8Array && (this.metadataTags.images ??= [], this.metadataTags.images.push({ data: m, kind: "coverFront", mimeType: "image/*" }));
                  break;
                case "track":
                  if (typeof m == "string") {
                    let f = m.split("/"), p = Number.parseInt(f[0], 10), g = f[1] && Number.parseInt(f[1], 10);
                    Number.isInteger(p) && p > 0 && (this.metadataTags.trackNumber ??= p), g && Number.isInteger(g) && g > 0 && (this.metadataTags.tracksTotal ??= g);
                  }
                  break;
                case "trkn":
                  if (m instanceof Uint8Array && m.length >= 6) {
                    let f = N(m), p = f.getUint16(2, false), g = f.getUint16(4, false);
                    p > 0 && (this.metadataTags.trackNumber ??= p), g > 0 && (this.metadataTags.tracksTotal ??= g);
                  }
                  break;
                case "disc":
                case "disk":
                  if (m instanceof Uint8Array && m.length >= 6) {
                    let f = N(m), p = f.getUint16(2, false), g = f.getUint16(4, false);
                    p > 0 && (this.metadataTags.discNumber ??= p), g > 0 && (this.metadataTags.discsTotal ??= g);
                  }
                  break;
              }
            }
          }
          break;
      }
      return e.filePos = s, true;
    }
  };
  var co = class {
    constructor(t) {
      this.internalTrack = t;
      this.packetToSampleIndex = /* @__PURE__ */ new WeakMap();
      this.packetToFragmentLocation = /* @__PURE__ */ new WeakMap();
      this.nextEac3Frames = /* @__PURE__ */ new WeakMap();
    }
    getNumber() {
      let t = this.internalTrack.demuxer, e = this.internalTrack.trackBacking.getType(), r = 0;
      for (let n of t.tracks) if (n.trackBacking.getType() === e && r++, n === this.internalTrack) break;
      return r;
    }
    getCodec() {
      throw new Error("Not implemented on base class.");
    }
    getInternalCodecId() {
      return this.internalTrack.internalCodecId;
    }
    getName() {
      return this.internalTrack.name;
    }
    getLanguageCode() {
      return this.internalTrack.languageCode;
    }
    getTimeResolution() {
      return this.internalTrack.timescale;
    }
    isRelativeToUnixEpoch() {
      return false;
    }
    getUnixTimeForTimestamp() {
      return null;
    }
    getDisposition() {
      return this.internalTrack.disposition;
    }
    getPairingMask() {
      return 1n;
    }
    getBitrate() {
      return this.internalTrack.maxBitrate;
    }
    getAverageBitrate() {
      return this.internalTrack.avgBitrate;
    }
    async getDurationFromMetadata() {
      let t = this.internalTrack;
      return t.durationInMediaTimescale <= 0 || t.demuxer.isFragmented && t.demuxer.getSampleTableForTrack(t).sampleCount > 0 ? null : (b(t.trackBacking), ((await t.trackBacking.getFirstPacket({ metadataOnly: true }))?.timestamp ?? 0) + t.durationInMediaTimescale / t.timescale);
    }
    async getLiveRefreshInterval() {
      return null;
    }
    async getFirstPacket(t) {
      let e = await this.fetchPacketForSampleIndex(0, t);
      return e || !this.internalTrack.demuxer.isFragmented ? e : this.fetchFirstFragmentedPacket(false, t);
    }
    mapTimestampIntoTimescale(t) {
      return Me(t * this.internalTrack.timescale) + this.internalTrack.editListOffset;
    }
    async getPacket(t, e) {
      let r = this.mapTimestampIntoTimescale(t), n = this.internalTrack.demuxer.getSampleTableForTrack(this.internalTrack), a = kl(n, r), s = await this.fetchPacketForSampleIndex(a, e, r);
      if (!this.internalTrack.demuxer.isFragmented) return s;
      let o = await this.performFragmentedLookup(null, (c) => {
        let l = c.trackData.get(this.internalTrack.id);
        if (!l) return { sampleIndex: -1, correctSampleFound: false };
        let u = j(l.presentationTimestamps, r, (f) => f.presentationTimestamp), d = u !== -1 ? l.presentationTimestamps[u].sampleIndex : -1, m = u !== -1 && r < l.endTimestamp;
        return { sampleIndex: d, correctSampleFound: m };
      }, r, r, e);
      return !s || !o ? s ?? o : s.timestamp > o.timestamp ? s : o;
    }
    async getNextPacket(t, e) {
      let r = this.nextEac3Frames.get(t);
      if (r) return r;
      let n = this.packetToSampleIndex.get(t);
      if (n !== void 0) {
        let s = await this.fetchPacketForSampleIndex(n + 1, e);
        return s || !this.internalTrack.demuxer.isFragmented ? s : this.fetchFirstFragmentedPacket(false, e);
      }
      let a = this.packetToFragmentLocation.get(t);
      if (a === void 0) throw new Error("Packet was not created from this track.");
      return this.performFragmentedLookup(a.fragment, (s) => {
        if (s === a.fragment) {
          let o = s.trackData.get(this.internalTrack.id);
          if (a.sampleIndex + 1 < o.samples.length) return { sampleIndex: a.sampleIndex + 1, correctSampleFound: true };
        } else if (s.trackData.get(this.internalTrack.id)) return { sampleIndex: 0, correctSampleFound: true };
        return { sampleIndex: -1, correctSampleFound: false };
      }, -1 / 0, 1 / 0, e);
    }
    async getKeyPacket(t, e) {
      let r = this.mapTimestampIntoTimescale(t), n = this.internalTrack.demuxer.getSampleTableForTrack(this.internalTrack), a = Kh(n, r), s = await this.fetchPacketForSampleIndex(a, e, r);
      if (!this.internalTrack.demuxer.isFragmented) return s;
      let o = await this.performFragmentedLookup(null, (c) => {
        let l = c.trackData.get(this.internalTrack.id);
        if (!l) return { sampleIndex: -1, correctSampleFound: false };
        let u = sr(l.presentationTimestamps, (f) => l.samples[f.sampleIndex].isKeyFrame && f.presentationTimestamp <= r), d = u !== -1 ? l.presentationTimestamps[u].sampleIndex : -1, m = u !== -1 && r < l.endTimestamp;
        return { sampleIndex: d, correctSampleFound: m };
      }, r, r, e, true);
      return !s || !o ? s ?? o : s.timestamp > o.timestamp ? s : o;
    }
    async getNextKeyPacket(t, e) {
      let r = this.nextEac3Frames.get(t);
      if (r) return r;
      let n = this.packetToSampleIndex.get(t);
      if (n !== void 0) {
        let s = this.internalTrack.demuxer.getSampleTableForTrack(this.internalTrack), o = jh(s, n), c = await this.fetchPacketForSampleIndex(o, e);
        return c || !this.internalTrack.demuxer.isFragmented ? c : this.fetchFirstFragmentedPacket(true, e);
      }
      let a = this.packetToFragmentLocation.get(t);
      if (a === void 0) throw new Error("Packet was not created from this track.");
      return this.performFragmentedLookup(a.fragment, (s) => {
        if (s === a.fragment) {
          let o = s.trackData.get(this.internalTrack.id);
          for (let c = a.sampleIndex + 1; c < o.samples.length; c++) if (o.samples[c].isKeyFrame) return { sampleIndex: c, correctSampleFound: true };
        } else {
          let o = s.trackData.get(this.internalTrack.id);
          if (o && o.firstKeyFrameTimestamp !== null) {
            let c = o.samples.findIndex((l) => l.isKeyFrame);
            return b(c !== -1), { sampleIndex: c, correctSampleFound: true };
          }
        }
        return { sampleIndex: -1, correctSampleFound: false };
      }, -1 / 0, 1 / 0, e);
    }
    fetchFirstFragmentedPacket(t, e) {
      return this.performFragmentedLookup(null, (r) => {
        let a = r.trackData.get(this.internalTrack.id)?.samples.findIndex((s) => !t || s.isKeyFrame) ?? -1;
        return { sampleIndex: a, correctSampleFound: a !== -1 };
      }, -1 / 0, 1 / 0, e);
    }
    async fetchPacketForSampleIndex(t, e, r = -1 / 0) {
      if (t === -1) return null;
      let n = this.internalTrack.demuxer.getSampleTableForTrack(this.internalTrack), a = Gh(n, t);
      if (!a) return null;
      let s;
      if (e.metadataOnly && this.internalTrack.info?.codec !== "eac3") s = Ae;
      else {
        let u = this.internalTrack.demuxer.reader.requestSlice(a.sampleOffset, a.sampleSize);
        if (R(u) && (u = await u), !u) return null;
        if (s = U(u, a.sampleSize), this.internalTrack.encryptionInfo) {
          let d = null;
          if (this.internalTrack.encryptionAuxInfo) {
            let m = await Xm(this.internalTrack.demuxer.reader, this.internalTrack.encryptionInfo, this.internalTrack.encryptionAuxInfo);
            t < m.length && (d = m[t]);
          }
          d ??= qm(this.internalTrack.encryptionInfo), d && (s = await Km(this.internalTrack, d, s, null));
        }
      }
      let o = (a.presentationTimestamp - this.internalTrack.editListOffset) / this.internalTrack.timescale, c = a.duration / this.internalTrack.timescale, l = new ee(s, a.isKeyFrame ? "key" : "delta", o, c, t, a.sampleSize);
      return this.internalTrack.info?.codec === "eac3" ? this.splitEac3Sample(l, e, r, this.packetToSampleIndex, t) : (this.packetToSampleIndex.set(l, t), l);
    }
    async fetchPacketInFragment(t, e, r, n) {
      if (e === -1) return null;
      let s = t.trackData.get(this.internalTrack.id).samples[e];
      b(s);
      let o;
      if (r.metadataOnly && this.internalTrack.info?.codec !== "eac3") o = Ae;
      else {
        let d = this.internalTrack.demuxer.reader.requestSlice(s.byteOffset, s.byteSize);
        if (R(d) && (d = await d), !d) return null;
        if (o = U(d, s.byteSize), this.internalTrack.encryptionInfo) {
          let m = s.encryption ?? qm(this.internalTrack.encryptionInfo);
          m && (o = await Km(this.internalTrack, m, o, t));
        }
      }
      let c = (s.presentationTimestamp - this.internalTrack.editListOffset) / this.internalTrack.timescale, l = s.duration / this.internalTrack.timescale, u = new ee(o, s.isKeyFrame ? "key" : "delta", c, l, t.moofOffset + e, s.byteSize);
      return this.internalTrack.info?.codec === "eac3" ? this.splitEac3Sample(u, r, n, this.packetToFragmentLocation, { fragment: t, sampleIndex: e }) : (this.packetToFragmentLocation.set(u, { fragment: t, sampleIndex: e }), u);
    }
    async performFragmentedLookup(t, e, r, n, a, s = false) {
      let { demuxer: o, fragmentLookupTable: c, fragmentPositionCache: l } = this.internalTrack, u = null, d = -1;
      if (t) {
        let { sampleIndex: g, correctSampleFound: h } = e(t);
        if (h) return this.fetchPacketInFragment(t, g, a, r);
        g !== -1 && (u = t, d = g);
      }
      let m = j(c, r, (g) => g.timestamp), f = j(l, r, (g) => g.startTimestamp), p = 1 / 0;
      for (; ; ) {
        for (; m !== -1 && c[m].moofOffset >= p; ) m--;
        for (; f !== -1 && (l[f].moofOffset >= p || s && !l[f].hasKeyFrame); ) f--;
        let g = Math.max(c[m]?.moofOffset ?? 0, l[f]?.moofOffset ?? 0) || null, h, y = null;
        t ? g === null || t.moofOffset >= g ? (h = t.moofOffset + t.moofSize, y = t) : h = g : h = g ?? 0;
        let k = y ? y.moofOffset : h;
        for (; h < p; ) {
          if (y) {
            let C = y.trackData.get(this.internalTrack.id);
            if (C && C.startTimestamp > n) break;
            y = null;
          }
          let T = o.fragmentSummaries.get(h);
          if (T && !T.trackIds.has(this.internalTrack.id)) {
            h += T.moofSize;
            continue;
          }
          let S = o.reader.requestSliceRange(h, Ot, br);
          if (R(S) && (S = await S), !S) break;
          let w = h, A = Lr(S);
          if (!A) break;
          if (A.name === "moof") {
            if (y = await o.readFragment(w), !y) break;
            let { sampleIndex: C, correctSampleFound: E } = e(y);
            if (E) return this.fetchPacketInFragment(y, C, a, r);
            C !== -1 && (u = y, d = C);
          }
          h = w + A.totalSize;
        }
        if (g === null || u && u.moofOffset >= g) break;
        p = k, t = null;
      }
      return u ? this.fetchPacketInFragment(u, d, a, r) : null;
    }
    splitEac3Sample(t, e, r, n, a) {
      let s = this.internalTrack.info;
      b(s?.type === "audio");
      let o = Es(t.data) ?? [{ offset: 0, size: t.data.byteLength, blockCount: 6 }], c = (r - this.internalTrack.editListOffset) / this.internalTrack.timescale, l = null, u = null, d = 0;
      for (let m = 0; m < o.length; m++) {
        let f = o[m], p = t.timestamp + 256 * d / s.sampleRate, g = o.length === 1 ? t.duration : 256 * f.blockCount / s.sampleRate, h = new ee(e.metadataOnly ? Ae : t.data.subarray(f.offset, f.offset + f.size), "key", p, g, 8 * t.sequenceNumber + m, f.size);
        n.set(h, a), u && this.nextEac3Frames.set(u, h), (m === 0 || p <= c) && (l = h), u = h, d += f.blockCount;
      }
      return b(l), l;
    }
  };
  var lo = class extends co {
    constructor(e) {
      super(e);
      this.decoderConfigPromise = null;
    }
    getType() {
      return "video";
    }
    getCodec() {
      return this.internalTrack.info.codec;
    }
    getCodedWidth() {
      return this.internalTrack.info.width;
    }
    getCodedHeight() {
      return this.internalTrack.info.height;
    }
    getSquarePixelWidth() {
      return this.internalTrack.info.squarePixelWidth;
    }
    getSquarePixelHeight() {
      return this.internalTrack.info.squarePixelHeight;
    }
    getTransformationMatrix() {
      return [...this.internalTrack.matrix];
    }
    async getColorSpace() {
      let e = await this.getDecoderConfig();
      return e ? { primaries: e.colorSpace?.primaries, transfer: e.colorSpace?.transfer, matrix: e.colorSpace?.matrix, fullRange: e.colorSpace?.fullRange } : this.internalTrack.info.colorSpace;
    }
    async canBeTransparent() {
      return this.internalTrack.info.codec === "prores" && (this.internalTrack.info.proresFormat === "ap4h" || this.internalTrack.info.proresFormat === "ap4x");
    }
    async getDecoderConfig() {
      return this.internalTrack.info.codec ? this.decoderConfigPromise ??= (async () => {
        if (this.internalTrack.info.codec === "avc" && !this.internalTrack.info.codecDescription) {
          let r = await this.getFirstPacket({});
          this.internalTrack.info.avcCodecInfo = r && mr(r.data);
        } else if (this.internalTrack.info.codec === "hevc" && !this.internalTrack.info.codecDescription) {
          let r = await this.getFirstPacket({});
          this.internalTrack.info.hevcCodecInfo = r && pr(r.data);
        } else if (this.internalTrack.info.codec === "vp9" && (!this.internalTrack.info.vp9CodecInfo || !em(this.internalTrack.info.vp9CodecInfo))) {
          let r = await this.getFirstPacket({}), n = r && bn(r.data);
          n && (this.internalTrack.info.vp9CodecInfo = { ...this.internalTrack.info.vp9CodecInfo ?? n, videoFullRangeFlag: n.videoFullRangeFlag, colourPrimaries: n.colourPrimaries, transferCharacteristics: n.transferCharacteristics, matrixCoefficients: n.matrixCoefficients });
        } else if (this.internalTrack.info.codec === "av1" && (!this.internalTrack.info.av1CodecInfo || !Ts(this.internalTrack.info.av1CodecInfo))) {
          let r = await this.getFirstPacket({}), n = r && mi(r.data);
          n && (this.internalTrack.info.av1CodecInfo = n);
        } else if (this.internalTrack.info.codec === "prores" && !this.internalTrack.info.proresCodecInfo) {
          let r = await this.getFirstPacket({});
          this.internalTrack.info.proresCodecInfo = r && ws(r.data);
        }
        if (!ln(this.internalTrack.info.colorSpace)) {
          let r = ho(this.internalTrack.info);
          this.internalTrack.info.colorSpace.primaries ??= r.primaries, this.internalTrack.info.colorSpace.transfer ??= r.transfer, this.internalTrack.info.colorSpace.matrix ??= r.matrix, this.internalTrack.info.colorSpace.fullRange ??= r.fullRange;
        }
        let e = { codec: Ti(this.internalTrack.info), codedWidth: this.internalTrack.info.width, codedHeight: this.internalTrack.info.height, description: this.internalTrack.info.codecDescription ?? void 0, colorSpace: this.internalTrack.info.colorSpace };
        return (this.internalTrack.info.width !== this.internalTrack.info.squarePixelWidth || this.internalTrack.info.height !== this.internalTrack.info.squarePixelHeight) && (e.displayAspectWidth = this.internalTrack.info.squarePixelWidth, e.displayAspectHeight = this.internalTrack.info.squarePixelHeight), e;
      })() : null;
    }
  };
  var uo = class extends co {
    constructor(e) {
      super(e);
      this.decoderConfigPromise = null;
    }
    getType() {
      return "audio";
    }
    getCodec() {
      return this.internalTrack.info.codec;
    }
    getNumberOfChannels() {
      return this.internalTrack.info.numberOfChannels;
    }
    getSampleRate() {
      return this.internalTrack.info.sampleRate;
    }
    async getDecoderConfig() {
      return this.internalTrack.info.codec ? this.decoderConfigPromise ??= (async () => {
        if (this.internalTrack.info.codec === "dts" && !this.internalTrack.info.dtsFormat) {
          let e = await this.getFirstPacket({});
          this.internalTrack.info.dtsFormat = e && Ms(e.data);
        }
        return { codec: In(this.internalTrack.info), numberOfChannels: this.internalTrack.info.numberOfChannels, sampleRate: this.internalTrack.info.sampleRate, description: this.internalTrack.info.codecDescription ?? void 0 };
      })() : null;
    }
  };
  var kl = (i12, t) => {
    if (i12.sortedCompositionTimeOffsets) return Qm(i12, t, false);
    {
      let e = j(i12.sampleTimingEntries, t, (n) => n.startDecodeTimestamp);
      if (e === -1) return -1;
      let r = i12.sampleTimingEntries[e];
      return r.delta === 0 ? r.startIndex + r.count - 1 : r.startIndex + Math.min(Math.floor((t - r.startDecodeTimestamp) / r.delta), r.count - 1);
    }
  };
  var Kh = (i12, t) => {
    if (!i12.keySampleIndices) return kl(i12, t);
    if (i12.sortedCompositionTimeOffsets) return Qm(i12, t, true);
    {
      let e = kl(i12, t), r = j(i12.keySampleIndices, e, (n) => n);
      return i12.keySampleIndices[r] ?? -1;
    }
  };
  var Gh = (i12, t) => {
    if (t >= i12.sampleCount) return null;
    let e = j(i12.sampleTimingEntries, t, (h) => h.startIndex), r = i12.sampleTimingEntries[e], a = r.startDecodeTimestamp + (t - r.startIndex) * r.delta, s = j(i12.sampleCompositionTimeOffsets, t, (h) => h.startIndex), o = i12.sampleCompositionTimeOffsets[s];
    o && t - o.startIndex < o.count && (a += o.offset);
    let c = i12.sampleSizes[Math.min(t, i12.sampleSizes.length - 1)], l = j(i12.sampleToChunk, t, (h) => h.startSampleIndex), u = i12.sampleToChunk[l], d = u.startChunkIndex + Math.floor((t - u.startSampleIndex) / u.samplesPerChunk), m = i12.chunkOffsets[d], f = u.startSampleIndex + (d - u.startChunkIndex) * u.samplesPerChunk, p = m;
    i12.sampleSizes.length === 1 ? p += c * (t - f) : p += i12.cumulativeSampleSizes[t] - i12.cumulativeSampleSizes[f];
    let g = r.delta;
    if (i12.sortedCompositionTimeOffsets) {
      let h = Qh(i12, t, a);
      h !== null && (g = h - a);
    }
    return { presentationTimestamp: a, duration: g, sampleOffset: p, sampleSize: c, chunkOffset: m, isKeyFrame: i12.keySampleIndices ? Mr(i12.keySampleIndices, t, (h) => h) !== -1 : true };
  };
  var Qm = (i12, t, e) => {
    let r = i12.sortedCompositionTimeOffsets, n = -1, a = -1 / 0, s = j(r, t, (o) => o.startTimestamp);
    for (let o = s; o >= 0; o--) {
      let c = r[o];
      if (c.maxLastTimestamp < a) break;
      let l = c.lastTimestamp <= t ? c.startIndex + c.count - 1 : jm(i12, c, (d, m) => m > t) - 1;
      if (e) {
        let d = j(i12.keySampleIndices, l, (m) => m);
        l = i12.keySampleIndices[d] ?? -1;
      }
      if (l < c.startIndex) continue;
      let u = Tl(i12, l) + c.offset;
      (u > a || u === a && l > n) && (n = l, a = u);
    }
    return n;
  };
  var Qh = (i12, t, e) => {
    let r = i12.sortedCompositionTimeOffsets, n = j(r, e, (s) => s.startTimestamp), a = r[n + 1]?.startTimestamp ?? null;
    for (let s = n; s >= 0; s--) {
      let o = r[s];
      if (o.maxLastTimestamp < e) break;
      let c = jm(i12, o, (u, d) => d > e || d === e && u > t);
      if (c === o.startIndex + o.count) continue;
      let l = Tl(i12, c) + o.offset;
      (a === null || l < a) && (a = l);
    }
    return a;
  };
  var jm = (i12, t, e) => {
    let r = t.startIndex, n = t.startIndex + t.count;
    for (; r < n; ) {
      let a = Math.floor((r + n) / 2);
      e(a, Tl(i12, a) + t.offset) ? n = a : r = a + 1;
    }
    return r;
  };
  var Tl = (i12, t) => {
    let e = j(i12.sampleTimingEntries, t, (n) => n.startIndex), r = i12.sampleTimingEntries[e];
    return r.startDecodeTimestamp + (t - r.startIndex) * r.delta;
  };
  var jh = (i12, t) => {
    if (!i12.keySampleIndices) return t + 1;
    let e = j(i12.keySampleIndices, t, (r) => r);
    return i12.keySampleIndices[e + 1] ?? -1;
  };
  var ao = (i12, t) => {
    i12.startTimestamp += t, i12.endTimestamp += t, i12.endDecodeTimestamp += t;
    for (let e of i12.samples) e.presentationTimestamp += t;
    for (let e of i12.presentationTimestamps) e.presentationTimestamp += t;
  };
  var Nm = (i12) => [ki(i12), ki(i12), so(i12), ki(i12), ki(i12), so(i12), ki(i12), ki(i12), so(i12)];
  var Lm = (i12, t) => {
    let e = i12.info;
    if (e.type !== "video") return;
    let { num: r, den: n } = t;
    !(r > 0 && n > 0) || r === n || (r > n ? (e.squarePixelWidth = Math.round(e.width * r / n), e.squarePixelHeight = e.height) : (e.squarePixelWidth = e.width, e.squarePixelHeight = Math.round(e.height * n / r)));
  };
  var Hm = (i12, t) => {
    for (; i12.length > 0 && J(i12).startIndex >= t; ) i12.pop();
    let e = J(i12);
    e && (e.count = Math.min(e.count, t - e.startIndex));
  };
  var Wm = (i12, t) => t ? t.encryptionAuxInfo ??= { defaultSampleInfoSize: 0, sampleSizes: null, sampleCount: 0, offset: null, resolved: null } : i12.encryptionAuxInfo ??= { defaultSampleInfoSize: 0, sampleSizes: null, sampleCount: 0, offset: null, resolved: null };
  var Xm = async (i12, t, e) => {
    if (e.resolved) return e.resolved;
    if (e.offset === null || e.sampleCount === 0) throw new Error("Incomplete saiz/saio info; cannot resolve encryption data.");
    let r = 0;
    if (e.defaultSampleInfoSize > 0) r = e.defaultSampleInfoSize * e.sampleCount;
    else {
      b(e.sampleSizes);
      for (let o = 0; o < e.sampleCount; o++) r += e.sampleSizes[o];
    }
    let n = i12.requestSlice(e.offset, r);
    if (R(n) && (n = await n), !n) throw new Error("Failed to read auxiliary encryption info.");
    let a = t.defaultPerSampleIvSize;
    if (a === null) throw new Error("Invalid file: encrypted track is missing its tenc box.");
    let s = [];
    for (let o = 0; o < e.sampleCount; o++) {
      let c = e.defaultSampleInfoSize > 0 ? e.defaultSampleInfoSize : e.sampleSizes[o], l = new Uint8Array(16);
      if (a > 0) l.set(U(n, a), 0);
      else if (t.defaultConstantIv) l.set(t.defaultConstantIv, 0);
      else throw new Error("Invalid file: encrypted sample has no IV.");
      let u = null;
      if (c > a) {
        let d = me(n);
        u = [];
        for (let m = 0; m < d; m++) {
          let f = me(n), p = B(n);
          u.push({ clearLen: f, protectedLen: p });
        }
      }
      s.push({ iv: l, subsamples: u });
    }
    return e.resolved = s, s;
  };
  var qm = (i12) => i12.defaultConstantIv ? { iv: i12.defaultConstantIv, subsamples: null } : null;
  var Km = async (i12, t, e, r) => {
    b(i12.encryptionInfo);
    let n = i12.encryptionInfo;
    if (n.defaultKid === null) throw new Error("Invalid file: encrypted track is missing its tenc box.");
    let a = n.defaultKid, s, o = i12.demuxer.decryptionKeyCache.get(a);
    if (o) s = await o;
    else {
      if (!i12.demuxer.input._formatOptions.isobmff?.resolveKeyId) throw new Error("Encrypted media samples encountered. To decrypt them, please provide a callback for InputOptions.formatOptions.isobmff.resolveKeyId.");
      let c = (async () => {
        let l = i12.demuxer.psshBoxes;
        if (r) {
          l = [...l, ...r.psshBoxes].filter((d) => d.keyIds === null || d.keyIds.includes(a));
          for (let d = 0; d < l.length - 1; d++) for (let m = d + 1; m < l.length; m++) no(l[d], l[m]) && (l.splice(m, 1), m--);
        }
        let u = await i12.demuxer.input._formatOptions.isobmff.resolveKeyId({ keyId: a, psshBoxes: l });
        if (!(typeof u == "string" && u.length === 32 && hd.test(u) || u instanceof Uint8Array && u.byteLength === 16)) throw new TypeError("resolveKeyId must return a 32-character hex string or a 16-byte Uint8Array containing the decryption key.");
        return u instanceof Uint8Array ? u : gd(u);
      })();
      i12.demuxer.decryptionKeyCache.set(a, c), s = await c;
    }
    return n.scheme === "cenc" || n.scheme === "cens" ? Xh(s, n, t, e) : $h(s, n, t, e);
  };
  var Xh = async (i12, t, e, r) => {
    let n = new Uint8Array(16);
    n.set(e.iv, 0);
    let a = await crypto.subtle.importKey("raw", i12, { name: "AES-CTR" }, false, ["decrypt"]), s = async (p) => {
      let g = await crypto.subtle.decrypt({ name: "AES-CTR", counter: n, length: 64 }, a, p);
      return new Uint8Array(g);
    };
    if (!e.subsamples) return s(r);
    b(t.defaultCryptByteBlock !== null && t.defaultSkipByteBlock !== null);
    let o = $m(e.subsamples, t.defaultCryptByteBlock, t.defaultSkipByteBlock, r.length), c = 0;
    for (let p of o) for (let g of p.perSubsample) c += g.length;
    let l = new Uint8Array(c), u = 0;
    for (let p of o) for (let g of p.perSubsample) l.set(r.subarray(g.offset, g.offset + g.length), u), u += g.length;
    let d = await s(l), m = new Uint8Array(r), f = 0;
    for (let p of o) for (let g of p.perSubsample) m.set(d.subarray(f, f + g.length), g.offset), f += g.length;
    return m;
  };
  var $h = (i12, t, e, r) => {
    let n = new Sa();
    n.init({ key: i12, iv: e.iv });
    let a = t.defaultCryptByteBlock, s = t.defaultSkipByteBlock;
    if (b(a !== null && s !== null), !e.subsamples) {
      let u = new Uint8Array(r), d = Math.floor(r.length / 16);
      for (let m = 0; m < d; m++) {
        let f = m * 16;
        n.in.set(r.subarray(f, f + 16)), n.decrypt(), u.set(n.out, f);
      }
      return u;
    }
    if (a === 0 && s === 0) throw new Error("cbcs with subsamples requires pattern encryption.");
    let o = new Uint8Array(r), c = $m(e.subsamples, a, s, r.length), l = new DataView(e.iv.buffer, e.iv.byteOffset, 16);
    for (let u of c) {
      n.iv[0] = l.getUint32(0, false), n.iv[1] = l.getUint32(4, false), n.iv[2] = l.getUint32(8, false), n.iv[3] = l.getUint32(12, false);
      for (let d of u.perSubsample) {
        let m = d.length / 16;
        for (let f = 0; f < m; f++) {
          let p = d.offset + f * 16;
          n.in.set(r.subarray(p, p + 16)), n.decrypt(), o.set(n.out, p);
        }
      }
    }
    return o;
  };
  var $m = (i12, t, e, r) => {
    let n = [], a = t !== 0 || e !== 0, s = 0;
    for (let o of i12) {
      if (s + o.clearLen + o.protectedLen > r) throw new Error("Invalid encryption info: subsamples exceed the sample size.");
      s += o.clearLen;
      let c = [];
      if (!a) o.protectedLen > 0 && c.push({ offset: s, length: o.protectedLen }), s += o.protectedLen;
      else {
        let l = o.protectedLen, u = s;
        for (; l > 0 && !(l < 16 * t); ) {
          let d = 16 * t;
          c.push({ offset: u, length: d }), u += d, l -= d;
          let m = Math.min(16 * e, l);
          u += m, l -= m;
        }
        s += o.protectedLen;
      }
      n.push({ perSubsample: c });
    }
    return n;
  };
  var xl = [440786851, 408125543];
  var _n = [290298740, 357149030, 524531317, 374648427, 475249515, 423732329, 272869232, 307544935];
  var Ca = [...xl, ..._n];
  var yo = Date.UTC(2001, 0, 1);
  var Jm = 8;
  var st = 2;
  var $t = 2 * Jm;
  var Cl = (i12) => {
    if (i12.remainingLength < 1) return null;
    let t = H(i12);
    if (i12.skip(-1), t === 0) return null;
    let e = 1, r = 128;
    for (; (t & r) === 0; ) e++, r >>= 1;
    return i12.remainingLength < e ? null : e;
  };
  var Rn = (i12) => {
    if (i12.remainingLength < 1) return null;
    let t = H(i12);
    if (t === 0) return null;
    let e = 1, r = 128;
    for (; (t & r) === 0; ) e++, r >>= 1;
    if (i12.remainingLength < e - 1) return null;
    let n = t & r - 1;
    for (let a = 1; a < e; a++) n *= 256, n += H(i12);
    return n;
  };
  var X = (i12, t) => {
    if (t > 8) throw new Error("Bad unsigned int size " + t);
    let e = 0;
    for (let r = 0; r < t; r++) e *= 256, e += H(i12);
    return e;
  };
  var Pl = (i12, t) => {
    if (t > 8) throw new Error("Bad unsigned int size " + t);
    let e = 0n;
    for (let r = 0; r < t; r++) e <<= 8n, e += BigInt(H(i12));
    return e;
  };
  var ef = (i12, t) => t === 0 ? 0n : BigInt.asIntN(8 * t, Pl(i12, t));
  var tf = (i12) => {
    let t = Cl(i12);
    return t === null || i12.remainingLength < t ? null : X(i12, t);
  };
  var El = (i12) => {
    let t = i12.filePos, e = Rn(i12);
    if (e === null) return null;
    let r = i12.filePos - t;
    if (e !== 2 ** (7 * r) - 1) return e;
  };
  var Vt = (i12) => {
    b(i12.remainingLength >= st);
    let t = tf(i12);
    if (t === null) return null;
    let e = El(i12);
    return e === null ? null : { id: t, size: e };
  };
  var Si = (i12, t) => {
    let e = U(i12, t), r = "";
    for (let n = 0; n < t && e[n] !== 0; n++) r += String.fromCharCode(e[n]);
    return r;
  };
  var Wi = (i12, t) => {
    let e = U(i12, t), r = 0;
    for (; r < t && e[r] !== 0; ) r += 1;
    return ge.decode(e.subarray(0, r));
  };
  var qi = (i12, t) => {
    if (t === 0) return 0;
    if (t !== 4 && t !== 8) throw new Error("Bad float size " + t);
    return t === 4 ? rf(i12) : fo(i12);
  };
  var ko = async (i12, t, e, r) => {
    let n = new Set(e), a = t;
    for (; r === null || a < r; ) {
      let s = i12.requestSliceRange(a, st, $t);
      if (R(s) && (s = await s), !s) break;
      let o = Vt(s);
      if (!o) break;
      if (n.has(o.id)) return { pos: a, found: true };
      kr(o.size), a = s.filePos + o.size;
    }
    return { pos: r !== null && r > a ? r : a, found: false };
  };
  var Il = async (i12, t, e, r) => {
    let a = new Set(e), s = t;
    for (; s < r; ) {
      let o = i12.requestSliceRange(s, 0, Math.min(65536, r - s));
      if (R(o) && (o = await o), !o || o.length === 0) break;
      let c = Math.max(o.length - Jm, 1);
      for (let l = 0; l < c; l++) {
        o.filePos = s;
        let u = tf(o);
        if (u !== null && a.has(u)) return s;
        s++;
      }
    }
    return null;
  };
  var Be = { avc: "V_MPEG4/ISO/AVC", hevc: "V_MPEGH/ISO/HEVC", vp8: "V_VP8", vp9: "V_VP9", av1: "V_AV1", prores: "V_PRORES", aac: "A_AAC", mp3: "A_MPEG/L3", opus: "A_OPUS", vorbis: "A_VORBIS", flac: "A_FLAC", ac3: "A_AC3", eac3: "A_EAC3", dts: "A_DTS", truehd: "A_TRUEHD", "pcm-u8": "A_PCM/INT/LIT", "pcm-s16": "A_PCM/INT/LIT", "pcm-s16be": "A_PCM/INT/BIG", "pcm-s24": "A_PCM/INT/LIT", "pcm-s24be": "A_PCM/INT/BIG", "pcm-s32": "A_PCM/INT/LIT", "pcm-s32be": "A_PCM/INT/BIG", "pcm-f32": "A_PCM/FLOAT/IEEE", "pcm-f64": "A_PCM/FLOAT/IEEE", webvtt: "S_TEXT/WEBVTT" };
  function kr(i12) {
    if (i12 === void 0) throw new Error("Undefined element size is used in a place where it is not supported.");
  }
  var To = (i12) => {
    let e = (i12.hasVideo ? "video/" : i12.hasAudio ? "audio/" : "application/") + (i12.isWebM ? "webm" : "x-matroska");
    if (i12.codecStrings.length > 0) {
      let r = [...new Set(i12.codecStrings.filter(Boolean))];
      e += `; codecs="${r.join(", ")}"`;
    }
    return e;
  };
  var vl = [{ id: 290298740, flag: "seekHeadSeen" }, { id: 357149030, flag: "infoSeen" }, { id: 374648427, flag: "tracksSeen" }, { id: 475249515, flag: "cuesSeen" }];
  var af = 10 * 2 ** 20;
  var Yh = 64;
  var wo = class extends _e {
    constructor(e) {
      super(e);
      this.readMetadataPromise = null;
      this.segments = [];
      this.currentSegment = null;
      this.currentTrack = null;
      this.currentCluster = null;
      this.currentBlock = null;
      this.currentBlockAdditional = null;
      this.currentCueTime = null;
      this.currentDecodingInstruction = null;
      this.currentProjection = null;
      this.currentTagTargetIsMovie = true;
      this.currentSimpleTagName = null;
      this.currentAttachedFile = null;
      this.isWebM = false;
      this.claimedSeekTargets = /* @__PURE__ */ new Set();
      this.elementNestingDepth = 0;
      this.reader = e._reader;
    }
    async getTrackBackings() {
      return await this.readMetadata(), this.segments.flatMap((e) => e.tracks.map((r) => r.trackBacking));
    }
    async getMimeType() {
      await this.readMetadata();
      let e = await this.getTrackBackings(), r = await Promise.all(e.map((n) => n.getDecoderConfig().then((a) => a?.codec ?? null)));
      return To({ isWebM: this.isWebM, hasVideo: this.segments.some((n) => n.tracks.some((a) => a.info?.type === "video")), hasAudio: this.segments.some((n) => n.tracks.some((a) => a.info?.type === "audio")), codecStrings: r.filter(Boolean) });
    }
    async getMetadataTags() {
      await this.readMetadata();
      for (let r of this.segments) r.metadataTagsPromise || (this.reader.fileSize !== null ? r.metadataTagsPromise = this.loadSegmentMetadata(r) : r.metadataTagsPromise = Promise.resolve()), await r.metadataTagsPromise;
      let e = {};
      for (let r of this.segments) e = { ...e, ...r.metadataTags };
      return e;
    }
    readMetadata() {
      return this.readMetadataPromise ??= (async () => {
        let e = 0;
        for (; ; ) {
          let r = this.reader.requestSliceRange(e, st, $t);
          if (R(r) && (r = await r), !r) break;
          let n = Vt(r);
          if (!n) break;
          let a = n.id, s = n.size, o = r.filePos;
          if (a === 440786851) {
            kr(s);
            let c = this.reader.requestSlice(o, s);
            if (R(c) && (c = await c), !c) break;
            this.readContiguousElements(c);
          } else if (a === 408125543) {
            if (await this.readSegment(o, s), s === void 0 || this.reader.fileSize === null) break;
          } else if (a === 524531317) {
            if (this.reader.fileSize === null) break;
            s === void 0 && (s = (await ko(this.reader, o, Ca, this.reader.fileSize)).pos - o);
            let c = J(this.segments);
            c && (c.elementEndPos = o + s);
          }
          kr(s), e = o + s;
        }
      })();
    }
    async readSegment(e, r) {
      this.currentSegment = { seekHeadSeen: false, infoSeen: false, tracksSeen: false, cuesSeen: false, tagsSeen: false, attachmentsSeen: false, timestampScale: -1, timestampFactor: -1, duration: -1, seekEntries: [], tracks: [], idToTrack: /* @__PURE__ */ new Map(), cuePoints: [], dataStartPos: e, elementEndPos: r === void 0 ? null : e + r, clusterSeekStartPos: e, lastReadCluster: null, clusterSummaries: /* @__PURE__ */ new Map(), metadataTags: {}, metadataTagsPromise: null }, this.segments.push(this.currentSegment);
      let n = e, a = /* @__PURE__ */ new Set();
      for (; this.currentSegment.elementEndPos === null || n < this.currentSegment.elementEndPos; ) {
        let c = this.reader.requestSliceRange(n, st, $t);
        if (R(c) && (c = await c), !c) break;
        let l = n, u = Vt(c);
        if (!u || !_n.includes(u.id) && u.id !== 236) {
          let g = await Il(this.reader, l + 1, _n, Math.min(this.currentSegment.elementEndPos ?? 1 / 0, l + af));
          if (g) {
            n = g;
            continue;
          } else break;
        }
        let { id: d, size: m } = u, f = c.filePos, p = vl.findIndex((g) => g.id === d);
        if (p !== -1) {
          let g = vl[p].flag;
          this.currentSegment[g] = true, d === 290298740 && a.add(l - e), kr(m);
          let h = this.reader.requestSlice(f, m);
          R(h) && (h = await h), h && this.readContiguousElements(h);
        } else if (d === 307544935 || d === 423732329) {
          d === 307544935 ? this.currentSegment.tagsSeen = true : this.currentSegment.attachmentsSeen = true, kr(m);
          let g = this.reader.requestSlice(f, m);
          R(g) && (g = await g), g && this.readContiguousElements(g);
        } else if (d === 524531317) {
          this.currentSegment.clusterSeekStartPos = l;
          break;
        }
        if (m === void 0) break;
        n = f + m;
      }
      if (this.reader.fileSize !== null) for (let c = 0; c < this.currentSegment.seekEntries.length; c++) {
        let l = this.currentSegment.seekEntries[c];
        if (l.id !== 290298740 || a.has(l.segmentPosition) || (a.add(l.segmentPosition), !this.claimSeekTarget(e + l.segmentPosition))) continue;
        let u = this.reader.requestSliceRange(e + l.segmentPosition, st, $t);
        if (R(u) && (u = await u), !u) continue;
        let d = Vt(u);
        if (!d || d.id !== 290298740) continue;
        let { size: m } = d;
        kr(m);
        let f = this.reader.requestSlice(u.filePos, m);
        R(f) && (f = await f), f && this.readContiguousElements(f);
      }
      if (this.currentSegment.seekEntries.sort((c, l) => c.segmentPosition - l.segmentPosition), this.reader.fileSize !== null) for (let c of this.currentSegment.seekEntries) {
        let l = vl.find((g) => g.id === c.id);
        if (!l || this.currentSegment[l.flag] || !this.claimSeekTarget(e + c.segmentPosition)) continue;
        let u = this.reader.requestSliceRange(e + c.segmentPosition, st, $t);
        if (R(u) && (u = await u), !u) continue;
        let d = Vt(u);
        if (!d) continue;
        let { id: m, size: f } = d;
        if (m !== l.id) continue;
        kr(f), this.currentSegment[l.flag] = true;
        let p = this.reader.requestSlice(u.filePos, f);
        R(p) && (p = await p), p && this.readContiguousElements(p);
      }
      this.currentSegment.timestampScale === -1 && (this.currentSegment.timestampScale = 1e6, this.currentSegment.timestampFactor = 1e9 / 1e6);
      for (let c of this.currentSegment.tracks) c.defaultDurationNs !== null && (c.defaultDuration = this.currentSegment.timestampFactor * c.defaultDurationNs / 1e9), c.codecDelay = Math.round(this.currentSegment.timestampFactor * c.codecDelayNs / 1e9);
      for (let c of this.currentSegment.cuePoints) {
        let l = this.currentSegment.idToTrack.get(c.trackId);
        l && l.cuePoints.push(c);
      }
      for (let c of this.currentSegment.tracks) {
        let l = c.cuePoints;
        l.sort((d, m) => d.time - m.time);
        let u = 0;
        for (let d of l) (u === 0 || d.time !== l[u - 1].time) && (l[u++] = d);
        l.length = u;
      }
      let s = null, o = -1 / 0;
      for (let c of this.currentSegment.tracks) c.cuePoints.length > o && (o = c.cuePoints.length, s = c);
      for (let c of this.currentSegment.tracks) c.cuePoints.length === 0 && (c.cuePoints = s.cuePoints);
      this.currentSegment = null;
    }
    async readCluster(e, r) {
      if (r.lastReadCluster?.elementStartPos === e) return r.lastReadCluster;
      let n = this.reader.requestSliceRange(e, st, $t);
      R(n) && (n = await n), b(n);
      let a = e, s = Vt(n);
      b(s);
      let o = s.id;
      b(o === 524531317);
      let c = s.size, l = n.filePos;
      c === void 0 && (c = (await ko(this.reader, l, Ca, r.elementEndPos)).pos - l);
      let u = this.reader.requestSliceRange(l, 0, c);
      R(u) && (u = await u);
      let d = { segment: r, elementStartPos: a, elementEndPos: l + c, dataStartPos: l, timestamp: -1, trackData: /* @__PURE__ */ new Map() };
      if (u) {
        this.currentCluster = d;
        try {
          let m = this.readContiguousElements(u, Ca);
          d.elementEndPos = m;
        } finally {
          this.currentCluster = null, this.currentBlock = null;
        }
      }
      for (let [, m] of d.trackData) {
        let f = m.track;
        b(m.blocks.length > 0);
        let p = false;
        for (let w = 0; w < m.blocks.length; w++) {
          let A = m.blocks[w];
          A.timestamp += d.timestamp, p ||= A.lacing !== 0;
        }
        m.presentationTimestamps = m.blocks.map((w, A) => ({ timestamp: w.timestamp, blockIndex: A })).sort((w, A) => w.timestamp - A.timestamp);
        for (let w = 0; w < m.presentationTimestamps.length; w++) {
          let A = m.presentationTimestamps[w], C = m.blocks[A.blockIndex];
          if (w < m.presentationTimestamps.length - 1) {
            let E = m.presentationTimestamps[w + 1];
            C.duration = E.timestamp - C.timestamp;
          } else C.duration === 0 && f.defaultDuration != null && C.lacing === 0 && (C.duration = Math.round(f.defaultDuration));
        }
        if (p && (m.blocks = this.expandLacedBlocks(m.blocks, f), m.presentationTimestamps = m.blocks.map((w, A) => ({ timestamp: w.timestamp, blockIndex: A })).sort((w, A) => w.timestamp - A.timestamp)), f.info?.type === "audio" && f.info.codec) {
          let w = Ki.includes(f.info.codec);
          for (let A of m.blocks) (A.decoded || !w) && (A.isKeyFrame = yn(f.info.codec, A.data) === "key");
        }
        let g = m.presentationTimestamps.find((w) => m.blocks[w.blockIndex].isKeyFrame);
        g && (m.firstKeyFrameTimestamp = g.timestamp);
        let h = m.blocks[m.presentationTimestamps[0].blockIndex], y = m.blocks[J(m.presentationTimestamps).blockIndex];
        m.startTimestamp = h.timestamp, m.endTimestamp = y.timestamp + y.duration;
        let k = j(f.clusterPositionCache, m.startTimestamp, (w) => w.startTimestamp), T = f.clusterPositionCache[k], S = f.clusterPositionCache[k + 1];
        (!T || T.elementStartPos < a) && (!S || S.elementStartPos > a) && f.clusterPositionCache.splice(k + 1, 0, { elementStartPos: d.elementStartPos, startTimestamp: m.startTimestamp, hasKeyFrame: m.firstKeyFrameTimestamp !== null });
      }
      return r.lastReadCluster = d, r.clusterSummaries.set(e, { elementEndPos: d.elementEndPos, trackIds: new Set(d.trackData.keys()) }), d;
    }
    getTrackDataInCluster(e, r) {
      let n = e.trackData.get(r);
      if (!n) {
        let a = e.segment.idToTrack.get(r);
        if (!a) return null;
        n = { track: a, startTimestamp: 0, endTimestamp: 0, firstKeyFrameTimestamp: null, blocks: [], presentationTimestamps: [] }, e.trackData.set(r, n);
      }
      return n;
    }
    expandLacedBlocks(e, r) {
      let n = [];
      for (let a of e) {
        if (a.lacing === 0) {
          n.push(a);
          continue;
        }
        let s = xe.tempFromBytes(a.data);
        if (s.length === 0) throw new Error("Invalid laced block: no data.");
        let o = [], c = H(s) + 1;
        switch (a.lacing) {
          case 1:
            {
              let u = 0;
              for (let d = 0; d < c - 1; d++) {
                let m = 0;
                for (; s.bufferPos < s.length; ) {
                  let f = H(s);
                  if (m += f, f < 255) {
                    o.push(m), u += m;
                    break;
                  }
                }
              }
              o.push(s.length - (s.bufferPos + u));
            }
            break;
          case 2:
            {
              let u = s.length - 1, d = Math.floor(u / c);
              for (let m = 0; m < c; m++) o.push(d);
            }
            break;
          case 3:
            {
              if (c === 1) {
                o.push(s.length - s.bufferPos);
                break;
              }
              let u = Rn(s);
              if (u === null) throw new Error("Invalid EBML lacing: bad frame size.");
              let d = u;
              o.push(d);
              let m = d;
              for (let f = 1; f < c - 1; f++) {
                let p = s.bufferPos, g = Rn(s);
                if (g === null) throw new Error("Invalid EBML lacing: bad frame size.");
                let h = g, k = (1 << (s.bufferPos - p) * 7 - 1) - 1, T = h - k;
                d += T, o.push(d), m += d;
              }
              o.push(s.length - (s.bufferPos + m));
            }
            break;
          default:
            b(false);
        }
        if (o.length !== c || o.some((u) => u <= 0)) throw new Error("Invalid block lacing: frame sizes don't match the block.");
        let l = a.duration || Math.round(c * (r.defaultDuration ?? 0));
        for (let u = 0; u < c; u++) {
          let d = o[u], m = U(s, d), f = Math.floor(l * u / c), p = Math.floor(l * (u + 1) / c);
          n.push({ timestamp: a.timestamp + f, duration: p - f, isKeyFrame: a.isKeyFrame, data: m, lacing: 0, decoded: a.decoded, postProcessed: false, mainAdditional: a.mainAdditional });
        }
      }
      return n;
    }
    async loadSegmentMetadata(e) {
      for (let r of e.seekEntries) {
        if (!(r.id === 307544935 && !e.tagsSeen)) {
          if (!(r.id === 423732329 && !e.attachmentsSeen)) continue;
        }
        if (!this.claimSeekTarget(e.dataStartPos + r.segmentPosition)) continue;
        let n = this.reader.requestSliceRange(e.dataStartPos + r.segmentPosition, st, $t);
        if (R(n) && (n = await n), !n) continue;
        let a = Vt(n);
        if (!a || a.id !== r.id) continue;
        let { size: s } = a;
        kr(s);
        let o = this.reader.requestSlice(n.filePos, s);
        if (R(o) && (o = await o), o) {
          b(!this.currentSegment), this.currentSegment = e;
          try {
            this.readContiguousElements(o);
          } finally {
            this.currentSegment = null;
          }
        }
        r.id === 307544935 ? e.tagsSeen = true : r.id === 423732329 && (e.attachmentsSeen = true);
      }
    }
    claimSeekTarget(e) {
      return this.claimedSeekTargets.has(e) ? false : (this.claimedSeekTargets.add(e), true);
    }
    readContiguousElements(e, r) {
      if (this.elementNestingDepth === Yh) throw new Error("Invalid file: elements are nested too deeply.");
      this.elementNestingDepth++;
      try {
        for (; e.remainingLength >= st; ) {
          let n = e.filePos;
          if (!this.traverseElement(e, r)) return n;
        }
        return e.filePos;
      } finally {
        this.elementNestingDepth--;
      }
    }
    traverseElement(e, r) {
      let n = Vt(e);
      if (!n || r && r.includes(n.id)) return false;
      let { id: a, size: s } = n, o = e.filePos;
      if (kr(s), o + s > e.end) return false;
      switch (a) {
        case 17026:
          this.isWebM = Si(e, s) === "webm";
          break;
        case 19899:
          {
            if (!this.currentSegment) break;
            let c = { id: -1, segmentPosition: -1 };
            this.currentSegment.seekEntries.push(c), this.readContiguousElements(e.slice(o, s)), (c.id === -1 || c.segmentPosition === -1) && this.currentSegment.seekEntries.pop();
          }
          break;
        case 21419:
          {
            let c = this.currentSegment?.seekEntries[this.currentSegment.seekEntries.length - 1];
            if (!c) break;
            c.id = X(e, s);
          }
          break;
        case 21420:
          {
            let c = this.currentSegment?.seekEntries[this.currentSegment.seekEntries.length - 1];
            if (!c) break;
            c.segmentPosition = X(e, s);
          }
          break;
        case 2807729:
          {
            if (!this.currentSegment) break;
            let c = s === 0 ? 1e6 : X(e, s);
            if (c === 0) throw new Error("Invalid TimestampScale element: must not be 0.");
            this.currentSegment.timestampScale = c, this.currentSegment.timestampFactor = 1e9 / c;
          }
          break;
        case 17545:
          {
            if (!this.currentSegment) break;
            this.currentSegment.duration = qi(e, s);
          }
          break;
        case 17505:
          {
            if (!this.currentSegment) break;
            let c = ef(e, s);
            this.currentSegment.metadataTags.creationTime = new Date(yo + Number(c / 1000000n));
          }
          break;
        case 31657:
          {
            if (!this.currentSegment) break;
            this.currentSegment.metadataTags.title ??= Wi(e, s);
          }
          break;
        case 174:
          {
            if (!this.currentSegment || (this.currentTrack = { id: -1, segment: this.currentSegment, demuxer: this, clusterPositionCache: [], cuePoints: [], disposition: { ...De, primary: false }, trackBacking: null, codecId: null, codecPrivate: null, defaultDuration: null, defaultDurationNs: null, codecDelay: 0, codecDelayNs: 0, name: null, languageCode: "eng", hasLanguageBcp47: false, decodingInstructions: [], info: null }, this.readContiguousElements(e.slice(o, s)), !this.currentTrack)) break;
            if (this.currentTrack.decodingInstructions.some((c) => c.data?.type !== "decompress" || c.scope !== 1 || c.data.algorithm !== 3) && (O._warn(`Track #${this.currentTrack.id} has an unsupported content encoding; dropping.`), this.currentTrack = null), this.currentTrack && this.currentSegment.idToTrack.has(this.currentTrack.id) && (O._warn(`Track #${this.currentTrack.id} is defined more than once; dropping.`), this.currentTrack = null), this.currentTrack && this.currentTrack.id !== -1 && this.currentTrack.codecId && this.currentTrack.info) {
              let c = this.currentTrack.codecId.indexOf("/"), l = c === -1 ? this.currentTrack.codecId : this.currentTrack.codecId.slice(0, c);
              if (this.currentTrack.info.type === "video" && this.currentTrack.info.width !== -1 && this.currentTrack.info.height !== -1) {
                this.currentTrack.info.squarePixelWidth = this.currentTrack.info.width, this.currentTrack.info.squarePixelHeight = this.currentTrack.info.height;
                let u = this.currentTrack.info.displayWidth, d = this.currentTrack.info.displayHeight, m = this.currentTrack.info.stereoMode;
                if (u !== null && [1, 8, 9, 11].includes(m) && (u *= 2), d !== null && [2, 3, 6, 7].includes(m) && (d *= 2), this.currentTrack.info.displayUnit === 0 && (u ??= this.currentTrack.info.width, d ??= this.currentTrack.info.height), this.currentTrack.info.displayUnit !== 4 && u !== null && d !== null) {
                  let p = u * this.currentTrack.info.height, g = d * this.currentTrack.info.width;
                  p > 0 && g > 0 && (p > g ? this.currentTrack.info.squarePixelWidth = Math.round(this.currentTrack.info.width * p / g) : this.currentTrack.info.squarePixelHeight = Math.round(this.currentTrack.info.height * g / p));
                }
                if (this.currentTrack.codecId === Be.avc) this.currentTrack.info.codec = "avc", this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
                else if (this.currentTrack.codecId === Be.hevc) this.currentTrack.info.codec = "hevc", this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
                else if (l === Be.vp8) this.currentTrack.info.codec = "vp8";
                else if (l === Be.vp9) this.currentTrack.info.codec = "vp9";
                else if (l === Be.av1) this.currentTrack.info.codec = "av1";
                else if (l === Be.prores) {
                  let p = this.currentTrack.codecPrivate ? ge.decode(this.currentTrack.codecPrivate) : "";
                  Wr.includes(p) && (this.currentTrack.info.codec = "prores", this.currentTrack.info.proresFormat = p);
                }
                let f = this.currentTrack;
                this.currentTrack.trackBacking = new _l(f), this.currentSegment.tracks.push(this.currentTrack), this.currentSegment.idToTrack.set(this.currentTrack.id, this.currentTrack);
              } else if (this.currentTrack.info.type === "audio") {
                if (this.currentTrack.info.outputSampleRate !== null && (this.currentTrack.info.sampleRate = this.currentTrack.info.outputSampleRate), l === Be.aac) {
                  if (this.currentTrack.info.codec = "aac", this.currentTrack.info.aacCodecInfo = { isMpeg2: this.currentTrack.codecId.includes("MPEG2"), objectType: null }, this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate, !this.currentTrack.codecPrivate && this.currentTrack.codecId !== Be.aac) {
                    let d = this.currentTrack.codecId.split("/")[2] ?? "", m = ["MAIN", "LC", "SSR", "LTP"].indexOf(d) + 1;
                    if (m === 0) throw new Error(`Unknown Matroska AAC codec ID '${this.currentTrack.codecId}'.`);
                    let f = this.currentTrack.codecId.endsWith("/SBR");
                    f && this.currentTrack.info.outputSampleRate === null && (this.currentTrack.info.sampleRate *= 2), this.currentTrack.info.codecDescription = oi({ objectType: f ? 5 : m, outputSampleRate: this.currentTrack.info.sampleRate, outputNumberOfChannels: this.currentTrack.info.numberOfChannels, programConfigElement: null });
                  }
                } else this.currentTrack.codecId === Be.mp3 ? this.currentTrack.info.codec = "mp3" : l === Be.opus ? (this.currentTrack.info.codec = "opus", this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate, this.currentTrack.info.sampleRate = tt) : l === Be.vorbis ? (this.currentTrack.info.codec = "vorbis", this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate) : l === Be.flac ? (this.currentTrack.info.codec = "flac", this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate) : l === Be.ac3 ? (this.currentTrack.info.codec = "ac3", this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate) : l === Be.eac3 ? (this.currentTrack.info.codec = "eac3", this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate) : l === Be.dts ? (this.currentTrack.info.codec = "dts", this.currentTrack.codecId === "A_DTS/EXPRESS" ? this.currentTrack.info.dtsFormat = "dtse" : this.currentTrack.codecId === "A_DTS/LOSSLESS" && (this.currentTrack.info.dtsFormat = "dtsl")) : l === Be.truehd ? this.currentTrack.info.codec = "truehd" : this.currentTrack.codecId === "A_PCM/INT/LIT" ? this.currentTrack.info.bitDepth === 8 ? this.currentTrack.info.codec = "pcm-u8" : this.currentTrack.info.bitDepth === 16 ? this.currentTrack.info.codec = "pcm-s16" : this.currentTrack.info.bitDepth === 24 ? this.currentTrack.info.codec = "pcm-s24" : this.currentTrack.info.bitDepth === 32 && (this.currentTrack.info.codec = "pcm-s32") : this.currentTrack.codecId === "A_PCM/INT/BIG" ? this.currentTrack.info.bitDepth === 8 ? this.currentTrack.info.codec = "pcm-u8" : this.currentTrack.info.bitDepth === 16 ? this.currentTrack.info.codec = "pcm-s16be" : this.currentTrack.info.bitDepth === 24 ? this.currentTrack.info.codec = "pcm-s24be" : this.currentTrack.info.bitDepth === 32 && (this.currentTrack.info.codec = "pcm-s32be") : this.currentTrack.codecId === "A_PCM/FLOAT/IEEE" && (this.currentTrack.info.bitDepth === 32 ? this.currentTrack.info.codec = "pcm-f32" : this.currentTrack.info.bitDepth === 64 && (this.currentTrack.info.codec = "pcm-f64"));
                let u = this.currentTrack;
                this.currentTrack.trackBacking = new Rl(u), this.currentSegment.tracks.push(this.currentTrack), this.currentSegment.idToTrack.set(this.currentTrack.id, this.currentTrack);
              }
            }
            this.currentTrack = null;
          }
          break;
        case 215:
          {
            if (!this.currentTrack) break;
            this.currentTrack.id = X(e, s);
          }
          break;
        case 131:
          {
            if (!this.currentTrack) break;
            let c = X(e, s);
            c === 1 ? this.currentTrack.info = { type: "video", width: -1, height: -1, displayWidth: null, displayHeight: null, displayUnit: 0, stereoMode: 0, squarePixelWidth: -1, squarePixelHeight: -1, horizontalScale: 1, verticalScale: 1, rotation: 0, codec: null, codecDescription: null, colorSpace: { ...as }, alphaMode: false, proresFormat: null } : c === 2 && (this.currentTrack.info = { type: "audio", numberOfChannels: 1, sampleRate: 8e3, outputSampleRate: null, bitDepth: -1, codec: null, codecDescription: null, aacCodecInfo: null, dtsFormat: null });
          }
          break;
        case 185:
          {
            if (!this.currentTrack) break;
            (s === 0 ? 1 : X(e, s)) || (this.currentTrack = null);
          }
          break;
        case 136:
          {
            if (!this.currentTrack) break;
            this.currentTrack.disposition.default = s === 0 || !!X(e, s);
          }
          break;
        case 21930:
          {
            if (!this.currentTrack) break;
            this.currentTrack.disposition.forced = !!X(e, s);
          }
          break;
        case 21934:
          {
            if (!this.currentTrack) break;
            this.currentTrack.disposition.original = !!X(e, s);
          }
          break;
        case 21931:
          {
            if (!this.currentTrack) break;
            this.currentTrack.disposition.hearingImpaired = !!X(e, s);
          }
          break;
        case 21932:
          {
            if (!this.currentTrack) break;
            this.currentTrack.disposition.visuallyImpaired = !!X(e, s);
          }
          break;
        case 21935:
          {
            if (!this.currentTrack) break;
            this.currentTrack.disposition.commentary = !!X(e, s);
          }
          break;
        case 134:
          {
            if (!this.currentTrack) break;
            this.currentTrack.codecId = Si(e, s);
          }
          break;
        case 25506:
          {
            if (!this.currentTrack) break;
            this.currentTrack.codecPrivate = U(e, s);
          }
          break;
        case 2352003:
          {
            if (!this.currentTrack) break;
            this.currentTrack.defaultDurationNs = X(e, s);
          }
          break;
        case 22186:
          {
            if (!this.currentTrack) break;
            this.currentTrack.codecDelayNs = X(e, s);
          }
          break;
        case 21358:
          {
            if (!this.currentTrack) break;
            this.currentTrack.name = Wi(e, s);
          }
          break;
        case 2274716:
          {
            if (!this.currentTrack || this.currentTrack.hasLanguageBcp47) break;
            this.currentTrack.languageCode = s === 0 ? "eng" : Si(e, s), Fr(this.currentTrack.languageCode) || (this.currentTrack.languageCode = ce);
          }
          break;
        case 2274717:
          {
            if (!this.currentTrack) break;
            let l = Si(e, s).split("-")[0];
            l ? this.currentTrack.languageCode = l : this.currentTrack.languageCode = ce, this.currentTrack.hasLanguageBcp47 = true;
          }
          break;
        case 224:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            this.readContiguousElements(e.slice(o, s));
          }
          break;
        case 176:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            this.currentTrack.info.width = X(e, s);
          }
          break;
        case 186:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            this.currentTrack.info.height = X(e, s);
          }
          break;
        case 21680:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            this.currentTrack.info.displayWidth = X(e, s);
          }
          break;
        case 21690:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            this.currentTrack.info.displayHeight = X(e, s);
          }
          break;
        case 21682:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            this.currentTrack.info.displayUnit = X(e, s);
          }
          break;
        case 21432:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            this.currentTrack.info.stereoMode = X(e, s);
          }
          break;
        case 21440:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            this.currentTrack.info.alphaMode = X(e, s) === 1;
          }
          break;
        case 21936:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            this.readContiguousElements(e.slice(o, s));
          }
          break;
        case 21937:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            let c = s === 0 ? 2 : X(e, s), l = kt[c];
            this.currentTrack.info.colorSpace.matrix = l;
          }
          break;
        case 21945:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            let c = X(e, s);
            this.currentTrack.info.colorSpace.fullRange = c === 1 || c === 2 ? c === 2 : void 0;
          }
          break;
        case 21946:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            let c = s === 0 ? 2 : X(e, s), l = yt[c];
            this.currentTrack.info.colorSpace.transfer = l;
          }
          break;
        case 21947:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            let c = s === 0 ? 2 : X(e, s), l = bt[c];
            this.currentTrack.info.colorSpace.primaries = l;
          }
          break;
        case 30320:
          {
            if (this.currentTrack?.info?.type !== "video") break;
            let c = this.currentTrack.info, l = { type: 0, yaw: 0, pitch: 0, roll: 0 };
            if (this.currentProjection = l, this.readContiguousElements(e.slice(o, s)), this.currentProjection = null, l.type !== 0) break;
            let u = (d) => {
              try {
                return Math.round(Math.cos(ti(d) * Wc));
              } catch {
                return 1;
              }
            };
            c.horizontalScale = u(l.yaw), c.verticalScale = u(l.pitch);
            try {
              c.rotation = ti(-l.roll);
            } catch {
            }
          }
          break;
        case 30321:
          {
            if (!this.currentProjection) break;
            this.currentProjection.type = X(e, s);
          }
          break;
        case 30323:
          {
            if (!this.currentProjection) break;
            this.currentProjection.yaw = qi(e, s);
          }
          break;
        case 30324:
          {
            if (!this.currentProjection) break;
            this.currentProjection.pitch = qi(e, s);
          }
          break;
        case 30325:
          {
            if (!this.currentProjection) break;
            this.currentProjection.roll = qi(e, s);
          }
          break;
        case 225:
          {
            if (this.currentTrack?.info?.type !== "audio") break;
            this.readContiguousElements(e.slice(o, s));
          }
          break;
        case 181:
          {
            if (this.currentTrack?.info?.type !== "audio") break;
            let c = s === 0 ? 8e3 : qi(e, s);
            if (!(c > 0) || !Number.isFinite(c)) throw new Error("Invalid SamplingFrequency element: must be a positive, finite number.");
            this.currentTrack.info.sampleRate = c;
          }
          break;
        case 30901:
          {
            if (this.currentTrack?.info?.type !== "audio") break;
            let c = qi(e, s);
            if (!(c > 0) || !Number.isFinite(c)) throw new Error("Invalid OutputSamplingFrequency element: must be a positive, finite number.");
            this.currentTrack.info.outputSampleRate = c;
          }
          break;
        case 159:
          {
            if (this.currentTrack?.info?.type !== "audio") break;
            let c = s === 0 ? 1 : X(e, s);
            if (c === 0) throw new Error("Invalid Channels element: must not be 0.");
            this.currentTrack.info.numberOfChannels = c;
          }
          break;
        case 25188:
          {
            if (this.currentTrack?.info?.type !== "audio") break;
            this.currentTrack.info.bitDepth = X(e, s);
          }
          break;
        case 187:
          {
            if (!this.currentSegment) break;
            this.readContiguousElements(e.slice(o, s)), this.currentCueTime = null;
          }
          break;
        case 179:
          this.currentCueTime = X(e, s);
          break;
        case 183:
          {
            if (this.currentCueTime === null || !this.currentSegment) break;
            let c = { time: this.currentCueTime, trackId: -1, clusterPosition: -1 };
            this.currentSegment.cuePoints.push(c), this.readContiguousElements(e.slice(o, s)), (c.trackId === -1 || c.clusterPosition === -1) && this.currentSegment.cuePoints.pop();
          }
          break;
        case 247:
          {
            let c = this.currentSegment?.cuePoints[this.currentSegment.cuePoints.length - 1];
            if (!c) break;
            c.trackId = X(e, s);
          }
          break;
        case 241:
          {
            let c = this.currentSegment?.cuePoints[this.currentSegment.cuePoints.length - 1];
            if (!c) break;
            b(this.currentSegment), c.clusterPosition = this.currentSegment.dataStartPos + X(e, s);
          }
          break;
        case 231:
          {
            if (!this.currentCluster) break;
            this.currentCluster.timestamp = X(e, s);
          }
          break;
        case 163:
          {
            if (!this.currentCluster) break;
            let c = e.slice(o, s), l = Rn(c);
            if (l === null || c.remainingLength < 3) break;
            let u = this.getTrackDataInCluster(this.currentCluster, l);
            if (!u) break;
            let d = Aa(c), m = H(c), f = m >> 1 & 3, p = !!(m & 128), g = U(c, c.remainingLength), h = u.track.decodingInstructions.length > 0;
            u.blocks.push({ timestamp: d, duration: 0, isKeyFrame: p, data: g, lacing: f, decoded: !h, postProcessed: false, mainAdditional: null });
          }
          break;
        case 160:
          {
            if (!this.currentCluster) break;
            this.readContiguousElements(e.slice(o, s)), this.currentBlock = null;
          }
          break;
        case 161:
          {
            if (!this.currentCluster) break;
            let c = e.slice(o, s), l = Rn(c);
            if (l === null || c.remainingLength < 3) break;
            let u = this.getTrackDataInCluster(this.currentCluster, l);
            if (!u) break;
            let d = Aa(c), f = H(c) >> 1 & 3, p = U(c, c.remainingLength), g = u.track.decodingInstructions.length > 0;
            this.currentBlock = { timestamp: d, duration: 0, isKeyFrame: true, data: p, lacing: f, decoded: !g, postProcessed: false, mainAdditional: null }, u.blocks.push(this.currentBlock);
          }
          break;
        case 30113:
          this.readContiguousElements(e.slice(o, s));
          break;
        case 166:
          {
            let c = this.currentBlock;
            if (!c) break;
            let l = { addId: 1, data: null };
            this.currentBlockAdditional = l, this.readContiguousElements(e.slice(o, s)), l.data && l.addId === 1 && (c.mainAdditional = l.data), this.currentBlockAdditional = null;
          }
          break;
        case 165:
          {
            if (!this.currentBlockAdditional) break;
            this.currentBlockAdditional.data = U(e, s);
          }
          break;
        case 238:
          {
            if (!this.currentBlockAdditional) break;
            this.currentBlockAdditional.addId = s === 0 ? 1 : X(e, s);
          }
          break;
        case 155:
          {
            if (!this.currentBlock) break;
            this.currentBlock.duration = X(e, s);
          }
          break;
        case 251:
          {
            if (!this.currentBlock) break;
            this.currentBlock.isKeyFrame = false;
          }
          break;
        case 29555:
          this.currentTagTargetIsMovie = true, this.readContiguousElements(e.slice(o, s));
          break;
        case 25536:
          this.readContiguousElements(e.slice(o, s));
          break;
        case 26826:
          (s === 0 ? 50 : X(e, s)) !== 50 && (this.currentTagTargetIsMovie = false);
          break;
        case 25541:
        case 25545:
        case 25540:
        case 25542:
          this.currentTagTargetIsMovie = false;
          break;
        case 26568:
          {
            if (!this.currentTagTargetIsMovie) break;
            this.currentSimpleTagName = null, this.readContiguousElements(e.slice(o, s));
          }
          break;
        case 17827:
          this.currentSimpleTagName = Wi(e, s);
          break;
        case 17543:
          {
            if (!this.currentSimpleTagName) break;
            let c = Wi(e, s);
            this.processTagValue(this.currentSimpleTagName, c);
          }
          break;
        case 17541:
          {
            if (!this.currentSimpleTagName) break;
            let c = U(e, s);
            this.processTagValue(this.currentSimpleTagName, c);
          }
          break;
        case 24999:
          {
            if (!this.currentSegment || this.currentAttachedFile) break;
            this.currentAttachedFile = { fileUid: null, fileName: null, fileMediaType: null, fileData: null, fileDescription: null }, this.readContiguousElements(e.slice(o, s));
            let c = this.currentSegment.metadataTags;
            if (this.currentAttachedFile.fileUid && this.currentAttachedFile.fileData && (c.raw ??= {}, c.raw[this.currentAttachedFile.fileUid.toString()] = new si(this.currentAttachedFile.fileData, this.currentAttachedFile.fileMediaType ?? void 0, this.currentAttachedFile.fileName ?? void 0, this.currentAttachedFile.fileDescription ?? void 0)), this.currentAttachedFile.fileMediaType?.startsWith("image/") && this.currentAttachedFile.fileData) {
              let l = this.currentAttachedFile.fileName, u = "unknown";
              if (l) {
                let d = l.toLowerCase();
                d.startsWith("cover.") ? u = "coverFront" : d.startsWith("back.") && (u = "coverBack");
              }
              c.images ??= [], c.images.push({ data: this.currentAttachedFile.fileData, mimeType: this.currentAttachedFile.fileMediaType, kind: u, name: this.currentAttachedFile.fileName ?? void 0, description: this.currentAttachedFile.fileDescription ?? void 0 });
            }
            this.currentAttachedFile = null;
          }
          break;
        case 18094:
          {
            if (!this.currentAttachedFile) break;
            this.currentAttachedFile.fileUid = Pl(e, s);
          }
          break;
        case 18030:
          {
            if (!this.currentAttachedFile) break;
            this.currentAttachedFile.fileName = Wi(e, s);
          }
          break;
        case 18016:
          {
            if (!this.currentAttachedFile) break;
            this.currentAttachedFile.fileMediaType = Si(e, s);
          }
          break;
        case 18012:
          {
            if (!this.currentAttachedFile) break;
            this.currentAttachedFile.fileData = U(e, s);
          }
          break;
        case 18046:
          {
            if (!this.currentAttachedFile) break;
            this.currentAttachedFile.fileDescription = Wi(e, s);
          }
          break;
        case 28032:
          {
            let c = this.currentTrack;
            if (!c) break;
            this.readContiguousElements(e.slice(o, s)), c.decodingInstructions.sort((l, u) => u.order - l.order);
          }
          break;
        case 25152:
          {
            let c = this.currentTrack;
            if (!c) break;
            let l = { order: 0, scope: 1, data: null };
            this.currentDecodingInstruction = l, this.readContiguousElements(e.slice(o, s)), l.data && c.decodingInstructions.push(l), this.currentDecodingInstruction = null;
          }
          break;
        case 20529:
          {
            if (!this.currentDecodingInstruction) break;
            this.currentDecodingInstruction.order = X(e, s);
          }
          break;
        case 20530:
          {
            if (!this.currentDecodingInstruction) break;
            this.currentDecodingInstruction.scope = s === 0 ? 1 : X(e, s);
          }
          break;
        case 20532:
          {
            if (!this.currentDecodingInstruction) break;
            this.currentDecodingInstruction.data = { type: "decompress", algorithm: 0, settings: null }, this.readContiguousElements(e.slice(o, s));
          }
          break;
        case 16980:
          {
            if (this.currentDecodingInstruction?.data?.type !== "decompress") break;
            this.currentDecodingInstruction.data.algorithm = X(e, s);
          }
          break;
        case 16981:
          {
            if (this.currentDecodingInstruction?.data?.type !== "decompress") break;
            this.currentDecodingInstruction.data.settings = U(e, s);
          }
          break;
        case 20533:
          {
            if (!this.currentDecodingInstruction) break;
            this.currentDecodingInstruction.data = { type: "decrypt" };
          }
          break;
      }
      return e.filePos = o + s, true;
    }
    decodeBlockData(e, r) {
      b(e.decodingInstructions.length > 0);
      let n = r;
      for (let a of e.decodingInstructions) switch (b(a.data), a.data.type) {
        case "decompress":
          switch (a.data.algorithm) {
            case 3:
              if (a.data.settings && a.data.settings.length > 0) {
                let s = a.data.settings, o = new Uint8Array(s.length + n.length);
                o.set(s, 0), o.set(n, s.length), n = o;
              }
              break;
            default:
          }
          break;
        default:
      }
      return n;
    }
    processTagValue(e, r) {
      if (!this.currentSegment?.metadataTags) return;
      let n = this.currentSegment.metadataTags;
      if (n.raw ??= {}, n.raw[e] ??= r, typeof r == "string") switch (e.toLowerCase()) {
        case "title":
          n.title ??= r;
          break;
        case "description":
          n.description ??= r;
          break;
        case "artist":
          n.artist ??= r;
          break;
        case "album":
          n.album ??= r;
          break;
        case "album_artist":
          n.albumArtist ??= r;
          break;
        case "genre":
          n.genre ??= r;
          break;
        case "bpm":
          {
            let a = Number.parseInt(r, 10);
            Number.isInteger(a) && a > 0 && (n.beatsPerMinute ??= a);
          }
          break;
        case "comment":
          n.comment ??= r;
          break;
        case "lyrics":
          n.lyrics ??= r;
          break;
        case "date":
          {
            let a = Kt(r);
            a && (n.date ??= a);
          }
          break;
        case "track_number":
        case "part_number":
          {
            let a = r.split("/"), s = Number.parseInt(a[0], 10), o = a[1] && Number.parseInt(a[1], 10);
            Number.isInteger(s) && s > 0 && (n.trackNumber ??= s), o && Number.isInteger(o) && o > 0 && (n.tracksTotal ??= o);
          }
          break;
        case "disc_number":
        case "disc":
          {
            let a = r.split("/"), s = Number.parseInt(a[0], 10), o = a[1] && Number.parseInt(a[1], 10);
            Number.isInteger(s) && s > 0 && (n.discNumber ??= s), o && Number.isInteger(o) && o > 0 && (n.discsTotal ??= o);
          }
          break;
      }
    }
    getDurationFromMetadata(e) {
      if (e.duration <= 0) return null;
      let r = Math.min(...e.tracks.map((n) => n.codecDelay));
      return (e.duration - r) / e.timestampFactor;
    }
  };
  var So = class {
    constructor(t) {
      this.internalTrack = t;
      this.packetToClusterLocation = /* @__PURE__ */ new WeakMap();
    }
    getNumber() {
      let t = this.internalTrack.demuxer, e = this.internalTrack.trackBacking.getType(), r = 0;
      for (let n of t.segments) for (let a of n.tracks) if (a.trackBacking.getType() === e && r++, a === this.internalTrack) return r;
      b(false);
    }
    getCodec() {
      throw new Error("Not implemented on base class.");
    }
    getInternalCodecId() {
      return this.internalTrack.codecId;
    }
    getName() {
      return this.internalTrack.name;
    }
    getLanguageCode() {
      return this.internalTrack.languageCode;
    }
    getTimeResolution() {
      return this.internalTrack.segment.timestampFactor;
    }
    isRelativeToUnixEpoch() {
      return false;
    }
    getUnixTimeForTimestamp() {
      return null;
    }
    getDisposition() {
      return this.internalTrack.disposition;
    }
    getPairingMask() {
      return 1n;
    }
    getBitrate() {
      return null;
    }
    getAverageBitrate() {
      return null;
    }
    async getDurationFromMetadata() {
      return this.internalTrack.demuxer.getDurationFromMetadata(this.internalTrack.segment);
    }
    async getLiveRefreshInterval() {
      return null;
    }
    async getFirstPacket(t) {
      return this.performClusterLookup(null, (e) => e.trackData.get(this.internalTrack.id) ? { blockIndex: 0, correctBlockFound: true } : { blockIndex: -1, correctBlockFound: false }, -1 / 0, 1 / 0, t);
    }
    intoTimescale(t) {
      return Me(t * this.internalTrack.segment.timestampFactor) + this.internalTrack.codecDelay;
    }
    async getPacket(t, e) {
      let r = this.intoTimescale(t);
      return this.performClusterLookup(null, (n) => {
        let a = n.trackData.get(this.internalTrack.id);
        if (!a) return { blockIndex: -1, correctBlockFound: false };
        let s = j(a.presentationTimestamps, r, (l) => l.timestamp), o = s !== -1 ? a.presentationTimestamps[s].blockIndex : -1, c = s !== -1 && r < a.endTimestamp;
        return { blockIndex: o, correctBlockFound: c };
      }, r, r, e);
    }
    async getNextPacket(t, e) {
      let r = this.packetToClusterLocation.get(t);
      if (r === void 0) throw new Error("Packet was not created from this track.");
      return this.performClusterLookup(r.cluster, (n) => {
        if (n === r.cluster) {
          let a = n.trackData.get(this.internalTrack.id);
          if (r.blockIndex + 1 < a.blocks.length) return { blockIndex: r.blockIndex + 1, correctBlockFound: true };
        } else if (n.trackData.get(this.internalTrack.id)) return { blockIndex: 0, correctBlockFound: true };
        return { blockIndex: -1, correctBlockFound: false };
      }, -1 / 0, 1 / 0, e);
    }
    async getKeyPacket(t, e) {
      let r = this.intoTimescale(t);
      return this.performClusterLookup(null, (n) => {
        let a = n.trackData.get(this.internalTrack.id);
        if (!a) return { blockIndex: -1, correctBlockFound: false };
        let s = sr(a.presentationTimestamps, (l) => a.blocks[l.blockIndex].isKeyFrame && l.timestamp <= r), o = s !== -1 ? a.presentationTimestamps[s].blockIndex : -1, c = s !== -1 && r < a.endTimestamp;
        return { blockIndex: o, correctBlockFound: c };
      }, r, r, e, true);
    }
    async getNextKeyPacket(t, e) {
      let r = this.packetToClusterLocation.get(t);
      if (r === void 0) throw new Error("Packet was not created from this track.");
      return this.performClusterLookup(r.cluster, (n) => {
        if (n === r.cluster) {
          let a = n.trackData.get(this.internalTrack.id);
          for (let s = r.blockIndex + 1; s < a.blocks.length; s++) if (a.blocks[s].isKeyFrame) return { blockIndex: s, correctBlockFound: true };
        } else {
          let a = n.trackData.get(this.internalTrack.id);
          if (a && a.firstKeyFrameTimestamp !== null) {
            let s = a.blocks.findIndex((o) => o.isKeyFrame);
            return b(s !== -1), { blockIndex: s, correctBlockFound: true };
          }
        }
        return { blockIndex: -1, correctBlockFound: false };
      }, -1 / 0, 1 / 0, e);
    }
    async fetchPacketInCluster(t, e, r) {
      if (e === -1) return null;
      let a = t.trackData.get(this.internalTrack.id).blocks[e];
      if (b(a), a.decoded || (a.data = this.internalTrack.demuxer.decodeBlockData(this.internalTrack, a.data), a.decoded = true), !a.postProcessed) {
        if (this.internalTrack.info?.codec === "prores" && !(a.data.length >= 8 && a.data[4] === 105 && a.data[5] === 99 && a.data[6] === 112 && a.data[7] === 102)) {
          let p = new Uint8Array(a.data.length + 8);
          N(p).setUint32(0, p.length, false), p[4] = 105, p[5] = 99, p[6] = 112, p[7] = 102, p.set(a.data, 8), a.data = p;
        }
        a.postProcessed = true;
      }
      let s = r.metadataOnly ? Ae : a.data, { codecDelay: o, segment: c } = this.internalTrack, l = (a.timestamp - o) / c.timestampFactor, u = a.duration / c.timestampFactor, d = {};
      a.mainAdditional && this.internalTrack.info?.type === "video" && this.internalTrack.info.alphaMode && (d.alpha = r.metadataOnly ? Ae : a.mainAdditional, d.alphaByteLength = a.mainAdditional.byteLength);
      let m = new ee(s, a.isKeyFrame ? "key" : "delta", l, u, t.dataStartPos + e, a.data.byteLength, d);
      return this.packetToClusterLocation.set(m, { cluster: t, blockIndex: e }), m;
    }
    async performClusterLookup(t, e, r, n, a, s = false) {
      let { demuxer: o, segment: c, cuePoints: l, clusterPositionCache: u } = this.internalTrack, d = null, m = -1;
      if (t) {
        let { blockIndex: h, correctBlockFound: y } = e(t);
        if (y) return this.fetchPacketInCluster(t, h, a);
        h !== -1 && (d = t, m = h);
      }
      let f = j(l, r, (h) => h.time), p = j(u, r, (h) => h.startTimestamp), g = 1 / 0;
      for (; ; ) {
        for (; f !== -1 && l[f].clusterPosition >= g; ) f--;
        for (; p !== -1 && (u[p].elementStartPos >= g || s && !u[p].hasKeyFrame); ) p--;
        let h = Math.max(l[f]?.clusterPosition ?? 0, u[p]?.elementStartPos ?? 0) || null, y, k = null;
        t ? h === null || t.elementStartPos >= h ? (y = t.elementEndPos, k = t) : y = h : y = h ?? c.clusterSeekStartPos;
        let T = k ? k.elementStartPos : y;
        for (; (c.elementEndPos === null || y <= c.elementEndPos - st) && y < g; ) {
          if (k) {
            let P = k.trackData.get(this.internalTrack.id);
            if (P && P.startTimestamp > n) break;
            k = null;
          }
          let S = c.clusterSummaries.get(y);
          if (S && !S.trackIds.has(this.internalTrack.id)) {
            y = S.elementEndPos;
            continue;
          }
          let w = o.reader.requestSliceRange(y, st, $t);
          if (R(w) && (w = await w), !w) break;
          let A = y, C = Vt(w);
          if (c.elementEndPos === null && C && xl.includes(C.id)) {
            c.elementEndPos = A;
            break;
          }
          if (!C || !_n.includes(C.id) && C.id !== 236) {
            let P = await Il(o.reader, A + 1, _n, Math.min(c.elementEndPos ?? 1 / 0, A + af));
            if (P) {
              y = P;
              continue;
            } else break;
          }
          let E = C.id, I = C.size, x = w.filePos;
          if (E === 524531317) {
            k = await o.readCluster(A, c), I = k.elementEndPos - x;
            let { blockIndex: P, correctBlockFound: v } = e(k);
            if (v) return this.fetchPacketInCluster(k, P, a);
            P !== -1 && (d = k, m = P);
          }
          I === void 0 && (b(E !== 524531317), I = (await ko(o.reader, x, Ca, c.elementEndPos)).pos - x), y = x + I;
        }
        if (h === null || d && d.elementStartPos >= h) break;
        g = T, t = null;
      }
      return d ? this.fetchPacketInCluster(d, m, a) : null;
    }
  };
  var _l = class extends So {
    constructor(e) {
      super(e);
      this.decoderConfigPromise = null;
    }
    getType() {
      return "video";
    }
    getCodec() {
      return this.internalTrack.info.codec;
    }
    getCodedWidth() {
      return this.internalTrack.info.width;
    }
    getCodedHeight() {
      return this.internalTrack.info.height;
    }
    getSquarePixelWidth() {
      return this.internalTrack.info.squarePixelWidth;
    }
    getSquarePixelHeight() {
      return this.internalTrack.info.squarePixelHeight;
    }
    getTransformationMatrix() {
      let e = this.internalTrack.info, r = ir(rs(e.horizontalScale, e.verticalScale), cn(e.rotation));
      return ts(r, e.width, e.height);
    }
    async getColorSpace() {
      let e = await this.getDecoderConfig();
      return e ? { primaries: e.colorSpace?.primaries, transfer: e.colorSpace?.transfer, matrix: e.colorSpace?.matrix, fullRange: e.colorSpace?.fullRange } : this.internalTrack.info.colorSpace;
    }
    async canBeTransparent() {
      return this.internalTrack.info.alphaMode || this.internalTrack.info.codec === "prores" && (this.internalTrack.info.proresFormat === "ap4h" || this.internalTrack.info.proresFormat === "ap4x");
    }
    async getDecoderConfig() {
      return this.internalTrack.info.codec ? this.decoderConfigPromise ??= (async () => {
        let e = this.internalTrack.codecPrivate, r = this.internalTrack.info.codec === "av1" && e ? mi(e.subarray(4)) : null, n = null;
        (this.internalTrack.info.codec === "vp9" || this.internalTrack.info.codec === "av1" && !r || this.internalTrack.info.codec === "prores" || this.internalTrack.info.codec === "avc" && !this.internalTrack.info.codecDescription || this.internalTrack.info.codec === "hevc" && !this.internalTrack.info.codecDescription) && (n = await this.getFirstPacket({})), this.internalTrack.info.codec === "av1" && n && (r = mi(n.data));
        let s = { width: this.internalTrack.info.width, height: this.internalTrack.info.height, codec: this.internalTrack.info.codec, codecDescription: this.internalTrack.info.codecDescription, colorSpace: this.internalTrack.info.colorSpace, avcType: 1, avcCodecInfo: this.internalTrack.info.codec === "avc" && n ? mr(n.data) : null, hevcType: "hev1", hevcCodecInfo: this.internalTrack.info.codec === "hevc" && n ? pr(n.data) : null, vp9CodecInfo: this.internalTrack.info.codec === "vp9" && n ? bn(n.data) : null, av1CodecInfo: r, proresCodecInfo: this.internalTrack.info.codec === "prores" && n ? ws(n.data) : null, proresFormat: this.internalTrack.info.proresFormat };
        if (!ln(this.internalTrack.info.colorSpace)) {
          let c = ho(s);
          this.internalTrack.info.colorSpace.primaries ??= c.primaries, this.internalTrack.info.colorSpace.transfer ??= c.transfer, this.internalTrack.info.colorSpace.matrix ??= c.matrix, this.internalTrack.info.colorSpace.fullRange ??= c.fullRange;
        }
        let o = { codec: Ti(s), codedWidth: this.internalTrack.info.width, codedHeight: this.internalTrack.info.height, description: this.internalTrack.info.codecDescription ?? void 0, colorSpace: this.internalTrack.info.colorSpace };
        return (this.internalTrack.info.width !== this.internalTrack.info.squarePixelWidth || this.internalTrack.info.height !== this.internalTrack.info.squarePixelHeight) && (o.displayAspectWidth = this.internalTrack.info.squarePixelWidth, o.displayAspectHeight = this.internalTrack.info.squarePixelHeight), o;
      })() : null;
    }
  };
  var Rl = class extends So {
    constructor(e) {
      super(e);
      this.decoderConfigPromise = null;
    }
    getType() {
      return "audio";
    }
    getCodec() {
      return this.internalTrack.info.codec;
    }
    getNumberOfChannels() {
      return this.internalTrack.info.numberOfChannels;
    }
    getSampleRate() {
      return this.internalTrack.info.sampleRate;
    }
    async getDecoderConfig() {
      return this.internalTrack.info.codec ? this.decoderConfigPromise ??= (async () => {
        if (this.internalTrack.info.codec === "dts" && !this.internalTrack.info.dtsFormat) {
          let e = await this.getFirstPacket({});
          this.internalTrack.info.dtsFormat = e && Ms(e.data);
        }
        return { codec: In({ codec: this.internalTrack.info.codec, codecDescription: this.internalTrack.info.codecDescription, aacCodecInfo: this.internalTrack.info.aacCodecInfo, dtsFormat: this.internalTrack.info.dtsFormat }), numberOfChannels: this.internalTrack.info.numberOfChannels, sampleRate: this.internalTrack.info.sampleRate, description: this.internalTrack.info.codecDescription ?? void 0 };
      })() : null;
    }
  };
  var Tr = 128;
  var At = 10;
  var Fn = ["Blues", "Classic rock", "Country", "Dance", "Disco", "Funk", "Grunge", "Hip-hop", "Jazz", "Metal", "New age", "Oldies", "Other", "Pop", "Rhythm and blues", "Rap", "Reggae", "Rock", "Techno", "Industrial", "Alternative", "Ska", "Death metal", "Pranks", "Soundtrack", "Euro-techno", "Ambient", "Trip-hop", "Vocal", "Jazz & funk", "Fusion", "Trance", "Classical", "Instrumental", "Acid", "House", "Game", "Sound clip", "Gospel", "Noise", "Alternative rock", "Bass", "Soul", "Punk", "Space", "Meditative", "Instrumental pop", "Instrumental rock", "Ethnic", "Gothic", "Darkwave", "Techno-industrial", "Electronic", "Pop-folk", "Eurodance", "Dream", "Southern rock", "Comedy", "Cult", "Gangsta", "Top 40", "Christian rap", "Pop/funk", "Jungle music", "Native US", "Cabaret", "New wave", "Psychedelic", "Rave", "Showtunes", "Trailer", "Lo-fi", "Tribal", "Acid punk", "Acid jazz", "Polka", "Retro", "Musical", "Rock 'n' roll", "Hard rock", "Folk", "Folk rock", "National folk", "Swing", "Fast fusion", "Bebop", "Latin", "Revival", "Celtic", "Bluegrass", "Avantgarde", "Gothic rock", "Progressive rock", "Psychedelic rock", "Symphonic rock", "Slow rock", "Big band", "Chorus", "Easy listening", "Acoustic", "Humour", "Speech", "Chanson", "Opera", "Chamber music", "Sonata", "Symphony", "Booty bass", "Primus", "Porn groove", "Satire", "Slow jam", "Club", "Tango", "Samba", "Folklore", "Ballad", "Power ballad", "Rhythmic Soul", "Freestyle", "Duet", "Punk rock", "Drum solo", "A cappella", "Euro-house", "Dance hall", "Goa music", "Drum & bass", "Club-house", "Hardcore techno", "Terror", "Indie", "Britpop", "Negerpunk", "Polsk punk", "Beat", "Christian gangsta rap", "Heavy metal", "Black metal", "Crossover", "Contemporary Christian", "Christian rock", "Merengue", "Salsa", "Thrash metal", "Anime", "Jpop", "Synthpop", "Christmas", "Art rock", "Baroque", "Bhangra", "Big beat", "Breakbeat", "Chillout", "Downtempo", "Dub", "EBM", "Eclectic", "Electro", "Electroclash", "Emo", "Experimental", "Garage", "Global", "IDM", "Illbient", "Industro-Goth", "Jam Band", "Krautrock", "Leftfield", "Lounge", "Math rock", "New romantic", "Nu-breakz", "Post-punk", "Post-rock", "Psytrance", "Shoegaze", "Space rock", "Trop rock", "World music", "Neoclassical", "Audiobook", "Audio theatre", "Neue Deutsche Welle", "Podcast", "Indie rock", "G-Funk", "Dubstep", "Garage rock", "Psybient"];
  var sf = (i12, t) => {
    let e = i12.filePos;
    t.raw ??= {}, t.raw.TAG ??= U(i12, Tr - 3), i12.filePos = e;
    let r = Mn(i12, 30);
    r && (t.title ??= r);
    let n = Mn(i12, 30);
    n && (t.artist ??= n);
    let a = Mn(i12, 30);
    a && (t.album ??= a);
    let s = Mn(i12, 4), o = Number.parseInt(s, 10);
    Number.isInteger(o) && o > 0 && (t.date ??= pn(o));
    let c = U(i12, 30), l;
    if (c[28] === 0 && c[29] !== 0) {
      let d = c[29];
      d > 0 && (t.trackNumber ??= d), i12.skip(-30), l = Mn(i12, 28), i12.skip(2);
    } else i12.skip(-30), l = Mn(i12, 30);
    l && (t.comment ??= l);
    let u = H(i12);
    u < Fn.length && (t.genre ??= Fn[u]);
  };
  var Mn = (i12, t) => {
    let e = U(i12, t), r = Bi(e.indexOf(0), e.length), n = e.subarray(0, r), a = "";
    for (let s = 0; s < n.length; s++) a += String.fromCharCode(n[s]);
    return a.trimEnd();
  };
  var wr = async (i12, t) => {
    let e = t;
    for (; ; ) {
      let r = i12.requestSlice(e, At);
      if (R(r) && (r = await r), !r) return e;
      let n = qr(r);
      if (!n) return e;
      e = r.filePos + n.size;
    }
  };
  var qr = (i12) => {
    let t = i12.filePos, e = ae(i12, 3), r = H(i12), n = H(i12), a = H(i12), s = B(i12);
    if (e !== "ID3" || r === 255 || n === 255 || (s & 2155905152) !== 0) return i12.filePos = t, null;
    let o = ia(s);
    return r === 4 && a & 16 && (o += At), { majorVersion: r, revision: n, flags: a, size: o };
  };
  var xi = (i12, t, e) => {
    if (![2, 3, 4].includes(t.majorVersion)) {
      O._warn(`Unsupported ID3v2 major version: ${t.majorVersion}`);
      return;
    }
    if (t.majorVersion === 2 && t.flags & 64) {
      O._warn("Skipping compressed ID3v2.2 tag");
      return;
    }
    let r = t.majorVersion === 4 && t.flags & 16 ? t.size - At : t.size, n = U(i12, r), a = new Ml(t, n);
    if (t.flags & 128 && t.majorVersion <= 3 && a.ununsynchronizeAll(), t.flags & 64) {
      if (a.bytes.length < 4) return;
      let c = a.readU32();
      t.majorVersion === 3 ? a.pos += c : a.pos += ia(c) - 4;
    }
    let s = null, o = null;
    for (; a.pos <= a.bytes.length - a.frameHeaderSize(); ) {
      let c = a.readId3V2Frame();
      if (!c) break;
      let l = Math.min(a.pos + c.size, a.bytes.length), u = l, d = false, m = false, f = false, p = false, g = false;
      if (t.majorVersion === 3 ? (d = !!(c.flags & 64), m = !!(c.flags & 128), p = !!(c.flags & 32)) : t.majorVersion === 4 && (p = !!(c.flags & 64), d = !!(c.flags & 4), m = !!(c.flags & 8), f = !!(c.flags & 2) || !!(t.flags & 128), g = !!(c.flags & 1)), d) {
        O._warn(`Skipping encrypted ID3v2 frame ${c.id}`), a.pos = l;
        continue;
      }
      if (m) {
        O._warn(`Skipping compressed ID3v2 frame ${c.id}`), a.pos = l;
        continue;
      }
      p && (a.pos += 1), g && (a.pos += 4), f && (u = a.ununsynchronizeRegion(a.pos, u));
      let h = a.pos, y = (k) => {
        if (u - a.pos < k) throw new Error(`Invalid ID3v2 ${c.id} frame: too short.`);
      };
      if (e.raw ??= {}, c.id === "TXXX" || c.id === "TXX") {
        let k = e.raw[c.id] ??= {};
        y(1);
        let T = a.readId3V2TextEncoding(), S = a.readId3V2Text(T, u), w = a.readId3V2Text(T, u);
        k[S] ??= w;
      } else if (c.id[0] === "T") e.raw[c.id] ??= a.readId3V2EncodingAndText(u);
      else {
        let k = a.readBytes(u - a.pos), T = e.raw[c.id];
        T instanceof Uint8Array ? e.raw[c.id] = [T, k] : Array.isArray(T) ? T.push(k) : e.raw[c.id] ??= k;
      }
      switch (a.pos = h, c.id) {
        case "TIT2":
        case "TT2":
          e.title ??= a.readId3V2EncodingAndText(u);
          break;
        case "TIT3":
        case "TT3":
          e.description ??= a.readId3V2EncodingAndText(u);
          break;
        case "TPE1":
        case "TP1":
          e.artist ??= a.readId3V2EncodingAndText(u);
          break;
        case "TALB":
        case "TAL":
          e.album ??= a.readId3V2EncodingAndText(u);
          break;
        case "TPE2":
        case "TP2":
          e.albumArtist ??= a.readId3V2EncodingAndText(u);
          break;
        case "TRCK":
        case "TRK":
          {
            let T = a.readId3V2EncodingAndText(u).split("/"), S = Number.parseInt(T[0], 10), w = T[1] && Number.parseInt(T[1], 10);
            Number.isInteger(S) && S > 0 && (e.trackNumber ??= S), w && Number.isInteger(w) && w > 0 && (e.tracksTotal ??= w);
          }
          break;
        case "TPOS":
        case "TPA":
          {
            let T = a.readId3V2EncodingAndText(u).split("/"), S = Number.parseInt(T[0], 10), w = T[1] && Number.parseInt(T[1], 10);
            Number.isInteger(S) && S > 0 && (e.discNumber ??= S), w && Number.isInteger(w) && w > 0 && (e.discsTotal ??= w);
          }
          break;
        case "TCON":
        case "TCO":
          {
            let k = a.readId3V2EncodingAndText(u), T = /^\((\d+)\)/.exec(k);
            if (T) {
              let S = Number.parseInt(T[1]);
              if (Fn[S] !== void 0) {
                e.genre ??= Fn[S];
                break;
              }
            }
            if (T = /^\d+$/.exec(k), T) {
              let S = Number.parseInt(T[0]);
              if (Fn[S] !== void 0) {
                e.genre ??= Fn[S];
                break;
              }
            }
            e.genre ??= k;
          }
          break;
        case "TDRC":
          {
            let k = Kt(a.readId3V2EncodingAndText(u));
            k && (e.date ??= k);
          }
          break;
        case "TYER":
        case "TYE":
          {
            let k = a.readId3V2EncodingAndText(u), T = Number.parseInt(k, 10);
            Number.isInteger(T) && (s ??= T);
          }
          break;
        case "TDAT":
        case "TDA":
          o ??= a.readId3V2EncodingAndText(u);
          break;
        case "TBPM":
        case "TBP":
          {
            let k = a.readId3V2EncodingAndText(u), T = Number.parseInt(k, 10);
            Number.isInteger(T) && T > 0 && (e.beatsPerMinute ??= T);
          }
          break;
        case "USLT":
        case "ULT":
          {
            y(4);
            let k = a.readId3V2TextEncoding();
            a.pos += 3, a.readId3V2Text(k, u), e.lyrics ??= a.readId3V2Text(k, u);
          }
          break;
        case "COMM":
        case "COM":
          {
            y(4);
            let k = a.readId3V2TextEncoding();
            a.pos += 3, a.readId3V2Text(k, u) === "" && (e.comment ??= a.readId3V2Text(k, u));
          }
          break;
        case "APIC":
        case "PIC":
          {
            y(1);
            let k = a.readId3V2TextEncoding(), T;
            if (t.majorVersion === 2) {
              y(3);
              let C = a.readAscii(3);
              T = C === "PNG" ? "image/png" : C === "JPG" ? "image/jpeg" : "image/*";
            } else T = a.readId3V2Text(0, u);
            y(1);
            let S = a.readU8(), w = a.readId3V2Text(k, u).trimEnd(), A = u - a.pos;
            if (A >= 0) {
              let C = a.readBytes(A);
              e.images || (e.images = []), e.images.push({ data: C, mimeType: T, kind: S === 3 ? "coverFront" : S === 4 ? "coverBack" : "unknown", description: w });
            }
          }
          break;
        default:
          a.pos += c.size;
          break;
      }
      a.pos = l;
    }
    if (s !== null) {
      let c = pn(s), l = /^(0[1-9]|[12]\d|3[01])(0[1-9]|1[0-2])$/.exec(o ?? "");
      if (l) {
        let u = Number(l[1]), d = pn(s, Number(l[2]) - 1, u);
        d.getUTCDate() === u && (c = d);
      }
      Number.isNaN(c.getTime()) || (e.date ??= c);
    }
  };
  var Ml = class {
    constructor(t, e) {
      this.header = t;
      this.bytes = e;
      this.pos = 0;
      this.ownsBytes = false;
      this.view = new DataView(e.buffer, e.byteOffset, e.byteLength);
    }
    frameHeaderSize() {
      return this.header.majorVersion === 2 ? 6 : 10;
    }
    ununsynchronizeAll() {
      let t = new Uint8Array(this.bytes.length), e = 0;
      for (let r = 0; r < this.bytes.length; r++) {
        let n = this.bytes[r];
        t[e++] = n, n === 255 && r !== this.bytes.length - 1 && this.bytes[r + 1] === 0 && r++;
      }
      this.bytes = t.subarray(0, e), this.view = N(this.bytes);
    }
    ununsynchronizeRegion(t, e) {
      this.ownsBytes || (this.bytes = this.bytes.slice(), this.view = N(this.bytes), this.ownsBytes = true);
      let r = t;
      for (let n = t; n < e; n++) {
        let a = this.bytes[n];
        this.bytes[r++] = a, a === 255 && n !== e - 1 && this.bytes[n + 1] === 0 && n++;
      }
      return r;
    }
    readBytes(t) {
      let e = this.bytes.subarray(this.pos, this.pos + t);
      return this.pos += t, e;
    }
    readU8() {
      let t = this.view.getUint8(this.pos);
      return this.pos += 1, t;
    }
    readU16() {
      let t = this.view.getUint16(this.pos, false);
      return this.pos += 2, t;
    }
    readU24() {
      let t = this.view.getUint16(this.pos, false), e = this.view.getUint8(this.pos + 2);
      return this.pos += 3, t * 256 + e;
    }
    readU32() {
      let t = this.view.getUint32(this.pos, false);
      return this.pos += 4, t;
    }
    readAscii(t) {
      let e = "";
      for (let r = 0; r < t; r++) e += String.fromCharCode(this.view.getUint8(this.pos + r));
      return this.pos += t, e;
    }
    readId3V2Frame() {
      if (this.header.majorVersion === 2) {
        let t = this.readAscii(3);
        if (t === "\0\0\0") return null;
        let e = this.readU24();
        return { id: t, size: e, flags: 0 };
      } else {
        let t = this.readAscii(4);
        if (t === "\0\0\0\0") return null;
        let e = this.readU32(), r = (e & 2155905152) === 0, n = this.header.majorVersion === 4 && r ? ia(e) : e, a = this.readU16(), s = this.pos, o = (c) => {
          let l = s + c;
          if (l > this.bytes.length) return false;
          if (l <= this.bytes.length - this.frameHeaderSize()) {
            this.pos = l;
            let u = this.readAscii(4);
            if (u !== "\0\0\0\0" && !/[0-9A-Z]{4}/.test(u)) return false;
          }
          return true;
        };
        if (r && !o(n)) {
          let c = this.header.majorVersion === 4 ? e : ia(e);
          o(c) && (n = c);
        }
        return this.pos = s, { id: t, size: n, flags: a };
      }
    }
    readId3V2TextEncoding() {
      let t = this.readU8();
      if (t > 3) throw new Error(`Unsupported text encoding: ${t}`);
      return t;
    }
    readId3V2Text(t, e) {
      let r = this.pos, n = this.readBytes(e - this.pos);
      switch (t) {
        case 0: {
          let a = "";
          for (let s = 0; s < n.length; s++) {
            let o = n[s];
            if (o === 0) {
              this.pos = r + s + 1;
              break;
            }
            a += String.fromCharCode(o);
          }
          return a;
        }
        case 1:
          if (n[0] === 255 && n[1] === 254) {
            let a = new ii("utf-16le"), s = Bi(n.findIndex((o, c) => o === 0 && n[c + 1] === 0 && c % 2 === 0), n.length);
            return this.pos = r + Math.min(s + 2, n.length), a.decode(n.subarray(2, s));
          } else if (n[0] === 254 && n[1] === 255) {
            let a = new ii("utf-16be"), s = Bi(n.findIndex((o, c) => o === 0 && n[c + 1] === 0 && c % 2 === 0), n.length);
            return this.pos = r + Math.min(s + 2, n.length), a.decode(n.subarray(2, s));
          } else {
            if (n[0] === 0 && n[1] === 0) return this.pos = r + 2, "";
            {
              let a = Bi(n.findIndex((s) => s === 0), n.length);
              return this.pos = r + Math.min(a + 1, n.length), ge.decode(n.subarray(0, a));
            }
          }
        case 2: {
          let a = new ii("utf-16be"), s = Bi(n.findIndex((o, c) => o === 0 && n[c + 1] === 0 && c % 2 === 0), n.length);
          return this.pos = r + Math.min(s + 2, n.length), a.decode(n.subarray(0, s));
        }
        case 3: {
          let a = Bi(n.findIndex((s) => s === 0), n.length);
          return this.pos = r + Math.min(a + 1, n.length), ge.decode(n.subarray(0, a));
        }
      }
    }
    readId3V2EncodingAndText(t) {
      if (this.pos >= t) return "";
      let e = this.readId3V2TextEncoding();
      return this.readId3V2Text(e, t);
    }
  };
  var Ai = class {
    constructor(t) {
      this.helper = new Uint8Array(8);
      this.helperView = N(this.helper);
      this.writer = t;
    }
    writeId3V2Tag(t) {
      let e = this.writer.getPos();
      this.writeAscii("ID3"), this.writeU8(4), this.writeU8(0), this.writeU8(0), this.writeSynchsafeU32(0);
      let r = this.writer.getPos(), n = /* @__PURE__ */ new Set();
      for (let { key: o, value: c } of qt(t)) switch (o) {
        case "title":
          this.writeId3V2TextFrame("TIT2", c), n.add("TIT2");
          break;
        case "description":
          this.writeId3V2TextFrame("TIT3", c), n.add("TIT3");
          break;
        case "artist":
          this.writeId3V2TextFrame("TPE1", c), n.add("TPE1");
          break;
        case "album":
          this.writeId3V2TextFrame("TALB", c), n.add("TALB");
          break;
        case "albumArtist":
          this.writeId3V2TextFrame("TPE2", c), n.add("TPE2");
          break;
        case "trackNumber":
          {
            let l = t.tracksTotal !== void 0 ? `${c}/${t.tracksTotal}` : c.toString();
            this.writeId3V2TextFrame("TRCK", l), n.add("TRCK");
          }
          break;
        case "discNumber":
          {
            let l = t.discsTotal !== void 0 ? `${c}/${t.discsTotal}` : c.toString();
            this.writeId3V2TextFrame("TPOS", l), n.add("TPOS");
          }
          break;
        case "genre":
          this.writeId3V2TextFrame("TCON", c), n.add("TCON");
          break;
        case "date":
          this.writeId3V2TextFrame("TDRC", c.toISOString().slice(0, 10)), n.add("TDRC");
          break;
        case "beatsPerMinute":
          this.writeId3V2TextFrame("TBPM", `${c}`), n.add("TBPM");
          break;
        case "lyrics":
          this.writeId3V2LyricsFrame(c), n.add("USLT");
          break;
        case "comment":
          this.writeId3V2CommentFrame(c), n.add("COMM");
          break;
        case "images":
          {
            let l = { coverFront: 3, coverBack: 4, unknown: 0 };
            for (let u of c) {
              let d = l[u.kind] ?? 0, m = u.description ?? "";
              this.writeId3V2ApicFrame(u.mimeType, d, m, u.data);
            }
            n.add("APIC");
          }
          break;
        case "tracksTotal":
        case "discsTotal":
          break;
        case "raw":
          break;
        case "creationTime":
          break;
        default:
          Z(o);
      }
      if (t.raw) for (let o in t.raw) {
        let c = t.raw[o];
        if (c == null || o.length !== 4 || n.has(o)) continue;
        let l;
        if (typeof c == "string") {
          let u;
          if (Ht(c)) {
            u = new Uint8Array(c.length + 2), u[0] = 0;
            for (let m = 0; m < c.length; m++) u[m + 1] = c.charCodeAt(m);
          } else {
            let m = Y.encode(c);
            u = new Uint8Array(m.byteLength + 2), u[0] = 3, u.set(m, 1);
          }
          l = [u];
        } else if (c instanceof Uint8Array) l = [c];
        else if (Array.isArray(c) && c.every((u) => u instanceof Uint8Array)) l = c;
        else if (o === "TXXX" && ds(c)) {
          for (let u in c) {
            let d = c[u], m = Ht(u) && Ht(d), f = m ? null : Y.encode(u), p = m ? null : Y.encode(d), g = m ? u.length : f.byteLength, h = m ? d.length : p.byteLength, y = 1 + g + 1 + h + 1;
            this.writeAscii("TXXX"), this.writeSynchsafeU32(y), this.writeU16(0), this.writeU8(m ? 0 : 3), m ? (this.writeIsoString(u), this.writeIsoString(d)) : (this.writer.write(f), this.writeU8(0), this.writer.write(p), this.writeU8(0));
          }
          continue;
        } else continue;
        for (let u of l) this.writeAscii(o), this.writeSynchsafeU32(u.byteLength), this.writeU16(0), this.writer.write(u);
      }
      let a = this.writer.getPos(), s = a - r;
      return this.writer.seek(e + 6), this.writeSynchsafeU32(s), this.writer.seek(a), s + 10;
    }
    writeU8(t) {
      this.helper[0] = t, this.writer.write(this.helper.subarray(0, 1));
    }
    writeU16(t) {
      this.helperView.setUint16(0, t, false), this.writer.write(this.helper.subarray(0, 2));
    }
    writeU32(t) {
      this.helperView.setUint32(0, t, false), this.writer.write(this.helper.subarray(0, 4));
    }
    writeAscii(t) {
      for (let e = 0; e < t.length; e++) this.helper[e] = t.charCodeAt(e);
      this.writer.write(this.helper.subarray(0, t.length));
    }
    writeSynchsafeU32(t) {
      this.writeU32(Gd(t));
    }
    writeIsoString(t) {
      let e = new Uint8Array(t.length + 1);
      for (let r = 0; r < t.length; r++) e[r] = t.charCodeAt(r);
      this.writer.write(e);
    }
    writeUtf8String(t) {
      let e = Y.encode(t);
      this.writer.write(e), this.writeU8(0);
    }
    writeId3V2TextFrame(t, e) {
      let r = Ht(e), a = 1 + (r ? e.length : Y.encode(e).byteLength) + 1;
      this.writeAscii(t), this.writeSynchsafeU32(a), this.writeU16(0), this.writeU8(r ? 0 : 3), r ? this.writeIsoString(e) : this.writeUtf8String(e);
    }
    writeId3V2LyricsFrame(t) {
      let e = Ht(t), r = e ? t.length : Y.encode(t).byteLength, n = "", a = 4 + n.length + 1 + r + 1;
      this.writeAscii("USLT"), this.writeSynchsafeU32(a), this.writeU16(0), this.writeU8(e ? 0 : 3), this.writeAscii("und"), e ? (this.writeIsoString(n), this.writeIsoString(t)) : (this.writeUtf8String(n), this.writeUtf8String(t));
    }
    writeId3V2CommentFrame(t) {
      let e = Ht(t), r = e ? t.length : Y.encode(t).byteLength, n = "", a = 4 + n.length + 1 + r + 1;
      this.writeAscii("COMM"), this.writeSynchsafeU32(a), this.writeU16(0), this.writeU8(e ? 0 : 3), this.writeU8(117), this.writeU8(110), this.writeU8(100), e ? (this.writeIsoString(n), this.writeIsoString(t)) : (this.writeUtf8String(n), this.writeUtf8String(t));
    }
    writeId3V2ApicFrame(t, e, r, n) {
      let a = Ht(t) && Ht(r), s = a ? t.length : Y.encode(t).byteLength, o = a ? r.length : Y.encode(r).byteLength, c = 1 + s + 1 + 1 + o + 1 + n.byteLength;
      this.writeAscii("APIC"), this.writeSynchsafeU32(c), this.writeU16(0), this.writeU8(a ? 0 : 3), a ? this.writeIsoString(t) : this.writeUtf8String(t), this.writeU8(e), a ? this.writeIsoString(r) : this.writeUtf8String(r), this.writer.write(n);
    }
  };
  var Pa = async (i12, t, e, r) => {
    let n = t;
    for (; ; ) {
      let a = await Ao(i12, n, t + e, r);
      if (!a) return null;
      let { header: s } = a, o = li(s.mpegVersionId, s.channel), c = i12.requestSlice(a.startPos + o, 4);
      if (R(c) && (c = await c), c) {
        let d = B(c);
        if (d === Ur || d === ci) return a;
      }
      let l = a.startPos + s.totalSize;
      if (l === i12.fileSize) return a;
      if (l + Tr === i12.fileSize) {
        let d = i12.requestSlice(l, 3);
        if (R(d) && (d = await d), d && ae(d, 3) === "TAG") return a;
      }
      let u = await Ao(i12, l, l + 4);
      if (u && u.header.channel === s.channel && u.header.sampleRate === s.sampleRate) return a;
      n = a.startPos + 1;
    }
  };
  var Ao = async (i12, t, e, r = null) => {
    let a = t;
    for (; e === null || a < e; ) {
      let s = e !== null ? Math.min(65536, e - a) : 65536, o = i12.requestSliceRange(a, 4, s);
      if (R(o) && (o = await o), !o || o.length < 4) break;
      for (; o.remainingLength >= 4; ) {
        let c = o.filePos, l = B(o), u = i12.fileSize !== null ? i12.fileSize - a : null, d = ur(l, u);
        if (d.header && (!r || d.header.sampleRate === r.sampleRate && d.header.mpegVersionId === r.mpegVersionId && d.header.layer === r.layer && ui(d.header.channel) === ui(r.channel))) return { header: d.header, startPos: a };
        o.filePos = c + d.bytesAdvanced, a = o.filePos;
      }
    }
    return null;
  };
  var xo = 32;
  var Co = class extends _e {
    constructor(e) {
      super(e);
      this.metadataPromise = null;
      this.firstFrameHeader = null;
      this.firstFrameHeaderPos = null;
      this.xingFrameHeader = null;
      this.xingFrameHeaderPos = null;
      this.loadedSamples = [];
      this.metadataTags = null;
      this.xingData = null;
      this.trackBackings = [];
      this.readingMutex = new Pe();
      this.lastSampleLoaded = false;
      this.lastLoadedPos = 0;
      this.nextTimestampInSamples = 0;
      this.primingDelay = 0;
      this.reader = e._reader;
    }
    async readMetadata() {
      return this.metadataPromise ??= (async () => {
        for (; !this.firstFrameHeader && !this.lastSampleLoaded; ) await this.advanceReader();
        if (!this.firstFrameHeader && this.xingFrameHeader && (this.firstFrameHeader = this.xingFrameHeader, this.firstFrameHeaderPos = this.xingFrameHeaderPos), !this.firstFrameHeader) throw new Error("No valid MP3 frame found.");
        this.trackBackings = [new Fl(this)];
      })();
    }
    async advanceReader() {
      let e;
      if (this.lastLoadedPos === 0) {
        let l = await wr(this.reader, 0);
        e = await Pa(this.reader, l, 4096, null);
      } else if (e = await Ao(this.reader, this.lastLoadedPos, this.lastLoadedPos + 2, this.firstFrameHeader), !e) {
        if (this.firstFrameHeader) {
          let u = this.reader.requestSlice(this.lastLoadedPos, 5);
          if (R(u) && (u = await u), u) for (let d = 0; d < 2; d++) {
            u.filePos = this.lastLoadedPos + d;
            let { header: m } = ur(B(u), null);
            if (m && m.sampleRate !== this.firstFrameHeader.sampleRate) {
              O._warn(`The sample rate changes mid-stream (from ${this.firstFrameHeader.sampleRate} Hz to ${m.sampleRate} Hz), which isn't properly supported or handled by Mediabunny.`), this.lastSampleLoaded = true;
              return;
            }
          }
        }
        let l = await wr(this.reader, this.lastLoadedPos + 1);
        e = await Pa(this.reader, l, 2 ** 16, this.firstFrameHeader);
      }
      if (!e) {
        this.lastSampleLoaded = true;
        return;
      }
      let r = e.header;
      this.lastLoadedPos = e.startPos + r.totalSize - 1;
      let n = li(r.mpegVersionId, r.channel), a = this.reader.requestSlice(e.startPos + n, 4);
      if (R(a) && (a = await a), a) {
        let l = B(a);
        if (l === Ur || l === ci) {
          if (this.xingFrameHeader || (this.xingFrameHeader = r, this.xingFrameHeaderPos = e.startPos), !this.xingData) {
            let d = this.reader.requestSlice(e.startPos + n + 4, 8);
            if (R(d) && (d = await d), d) {
              let m = U(d, 8), f = N(m), p = f.getUint32(0, false);
              this.xingData = { isVbr: l === Ur, frameCount: p & 1 ? f.getUint32(4, false) : null };
              let g = e.startPos + n + 8 + (p & 1 ? 4 : 0) + (p & 2 ? 4 : 0) + (p & 4 ? 100 : 0) + (p & 8 ? 4 : 0);
              if (!this.firstFrameHeader && g + 24 <= e.startPos + r.totalSize) {
                let h = this.reader.requestSlice(g, 24);
                if (R(h) && (h = await h), h) {
                  let y = U(h, 24), k = String.fromCharCode(...y.subarray(0, 4));
                  (k === "LAME" || k === "Lavf" || k === "Lavc") && (this.primingDelay = (y[21] << 4 | y[22] >> 4) + 529, this.nextTimestampInSamples = -this.primingDelay);
                }
              }
            }
          }
          return;
        }
      }
      let s = r.layer === 1 ? this.reader.requestSlice(e.startPos + 4 + 32, 18) : null;
      if (R(s) && (s = await s), s) {
        let l = B(s), u = me(s);
        if (l === qd && u === 1) {
          if (this.xingFrameHeader || (this.xingFrameHeader = r, this.xingFrameHeaderPos = e.startPos), !this.xingData) {
            s.skip(8);
            let d = B(s);
            this.xingData = { isVbr: true, frameCount: d };
          }
          return;
        }
      }
      this.firstFrameHeader || (this.firstFrameHeader = r, this.firstFrameHeaderPos = e.startPos);
      let o = r.audioSamplesInFrame / this.firstFrameHeader.sampleRate, c = { timestamp: this.nextTimestampInSamples / this.firstFrameHeader.sampleRate, duration: o, dataStart: e.startPos, dataSize: r.totalSize };
      this.loadedSamples.push(c), this.nextTimestampInSamples += r.audioSamplesInFrame;
    }
    async getMimeType() {
      return "audio/mpeg";
    }
    async getTrackBackings() {
      return await this.readMetadata(), this.trackBackings;
    }
    async getMetadataTags() {
      let e = await this.readingMutex.acquire();
      try {
        if (await this.readMetadata(), this.metadataTags) return this.metadataTags;
        this.metadataTags = {};
        let r = 0, n = false;
        for (; ; ) {
          let a = this.reader.requestSlice(r, At);
          if (R(a) && (a = await a), !a) break;
          let s = qr(a);
          if (!s) break;
          n = true;
          let o = this.reader.requestSlice(a.filePos, s.size);
          if (R(o) && (o = await o), !o) break;
          xi(o, s, this.metadataTags), r = a.filePos + s.size;
        }
        if (!n && this.reader.fileSize !== null && this.reader.fileSize >= Tr) {
          let a = this.reader.requestSlice(this.reader.fileSize - Tr, Tr);
          R(a) && (a = await a), b(a), ae(a, 3) === "TAG" && sf(a, this.metadataTags);
        }
        return this.metadataTags;
      } finally {
        e();
      }
    }
  };
  var Fl = class {
    constructor(t) {
      this.demuxer = t;
    }
    getType() {
      return "audio";
    }
    getNumber() {
      return 1;
    }
    getTimeResolution() {
      return b(this.demuxer.firstFrameHeader), this.demuxer.firstFrameHeader.sampleRate;
    }
    isRelativeToUnixEpoch() {
      return false;
    }
    getUnixTimeForTimestamp() {
      return null;
    }
    getPairingMask() {
      return 1n;
    }
    getBitrate() {
      return null;
    }
    getAverageBitrate() {
      return null;
    }
    async getDurationFromMetadata() {
      let t = this.demuxer;
      if (b(t.firstFrameHeader !== null), b(t.firstFrameHeaderPos !== null), t.xingData && t.xingData.frameCount !== null) return (t.xingData.frameCount * t.firstFrameHeader.audioSamplesInFrame - t.primingDelay) / t.firstFrameHeader.sampleRate;
      if (!t.xingData?.isVbr && t.reader.fileSize !== null) {
        let e = t.reader.fileSize;
        if (e - t.firstFrameHeaderPos >= Tr) {
          let a = t.reader.requestSlice(e - Tr, 3);
          R(a) && (a = await a), b(a), ae(a, 3) === "TAG" && (e -= Tr);
        }
        if (e - t.firstFrameHeaderPos >= xo) {
          let a = t.reader.requestSlice(e - xo, xo);
          if (R(a) && (a = await a), b(a), ae(a, 8) === "APETAGEX") {
            a.skip(4);
            let s = Yt(a);
            a.skip(4);
            let c = (Yt(a) & 1 << 31) !== 0;
            if (e -= s + (c ? xo : 0), e < t.firstFrameHeaderPos) throw new Error("Invalid APE tag size.");
          }
        }
        let r = Kd(t.firstFrameHeader.lowSamplingFrequency, t.firstFrameHeader.layer, t.firstFrameHeader.bitrate, t.firstFrameHeader.sampleRate), n = (e - t.firstFrameHeaderPos) / r;
        return (Math.round(n) * t.firstFrameHeader.audioSamplesInFrame - t.primingDelay) / t.firstFrameHeader.sampleRate;
      }
      return null;
    }
    async getLiveRefreshInterval() {
      return null;
    }
    getName() {
      return null;
    }
    getLanguageCode() {
      return ce;
    }
    getCodec() {
      return "mp3";
    }
    getInternalCodecId() {
      return null;
    }
    getNumberOfChannels() {
      return b(this.demuxer.firstFrameHeader), ui(this.demuxer.firstFrameHeader.channel);
    }
    getSampleRate() {
      return b(this.demuxer.firstFrameHeader), this.demuxer.firstFrameHeader.sampleRate;
    }
    getDisposition() {
      return { ...De };
    }
    async getDecoderConfig() {
      return b(this.demuxer.firstFrameHeader), { codec: "mp3", numberOfChannels: ui(this.demuxer.firstFrameHeader.channel), sampleRate: this.demuxer.firstFrameHeader.sampleRate };
    }
    async getPacketAtIndex(t, e) {
      if (t === -1) return null;
      let r = this.demuxer.loadedSamples[t];
      if (!r) return null;
      let n;
      if (e.metadataOnly) n = Ae;
      else {
        let a = this.demuxer.reader.requestSlice(r.dataStart, r.dataSize);
        if (R(a) && (a = await a), !a) return null;
        n = U(a, r.dataSize);
      }
      return new ee(n, "key", r.timestamp, r.duration, t, r.dataSize);
    }
    getFirstPacket(t) {
      return this.getPacketAtIndex(0, t);
    }
    async getNextPacket(t, e) {
      let r = await this.demuxer.readingMutex.acquire();
      try {
        let n = Mr(this.demuxer.loadedSamples, t.timestamp, (s) => s.timestamp);
        if (n === -1) throw new Error("Packet was not created from this track.");
        let a = n + 1;
        for (; a >= this.demuxer.loadedSamples.length && !this.demuxer.lastSampleLoaded; ) await this.demuxer.advanceReader();
        return this.getPacketAtIndex(a, e);
      } finally {
        r();
      }
    }
    async getPacket(t, e) {
      let r = await this.demuxer.readingMutex.acquire();
      try {
        let n = this.getSampleRate(), a = Me(t * n) / n;
        for (; ; ) {
          let s = j(this.demuxer.loadedSamples, a, (o) => o.timestamp);
          if (s === -1 && this.demuxer.loadedSamples.length > 0) return null;
          if (this.demuxer.lastSampleLoaded) return this.getPacketAtIndex(s, e);
          if (s >= 0 && s + 1 < this.demuxer.loadedSamples.length) return this.getPacketAtIndex(s, e);
          await this.demuxer.advanceReader();
        }
      } finally {
        r();
      }
    }
    getKeyPacket(t, e) {
      return this.getPacket(t, e);
    }
    getNextKeyPacket(t, e) {
      return this.getNextPacket(t, e);
    }
  };
  var Ea = 1399285583;
  var Jh = 79764919;
  var of = new Uint32Array(256);
  for (let i12 = 0; i12 < 256; i12++) {
    let t = i12 << 24;
    for (let e = 0; e < 8; e++) t = t & 2147483648 ? t << 1 ^ Jh : t << 1;
    of[i12] = t >>> 0 & 4294967295;
  }
  var Ia = (i12, t, e) => {
    let r = 0, n = null;
    if (i12.length > 0) if (t.codec === "vorbis") {
      b(t.vorbisInfo);
      let a = t.vorbisInfo.modeBlockflags.length, o = (1 << Ad(a - 1)) - 1 << 1, c = (i12[0] & o) >> 1;
      if (c >= t.vorbisInfo.modeBlockflags.length) throw new Error("Invalid mode number.");
      let l = e ?? t.vorbisInfo.blocksizes[0], u = t.vorbisInfo.modeBlockflags[c];
      if (n = t.vorbisInfo.blocksizes[u], u === 1) {
        let d = (o | 1) + 1, m = i12[0] & d ? 1 : 0;
        l = t.vorbisInfo.blocksizes[m];
      }
      r = l + n >> 2;
    } else t.codec === "opus" && (r = Ss(i12).durationInSamples);
    return { durationInSamples: r, vorbisBlockSize: n };
  };
  var Po = (i12) => {
    let t = "audio/ogg";
    if (i12.codecStrings.length > 0) {
      let e = [...new Set(i12.codecStrings)];
      t += `; codecs="${e.join(", ")}"`;
    }
    return t;
  };
  var Kr = 27;
  var Gi = 282;
  var Eo = Gi + 255 * 255;
  var On = (i12) => {
    let t = i12.filePos;
    if (Yt(i12) !== Ea) return null;
    i12.skip(1);
    let r = H(i12), n = uf(i12), a = Yt(i12), s = Yt(i12), o = Yt(i12), c = H(i12);
    if (c === 0 || i12.remainingLength < c) return null;
    let l = new Uint8Array(c);
    for (let f = 0; f < c; f++) l[f] = H(i12);
    let u = 27 + c, d = l.reduce((f, p) => f + p, 0), m = u + d;
    return { headerStartPos: t, totalSize: m, dataStartPos: t + u, dataSize: d, headerType: r, granulePosition: n, serialNumber: a, sequenceNumber: s, checksum: o, lacingValues: l };
  };
  var lf = (i12, t, e) => {
    for (; i12.filePos < t - 3; ) {
      let r = Yt(i12), n = r & 255, a = r >>> 8 & 255, s = r >>> 16 & 255, o = r >>> 24 & 255, c = 79;
      if (!(n !== c && a !== c && s !== c && o !== c)) {
        if (i12.skip(-4), r === Ea) {
          if (e === void 0 || i12.filePos + 18 > i12.end) return true;
          i12.skip(14);
          let l = Yt(i12);
          if (i12.skip(-18), l === e) return true;
        }
        i12.skip(1);
      }
    }
    return false;
  };
  var df = 64;
  var eg = 30;
  var tg = 19;
  var Io = class extends _e {
    constructor(e) {
      super(e);
      this.metadataPromise = null;
      this.bitstreams = [];
      this.trackBackings = [];
      this.metadataTags = {};
      this.reader = e._reader;
    }
    async readMetadata() {
      return this.metadataPromise ??= (async () => {
        let e = 0;
        for (; ; ) {
          let r = this.reader.requestSliceRange(e, Kr, Gi);
          if (R(r) && (r = await r), !r) break;
          let n = On(r);
          if (!n || !!!(n.headerType & 2)) break;
          if (this.bitstreams.length === df) throw new Error(`Too many (> ${df}) logical bitstreams.`);
          this.bitstreams.push({ serialNumber: n.serialNumber, bosPage: n, description: null, numberOfChannels: -1, sampleRate: -1, codecInfo: { codec: null, vorbisInfo: null, opusInfo: null }, lastMetadataPacket: null }), e = n.headerStartPos + n.totalSize;
        }
        for (let r of this.bitstreams) {
          let n = await this.readPacket(r.bosPage, 0);
          n && (n.data.byteLength >= eg && n.data[0] === 1 && n.data[1] === 118 && n.data[2] === 111 && n.data[3] === 114 && n.data[4] === 98 && n.data[5] === 105 && n.data[6] === 115 ? await this.readVorbisMetadata(n, r) : n.data.byteLength >= tg && n.data[0] === 79 && n.data[1] === 112 && n.data[2] === 117 && n.data[3] === 115 && n.data[4] === 72 && n.data[5] === 101 && n.data[6] === 97 && n.data[7] === 100 && await this.readOpusMetadata(n, r), r.codecInfo.codec !== null && this.trackBackings.push(new Bl(r, this)));
        }
      })();
    }
    async readVorbisMetadata(e, r) {
      let n = await this.findNextPacketStart(e);
      if (!n) return;
      let a = await this.readPacket(n.startPage, n.startSegmentIndex);
      if (!a || (n = await this.findNextPacketStart(a), !n)) return;
      let s = await this.readPacket(n.startPage, n.startSegmentIndex);
      if (!s || a.data[0] !== 3 || s.data[0] !== 5) return;
      let o = N(e.data), c = o.getUint8(11), l = o.getUint32(12, true);
      if (c === 0 || l === 0) throw new Error("Invalid Vorbis identification header: channel count and sample rate must not be 0.");
      let u = [], d = (p) => {
        for (; u.push(Math.min(255, p)), !(p < 255); ) p -= 255;
      };
      d(e.data.length), d(a.data.length);
      let m = new Uint8Array(1 + u.length + e.data.length + a.data.length + s.data.length);
      m[0] = 2, m.set(u, 1), m.set(e.data, 1 + u.length), m.set(a.data, 1 + u.length + e.data.length), m.set(s.data, 1 + u.length + e.data.length + a.data.length), r.codecInfo.codec = "vorbis", r.description = m, r.lastMetadataPacket = s, r.numberOfChannels = c, r.sampleRate = l;
      let f = o.getUint8(28);
      r.codecInfo.vorbisInfo = { blocksizes: [1 << (f & 15), 1 << (f >> 4)], modeBlockflags: As(s.data).modeBlockflags }, oa(a.data.subarray(7), this.metadataTags);
    }
    async readOpusMetadata(e, r) {
      let n = await this.findNextPacketStart(e);
      if (!n) return;
      let a = await this.readPacket(n.startPage, n.startSegmentIndex);
      if (!a) return;
      r.codecInfo.codec = "opus", r.description = e.data, r.lastMetadataPacket = a;
      let s = hr(e.data);
      r.numberOfChannels = s.outputChannelCount, r.sampleRate = tt, r.codecInfo.opusInfo = { preSkip: s.preSkip }, oa(a.data.subarray(8), this.metadataTags);
    }
    async readPacket(e, r) {
      b(r < e.lacingValues.length);
      let n = 0;
      for (let m = 0; m < r; m++) n += e.lacingValues[m];
      let a = e, s = n, o = r, c = [];
      e: for (; ; ) {
        let m = this.reader.requestSlice(a.dataStartPos, a.dataSize);
        if (R(m) && (m = await m), !m) return null;
        let f = U(m, a.dataSize);
        for (; ; ) {
          if (o === a.lacingValues.length) {
            c.push(f.subarray(n, s));
            break;
          }
          let g = a.lacingValues[o];
          if (s += g, g < 255) {
            c.push(f.subarray(n, s));
            break e;
          }
          o++;
        }
        let p = a.headerStartPos + a.totalSize;
        for (; ; ) {
          let g = this.reader.requestSliceRange(p, Kr, Gi);
          if (R(g) && (g = await g), !g) return null;
          let h = On(g);
          if (!h) return null;
          if (a = h, a.serialNumber === e.serialNumber) break;
          p = a.headerStartPos + a.totalSize;
        }
        n = 0, s = 0, o = 0;
      }
      let l = c.reduce((m, f) => m + f.length, 0);
      if (l === 0) throw new Error("Invalid Ogg stream: empty packets are only allowed at the very end of a stream.");
      let u = new Uint8Array(l), d = 0;
      for (let m = 0; m < c.length; m++) {
        let f = c[m];
        u.set(f, d), d += f.length;
      }
      return { data: u, endPage: a, endSegmentIndex: o };
    }
    async findNextPacketStart(e) {
      let r = e.endPage, n = e.endSegmentIndex + 1;
      if (n === r.lacingValues.length) {
        if (!!(r.headerType & 4)) return null;
        let o = r.headerStartPos + r.totalSize;
        for (; ; ) {
          let c = this.reader.requestSliceRange(o, Kr, Gi);
          if (R(c) && (c = await c), !c) return null;
          let l = On(c);
          if (!l) return null;
          if (l.serialNumber === r.serialNumber) {
            r = l, n = 0;
            break;
          }
          o = l.headerStartPos + l.totalSize;
        }
      }
      return !!(r.headerType & 4) && n === r.lacingValues.length - 1 && r.lacingValues[n] === 0 ? null : { startPage: r, startSegmentIndex: n };
    }
    async getMimeType() {
      await this.readMetadata();
      let e = await Promise.all(this.trackBackings.map((r) => r.getDecoderConfig().then((n) => n?.codec ?? null)));
      return Po({ codecStrings: e.filter(Boolean) });
    }
    async getTrackBackings() {
      return await this.readMetadata(), this.trackBackings;
    }
    async getMetadataTags() {
      return await this.readMetadata(), this.metadataTags;
    }
  };
  var Bl = class {
    constructor(t, e) {
      this.bitstream = t;
      this.demuxer = e;
      this.encodedPacketToMetadata = /* @__PURE__ */ new WeakMap();
      this.sequentialScanCache = [];
      this.sequentialScanMutex = new Pe();
      this.firstTimestampInSamplesPromise = null;
      let r = t.codecInfo.codec;
      b(r), r === "vorbis" ? this.internalSampleRate = t.sampleRate : r === "opus" ? this.internalSampleRate = tt : (Z(r), b(false));
    }
    getType() {
      return "audio";
    }
    getNumber() {
      let t = this.demuxer.trackBackings.findIndex((e) => e.bitstream === this.bitstream);
      return b(t !== -1), t + 1;
    }
    getNumberOfChannels() {
      return this.bitstream.numberOfChannels;
    }
    getSampleRate() {
      return this.bitstream.sampleRate;
    }
    getTimeResolution() {
      return this.bitstream.sampleRate;
    }
    isRelativeToUnixEpoch() {
      return false;
    }
    getUnixTimeForTimestamp() {
      return null;
    }
    getPairingMask() {
      return 1n;
    }
    getBitrate() {
      return null;
    }
    getAverageBitrate() {
      return null;
    }
    async getDurationFromMetadata() {
      return null;
    }
    async getLiveRefreshInterval() {
      return null;
    }
    getCodec() {
      return this.bitstream.codecInfo.codec;
    }
    getInternalCodecId() {
      return null;
    }
    async getDecoderConfig() {
      return b(this.bitstream.codecInfo.codec), { codec: this.bitstream.codecInfo.codec, numberOfChannels: this.bitstream.numberOfChannels, sampleRate: this.bitstream.sampleRate, description: this.bitstream.description ?? void 0 };
    }
    getName() {
      return null;
    }
    getLanguageCode() {
      return ce;
    }
    getDisposition() {
      return { ...De, primary: false };
    }
    granulePositionToTimestampInSamples(t) {
      let e = this.bitstream.codecInfo.codec;
      if (b(e), e === "vorbis") return t;
      if (e === "opus") return b(this.bitstream.codecInfo.opusInfo), t - this.bitstream.codecInfo.opusInfo.preSkip;
      Z(e), b(false);
    }
    createEncodedPacketFromOggPacket(t, e, r) {
      if (!t) return null;
      let { durationInSamples: n, vorbisBlockSize: a } = Ia(t.data, this.bitstream.codecInfo, e.vorbisLastBlocksize), s = new ee(r.metadataOnly ? Ae : t.data, "key", e.timestampInSamples / this.internalSampleRate, n / this.internalSampleRate, t.endPage.headerStartPos + t.endSegmentIndex, t.data.byteLength);
      return this.encodedPacketToMetadata.set(s, { packet: t, timestampInSamples: e.timestampInSamples, durationInSamples: n, vorbisLastBlockSize: e.vorbisLastBlocksize, vorbisBlockSize: a }), s;
    }
    getFirstTimestampInSamples() {
      return this.firstTimestampInSamplesPromise ??= (async () => {
        let t = this.granulePositionToTimestampInSamples(0);
        b(this.bitstream.lastMetadataPacket);
        let e = await this.demuxer.findNextPacketStart(this.bitstream.lastMetadataPacket);
        if (!e) return t;
        let r = null, n = 0, a = null, s = null;
        for (; e; ) {
          let u = await this.demuxer.readPacket(e.startPage, e.startSegmentIndex);
          if (!u || (r ??= u.endPage, u.endPage.headerStartPos !== r.headerStartPos)) break;
          let { durationInSamples: d, vorbisBlockSize: m } = Ia(u.data, this.bitstream.codecInfo, s);
          n += d, a ??= d, s = m, e = await this.demuxer.findNextPacketStart(u);
        }
        if (!r) return t;
        b(a !== null);
        let o = r.granulePosition - n;
        if (r.granulePosition !== -1 && !(r.headerType & 4)) return t + o;
        let c = this.bitstream.codecInfo.codec;
        b(c);
        let l;
        return c === "vorbis" ? l = -a : c === "opus" ? l = 0 : (Z(c), b(false)), t + Math.max(o, l);
      })();
    }
    async getFirstPacket(t) {
      b(this.bitstream.lastMetadataPacket);
      let e = await this.demuxer.findNextPacketStart(this.bitstream.lastMetadataPacket);
      if (!e) return null;
      let r = await this.getFirstTimestampInSamples(), n = await this.demuxer.readPacket(e.startPage, e.startSegmentIndex);
      return this.createEncodedPacketFromOggPacket(n, { timestampInSamples: r, vorbisLastBlocksize: null }, t);
    }
    async getNextPacket(t, e) {
      let r = this.encodedPacketToMetadata.get(t);
      if (!r) throw new Error("Packet was not created from this track.");
      let n = await this.demuxer.findNextPacketStart(r.packet);
      if (!n) return null;
      let a = r.timestampInSamples + r.durationInSamples, s = await this.demuxer.readPacket(n.startPage, n.startSegmentIndex);
      return this.createEncodedPacketFromOggPacket(s, { timestampInSamples: a, vorbisLastBlocksize: r.vorbisBlockSize }, e);
    }
    async getPacket(t, e) {
      if (this.demuxer.reader.fileSize === null) return this.getPacketSequential(t, e);
      let r = Me(t * this.internalSampleRate), n = await this.getFirstTimestampInSamples();
      if (r === n) return this.getFirstPacket(e);
      if (r < n) return null;
      b(this.bitstream.lastMetadataPacket);
      let a = await this.demuxer.findNextPacketStart(this.bitstream.lastMetadataPacket);
      if (!a) return null;
      let s = a.startPage, o = this.demuxer.reader.fileSize, c = [s];
      e: for (; s.headerStartPos + s.totalSize < o; ) {
        let T = s.headerStartPos, S = Math.floor((T + o) / 2), w = S;
        for (; ; ) {
          let A = Math.min(w + Eo, o - Kr), C = this.demuxer.reader.requestSlice(w, Math.max(A - w, 0));
          if (R(C) && (C = await C), !C || !lf(C, A, this.bitstream.serialNumber)) {
            if (o <= S + Kr) break e;
            o = S + Kr;
            continue e;
          }
          let E = C.filePos, I = this.demuxer.reader.requestSliceRange(E, Kr, Gi);
          R(I) && (I = await I);
          let x = I && On(I);
          if (!x || x.serialNumber !== this.bitstream.serialNumber) {
            w = E + 4;
            continue;
          }
          if (x.granulePosition === -1) {
            w = x.headerStartPos + x.totalSize;
            continue;
          }
          this.granulePositionToTimestampInSamples(x.granulePosition) > r || x.headerStartPos + x.totalSize > this.demuxer.reader.fileSize ? o = x.headerStartPos : (s = x, c.push(x));
          continue e;
        }
      }
      let l = a.startPage;
      for (let T of c) {
        if (T.granulePosition === s.granulePosition) break;
        (!l || T.headerStartPos > l.headerStartPos) && (l = T);
      }
      let u = l, d = [u];
      for (; !(u.serialNumber === this.bitstream.serialNumber && u.granulePosition === s.granulePosition); ) {
        let T = u.headerStartPos + u.totalSize, S = this.demuxer.reader.requestSliceRange(T, Kr, Gi);
        R(S) && (S = await S);
        let w = S && On(S);
        if (!w) {
          u = s, d.push(s);
          break;
        }
        u = w, u.serialNumber === this.bitstream.serialNumber && d.push(u);
      }
      let m = null, f, p, g = u, h = 0;
      if (u.headerStartPos === a.startPage.headerStartPos) f = n, p = true, m = 0;
      else {
        b(u.granulePosition !== -1), f = 0, p = false;
        for (let w = u.lacingValues.length - 1; w >= 0; w--) if (u.lacingValues[w] < 255) {
          m = w + 1;
          break;
        }
        if (m === null) throw new Error("Invalid page with granule position: no packets end on this page.");
        h = m - 1;
        let T = { data: Ae, endPage: g, endSegmentIndex: h }, S = await this.demuxer.findNextPacketStart(T);
        if (S) {
          let w = ff(d, u, m);
          b(w);
          let A = mf(d, w.page, w.segmentIndex);
          A ? (u = A.page, m = A.segmentIndex) : (u = S.startPage, m = S.startSegmentIndex, f = this.granulePositionToTimestampInSamples(g.granulePosition), p = true);
        } else for (; ; ) {
          let w = ff(d, u, m);
          if (!w) break;
          let A = mf(d, w.page, w.segmentIndex);
          if (!A) break;
          if (u = A.page, m = A.segmentIndex, w.page.headerStartPos !== g.headerStartPos) {
            g = w.page, h = w.segmentIndex;
            break;
          }
        }
      }
      let y = null, k = null;
      for (; u !== null; ) {
        b(m !== null);
        let T = await this.demuxer.readPacket(u, m);
        if (!T) break;
        if (!(u.headerStartPos === a.startPage.headerStartPos && m < a.startSegmentIndex)) {
          let A = this.createEncodedPacketFromOggPacket(T, { timestampInSamples: f, vorbisLastBlocksize: k?.vorbisBlockSize ?? null }, e);
          b(A);
          let C = this.encodedPacketToMetadata.get(A);
          if (b(C), !p && T.endPage.headerStartPos === g.headerStartPos && T.endSegmentIndex === h ? (f = this.granulePositionToTimestampInSamples(g.granulePosition), p = true, A = this.createEncodedPacketFromOggPacket(T, { timestampInSamples: f - C.durationInSamples, vorbisLastBlocksize: k?.vorbisBlockSize ?? null }, e), b(A), C = this.encodedPacketToMetadata.get(A), b(C)) : f += C.durationInSamples, y = A, k = C, p && (f > r || C.timestampInSamples === r)) break;
        }
        let w = await this.demuxer.findNextPacketStart(T);
        if (!w) break;
        u = w.startPage, m = w.startSegmentIndex;
      }
      return y;
    }
    async getPacketSequential(t, e) {
      let r = await this.sequentialScanMutex.acquire();
      try {
        let n = Me(t * this.internalSampleRate);
        t = n / this.internalSampleRate;
        let a = j(this.sequentialScanCache, n, (c) => c.timestampInSamples), s;
        if (a !== -1) {
          let c = this.sequentialScanCache[a];
          s = this.createEncodedPacketFromOggPacket(c.packet, { timestampInSamples: c.timestampInSamples, vorbisLastBlocksize: c.vorbisLastBlockSize }, e);
        } else if (s = await this.getFirstPacket(e), s && s.timestamp > t) return null;
        let o = 0;
        for (; s && s.timestamp < t; ) {
          let c = await this.getNextPacket(s, e);
          if (!c || c.timestamp > t) break;
          if (s = c, o++, o === 100) {
            o = 0;
            let l = this.encodedPacketToMetadata.get(s);
            b(l), this.sequentialScanCache.length > 0 && b(J(this.sequentialScanCache).timestampInSamples <= l.timestampInSamples), this.sequentialScanCache.push(l);
          }
        }
        return s;
      } finally {
        r();
      }
    }
    getKeyPacket(t, e) {
      return this.getPacket(t, e);
    }
    getNextKeyPacket(t, e) {
      return this.getNextPacket(t, e);
    }
  };
  var mf = (i12, t, e) => {
    let r = t, n = e;
    e: for (; ; ) {
      for (n--, n; n >= 0; n--) if (r.lacingValues[n] < 255) {
        n++;
        break e;
      }
      if (b(n === -1), !(r.headerType & 1)) {
        n = 0;
        break;
      }
      let s = Xc(i12, (o) => o.headerStartPos < r.headerStartPos);
      if (!s) return null;
      r = s, n = r.lacingValues.length;
    }
    if (b(n !== -1), n === r.lacingValues.length) {
      let a = i12[i12.indexOf(r) + 1];
      b(a), r = a, n = 0;
    }
    return { page: r, segmentIndex: n };
  };
  var ff = (i12, t, e) => {
    if (e > 0) return { page: t, segmentIndex: e - 1 };
    let r = Xc(i12, (n) => n.headerStartPos < t.headerStartPos);
    return r ? { page: r, segmentIndex: r.lacingValues.length - 1 } : null;
  };
  var vo = class extends _e {
    constructor(e) {
      super(e);
      this.metadataPromise = null;
      this.dataStart = -1;
      this.dataSize = -1;
      this.dataSizeCapped = false;
      this.dataSizeIsPlaceholder = false;
      this.audioInfo = null;
      this.trackBackings = [];
      this.metadataTags = {};
      this.reader = e._reader;
    }
    async readMetadata() {
      return this.metadataPromise ??= (async () => {
        let e = this.reader.requestSlice(0, 12);
        R(e) && (e = await e), b(e);
        let r = ae(e, 4), n = r !== "RIFX", a = r === "RF64", s = Gr(e, n), o = !a && s === 0, c = a || o || s === 4294967295 ? this.reader.fileSize : Math.min(s + 8, this.reader.fileSize ?? 1 / 0);
        if (ae(e, 4) !== "WAVE") throw new Error("Invalid WAVE file - wrong format");
        let u = 0, d = null, m = e.filePos;
        for (; c === null || m < c; ) {
          let p = this.reader.requestSlice(m, 8);
          if (R(p) && (p = await p), !p) break;
          let g = ae(p, 4), h = Gr(p, n), y = p.filePos;
          if (a && u === 0 && g !== "ds64") throw new Error('Invalid RF64 file: First chunk must be "ds64".');
          if (g === "fmt ") await this.parseFmtChunk(y, h, n);
          else if (g === "data") {
            if (d ??= h, (o && d === 0 || !a && d === 4294967295) && (d = Number.MAX_SAFE_INTEGER, h = d), this.dataSizeIsPlaceholder = d === Number.MAX_SAFE_INTEGER, a && (h = d), this.dataStart = p.filePos, this.dataSize = Math.max(Math.min(d, (c ?? 1 / 0) - this.dataStart), 0), this.reader.fileSize === null) break;
          } else if (g === "ds64") {
            let k = this.reader.requestSlice(y, h);
            if (R(k) && (k = await k), !k) break;
            if (h < 16) throw new Error('Invalid RF64 file: "ds64" chunk is too small.');
            let T = Math.min(Dl(k, n), Number.MAX_SAFE_INTEGER);
            d = Math.min(Dl(k, n), Number.MAX_SAFE_INTEGER), o = T === 0, c = o ? this.reader.fileSize : Math.min(T + 8, this.reader.fileSize ?? 1 / 0);
          } else g === "LIST" ? await this.parseListChunk(y, h, n) : (g === "ID3 " || g === "id3 ") && await this.parseId3Chunk(y, h);
          m = y + h + (h & 1), u++;
        }
        if (!this.audioInfo) throw new Error('Invalid WAVE file - missing "fmt " chunk');
        if (this.dataStart === -1) throw new Error('Invalid WAVE file - missing "data" chunk');
        let f = this.audioInfo.blockSizeInBytes;
        this.dataSize = Math.floor(this.dataSize / f) * f, this.maybeCapDataSize(), this.trackBackings.push(new Ol(this));
      })();
    }
    async parseFmtChunk(e, r, n) {
      let a = this.reader.requestSlice(e, r);
      if (R(a) && (a = await a), !a) return;
      if (r < 14) throw new Error('Invalid WAVE file - "fmt " chunk is too small');
      let s = va(a, n), o = va(a, n), c = Gr(a, n);
      if (a.skip(6), o === 0 || c === 0) throw new Error("Invalid WAVE file - channel count and sample rate must be positive");
      let l;
      if (r < 16 ? l = 8 : l = va(a, n), r >= 18 && s !== 357) {
        let d = va(a, n), m = r - 18;
        if (Math.min(m, d) >= 22 && s === 65534) {
          a.skip(6);
          let p = U(a, 16);
          s = p[0] | p[1] << 8;
        }
      }
      if ((s === 7 || s === 6) && (l = 8), s !== 1 && s !== 3 && s !== 6 && s !== 7) throw new Error(`Unsupported WAVE codec (format tag ${s}). Only integer/float PCM, A-law, and \u03BC-law are supported.`);
      if (s === 1 && ![8, 16, 24, 32].includes(l)) throw new Error(`Unsupported WAVE PCM bit depth (${l}). Only 8, 16, 24, and 32 bits are supported.`);
      if (s === 3 && ![32, 64].includes(l)) throw new Error(`Unsupported WAVE float bit depth (${l}). Only 32 and 64 bits are supported.`);
      let u = Math.ceil(l / 8);
      this.audioInfo = { format: s, numberOfChannels: o, sampleRate: c, sampleSizeInBytes: u, blockSizeInBytes: o * u };
    }
    async parseListChunk(e, r, n) {
      if (r < 4) return;
      let a = this.reader.requestSlice(e, r);
      if (R(a) && (a = await a), !a) return;
      let s = ae(a, 4);
      if (s !== "INFO" && s !== "INF0") return;
      let o = a.filePos;
      for (; o <= e + r - 8; ) {
        a.filePos = o;
        let c = ae(a, 4), l = Gr(a, n);
        if (l > a.remainingLength) break;
        let u = U(a, l), d = u.indexOf(0), m = u.subarray(0, d === -1 ? u.length : d), f;
        try {
          f = pd.decode(m);
        } catch {
          f = "";
          for (let p of m) f += String.fromCharCode(p);
        }
        switch (this.metadataTags.raw ??= {}, this.metadataTags.raw[c] = f, c) {
          case "INAM":
          case "TITL":
            this.metadataTags.title ??= f;
            break;
          case "TIT3":
            this.metadataTags.description ??= f;
            break;
          case "IART":
            this.metadataTags.artist ??= f;
            break;
          case "IPRD":
            this.metadataTags.album ??= f;
            break;
          case "IPRT":
          case "ITRK":
          case "TRCK":
            {
              let p = f.split("/"), g = Number.parseInt(p[0], 10), h = p[1] && Number.parseInt(p[1], 10);
              Number.isInteger(g) && g > 0 && (this.metadataTags.trackNumber ??= g), h && Number.isInteger(h) && h > 0 && (this.metadataTags.tracksTotal ??= h);
            }
            break;
          case "ICRD":
            {
              let p = Kt(f);
              p && (this.metadataTags.date ??= p);
            }
            break;
          case "YEAR":
            {
              let p = Number.parseInt(f, 10), g = pn(p);
              p > 0 && !Number.isNaN(g.getTime()) && (this.metadataTags.date ??= g);
            }
            break;
          case "IGNR":
          case "GENR":
            this.metadataTags.genre ??= f;
            break;
          case "ICMT":
          case "CMNT":
          case "COMM":
            this.metadataTags.comment ??= f;
            break;
        }
        o += 8 + l + (l & 1);
      }
    }
    async parseId3Chunk(e, r) {
      if (r < At) return;
      let n = this.reader.requestSlice(e, r);
      if (R(n) && (n = await n), !n) return;
      let a = qr(n);
      if (a) {
        let s = r - At;
        if (a.size = Math.min(a.size, s), a.size > 0) {
          let o = n.slice(e + At, a.size);
          xi(o, a, this.metadataTags);
        }
      }
    }
    getCodec() {
      if (b(this.audioInfo), this.audioInfo.format === 7) return "ulaw";
      if (this.audioInfo.format === 6) return "alaw";
      if (this.audioInfo.format === 1) {
        if (this.audioInfo.sampleSizeInBytes === 1) return "pcm-u8";
        if (this.audioInfo.sampleSizeInBytes === 2) return "pcm-s16";
        if (this.audioInfo.sampleSizeInBytes === 3) return "pcm-s24";
        if (this.audioInfo.sampleSizeInBytes === 4) return "pcm-s32";
      }
      if (this.audioInfo.format === 3) {
        if (this.audioInfo.sampleSizeInBytes === 4) return "pcm-f32";
        if (this.audioInfo.sampleSizeInBytes === 8) return "pcm-f64";
      }
      b(false);
    }
    maybeCapDataSize() {
      if (b(this.audioInfo), this.dataSizeCapped) return;
      let e = this.reader.fileSize;
      e !== null && (this.dataSize = Math.min(this.dataSize, dn(e - this.dataStart, this.audioInfo.blockSizeInBytes)), this.dataSizeCapped = true);
    }
    async getMimeType() {
      return "audio/wav";
    }
    async getTrackBackings() {
      return await this.readMetadata(), this.trackBackings;
    }
    async getMetadataTags() {
      return await this.readMetadata(), this.metadataTags;
    }
  };
  var Dn = 2048;
  var Ol = class {
    constructor(t) {
      this.demuxer = t;
    }
    getType() {
      return "audio";
    }
    getNumber() {
      return 1;
    }
    getCodec() {
      return this.demuxer.getCodec();
    }
    getInternalCodecId() {
      return b(this.demuxer.audioInfo), this.demuxer.audioInfo.format;
    }
    async getDecoderConfig() {
      let t = this.demuxer.getCodec();
      return t ? (b(this.demuxer.audioInfo), { codec: t, numberOfChannels: this.demuxer.audioInfo.numberOfChannels, sampleRate: this.demuxer.audioInfo.sampleRate }) : null;
    }
    getNumberOfChannels() {
      return b(this.demuxer.audioInfo), this.demuxer.audioInfo.numberOfChannels;
    }
    getSampleRate() {
      return b(this.demuxer.audioInfo), this.demuxer.audioInfo.sampleRate;
    }
    getTimeResolution() {
      return b(this.demuxer.audioInfo), this.demuxer.audioInfo.sampleRate;
    }
    isRelativeToUnixEpoch() {
      return false;
    }
    getUnixTimeForTimestamp() {
      return null;
    }
    getPairingMask() {
      return 1n;
    }
    getBitrate() {
      return null;
    }
    getAverageBitrate() {
      return null;
    }
    async getDurationFromMetadata() {
      return b(this.demuxer.dataSize !== -1), this.demuxer.maybeCapDataSize(), this.demuxer.dataSizeIsPlaceholder && !this.demuxer.dataSizeCapped ? null : this.demuxer.dataSize / this.demuxer.audioInfo.blockSizeInBytes / this.demuxer.audioInfo.sampleRate;
    }
    async getLiveRefreshInterval() {
      return null;
    }
    getName() {
      return null;
    }
    getLanguageCode() {
      return ce;
    }
    getDisposition() {
      return { ...De };
    }
    async getPacketAtIndex(t, e) {
      b(t >= 0), b(this.demuxer.audioInfo);
      let r = this.demuxer.audioInfo.blockSizeInBytes;
      this.demuxer.maybeCapDataSize();
      let n = this.demuxer.reader.fileSize, a = t * Dn * r;
      if (a >= this.demuxer.dataSize) return null;
      let s = Math.min(Dn * r, this.demuxer.dataSize - a);
      if (n === null) {
        let u = this.demuxer.reader.requestSlice(this.demuxer.dataStart + a, s);
        if (R(u) && (u = await u), !u) return b(this.demuxer.reader.fileSize !== null), this.getPacketAtIndex(t, e);
      }
      let o;
      if (e.metadataOnly) o = Ae;
      else {
        let u = this.demuxer.reader.requestSlice(this.demuxer.dataStart + a, s);
        R(u) && (u = await u), b(u), o = U(u, s);
      }
      let c = t * Dn / this.demuxer.audioInfo.sampleRate, l = s / r / this.demuxer.audioInfo.sampleRate;
      return new ee(o, "key", c, l, t, s);
    }
    getFirstPacket(t) {
      return this.getPacketAtIndex(0, t);
    }
    async getPacket(t, e) {
      b(this.demuxer.audioInfo);
      let r = Math.floor(Math.min(Me(t * this.demuxer.audioInfo.sampleRate) / Dn, (this.demuxer.dataSize - 1) / (Dn * this.demuxer.audioInfo.blockSizeInBytes)));
      if (r < 0) return null;
      let n = await this.getPacketAtIndex(r, e);
      return n || this.getPacket(t, e);
    }
    getNextPacket(t, e) {
      b(this.demuxer.audioInfo);
      let r = Math.round(t.timestamp * this.demuxer.audioInfo.sampleRate / Dn);
      return this.getPacketAtIndex(r + 1, e);
    }
    getKeyPacket(t, e) {
      return this.getPacket(t, e);
    }
    getNextKeyPacket(t, e) {
      return this.getNextPacket(t, e);
    }
  };
  var rt = 7;
  var Xe = 9;
  var _a = async (i12, t, e, r) => {
    let n = (s, o) => s.objectType === o.objectType && s.samplingFrequencyIndex === o.samplingFrequencyIndex && s.channelConfiguration === o.channelConfiguration, a = i12.requestSliceRange(t, rt, e + Xe);
    if (R(a) && (a = await a), !a) return null;
    for (let s = t; s < Math.min(t + e, a.end); s++) {
      if (a.filePos = s, H(a) !== 255) continue;
      a.filePos = s;
      let o = xt(a);
      if (!o || r && !n(o, r)) continue;
      let c = s + o.frameLength;
      if (c === i12.fileSize) return o;
      let l = i12.requestSliceRange(c, rt, Xe);
      R(l) && (l = await l);
      let u = l && xt(l);
      if (u && n(o, u)) return o;
    }
    return null;
  };
  var xt = (i12) => {
    let t = i12.filePos;
    if (i12.remainingLength < rt) return null;
    let e = U(i12, rt), r = new K(e);
    if (r.readBits(12) !== 4095 || (r.skipBits(1), r.readBits(2) !== 0)) return null;
    let s = r.readBits(1), o = r.readBits(2) + 1, c = r.readBits(4);
    if (c >= Qe.length) return null;
    r.skipBits(1);
    let l = r.readBits(3);
    r.skipBits(1), r.skipBits(1), r.skipBits(1), r.skipBits(1);
    let u = r.readBits(13);
    r.skipBits(11);
    let d = r.readBits(2) + 1;
    if (d !== 1) return null;
    let m = null;
    if (s === 0) {
      if (i12.remainingLength < 2) return null;
      m = me(i12);
    }
    return u < i12.filePos - t ? null : { objectType: o, samplingFrequencyIndex: c, channelConfiguration: l, frameLength: u, numberOfAacFrames: d, crcCheck: m, startPos: t };
  };
  var _o = 1024;
  var Ro = class extends _e {
    constructor(e) {
      super(e);
      this.metadataPromise = null;
      this.firstFrameHeader = null;
      this.numberOfChannels = null;
      this.loadedSamples = [];
      this.metadataTags = null;
      this.trackBackings = [];
      this.readingMutex = new Pe();
      this.lastSampleLoaded = false;
      this.lastLoadedPos = 0;
      this.nextTimestampInSamples = 0;
      this.reader = e._reader;
    }
    async readMetadata() {
      return this.metadataPromise ??= (async () => {
        for (; !this.firstFrameHeader && !this.lastSampleLoaded; ) await this.advanceReader();
        let e = this.firstFrameHeader;
        if (b(e), e.channelConfiguration === 0) {
          let r = e.crcCheck === null ? rt : Xe, n = this.reader.requestSlice(e.startPos + r, e.frameLength - r);
          if (R(n) && (n = await n), !n) throw new Error("Invalid ADTS file: the first frame is cut off.");
          let a = lr(U(n, e.frameLength - r));
          if (!a) throw new Error("Invalid ADTS file: frames with channel configuration 0 must begin with a program config element.");
          this.numberOfChannels = Vr(a.programConfigElement);
        } else this.numberOfChannels = cr[e.channelConfiguration];
        this.trackBackings = [new Vl(this)];
      })();
    }
    async advanceReader() {
      let e;
      if (this.lastLoadedPos === 0) {
        let a = await wr(this.reader, 0);
        e = await _a(this.reader, a, 4096, null);
      } else {
        let a = this.reader.requestSliceRange(this.lastLoadedPos, rt, Xe);
        if (R(a) && (a = await a), e = a && xt(a), !e) {
          b(this.firstFrameHeader);
          let s = await wr(this.reader, this.lastLoadedPos);
          e = await _a(this.reader, s, 2 ** 16, this.firstFrameHeader);
        }
      }
      if (!e) {
        this.lastSampleLoaded = true;
        return;
      }
      if (this.reader.fileSize !== null && e.startPos + e.frameLength > this.reader.fileSize) {
        this.lastSampleLoaded = true;
        return;
      }
      this.firstFrameHeader ??= e;
      let r = Qe[this.firstFrameHeader.samplingFrequencyIndex];
      if (b(r !== void 0), e.samplingFrequencyIndex !== this.firstFrameHeader.samplingFrequencyIndex) {
        O._warn(`The sample rate changes mid-stream (from ${r} Hz to ${Qe[e.samplingFrequencyIndex]} Hz), which isn't properly supported or handled by Mediabunny.`), this.lastSampleLoaded = true;
        return;
      }
      let n = { timestamp: this.nextTimestampInSamples / r, duration: _o / r, dataStart: e.startPos, dataSize: e.frameLength };
      this.loadedSamples.push(n), this.nextTimestampInSamples += _o, this.lastLoadedPos = e.startPos + e.frameLength;
    }
    async getMimeType() {
      return "audio/aac";
    }
    async getTrackBackings() {
      return await this.readMetadata(), this.trackBackings;
    }
    async getMetadataTags() {
      let e = await this.readingMutex.acquire();
      try {
        if (await this.readMetadata(), this.metadataTags) return this.metadataTags;
        this.metadataTags = {};
        let r = 0;
        for (; ; ) {
          let n = this.reader.requestSlice(r, At);
          if (R(n) && (n = await n), !n) break;
          let a = qr(n);
          if (!a) break;
          let s = this.reader.requestSlice(n.filePos, a.size);
          if (R(s) && (s = await s), !s) break;
          xi(s, a, this.metadataTags), r = n.filePos + a.size;
        }
        return this.metadataTags;
      } finally {
        e();
      }
    }
  };
  var Vl = class {
    constructor(t) {
      this.demuxer = t;
    }
    getType() {
      return "audio";
    }
    getNumber() {
      return 1;
    }
    getTimeResolution() {
      return this.getSampleRate();
    }
    isRelativeToUnixEpoch() {
      return false;
    }
    getUnixTimeForTimestamp() {
      return null;
    }
    getPairingMask() {
      return 1n;
    }
    getBitrate() {
      return null;
    }
    getAverageBitrate() {
      return null;
    }
    async getDurationFromMetadata() {
      return null;
    }
    async getLiveRefreshInterval() {
      return null;
    }
    getName() {
      return null;
    }
    getLanguageCode() {
      return ce;
    }
    getCodec() {
      return "aac";
    }
    getInternalCodecId() {
      return b(this.demuxer.firstFrameHeader), this.demuxer.firstFrameHeader.objectType;
    }
    getNumberOfChannels() {
      return b(this.demuxer.numberOfChannels !== null), this.demuxer.numberOfChannels;
    }
    getSampleRate() {
      b(this.demuxer.firstFrameHeader);
      let t = Qe[this.demuxer.firstFrameHeader.samplingFrequencyIndex];
      return b(t !== void 0), t;
    }
    getDisposition() {
      return { ...De };
    }
    async getDecoderConfig() {
      return b(this.demuxer.firstFrameHeader), { codec: `mp4a.40.${this.demuxer.firstFrameHeader.objectType}`, numberOfChannels: this.getNumberOfChannels(), sampleRate: this.getSampleRate() };
    }
    async getPacketAtIndex(t, e) {
      if (t === -1) return null;
      let r = this.demuxer.loadedSamples[t];
      if (!r) return null;
      let n;
      if (e.metadataOnly) n = Ae;
      else {
        let a = this.demuxer.reader.requestSlice(r.dataStart, r.dataSize);
        if (R(a) && (a = await a), !a) return null;
        n = U(a, r.dataSize);
      }
      return new ee(n, "key", r.timestamp, r.duration, t, r.dataSize);
    }
    getFirstPacket(t) {
      return this.getPacketAtIndex(0, t);
    }
    async getNextPacket(t, e) {
      let r = await this.demuxer.readingMutex.acquire();
      try {
        let n = Mr(this.demuxer.loadedSamples, t.timestamp, (s) => s.timestamp);
        if (n === -1) throw new Error("Packet was not created from this track.");
        let a = n + 1;
        for (; a >= this.demuxer.loadedSamples.length && !this.demuxer.lastSampleLoaded; ) await this.demuxer.advanceReader();
        return this.getPacketAtIndex(a, e);
      } finally {
        r();
      }
    }
    async getPacket(t, e) {
      let r = await this.demuxer.readingMutex.acquire();
      try {
        let n = this.getSampleRate(), a = Me(t * n) / n;
        for (; ; ) {
          let s = j(this.demuxer.loadedSamples, a, (o) => o.timestamp);
          if (s === -1 && this.demuxer.loadedSamples.length > 0) return null;
          if (this.demuxer.lastSampleLoaded) return this.getPacketAtIndex(s, e);
          if (s >= 0 && s + 1 < this.demuxer.loadedSamples.length) return this.getPacketAtIndex(s, e);
          await this.demuxer.advanceReader();
        }
      } finally {
        r();
      }
    }
    getKeyPacket(t, e) {
      return this.getPacket(t, e);
    }
    getNextKeyPacket(t, e) {
      return this.getNextPacket(t, e);
    }
  };
  var Mo = (i12) => i12 === 0 ? null : i12 === 1 ? 192 : i12 >= 2 && i12 <= 5 ? 144 * 2 ** i12 : i12 === 6 ? "uncommon-u8" : i12 === 7 ? "uncommon-u16" : i12 >= 8 && i12 <= 15 ? 2 ** i12 : null;
  var pf = (i12, t) => {
    switch (i12) {
      case 0:
        return t;
      case 1:
        return 88200;
      case 2:
        return 176400;
      case 3:
        return 192e3;
      case 4:
        return 8e3;
      case 5:
        return 16e3;
      case 6:
        return 22050;
      case 7:
        return 24e3;
      case 8:
        return 32e3;
      case 9:
        return 44100;
      case 10:
        return 48e3;
      case 11:
        return 96e3;
      case 12:
        return "uncommon-u8";
      case 13:
        return "uncommon-u16";
      case 14:
        return "uncommon-u16-10";
      default:
        return null;
    }
  };
  var Fo = (i12) => {
    let t = 0, e = new K(U(i12, 1));
    for (; e.readBits(1) === 1; ) t++;
    if (t === 0) return e.readBits(7);
    let r = [], n = t - 1, a = new K(U(i12, n)), s = 8 - t - 1;
    for (let c = 0; c < s; c++) r.unshift(e.readBits(1));
    for (let c = 0; c < n; c++) for (let l = 0; l < 8; l++) {
      let u = a.readBits(1);
      l < 2 || r.unshift(u);
    }
    return r.reduce((c, l, u) => c + l * 2 ** u, 0);
  };
  var Bo = (i12, t) => {
    if (t === "uncommon-u16") return me(i12) + 1;
    if (t === "uncommon-u8") return H(i12) + 1;
    if (typeof t == "number") return t;
    Z(t), b(false);
  };
  var hf = (i12, t) => t === "uncommon-u16" ? me(i12) : t === "uncommon-u16-10" ? me(i12) * 10 : t === "uncommon-u8" ? 1e3 * H(i12) : typeof t == "number" ? t : null;
  var gf = (i12) => {
    let e = 0;
    for (let r of i12) {
      e ^= r;
      for (let n = 0; n < 8; n++) (e & 128) !== 0 ? e = e << 1 ^ 7 : e <<= 1, e &= 255;
    }
    return e;
  };
  var Oo = class extends _e {
    constructor(e) {
      super(e);
      this.loadedSamples = [];
      this.metadataPromise = null;
      this.trackBacking = null;
      this.metadataTags = {};
      this.audioInfo = null;
      this.lastLoadedPos = null;
      this.blockingBit = null;
      this.readingMutex = new Pe();
      this.lastSampleLoaded = false;
      this.reader = e._reader;
    }
    async getMetadataTags() {
      return await this.readMetadata(), this.metadataTags;
    }
    async getTrackBackings() {
      return await this.readMetadata(), b(this.trackBacking), [this.trackBacking];
    }
    async getMimeType() {
      return "audio/flac";
    }
    async readMetadata() {
      return this.metadataPromise ??= (async () => {
        let e = 0;
        for (; ; ) {
          let r = this.reader.requestSlice(e, At);
          if (R(r) && (r = await r), !r) break;
          let n = qr(r);
          if (!n) break;
          let a = this.reader.requestSlice(r.filePos, n.size);
          R(a) && (a = await a), b(a), xi(a, n, this.metadataTags), e = r.filePos + n.size;
        }
        for (e += 4; this.reader.fileSize === null || e < this.reader.fileSize; ) {
          let r = this.reader.requestSlice(e, 4);
          if (R(r) && (r = await r), e += 4, r === null) throw new Error(`Metadata block at position ${e} is too small! Corrupted file.`);
          b(r);
          let n = H(r), a = Xt(r), s = (n & 128) !== 0;
          switch (n & 127) {
            case 0: {
              if (a < 34) throw new Error(`StreamInfo block at position ${e} is too small! Corrupted file.`);
              let c = this.reader.requestSlice(e, a);
              if (R(c) && (c = await c), c === null) throw new Error(`StreamInfo block at position ${e} is too small! Corrupted file.`);
              let l = U(c, 34), u = new K(l), d = u.readBits(16), m = u.readBits(16), f = u.readBits(24), p = u.readBits(24), g = u.readBits(20);
              if (g === 0) throw new Error("Invalid StreamInfo block: sample rate is 0. Corrupted file.");
              let h = u.readBits(3) + 1;
              u.readBits(5);
              let y = u.readBits(36);
              u.skipBits(16 * 8);
              let k = new Uint8Array(42);
              k.set(new Uint8Array([102, 76, 97, 67]), 0), k.set(new Uint8Array([128, 0, 0, 34]), 4), k.set(l, 8), this.audioInfo = { numberOfChannels: h, sampleRate: g, totalSamples: y, minimumBlockSize: d, maximumBlockSize: m, minimumFrameSize: f, maximumFrameSize: p, description: k }, this.trackBacking = new Ul(this);
              break;
            }
            case 4: {
              let c = this.reader.requestSlice(e, a);
              if (R(c) && (c = await c), !c) throw new Error(`Vorbis comment block at position ${e} exceeds the file. Corrupted file.`);
              oa(U(c, a), this.metadataTags);
              break;
            }
            case 6: {
              let c = this.reader.requestSlice(e, a);
              if (R(c) && (c = await c), !c) throw new Error(`Picture block at position ${e} exceeds the file. Corrupted file.`);
              try {
                let l = B(c), u = B(c), d = ge.decode(U(c, u)), m = B(c), f = ge.decode(U(c, m));
                c.skip(16);
                let p = B(c), g = U(c, p);
                this.metadataTags.images ??= [], this.metadataTags.images.push({ data: g, mimeType: d, kind: l === 3 ? "coverFront" : l === 4 ? "coverBack" : "unknown", description: f });
              } catch {
              }
              break;
            }
            default:
              break;
          }
          if (e += a, s) break;
        }
        if (this.lastLoadedPos = e, !this.audioInfo) throw new Error("Missing STREAMINFO metadata block! Corrupted FLAC file.");
      })();
    }
    async readNextFlacFrame(e) {
      b(this.audioInfo);
      let r = 6, n = 16, a = 10, s = this.audioInfo.maximumBlockSize * this.audioInfo.numberOfChannels * 4 + n + 2, o = this.audioInfo.minimumFrameSize || a, l = (this.audioInfo.maximumFrameSize || s) + n, u = await this.reader.requestSliceRange(e, r, l);
      if (!u) return null;
      let d = this.readFlacFrameHeader(u);
      if (!d) return null;
      for (u.filePos = e + o; ; ) {
        if (u.filePos > u.end - r) return { num: d.num, blockSize: d.blockSize, sampleRate: d.sampleRate, size: u.end - e, isLastFrame: true };
        if (H(u) === 255) {
          let f = u.filePos, p = H(u), g = this.blockingBit === 1 ? 249 : 248;
          if (p !== g) {
            u.filePos = f;
            continue;
          }
          u.skip(-2);
          let h = u.filePos - e, y = this.readFlacFrameHeader(u);
          if (!y) {
            u.filePos = f;
            continue;
          }
          if (this.blockingBit === 0) {
            if (y.num - d.num !== 1) {
              u.filePos = f;
              continue;
            }
          } else if (y.num - d.num !== d.blockSize) {
            u.filePos = f;
            continue;
          }
          return { num: d.num, blockSize: d.blockSize, sampleRate: d.sampleRate, size: h, isLastFrame: false };
        }
      }
    }
    readFlacFrameHeader(e) {
      let r = e.filePos, n = U(e, 4), a = new K(n);
      if (a.readBits(15) !== 32764) return null;
      let o = a.readBits(1);
      if (this.blockingBit !== null && o !== this.blockingBit) return null;
      let c = Mo(a.readBits(4));
      if (!c) return null;
      b(this.audioInfo);
      let l = pf(a.readBits(4), this.audioInfo.sampleRate);
      if (!l || (a.readBits(4), a.readBits(3), a.readBits(1) !== 0)) return null;
      let d = H(e);
      e.skip(-1);
      let f = 4 + Math.max(Math.clz32(~d << 24), 1) + (c === "uncommon-u16" ? 2 : c === "uncommon-u8" ? 1 : 0) + (l === "uncommon-u8" ? 1 : typeof l == "number" ? 0 : 2) + 1;
      if (r + f > e.end) return null;
      let p = Fo(e), g = Bo(e, c), h = hf(e, l);
      if (h === null || h !== this.audioInfo.sampleRate) return null;
      let y = e.filePos - r, k = H(e);
      e.skip(-y), e.skip(-1);
      let T = gf(U(e, y));
      return k !== T ? null : (this.blockingBit = o, { num: p, blockSize: g, sampleRate: h });
    }
    async advanceReader() {
      await this.readMetadata(), b(this.lastLoadedPos !== null), b(this.audioInfo);
      let e = this.lastLoadedPos, r = await this.readNextFlacFrame(e);
      if (!r) {
        this.lastSampleLoaded = true;
        return;
      }
      let n = this.loadedSamples[this.loadedSamples.length - 1], s = { blockOffset: n ? n.blockOffset + n.blockSize : 0, blockSize: r.blockSize, byteOffset: e, byteSize: r.size };
      if (this.lastLoadedPos = this.lastLoadedPos + r.size, this.loadedSamples.push(s), r.isLastFrame) {
        this.lastSampleLoaded = true;
        return;
      }
    }
  };
  var Ul = class {
    constructor(t) {
      this.demuxer = t;
    }
    getType() {
      return "audio";
    }
    getNumber() {
      return 1;
    }
    getCodec() {
      return "flac";
    }
    getInternalCodecId() {
      return null;
    }
    getNumberOfChannels() {
      return b(this.demuxer.audioInfo), this.demuxer.audioInfo.numberOfChannels;
    }
    getSampleRate() {
      return b(this.demuxer.audioInfo), this.demuxer.audioInfo.sampleRate;
    }
    getName() {
      return null;
    }
    getLanguageCode() {
      return ce;
    }
    getTimeResolution() {
      return b(this.demuxer.audioInfo), this.demuxer.audioInfo.sampleRate;
    }
    isRelativeToUnixEpoch() {
      return false;
    }
    getUnixTimeForTimestamp() {
      return null;
    }
    getPairingMask() {
      return 1n;
    }
    getBitrate() {
      return null;
    }
    getAverageBitrate() {
      return null;
    }
    async getDurationFromMetadata() {
      return b(this.demuxer.audioInfo), this.demuxer.audioInfo.totalSamples === 0 ? null : this.demuxer.audioInfo.totalSamples / this.demuxer.audioInfo.sampleRate;
    }
    async getLiveRefreshInterval() {
      return null;
    }
    getDisposition() {
      return { ...De };
    }
    async getDecoderConfig() {
      return b(this.demuxer.audioInfo), { codec: "flac", numberOfChannels: this.demuxer.audioInfo.numberOfChannels, sampleRate: this.demuxer.audioInfo.sampleRate, description: this.demuxer.audioInfo.description };
    }
    async getPacket(t, e) {
      if (b(this.demuxer.audioInfo), t < 0) return null;
      let r = await this.demuxer.readingMutex.acquire();
      try {
        let n = Me(t * this.demuxer.audioInfo.sampleRate);
        for (; ; ) {
          let a = j(this.demuxer.loadedSamples, n, (o) => o.blockOffset);
          if (a === -1) {
            if (this.demuxer.lastSampleLoaded) return null;
            await this.demuxer.advanceReader();
            continue;
          }
          let s = this.demuxer.loadedSamples[a];
          if (s.blockOffset + s.blockSize <= n) {
            if (this.demuxer.lastSampleLoaded) return this.getPacketAtIndex(this.demuxer.loadedSamples.length - 1, e);
            await this.demuxer.advanceReader();
            continue;
          }
          return this.getPacketAtIndex(a, e);
        }
      } finally {
        r();
      }
    }
    async getNextPacket(t, e) {
      let r = await this.demuxer.readingMutex.acquire();
      try {
        let n = t.sequenceNumber + 1;
        if (this.demuxer.lastSampleLoaded && n >= this.demuxer.loadedSamples.length) return null;
        for (; n >= this.demuxer.loadedSamples.length && !this.demuxer.lastSampleLoaded; ) await this.demuxer.advanceReader();
        return this.getPacketAtIndex(n, e);
      } finally {
        r();
      }
    }
    getKeyPacket(t, e) {
      return this.getPacket(t, e);
    }
    getNextKeyPacket(t, e) {
      return this.getNextPacket(t, e);
    }
    async getPacketAtIndex(t, e) {
      let r = this.demuxer.loadedSamples[t];
      if (!r) return null;
      let n;
      if (e.metadataOnly) n = Ae;
      else {
        let o = this.demuxer.reader.requestSlice(r.byteOffset, r.byteSize);
        if (R(o) && (o = await o), !o) return null;
        n = U(o, r.byteSize);
      }
      b(this.demuxer.audioInfo);
      let a = r.blockOffset / this.demuxer.audioInfo.sampleRate, s = r.blockSize / this.demuxer.audioInfo.sampleRate;
      return new ee(n, "key", a, s, t, r.byteSize);
    }
    async getFirstPacket(t) {
      let e = await this.demuxer.readingMutex.acquire();
      try {
        for (; this.demuxer.loadedSamples.length === 0 && !this.demuxer.lastSampleLoaded; ) await this.demuxer.advanceReader();
        return this.getPacketAtIndex(0, t);
      } finally {
        e();
      }
    }
  };
  var Ve = 9e4;
  var Vn = 2 ** 33;
  var Ue = 188;
  var Do = (i12) => {
    let t = "video/MP2T", e = [...new Set(i12.filter(Boolean))];
    return e.length > 0 && (t += `; codecs="${e.join(", ")}"`), t;
  };
  var Vo = (i12) => {
    let t = 60 * Ve;
    return { reference: i12 >= Vn - t ? i12 - t - Vn : i12 - t };
  };
  var Uo = (i12, t) => t.reference + $c(i12 - t.reference, Vn);
  var Tf = "PES packet is missing PTS where it was expected. PES packets without PTS are not currently supported. If you think this file should be supported, please report it.";
  var bf = 5;
  var ig = 1212435798;
  var ng = 1212436562;
  var ag = 1146376960;
  var sg = /* @__PURE__ */ new Set([133, 134, 162]);
  var yf = /* @__PURE__ */ new Set();
  var zo = class i4 extends _e {
    constructor(e) {
      super(e);
      this.metadataPromise = null;
      this.elementaryStreams = [];
      this.trackBackingEntries = [];
      this.packetOffset = 0;
      this.packetStride = -1;
      this.sectionEndPositions = [];
      this.seekChunkSize = 5 * 1024 * 1024;
      this.minReferencePointByteDistance = -1;
      this.timestampWrapInfo = null;
      this.reader = e._reader;
    }
    async readMetadata() {
      return this.metadataPromise ??= (async () => {
        let e = Ue + 16 + 1, r = this.reader.requestSlice(0, e);
        R(r) && (r = await r), b(r);
        let n = U(r, e);
        if (n[0] === 71 && n[Ue] === 71) this.packetOffset = 0, this.packetStride = Ue;
        else if (n[0] === 71 && n[Ue + 16] === 71) this.packetOffset = 0, this.packetStride = Ue + 16;
        else if (n[4] === 71 && n[4 + Ue + 4] === 71) this.packetOffset = 4, this.packetStride = Ue + 4;
        else throw new Error("Unreachable.");
        let a = 256;
        this.minReferencePointByteDistance = a * this.packetStride;
        let s = this.packetOffset, o = null, c = false, l = false;
        for (; ; ) {
          let u = await this.readPacketHeader(s);
          if (!u) break;
          if (u.payloadUnitStartIndicator === 0) {
            s += this.packetStride;
            continue;
          }
          if (l && !this.elementaryStreams.some((h) => h.pid === u.pid && !h.initialized)) {
            s += this.packetStride;
            continue;
          }
          let d = this.elementaryStreams.some((h) => h.pid === u.pid), m = await this.readSection(s, !d, !l);
          if (!m) break;
          let f = 32, p = false;
          if (!l && m.pid !== 0 && (o === null || m.pid === o) && !(m.payload[0] === 0 && m.payload[1] === 0 && m.payload[2] === 1)) {
            let y = new K(m.payload), k = y.readAlignedByte();
            y.skipBits(8 * k), p = y.readBits(8) === 2;
          }
          if (m.pid === 0 && !c) {
            let h = new K(m.payload), y = h.readAlignedByte();
            h.skipBits(8 * y), h.skipBits(14);
            let k = h.readBits(10), T = h.pos + 8 * k;
            for (h.skipBits(40); T - h.pos > f; ) {
              let S = h.readBits(16);
              h.skipBits(3);
              let w = h.readBits(13);
              if (S !== 0) {
                if (o !== null) throw new Error("Only files with a single program are supported.");
                o = w;
              }
            }
            if (o === null) throw new Error("Program Association Table must link to a Program Map Table.");
            c = true;
          } else if (p) {
            let h = new K(m.payload), y = h.readAlignedByte();
            h.skipBits(8 * y), h.skipBits(12);
            let k = h.readBits(12), T = h.pos + 8 * k;
            h.skipBits(43);
            let S = h.readBits(13);
            h.skipBits(6);
            let w = h.readBits(10), A = h.pos + 8 * w, C = false;
            for (; h.pos < A; ) {
              let E = h.readBits(8), I = h.readBits(8), x = h.pos + 8 * I;
              if (E === bf && I >= 4) {
                let P = h.readBits(32);
                C ||= P === ig || P === ng;
              }
              h.pos = x;
            }
            for (h.pos = A; T - h.pos > f; ) {
              let E = h.readBits(8);
              h.skipBits(3);
              let I = h.readBits(13);
              h.skipBits(6);
              let x = h.readBits(10), P = h.pos + 8 * x, v = false, _ = false, F = false;
              for (; h.pos < P; ) {
                let z = h.readBits(8), $ = h.readBits(8), fe = h.pos + 8 * $;
                if (z === 106) v = true;
                else if (z === 122 || z === 204) _ = true;
                else if (z === 123) F = true;
                else if (z === bf && $ >= 4) {
                  let ye = h.readBits(32);
                  F ||= (ye & 4294967040) === ag;
                }
                h.pos = fe;
              }
              let D = null, L = C && sg.has(E) ? 130 : E;
              switch (L) {
                case 27:
                case 36:
                  D = { type: "video", codec: E === 27 ? "avc" : "hevc", decoderConfig: null, avcCodecInfo: null, hevcCodecInfo: null, colorSpace: { primaries: null, transfer: null, matrix: null, fullRange: null }, width: -1, height: -1, squarePixelWidth: -1, squarePixelHeight: -1, reorderSize: -1 };
                  break;
                case 3:
                case 4:
                case 15:
                case 129:
                case 135:
                case 130:
                case 138:
                  {
                    let z;
                    L === 3 || L === 4 ? z = "mp3" : L === 15 ? z = "aac" : L === 129 ? z = "ac3" : L === 135 ? z = "eac3" : z = "dts", D = { type: "audio", codec: z, decoderConfig: null, aacCodecInfo: null, dtsFormat: null, numberOfChannels: -1, sampleRate: -1 };
                  }
                  break;
                case 6:
                  _ ? D = { type: "audio", codec: "eac3", decoderConfig: null, aacCodecInfo: null, dtsFormat: null, numberOfChannels: -1, sampleRate: -1 } : v ? D = { type: "audio", codec: "ac3", decoderConfig: null, aacCodecInfo: null, dtsFormat: null, numberOfChannels: -1, sampleRate: -1 } : F && (D = { type: "audio", codec: "dts", decoderConfig: null, aacCodecInfo: null, dtsFormat: null, numberOfChannels: -1, sampleRate: -1 });
                  break;
                default:
                  yf.has(E) || (O._warn(`Note: MPEG-TS streams with stream_type 0x${E.toString(16)} are not currently supported.`), yf.add(E));
              }
              D && this.elementaryStreams.push({ demuxer: this, pid: I, streamType: E, initialized: false, firstSection: null, canBeTrustedWithKeyPackets: false, info: D, referencePesPackets: [] });
            }
            l = true;
          } else {
            let h = this.elementaryStreams.find((y) => y.pid === m.pid);
            e: if (h && !h.initialized) {
              if (!Qr(this, m, true)) throw new Error(`Couldn't read first PES packet for Elementary Stream with PID ${h.pid}`);
              if (h.firstSection = m, h.canBeTrustedWithKeyPackets = m.randomAccessIndicator === 1, this.input._initInput) {
                let T = await this.input._initInput._getDemuxer();
                if (T.constructor !== i4) throw new Error("Init input must match the input's format.");
                await T.readMetadata();
                let S = T.elementaryStreams.find((w) => w.pid === m.pid && w.info.codec === h.info.codec && w.initialized);
                if (S) {
                  h.info = S.info, h.initialized = true;
                  break e;
                }
              }
              let k = new Qi(h, m.startPos);
              if (h.info.type === "video") {
                for (; ; ) {
                  let T = k;
                  if (T.suppliedPacket = null, await k.markNextPacket(), h.info.codec === "avc") {
                    if (!k.suppliedPacket) throw new Error("Invalid AVC video stream; could not extract AVCDecoderConfigurationRecord from any packet.");
                    if (h.info.avcCodecInfo = mr(k.suppliedPacket.data), !h.info.avcCodecInfo) continue;
                    let S = h.info.avcCodecInfo.sequenceParameterSets[0];
                    b(S);
                    let w = Gt(S);
                    h.info.width = w.displayWidth, h.info.height = w.displayHeight;
                    let A = w.pixelAspectRatio.num, C = w.pixelAspectRatio.den;
                    h.info.squarePixelWidth = h.info.width, h.info.squarePixelHeight = h.info.height, A > 0 && C > 0 && (A > C ? h.info.squarePixelWidth = Math.round(h.info.width * A / C) : h.info.squarePixelHeight = Math.round(h.info.height * C / A)), h.info.colorSpace = { primaries: bt[w.colourPrimaries], transfer: yt[w.transferCharacteristics], matrix: kt[w.matrixCoefficients], fullRange: !!w.fullRangeFlag }, h.info.reorderSize = w.maxDecFrameBuffering;
                    break;
                  } else if (h.info.codec === "hevc") {
                    if (!k.suppliedPacket) throw new Error("Invalid HEVC video stream; could not extract HVCDecoderConfigurationRecord from first packet.");
                    if (h.info.hevcCodecInfo = pr(k.suppliedPacket.data), !h.info.hevcCodecInfo) continue;
                    let w = h.info.hevcCodecInfo.arrays.find((I) => I.nalUnitType === 33).nalUnits[0];
                    b(w);
                    let A = Ni(w);
                    h.info.width = A.displayWidth, h.info.height = A.displayHeight;
                    let C = A.pixelAspectRatio.num, E = A.pixelAspectRatio.den;
                    h.info.squarePixelWidth = h.info.width, h.info.squarePixelHeight = h.info.height, C > 0 && E > 0 && (C > E ? h.info.squarePixelWidth = Math.round(h.info.width * C / E) : h.info.squarePixelHeight = Math.round(h.info.height * E / C)), h.info.colorSpace = { primaries: bt[A.colourPrimaries], transfer: yt[A.transferCharacteristics], matrix: kt[A.matrixCoefficients], fullRange: !!A.fullRangeFlag }, h.info.reorderSize = A.maxDecFrameBuffering;
                    break;
                  } else throw new Error("Unhandled.");
                }
                h.info.decoderConfig = { codec: Ti({ width: h.info.width, height: h.info.height, codec: h.info.codec, codecDescription: null, colorSpace: h.info.colorSpace, avcType: 1, avcCodecInfo: h.info.avcCodecInfo, hevcType: "hev1", hevcCodecInfo: h.info.hevcCodecInfo, vp9CodecInfo: null, av1CodecInfo: null, proresFormat: null }), codedWidth: h.info.width, codedHeight: h.info.height, colorSpace: h.info.colorSpace }, (h.info.width !== h.info.squarePixelWidth || h.info.height !== h.info.squarePixelHeight) && (h.info.decoderConfig.displayAspectWidth = h.info.squarePixelWidth, h.info.decoderConfig.displayAspectHeight = h.info.squarePixelHeight), h.initialized = true;
              } else {
                if (await k.markNextPacket(), !k.suppliedPacket) throw new Error(`Couldn't parse first media packet for Elementary Stream with PID ${h.pid}`);
                if (h.info.codec === "aac") {
                  let T = xe.tempFromBytes(k.suppliedPacket.data), S = xt(T);
                  if (!S) throw new Error("Invalid AAC audio stream; could not read ADTS frame header from first packet.");
                  if (h.info.aacCodecInfo = { isMpeg2: false, objectType: S.objectType }, S.channelConfiguration === 0) {
                    let w = S.crcCheck === null ? rt : Xe, A = lr(k.suppliedPacket.data.subarray(w, S.frameLength));
                    if (!A) throw new Error("Invalid AAC audio stream; ADTS frames with channel configuration 0 must begin with a program config element.");
                    h.info.numberOfChannels = Vr(A.programConfigElement);
                  } else h.info.numberOfChannels = cr[S.channelConfiguration];
                  h.info.sampleRate = Qe[S.samplingFrequencyIndex];
                } else if (h.info.codec === "mp3") {
                  let T = B(xe.tempFromBytes(k.suppliedPacket.data)), S = ur(T, k.suppliedPacket.data.byteLength);
                  if (!S.header) throw new Error("Invalid MP3 audio stream; could not read frame header from first packet.");
                  h.info.numberOfChannels = ui(S.header.channel), h.info.sampleRate = S.header.sampleRate;
                } else if (h.info.codec === "ac3") {
                  let T = xs(k.suppliedPacket.data);
                  if (!T) throw new Error("Invalid AC-3 audio stream; could not read sync frame from first packet.");
                  if (T.fscod === 3) throw new Error("Invalid AC-3 audio stream; reserved sample rate code found in first packet.");
                  h.info.numberOfChannels = la[T.acmod] + T.lfeon, h.info.sampleRate = Ui[T.fscod];
                } else if (h.info.codec === "eac3") {
                  let T = Ps(k.suppliedPacket.data);
                  if (!T) throw new Error("Invalid E-AC-3 audio stream; could not read sync frame from first packet.");
                  let S = Is(T);
                  if (S === null) throw new Error("Invalid E-AC-3 audio stream; reserved sample rate code found in first packet.");
                  h.info.numberOfChannels = vs(T), h.info.sampleRate = S;
                } else if (h.info.codec === "dts") {
                  let T = fa(k.suppliedPacket.data);
                  if (!T) throw new Error("Invalid DTS audio stream; could not read frame header from first packet.");
                  h.info.numberOfChannels = T.numberOfChannels, h.info.sampleRate = T.sampleRate, T.core && (h.info.dtsFormat = T.hasExtensions ? "dtsh" : "dtsc");
                } else throw new Error("Unhandled.");
                h.info.decoderConfig = { codec: In({ codec: h.info.codec, codecDescription: null, aacCodecInfo: h.info.aacCodecInfo, dtsFormat: h.info.dtsFormat }), numberOfChannels: h.info.numberOfChannels, sampleRate: h.info.sampleRate }, h.initialized = true;
              }
            }
          }
          if (l && this.elementaryStreams.every((h) => h.initialized)) break;
          p ? s = this.packetOffset : s += this.packetStride;
        }
        if (!l) throw c ? new Error("No Program Map Table found in the file.") : new Error("No Program Association Table found in the file.");
        for (let u of this.elementaryStreams) u.initialized && (u.info.type === "video" ? this.trackBackingEntries.push(new zl(u)) : this.trackBackingEntries.push(new Nl(u)));
      })();
    }
    async getTrackBackings() {
      return await this.readMetadata(), this.trackBackingEntries;
    }
    async getMetadataTags() {
      return {};
    }
    async getMimeType() {
      await this.readMetadata();
      let e = await Promise.all(this.trackBackingEntries.map((r) => r.getDecoderConfig().then((n) => n?.codec ?? null)));
      return Do(e);
    }
    async readSection(e, r, n = false) {
      let a = e, s = e, o = [], c = 0, l = null, u = true, d = 0;
      for (; ; ) {
        let f = await this.readPacket(s);
        if (s += this.packetStride, !f) break;
        if (!l) b(f.payloadUnitStartIndicator === 1), l = f;
        else {
          if (f.pid !== l.pid) if (n) {
            u = false;
            break;
          } else continue;
          if (f.payloadUnitStartIndicator === 1) break;
        }
        let p = !!(f.adaptationFieldControl & 2), g = !!(f.adaptationFieldControl & 1), h = 0;
        if (p && (h = 1 + f.body[0], f === l && h > 1 && (d = f.body[1] >> 6 & 1)), g && (h === 0 ? (o.push(f.body), c += f.body.byteLength) : (o.push(f.body.subarray(h)), c += f.body.byteLength - h)), a = s, !r && c >= 64) {
          u = false;
          break;
        }
        if (Mr(this.sectionEndPositions, a, (k) => k) !== -1) {
          u = false;
          break;
        }
      }
      if (u) {
        let f = j(this.sectionEndPositions, a, (p) => p);
        this.sectionEndPositions.splice(f + 1, 0, a);
      }
      if (!l) return null;
      let m;
      if (o.length === 1) m = o[0];
      else {
        let f = o.reduce((g, h) => g + h.length, 0);
        m = new Uint8Array(f);
        let p = 0;
        for (let g of o) m.set(g, p), p += g.length;
      }
      return { startPos: e, pid: l.pid, payload: m, randomAccessIndicator: d };
    }
    async readPacketHeader(e) {
      let r = this.reader.requestSlice(e, 4);
      if (R(r) && (r = await r), !r) return null;
      if (H(r) !== 71) throw new Error("Invalid TS packet sync byte; the file is likely corrupted.");
      let a = me(r), s = a >> 15, o = a >> 14 & 1, c = a >> 13 & 1, l = a & 8191, u = H(r), d = u >> 6, m = u >> 4 & 3, f = u & 15;
      return { payloadUnitStartIndicator: o, pid: l, adaptationFieldControl: m };
    }
    async readPacket(e) {
      let r = this.reader.requestSlice(e, Ue);
      if (R(r) && (r = await r), !r) return null;
      let n = U(r, Ue);
      if (n[0] !== 71) throw new Error("Invalid TS packet sync byte; the file is likely corrupted.");
      let s = (n[1] << 8) + n[2], o = s >> 15, c = s >> 14 & 1, l = s >> 13 & 1, u = s & 8191, d = n[3], m = d >> 6, f = d >> 4 & 3, p = d & 15;
      return { payloadUnitStartIndicator: c, pid: u, adaptationFieldControl: f, body: n.subarray(4) };
    }
    normalizeTimestamp(e) {
      return this.timestampWrapInfo ??= Vo(e), Uo(e, this.timestampWrapInfo);
    }
  };
  var Qr = (i12, t, e) => {
    if (t.payload.byteLength < 3) return null;
    let r = new K(t.payload);
    if (r.readBits(24) !== 1) return null;
    let a = r.readBits(8);
    if (r.skipBits(16), a === 188 || a === 190 || a === 191 || a === 240 || a === 241 || a === 255 || a === 242 || a === 248) return null;
    r.skipBits(8);
    let s = r.readBits(2);
    r.skipBits(14);
    let o = null;
    if (s === 2 || s === 3) o = 0, r.skipBits(4), o += r.readBits(3) * (1 << 30), r.skipBits(1), o += r.readBits(15) * 32768, r.skipBits(1), o += r.readBits(15), o = i12.normalizeTimestamp(o);
    else if (e) throw new Error(Tf);
    return { sectionStartPos: t.startPos, pts: o, randomAccessIndicator: t.randomAccessIndicator };
  };
  var No = class i5 {
    constructor(t) {
      this.elementaryStream = t;
      this.packetBuffers = /* @__PURE__ */ new WeakMap();
      this.packetSectionStarts = /* @__PURE__ */ new WeakMap();
    }
    getNumber() {
      let t = this.elementaryStream.demuxer, e = this.elementaryStream.info.type, r = 0;
      for (let n of t.trackBackingEntries) if (n.getType() === e && r++, b(n instanceof i5), n.elementaryStream === this.elementaryStream) break;
      return r;
    }
    getCodec() {
      throw new Error("Not implemented on base class.");
    }
    getInternalCodecId() {
      return this.elementaryStream.streamType;
    }
    getName() {
      return null;
    }
    getLanguageCode() {
      return ce;
    }
    getDisposition() {
      return { ...De, primary: false };
    }
    getTimeResolution() {
      return Ve;
    }
    isRelativeToUnixEpoch() {
      return false;
    }
    getUnixTimeForTimestamp() {
      return null;
    }
    getPairingMask() {
      return 1n;
    }
    getBitrate() {
      return null;
    }
    getAverageBitrate() {
      return null;
    }
    async getDurationFromMetadata() {
      return null;
    }
    async getLiveRefreshInterval() {
      return null;
    }
    createEncodedPacket(t, e, r) {
      let n;
      return this.allPacketsAreKeyPackets() ? n = "key" : n = t.randomAccessIndicator === 1 ? "key" : "delta", new ee(r.metadataOnly ? Ae : t.data, n, t.pts / Ve, Math.max(e / Ve, 0), t.sequenceNumber, t.data.byteLength);
    }
    async getFirstPacket(t) {
      let e = this.elementaryStream.firstSection;
      b(e);
      let r = new Qi(this.elementaryStream, e.startPos), n = new Ma(this, r), a = await n.readNext();
      if (!a) return null;
      let s = this.createEncodedPacket(a.packet, a.duration, t);
      return this.packetBuffers.set(s, n), this.packetSectionStarts.set(s, a.packet.sectionStartPos), s;
    }
    async getNextPacket(t, e) {
      let r = this.packetBuffers.get(t);
      if (r) {
        this.packetBuffers.delete(t);
        let d = await r.readNext();
        if (!d) return null;
        let m = this.createEncodedPacket(d.packet, d.duration, e);
        return this.packetBuffers.set(m, r), this.packetSectionStarts.set(m, d.packet.sectionStartPos), m;
      }
      let n = this.packetSectionStarts.get(t);
      if (n === void 0) throw new Error("Packet was not created from this track.");
      let a = this.elementaryStream.demuxer, s = n, o = this.getReorderSize(), c = n - a.packetStride;
      for (; o > 0 && c >= a.packetOffset; ) {
        let d = await a.readPacketHeader(c);
        if (b(d), d.pid === this.elementaryStream.pid && d.payloadUnitStartIndicator === 1) {
          let m = await a.readSection(c, false);
          b(m);
          let f = Qr(a, m, false);
          f && f.pts !== null && (s = c, o--);
        }
        c -= a.packetStride;
      }
      let l = new Qi(this.elementaryStream, s);
      r = new Ma(this, l);
      let u = t.sequenceNumber;
      for (; ; ) {
        let d = await r.readNext();
        if (!d) return null;
        if (d.packet.sequenceNumber > u) {
          let m = this.createEncodedPacket(d.packet, d.duration, e);
          return this.packetBuffers.set(m, r), this.packetSectionStarts.set(m, d.packet.sectionStartPos), m;
        }
      }
    }
    async getNextKeyPacket(t, e) {
      let r = t;
      for (; ; ) {
        if (r = await this.getNextPacket(r, e), !r) return null;
        if (r.type === "key") return r;
      }
    }
    getPacket(t, e) {
      return this.doPacketLookup(t, false, e);
    }
    getKeyPacket(t, e) {
      return this.doPacketLookup(t, true, e);
    }
    async doPacketLookup(t, e, r) {
      let n = Me(t * Ve), a = this.elementaryStream.demuxer, { reader: s, seekChunkSize: o } = a, c = this.elementaryStream.pid, l = async (T, S) => {
        let w = T;
        for (; w < S; ) {
          let A = await a.readPacketHeader(w);
          if (!A) return null;
          if (A.pid === c && A.payloadUnitStartIndicator === 1) {
            let C = await a.readSection(w, false);
            if (!C) return null;
            let E = Qr(a, C, false);
            if (E && E.pts !== null) return E;
          }
          w += a.packetStride;
        }
        return null;
      }, u = this.elementaryStream.firstSection;
      b(u);
      let d = Qr(a, u, true);
      b(d);
      let m, f = this.elementaryStream.referencePesPackets, p = j(f, n, (T) => T.pts), g = p !== -1 ? f[p] : null;
      if (g && n - g.pts < Ve / 2) m = g.sectionStartPos;
      else {
        let T = 0;
        if (s.fileSize !== null && n >= d.pts) {
          let S = Math.ceil(s.fileSize / o);
          if (S > 1) {
            let w = 0, A = S - 1;
            for (T = w; w <= A; ) {
              let C = Math.floor((w + A) / 2), E = dn(C * o, a.packetStride) + d.sectionStartPos, I = E + o, x = await l(E, I);
              if (!x) {
                A = C - 1;
                continue;
              }
              x.pts <= n ? (T = C, w = C + 1) : A = C - 1;
            }
          }
        }
        m = dn(T * o, a.packetStride) + d.sectionStartPos;
      }
      let h = await l(m, s.fileSize ?? 1 / 0);
      h || (h = d);
      let y = this.getReorderSize(), k = async (T, S) => {
        let w = new Qi(this.elementaryStream, T), A = new Ma(this, w);
        for (; !((J(A.presentationOrderPackets)?.pts ?? -1 / 0) >= n || !await A.readNextPacket()); ) ;
        let C = sr(A.presentationOrderPackets, S);
        if (C === -1) return null;
        let E = A.presentationOrderPackets[C];
        A.decodeOrderPackets.splice(0, A.decodeOrderPackets.indexOf(E));
        let I = await A.readNext();
        b(I);
        let x = this.createEncodedPacket(I.packet, I.duration, r);
        return this.packetBuffers.set(x, A), this.packetSectionStarts.set(x, I.packet.sectionStartPos), x;
      };
      if (!e || this.allPacketsAreKeyPackets()) {
        e: for (; ; ) {
          let T = h.sectionStartPos + a.packetStride;
          for (; ; ) {
            let S = await a.readPacketHeader(T);
            if (!S) break e;
            if (S.pid === c && S.payloadUnitStartIndicator === 1) {
              let w = await a.readSection(T, false);
              if (w) {
                let A = Qr(a, w, false);
                if (A && A.pts !== null) {
                  if (A.pts > n) break e;
                  h = A, Ll(this.elementaryStream, h);
                  break;
                }
              }
            }
            T += a.packetStride;
          }
        }
        e: for (let T = 0; T < y + 1; T++) {
          let S = h.sectionStartPos - a.packetStride;
          for (; S >= d.sectionStartPos; ) {
            let w = await a.readPacketHeader(S);
            if (!w) break e;
            if (w.pid === c && w.payloadUnitStartIndicator === 1) {
              let A = await a.readSection(S, false);
              if (A) {
                let C = Qr(a, A, false);
                if (C && C.pts !== null) {
                  h = C;
                  break;
                }
              }
            }
            S -= a.packetStride;
          }
          if (S < d.sectionStartPos) break;
        }
        return k(h.sectionStartPos, (T) => T.pts <= n);
      } else {
        let T = m, S = null;
        for (; ; ) {
          let w = null, A = T <= d.sectionStartPos, C;
          A ? C = d : C = await l(T, S ?? s.fileSize ?? 1 / 0);
          let E = false, I = 0, x = null;
          e: for (; C && !(S !== null && C.sectionStartPos >= S); ) {
            if (C.pts <= n) {
              let v;
              if (this.elementaryStream.canBeTrustedWithKeyPackets) v = C.randomAccessIndicator === 1;
              else {
                for (x ??= new Qi(this.elementaryStream, C.sectionStartPos); (!x.suppliedPacket || x.suppliedPacket.sectionStartPos < C.sectionStartPos) && (x.suppliedPacket = null, await x.markNextPacket(), !!x.suppliedPacket); ) ;
                v = x.suppliedPacket?.sectionStartPos === C.sectionStartPos && x.suppliedPacket.randomAccessIndicator === 1;
              }
              v && (w = C);
            }
            if (C.pts > n && (E = true), E && (I++, I > y)) break;
            let P = C.sectionStartPos + a.packetStride;
            for (; ; ) {
              let v = await a.readPacketHeader(P);
              if (!v) break e;
              if (v.pid === c && v.payloadUnitStartIndicator === 1) {
                let _ = await a.readSection(P, false);
                if (_) {
                  let F = Qr(a, _, false);
                  if (F && F.pts !== null) {
                    C = F, Ll(this.elementaryStream, C);
                    break;
                  }
                }
              }
              P += a.packetStride;
            }
          }
          if (w) {
            let P = w;
            if (I === 0) e: for (let _ = 0; _ < y + 1; _++) {
              let F = P.sectionStartPos - a.packetStride;
              for (; F >= d.sectionStartPos; ) {
                let D = await a.readPacketHeader(F);
                if (!D) break e;
                if (D.pid === c && D.payloadUnitStartIndicator === 1) {
                  let L = await a.readSection(F, false);
                  if (L) {
                    let z = Qr(a, L, false);
                    if (z && z.pts !== null) {
                      P = z;
                      break;
                    }
                  }
                }
                F -= a.packetStride;
              }
              if (F < d.sectionStartPos) break;
            }
            let v = await k(P.sectionStartPos, (_) => _.pts <= n && _.randomAccessIndicator === 1);
            if (v) return v;
          }
          if (A) return null;
          S = T, T = Math.max(dn(T - d.sectionStartPos - o, a.packetStride) + d.sectionStartPos, d.sectionStartPos);
        }
      }
    }
  };
  var zl = class extends No {
    getType() {
      return "video";
    }
    getCodec() {
      return this.elementaryStream.info.codec;
    }
    getCodedWidth() {
      return this.elementaryStream.info.width;
    }
    getCodedHeight() {
      return this.elementaryStream.info.height;
    }
    getSquarePixelWidth() {
      return this.elementaryStream.info.squarePixelWidth;
    }
    getSquarePixelHeight() {
      return this.elementaryStream.info.squarePixelHeight;
    }
    getTransformationMatrix() {
      return [...ri];
    }
    async getColorSpace() {
      return this.elementaryStream.info.colorSpace;
    }
    async canBeTransparent() {
      return false;
    }
    async getDecoderConfig() {
      return b(this.elementaryStream.info.decoderConfig), this.elementaryStream.info.decoderConfig;
    }
    allPacketsAreKeyPackets() {
      return false;
    }
    getReorderSize() {
      return this.elementaryStream.info.reorderSize;
    }
  };
  var Nl = class extends No {
    getType() {
      return "audio";
    }
    getCodec() {
      return this.elementaryStream.info.codec;
    }
    getNumberOfChannels() {
      return this.elementaryStream.info.numberOfChannels;
    }
    getSampleRate() {
      return this.elementaryStream.info.sampleRate;
    }
    async getDecoderConfig() {
      return b(this.elementaryStream.info.decoderConfig), this.elementaryStream.info.decoderConfig;
    }
    allPacketsAreKeyPackets() {
      return true;
    }
    getReorderSize() {
      return 0;
    }
  };
  var Ll = (i12, t) => {
    let e = i12.referencePesPackets, r = j(e, t.sectionStartPos, (a) => a.sectionStartPos), n = i12.demuxer.minReferencePointByteDistance;
    if (r >= 0) {
      let a = e[r];
      if (t.pts <= a.pts || t.sectionStartPos - a.sectionStartPos < n) return false;
    }
    if (r < e.length - 1) {
      let a = e[r + 1];
      if (a.pts < t.pts || a.sectionStartPos - t.sectionStartPos < n) return false;
    }
    return e.splice(r + 1, 0, { sectionStartPos: t.sectionStartPos, pts: t.pts, randomAccessIndicator: t.randomAccessIndicator }), true;
  };
  var Qi = class {
    constructor(t, e) {
      this.reachedEnd = false;
      this.isInPesPacket = false;
      this.pesHeaderBytesLeft = 0;
      this.pesDataBytesLeft = 0;
      this.currentPos = 0;
      this.endPos = 0;
      this.scratch = new Uint8Array(2 ** 16);
      this.scratchStartPos = 0;
      this.pesPackets = [];
      this.pesPacketDataStartPositions = [];
      this.lastSuppliedPesPacket = null;
      this.nextPts = null;
      this.suppliedPacket = null;
      this.elementaryStream = t, this.pid = t.pid, this.demuxer = t.demuxer, this.nextTsPacketPos = e;
    }
    ensureBuffered(t) {
      let e = this.endPos - this.currentPos;
      return e >= t ? t : this.bufferData(t - e).then(() => Math.min(this.endPos - this.currentPos, t));
    }
    async bufferData(t) {
      let e = this.endPos + t;
      for (; this.endPos < e && !this.reachedEnd; ) {
        let r = this.nextTsPacketPos, n = await this.demuxer.readPacket(r);
        if (!n) {
          this.reachedEnd = true;
          break;
        }
        if (this.nextTsPacketPos += this.demuxer.packetStride, n.pid !== this.pid) continue;
        if (n.payloadUnitStartIndicator === 1) {
          this.isInPesPacket = false;
          let d = await this.demuxer.readSection(r, false);
          b(d);
          let m = Qr(this.demuxer, d, false);
          if (!m) continue;
          let f = new K(d.payload);
          f.skipBits(32);
          let p = f.readBits(16), g = 6;
          f.skipBits(16);
          let h = f.readBits(8);
          this.pesHeaderBytesLeft = f.pos / 8 + h, this.pesDataBytesLeft = p > 0 ? Math.max(g + p - this.pesHeaderBytesLeft, 0) : 1 / 0, this.isInPesPacket = true, this.pesPackets.push(m), this.pesPacketDataStartPositions.push(this.endPos);
        }
        if (!this.isInPesPacket || !(n.adaptationFieldControl & 1)) continue;
        let a = n.body, s = n.adaptationFieldControl & 2 ? 1 + a[0] : 0, o = Math.min(this.pesHeaderBytesLeft, Math.max(a.byteLength - s, 0));
        this.pesHeaderBytesLeft -= o, s += o;
        let c = Math.min(a.byteLength, s + this.pesDataBytesLeft);
        if (c <= s) continue;
        let l = c - s;
        this.pesDataBytesLeft -= l;
        let u = this.endPos - this.scratchStartPos;
        if (u + l > this.scratch.byteLength) {
          let d = new Uint8Array(2 * this.scratch.byteLength);
          d.set(this.scratch.subarray(0, u)), this.scratch = d;
        }
        this.scratch.set(a.subarray(s, c), u), this.endPos += l;
      }
    }
    readBytes(t) {
      let e = this.currentPos - this.scratchStartPos;
      return this.currentPos += t, this.scratch.subarray(e, e + t);
    }
    readU8() {
      return this.scratch[this.currentPos++ - this.scratchStartPos];
    }
    seekTo(t) {
      b(t >= this.scratchStartPos), this.currentPos = t;
    }
    skip(t) {
      this.seekTo(this.currentPos + t);
    }
    async markNextPacket() {
      b(!this.suppliedPacket);
      let t = this.elementaryStream;
      if (t.info.type === "video") {
        let e = t.info.codec, r = 1024;
        if (e !== "avc" && e !== "hevc") throw new Error("Unhandled.");
        let n = e === "avc" ? 1 : 2, a = null, s = false, o = 0;
        for (; ; ) {
          let c = this.ensureBuffered(r);
          if (R(c) && (c = await c), c === 0) break;
          let l = this.currentPos, u = this.readBytes(c), d = u.byteLength, m = 0;
          for (; m < d; ) {
            let f = u.indexOf(0, m);
            if (f === -1 || f >= d) break;
            m = f;
            let p = l + m;
            if (m + 3 >= d) {
              this.seekTo(p);
              break;
            }
            let g = u[m + 1], h = u[m + 2], y = u[m + 3], k = 0;
            if (g === 0 && h === 0 && y === 1 ? k = 4 : g === 0 && h === 1 && (k = 3), k === 0) {
              m++;
              continue;
            }
            let T = p;
            a ??= T;
            let S = m + k, w = S + n;
            if (w + 1 > d) {
              this.seekTo(p);
              break;
            }
            let A = u[S], C, E, I, x;
            if (e === "avc") C = dr(A), E = C === 1 || C === 2 || C === 5, I = C === 6 || C === 7 || C === 8 || C === 9, x = C === 9;
            else {
              if (C = Qt(A), ((A & 1) << 5 | u[S + 1] >> 3) > 0) {
                m += k;
                continue;
              }
              E = C <= 9 || C >= 16 && C <= 21, I = C >= 32 && C <= 35 || C === 39 || C >= 41 && C <= 44 || C >= 48 && C <= 55, x = C === 35;
            }
            let P = false;
            if (E) {
              let v;
              if (e === "avc") {
                let _ = new K(u.subarray(w)), F;
                try {
                  F = V(_);
                } catch {
                  F = null;
                }
                if (F === null || _.getBitsLeft() < 0) {
                  this.seekTo(p);
                  break;
                }
                v = !s || F <= o, o = F;
              } else v = u[w] >> 7 === 1;
              v && (s ? P = true : s = true);
            } else I && s ? P = true : x && (a = T);
            if (P) {
              let v = T - a;
              return this.seekTo(a), this.supplyPacket(v, 0);
            }
            m += k;
          }
          if (c < r) break;
        }
        if (s) {
          b(a !== null);
          let c = this.endPos - a;
          return this.seekTo(a), this.supplyPacket(c, 0);
        }
      } else {
        let e = t.info.codec, r = 128;
        for (; ; ) {
          let n = this.ensureBuffered(r);
          R(n) && (n = await n);
          let a = this.currentPos;
          for (; this.currentPos - a < n; ) {
            let s = this.readU8();
            if (e === "aac") {
              if (s !== 255) continue;
              this.skip(-1);
              let o = this.currentPos, c = this.ensureBuffered(Xe);
              if (R(c) && (c = await c), c < Xe) return;
              let l = this.readBytes(Xe), u = xt(xe.tempFromBytes(l));
              if (u) {
                this.seekTo(o);
                let d = this.ensureBuffered(u.frameLength);
                return R(d) && (d = await d), this.supplyPacket(d, _o * Ve / t.info.sampleRate);
              } else this.seekTo(o + 1);
            } else if (e === "mp3") {
              if (s !== 255) continue;
              this.skip(-1);
              let o = this.currentPos, c = this.ensureBuffered(4);
              if (R(c) && (c = await c), c < 4) return;
              let l = this.readBytes(4), u = N(l).getUint32(0), d = ur(u, null);
              if (d.header) {
                this.seekTo(o);
                let m = this.ensureBuffered(d.header.totalSize);
                R(m) && (m = await m);
                let f = d.header.audioSamplesInFrame * Ve / t.info.sampleRate;
                return this.supplyPacket(m, f);
              } else this.seekTo(o + 1);
            } else if (e === "ac3") {
              if (s !== 11) continue;
              this.skip(-1);
              let o = this.currentPos, c = this.ensureBuffered(5);
              if (R(c) && (c = await c), c < 5) return;
              let l = this.readBytes(5);
              if (l[0] !== 11 || l[1] !== 119) {
                this.seekTo(o + 1);
                continue;
              }
              let u = l[4] >> 6, d = l[4] & 63;
              if (u === 3 || d > 37) {
                this.seekTo(o + 1);
                continue;
              }
              let m = im[3 * d + u];
              b(m !== void 0), this.seekTo(o), c = this.ensureBuffered(m), R(c) && (c = await c);
              let f = nm * Ve / t.info.sampleRate;
              return this.supplyPacket(c, f);
            } else if (e === "eac3") {
              if (s !== 11) continue;
              this.skip(-1);
              let o = this.currentPos, c = this.ensureBuffered(5);
              if (R(c) && (c = await c), c < 5) return;
              let l = this.readBytes(5);
              if (l[0] !== 11 || l[1] !== 119) {
                this.seekTo(o + 1);
                continue;
              }
              let d = (((l[2] & 7) << 8 | l[3]) + 1) * 2, f = l[4] >> 6 === 3 ? 3 : l[4] >> 4 & 3, p = Cs[f];
              for (; ; ) {
                this.seekTo(o);
                let y = d + 4, k = this.ensureBuffered(y);
                if (R(k) && (k = await k), k < y) break;
                this.seekTo(o + d);
                let T = this.readBytes(4);
                if (T[0] !== 11 || T[1] !== 119 || T[2] >> 6 !== 1) break;
                d += 2 * (((T[2] & 7) << 8 | T[3]) + 1);
              }
              this.seekTo(o), c = this.ensureBuffered(d), R(c) && (c = await c);
              let h = p * 256 * Ve / t.info.sampleRate;
              return this.supplyPacket(c, h);
            } else if (e === "dts") {
              if (s !== 127 && s !== 100) continue;
              this.skip(-1);
              let o = this.currentPos, c = this.ensureBuffered(ma);
              if (R(c) && (c = await c), c < ma) return;
              let l = this.readBytes(ma), u = ll(l), d = u ? null : pa(l);
              if (!u && !d) {
                this.seekTo(o + 1);
                continue;
              }
              if (d && !d.asset) {
                this.seekTo(o);
                let g = Math.min(d.frameSize, sm), h = this.ensureBuffered(g);
                R(h) && (h = await h), d = pa(this.readBytes(h)) ?? d;
              }
              let m = u ? u.frameSize : d.frameSize;
              if (u) {
                let g = Math.ceil(u.frameSize / 4) * 4;
                for (; ; ) {
                  this.seekTo(o);
                  let h = g + _s, y = this.ensureBuffered(h);
                  if (R(y) && (y = await y), y < h) break;
                  this.seekTo(o + g);
                  let k = pa(this.readBytes(_s));
                  if (!k) break;
                  g += k.frameSize, m = g;
                }
              }
              let f = u?.sampleCount ?? d.asset?.sampleCount;
              if (f === void 0) {
                this.seekTo(o + 1);
                continue;
              }
              this.seekTo(o), c = this.ensureBuffered(m), R(c) && (c = await c);
              let p = f * Ve / t.info.sampleRate;
              return this.supplyPacket(c, p);
            } else throw new Error("Unhandled.");
          }
          if (n < r) break;
        }
      }
    }
    supplyPacket(t, e) {
      let r = sr(this.pesPacketDataStartPositions, (p) => p <= this.currentPos);
      b(r !== -1);
      let n = this.pesPackets[r], a = this.pesPacketDataStartPositions[r], s;
      if (this.lastSuppliedPesPacket === n) b(this.nextPts !== null), s = this.nextPts;
      else {
        if (n.pts === null) throw new Error(Tf);
        s = n.pts, Ll(this.elementaryStream, n);
      }
      this.lastSuppliedPesPacket = n, this.nextPts = s + e;
      let o = n.sectionStartPos, c = o + (this.currentPos - a), l = this.readBytes(t).slice(), u = n.randomAccessIndicator;
      if (u === 0 && !this.elementaryStream.canBeTrustedWithKeyPackets) {
        if (this.elementaryStream.info.type === "audio") u = 1;
        else if (this.elementaryStream.info.decoderConfig) {
          let p = fi(this.elementaryStream.info.codec, this.elementaryStream.info.decoderConfig, l) === "key";
          u = Number(p);
        }
      }
      let d = Math.round(s);
      this.suppliedPacket = { pts: d, intrinsicDuration: Math.round(s + e) - d, data: l, sequenceNumber: c, sectionStartPos: o, randomAccessIndicator: u };
      let m = this.currentPos - this.scratchStartPos;
      this.scratch.copyWithin(0, m, this.endPos - this.scratchStartPos), this.scratchStartPos = this.currentPos;
      let f = sr(this.pesPacketDataStartPositions, (p) => p <= this.currentPos);
      this.pesPackets.splice(0, f), this.pesPacketDataStartPositions.splice(0, f);
    }
  };
  var Ma = class {
    constructor(t, e) {
      this.decodeOrderPackets = [];
      this.reorderBuffer = [];
      this.presentationOrderPackets = [];
      this.reachedEnd = false;
      this.lastDuration = 0;
      this.backing = t, this.context = e, this.reorderSize = t.getReorderSize(), b(this.reorderSize >= 0);
    }
    async readNext() {
      if (this.decodeOrderPackets.length === 0 && !await this.readNextPacket()) return null;
      await this.ensureCurrentPacketHasNext();
      let t = this.decodeOrderPackets[0], e = this.presentationOrderPackets.indexOf(t), r;
      for (e !== -1 && e < this.presentationOrderPackets.length - 1 ? (r = this.presentationOrderPackets[e + 1].pts - t.pts, this.lastDuration = r) : t.intrinsicDuration > 0 ? r = t.intrinsicDuration : e > 0 ? r = t.pts - this.presentationOrderPackets[e - 1].pts : r = this.lastDuration, this.decodeOrderPackets.shift(); this.presentationOrderPackets.length > 0; ) {
        let n = this.presentationOrderPackets[0];
        if (this.decodeOrderPackets.includes(n)) break;
        this.presentationOrderPackets.shift();
      }
      return { packet: t, duration: r };
    }
    async readNextPacket() {
      if (this.reachedEnd) return false;
      let t;
      return this.context.suppliedPacket ? t = this.context.suppliedPacket : (await this.context.markNextPacket(), t = this.context.suppliedPacket), this.context.suppliedPacket = null, t ? (this.decodeOrderPackets.push(t), this.processPacketThroughReorderBuffer(t), true) : (this.reachedEnd = true, this.flushReorderBuffer(), false);
    }
    async ensureCurrentPacketHasNext() {
      let t = this.decodeOrderPackets[0];
      for (b(t); ; ) {
        let e = this.presentationOrderPackets.indexOf(t);
        if (e !== -1 && e <= this.presentationOrderPackets.length - 2 || this.decodeOrderPackets.length > 4 * (this.reorderSize + 1) || !await this.readNextPacket()) break;
      }
    }
    processPacketThroughReorderBuffer(t) {
      if (this.reorderBuffer.push(t), this.reorderBuffer.length > this.reorderSize) {
        let e = 0;
        for (let n = 1; n < this.reorderBuffer.length; n++) this.reorderBuffer[n].pts < this.reorderBuffer[e].pts && (e = n);
        let r = this.reorderBuffer[e];
        this.presentationOrderPackets.push(r), this.reorderBuffer.splice(e, 1);
      }
    }
    flushReorderBuffer() {
      this.reorderBuffer.sort((t, e) => t.pts - e.pts), this.presentationOrderPackets.push(...this.reorderBuffer), this.reorderBuffer.length = 0;
    }
  };
  var Ar = "application/vnd.apple.mpegurl";
  var Hl = "#EXT-X-STREAM-INF:";
  var Wl = "#EXT-X-I-FRAME-STREAM-INF:";
  var ql = "#EXT-X-MEDIA:";
  var zn = "#EXT-X-DEFINE:";
  var Fa = "#EXTINF:";
  var Kl = "#EXT-X-MAP:";
  var Gl = "#EXT-X-KEY:";
  var Ql = "#EXT-X-MEDIA-SEQUENCE:";
  var jl = "#EXT-X-BYTERANGE:";
  var Xl = "#EXT-X-PROGRAM-DATE-TIME:";
  var wf = "#EXT-X-DISCONTINUITY";
  var $l = "#EXT-X-DISCONTINUITY-SEQUENCE:";
  var Yl = "#EXT-X-TARGETDURATION:";
  var Sf = "#EXT-X-ENDLIST";
  var Zl = "#EXT-X-PLAYLIST-TYPE:";
  var Af = "#EXT-X-I-FRAMES-ONLY";
  var zt = "com.apple.streaming.transportStreamTimestamp";
  var Lo = (i12) => i12.length === 0 || i12.startsWith("#") && !i12.startsWith("#EXT");
  var Sr = class {
    constructor(t, e) {
      this._attributes = {};
      let r = "", n = "", a = false, s = false, o = false, c = () => {
        if (!r) return;
        let l = r.trim().toLowerCase();
        Object.prototype.hasOwnProperty.call(this._attributes, l) && O._warn(`Duplicate AttributeName "${l}"; using last value`);
        let u = o || n.startsWith("0x") || n.startsWith("0X");
        this._attributes[l] = u && e ? e.substitute(n) : n, r = "", n = "", a = false, o = false;
      };
      for (let l = 0; l < t.length; l++) {
        let u = t[l];
        u === '"' ? (a && !s && n.length === 0 && (o = true), s = !s) : u === "=" && !a && !s ? a = true : u === "," && !s ? c() : a ? n += u : r += u;
      }
      if (s) throw new Error("Invalid M3U8 file; unterminated quoted-string AttributeValue.");
      c();
    }
    get(t) {
      return this._attributes[t.toLowerCase()] ?? null;
    }
    getAsNumber(t) {
      let e = this.get(t);
      if (e === null) return null;
      let r = Number(e);
      return Number.isFinite(r) ? r : null;
    }
    merge(t) {
      Object.assign(this._attributes, t._attributes);
    }
  };
  var og = /^[A-Za-z0-9_-]+$/;
  var cg = /\{\$([A-Za-z0-9_-]+)\}/g;
  var lg = 2 ** 26;
  var Un = class {
    constructor(t, e) {
      this.playlistPath = t;
      this.importedVariables = e;
      this.variables = /* @__PURE__ */ new Map();
      this.totalSubstitutedLength = 0;
    }
    define(t) {
      let e = new Sr(t, this), r = e.get("name"), n = e.get("import"), a = e.get("queryparam");
      if ([r, n, a].filter((o) => o !== null).length !== 1) throw new Error("Invalid #EXT-X-DEFINE tag; exactly one of NAME, IMPORT, or QUERYPARAM must be present.");
      if (r !== null) {
        let o = e.get("value");
        if (o === null) throw new Error("Invalid #EXT-X-DEFINE tag; NAME requires VALUE.");
        this.set(r, o);
      } else if (n !== null) {
        let o = this.importedVariables?.get(n);
        if (o === void 0) throw new Error(`Invalid #EXT-X-DEFINE tag; cannot import undefined variable "${n}".`);
        this.set(n, o);
      } else if (a !== null) {
        let o = _d(this.playlistPath, a);
        if (o === null) throw new Error(`Invalid #EXT-X-DEFINE tag; query parameter "${a}" is missing.`);
        this.set(a, o);
      }
    }
    substitute(t) {
      return t.replaceAll(cg, (e, r) => {
        let n = this.variables.get(r);
        if (n === void 0) throw new Error(`Invalid M3U8 file; variable "${r}" is referenced before being defined.`);
        if (this.totalSubstitutedLength += n.length, this.totalSubstitutedLength > lg) throw new Error("Invalid M3U8 file; variable substitution produces an excessive amount of data.");
        return n;
      });
    }
    get(t) {
      return this.variables.get(t);
    }
    set(t, e) {
      if (!og.test(t)) throw new Error(`Invalid #EXT-X-DEFINE tag; invalid variable name "${t}".`);
      if (this.variables.has(t)) throw new Error(`Invalid #EXT-X-DEFINE tag; variable "${t}" is already defined.`);
      this.variables.set(t, e);
    }
  };
  var Ho = class {
    constructor(t, e, r) {
      this.nextInputCacheAge = 0;
      this.inputCache = [];
      this.trackBackingsPromise = null;
      this.firstSegment = null;
      this.hasOnlyKeyPackets = false;
      this.learnedSegmentTimestampOffset = null;
      this.segmentMediaOffsets = /* @__PURE__ */ new WeakMap();
      this.input = t, this.path = e, this.trackDeclarations = r;
    }
    async getDurationFromMetadata(t) {
      let e = await this.getSegmentAt(1 / 0, { skipLiveWait: t.skipLiveWait });
      return e ? e.timestamp + await this.getFirstSegmentTimestampOffset() + e.duration : null;
    }
    async getUnixTimeForTimestamp(t) {
      let e = await this.getSegmentAt(t, { skipLiveWait: true });
      if (e ??= await this.getFirstSegment({}), !e || e.unixEpochTimestamp === null) return null;
      let r = t - (e.timestamp + await this.getFirstSegmentTimestampOffset());
      return e.unixEpochTimestamp + r;
    }
    async getTrackBackings() {
      return this.trackBackingsPromise ??= (async () => {
        let t = [];
        if (this.trackDeclarations) {
          for (let e of this.trackDeclarations) if (e.type === "video") {
            let r = Di(t, (n) => n.getType() === "video") + 1;
            t.push(new qo(this, e, r));
          } else if (e.type === "audio") {
            let r = Di(t, (n) => n.getType() === "audio") + 1;
            t.push(new Ko(this, e, r));
          }
        } else {
          if (this.firstSegment = await this.getFirstSegment({}), !this.firstSegment) return [];
          let r = await this.getInputForSegment(this.firstSegment).getTracks();
          for (let n of r) if (n.type === "video") {
            let a = Di(t, (s) => s.getType() === "video") + 1;
            t.push(new qo(this, { type: "video" }, a));
          } else if (n.type === "audio") {
            let a = Di(t, (s) => s.getType() === "audio") + 1;
            t.push(new Ko(this, { type: "audio" }, a));
          }
        }
        return t;
      })();
    }
    getMediaOffset(t, e) {
      let r = this.segmentMediaOffsets.get(t);
      return r || (r = (async () => {
        let n = await this.getRawTimestampOffset(e);
        if (n === null) return t.timestamp;
        let a = n + await this.getMediaOffsetForDiscontinuity(t.discontinuityNumber), s = this.getTimestampWrapPeriod();
        if (s < 1 / 0) {
          let o = await Ba(e);
          if (o !== null) {
            let c = o + a;
            a += s * Math.round((t.timestamp - c) / s);
          }
        }
        return a;
      })(), this.segmentMediaOffsets.set(t, r), r);
    }
    dispose() {
      for (let t of this.inputCache) t.input.dispose();
      this.inputCache.length = 0;
    }
  };
  var Ba = async (i12) => {
    let t = await i12.getTracks(), e = [...t.filter((r) => r.type === "video"), ...t.filter((r) => r.type !== "video")];
    for (let r of e) {
      let n = await r.getFirstTimestampOrNull();
      if (n !== null) return n;
    }
    return null;
  };
  var Wo = class {
    constructor(t, e, r) {
      this.packetInfos = /* @__PURE__ */ new WeakMap();
      this.hydrationPromise = null;
      this.firstInputTrack = null;
      this.firstSegment = null;
      this.segmentedInput = t, this.decl = e, this.number = r;
    }
    hydrate() {
      return this.hydrationPromise ??= (async () => {
        if (this.segmentedInput.firstSegment ??= await this.segmentedInput.getFirstSegment({}), !this.segmentedInput.firstSegment) throw new Error("Missing first segment, can't retrieve track.");
        let t = this.segmentedInput.firstSegment, e = null;
        for (; t && (e = (await this.segmentedInput.getInputForSegment(t).getTracks()).find((a) => a.type === this.decl.type && a.number === this.number) ?? null, !e); ) t = await this.segmentedInput.getNextSegment(t, {});
        if (!e) throw new Error("No matching track found in underlying media data.");
        this.firstInputTrack = e, this.firstSegment = t;
      })();
    }
    getType() {
      return this.decl.type;
    }
    getNumber() {
      return this.number;
    }
    delegate(t) {
      return this.firstInputTrack ? t() : this.hydrate().then(t);
    }
    async getDecoderConfig() {
      return this.delegate(() => this.firstInputTrack._backing.getDecoderConfig());
    }
    getHasOnlyKeyPackets() {
      return this.delegate(() => this.segmentedInput.hasOnlyKeyPackets || (this.firstInputTrack._backing.getHasOnlyKeyPackets?.() ?? null));
    }
    getPairingMask() {
      return 1n;
    }
    getCodec() {
      return this.delegate(() => this.firstInputTrack._backing.getCodec());
    }
    getInternalCodecId() {
      return this.delegate(() => this.firstInputTrack._backing.getInternalCodecId());
    }
    getDisposition() {
      return this.delegate(() => this.firstInputTrack._backing.getDisposition());
    }
    getLanguageCode() {
      return this.delegate(() => this.firstInputTrack._backing.getLanguageCode());
    }
    getName() {
      return this.delegate(() => this.firstInputTrack._backing.getName());
    }
    getTimeResolution() {
      return this.delegate(() => this.firstInputTrack._backing.getTimeResolution());
    }
    async isRelativeToUnixEpoch() {
      return await this.hydrate(), b(this.segmentedInput.firstSegment), this.segmentedInput.firstSegment.unixEpochTimestamp === this.segmentedInput.firstSegment.timestamp;
    }
    getUnixTimeForTimestamp(t) {
      return this.segmentedInput.getUnixTimeForTimestamp(t);
    }
    getBitrate() {
      return this.delegate(() => this.firstInputTrack._backing.getBitrate());
    }
    getAverageBitrate() {
      return this.delegate(() => this.firstInputTrack._backing.getAverageBitrate());
    }
    getDurationFromMetadata(t) {
      return this.segmentedInput.getDurationFromMetadata(t);
    }
    getLiveRefreshInterval() {
      return this.segmentedInput.getLiveRefreshInterval();
    }
    async createAdjustedPacket(t, e, r) {
      b(t.sequenceNumber >= 0), b(this.segmentedInput.firstSegment);
      let n = await this.segmentedInput.getMediaOffset(e, r.input), a = e.timestamp - this.segmentedInput.firstSegment.timestamp, s = t.clone({ timestamp: Mt(t.timestamp + n, await r.getTimeResolution()), sequenceNumber: Math.floor(1e8 * a) + t.sequenceNumber });
      return this.packetInfos.set(s, { segment: e, track: r, sourcePacket: t }), s;
    }
    async getFirstPacket(t) {
      await this.hydrate(), b(this.firstInputTrack), b(this.firstSegment);
      let e = this.firstInputTrack, r = this.firstSegment;
      for (; ; ) {
        if (e) {
          let s = await e._backing.getFirstPacket(t);
          if (s) return this.createAdjustedPacket(s, r, e);
        }
        if (r = await this.segmentedInput.getNextSegment(r, { skipLiveWait: t.skipLiveWait }), !r) break;
        e = (await this.segmentedInput.getInputForSegment(r).getTracks()).find((s) => s.type === this.firstInputTrack.type && s.number === this.firstInputTrack.number) ?? null;
      }
      return null;
    }
    getNextPacket(t, e) {
      return this._getNextInternal(t, e, false);
    }
    getNextKeyPacket(t, e) {
      return this._getNextInternal(t, e, true);
    }
    async _getNextInternal(t, e, r) {
      let n = this.packetInfos.get(t);
      if (!n) throw new Error("Packet was not created from this track.");
      let a = r ? await n.track._backing.getNextKeyPacket(n.sourcePacket, e) : await n.track._backing.getNextPacket(n.sourcePacket, e);
      if (a) return this.createAdjustedPacket(a, n.segment, n.track);
      let s = n.segment;
      for (; ; ) {
        let o = await this.segmentedInput.getNextSegment(s, { skipLiveWait: e.skipLiveWait });
        if (!o) return null;
        let u = (await this.segmentedInput.getInputForSegment(o).getTracks()).find((m) => m.type === n.track.type && m.number === n.track.number);
        if (!u) {
          s = o;
          continue;
        }
        let d = await u._backing.getFirstPacket(e);
        if (d && r && d.type !== "key" && (d = await u._backing.getNextKeyPacket(d, e)), !d) {
          s = o;
          continue;
        }
        return this.createAdjustedPacket(d, o, u);
      }
    }
    getPacket(t, e) {
      return this._getPacketInternal(t, e, false);
    }
    getKeyPacket(t, e) {
      return this._getPacketInternal(t, e, true);
    }
    async _getPacketInternal(t, e, r) {
      let n = await this.segmentedInput.getSegmentAt(t, { skipLiveWait: e.skipLiveWait });
      if (n ??= await this.segmentedInput.getFirstSegment({}), !n) return null;
      for (await this.hydrate(); n; ) {
        let a = this.segmentedInput.getInputForSegment(n), o = (await a.getTracks()).find((f) => f.type === this.firstInputTrack.type && f.number === this.firstInputTrack.number);
        if (!o) {
          n = await this.segmentedInput.getPreviousSegment(n, { skipLiveWait: e.skipLiveWait });
          continue;
        }
        let c = await this.segmentedInput.getMediaOffset(n, a), l = this.segmentedInput.learnedSegmentTimestampOffset === null ? await o._backing.getFirstPacket({ ...e, metadataOnly: true }) : null;
        if (l) {
          let f = l.timestamp + c;
          this.segmentedInput.learnedSegmentTimestampOffset = f - n.timestamp;
          let p = t - f;
          if (p < -n.duration || p >= 2 * n.duration) {
            let g = await this.segmentedInput.getSegmentAt(t, { skipLiveWait: e.skipLiveWait });
            if (g !== n) {
              n = g;
              continue;
            }
          }
        }
        let u = xf(t, c, await o.getTimeResolution()), d = r ? await o._backing.getKeyPacket(u, e) : await o._backing.getPacket(u, e);
        if (!d) {
          n = await this.segmentedInput.getPreviousSegment(n, { skipLiveWait: e.skipLiveWait });
          continue;
        }
        let m = r ? await o._backing.getPacket(u, { ...e, metadataOnly: true }) : d;
        if (b(m), u >= m.timestamp + m.duration) {
          let f = await this.segmentedInput.getNextSegment(n, { skipLiveWait: e.skipLiveWait });
          if (f) {
            let p = this.segmentedInput.getInputForSegment(f), h = (await p.getTracks()).find((k) => k.type === this.firstInputTrack.type && k.number === this.firstInputTrack.number), y = h ? await h._backing.getFirstPacket({ ...e, metadataOnly: true }) : null;
            if (y && r && y.type !== "key" && (y = await h._backing.getNextKeyPacket(y, { ...e, metadataOnly: true })), y) {
              let k = await this.segmentedInput.getMediaOffset(f, p), T = xf(t, k, await h.getTimeResolution());
              if (y.timestamp <= T) {
                n = f;
                continue;
              }
            }
          }
        }
        return this.createAdjustedPacket(d, n, o);
      }
      return null;
    }
  };
  var xf = (i12, t, e) => (Math.floor(Me(e * i12)) - Math.round(e * t)) / e;
  var qo = class extends Wo {
    getType() {
      return "video";
    }
    getCodec() {
      return this.delegate(() => this.firstInputTrack._backing.getCodec());
    }
    getCodedWidth() {
      return this.delegate(() => this.firstInputTrack._backing.getCodedWidth());
    }
    getCodedHeight() {
      return this.delegate(() => this.firstInputTrack._backing.getCodedHeight());
    }
    getSquarePixelWidth() {
      return this.delegate(() => this.firstInputTrack._backing.getSquarePixelWidth());
    }
    getSquarePixelHeight() {
      return this.delegate(() => this.firstInputTrack._backing.getSquarePixelHeight());
    }
    getTransformationMatrix() {
      return this.delegate(() => this.firstInputTrack._backing.getTransformationMatrix());
    }
    async getColorSpace() {
      return this.delegate(() => this.firstInputTrack._backing.getColorSpace());
    }
    async canBeTransparent() {
      return this.delegate(() => this.firstInputTrack._backing.canBeTransparent());
    }
    async getDecoderConfig() {
      return this.delegate(() => this.firstInputTrack._backing.getDecoderConfig());
    }
  };
  var Ko = class extends Wo {
    getType() {
      return "audio";
    }
    getCodec() {
      return this.delegate(() => this.firstInputTrack._backing.getCodec());
    }
    getNumberOfChannels() {
      return this.delegate(() => this.firstInputTrack._backing.getNumberOfChannels());
    }
    getSampleRate() {
      return this.delegate(() => this.firstInputTrack._backing.getSampleRate());
    }
    async getDecoderConfig() {
      return this.delegate(() => this.firstInputTrack._backing.getDecoderConfig());
    }
  };
  var Cf = dd(Jl(), 1);
  fn();
  var au = 0;
  var su = 1 / 0;
  var $e = class extends gt {
    constructor() {
      super();
      this._disposed = false;
      this._refCount = 0;
      this._usedForHls = false;
      this._refFinalizationRegistry = null;
      this._sizePromise = null;
      this.onread = null;
      typeof FinalizationRegistry < "u" && (this._refFinalizationRegistry = new FinalizationRegistry((e) => {
        e._decrementRefCount();
      }));
    }
    async getSizeOrNull() {
      if (this._disposed) throw new be();
      return this._sizePromise ??= (async () => {
        let e = this._getFileSize();
        return e !== void 0 || (await this._read(0, 1, au, su), e = this._getFileSize(), b(e !== void 0)), e;
      })();
    }
    async getSize() {
      if (this._disposed) throw new be();
      let e = await this.getSizeOrNull();
      if (e === null) throw new Error("Cannot determine the size of an unsized source.");
      return e;
    }
    slice(e, r) {
      if (!Number.isInteger(e) || e < 0) throw new TypeError("offset must be a non-negative integer.");
      if (r !== void 0 && (!Number.isInteger(r) || r < 0)) throw new TypeError("length, when provided, must be a non-negative integer.");
      return new Go(this, e, r);
    }
    _dispatchRead(e, r) {
      this.onread?.(e, r), this._emit("read", { start: e, end: r });
    }
    ref() {
      return new ji(this);
    }
    _incrementRefCount() {
      this._refCount++;
    }
    _decrementRefCount() {
      this._refCount--, this._refCount === 0 && (this._dispose(), this._disposed = true);
    }
  };
  var ji = class {
    constructor(t) {
      this._freed = false;
      if (t._disposed) throw new Error("Cannot ref a disposed source.");
      t._incrementRefCount(), t._refFinalizationRegistry?.register(this, t, this), this._source = t;
    }
    get source() {
      if (!this._source) throw new Error("Can't get source; ref has already been freed.");
      return this._source;
    }
    get freed() {
      return this._freed;
    }
    free() {
      if (this._freed) throw new Error("Illegal operation: double free on SourceRef.");
      let t = this.source;
      b(t._refCount > 0), t._decrementRefCount(), t._refFinalizationRegistry?.unregister(this), this._freed = true, this._source = null;
    }
    [Symbol.dispose]() {
      this.freed || this.free();
    }
  };
  var ot = class extends $e {
    constructor(e, r) {
      if (typeof e != "string") throw new TypeError("rootPath must be a string.");
      if (typeof r != "function") throw new TypeError("requestHandler must be a function.");
      super();
      this.rootPath = e;
      this.requestHandler = r;
    }
    _resolveRequest(e) {
      let r = this.requestHandler(e), n = (a) => {
        if (!(a instanceof $e || a instanceof ji)) throw new TypeError("requestHandler must return or resolve to a Source or SourceRef.");
        let s = a instanceof $e ? a.ref() : a;
        return s.source._usedForHls ||= this._usedForHls, s;
      };
      return R(r) ? r.then(n) : n(r);
    }
  };
  var ou = (i12, t) => i12.path === t.path;
  var Oa = class extends ot {
    constructor() {
      super(...arguments);
      this._root = null;
      this._rootRequest = null;
      this._removeRootReadListener = null;
    }
    _read(e, r, n, a) {
      if (!this._root) {
        if (!this._rootRequest) {
          let o = this._resolveRequest({ path: this.rootPath, isRoot: true }), c = (l) => {
            let u = l instanceof $e ? l.ref() : l;
            return this._root = u, this._rootRequest = null, this._removeRootReadListener = u.source.on("read", ({ start: d, end: m }) => {
              this._dispatchRead(d, m);
            }), u;
          };
          R(o) ? this._rootRequest = o.then(c) : (c(o), b(this._root));
        }
        if (this._rootRequest) return this._rootRequest.then(() => this._read(e, r, n, a));
      }
      let s = this._root.source;
      return r > (s._getFileSize() ?? 1 / 0) ? null : s._read(e, r, n, a);
    }
    _getFileSize() {
      if (this._root) return this._root.source._getFileSize();
    }
    _dispose() {
      this._root ? (this._removeRootReadListener(), this._root.free()) : this._rootRequest && this._rootRequest.then((e) => {
        this._removeRootReadListener(), e.free();
      }).catch(() => {
      });
    }
  };
  var Ef = typeof FinalizationRegistry < "u" ? new FinalizationRegistry((i12) => {
    i12.cancel().catch(() => {
    });
  }) : null;
  var tu = class extends $e {
    constructor(e, r = {}) {
      if (!(e instanceof Blob)) throw new TypeError("blob must be a Blob.");
      if (!r || typeof r != "object") throw new TypeError("options must be an object.");
      if (r.maxCacheSize !== void 0 && (!Ee(r.maxCacheSize) || r.maxCacheSize < 0)) throw new TypeError("options.maxCacheSize, when provided, must be a non-negative number.");
      if (r.useStreamReader !== void 0 && typeof r.useStreamReader != "boolean") throw new TypeError("options.useStreamReader, when provided, must be a boolean.");
      if (r.handleUnhandledError !== void 0 && typeof r.handleUnhandledError != "function") throw new TypeError("options.handleUnhandledError, when provided, must be a function.");
      super();
      this._readers = /* @__PURE__ */ new WeakMap();
      this._blob = e, this._options = r, this._orchestrator = new Va({ maxCacheSize: r.maxCacheSize ?? 8 * 2 ** 20, maxWorkerCount: 4, runWorker: this._runWorker.bind(this), onIdleWorkerRemoved: (n) => {
        let a = this._readers.get(n);
        a && (this._readers.delete(n), Ef?.unregister(n), a.cancel().catch(() => {
        }));
      }, prefetchProfile: cu.fileSystem, handleUnhandledError: r.handleUnhandledError }), this._orchestrator.fileSize = e.size;
    }
    _getFileSize() {
      return this._orchestrator.fileSize;
    }
    _read(e, r, n, a) {
      return this._orchestrator.read(e, r, n, a);
    }
    async _runWorker(e) {
      b(e.strictTarget);
      let r = this._readers.get(e);
      for (r === void 0 && ("stream" in this._blob && !Je() && this._options.useStreamReader !== false ? (r = this._blob.slice(e.currentPos).stream().getReader(), Ef?.register(e, r, e)) : r = null, this._readers.set(e, r)); e.currentPos < e.targetPos && !e.aborted; ) if (r) {
        let { done: n, value: a } = await r.read();
        if (n) throw this._orchestrator.onWorkerFinished(e), new Error("Blob reader stopped unexpectedly before all requested data was read.");
        if (e.aborted) break;
        this._dispatchRead(e.currentPos, e.currentPos + a.length), this._orchestrator.supplyWorkerData(e, a);
      } else {
        let n = await this._blob.slice(e.currentPos, e.targetPos).arrayBuffer();
        if (e.aborted) break;
        this._dispatchRead(e.currentPos, e.currentPos + n.byteLength), this._orchestrator.supplyWorkerData(e, new Uint8Array(n));
      }
      this._orchestrator.signalWorkerStoppedRunning(e), e.aborted && await r?.cancel().catch(() => {
      });
    }
    _dispose() {
      this._orchestrator.dispose();
    }
  };
  var ug = 0.5 * 2 ** 20;
  var iu = null;
  typeof FinalizationRegistry < "u" && (iu = new FinalizationRegistry((i12) => {
    i12.close();
  }));
  var Nn = class extends $e {
    constructor(e, r = {}) {
      if (!(e instanceof ReadableStream)) throw new TypeError("stream must be a ReadableStream.");
      if (!r || typeof r != "object") throw new TypeError("options must be an object.");
      if (r.handleUnhandledError !== void 0 && typeof r.handleUnhandledError != "function") throw new TypeError("options.handleUnhandledError, when provided, must be a function.");
      if (r.maxCacheSize !== void 0 && (!Ee(r.maxCacheSize) || r.maxCacheSize < 0)) throw new TypeError("options.maxCacheSize, when provided, must be a non-negative number.");
      super();
      this._reader = null;
      this._cache = [];
      this._pendingSlices = [];
      this._currentIndex = 0;
      this._targetIndex = 0;
      this._maxRequestedIndex = 0;
      this._endIndex = null;
      this._pulling = false;
      this._cacheMissErrorMessage = "Attempted to read data from an already-evicted part of the cache. With ReadableStreamSource, you must access the data more sequentially or increase the size of its cache.";
      this._stream = e, this._maxCacheSize = r.maxCacheSize ?? 32 * 2 ** 20, this._handleUnhandledError = r.handleUnhandledError;
    }
    _getFileSize() {
      return this._endIndex;
    }
    _read(e, r) {
      if (this._endIndex !== null && r > this._endIndex) return null;
      this._maxRequestedIndex = Math.max(this._maxRequestedIndex, r);
      let n = j(this._cache, e, (d) => d.start), a = n !== -1 ? this._cache[n] : null;
      if (a && a.start <= e && r <= a.end) return { bytes: a.bytes, view: a.view, offset: a.start };
      let s = e, o = [];
      if (n !== -1) for (let d = n; d < this._cache.length; d++) {
        let m = this._cache[d];
        if (m.start >= r) break;
        let f = Math.max(e, m.start);
        f > s && this._throwDueToCacheMiss();
        let p = Math.min(r, m.end);
        f < p && (o.push({ start: f, bytes: m.bytes.subarray(f - m.start, p - m.start) }), s = p);
      }
      if (s === r) return vf(e, r, o);
      this._currentIndex > s && this._throwDueToCacheMiss();
      let { promise: c, resolve: l, reject: u } = te();
      return this._pendingSlices.push({ start: e, end: r, parts: o, resolve: l, reject: u }), this._targetIndex = Math.max(this._targetIndex, r), this._pulling || (this._pulling = true, this._pull().catch((d) => {
        if (this._pulling = false, this._pendingSlices.length > 0) this._pendingSlices.forEach((m) => m.reject(d)), this._pendingSlices.length = 0;
        else if (this._handleUnhandledError) this._handleUnhandledError(d);
        else throw d;
      })), c;
    }
    _throwDueToCacheMiss() {
      throw new Error(this._cacheMissErrorMessage);
    }
    async _pull() {
      for (this._reader ??= this._stream.getReader(); this._currentIndex < this._targetIndex && !this._disposed; ) {
        let { done: e, value: r } = await this._reader.read();
        if (e) {
          for (let s of this._pendingSlices) s.resolve(null);
          this._pendingSlices.length = 0, this._endIndex = this._currentIndex;
          break;
        }
        let n = this._currentIndex, a = this._currentIndex + r.byteLength;
        this._dispatchRead(n, a);
        for (let s = 0; s < this._pendingSlices.length; s++) {
          let o = this._pendingSlices[s], c = Math.max(n, o.start), l = Math.min(a, o.end);
          c < l && (o.parts.push({ start: c, bytes: r.subarray(c - n, l - n) }), l === o.end && (o.resolve(vf(o.start, o.end, o.parts)), this._pendingSlices.splice(s, 1), s--));
        }
        for (this._cache.push({ start: n, end: a, bytes: r, view: N(r), age: 0 }); this._cache.length > 0; ) {
          let s = this._cache[0];
          if (this._maxRequestedIndex - s.end <= this._maxCacheSize) break;
          this._cache.shift();
        }
        this._currentIndex += r.byteLength;
      }
      this._pulling = false;
    }
    _dispose() {
      for (let e of this._pendingSlices) e.reject(new be());
      this._pendingSlices.length = 0, this._cache.length = 0, (this._reader ?? this._stream).cancel().catch(() => {
      });
    }
  };
  var vf = (i12, t, e) => {
    let r = new Uint8Array(t - i12);
    for (let n of e) r.set(n.bytes, n.start - i12);
    return { bytes: r, view: N(r), offset: i12 };
  };
  var cu = { none: (i12, t) => ({ start: i12, end: t }), fileSystem: (i12, t) => (i12 = Math.floor((i12 - 65536) / 65536) * 65536, t = Math.ceil((t + 65536) / 65536) * 65536, { start: i12, end: t }), network: (i12, t, e) => {
    i12 = Math.max(0, Math.floor((i12 - 65536) / 65536) * 65536);
    for (let n of e) {
      let s = Math.max((n.startPos + n.targetPos) / 2, n.targetPos - 8388608);
      if (ls(i12, t, s, n.targetPos)) {
        let o = n.targetPos - n.startPos, c = Math.ceil((o + 1) / 8388608) * 8388608, l = 2 ** Math.ceil(Math.log2(o + 1)), u = Math.min(l, c);
        t = Math.max(t, n.startPos + u);
      }
    }
    return t = Math.max(t, i12 + ug), { start: i12, end: t };
  } };
  var Va = class {
    constructor(t) {
      this.options = t;
      this.fileSize = null;
      this.nextAge = 0;
      this.workers = [];
      this.cache = [];
      this.currentCacheSize = 0;
      this.disposed = false;
      this.queuedReads = [];
    }
    read(t, e, r, n) {
      b(!this.disposed);
      let a = this.options.prefetchProfile(t, e, this.workers), s = Math.max(a.start, r), o = Math.min(a.end, this.fileSize ?? 1 / 0, n);
      b(s <= t && e <= o);
      let c = null, l = j(this.cache, t, (w) => w.start), u = l !== -1 ? this.cache[l] : null;
      u && u.start <= t && e <= u.end && (u.age = this.nextAge++, c = { bytes: u.bytes, view: u.view, offset: u.start });
      let d = j(this.cache, s, (w) => w.start), m = c ? null : new Uint8Array(e - t), f = 0, p = s, g = [];
      if (d !== -1) {
        for (let w = d; w < this.cache.length; w++) {
          let A = this.cache[w];
          if (A.start >= o) break;
          if (A.end <= s) continue;
          let C = Math.max(s, A.start), E = Math.min(o, A.end);
          if (b(C <= E), p < C && g.push({ start: p, end: C }), p = E, m) {
            let I = Math.max(t, A.start), x = Math.min(e, A.end);
            if (I < x) {
              let P = I - t;
              m.set(A.bytes.subarray(I - A.start, x - A.start), P), P === f && (f = x - t);
            }
          }
          A.age = this.nextAge++;
        }
        p < o && g.push({ start: p, end: o });
      } else g.push({ start: s, end: o });
      if (m && f >= m.length && (c = { bytes: m, view: N(m), offset: t }), g.length === 0) return b(c), c;
      let { promise: h, resolve: y, reject: k } = te(), T = [];
      for (let w of g) {
        let A = Math.max(t, w.start), C = Math.min(e, w.end);
        A === w.start && C === w.end ? T.push(w) : A < C && T.push({ start: A, end: C });
      }
      let S = m && { start: t, bytes: m, holes: T, resolve: y, reject: k };
      e: for (let w of g) {
        for (let E of this.workers) if (this.checkHoleAgainstWorker(E, w, S ? [S] : [])) {
          this.checkQueuedReadsAgainstWorker(E);
          continue e;
        }
        let A = w.end < o || this.fileSize !== null, C = this.createWorker(w.start, w.end, A);
        if (C) S && (C.pendingSlices = [S]), this.runWorker(C);
        else {
          let E = j(this.queuedReads, w.start, (x) => x.hole.start), I = E !== -1 ? this.queuedReads[E] : null;
          for (I && w.start <= I.hole.end ? (I.hole.end = Math.max(I.hole.end, w.end), I.strictTarget &&= A, S && I.pendingSlices.push(S)) : (E++, I = { hole: { start: w.start, end: w.end }, strictTarget: A, pendingSlices: S ? [S] : [], age: this.nextAge++ }, this.queuedReads.splice(E, 0, I)); E + 1 < this.queuedReads.length; ) {
            let x = this.queuedReads[E + 1];
            if (x.hole.start > I.hole.end) break;
            I.hole.end = Math.max(I.hole.end, x.hole.end), I.pendingSlices.push(...x.pendingSlices), I.strictTarget &&= x.strictTarget, I.age = Math.min(I.age, x.age), this.queuedReads.splice(E + 1, 1);
          }
        }
      }
      return c ? h.catch((w) => {
        if (!this.disposed) if (this.options.handleUnhandledError) this.options.handleUnhandledError(w);
        else throw w;
      }) : (b(m), c = h.then((w) => w && { bytes: w, view: N(w), offset: t })), c;
    }
    checkHoleAgainstWorker(t, e, r) {
      if (ls(e.start - 131072, e.start, t.currentPos, t.targetPos)) {
        t.targetPos = Math.max(t.targetPos, e.end);
        for (let a = 0; a < r.length; a++) {
          let s = r[a];
          t.pendingSlices.includes(s) || t.pendingSlices.push(s);
        }
        return t.running || this.runWorker(t), true;
      }
      return false;
    }
    checkQueuedReadsAgainstWorker(t) {
      let e = false;
      for (let r = 0; r < this.queuedReads.length; r++) {
        let n = this.queuedReads[r];
        if (this.checkHoleAgainstWorker(t, n.hole, n.pendingSlices)) this.queuedReads.splice(r, 1), r--, e = true;
        else if (e) break;
      }
    }
    createWorker(t, e, r) {
      if (this.workers.length >= this.options.maxWorkerCount) {
        let a = null, s = null;
        for (let o = 0; o < this.workers.length; o++) {
          let c = this.workers[o];
          !c.running && c.pendingSlices.length === 0 && (!a || c.age < a.age) && (s = o, a = c);
        }
        if (a) b(s !== null), b(a.pendingSlices.length === 0), this.workers.splice(s, 1), this.options.onIdleWorkerRemoved?.(a);
        else return null;
      }
      let n = { startPos: t, currentPos: t, targetPos: e, strictTarget: r, running: false, aborted: this.disposed, pendingSlices: [], age: this.nextAge++ };
      return this.workers.push(n), n;
    }
    runWorker(t) {
      b(!t.running), b(t.currentPos < t.targetPos), t.running = true, t.age = this.nextAge++, this.options.runWorker(t).catch((e) => {
        if (t.running = false, t.pendingSlices.length > 0) t.pendingSlices.forEach((r) => r.reject(e)), t.pendingSlices.length = 0;
        else if (!t.aborted && !this.disposed) if (this.options.handleUnhandledError) this.options.handleUnhandledError(e);
        else throw e;
      }).finally(() => {
        if (!t.running && this.queuedReads.length > 0) {
          let e = 0;
          for (let a = 1; a < this.queuedReads.length; a++) this.queuedReads[a].age < this.queuedReads[e].age && (e = a);
          let r = this.queuedReads[e], n = this.createWorker(r.hole.start, r.hole.end, r.strictTarget);
          if (!n) return;
          this.queuedReads.splice(e, 1), n.pendingSlices = r.pendingSlices, this.runWorker(n);
        }
      });
    }
    supplyWorkerData(t, e) {
      b(!t.aborted);
      let r = t.currentPos, n = r + e.length;
      this.insertIntoCache({ start: r, end: n, bytes: e, view: N(e), age: this.nextAge++ }), t.currentPos += e.length, t.currentPos > t.targetPos && (t.targetPos = t.currentPos, this.checkQueuedReadsAgainstWorker(t));
      for (let a = 0; a < t.pendingSlices.length; a++) {
        let s = t.pendingSlices[a], o = Math.max(r, s.start), c = Math.min(n, s.start + s.bytes.length);
        o < c && s.bytes.set(e.subarray(o - r, c - r), o - s.start);
        for (let l = 0; l < s.holes.length; l++) {
          let u = s.holes[l];
          r <= u.start && n > u.start && (u.start = n), u.end <= u.start && (s.holes.splice(l, 1), l--);
        }
        s.holes.length === 0 && (s.resolve(s.bytes), t.pendingSlices.splice(a, 1), a--);
      }
      for (let a = 0; a < this.workers.length; a++) {
        let s = this.workers[a];
        t === s || s.running || ls(r, n, s.currentPos, s.targetPos) && (this.workers.splice(a, 1), this.options.onIdleWorkerRemoved?.(s), a--);
      }
    }
    supplyFileSize(t) {
      b(this.fileSize === null), this.fileSize = t;
      for (let e of this.workers) {
        e.targetPos = Math.min(e.targetPos, t), e.strictTarget = true;
        for (let r = 0; r < e.pendingSlices.length; r++) {
          let n = e.pendingSlices[r];
          for (let a of n.holes) if (a.end > t) {
            n.resolve(null), e.pendingSlices.splice(r, 1), r--;
            break;
          }
        }
      }
      for (let e = 0; e < this.queuedReads.length; e++) {
        let r = this.queuedReads[e];
        for (let n = 0; n < r.pendingSlices.length; n++) {
          let a = r.pendingSlices[n];
          a.start + a.bytes.length > t && (a.resolve(null), r.pendingSlices.splice(n, 1), n--);
        }
        r.hole.start >= t ? (this.queuedReads.splice(e, 1), e--) : (r.hole.end = Math.min(r.hole.end, t), r.strictTarget = true);
      }
    }
    signalWorkerStoppedRunning(t) {
      t.running = false, t.aborted || (t.pendingSlices.length = 0);
    }
    onWorkerFinished(t) {
      let e = this.workers.indexOf(t);
      b(e !== -1), t.running = false, this.workers.splice(e, 1), this.options.onIdleWorkerRemoved?.(t), this.fileSize === null && this.supplyFileSize(t.currentPos);
      for (let r of t.pendingSlices) r.start + r.bytes.length > t.currentPos && r.resolve(null);
    }
    insertIntoCache(t) {
      if (this.options.maxCacheSize === 0) return;
      let e = j(this.cache, t.start, (r) => r.start) + 1;
      if (e > 0) {
        let r = this.cache[e - 1];
        if (r.end >= t.end) return;
        if (r.end > t.start) {
          let n = new Uint8Array(t.end - r.start);
          n.set(r.bytes, 0), n.set(t.bytes, t.start - r.start), this.currentCacheSize += t.end - r.end, r.bytes = n, r.view = N(n), r.end = t.end, e--, t = r;
        } else this.cache.splice(e, 0, t), this.currentCacheSize += t.bytes.length;
      } else this.cache.splice(e, 0, t), this.currentCacheSize += t.bytes.length;
      for (let r = e + 1; r < this.cache.length; r++) {
        let n = this.cache[r];
        if (t.end <= n.start) break;
        if (t.end >= n.end) {
          this.cache.splice(r, 1), this.currentCacheSize -= n.bytes.length, r--;
          continue;
        }
        let a = new Uint8Array(n.end - t.start);
        a.set(t.bytes, 0), a.set(n.bytes, n.start - t.start), this.currentCacheSize -= t.end - n.start, t.bytes = a, t.view = N(a), t.end = n.end, this.cache.splice(r, 1);
        break;
      }
      for (; this.currentCacheSize > this.options.maxCacheSize; ) {
        let r = 0, n = this.cache[0];
        for (let a = 1; a < this.cache.length; a++) {
          let s = this.cache[a];
          s.age < n.age && (r = a, n = s);
        }
        if (this.currentCacheSize - n.bytes.length <= this.options.maxCacheSize) break;
        this.cache.splice(r, 1), this.currentCacheSize -= n.bytes.length;
      }
    }
    dispose() {
      for (let t of this.workers) {
        for (let e of t.pendingSlices) e.reject(new be());
        t.pendingSlices.length = 0, t.aborted = true, t.running || this.options.onIdleWorkerRemoved?.(t);
      }
      for (let t of this.queuedReads) for (let e of t.pendingSlices) e.reject(new be());
      this.workers.length = 0, this.cache.length = 0, this.queuedReads.length = 0, this.disposed = true;
    }
  };
  var Go = class extends $e {
    constructor(e, r, n) {
      super();
      this._ref = null;
      this._removeReadListener = null;
      if (e._disposed) throw new Error("Cannot create a slice of a disposed source.");
      this._baseSource = e, this._offset = r, this._length = n ?? null;
    }
    _getFileSize() {
      if (this._length !== null) return this._length;
      let e = this._baseSource._getFileSize();
      return e == null ? e : Math.max(e - this._offset, 0);
    }
    _read(e, r, n, a) {
      if (this._length !== null && r > this._length) return null;
      let s = this._baseSource._getFileSize(), o = typeof s == "number" && this._offset + r > s ? null : this._baseSource._read(this._offset + e, this._offset + r, this._offset + n, this._offset + Math.min(a, this._length ?? 1 / 0)), c = (l) => {
        if (!l) {
          if (this._length !== null) {
            let u = this._offset + this._length;
            throw new Error(`Underlying data too short, expected a length of at least ${u} bytes.`);
          }
          return null;
        }
        return l.offset -= this._offset, l;
      };
      return R(o) ? o.then(c) : c(o);
    }
    _dispose() {
      this._ref?.free(), this._removeReadListener?.();
    }
    ref() {
      return this._ref || (this._ref = this._baseSource.ref(), this._removeReadListener = this._baseSource.on("read", ({ start: e, end: r }) => {
        let n = Math.max(e - this._offset, 0), a = Math.min(r - this._offset, this._length ?? 1 / 0);
        n < a && this._dispatchRead(n, a);
      })), super.ref();
    }
  };
  var hg = /^0[xX][0-9a-fA-F]+$/;
  var gg = /^data:.*;base64,/i;
  var _f = 1e9;
  var Ua = class extends Ho {
    constructor(e, r, n, a) {
      super(e.input, r, n);
      this.segments = [];
      this.nextLines = null;
      this.currentUpdateSegmentsPromise = null;
      this.streamHasEnded = false;
      this.neverRemovesSegments = false;
      this.lastSegmentUpdateTime = -1 / 0;
      this.refreshInterval = 5;
      this.segmentTimestampOffsetPromise = null;
      this.rootPath = r, this.demuxer = e, this.nextLines = a;
    }
    runUpdateSegments() {
      return this.currentUpdateSegmentsPromise ??= (async () => {
        try {
          let e = this.getRemainingWaitTimeMs();
          e > 0 && await Or(e), this.lastSegmentUpdateTime = performance.now(), await this.updateSegments();
        } finally {
          this.currentUpdateSegmentsPromise = null;
        }
      })();
    }
    getRemainingWaitTimeMs() {
      let e = performance.now() - this.lastSegmentUpdateTime, r = Math.max(0, 1e3 * this.refreshInterval - e);
      return r <= 50 ? 0 : r;
    }
    async updateSegments() {
      let e = this.nextLines;
      if (this.nextLines = null, !e) {
        var S = [];
        try {
          let E = pt(S, await this.demuxer.input._getSourceUncached({ path: this.rootPath, isRoot: false }));
          let I = new Ci(E.source);
          let x = I.requestSliceRange(0, 0, 64);
          R(x) && (x = await x);
          if (x && !ge.decode(U(x, x.length)).trimStart().startsWith("#EXTM3U")) throw new Error("Invalid M3U8 file; expected first line to be #EXTM3U.");
          let P = await I.requestEntireFile();
          b(P);
          e = Qo(P, P.length, { ignore: Lo });
          E.source instanceof ot && (this.rootPath = E.source.rootPath);
        } catch (w) {
          var A = w, C = true;
        } finally {
          ht(S, A, C);
        }
      }
      let r = this.input._formatOptions.hls?.offsetTimestampsByDateTime !== false && (this.segments.length === 0 || this.segments[0].unixEpochTimestamp === this.segments[0].timestamp), n = new Un(this.rootPath, this.demuxer.hasMasterPlaylist ? this.demuxer.masterPlaylistVariables : null), a = false, s = 0, o = null, c = null, l = null, u = 0, d = 0, m = null, f = null, p = null, g = null, h = null, y = J(this.segments) ?? null, k = (E) => {
        let I = E.indexOf("@"), x = Number(I === -1 ? E : E.slice(0, I));
        if (!Number.isInteger(x) || x < 0) throw new Error(`Invalid #EXT-X-BYTERANGE length '${E}'.`);
        let P = null;
        if (I !== -1 && (P = Number(E.slice(I + 1)), !Number.isInteger(P) || P < 0)) throw new Error(`Invalid #EXT-X-BYTERANGE offset '${E}'.`);
        return { length: x, offset: P };
      }, T = (E) => {
        if (u = E, y && (b(y.sequenceNumber !== null), y.sequenceNumber < E)) {
          let I = (E - y.sequenceNumber) * y.duration;
          s = y.timestamp + I, m = y.firstSegment ?? y, f = y.initSegment, h = y.lastProgramDateTimeSeconds, o = y.unixEpochTimestamp !== null ? y.unixEpochTimestamp + I : null, y = null;
        }
      };
      for (let E = 0; E < e.length; E++) {
        let I = e[E];
        if (!a) {
          if (I !== "#EXTM3U") throw new Error("Invalid M3U8 file; expected first line to be #EXTM3U.");
          a = true;
          continue;
        }
        if (!I.startsWith("#")) {
          if (!y) {
            if (c === null) throw new Error("Invalid M3U8 file; a segment must be preceded by an #EXTINF tag.");
            let x = l;
            if (x && x.method === "AES-128" && !x.iv) {
              let F = new Uint8Array(jt), D = N(F);
              D.setUint32(8, Math.floor(u / 2 ** 32)), D.setUint32(12, u), x = { ...x, iv: F };
            }
            let v = { path: Ie(this.rootPath, n.substitute(I)), offset: g?.offset ?? 0, length: g?.length ?? null };
            m && m.discontinuityNumber !== d && (m = null);
            let _ = { index: this.segments.length, timestamp: s, unixEpochTimestamp: o, discontinuityNumber: d, firstSegment: m, sequenceNumber: u, location: v, duration: c, encryption: x, initSegment: f, lastProgramDateTimeSeconds: h };
            m ??= _, s += c, o !== null && (o += c), this.segments.push(_);
          }
          c = null, g === null ? p = null : g = null, T(u + 1);
        }
        if (I.startsWith(Fa)) {
          if (y) continue;
          let x = I.slice(Fa.length), P = x.indexOf(","), v = P === -1 ? x : x.slice(0, P), _ = Number(v);
          if (!Number.isFinite(_) || _ < 0 || _ > _f) throw new Error(`Invalid #EXTINF tag duration '${v}'.`);
          c = _;
        } else if (I.startsWith(zn)) n.define(I.slice(zn.length));
        else if (I.startsWith(Kl)) {
          let x = new Sr(I.slice(Kl.length), n), P = x.get("uri");
          if (!P) throw new Error("Invalid #EXT-X-MAP tag; missing URI attribute.");
          let v = x.get("byterange"), _ = null;
          if (v !== null && (_ = k(v)), _ && _.offset === null) throw new Error("Invalid #EXT-X-MAP tag; BYTERANGE attribute must have a specified offset.");
          if (!y) {
            let D = { path: Ie(this.rootPath, P), offset: _?.offset ?? 0, length: _?.length ?? null };
            if (l?.method === "AES-128" && !l.iv) throw new Error("IV attribute must be set on #EXT-X-KEY tag preceding the #EXT-X-MAP tag.");
            f = { index: -1, timestamp: s, unixEpochTimestamp: o, discontinuityNumber: d, firstSegment: null, sequenceNumber: null, location: D, duration: 0, encryption: l, initSegment: null, lastProgramDateTimeSeconds: h };
          }
        } else if (I.startsWith(Gl)) {
          let x = new Sr(I.slice(Gl.length), n), P = x.get("method");
          if (P === "NONE") l = null;
          else if (P === "AES-128") {
            let v = x.get("uri");
            if (!v) throw new Error("Invalid #EXT-X-KEY: AES-128 requires a URI attribute.");
            let _ = null, F = x.get("iv");
            if (F) {
              if (!hg.test(F)) throw new Error(`Unsupported IV format '${F}'.`);
              let L = F.slice(2);
              L = L.padStart(2 * jt, "0"), L = L.slice(-2 * jt), _ = new Uint8Array(jt);
              for (let z = 0; z < jt; z++) {
                let $ = 2 * z;
                _[z] = parseInt(L.slice($, $ + 2), 16);
              }
            }
            let D = x.get("keyformat") ?? "identity";
            if (D !== "identity") throw new Error("For AES-128 encryption, only the 'identity' KEYFORMAT is currently supported. If you think other formats should be supported, please raise an issue.");
            l = { method: "AES-128", keyUri: Ie(this.rootPath, v), iv: _, keyFormat: D };
          } else if (P === "SAMPLE-AES" || P === "SAMPLE-AES-CTR") {
            let v = x.get("uri");
            if (!v) throw new Error(`Invalid #EXT-X-KEY: ${P} requires a URI attribute.`);
            if ((x.get("keyformat") ?? "identity") === "identity") throw new Error("For SAMPLE-AES and SAMPLE-AES-CTR encryption, the 'identity' KEYFORMAT is not supported. If you think this format should be supported, please raise an issue.");
            let F = null;
            if (gg.test(v)) {
              let D = v.indexOf(","), L = Oi(v.slice(D + 1));
              if (L.length >= 8 && L[4] === 112 && L[5] === 115 && L[6] === 115 && L[7] === 104) {
                let z = N(L).getUint32(0);
                F = io(L.subarray(8, Math.min(z, L.length)));
              }
            }
            l = { method: P, psshBox: F };
          } else throw new Error(`Unsupported encryption method '${P}'. If you think this method should be supported, please raise an issue.`);
        } else if (I.startsWith(Ql)) {
          let x = I.slice(Ql.length), P = Number(x);
          if (!Number.isSafeInteger(P) || P < 0) throw new Error(`Invalid EXT-X-MEDIA-SEQUENCE value '${x}'.`);
          T(P);
        } else if (I.startsWith(jl)) {
          let x = k(I.slice(jl.length));
          if (x.offset === null) {
            if (p === null) throw new Error("Invalid M3U8 file; #EXT-X-BYTERANGE without offset requires a previous byte range.");
            x.offset = p;
          }
          g = x, p = x.offset + x.length;
        } else if (I.startsWith(Xl)) {
          if (y) continue;
          let x = I.slice(Xl.length), P = Date.parse(x);
          if (!Number.isFinite(P)) continue;
          let v = P / 1e3;
          if (h === v) continue;
          if (h === null && this.segments.length > 0) {
            let _ = v - s;
            for (let F of this.segments) F.unixEpochTimestamp = F.timestamp + _, r && (F.timestamp = F.unixEpochTimestamp);
          }
          h = v, o = v, r && (s = v);
        } else if (I === wf) m = null, d++;
        else if (I.startsWith($l)) {
          let x = I.slice($l.length), P = Number(x);
          if (!Number.isSafeInteger(P) || P < 0) throw new Error(`Invalid EXT-X-DISCONTINUITY-SEQUENCE value '${x}'.`);
          d = P;
        } else if (I.startsWith(Yl)) {
          let x = I.slice(Yl.length), P = Number(x);
          if (!Number.isFinite(P) || P < 0 || P > _f) throw new Error(`Invalid EXT-X-TARGETDURATION value '${x}'.`);
          this.refreshInterval = ne(P, 0.5, 3600);
        } else if (I === Af) this.hasOnlyKeyPackets = true;
        else if (I === Sf) {
          this.streamHasEnded = true;
          break;
        } else if (I.startsWith(Zl)) {
          let x = I.slice(Zl.length).toLowerCase();
          x === "vod" && (this.streamHasEnded = true), (x === "vod" || x === "event") && (this.neverRemovesSegments = true);
        }
      }
      if (!a) throw new Error("Invalid M3U8 file; no #EXTM3U header.");
    }
    async getFirstSegment() {
      return this.segments.length === 0 && !this.streamHasEnded && await this.runUpdateSegments(), this.segments[0] ?? null;
    }
    async getSegmentAt(e, r) {
      this.segments.length === 0 && !this.streamHasEnded && !(r.skipLiveWait && this.getRemainingWaitTimeMs() > 0) && await this.runUpdateSegments();
      let n = e - (this.learnedSegmentTimestampOffset ?? 0), a = !!r.skipLiveWait && this.getRemainingWaitTimeMs() > 0;
      for (; ; ) {
        let s = j(this.segments, n, (c) => c.timestamp);
        if (s === -1) return null;
        if (s < this.segments.length - 1 || this.streamHasEnded || a) return this.segments[s];
        let o = this.segments[s];
        if (n < o.timestamp + o.duration) return o;
        await this.runUpdateSegments(), r.skipLiveWait && (a = true);
      }
    }
    async getNextSegment(e, r) {
      let n = e.index;
      b(n !== -1);
      let a = n + 1, s = !!r.skipLiveWait && this.getRemainingWaitTimeMs() > 0;
      for (; ; ) {
        if (a < this.segments.length) return this.segments[a];
        if (this.streamHasEnded || s) return null;
        await this.runUpdateSegments(), r.skipLiveWait && (s = true);
      }
    }
    async getPreviousSegment(e) {
      let r = e.index;
      return b(r !== -1), this.segments[r - 1] ?? null;
    }
    getInputForSegment(e) {
      let r = e, n = this.inputCache.find((l) => l.segment === r);
      if (n) return n.age = this.nextInputCacheAge++, n.input;
      let a = null;
      (r.initSegment || r.firstSegment) && (a = this.getInputForSegment(r.initSegment ?? r.firstSegment));
      let s = { ...this.input._formatOptions, isobmff: { ...this.input._formatOptions.isobmff, resolveKeyId: this.input._formatOptions.isobmff?.resolveKeyId && ((l) => {
        if (!r.encryption || !(r.encryption.method === "SAMPLE-AES" || r.encryption.method === "SAMPLE-AES-CTR") || !r.encryption.psshBox) return this.input._formatOptions.isobmff.resolveKeyId(l);
        let u = l.psshBoxes, { psshBox: d } = r.encryption;
        return (d.keyIds === null || d.keyIds.includes(l.keyId)) && !u.some((m) => no(m, d)) && (u = [...u, d]), this.input._formatOptions.isobmff.resolveKeyId({ ...l, psshBoxes: u });
      }) } }, o = new Xi({ source: new Oa(r.location.path, async (l) => {
        b(l.isRoot);
        let u = { ...l, isRoot: false }, d, m = r.location.offset > 0 || r.location.length !== null;
        if (!r.encryption || r.encryption.method === "SAMPLE-AES" || r.encryption.method === "SAMPLE-AES-CTR") {
          if (d = await this.input._getSourceCached(u), m) {
            let p = d.source.slice(r.location.offset, r.location.length ?? void 0).ref();
            d.free(), d = p;
          }
        } else if (r.encryption.method === "AES-128") {
          let f = r.encryption;
          b(f.iv);
          let p = await this.input._getSourceCached(u);
          if (m) {
            let k = p.source.slice(r.location.offset, r.location.length ?? void 0).ref();
            p.free(), p = k;
          }
          let g = new Ci(p.source), h = Um(g, async () => {
            var w = [];
            try {
              let y = pt(w, await this.input._getSourceCached({ path: f.keyUri, isRoot: false }, Rf));
              let k = new Ci(y.source);
              let T = await k.requestSlice(0, jt);
              if (!T) throw new Error("Invalid AES-128 key; expected at least 16 bytes of data.");
              let S = U(T, jt);
              return { key: S, iv: f.iv };
            } catch (A) {
              var C = A, E = true;
            } finally {
              ht(w, C, E);
            }
          }, () => {
            p.free();
          });
          d = new Nn(h).ref();
        } else b(false);
        return d;
      }), formats: this.input._formats.filter((l) => !(l instanceof Ln)), initInput: a ?? void 0, formatOptions: s });
      if (o._onFormatDetermined = (l) => {
        if ((r.encryption?.method === "SAMPLE-AES" || r.encryption?.method === "SAMPLE-AES-CTR") && !l._isIsobmff) throw new Error("The SAMPLE-AES and SAMPLE-AES-CTR encryption methods are currently only supported for ISOBMFF files.");
      }, this.inputCache.push({ segment: r, input: o, age: this.nextInputCacheAge++ }), this.inputCache.length > 4) {
        let l = ai(this.inputCache, (u) => u.age);
        b(l !== -1), this.inputCache.splice(l, 1);
      }
      return o;
    }
    async getLiveRefreshInterval() {
      return !this.streamHasEnded && this.getRemainingWaitTimeMs() === 0 && await this.runUpdateSegments(), this.streamHasEnded ? null : this.refreshInterval;
    }
    getMediaOffsetForDiscontinuity(e) {
      return this.demuxer.getMediaOffsetForDiscontinuity(e);
    }
    getFirstSegmentTimestampOffset() {
      return this.segmentTimestampOffsetPromise ??= (async () => {
        let e = await this.getFirstSegment();
        b(e);
        let r = this.demuxer.getReferenceSegmentedInput();
        if (this === r) return 0;
        let n = await r.getFirstSegment();
        if (n && (this.listsAllSegments() && r.listsAllSegments() || e.unixEpochTimestamp === e.timestamp && n.unixEpochTimestamp === n.timestamp)) return 0;
        let a = this.getInputForSegment(e);
        if (await this.getRawTimestampOffset(a) === null) return 0;
        let s = await Ba(a);
        if (s === null) throw new Error("The playlist's first segment contains no media.");
        let o = await this.getMediaOffset(e, a), c = s + o - e.timestamp;
        return this.learnedSegmentTimestampOffset ??= c, c;
      })();
    }
    listsAllSegments() {
      return this.segments[0].sequenceNumber === 0 || this.neverRemovesSegments;
    }
    async getRawTimestampOffset(e) {
      if ((await e.getFormat()).supportsTimestampedMediaData) return 0;
      let a = (await e.getMetadataTags()).raw?.PRIV;
      for (let s of Ft(a)) {
        if (!(s instanceof Uint8Array) || s.length !== zt.length + 1 + 8 || ge.decode(s.subarray(0, zt.length)) !== zt || s[zt.length] !== 0) continue;
        let o = N(s), c = o.getUint32(zt.length + 1), l = o.getUint32(zt.length + 5);
        if (c > 1) continue;
        let u = 2 ** 32 * c + l;
        return Uo(u, Vo(u)) / Ve - await e.getFirstTimestamp();
      }
      return null;
    }
    getTimestampWrapPeriod() {
      return Vn / Ve;
    }
  };
  var bg = 256;
  var yg = 256;
  var Xo = class extends _e {
    constructor(e) {
      super(e);
      this.metadataPromise = null;
      this.trackBackings = null;
      this.internalTracks = null;
      this.segmentedInputs = [];
      this.hasMasterPlaylist = true;
      this.masterPlaylistVariables = null;
      this.mediaOffsets = /* @__PURE__ */ new Map();
    }
    readMetadata() {
      return this.metadataPromise ??= (async () => {
        b(this.input._rootSource instanceof ot);
        let e = await this.input._reader.requestEntireFile();
        b(e);
        let r = Qo(e, e.length, { ignore: Lo }), { rootPath: n } = this.input._rootSource, a = new Un(n, null), s = [], o = [];
        for (let d = 1; d < r.length; d++) {
          let m = r[d];
          if (m.startsWith(zn)) a.define(m.slice(zn.length));
          else if (m.startsWith(Hl)) {
            let f = d, p = r[++d];
            if (p === void 0) throw new Error("Incorrect M3U8 file; a line must follow the #EXT-X-STREAM-INF tag.");
            p = a.substitute(p);
            let g = Ie(n, p), h = new Sr(m.slice(Hl.length), a);
            if (h.getAsNumber("bandwidth") === null) throw new Error("Invalid M3U8 file; #EXT-X-STREAM-INF tag requires a BANDWIDTH attribute with a valid numerical value.");
            s.push({ fullPath: g, attributes: h, lineNumber: f, hasOnlyKeyPackets: false });
          } else if (m.startsWith(Wl)) {
            let f = new Sr(m.slice(Wl.length), a), p = f.get("uri");
            if (p === null) throw new Error("Invalid M3U8 file; #EXT-X-I-FRAME-STREAM-INF tag requires a URI attribute.");
            if (f.getAsNumber("bandwidth") === null) throw new Error("Invalid M3U8 file; #EXT-X-I-FRAME-STREAM-INF tag requires a BANDWIDTH attribute with a valid numerical value.");
            let h = Ie(n, p);
            s.push({ fullPath: h, attributes: f, lineNumber: d, hasOnlyKeyPackets: true });
          } else if (m.startsWith(ql)) {
            let f = new Sr(m.slice(ql.length), a);
            if (f.get("type") === null) throw new Error("Invalid M3U8 file; #EXT-X-MEDIA tag requires a TYPE attribute.");
            if (f.get("group-id") === null) throw new Error("Invalid M3U8 file; #EXT-X-MEDIA tag requires a GROUP-ID attribute.");
            let h = null, y = f.get("uri");
            y !== null && (h = Ie(n, y)), o.push({ fullPath: h, attributes: f, lineNumber: d });
          } else if (m.startsWith(Fa)) {
            let f = new Ua(this, n, null, r);
            this.segmentedInputs = [f], this.hasMasterPlaylist = false, this.trackBackings = await f.getTrackBackings();
            return;
          }
        }
        if (s.length > bg || o.length > yg) throw new Error("Unsupported M3U8 file; too many variant streams or media tags.");
        this.masterPlaylistVariables = a;
        let c = await Promise.all(s.map(async (d, m) => {
          let f = [], p = d.attributes.get("codecs"), g;
          if (p) g = p.split(",").map((x) => x.trim());
          else {
            let P = await this.getSegmentedInputForPath(d.fullPath).getTrackBackings(), v = await Promise.all(P.map(async (_) => ({ track: _, codec: await _.getCodec() })));
            g = await Promise.all(v.filter((_) => _.codec !== null).map((_) => _.track.getDecoderConfig().then((F) => F.codec)));
          }
          let h = d.attributes.get("video"), y = d.attributes.get("audio"), k = g.some((x) => ue.includes(at(x))), T = g.some((x) => he.includes(at(x)));
          if (h !== null && !k) {
            let x = o.find((P) => {
              let v = P.attributes.get("group-id"), _ = P.attributes.get("type");
              return v === h && _.toLowerCase() === "video";
            });
            e: if (x) {
              let P = x.attributes.get("uri");
              if (P === null) break e;
              let v = Ie(n, P), D = (await this.getSegmentedInputForPath(v).getTrackBackings()).find((z) => z.getType() === "video");
              if (!D || await D.getCodec() === null) break e;
              let L = await D.getDecoderConfig().then((z) => z?.codec ?? null);
              b(L !== null), g.push(L);
            }
          }
          if (y !== null && !T) {
            let x = o.find((P) => {
              let v = P.attributes.get("group-id"), _ = P.attributes.get("type");
              return v === y && _.toLowerCase() === "audio";
            });
            e: if (x) {
              let P = x.attributes.get("uri");
              if (P === null) break e;
              let v = Ie(n, P), D = (await this.getSegmentedInputForPath(v).getTrackBackings()).find((z) => z.getType() === "audio");
              if (!D || await D.getCodec() === null) break e;
              let L = await D.getDecoderConfig().then((z) => z?.codec ?? null);
              b(L !== null), g.push(L);
            }
          }
          g = [...new Set(g)];
          let S = d.attributes.getAsNumber("bandwidth");
          b(S !== null);
          let w = d.attributes.getAsNumber("average-bandwidth"), A = d.attributes.get("name"), C = async (x, P, v) => {
            let _ = new Set(x.map(($) => at($)));
            if (_.size === 1) {
              let [$] = _;
              return b($), { codec: $, fullCodecString: x.length === 1 ? x[0] : null };
            }
            let D = (await this.getSegmentedInputForPath(P).getTrackBackings()).filter(($) => $.getType() === v);
            if (D.length !== 1) throw new Error(`Unsupported M3U8 file; a variant stream lists several ${v} codecs, but its media doesn't contain exactly one ${v} track.`);
            let L = await D[0].getCodec();
            if (L === null) return null;
            let z = await D[0].getDecoderConfig();
            return b(z), { codec: L, fullCodecString: z.codec };
          }, E = g.filter((x) => ue.includes(at(x))), I = g.filter((x) => he.includes(at(x)));
          for (let x of g) if (x === E[0]) {
            let P = o.filter((v) => v.attributes.get("group-id") === h && v.attributes.get("type").toLowerCase() === "video");
            if (P.length === 0) {
              let v = d.attributes.get("resolution"), _ = null, F = null;
              if (v) {
                let L = v.match(/^(\d+)x(\d+)$/);
                L && (_ = Number(L[1]), F = Number(L[2]));
              }
              let D = await C(E, d.fullPath, "video");
              D && f.push({ demuxer: this, backingTrack: null, default: true, autoselect: true, languageCode: ce, lineNumber: d.lineNumber, fullPath: d.fullPath, codec: D.codec, fullCodecString: D.fullCodecString, pairingMask: 1n << BigInt(m), peakBitrate: S, averageBitrate: w, name: A, hasOnlyKeyPackets: d.hasOnlyKeyPackets, info: { type: "video", width: _, height: F } });
            } else {
              let v = await Promise.all(P.map((_) => C(E, _.fullPath ?? d.fullPath, "video")));
              for (let _ = 0; _ < P.length; _++) {
                let F = P[_], D = v[_];
                if (!D) continue;
                let L = F.attributes.get("resolution") ?? d.attributes.get("resolution"), z = null, $ = null;
                if (L) {
                  let fe = L.match(/^(\d+)x(\d+)$/);
                  fe && (z = Number(fe[1]), $ = Number(fe[2]));
                }
                f.push({ demuxer: this, backingTrack: null, default: jo(F.attributes), autoselect: jo(F.attributes) || Mf(F.attributes), languageCode: Ff(F.attributes.get("language")), lineNumber: F.lineNumber, fullPath: F.fullPath ?? d.fullPath, codec: D.codec, fullCodecString: D.fullCodecString, pairingMask: 1n << BigInt(m), peakBitrate: F.fullPath === null ? S : null, averageBitrate: F.fullPath === null ? w : null, name: F.attributes.get("name"), hasOnlyKeyPackets: d.hasOnlyKeyPackets, info: { type: "video", width: z, height: $ } });
              }
            }
          } else if (x === I[0]) {
            let P = o.filter((v) => v.attributes.get("group-id") === y && v.attributes.get("type").toLowerCase() === "audio");
            if (P.length === 0) {
              let v = await C(I, d.fullPath, "audio");
              if (v) {
                let _ = d.attributes.get("channels");
                f.push({ demuxer: this, backingTrack: null, default: true, autoselect: true, languageCode: ce, lineNumber: d.lineNumber, fullPath: d.fullPath, codec: v.codec, fullCodecString: v.fullCodecString, pairingMask: 1n << BigInt(m), peakBitrate: S, averageBitrate: w, name: A, hasOnlyKeyPackets: d.hasOnlyKeyPackets, info: { type: "audio", numberOfChannels: Bf(_) } });
              }
            } else {
              let v = await Promise.all(P.map((_) => C(I, _.fullPath ?? d.fullPath, "audio")));
              for (let _ = 0; _ < P.length; _++) {
                let F = P[_], D = v[_];
                if (!D) continue;
                let L = F.attributes.get("channels") ?? d.attributes.get("channels");
                f.push({ demuxer: this, backingTrack: null, default: jo(F.attributes), autoselect: jo(F.attributes) || Mf(F.attributes), languageCode: Ff(F.attributes.get("language")), lineNumber: F.lineNumber, fullPath: F.fullPath ?? d.fullPath, codec: D.codec, fullCodecString: D.fullCodecString, pairingMask: 1n << BigInt(m), peakBitrate: F.fullPath === null ? S : null, averageBitrate: F.fullPath === null ? w : null, name: F.attributes.get("name"), hasOnlyKeyPackets: d.hasOnlyKeyPackets, info: { type: "audio", numberOfChannels: Bf(L) } });
              }
            }
          }
          return f;
        })), l = [], u = (d) => {
          let m = l.find((f) => f.fullPath === d.fullPath && f.info.type === d.info.type);
          m ? (m.pairingMask |= d.pairingMask, m.default ||= d.default, m.autoselect ||= d.autoselect, m.lineNumber = Math.min(m.lineNumber, d.lineNumber), d.peakBitrate !== null && (m.peakBitrate = Math.max(m.peakBitrate ?? -1 / 0, d.peakBitrate)), d.averageBitrate !== null && (m.averageBitrate = Math.max(m.averageBitrate ?? -1 / 0, d.averageBitrate)), m.languageCode === ce && (m.languageCode = d.languageCode)) : l.push(d);
        };
        for (let d of c) for (let m of d) u(m);
        l.sort((d, m) => d.lineNumber - m.lineNumber), this.trackBackings = [];
        for (let d of l) d.info.type === "video" ? this.trackBackings.push(new Yo(d)) : this.trackBackings.push(new Zo(d));
        this.internalTracks = l;
      })();
    }
    async getTrackBackings() {
      return await this.readMetadata(), b(this.trackBackings), this.trackBackings;
    }
    getMediaOffsetForDiscontinuity(e) {
      let r = this.mediaOffsets.get(e);
      return r || (r = (async () => {
        let n = this.getReferenceSegmentedInput(), a = await n.getFirstSegment();
        for (; a && a.discontinuityNumber < e; ) a = await n.getNextSegment(a, {});
        if (!a || a.discontinuityNumber !== e) throw new Error(`The reference playlist contains no segment in discontinuity ${e}, so the discontinuity can't be synchronized across tracks. If you think this is a bug, please raise an issue and include the playlist.`);
        let s = n.getInputForSegment(a), o = await n.getRawTimestampOffset(s) ?? 0, c = await Ba(s);
        if (c === null) throw new Error("The reference playlist's segment contains no media.");
        return a.timestamp - (o + c);
      })(), this.mediaOffsets.set(e, r), r);
    }
    getReferenceSegmentedInput() {
      if (!this.hasMasterPlaylist) return this.segmentedInputs[0];
      b(this.internalTracks);
      let e = this.internalTracks.filter((o) => !o.hasOnlyKeyPackets), r = e.length > 0 ? e : this.internalTracks, n = r.filter((o) => o.info.type === "video"), a = n.length > 0 ? n : r, s = ai(a, (o) => o.peakBitrate ?? 1 / 0);
      return b(s !== -1), this.getSegmentedInputForPath(a[s].fullPath);
    }
    getSegmentedInputForPath(e) {
      let r = this.segmentedInputs.find((a) => a.path === e);
      if (r) return r;
      let n = null;
      return this.internalTracks && (n = this.internalTracks.filter((s) => s.fullPath === e).map((s) => ({ type: s.info.type }))), r = new Ua(this, e, n, null), this.segmentedInputs.push(r), r;
    }
    async getMetadataTags() {
      return {};
    }
    async getMimeType() {
      return Ar;
    }
    dispose() {
      if (this.segmentedInputs) {
        for (let e of this.segmentedInputs) e.dispose();
        this.segmentedInputs.length = 0;
      }
    }
  };
  var $o = class {
    constructor(t) {
      this.internalTrack = t;
      this.hydrationPromise = null;
    }
    hydrate() {
      return this.hydrationPromise ??= (async () => {
        let t = this.internalTrack.demuxer.getSegmentedInputForPath(this.internalTrack.fullPath), e = null, n = (await t.getTrackBackings()).filter((a) => a.getType() === this.getType());
        if (n.length === 1) e = n[0];
        else if (this instanceof Yo) {
          for (let a of n) if (await a.getCodec() === this.getCodec()) {
            e = a;
            break;
          }
        } else {
          b(this instanceof Zo);
          for (let a of n) if (await a.getCodec() === this.getCodec()) {
            e = a;
            break;
          }
        }
        if (!e) throw new Error("Could not find matching track in underlying media data.");
        this.internalTrack.backingTrack = e;
      })();
    }
    delegate(t) {
      return this.internalTrack.backingTrack ? t() : this.hydrate().then(t);
    }
    getCodec() {
      throw new Error("Not implemented on base class.");
    }
    getDisposition() {
      return { ...De, default: this.internalTrack.autoselect, primary: this.internalTrack.default };
    }
    getPairingMask() {
      return this.internalTrack.pairingMask;
    }
    getInternalCodecId() {
      return null;
    }
    getLanguageCode() {
      return this.internalTrack.languageCode;
    }
    getName() {
      return this.internalTrack.name;
    }
    getNumber() {
      b(this.internalTrack.demuxer.internalTracks);
      let t = this.internalTrack.info.type, e = 0;
      for (let r of this.internalTrack.demuxer.internalTracks) if (r.info.type === t && e++, r === this.internalTrack) break;
      return e;
    }
    getTimeResolution() {
      return this.delegate(() => this.internalTrack.backingTrack.getTimeResolution());
    }
    isRelativeToUnixEpoch() {
      return this.delegate(() => this.internalTrack.backingTrack.isRelativeToUnixEpoch());
    }
    getUnixTimeForTimestamp(t) {
      return this.delegate(() => this.internalTrack.backingTrack.getUnixTimeForTimestamp(t));
    }
    getBitrate() {
      return this.internalTrack.peakBitrate;
    }
    getAverageBitrate() {
      return this.internalTrack.averageBitrate;
    }
    async getDurationFromMetadata(t) {
      return await this.hydrate(), this.internalTrack.backingTrack.getDurationFromMetadata(t);
    }
    async getLiveRefreshInterval() {
      return await this.hydrate(), this.internalTrack.backingTrack.getLiveRefreshInterval();
    }
    getHasOnlyKeyPackets() {
      return this.internalTrack.hasOnlyKeyPackets || null;
    }
    async getFirstPacket(t) {
      return await this.hydrate(), this.internalTrack.backingTrack.getFirstPacket(t);
    }
    async getPacket(t, e) {
      return await this.hydrate(), this.internalTrack.backingTrack.getPacket(t, e);
    }
    async getKeyPacket(t, e) {
      return await this.hydrate(), this.internalTrack.backingTrack.getKeyPacket(t, e);
    }
    async getNextPacket(t, e) {
      return await this.hydrate(), this.internalTrack.backingTrack.getNextPacket(t, e);
    }
    async getNextKeyPacket(t, e) {
      return await this.hydrate(), this.internalTrack.backingTrack.getNextKeyPacket(t, e);
    }
  };
  var Yo = class extends $o {
    constructor(t) {
      super(t);
    }
    get backingVideoTrack() {
      return this.internalTrack.backingTrack;
    }
    getType() {
      return "video";
    }
    getCodec() {
      return this.internalTrack.codec;
    }
    getCodedWidth() {
      return this.delegate(() => this.backingVideoTrack.getCodedWidth());
    }
    getCodedHeight() {
      return this.delegate(() => this.backingVideoTrack.getCodedHeight());
    }
    getSquarePixelWidth() {
      return this.delegate(() => this.backingVideoTrack.getSquarePixelWidth());
    }
    getSquarePixelHeight() {
      return this.delegate(() => this.backingVideoTrack.getSquarePixelHeight());
    }
    getMetadataDisplayWidth() {
      return this.backingVideoTrack ? null : this.internalTrack.info.width;
    }
    getMetadataDisplayHeight() {
      return this.backingVideoTrack ? null : this.internalTrack.info.height;
    }
    getTransformationMatrix() {
      return this.delegate(() => this.backingVideoTrack.getTransformationMatrix());
    }
    async getColorSpace() {
      return await this.hydrate(), this.backingVideoTrack.getColorSpace();
    }
    async canBeTransparent() {
      return await this.hydrate(), this.backingVideoTrack.canBeTransparent();
    }
    getMetadataCodecParameterString() {
      return this.backingVideoTrack ? null : this.internalTrack.fullCodecString;
    }
    async getDecoderConfig() {
      if (await this.hydrate(), await this.backingVideoTrack.getCodec() !== this.getCodec()) throw new Error("The codec in the playlist doesn't match the codec of the media data.");
      return this.backingVideoTrack.getDecoderConfig();
    }
  };
  var Zo = class extends $o {
    constructor(t) {
      super(t);
    }
    get backingAudioTrack() {
      return this.internalTrack.backingTrack;
    }
    getType() {
      return "audio";
    }
    getCodec() {
      return this.internalTrack.codec;
    }
    getNumberOfChannels() {
      return this.internalTrack.info.numberOfChannels !== null ? this.internalTrack.info.numberOfChannels : this.delegate(() => this.backingAudioTrack.getNumberOfChannels());
    }
    getSampleRate() {
      return this.delegate(() => this.backingAudioTrack.getSampleRate());
    }
    getMetadataCodecParameterString() {
      return this.backingAudioTrack ? null : this.internalTrack.fullCodecString;
    }
    async getDecoderConfig() {
      if (await this.hydrate(), await this.backingAudioTrack.getCodec() !== this.getCodec()) throw new Error("The codec in the playlist doesn't match the codec of the media data.");
      return this.backingAudioTrack.getDecoderConfig();
    }
  };
  var jo = (i12) => {
    let t = i12.get("default");
    if (t === null) return false;
    let e = t.toUpperCase();
    if (e === "YES") return true;
    if (e === "NO") return false;
    throw new Error(`Invalid M3U8 file; #EXT-X-MEDIA DEFAULT attribute must be YES or NO, got "${t}".`);
  };
  var Mf = (i12) => {
    let t = i12.get("autoselect");
    if (t === null) return false;
    let e = t.toUpperCase();
    if (e === "YES") return true;
    if (e === "NO") return false;
    throw new Error(`Invalid M3U8 file; #EXT-X-MEDIA AUTOSELECT attribute must be YES or NO, got "${t}".`);
  };
  var Ff = (i12) => {
    if (i12 === null) return ce;
    let t = i12.split("-")[0];
    return t || ce;
  };
  var Bf = (i12) => {
    if (i12 === null) return null;
    let [t, e] = i12.split("/");
    if (e !== void 0 && e !== "-") return null;
    let r = Number(t);
    return Number.isInteger(r) && r > 0 ? r : null;
  };
  var ct = class {
    constructor() {
      this._isIsobmff = false;
    }
  };
  var za = class extends ct {
    constructor() {
      super(...arguments);
      this._isIsobmff = true;
    }
    async _getMajorBrand(e) {
      let r = e._reader.requestSlice(0, 12);
      if (R(r) && (r = await r), !r) return null;
      let n = B(r), a = ae(r, 4);
      if (a !== "ftyp" && a !== "styp") return null;
      if (n === 1) {
        let s = e._reader.requestSlice(16, 4);
        return R(s) && (s = await s), s ? ae(s, 4) : null;
      }
      return ae(r, 4);
    }
    _createDemuxer(e) {
      return new oo(e);
    }
    get supportsTimestampedMediaData() {
      return true;
    }
  };
  var Jo = class extends za {
    async _getMatchPosition(t) {
      let e = await this._getMajorBrand(t);
      if (e !== null) return e !== "qt  " ? 0 : null;
      let r = 0;
      for (let n = 0; n < 10; n++) {
        let a = t._reader.requestSlice(r, 8);
        if (R(a) && (a = await a), !a) return null;
        let s = B(a), o = 8;
        if (s === 1) {
          let l = t._reader.requestSlice(r + 8, 8);
          if (R(l) && (l = await l), !l) return null;
          s = qe(l), o = 16;
        }
        if (s < o) return null;
        let c = ae(a, 4);
        if (c === "moof" || c === "sidx" || c === "moov" || c === "mdat") return 0;
        if (c === "emsg" || c === "prft" || c === "free" || c === "skip" || c === "wide") r += s;
        else return null;
      }
      return null;
    }
    get name() {
      return "MP4";
    }
    get mimeType() {
      return "video/mp4";
    }
  };
  var ec = class extends za {
    async _getMatchPosition(t) {
      return await this._getMajorBrand(t) === "qt  " ? 0 : null;
    }
    get name() {
      return "QuickTime File Format";
    }
    get mimeType() {
      return "video/quicktime";
    }
  };
  var Na = class extends ct {
    async isSupportedEBMLOfDocType(t, e) {
      let r = t._reader.requestSlice(0, $t);
      if (R(r) && (r = await r), !r) return false;
      let n = Cl(r);
      if (n === null || n < 1 || n > 8 || X(r, n) !== 440786851) return false;
      let s = El(r);
      if (typeof s != "number") return false;
      let o = t._reader.requestSlice(r.filePos, s);
      if (R(o) && (o = await o), !o) return false;
      let c = r.filePos;
      for (; o.filePos <= c + s - st; ) {
        let l = Vt(o);
        if (!l) break;
        let { id: u, size: d } = l, m = o.filePos;
        if (d === void 0 || m + d > c + s || d > 8 && u !== 17026) return false;
        switch (u) {
          case 17143:
            if (X(o, d) !== 1) return false;
            break;
          case 17026:
            if (Si(o, d) !== e) return false;
            break;
          case 17029:
            if (X(o, d) > 4) return false;
            break;
        }
        o.filePos = m + d;
      }
      return true;
    }
    async _getMatchPosition(t) {
      return await this.isSupportedEBMLOfDocType(t, "matroska") ? 0 : null;
    }
    _createDemuxer(t) {
      return new wo(t);
    }
    get name() {
      return "Matroska";
    }
    get mimeType() {
      return "video/x-matroska";
    }
    get supportsTimestampedMediaData() {
      return true;
    }
  };
  var tc = class extends Na {
    async _getMatchPosition(t) {
      return await this.isSupportedEBMLOfDocType(t, "webm") ? 0 : null;
    }
    get name() {
      return "WebM";
    }
    get mimeType() {
      return "video/webm";
    }
  };
  var rc = class extends ct {
    async _getMatchPosition(t) {
      let e = await wr(t._reader, 0), r = await Pa(t._reader, e, 4096, null);
      return r ? r.startPos === e ? 0 : r.startPos : null;
    }
    _createDemuxer(t) {
      return new Co(t);
    }
    get name() {
      return "MP3";
    }
    get mimeType() {
      return "audio/mpeg";
    }
    get supportsTimestampedMediaData() {
      return false;
    }
  };
  var ic = class extends ct {
    async _getMatchPosition(t) {
      let e = t._reader.requestSlice(0, 12);
      if (R(e) && (e = await e), !e) return null;
      let r = ae(e, 4);
      return r !== "RIFF" && r !== "RIFX" && r !== "RF64" ? null : (e.skip(4), ae(e, 4) === "WAVE" ? 0 : null);
    }
    _createDemuxer(t) {
      return new vo(t);
    }
    get name() {
      return "WAVE";
    }
    get mimeType() {
      return "audio/wav";
    }
    get supportsTimestampedMediaData() {
      return false;
    }
  };
  var nc = class extends ct {
    async _getMatchPosition(t) {
      let e = t._reader.requestSlice(0, 4);
      return R(e) && (e = await e), e && ae(e, 4) === "OggS" ? 0 : null;
    }
    _createDemuxer(t) {
      return new Io(t);
    }
    get name() {
      return "Ogg";
    }
    get mimeType() {
      return "application/ogg";
    }
    get supportsTimestampedMediaData() {
      return true;
    }
  };
  var ac = class extends ct {
    async _getMatchPosition(t) {
      let e = await wr(t._reader, 0), r = t._reader.requestSlice(e, 4);
      return R(r) && (r = await r), r && ae(r, 4) === "fLaC" ? 0 : null;
    }
    get name() {
      return "FLAC";
    }
    get mimeType() {
      return "audio/flac";
    }
    get supportsTimestampedMediaData() {
      return false;
    }
    _createDemuxer(t) {
      return new Oo(t);
    }
  };
  var sc = class extends ct {
    async _getMatchPosition(t) {
      let e = await wr(t._reader, 0), r = await _a(t._reader, e, 4096, null);
      return r ? r.startPos === e ? 0 : r.startPos : null;
    }
    _createDemuxer(t) {
      return new Ro(t);
    }
    get name() {
      return "ADTS";
    }
    get mimeType() {
      return "audio/aac";
    }
    get supportsTimestampedMediaData() {
      return false;
    }
  };
  var oc = class extends ct {
    async _getMatchPosition(t) {
      let e = Ue + 16 + 1, r = t._reader.requestSlice(0, e);
      if (R(r) && (r = await r), !r) return null;
      let n = U(r, e);
      return n[0] === 71 && n[Ue] === 71 || n[0] === 71 && n[Ue + 16] === 71 || n[4] === 71 && n[4 + Ue + 4] === 71 ? 0 : null;
    }
    _createDemuxer(t) {
      return new zo(t);
    }
    get name() {
      return "MPEG Transport Stream";
    }
    get mimeType() {
      return "video/MP2T";
    }
    get supportsTimestampedMediaData() {
      return true;
    }
  };
  var Ln = class extends ct {
    async _getMatchPosition(t) {
      let e = t._reader.requestSlice(0, 7);
      if (R(e) && (e = await e), !e || !(ae(e, 7) === "#EXTM3U")) return null;
      if (!(t._rootSource instanceof ot)) throw new TypeError("HLS inputs require `InputOptions.source` to be a PathedSource or a ref to one.");
      return t._rootSource._usedForHls = true, 0;
    }
    _createDemuxer(t) {
      return new Xo(t);
    }
    get name() {
      return "HTTP Live Streaming (HLS)";
    }
    get mimeType() {
      return Ar;
    }
    get supportsTimestampedMediaData() {
      return true;
    }
  };
  var lu = new Jo();
  var uu = new ec();
  var Of = new Na();
  var Df = new tc();
  var du = new rc();
  var Vf = new ic();
  var Uf = new nc();
  var mu = new sc();
  var zf = new ac();
  var fu = new oc();
  var pu = new Ln();
  var Nf = (i12, t) => {
    if (!i12 || typeof i12 != "object") throw new TypeError(`${t}, when provided, must be an object.`);
    if (i12.isobmff !== void 0) {
      if (!i12.isobmff || typeof i12.isobmff != "object") throw new TypeError(`${t}.isobmff, when provided, must be an object.`);
      if (i12.isobmff.resolveKeyId !== void 0 && typeof i12.isobmff.resolveKeyId != "function") throw new TypeError(`${t}.isobmff.resolveKeyId, when provided, must be a function.`);
    }
    if (i12.hls !== void 0) {
      if (!i12.hls || typeof i12.hls != "object") throw new TypeError(`${t}.hls, when provided, must be an object.`);
      if (i12.hls.offsetTimestampsByDateTime !== void 0 && typeof i12.hls.offsetTimestampsByDateTime != "boolean") throw new TypeError(`${t}.hls.offsetTimestampsByDateTime, when provided, must be a boolean.`);
    }
  };
  var $i = (i12) => {
    if (!i12 || typeof i12 != "object") throw new TypeError("options must be an object.");
    if (i12.metadataOnly !== void 0 && typeof i12.metadataOnly != "boolean") throw new TypeError("options.metadataOnly, when defined, must be a boolean.");
    if (i12.verifyKeyPackets !== void 0 && typeof i12.verifyKeyPackets != "boolean") throw new TypeError("options.verifyKeyPackets, when defined, must be a boolean.");
    if (i12.verifyKeyPackets && i12.metadataOnly) throw new TypeError("options.verifyKeyPackets and options.metadataOnly cannot be enabled together.");
    if (i12.skipLiveWait !== void 0 && typeof i12.skipLiveWait != "boolean") throw new TypeError("options.skipLiveWait, when defined, must be a boolean.");
  };
  var jr = (i12) => {
    if (!Ee(i12)) throw new TypeError("timestamp must be a number.");
  };
  var hu = (i12, t, e) => e.verifyKeyPackets ? t.then(async (r) => {
    if (!r || r.type === "delta") return r;
    let n = await i12.determinePacketType(r);
    return n && (r.type = n), r;
  }) : t;
  var Ct = class {
    constructor(t) {
      if (!(t instanceof Zi)) throw new TypeError("track must be an InputTrack.");
      this._track = t;
    }
    async getFirstPacket(t = {}) {
      if ($i(t), this._track.input._disposed) throw new be();
      return hu(this._track, this._track._backing.getFirstPacket(t), t);
    }
    async getFirstKeyPacket(t = {}) {
      $i(t);
      let e = await this.getFirstPacket(t);
      return e ? e.type === "key" ? e : this.getNextKeyPacket(e, t) : null;
    }
    async getPacket(t, e = {}) {
      if (jr(t), $i(e), this._track.input._disposed) throw new be();
      return hu(this._track, this._track._backing.getPacket(t, e), e);
    }
    async getNextPacket(t, e = {}) {
      if (!(t instanceof ee)) throw new TypeError("packet must be an EncodedPacket.");
      if ($i(e), this._track.input._disposed) throw new be();
      return hu(this._track, this._track._backing.getNextPacket(t, e), e);
    }
    async getKeyPacket(t, e = {}) {
      if (jr(t), $i(e), this._track.input._disposed) throw new be();
      if (!e.verifyKeyPackets) return this._track._backing.getKeyPacket(t, e);
      let r = await this._track._backing.getKeyPacket(t, e);
      for (; r; ) {
        if (b(r.type === "key"), await this._track.determinePacketType(r) !== "delta") return r;
        let a = 1 / await this._track.getTimeResolution(), s;
        for (; s = await this._track._backing.getKeyPacket(r.timestamp - a, e), !(!s || s.timestamp < r.timestamp); ) a *= 2;
        r = s;
      }
      return null;
    }
    async getNextKeyPacket(t, e = {}) {
      if (!(t instanceof ee)) throw new TypeError("packet must be an EncodedPacket.");
      if ($i(e), this._track.input._disposed) throw new be();
      if (!e.verifyKeyPackets) return this._track._backing.getNextKeyPacket(t, e);
      let r = await this._track._backing.getNextKeyPacket(t, e);
      for (; r; ) {
        if (b(r.type === "key"), await this._track.determinePacketType(r) !== "delta") return r;
        r = await this._track._backing.getNextKeyPacket(r, e);
      }
      return null;
    }
    packets(t, e, r = {}) {
      if (t !== void 0 && !(t instanceof ee)) throw new TypeError("startPacket must be an EncodedPacket.");
      if (t !== void 0 && t.isMetadataOnly && !r?.metadataOnly) throw new TypeError("startPacket can only be metadata-only if options.metadataOnly is enabled.");
      if (e !== void 0 && !(e instanceof ee)) throw new TypeError("endPacket must be an EncodedPacket.");
      if ($i(r), this._track.input._disposed) throw new be();
      let n = [], { promise: a, resolve: s } = te(), { promise: o, resolve: c } = te(), l = false, u = false, d = null, m = false, f = [], p = () => Math.max(2, f.length);
      (async () => {
        let h = t ?? await this.getFirstPacket(r);
        for (; h && !u && !this._track.input._disposed && !(e && h.sequenceNumber >= e?.sequenceNumber); ) {
          if (n.length > p()) {
            ({ promise: o, resolve: c } = te()), await o;
            continue;
          }
          n.push(h), s(), { promise: a, resolve: s } = te(), h = await this.getNextPacket(h, r);
        }
        l = true, s();
      })().catch((h) => {
        m || (d = h, m = true, s());
      });
      let g = this._track;
      return { async next() {
        for (; ; ) {
          if (g.input._disposed) throw new be();
          if (u) return { value: void 0, done: true };
          if (m) throw d;
          if (n.length > 0) {
            let h = n.shift(), y = performance.now();
            for (f.push(y); f.length > 0 && y - f[0] >= 1e3; ) f.shift();
            return c(), { value: h, done: false };
          } else {
            if (l) return { value: void 0, done: true };
            await a;
          }
        }
      }, async return() {
        return u = true, c(), s(), { value: void 0, done: true };
      }, async throw(h) {
        throw h;
      }, [Symbol.asyncIterator]() {
        return this;
      } };
    }
  };
  var Zi = class i6 {
    constructor(t, e) {
      this.input = t, this._backing = e;
    }
    isVideoTrack() {
      return this instanceof Xr;
    }
    isAudioTrack() {
      return this instanceof $r;
    }
    get id() {
      let t = this.input._trackBackingsCache;
      b(t);
      let e = t.indexOf(this._backing);
      return b(e !== -1), e + 1;
    }
    get number() {
      return this._backing.getNumber();
    }
    async getInternalCodecId() {
      return this._backing.getInternalCodecId();
    }
    get internalCodecId() {
      return ke(this._backing.getInternalCodecId(), "internalCodecId", "getInternalCodecId");
    }
    async getLanguageCode() {
      return this._backing.getLanguageCode();
    }
    get languageCode() {
      return ke(this._backing.getLanguageCode(), "languageCode", "getLanguageCode");
    }
    async getName() {
      return this._backing.getName();
    }
    get name() {
      return ke(this._backing.getName(), "name", "getName");
    }
    async getTimeResolution() {
      return this._backing.getTimeResolution();
    }
    get timeResolution() {
      return ke(this._backing.getTimeResolution(), "timeResolution", "getTimeResolution");
    }
    async isRelativeToUnixEpoch() {
      return this._backing.isRelativeToUnixEpoch();
    }
    async getUnixTimeForTimestamp(t) {
      return this._backing.getUnixTimeForTimestamp(t);
    }
    async hasUnixTimeMapping() {
      return await this._backing.getUnixTimeForTimestamp(await this.getFirstTimestamp()) !== null;
    }
    async getDisposition() {
      return this._backing.getDisposition();
    }
    get disposition() {
      return ke(this._backing.getDisposition(), "disposition", "getDisposition");
    }
    async getBitrate() {
      return this._backing.getBitrate();
    }
    async getAverageBitrate() {
      return this._backing.getAverageBitrate();
    }
    async getFirstTimestamp() {
      return await this.getFirstTimestampOrNull() ?? 0;
    }
    async getFirstTimestampOrNull() {
      return (await this._backing.getFirstPacket({ metadataOnly: true }))?.timestamp ?? null;
    }
    async computeDuration(t) {
      return await this.computeDurationOrNull(t) ?? 0;
    }
    async computeDurationOrNull(t) {
      let e = await this._backing.getPacket(1 / 0, { metadataOnly: true, ...t });
      return e ? Mt(e.timestamp + e.duration, await this.getTimeResolution()) : null;
    }
    async getDurationFromMetadata(t = {}) {
      return this._backing.getDurationFromMetadata(t);
    }
    async computePacketStats(t = 1 / 0, e) {
      let r = new Ct(this), n = 1 / 0, a = -1 / 0, s = 0, o = 0;
      for await (let l of r.packets(void 0, void 0, { metadataOnly: true, ...e })) {
        if (s >= t && l.timestamp >= a && a > n) break;
        n = Math.min(n, l.timestamp), a = Math.max(a, l.timestamp + l.duration), s++, o += l.byteLength;
      }
      let c = a - n;
      return { packetCount: s, averagePacketRate: s > 0 ? Number((s / c).toPrecision(16)) : 0, averageBitrate: o > 0 ? Number((8 * o / c).toPrecision(16)) : 0 };
    }
    async isLive() {
      return await this._backing.getLiveRefreshInterval() !== null;
    }
    async getLiveRefreshInterval() {
      return this._backing.getLiveRefreshInterval();
    }
    canBePairedWith(t) {
      if (!(t instanceof i6)) throw new TypeError("other must be an InputTrack.");
      return this.input !== t.input || this === t ? false : (this._backing.getPairingMask() & t._backing.getPairingMask()) !== 0n;
    }
    async getPairableTracks(t) {
      return this.input.getTracks(Pi({ filter: (e) => e.canBePairedWith(this) }, t));
    }
    async getPairableVideoTracks(t) {
      return this.input.getVideoTracks(Pi({ filter: (e) => e.canBePairedWith(this) }, t));
    }
    async getPairableAudioTracks(t) {
      return this.input.getAudioTracks(Pi({ filter: (e) => e.canBePairedWith(this) }, t));
    }
    async getPrimaryPairableVideoTrack(t) {
      return this.input.getPrimaryVideoTrack(Pi({ filter: (e) => e.canBePairedWith(this) }, t));
    }
    async getPrimaryPairableAudioTrack(t) {
      return this.input.getPrimaryAudioTrack(Pi({ filter: (e) => e.canBePairedWith(this) }, t));
    }
    async hasPairableTrack(t) {
      t &&= Au(t);
      let e = await this.input.getTracks();
      for (let r of e) if (this.canBePairedWith(r) && (!t || await t(r))) return true;
      return false;
    }
    hasPairableVideoTrack(t) {
      return t &&= Au(t), this.hasPairableTrack(async (e) => e.isVideoTrack() && (!t || await t(e)));
    }
    hasPairableAudioTrack(t) {
      return t &&= Au(t), this.hasPairableTrack(async (e) => e.isAudioTrack() && (!t || await t(e)));
    }
  };
  var ke = (i12, t, e) => {
    if (R(i12)) throw new Error(`'${t}' is deprecated and not available synchronously for this track. Use the preferred '${e}()' instead.`);
    return i12;
  };
  var Au = (i12) => {
    if (i12 !== void 0 && typeof i12 != "function") throw new TypeError("predicate, when provided, must be a function.");
    return i12 ? (t) => {
      let e = (n) => {
        if (typeof n != "boolean") throw new TypeError("predicate must return or resolve to a boolean value.");
        return n;
      }, r = i12(t);
      return R(r) ? r.then(e) : e(r);
    } : void 0;
  };
  var Xr = class extends Zi {
    constructor(e, r) {
      super(e, r);
      this._pixelAspectRatioCache = null;
    }
    get type() {
      return "video";
    }
    async getCodec() {
      return this._backing.getCodec();
    }
    get codec() {
      return ke(this._backing.getCodec(), "codec", "getCodec");
    }
    async hasOnlyKeyPackets() {
      return await this._backing.getHasOnlyKeyPackets?.() ?? await this._backing.getCodec() === "prores";
    }
    async getCodedWidth() {
      return this._backing.getCodedWidth();
    }
    get codedWidth() {
      return ke(this._backing.getCodedWidth(), "codedWidth", "getCodedWidth");
    }
    async getCodedHeight() {
      return this._backing.getCodedHeight();
    }
    get codedHeight() {
      return ke(this._backing.getCodedHeight(), "codedHeight", "getCodedHeight");
    }
    async getTransformationMatrix() {
      return this._backing.getTransformationMatrix();
    }
    async getRotation() {
      return vi(await this._backing.getTransformationMatrix());
    }
    get rotation() {
      return vi(ke(this._backing.getTransformationMatrix(), "rotation", "getRotation"));
    }
    async getFlip() {
      return qc(await this._backing.getTransformationMatrix());
    }
    async getSquarePixelWidth() {
      return this._backing.getSquarePixelWidth();
    }
    get squarePixelWidth() {
      return ke(this._backing.getSquarePixelWidth(), "squarePixelWidth", "getSquarePixelWidth");
    }
    async getSquarePixelHeight() {
      return this._backing.getSquarePixelHeight();
    }
    get squarePixelHeight() {
      return ke(this._backing.getSquarePixelHeight(), "squarePixelHeight", "getSquarePixelHeight");
    }
    async getPixelAspectRatio() {
      return this._pixelAspectRatioCache ??= Wf(await this.getSquarePixelWidth() * await this.getCodedHeight(), await this.getSquarePixelHeight() * await this.getCodedWidth());
    }
    get pixelAspectRatio() {
      return this._pixelAspectRatioCache ??= Wf(ke(this._backing.getSquarePixelWidth(), "pixelAspectRatio", "getPixelAspectRatio") * ke(this._backing.getCodedHeight(), "pixelAspectRatio", "getPixelAspectRatio"), ke(this._backing.getSquarePixelHeight(), "pixelAspectRatio", "getPixelAspectRatio") * ke(this._backing.getCodedWidth(), "pixelAspectRatio", "getPixelAspectRatio"));
    }
    async getDisplayWidth() {
      let e = await this._backing.getMetadataDisplayWidth?.();
      return e ?? (await this.getRotation() % 180 === 0 ? this.getSquarePixelWidth() : this.getSquarePixelHeight());
    }
    get displayWidth() {
      let e = this._backing.getMetadataDisplayWidth?.();
      if (e !== void 0) {
        let a = ke(e, "displayWidth", "getDisplayWidth");
        if (a !== null) return a;
      }
      let n = vi(ke(this._backing.getTransformationMatrix(), "displayWidth", "getDisplayWidth")) % 180 === 0 ? this._backing.getSquarePixelWidth() : this._backing.getSquarePixelHeight();
      return ke(n, "displayWidth", "getDisplayWidth");
    }
    async getDisplayHeight() {
      let e = await this._backing.getMetadataDisplayHeight?.();
      return e ?? (await this.getRotation() % 180 === 0 ? this.getSquarePixelHeight() : this.getSquarePixelWidth());
    }
    get displayHeight() {
      let e = this._backing.getMetadataDisplayHeight?.();
      if (e !== void 0) {
        let a = ke(e, "displayHeight", "getDisplayHeight");
        if (a !== null) return a;
      }
      let n = vi(ke(this._backing.getTransformationMatrix(), "displayHeight", "getDisplayHeight")) % 180 === 0 ? this._backing.getSquarePixelHeight() : this._backing.getSquarePixelWidth();
      return ke(n, "displayHeight", "getDisplayHeight");
    }
    async getColorSpace() {
      return this._backing.getColorSpace();
    }
    async hasHighDynamicRange() {
      let e = await this._backing.getColorSpace();
      return e.transfer === "pq" || e.transfer === "hlg";
    }
    async canBeTransparent() {
      return this._backing.canBeTransparent();
    }
    async getDecoderConfig() {
      return this._backing.getDecoderConfig();
    }
    async getCodecParameterString() {
      let e = await this._backing.getMetadataCodecParameterString?.();
      return e ?? (await this._backing.getDecoderConfig())?.codec ?? null;
    }
    async canDecode() {
      try {
        let e = await this._backing.getDecoderConfig();
        if (!e) return false;
        let r = await this._backing.getCodec();
        return b(r !== null), pi.some((a) => a.supports(r, e)) ? true : typeof VideoDecoder > "u" ? false : (await VideoDecoder.isConfigSupported(e)).supported === true;
      } catch (e) {
        return O._error("Error during decodability check:", e), false;
      }
    }
    async determinePacketType(e) {
      if (!(e instanceof ee)) throw new TypeError("packet must be an EncodedPacket.");
      if (e.isMetadataOnly) throw new TypeError("packet must not be metadata-only to determine its type.");
      let r = await this.getCodec();
      if (r === null) return null;
      let n = await this.getDecoderConfig();
      return b(n), fi(r, n, e.data);
    }
    async computeFrameRateMetrics(e = {}) {
      if (!e || typeof e != "object") throw new TypeError("options must be an object.");
      if (e.targetPacketCount !== void 0 && (!Ee(e.targetPacketCount) || e.targetPacketCount < 0)) throw new TypeError("options.targetPacketCount must be a non-negative number.");
      let r = await this.getTimeResolution(), n = e.targetPacketCount ?? 256, a = new Ct(this), s = [], o = -1 / 0, c = 0;
      for await (let P of a.packets(void 0, void 0, { metadataOnly: true })) {
        if (s.length >= n && P.timestamp >= o) break;
        s.push(P.timestamp), o = Math.max(o, P.timestamp), c++;
      }
      let l = new Float64Array(s.length);
      for (let P = 0; P < s.length; P++) l[P] = Math.round(s[P] * r);
      l.sort();
      let u = 1;
      for (let P = 1; P < l.length; P++) l[P] !== l[u - 1] && (l[u++] = l[P]);
      if (u < 2) return { underlyingFrameRate: null, bestGuessFrameRate: r, minFrameRate: r, maxFrameRate: r, averageFrameRate: r, medianFrameRate: r, frameRateIsConstant: true, probedPacketCount: c };
      let d = l.subarray(0, u), m = Ag(d, r), f = m ?? r, p = m !== null ? r / m : null, g = /* @__PURE__ */ new Map(), h = 1 / 0, y = -1 / 0, k = 0;
      for (let P = 1; P < u; P++) {
        let v = d[P] - d[P - 1], _ = p !== null ? Math.max(1, Math.round(v / p)) : v;
        g.set(_, (g.get(_) ?? 0) + 1), h = Math.min(h, _), y = Math.max(y, _), k += _;
      }
      let T = u - 1, S = [...g.keys()].sort((P, v) => P - v), w = T - 1 >> 1, A = T >> 1, C = 0, E = 0, I = 0;
      for (let P of S) if (I += g.get(P), C === 0 && I > w && (C = P), I > A) {
        E = P;
        break;
      }
      let x = (f / C + f / E) / 2;
      return { underlyingFrameRate: m, bestGuessFrameRate: m !== null ? m : xg(x), minFrameRate: f / y, maxFrameRate: f / h, averageFrameRate: f * T / k, medianFrameRate: x, frameRateIsConstant: m !== null && h === 1 && y === 1, probedPacketCount: c };
    }
  };
  var Wf = (i12, t) => i12 === 0 || t === 0 ? { num: 1, den: 1 } : Br({ num: i12, den: t });
  var $r = class extends Zi {
    constructor(t, e) {
      super(t, e);
    }
    get type() {
      return "audio";
    }
    async getCodec() {
      return this._backing.getCodec();
    }
    get codec() {
      return ke(this._backing.getCodec(), "codec", "getCodec");
    }
    async hasOnlyKeyPackets() {
      let t = await this._backing.getCodec();
      return await this._backing.getHasOnlyKeyPackets?.() ?? (t === null || !Ki.includes(t));
    }
    async getNumberOfChannels() {
      return this._backing.getNumberOfChannels();
    }
    get numberOfChannels() {
      return ke(this._backing.getNumberOfChannels(), "numberOfChannels", "getNumberOfChannels");
    }
    async getSampleRate() {
      return this._backing.getSampleRate();
    }
    get sampleRate() {
      return ke(this._backing.getSampleRate(), "sampleRate", "getSampleRate");
    }
    async getDecoderConfig() {
      return this._backing.getDecoderConfig();
    }
    async getCodecParameterString() {
      let t = await this._backing.getMetadataCodecParameterString?.();
      return t ?? (await this._backing.getDecoderConfig())?.codec ?? null;
    }
    async getPreRollDuration() {
      let t = await this._backing.getCodec();
      if (t === null) return null;
      let e = await this._backing.getDecoderConfig();
      return b(e), uc(t, e);
    }
    async canDecode() {
      try {
        let t = await this._backing.getDecoderConfig();
        if (!t) return false;
        let e = await this._backing.getCodec();
        return b(e !== null), hi.some((r) => r.supports(e, t)) || oe.includes(t.codec) ? true : typeof AudioDecoder > "u" ? false : (await AudioDecoder.isConfigSupported(t)).supported === true;
      } catch (t) {
        return O._error("Error during decodability check:", t), false;
      }
    }
    async determinePacketType(t) {
      if (!(t instanceof ee)) throw new TypeError("packet must be an EncodedPacket.");
      if (t.isMetadataOnly) throw new TypeError("packet must not be metadata-only to determine its type.");
      let e = await this.getCodec();
      return e === null ? null : yn(e, t.data);
    }
  };
  var cc = (i12) => -(i12 ?? -1 / 0);
  var Ji = (i12) => -i12;
  var Wn = (i12) => {
    if (typeof i12 != "object" || !i12) throw new TypeError("query must be an object.");
    if (i12.filter !== void 0 && typeof i12.filter != "function") throw new TypeError("query.filter, when provided, must be a function.");
    if (i12.sortBy !== void 0 && typeof i12.sortBy != "function") throw new TypeError("query.sortBy, when provided, must be a function.");
    return { filter: i12.filter ? (t) => {
      let e = (n) => {
        if (typeof n != "boolean") throw new TypeError("query.filter must return or resolve to a boolean.");
        return n;
      }, r = i12.filter(t);
      return R(r) ? r.then(e) : e(r);
    } : void 0, sortBy: i12.sortBy ? (t) => {
      let e = (n) => {
        if (typeof n != "number" && (!Array.isArray(n) || !n.every((a) => typeof a == "number"))) throw new TypeError("query.sortBy must return or resolve to a number or an array of numbers.");
        return n;
      }, r = i12.sortBy(t);
      return R(r) ? r.then(e) : e(r);
    } : void 0 };
  };
  var Pi = (i12, t) => ({ filter: i12?.filter || t?.filter ? (e) => {
    let r = i12?.filter?.(e) ?? true, n = (a) => a === false ? false : t?.filter?.(e) ?? true;
    return R(r) ? r.then(n) : n(r);
  } : void 0, sortBy: i12?.sortBy || t?.sortBy ? (e) => {
    let r = i12?.sortBy?.(e) ?? [], n = t?.sortBy?.(e) ?? [], a = (s, o) => [...Array.isArray(s) ? s : [s], ...Array.isArray(o) ? o : [o]];
    return R(r) || R(n) ? Promise.all([r, n]).then(([s, o]) => a(s, o)) : a(r, n);
  } : void 0 });
  var lc = async (i12, t) => {
    let e = i12;
    if (t?.filter) {
      let s = i12.map((c) => t.filter(c));
      if (s.some((c) => R(c))) {
        let c = await Promise.all(s);
        e = i12.filter((l, u) => c[u]);
      } else e = i12.filter((c, l) => s[l]);
    }
    if (!t?.sortBy) return e;
    let r = e.map((s) => t.sortBy(s)), a = r.some((s) => R(s)) ? await Promise.all(r) : r;
    return e.map((s, o) => ({ track: s, sortValue: a[o] })).sort((s, o) => {
      let c = Array.isArray(s.sortValue) ? s.sortValue : [s.sortValue], l = Array.isArray(o.sortValue) ? o.sortValue : [o.sortValue], u = Math.max(c.length, l.length);
      for (let d = 0; d < u; d++) {
        let m = c[d] ?? 0, f = l[d] ?? 0;
        if (m !== f) return m - f;
      }
      return 0;
    }).map((s) => s.track);
  };
  var Ag = (i12, t) => {
    let n = 1.000000001, a = 1e3, s = [12, 15, 20, 24e3 / 1001, 24, 25, 3e4 / 1001, 30, 48, 50, 6e4 / 1001, 60, 100, 12e4 / 1001, 120, 144, 240];
    if (i12.length < 2) return null;
    let o = new Float64Array(i12.length - 1);
    for (let E = 1; E < i12.length; E++) {
      let I = i12[E] - i12[E - 1];
      if (!(I > 0)) return null;
      o[E - 1] = I;
    }
    let c = o.slice();
    c.sort();
    let l = c[Math.floor(c.length * 0.05)], u = 1;
    for (let E = 0; E < 6; E++) {
      let I = 0, x = 0;
      for (let v of o) {
        let _ = Math.max(1, Math.round(v / l));
        Math.abs(v - _ * l) >= n + _ * u || (I += v, x += _);
      }
      if (x === 0) return null;
      let P = I / x;
      if (u = 1 / Math.min(x, a), Math.abs(P - l) <= 1e-12 * Math.max(1, l)) {
        l = P;
        break;
      }
      l = P;
    }
    let d = 0, m = 0, f = 0;
    for (let E of o) {
      let I = Math.max(1, Math.round(E / l));
      Math.abs(E - I * l) >= n + I * u || (d++, m += E, f += I);
    }
    if (d / o.length < 0.98) return null;
    l = m / f;
    let p = 1 / Math.min(f, a), g = Math.max(Number.EPSILON, l - p), h = l + p, y = t / h, k = t / g, T = t / l, S = null, w = 1 / 0;
    for (let E of s) {
      if (E < y || E > k) continue;
      let I = Math.abs(E / T - 1);
      I < w && (S = E, w = I);
    }
    if (S === null) {
      let E = qf(g, h, 1e6), I = qf(y, k, 1e6);
      if (I && (!E || I.den < E.den || I.den === E.den && I.num <= E.num)) S = I.num / I.den;
      else if (E) S = t * E.den / E.num;
      else return null;
    }
    let A = t / S, C = 0;
    for (let E of o) {
      let I = Math.max(1, Math.round(E / A));
      Math.abs(E - I * A) < n && C++;
    }
    return C / o.length < 0.98 ? null : S;
  };
  var qf = (i12, t, e) => {
    for (let r = 1; r <= e; r++) {
      let n = Math.floor(i12 * r) + 1;
      if (n / r < t) return Br({ num: n, den: r });
    }
    return null;
  };
  var xg = (i12) => {
    let t = [23.976023976023978, 29.970029970029973, 59.940059940059946, 119.88011988011989], e = [12, 15, 20, 24, 25, 30, 48, 50, 60, 100, 120, 144, 240], r = 5e-4, n = 0.025;
    for (let o of t) if (Math.abs(o / i12 - 1) <= r) return o;
    let a = i12, s = 1 / 0;
    for (let o of e) {
      let c = Math.abs(o / i12 - 1);
      c <= n && c < s && (a = o, s = c);
    }
    return a;
  };
  fn();
  var Cg = 1;
  var Rf = 2;
  var Xi = class i7 extends gt {
    constructor(e) {
      super();
      this._demuxerPromise = null;
      this._format = null;
      this._trackBackingsCache = null;
      this._backingToTrack = /* @__PURE__ */ new Map();
      this._disposed = false;
      this._disposeCallbacks = /* @__PURE__ */ new Set();
      this._nextSourceCacheAge = 0;
      this._sourceRefs = [];
      this._sourceCache = [];
      this._sourceCachePromises = [];
      this._onFormatDetermined = null;
      if (!e || typeof e != "object") throw new TypeError("options must be an object.");
      if (!Array.isArray(e.formats) || e.formats.some((r) => !(r instanceof ct))) throw new TypeError("options.formats must be an array of InputFormat.");
      if (!(e.source instanceof $e || e.source instanceof ji)) throw new TypeError("options.source must be a Source or SourceRef.");
      if (e.source instanceof $e && e.source._disposed) throw new TypeError("options.source must not be a disposed Source.");
      if (e.initInput !== void 0 && !(e.initInput instanceof i7)) throw new TypeError("options.initInput, when provided, must be an Input.");
      e.formatOptions !== void 0 && Nf(e.formatOptions, "formatOptions"), this._formats = e.formats, this._initInput = e.initInput ?? null, this._formatOptions = e.formatOptions ?? {}, e.source instanceof $e ? this._rootRef = e.source.ref() : this._rootRef = e.source, this._sourceRefs.push(this._rootRef);
    }
    get disposed() {
      return this._disposed;
    }
    get _rootSource() {
      if (this._disposed) throw new be();
      return this._rootRef.source;
    }
    async _getSourceUncached(e) {
      b(this._rootSource instanceof ot);
      let r = await this._rootSource._resolveRequest(e);
      return this._emit("source", { source: r.source, request: e, isRoot: e.isRoot }), r;
    }
    _getSourceCached(e, r = Cg) {
      let n = this._sourceCache.find((o) => o.cacheGroup === r && ou(o.request, e));
      if (n) return n.age = this._nextSourceCacheAge++, Promise.resolve(n.sourceRef.source.ref());
      let a = this._sourceCachePromises.find((o) => o.cacheGroup === r && ou(o.request, e));
      if (a) return a.promise.then((o) => o.sourceRef.source.ref());
      let s = (async () => {
        let o;
        try {
          o = await this._getSourceUncached(e);
        } finally {
          let d = this._sourceCachePromises.findIndex((m) => m.request === e);
          b(d !== -1), this._sourceCachePromises.splice(d, 1);
        }
        if (this._disposed) throw o.free(), new be();
        if (Di(this._sourceCache, (d) => d.cacheGroup === r && d.sourceRef.source._refCount === 1) >= 4) {
          let d = ai(this._sourceCache, (f) => f.cacheGroup === r && f.sourceRef.source._refCount === 1 ? f.age : 1 / 0);
          b(d !== -1);
          let m = this._sourceCache[d];
          this._sourceCache.splice(d, 1), m.sourceRef.free(), un(this._sourceRefs, m.sourceRef);
        }
        return this._sourceRefs.push(o), { request: e, sourceRef: o, age: this._nextSourceCacheAge++, cacheGroup: r };
      })();
      return this._sourceCachePromises.push({ request: e, cacheGroup: r, promise: s }), s.then((o) => {
        let c = o.sourceRef.source.ref();
        return this._sourceCache.push(o), c;
      });
    }
    _getDemuxer() {
      return this._demuxerPromise ??= (async () => {
        this._reader = new Ci(this._rootSource), this._emit("source", { source: this._rootSource, request: null, isRoot: true });
        let e = null, r = 1 / 0;
        for (let n of this._formats) {
          let a = await n._getMatchPosition(this);
          if (a !== null && a < r && (e = n, r = a, a === 0)) break;
        }
        if (!e) throw new Wa();
        return this._format = e, this._onFormatDetermined?.(e), e._createDemuxer(this);
      })();
    }
    get source() {
      return this._rootSource;
    }
    async getFormat() {
      return await this._getDemuxer(), b(this._format), this._format;
    }
    async canRead() {
      try {
        return await this._getDemuxer(), true;
      } catch (e) {
        if (e instanceof Wa) return false;
        throw e;
      }
    }
    async getFirstTimestamp(e) {
      e ??= await this.getTracks();
      let r = e.filter((s) => s !== null);
      if (r.length === 0) return 0;
      let n = await Promise.all(r.map((s) => s.getFirstTimestampOrNull())), a = Math.min(...n.map((s) => s ?? 1 / 0));
      return a === 1 / 0 ? 0 : a;
    }
    async computeDuration(e, r) {
      e ??= await this.getTracks();
      let n = e.filter((o) => o !== null);
      if (n.length === 0) return 0;
      let a = await Promise.all(n.map((o) => o.computeDurationOrNull(r))), s = Math.max(...a.map((o) => o ?? -1 / 0));
      return s === -1 / 0 ? 0 : s;
    }
    async getDurationFromMetadata(e, r) {
      e ??= await this.getTracks();
      let n = e.filter((o) => o !== null), s = (await Promise.all(n.map((o) => o.getDurationFromMetadata(r)))).filter((o) => o !== null);
      return s.length === 0 ? null : Math.max(...s);
    }
    async getTracks(e) {
      e &&= Wn(e);
      let n = (await this._getTrackBackings()).map((a) => this._wrapBackingAsTrack(a));
      return lc(n, e);
    }
    async getVideoTracks(e) {
      e &&= Wn(e);
      let n = (await this.getTracks()).filter((a) => a.isVideoTrack());
      return lc(n, e);
    }
    async getAudioTracks(e) {
      e &&= Wn(e);
      let n = (await this.getTracks()).filter((a) => a.isAudioTrack());
      return lc(n, e);
    }
    async getPrimaryVideoTrack(e) {
      e &&= Wn(e);
      let r = Pi(e, { sortBy: async (a) => [Ji((await a.getDisposition()).default), Ji(await a.hasPairableAudioTrack()), Ji(!await a.hasOnlyKeyPackets()), cc(await a.getBitrate())] });
      return (await this.getVideoTracks(r))[0] ?? null;
    }
    async getPrimaryAudioTrack(e) {
      e &&= Wn(e);
      let r = await this.getPrimaryVideoTrack(), n = Pi(e, { sortBy: async (s) => [Ji(!r || s.canBePairedWith(r)), Ji((await s.getDisposition()).default), cc(await s.getBitrate())] });
      return (await this.getAudioTracks(n))[0] ?? null;
    }
    async _getTrackBackings() {
      let e = await this._getDemuxer();
      return this._trackBackingsCache ??= await e.getTrackBackings();
    }
    _wrapBackingAsTrack(e) {
      let r = this._backingToTrack.get(e);
      if (r) return r;
      let a = e.getType() === "video" ? new Xr(this, e) : new $r(this, e);
      return this._backingToTrack.set(e, a), a;
    }
    async getMimeType() {
      return (await this._getDemuxer()).getMimeType();
    }
    async getMetadataTags() {
      return (await this._getDemuxer()).getMetadataTags();
    }
    dispose() {
      if (!this._disposed) {
        this._disposed = true;
        for (let e of this._disposeCallbacks) e();
        this._disposeCallbacks.clear();
        for (let e of this._sourceRefs) e.free();
        this._sourceRefs.length = 0, this._sourceCache.length = 0, this._demuxerPromise && this._demuxerPromise.then((e) => e.dispose()).catch(() => {
        });
      }
    }
    [Symbol.dispose]() {
      this.dispose();
    }
  };
  var Wa = class extends Error {
    constructor(t = "Input has an unsupported or unrecognizable format.") {
      super(t), this.name = "UnsupportedInputFormatError";
    }
  };
  var be = class extends Error {
    constructor(t = "Input has been disposed.") {
      super(t), this.name = "InputDisposedError";
    }
  };
  var Ci = class {
    constructor(t) {
      this.source = t;
    }
    get fileSize() {
      let t = this.source._getFileSize();
      if (t === void 0) throw new Error("Reading file size too early; read required first.");
      return t;
    }
    get fileSizeNonStrict() {
      return this.source._getFileSize() ?? null;
    }
    requestSlice(t, e) {
      if (this.source._disposed) throw new be();
      if (t < 0 || this.fileSizeNonStrict !== null && t + e > this.fileSizeNonStrict) return null;
      if (e === 0) {
        let a = new Uint8Array(0);
        return new xe(a, N(a), 0, t, t);
      }
      let r = t + e, n = this.source._read(t, r, au, su);
      return R(n) ? n.then((a) => a ? new xe(a.bytes, a.view, a.offset, t, r) : null) : n ? new xe(n.bytes, n.view, n.offset, t, r) : null;
    }
    requestSliceRange(t, e, r) {
      if (this.source._disposed) throw new be();
      if (t < 0) return null;
      if (this.fileSizeNonStrict !== null) return this.requestSlice(t, ne(this.fileSizeNonStrict - t, e, r));
      {
        let n = this.requestSlice(t, r), a = (s) => s || (b(this.fileSizeNonStrict !== null), this.requestSlice(t, ne(this.fileSizeNonStrict - t, e, r)));
        return R(n) ? n.then(a) : a(n);
      }
    }
    requestEntireFile() {
      if (this.fileSizeNonStrict !== null) return this.requestSlice(0, this.fileSizeNonStrict);
      let t = 1024;
      return (async () => {
        let e = [], r = 0;
        for (; ; ) {
          if (e.length === 1 && this.fileSizeNonStrict !== null) return this.requestSlice(0, this.fileSizeNonStrict);
          let s = this.requestSliceRange(r, 0, t);
          if (R(s) && (s = await s), !s || s.length === 0) break;
          let o = U(s, s.length);
          e.push(o), r += s.length;
        }
        let n = new Uint8Array(r), a = 0;
        for (let s of e) n.set(s, a), a += s.length;
        return new xe(n, N(n), 0, 0, r);
      })();
    }
  };
  var xe = class i8 {
    constructor(t, e, r, n, a) {
      this.bytes = t;
      this.view = e;
      this.offset = r;
      this.start = n;
      this.end = a;
      this.bufferPos = n - r;
    }
    static tempFromBytes(t) {
      return new i8(t, N(t), 0, 0, t.length);
    }
    get length() {
      return this.end - this.start;
    }
    get filePos() {
      return this.offset + this.bufferPos;
    }
    set filePos(t) {
      this.bufferPos = t - this.offset;
    }
    get remainingLength() {
      return Math.max(this.end - this.filePos, 0);
    }
    skip(t) {
      this.bufferPos += t;
    }
    slice(t, e = this.end - t) {
      if (t < this.start || t + e > this.end) throw new RangeError("Slicing outside of original slice.");
      return new i8(this.bytes, this.view, this.offset, t, t + e);
    }
  };
  var lt = (i12, t) => {
    if (t < 0 || i12.filePos < i12.start || i12.filePos + t > i12.end) throw new RangeError(`Tried reading [${i12.filePos}, ${i12.filePos + t}), but slice is [${i12.start}, ${i12.end}). This is likely an internal error, please report it alongside the file that caused it.`);
  };
  var U = (i12, t) => {
    lt(i12, t);
    let e = i12.bytes.subarray(i12.bufferPos, i12.bufferPos + t);
    return i12.bufferPos += t, e;
  };
  var H = (i12) => (lt(i12, 1), i12.view.getUint8(i12.bufferPos++));
  var va = (i12, t) => {
    lt(i12, 2);
    let e = i12.view.getUint16(i12.bufferPos, t);
    return i12.bufferPos += 2, e;
  };
  var me = (i12) => {
    lt(i12, 2);
    let t = i12.view.getUint16(i12.bufferPos, false);
    return i12.bufferPos += 2, t;
  };
  var Xt = (i12) => {
    lt(i12, 3);
    let t = Ri(i12.view, i12.bufferPos, false);
    return i12.bufferPos += 3, t;
  };
  var Aa = (i12) => {
    lt(i12, 2);
    let t = i12.view.getInt16(i12.bufferPos, false);
    return i12.bufferPos += 2, t;
  };
  var Gr = (i12, t) => {
    lt(i12, 4);
    let e = i12.view.getUint32(i12.bufferPos, t);
    return i12.bufferPos += 4, e;
  };
  var B = (i12) => {
    lt(i12, 4);
    let t = i12.view.getUint32(i12.bufferPos, false);
    return i12.bufferPos += 4, t;
  };
  var Yt = (i12) => {
    lt(i12, 4);
    let t = i12.view.getUint32(i12.bufferPos, true);
    return i12.bufferPos += 4, t;
  };
  var Hr = (i12) => {
    lt(i12, 4);
    let t = i12.view.getInt32(i12.bufferPos, false);
    return i12.bufferPos += 4, t;
  };
  var Pg = (i12) => {
    lt(i12, 4);
    let t = i12.view.getInt32(i12.bufferPos, true);
    return i12.bufferPos += 4, t;
  };
  var Dl = (i12, t) => {
    let e, r;
    return t ? (e = Gr(i12, true), r = Gr(i12, true)) : (r = Gr(i12, false), e = Gr(i12, false)), r * 4294967296 + e;
  };
  var qe = (i12) => {
    let t = B(i12), e = B(i12);
    return t * 4294967296 + e;
  };
  var Ym = (i12) => {
    let t = Hr(i12), e = B(i12);
    return t * 4294967296 + e;
  };
  var uf = (i12) => {
    let t = Yt(i12);
    return Pg(i12) * 4294967296 + t;
  };
  var rf = (i12) => {
    lt(i12, 4);
    let t = i12.view.getFloat32(i12.bufferPos, false);
    return i12.bufferPos += 4, t;
  };
  var fo = (i12) => {
    lt(i12, 8);
    let t = i12.view.getFloat64(i12.bufferPos, false);
    return i12.bufferPos += 8, t;
  };
  var ae = (i12, t) => {
    lt(i12, t);
    let e = "";
    for (let r = 0; r < t; r++) e += String.fromCharCode(i12.bytes[i12.bufferPos++]);
    return e;
  };
  var Qo = (i12, t, e) => ge.decode(U(i12, t)).split(`
`).map((a) => a.trim()).filter((a) => a.length > 0 && !e?.ignore?.(a));
  var Ot = 8;
  var br = 16;
  var Lr = (i12) => {
    let t = B(i12), e = ae(i12, 4), r = 8;
    t === 1 && (t = qe(i12), r = 16);
    let a = t - r;
    return a < 0 ? null : { name: e, totalSize: t, headerSize: r, contentSize: a };
  };
  var ki = (i12) => Hr(i12) / 65536;
  var so = (i12) => Hr(i12) / 1073741824;
  var xu = (i12) => {
    let t = 0;
    for (let e = 0; e < 4; e++) {
      t <<= 7;
      let r = H(i12);
      if (t |= r & 127, (r & 128) === 0) break;
    }
    return t;
  };
  var po = (i12) => {
    if (H(i12) !== 3) throw new Error("Invalid esds: expected ES_Descriptor.");
    xu(i12), i12.skip(2);
    let e = H(i12), r = (e & 128) !== 0, n = (e & 64) !== 0, a = (e & 32) !== 0;
    if (r && i12.skip(2), n) {
      let d = H(i12);
      i12.skip(d);
    }
    if (a && i12.skip(2), H(i12) !== 4) throw new Error("Invalid esds: expected DecoderConfigDescriptor.");
    let o = xu(i12), c = i12.filePos, l = H(i12);
    i12.skip(12);
    let u = null;
    if (o > i12.filePos - c) {
      if (H(i12) !== 5) throw new Error("Invalid esds: expected DecoderSpecificInfo.");
      let m = xu(i12);
      u = U(i12, m);
    }
    return { objectTypeIndication: l, decoderSpecificInfo: u };
  };
  var St = (i12) => {
    let t = me(i12);
    return i12.skip(2), t = Math.min(t, i12.remainingLength), ge.decode(U(i12, t));
  };
  var Zm = (i12) => {
    let t = Lr(i12);
    if (!t || t.name !== "data" || t.contentSize < 8 || i12.remainingLength < 8) return null;
    let e = B(i12);
    i12.skip(4);
    let r = U(i12, t.contentSize - 8);
    switch (e) {
      case 1:
        return ge.decode(r);
      case 2:
        return new ii("utf-16be").decode(r);
      case 13:
        return new Bt(r, "image/jpeg");
      case 14:
        return new Bt(r, "image/png");
      case 27:
        return new Bt(r, "image/bmp");
      default:
        return r;
    }
  };
  var qn = class {
    constructor() {
      this._connectedTrack = null;
      this._closingPromise = null;
      this._nominalBitrate = null;
    }
    _ensureValidAdd() {
      if (!this._connectedTrack) throw new Error("Source is not connected to an output track.");
      if (this._connectedTrack.output.state === "canceled") throw new Error("Output has been canceled.");
      if (this._connectedTrack.output.state === "finalizing" || this._connectedTrack.output.state === "finalized") throw new Error("Output has been finalized.");
      if (this._connectedTrack.output.state === "pending") throw new Error("Output has not started.");
      if (this._closingPromise) throw new Error("Source is closed.");
    }
    async _start() {
    }
    async _flushAndClose(t) {
    }
    close() {
      if (this._closingPromise) return;
      let t = this._connectedTrack;
      if (!t) throw new Error("Cannot call close without connecting the source to an output track.");
      if (t.output.state === "pending") throw new Error("Cannot call close before output has been started.");
      this._closingPromise = (async () => {
        await this._flushAndClose(false), !(t.output.state === "finalizing" || t.output.state === "finalized") && await t.output._muxer.onTrackClose(t);
      })(), this._closingPromise.catch(() => {
      });
    }
    async _flushOrWaitForOngoingClose(t) {
      return this._closingPromise ??= this._flushAndClose(t);
    }
  };
  var Yr = class extends qn {
    constructor(t) {
      if (super(), !ue.includes(t)) throw new TypeError(`Invalid video codec '${t}'. Must be one of: ${ue.join(", ")}.`);
      this._codec = t;
    }
  };
  var Zr = class extends qn {
    constructor(t) {
      if (super(), !he.includes(t)) throw new TypeError(`Invalid audio codec '${t}'. Must be one of: ${he.join(", ")}.`);
      this._codec = t;
    }
  };
  var Ii = class extends Zr {
    constructor(t) {
      super(t);
    }
    add(t, e) {
      if (!(t instanceof ee)) throw new TypeError("packet must be an EncodedPacket.");
      if (t.isMetadataOnly) throw new TypeError("Metadata-only packets cannot be added.");
      if (e !== void 0 && (!e || typeof e != "object")) throw new TypeError("meta, when provided, must be an object.");
      return this._ensureValidAdd(), this._connectedTrack.output._muxer.addEncodedAudioPacket(this._connectedTrack, t, e);
    }
  };
  var Gn = class extends qn {
    constructor(t) {
      if (super(), !je.includes(t)) throw new TypeError(`Invalid subtitle codec '${t}'. Must be one of: ${je.join(", ")}.`);
      this._codec = t;
    }
  };
  var ue = ["avc", "hevc", "vp9", "av1", "vp8", "prores"];
  var oe = ["pcm-s16", "pcm-s16be", "pcm-s24", "pcm-s24be", "pcm-s32", "pcm-s32be", "pcm-f32", "pcm-f32be", "pcm-f64", "pcm-f64be", "pcm-u8", "pcm-s8", "ulaw", "alaw"];
  var xr = ["aac", "opus", "mp3", "vorbis", "flac", "ac3", "eac3", "dts", "truehd"];
  var he = [...xr, ...oe];
  var je = ["webvtt"];
  var Ki = ["truehd"];
  var aa = [{ maxMacroblocks: 99, maxBitrate: 64e3, maxDpbMbs: 396, level: 10 }, { maxMacroblocks: 396, maxBitrate: 192e3, maxDpbMbs: 900, level: 11 }, { maxMacroblocks: 396, maxBitrate: 384e3, maxDpbMbs: 2376, level: 12 }, { maxMacroblocks: 396, maxBitrate: 768e3, maxDpbMbs: 2376, level: 13 }, { maxMacroblocks: 396, maxBitrate: 2e6, maxDpbMbs: 2376, level: 20 }, { maxMacroblocks: 792, maxBitrate: 4e6, maxDpbMbs: 4752, level: 21 }, { maxMacroblocks: 1620, maxBitrate: 4e6, maxDpbMbs: 8100, level: 22 }, { maxMacroblocks: 1620, maxBitrate: 1e7, maxDpbMbs: 8100, level: 30 }, { maxMacroblocks: 3600, maxBitrate: 14e6, maxDpbMbs: 18e3, level: 31 }, { maxMacroblocks: 5120, maxBitrate: 2e7, maxDpbMbs: 20480, level: 32 }, { maxMacroblocks: 8192, maxBitrate: 2e7, maxDpbMbs: 32768, level: 40 }, { maxMacroblocks: 8192, maxBitrate: 5e7, maxDpbMbs: 32768, level: 41 }, { maxMacroblocks: 8704, maxBitrate: 5e7, maxDpbMbs: 34816, level: 42 }, { maxMacroblocks: 22080, maxBitrate: 135e6, maxDpbMbs: 110400, level: 50 }, { maxMacroblocks: 36864, maxBitrate: 24e7, maxDpbMbs: 184320, level: 51 }, { maxMacroblocks: 36864, maxBitrate: 24e7, maxDpbMbs: 184320, level: 52 }, { maxMacroblocks: 139264, maxBitrate: 24e7, maxDpbMbs: 696320, level: 60 }, { maxMacroblocks: 139264, maxBitrate: 48e7, maxDpbMbs: 696320, level: 61 }, { maxMacroblocks: 139264, maxBitrate: 8e8, maxDpbMbs: 696320, level: 62 }];
  var zi = [{ maxPictureSize: 36864, maxBitrate: 2e5, level: 10 }, { maxPictureSize: 73728, maxBitrate: 8e5, level: 11 }, { maxPictureSize: 122880, maxBitrate: 18e5, level: 20 }, { maxPictureSize: 245760, maxBitrate: 36e5, level: 21 }, { maxPictureSize: 552960, maxBitrate: 72e5, level: 30 }, { maxPictureSize: 983040, maxBitrate: 12e6, level: 31 }, { maxPictureSize: 2228224, maxBitrate: 18e6, level: 40 }, { maxPictureSize: 2228224, maxBitrate: 3e7, level: 41 }, { maxPictureSize: 8912896, maxBitrate: 6e7, level: 50 }, { maxPictureSize: 8912896, maxBitrate: 12e7, level: 51 }, { maxPictureSize: 8912896, maxBitrate: 18e7, level: 52 }, { maxPictureSize: 35651584, maxBitrate: 18e7, level: 60 }, { maxPictureSize: 35651584, maxBitrate: 24e7, level: 61 }, { maxPictureSize: 35651584, maxBitrate: 48e7, level: 62 }];
  var dc = [{ maxPictureSize: 147456, maxHSize: 2048, maxVSize: 1152, maxBitrate: 15e5, tier: "M", level: 0 }, { maxPictureSize: 278784, maxHSize: 2816, maxVSize: 1584, maxBitrate: 3e6, tier: "M", level: 1 }, { maxPictureSize: 665856, maxHSize: 4352, maxVSize: 2448, maxBitrate: 6e6, tier: "M", level: 4 }, { maxPictureSize: 1065024, maxHSize: 5504, maxVSize: 3096, maxBitrate: 1e7, tier: "M", level: 5 }, { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 12e6, tier: "M", level: 8 }, { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 3e7, tier: "H", level: 8 }, { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 2e7, tier: "M", level: 9 }, { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 5e7, tier: "H", level: 9 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 3e7, tier: "M", level: 12 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 1e8, tier: "H", level: 12 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 4e7, tier: "M", level: 13 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 16e7, tier: "H", level: 13 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 6e7, tier: "M", level: 14 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 24e7, tier: "H", level: 14 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 6e7, tier: "M", level: 15 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 24e7, tier: "H", level: 15 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 6e7, tier: "M", level: 16 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 24e7, tier: "H", level: 16 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 1e8, tier: "M", level: 17 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 48e7, tier: "H", level: 17 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 16e7, tier: "M", level: 18 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 8e8, tier: "H", level: 18 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 16e7, tier: "M", level: 19 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 8e8, tier: "H", level: 19 }];
  var Xf = ".01.01.01.01.00";
  var $f = ".0.110.01.01.01.0";
  var Wr = ["ap4x", "ap4h", "apch", "apcn", "apcs", "apco"];
  var xa = ["dtsc", "dtsh", "dtsl", "dtse"];
  var mc = (i12) => {
    let t = i12.split("."), n = (1 << 7) + 1, a = Number(t[1]), s = t[2], o = Number(s.slice(0, -1)), c = (a << 5) + o, l = s.slice(-1) === "H" ? 1 : 0, u = Number(t[3]), d = u === 8 ? 0 : 1, m = u === 12 ? 1 : 0, f = t[4] ? Number(t[4]) : 0, p = t[5] ? Number(t[5][0]) : 1, g = t[5] ? Number(t[5][1]) : 1, h = t[5] ? Number(t[5][2]) : 0, y = (l << 7) + (d << 6) + (m << 5) + (f << 4) + (p << 3) + (g << 2) + h;
    return [n, c, y, 0];
  };
  var Ti = (i12) => {
    let { codec: t, codecDescription: e, colorSpace: r, avcCodecInfo: n, hevcCodecInfo: a, vp9CodecInfo: s, av1CodecInfo: o, proresFormat: c } = i12;
    if (t === "avc") {
      if (b(i12.avcType !== null), n) {
        let l = new Uint8Array([n.avcProfileIndication, n.profileCompatibility, n.avcLevelIndication]);
        return `avc${i12.avcType}.${ni(l)}`;
      }
      if (!e || e.byteLength < 4) throw new TypeError("AVC decoder description is not provided or is not at least 4 bytes long.");
      return `avc${i12.avcType}.${ni(e.subarray(1, 4))}`;
    } else if (t === "hevc") {
      b(i12.hevcType !== null);
      let l, u, d, m, f, p;
      if (a) l = a.generalProfileSpace, u = a.generalProfileIdc, d = Qc(a.generalProfileCompatibilityFlags), m = a.generalTierFlag, f = a.generalLevelIdc, p = [...a.generalConstraintIndicatorFlags];
      else {
        if (!e || e.byteLength < 23) throw new TypeError("HEVC decoder description is not provided or is not at least 23 bytes long.");
        let h = N(e), y = h.getUint8(1);
        l = y >> 6 & 3, u = y & 31, d = Qc(h.getUint32(2)), m = y >> 5 & 1, f = h.getUint8(12), p = [];
        for (let k = 0; k < 6; k++) p.push(h.getUint8(6 + k));
      }
      let g = `${i12.hevcType}.`;
      for (g += ["", "A", "B", "C"][l] + u, g += ".", g += d.toString(16).toUpperCase(), g += ".", g += m === 0 ? "L" : "H", g += f; p.length > 0 && p[p.length - 1] === 0; ) p.pop();
      return p.length > 0 && (g += ".", g += p.map((h) => h.toString(16).toUpperCase()).join(".")), g;
    } else {
      if (t === "vp8") return "vp8";
      if (t === "vp9") {
        let l = i12.width * i12.height, u = J(zi).level;
        for (let S of zi) if (l <= S.maxPictureSize) {
          u = S.level;
          break;
        }
        if (!s) return `vp09.00.${u.toString().padStart(2, "0")}.08`;
        let d = s.profile.toString().padStart(2, "0"), m = (s.level === 0 ? u : s.level).toString().padStart(2, "0"), f = s.bitDepth.toString().padStart(2, "0"), p = s.chromaSubsampling.toString().padStart(2, "0"), g = s.colourPrimaries.toString().padStart(2, "0"), h = s.transferCharacteristics.toString().padStart(2, "0"), y = s.matrixCoefficients.toString().padStart(2, "0"), k = s.videoFullRangeFlag.toString().padStart(2, "0"), T = `vp09.${d}.${m}.${f}.${p}`;
        return T += `.${g}.${h}.${y}.${k}`, T.endsWith(Xf) && (T = T.slice(0, -Xf.length)), T;
      } else if (t === "av1") {
        if (!o) {
          let S = i12.width * i12.height, w = J(dc).level;
          for (let A of dc) if (S <= A.maxPictureSize && i12.width <= A.maxHSize && i12.height <= A.maxVSize) {
            w = A.level;
            break;
          }
          return `av01.0.${w.toString().padStart(2, "0")}M.08`;
        }
        let l = o.profile, u = o.level.toString().padStart(2, "0"), d = o.tier ? "H" : "M", m = o.bitDepth.toString().padStart(2, "0"), f = o.monochrome ? "1" : "0", p = 100 * o.chromaSubsamplingX + 10 * o.chromaSubsamplingY + 1 * (o.chromaSubsamplingX && o.chromaSubsamplingY ? o.chromaSamplePosition : 0), g, h, y, k;
        Ts(o) ? (g = o.colourPrimaries, h = o.transferCharacteristics, y = o.matrixCoefficients, k = o.videoFullRangeFlag) : (g = r?.primaries ? vt[r.primaries] : 1, h = r?.transfer ? _t[r.transfer] : 1, y = r?.matrix ? Rt[r.matrix] : 1, k = r?.fullRange ? 1 : 0);
        let T = `av01.${l}.${u}${d}.${m}`;
        return T += `.${f}.${p.toString().padStart(3, "0")}`, T += `.${g.toString().padStart(2, "0")}`, T += `.${h.toString().padStart(2, "0")}`, T += `.${y.toString().padStart(2, "0")}`, T += `.${k}`, T.endsWith($f) && (T = T.slice(0, -$f.length)), T;
      } else {
        if (t === "prores") return c ?? "apch";
        t !== null && Z(t);
      }
    }
    throw new TypeError(`Unhandled codec '${t}'.`);
  };
  var ho = (i12) => {
    switch (i12.codec) {
      case "avc":
        {
          let t = i12.avcCodecInfo?.sequenceParameterSets[0];
          if (!t && i12.codecDescription && (t = fr(i12.codecDescription)?.sequenceParameterSets[0]), t) {
            let e = Gt(t);
            if (e) return { primaries: bt[e.colourPrimaries], transfer: yt[e.transferCharacteristics], matrix: kt[e.matrixCoefficients], fullRange: !!e.fullRangeFlag };
          }
        }
        break;
      case "hevc":
        {
          let t = i12.hevcCodecInfo?.arrays.find((e) => e.nalUnitType === 33)?.nalUnits[0];
          if (!t && i12.codecDescription && (t = gn(i12.codecDescription)?.arrays.find((e) => e.nalUnitType === 33)?.nalUnits[0]), t) {
            let e = Ni(t);
            if (e) return { primaries: bt[e.colourPrimaries], transfer: yt[e.transferCharacteristics], matrix: kt[e.matrixCoefficients], fullRange: !!e.fullRangeFlag };
          }
        }
        break;
      case "vp8":
        break;
      case "vp9":
        if (i12.vp9CodecInfo) return { primaries: bt[i12.vp9CodecInfo.colourPrimaries], transfer: yt[i12.vp9CodecInfo.transferCharacteristics], matrix: kt[i12.vp9CodecInfo.matrixCoefficients], fullRange: !!i12.vp9CodecInfo.videoFullRangeFlag };
        break;
      case "av1":
        if (i12.av1CodecInfo) return { primaries: bt[i12.av1CodecInfo.colourPrimaries], transfer: yt[i12.av1CodecInfo.transferCharacteristics], matrix: kt[i12.av1CodecInfo.matrixCoefficients], fullRange: !!i12.av1CodecInfo.videoFullRangeFlag };
        break;
      case "prores":
        if (i12.proresCodecInfo) return { primaries: bt[i12.proresCodecInfo.colourPrimaries], transfer: yt[i12.proresCodecInfo.transferCharacteristics], matrix: i12.proresCodecInfo.matrixCoefficients === 0 ? void 0 : kt[i12.proresCodecInfo.matrixCoefficients], fullRange: i12.proresCodecInfo.fullRange };
        break;
    }
    return { primaries: void 0, transfer: void 0, matrix: void 0, fullRange: void 0 };
  };
  var In = (i12) => {
    let { codec: t, codecDescription: e, aacCodecInfo: r, dtsFormat: n } = i12;
    if (t === "aac") {
      if (!r) throw new TypeError("AAC codec info must be provided.");
      if (r.isMpeg2) return "mp4a.67";
      {
        let a;
        return r.objectType !== null ? a = r.objectType : a = Tt(e).objectType, `mp4a.40.${a}`;
      }
    } else {
      if (t === "mp3") return "mp3";
      if (t === "opus") return "opus";
      if (t === "vorbis") return "vorbis";
      if (t === "flac") return "flac";
      if (t === "ac3") return "ac-3";
      if (t === "eac3") return "ec-3";
      if (t === "dts") return n ?? "dtsc";
      if (t === "truehd") return "mlpa";
      if (t && oe.includes(t)) return t;
    }
    throw new TypeError(`Unhandled codec '${t}'.`);
  };
  var uc = (i12, t) => {
    switch (i12) {
      case "aac": {
        if (!t.description) return 1024 / t.sampleRate;
        let e = Tt(G(t.description));
        if (e.coreSampleRate === null) throw new Error("Invalid AAC sampling frequency index.");
        return e.frameLength / e.coreSampleRate;
      }
      case "opus":
        return Du;
      case "mp3": {
        let { sampleRate: e, numberOfChannels: r } = t, n = e >= 32e3, a = n ? 1152 : 576, s = n ? 32e3 : 8e3, o = n ? 511 : 255, c = n ? r === 1 ? 17 : 32 : r === 1 ? 9 : 17, u = Math.floor(a / 8 * s / e) - 4 - c;
        return (1 + Math.ceil(o / u)) * a / e;
      }
      case "vorbis": {
        b(t.description);
        let e = G(t.description), r = 1, n = 2;
        for (; n > 0; ) e[r++] < 255 && n--;
        return (1 << (e[r + 28] >> 4)) / 2 / t.sampleRate;
      }
      case "ac3":
      case "eac3":
        return 256 / t.sampleRate;
      case "dts":
        return 512 / t.sampleRate;
      case "flac":
      case "truehd":
      case "pcm-s16":
      case "pcm-s16be":
      case "pcm-s24":
      case "pcm-s24be":
      case "pcm-s32":
      case "pcm-s32be":
      case "pcm-f32":
      case "pcm-f32be":
      case "pcm-f64":
      case "pcm-f64be":
      case "pcm-u8":
      case "pcm-s8":
      case "ulaw":
      case "alaw":
        return 0;
      default:
        Z(i12), b(false);
    }
  };
  var tt = 48e3;
  var Du = 0.4;
  var Jf = /^pcm-([usf])(\d+)(be)?$/;
  var Fe = (i12) => {
    if (b(oe.includes(i12)), i12 === "ulaw") return { dataType: "ulaw", sampleSize: 1, littleEndian: true, silentValue: 255 };
    if (i12 === "alaw") return { dataType: "alaw", sampleSize: 1, littleEndian: true, silentValue: 213 };
    let t = Jf.exec(i12);
    b(t);
    let e;
    t[1] === "u" ? e = "unsigned" : t[1] === "s" ? e = "signed" : e = "float";
    let r = Number(t[2]) / 8, n = t[3] !== "be", a = i12 === "pcm-u8" ? 2 ** 7 : 0;
    return { dataType: e, sampleSize: r, littleEndian: n, silentValue: a };
  };
  var at = (i12) => i12.startsWith("avc1") || i12.startsWith("avc3") ? "avc" : i12.startsWith("hev1") || i12.startsWith("hvc1") ? "hevc" : i12 === "vp8" ? "vp8" : i12.startsWith("vp09") ? "vp9" : i12.startsWith("av01") ? "av1" : Wr.includes(i12) ? "prores" : i12 === "mp3" || i12 === "mp4a.69" || i12 === "mp4a.6B" || i12 === "mp4a.6b" || i12 === "mp4a.40.34" ? "mp3" : i12.startsWith("mp4a.40.") || i12 === "mp4a.67" ? "aac" : i12 === "opus" || i12 === "Opus" ? "opus" : i12 === "vorbis" ? "vorbis" : i12 === "flac" || i12 === "fLaC" ? "flac" : i12 === "ac-3" || i12 === "ac3" ? "ac3" : i12 === "ec-3" || i12 === "eac3" ? "eac3" : xa.includes(i12) ? "dts" : i12 === "mlpa" ? "truehd" : i12 === "ulaw" ? "ulaw" : i12 === "alaw" ? "alaw" : Jf.test(i12) ? i12 : i12 === "webvtt" ? "webvtt" : null;
  var Og = ["avc1", "avc3", "hev1", "hvc1", "vp8", "vp09", "av01", ...Wr];
  var Dg = /^(avc1|avc3)\.[0-9a-fA-F]{6}$/;
  var Vg = /^(hev1|hvc1)\.(?:[ABC]?\d+)\.[0-9a-fA-F]{1,8}\.[LH]\d+(?:\.[0-9a-fA-F]{1,2}){0,6}$/;
  var Ug = /^vp09(?:\.\d{2}){3}(?:(?:\.\d{2}){5})?$/;
  var zg = /^av01\.\d\.\d{2}[MH]\.\d{2}(?:\.\d\.\d{3}\.\d{2}\.\d{2}\.\d{2}\.\d)?$/;
  var Cr = (i12, t) => {
    if (!i12) throw new TypeError("Video chunk metadata must be provided.");
    if (typeof i12 != "object") throw new TypeError("Video chunk metadata must be an object.");
    if (!i12.decoderConfig) throw new TypeError("Video chunk metadata must include a decoder configuration.");
    if (typeof i12.decoderConfig != "object") throw new TypeError("Video chunk metadata decoder configuration must be an object.");
    if (typeof i12.decoderConfig.codec != "string") throw new TypeError("Video chunk metadata decoder configuration must specify a codec string.");
    if (!Og.some((e) => i12.decoderConfig.codec.startsWith(e))) throw new TypeError("Video chunk metadata decoder configuration codec string must be a valid video codec string as specified in the Mediabunny Codec Registry.");
    if (!Number.isInteger(i12.decoderConfig.codedWidth) || i12.decoderConfig.codedWidth <= 0) throw new TypeError("Video chunk metadata decoder configuration must specify a valid codedWidth (positive integer).");
    if (!Number.isInteger(i12.decoderConfig.codedHeight) || i12.decoderConfig.codedHeight <= 0) throw new TypeError("Video chunk metadata decoder configuration must specify a valid codedHeight (positive integer).");
    if (i12.decoderConfig.displayAspectWidth !== void 0 && (!Number.isInteger(i12.decoderConfig.displayAspectWidth) || i12.decoderConfig.displayAspectWidth <= 0)) throw new TypeError("Video chunk metadata decoder configuration displayAspectWidth, when defined, must be a positive integer.");
    if (i12.decoderConfig.displayAspectHeight !== void 0 && (!Number.isInteger(i12.decoderConfig.displayAspectHeight) || i12.decoderConfig.displayAspectHeight <= 0)) throw new TypeError("Video chunk metadata decoder configuration displayAspectHeight, when defined, must be a positive integer.");
    if (i12.decoderConfig.displayAspectWidth !== void 0 != (i12.decoderConfig.displayAspectHeight !== void 0)) throw new TypeError("Video chunk metadata decoder configuration must specify both displayAspectWidth and displayAspectHeight, or neither.");
    if (i12.decoderConfig.description !== void 0 && !Rr(i12.decoderConfig.description)) throw new TypeError("Video chunk metadata decoder configuration description, when defined, must be an ArrayBuffer or an ArrayBuffer view.");
    if (i12.decoderConfig.colorSpace !== void 0) {
      let { colorSpace: e } = i12.decoderConfig;
      if (typeof e != "object") throw new TypeError("Video chunk metadata decoder configuration colorSpace, when provided, must be an object.");
      let r = Object.keys(vt);
      if (e.primaries != null && !r.includes(e.primaries)) throw new TypeError(`Video chunk metadata decoder configuration colorSpace primaries, when defined, must be one of ${r.join(", ")}.`);
      let n = Object.keys(_t);
      if (e.transfer != null && !n.includes(e.transfer)) throw new TypeError(`Video chunk metadata decoder configuration colorSpace transfer, when defined, must be one of ${n.join(", ")}.`);
      let a = Object.keys(Rt);
      if (e.matrix != null && !a.includes(e.matrix)) throw new TypeError(`Video chunk metadata decoder configuration colorSpace matrix, when defined, must be one of ${a.join(", ")}.`);
      if (e.fullRange != null && typeof e.fullRange != "boolean") throw new TypeError("Video chunk metadata decoder configuration colorSpace fullRange, when defined, must be a boolean.");
    }
    if (i12.decoderConfig.codec.startsWith("avc1") || i12.decoderConfig.codec.startsWith("avc3")) {
      if (!Dg.test(i12.decoderConfig.codec)) throw new TypeError("Video chunk metadata decoder configuration codec string for AVC must be a valid AVC codec string as specified in Section 3.4 of RFC 6381.");
    } else if (i12.decoderConfig.codec.startsWith("hev1") || i12.decoderConfig.codec.startsWith("hvc1")) {
      if (!Vg.test(i12.decoderConfig.codec)) throw new TypeError("Video chunk metadata decoder configuration codec string for HEVC must be a valid HEVC codec string as specified in Section E.3 of ISO 14496-15.");
    } else if (i12.decoderConfig.codec.startsWith("vp8")) {
      if (i12.decoderConfig.codec !== "vp8") throw new TypeError('Video chunk metadata decoder configuration codec string for VP8 must be "vp8".');
    } else if (i12.decoderConfig.codec.startsWith("vp09")) {
      if (!Ug.test(i12.decoderConfig.codec)) throw new TypeError('Video chunk metadata decoder configuration codec string for VP9 must be a valid VP9 codec string as specified in Section "Codecs Parameter String" of https://www.webmproject.org/vp9/mp4/.');
    } else if (i12.decoderConfig.codec.startsWith("av01")) {
      if (!zg.test(i12.decoderConfig.codec)) throw new TypeError('Video chunk metadata decoder configuration codec string for AV1 must be a valid AV1 codec string as specified in Section "Codecs Parameter String" of https://aomediacodec.github.io/av1-isobmff/.');
    } else if (Wr.some((e) => i12.decoderConfig.codec.startsWith(e)) && !Wr.some((e) => i12.decoderConfig.codec === e)) throw new TypeError(`Video chunk metadata decoder configuration codec string for ProRes must be one of the valid ProRes four-character codes: ${Wr.join(", ")}.`);
    if (t !== null && at(i12.decoderConfig.codec) !== t) throw new TypeError(`Video chunk metadata decoder configuration codec string '${i12.decoderConfig.codec}' does not fit to the track codec '${t}'.`);
  };
  var Ng = ["mp4a", "mp3", "opus", "vorbis", "flac", "ulaw", "alaw", "pcm", "ac-3", "ec-3", "dts", "mlpa"];
  var Re = (i12, t) => {
    if (!i12) throw new TypeError("Audio chunk metadata must be provided.");
    if (typeof i12 != "object") throw new TypeError("Audio chunk metadata must be an object.");
    if (!i12.decoderConfig) throw new TypeError("Audio chunk metadata must include a decoder configuration.");
    if (typeof i12.decoderConfig != "object") throw new TypeError("Audio chunk metadata decoder configuration must be an object.");
    if (typeof i12.decoderConfig.codec != "string") throw new TypeError("Audio chunk metadata decoder configuration must specify a codec string.");
    if (!Ng.some((e) => i12.decoderConfig.codec.startsWith(e))) throw new TypeError("Audio chunk metadata decoder configuration codec string must be a valid audio codec string as specified in the Mediabunny Codec Registry.");
    if (!Number.isInteger(i12.decoderConfig.sampleRate) || i12.decoderConfig.sampleRate <= 0) throw new TypeError("Audio chunk metadata decoder configuration must specify a valid sampleRate (positive integer).");
    if (!Number.isInteger(i12.decoderConfig.numberOfChannels) || i12.decoderConfig.numberOfChannels <= 0) throw new TypeError("Audio chunk metadata decoder configuration must specify a valid numberOfChannels (positive integer).");
    if (i12.decoderConfig.description !== void 0 && !Rr(i12.decoderConfig.description)) throw new TypeError("Audio chunk metadata decoder configuration description, when defined, must be an ArrayBuffer or an ArrayBuffer view.");
    if (i12.decoderConfig.codec.startsWith("mp4a") && i12.decoderConfig.codec !== "mp4a.69" && i12.decoderConfig.codec !== "mp4a.6B" && i12.decoderConfig.codec !== "mp4a.6b") {
      if (!["mp4a.40.2", "mp4a.40.02", "mp4a.40.5", "mp4a.40.05", "mp4a.40.29", "mp4a.40.42", "mp4a.67"].includes(i12.decoderConfig.codec)) throw new TypeError("Audio chunk metadata decoder configuration codec string for AAC must be a valid AAC codec string as specified in https://www.w3.org/TR/webcodecs-aac-codec-registration/.");
    } else if (i12.decoderConfig.codec.startsWith("mp3") || i12.decoderConfig.codec.startsWith("mp4a")) {
      if (i12.decoderConfig.codec !== "mp3" && i12.decoderConfig.codec !== "mp4a.69" && i12.decoderConfig.codec !== "mp4a.6B" && i12.decoderConfig.codec !== "mp4a.6b") throw new TypeError('Audio chunk metadata decoder configuration codec string for MP3 must be "mp3", "mp4a.69" or "mp4a.6B".');
    } else if (i12.decoderConfig.codec.startsWith("opus")) {
      if (i12.decoderConfig.codec !== "opus") throw new TypeError('Audio chunk metadata decoder configuration codec string for Opus must be "opus".');
      if (i12.decoderConfig.description && i12.decoderConfig.description.byteLength < 18) throw new TypeError("Audio chunk metadata decoder configuration description, when specified, is expected to be an Identification Header as specified in Section 5.1 of RFC 7845.");
    } else if (i12.decoderConfig.codec.startsWith("vorbis")) {
      if (i12.decoderConfig.codec !== "vorbis") throw new TypeError('Audio chunk metadata decoder configuration codec string for Vorbis must be "vorbis".');
      if (!i12.decoderConfig.description) throw new TypeError("Audio chunk metadata decoder configuration for Vorbis must include a description, which is expected to adhere to the format described in https://www.w3.org/TR/webcodecs-vorbis-codec-registration/.");
    } else if (i12.decoderConfig.codec.startsWith("flac")) {
      if (i12.decoderConfig.codec !== "flac") throw new TypeError('Audio chunk metadata decoder configuration codec string for FLAC must be "flac".');
      if (!i12.decoderConfig.description || i12.decoderConfig.description.byteLength < 42) throw new TypeError("Audio chunk metadata decoder configuration for FLAC must include a description, which is expected to adhere to the format described in https://www.w3.org/TR/webcodecs-flac-codec-registration/.");
    } else if (i12.decoderConfig.codec.startsWith("ac-3") || i12.decoderConfig.codec.startsWith("ac3")) {
      if (i12.decoderConfig.codec !== "ac-3") throw new TypeError('Audio chunk metadata decoder configuration codec string for AC-3 must be "ac-3".');
    } else if (i12.decoderConfig.codec.startsWith("ec-3") || i12.decoderConfig.codec.startsWith("eac3")) {
      if (i12.decoderConfig.codec !== "ec-3") throw new TypeError('Audio chunk metadata decoder configuration codec string for EC-3 must be "ec-3".');
    } else if (i12.decoderConfig.codec.startsWith("dts")) {
      if (!xa.includes(i12.decoderConfig.codec)) throw new TypeError(`Audio chunk metadata decoder configuration codec string for DTS must be one of the following four-character codes: ${xa.join(", ")}.`);
    } else if (i12.decoderConfig.codec.startsWith("mlpa")) {
      if (i12.decoderConfig.codec !== "mlpa") throw new TypeError('Audio chunk metadata decoder configuration codec string for TrueHD must be "mlpa".');
    } else if ((i12.decoderConfig.codec.startsWith("pcm") || i12.decoderConfig.codec.startsWith("ulaw") || i12.decoderConfig.codec.startsWith("alaw")) && !oe.includes(i12.decoderConfig.codec)) throw new TypeError(`Audio chunk metadata decoder configuration codec string for PCM must be one of the supported PCM codecs (${oe.join(", ")}).`);
    if (t !== null && at(i12.decoderConfig.codec) !== t) throw new TypeError(`Audio chunk metadata decoder configuration codec string '${i12.decoderConfig.codec}' does not fit to the track codec '${t}'.`);
  };
  var fc = (i12) => {
    if (!i12) throw new TypeError("Subtitle metadata must be provided.");
    if (typeof i12 != "object") throw new TypeError("Subtitle metadata must be an object.");
    if (!i12.config) throw new TypeError("Subtitle metadata must include a config object.");
    if (typeof i12.config != "object") throw new TypeError("Subtitle metadata config must be an object.");
    if (typeof i12.config.description != "string") throw new TypeError("Subtitle metadata config description must be a string.");
  };
  var Ce = class {
    constructor(t) {
      this.mutex = new Pe();
      this.trackPacketOrderValidators = /* @__PURE__ */ new WeakMap();
      this.output = t;
    }
    async onTrackClose(t) {
    }
    validateTimestamp(t, e, r) {
      let n = this.trackPacketOrderValidators.get(t);
      n || (n = new Qn(), this.trackPacketOrderValidators.set(t, n));
      let a = r ? "key" : "delta";
      if (n.digest(e, a)) return;
      if (n.maxTimestamp === null) throw new Error("First packet must be a key packet.");
      let s = a === "key" ? n.maxTimestamp : n.maxTimestampBeforeLastKeyPacket;
      throw new Error(`Timestamps cannot be smaller than the largest timestamp of the previous GOP (a GOP begins with a key packet and ends right before the next key packet). Got ${e}s, but largest timestamp is ${s}s.`);
    }
  };
  var Qn = class {
    constructor() {
      this.maxTimestamp = null;
      this.maxTimestampBeforeLastKeyPacket = null;
    }
    check(t, e) {
      if (this.maxTimestamp === null) return e === "key";
      let r = e === "key" ? this.maxTimestamp : this.maxTimestampBeforeLastKeyPacket;
      return r === null || t >= r;
    }
    digest(t, e) {
      return this.check(t, e) ? (e === "key" && (this.maxTimestampBeforeLastKeyPacket = this.maxTimestamp), this.maxTimestamp = Math.max(this.maxTimestamp ?? -1 / 0, t), true) : false;
    }
  };
  var ep = new Uint8Array([102, 76, 97, 67]);
  var gc = 2 ** 24 - 1;
  var en = class {
    constructor(t) {
      this.writer = t;
      this.helper = new Uint8Array(8);
      this.helperView = new DataView(this.helper.buffer);
      this.offsets = /* @__PURE__ */ new WeakMap();
    }
    writeU32(t) {
      this.helperView.setUint32(0, t, false), this.writer.write(this.helper.subarray(0, 4));
    }
    writeU64(t) {
      this.helperView.setUint32(0, Math.floor(t / 2 ** 32), false), this.helperView.setUint32(4, t, false), this.writer.write(this.helper.subarray(0, 8));
    }
    writeAscii(t) {
      for (let e = 0; e < t.length; e++) this.helperView.setUint8(e % 8, t.charCodeAt(e)), e % 8 === 7 && this.writer.write(this.helper);
      t.length % 8 !== 0 && this.writer.write(this.helper.subarray(0, t.length % 8));
    }
    writeBox(t) {
      if (this.offsets.set(t, this.writer.getPos()), t.contents && !t.children) this.writeBoxHeader(t, t.size ?? t.contents.byteLength + 8), this.writer.write(t.contents);
      else {
        let e = this.writer.getPos();
        if (this.writeBoxHeader(t, 0), t.contents && this.writer.write(t.contents), t.children) for (let a of t.children) a && this.writeBox(a);
        let r = this.writer.getPos(), n = t.size ?? r - e;
        this.writer.seek(e), this.writeBoxHeader(t, n), this.writer.seek(r);
      }
    }
    writeBoxHeader(t, e) {
      this.writeU32(t.largeSize ? 1 : e), this.writeAscii(t.type), t.largeSize && this.writeU64(e);
    }
    measureBoxHeader(t) {
      return 8 + (t.largeSize ? 8 : 0);
    }
    patchBox(t) {
      let e = this.offsets.get(t);
      b(e !== void 0);
      let r = this.writer.getPos();
      this.writer.seek(e), this.writeBox(t), this.writer.seek(r);
    }
    measureBox(t) {
      if (t.contents && !t.children) return this.measureBoxHeader(t) + t.contents.byteLength;
      {
        let e = this.measureBoxHeader(t);
        if (t.contents && (e += t.contents.byteLength), t.children) for (let r of t.children) r && (e += this.measureBox(r));
        return e;
      }
    }
  };
  var Q = new Uint8Array(8);
  var Pt = new DataView(Q.buffer);
  var Te = (i12) => [(i12 % 256 + 256) % 256];
  var W = (i12) => (Pt.setUint16(0, i12, false), [Q[0], Q[1]]);
  var ja = (i12) => (Pt.setInt16(0, i12, false), [Q[0], Q[1]]);
  var np = (i12) => (Pt.setUint32(0, i12, false), [Q[1], Q[2], Q[3]]);
  var M = (i12) => (Pt.setUint32(0, i12, false), [Q[0], Q[1], Q[2], Q[3]]);
  var Jt = (i12) => (Pt.setInt32(0, i12, false), [Q[0], Q[1], Q[2], Q[3]]);
  var er = (i12) => (Pt.setUint32(0, Math.floor(i12 / 2 ** 32), false), Pt.setUint32(4, i12, false), [Q[0], Q[1], Q[2], Q[3], Q[4], Q[5], Q[6], Q[7]]);
  var tp = (i12) => (Pt.setInt32(0, Math.floor(i12 / 2 ** 32), false), Pt.setUint32(4, i12, false), [Q[0], Q[1], Q[2], Q[3], Q[4], Q[5], Q[6], Q[7]]);
  var Wg = (i12) => (Pt.setFloat64(0, i12, false), [Q[0], Q[1], Q[2], Q[3], Q[4], Q[5], Q[6], Q[7]]);
  var ap = (i12) => (Pt.setInt16(0, 2 ** 8 * i12, false), [Q[0], Q[1]]);
  var Lt = (i12) => (Pt.setInt32(0, 2 ** 16 * i12, false), [Q[0], Q[1], Q[2], Q[3]]);
  var Vu = (i12) => (Pt.setInt32(0, 2 ** 30 * i12, false), [Q[0], Q[1], Q[2], Q[3]]);
  var Uu = (i12, t) => {
    let e = [], r = i12;
    do {
      let n = r & 127;
      r >>= 7, e.length > 0 && (n |= 128), e.push(n), t !== void 0 && t--;
    } while (r > 0 || t);
    return e.reverse();
  };
  var se = (i12, t = false) => {
    let e = Array(i12.length).fill(null).map((r, n) => i12.charCodeAt(n));
    return t && e.push(0), e;
  };
  var sp = (i12) => [Lt(i12[0]), Lt(i12[1]), Vu(i12[2]), Lt(i12[3]), Lt(i12[4]), Vu(i12[5]), Lt(i12[6]), Lt(i12[7]), Vu(i12[8])];
  var q = (i12, t, e) => ({ type: i12, contents: t && new Uint8Array(t.flat(10)), children: e });
  var re = (i12, t, e, r, n) => q(i12, [Te(t), np(e), r ?? []], n);
  var op = (i12) => i12.isQuickTime ? q("ftyp", [se("qt  "), M(512), se("qt  ")]) : i12.fragmented ? i12.cmaf ? q("ftyp", [se("iso5"), M(512), se("iso5"), se("iso6"), se("mp41"), se("cmfc"), se("dash")]) : q("ftyp", [se("iso5"), M(512), se("iso5"), se("iso6"), se("mp41")]) : q("ftyp", [se("isom"), M(512), se("isom"), i12.holdsAvc ? se("avc1") : [], se("mp41")]);
  var Nu = () => q("styp", [se("iso5"), M(0), se("iso5"), se("iso6"), se("mp41"), se("cmfc"), se("dash")]);
  var Lu = (i12, t) => {
    b(t < 2 ** 31);
    let e = Math.max(0, i12.minWrittenTimestamp), r = Math.max(0, i12.maxWrittenEndTimestamp - e);
    Number.isFinite(r) || (r = 0);
    let n = le(r, ut);
    if (n >= 2 ** 32) throw new Error("CMAF segments must be shorter than 20.712612 hours.");
    return re("sidx", 1, 0, [M(1), M(ut), er(le(e, ut)), er(0), W(0), W(1), M(t), M(n), M(0)]);
  };
  var Xa = (i12) => ({ type: "mdat", largeSize: i12 });
  var cp = (i12) => ({ type: "free", size: i12 });
  var jn = (i12) => q("moov", void 0, [qg(i12.creationTime, i12.trackDatas), ...i12.trackDatas.map((t) => Kg(t, i12.creationTime)), i12.isFragmented ? Rb(i12.trackDatas) : null, Nb(i12)]);
  var qg = (i12, t) => {
    let e = Math.max(0, ...t.map((s) => Math.max(0, le(tn(s), ut) + le(s.startTimestampOffset ?? 0, ut)))), r = Math.max(0, ...t.map((s) => s.track.id)) + 1, n = !nr(i12) || !nr(e), a = n ? er : M;
    return re("mvhd", +n, 0, [a(i12), a(i12), M(ut), a(e), Lt(1), ap(1), Array(10).fill(0), sp(ri), Array(24).fill(0), M(r)]);
  };
  var Kg = (i12, t) => {
    let e = Tp(i12), r = i12.startTimestampOffset !== null && i12.startTimestampOffset !== 0;
    return q("trak", void 0, [Gg(i12, t), r ? Qg(i12) : null, jg(i12, t), e.name !== void 0 ? q("udta", void 0, [q("name", [...Y.encode(e.name)])]) : null]);
  };
  var Gg = (i12, t) => {
    let e = Math.max(0, le(tn(i12), ut) + le(i12.startTimestampOffset ?? 0, ut)), r = !nr(t) || !nr(e), n = r ? er : M, a;
    if (i12.type === "video" && i12.track.metadata.transformationMatrix) a = i12.track.metadata.transformationMatrix;
    else if (i12.type === "video") {
      let { rotation: c, flip: l } = i12.track.metadata, u = ir(cn(c ?? 0), rs(l ? -1 : 1, 1));
      a = ts(u, i12.info.width, i12.info.height);
    } else a = ri;
    let s = 2;
    i12.track.metadata.disposition?.default !== false && (s |= 1);
    let o = i12.type === "video" ? 0 : i12.type === "audio" ? 1 : i12.type === "subtitle" ? 2 : Z(i12);
    return re("tkhd", +r, s, [n(t), n(t), M(i12.track.id), M(0), n(e), Array(8).fill(0), W(0), W(o), ap(i12.type === "audio" ? 1 : 0), W(0), sp(a), Lt(i12.type === "video" ? i12.info.width : 0), Lt(i12.type === "video" ? i12.info.height : 0)]);
  };
  var Qg = (i12) => {
    let t = i12.startTimestampOffset;
    if (b(t !== null), t > 0) {
      let e = le(t, ut), r = le(tn(i12), ut), n = !nr(e) || !nr(r), a = n ? er : M, s = n ? tp : Jt;
      return q("edts", void 0, [re("elst", n ? 1 : 0, 0, [M(2), a(e), s(-1), Lt(1), a(r), s(0), Lt(1)])]);
    } else {
      let e = le(-t, i12.timescale), r = Math.max(0, le(tn(i12), ut) + le(t, ut)), n = !Kc(e) || !nr(r), a = n ? er : M, s = n ? tp : Jt;
      return q("edts", void 0, [re("elst", n ? 1 : 0, 0, [M(1), a(r), s(e), Lt(1)])]);
    }
  };
  var jg = (i12, t) => q("mdia", void 0, [Xg(i12, t), Hu(true, $g[i12.type], Yg[i12.type], void 0, i12.muxer.isQuickTime), Zg(i12)]);
  var Xg = (i12, t) => {
    let e = le(tn(i12), i12.timescale), r = !nr(t) || !nr(e), n = r ? er : M;
    return re("mdhd", +r, 0, [n(t), n(t), M(i12.timescale), n(e), W(kp(i12.track.metadata.languageCode ?? ce)), W(0)]);
  };
  var $g = { video: "vide", audio: "soun", subtitle: "text" };
  var Yg = { video: "MediabunnyVideoHandler", audio: "MediabunnySoundHandler", subtitle: "MediabunnyTextHandler" };
  var Hu = (i12, t, e, r = "\0\0\0\0", n = false) => re("hdlr", 0, 0, [i12 ? se("mhlr") : M(0), se(t), se(r), M(0), M(0), n ? [Te(e.length), se(e)] : se(e, true)]);
  var Zg = (i12) => q("minf", void 0, [rb[i12.type](), ib(), sb(i12)]);
  var Jg = () => re("vmhd", 0, 1, [W(0), W(0), W(0), W(0)]);
  var eb = () => re("smhd", 0, 0, [W(0), W(0)]);
  var tb = () => re("nmhd", 0, 0);
  var rb = { video: Jg, audio: eb, subtitle: tb };
  var ib = () => q("dinf", void 0, [nb()]);
  var nb = () => re("dref", 0, 0, [M(1)], [ab()]);
  var ab = () => re("url ", 0, 1);
  var sb = (i12) => {
    let t = i12.compositionTimeOffsetTable.length > 1 || i12.compositionTimeOffsetTable.some((e) => e.sampleCompositionTimeOffset !== 0);
    return q("stbl", void 0, [ob(i12), xb(i12), t ? vb(i12) : null, t ? _b(i12) : null, Pb(i12), Eb(i12), Ib(i12), Cb(i12), ...dp(i12.samples, false)]);
  };
  var ob = (i12) => {
    let t;
    if (i12.type === "video") t = cb(Kb(i12.track.source._codec, i12.info.decoderConfig.codec), i12);
    else if (i12.type === "audio") {
      let e = yp(i12.track.source._codec, i12.info.decoderConfig.codec, i12.muxer.isQuickTime);
      b(e), t = pb(e, i12);
    } else i12.type === "subtitle" && (t = Sb(jb[i12.track.source._codec], i12));
    return b(t), re("stsd", 0, 0, [M(1)], [t]);
  };
  var cb = (i12, t) => q(i12, [Array(6).fill(0), W(1), W(0), W(0), Array(12).fill(0), W(t.info.width), W(t.info.height), M(4718592), M(4718592), M(0), W(1), Te(zr.length), se(zr), Array(31 - zr.length).fill(0), W(t.info.hasAlphaChannel ? 32 : 24), ja(65535)], [Gb[t.track.source._codec]?.(t) ?? null, lb(t), ns(t.info.decoderConfig.colorSpace) ? null : ub(t), Wu(t)]);
  var Wu = (i12) => i12.avgBitrate === 0 && i12.maxBitrate === 0 ? null : q("btrt", [M(0), M(i12.maxBitrate), M(i12.avgBitrate)]);
  var lb = (i12) => i12.info.pixelAspectRatio.num === i12.info.pixelAspectRatio.den ? null : q("pasp", [M(i12.info.pixelAspectRatio.num), M(i12.info.pixelAspectRatio.den)]);
  var ub = (i12) => {
    let t = i12.info.decoderConfig.colorSpace;
    return q("colr", [se(i12.muxer.isQuickTime ? "nclc" : "nclx"), W(t?.primaries != null ? vt[t.primaries] : 2), W(t?.transfer != null ? _t[t.transfer] : 2), W(t?.matrix != null ? Rt[t.matrix] : 2), i12.muxer.isQuickTime ? [] : Te((t?.fullRange ? 1 : 0) << 7)]);
  };
  var db = (i12) => i12.info.decoderConfig && q("avcC", [...G(i12.info.decoderConfig.description)]);
  var mb = (i12) => i12.info.decoderConfig && q("hvcC", [...G(i12.info.decoderConfig.description)]);
  var rp = (i12) => {
    if (!i12.info.decoderConfig) return null;
    let t = i12.info.decoderConfig, e = t.codec.split("."), r = Number(e[1]), n = Number(e[2]), a = e[3] ? Number(e[3]) : 8, s = e[4] ? Number(e[4]) : 1, o = e[8] ? Number(e[8]) : Number(t.colorSpace?.fullRange ?? 0), c = (a << 4) + (s << 1) + o, l = e[5] ? Number(e[5]) : t.colorSpace?.primaries ? vt[t.colorSpace.primaries] : 1, u = e[6] ? Number(e[6]) : t.colorSpace?.transfer ? _t[t.colorSpace.transfer] : 1, d = e[7] ? Number(e[7]) : t.colorSpace?.matrix ? Rt[t.colorSpace.matrix] : 1;
    return re("vpcC", 1, 0, [Te(r), Te(n), Te(c), Te(l), Te(u), Te(d), W(0)]);
  };
  var fb = (i12) => q("av1C", mc(i12.info.decoderConfig.codec));
  var pb = (i12, t) => {
    let e = 0, r, n = 16, a = t.info.sampleRate, s = Qb(t.track.source._codec, t.muxer.isQuickTime)?.(t) ?? null, o = oe.includes(t.track.source._codec);
    if (o) {
      let c = t.track.source._codec, { sampleSize: l } = Fe(c);
      n = 8 * l;
    } else if (t.track.source._codec === "flac") {
      let c = t.info.decoderConfig?.description;
      b(c);
      let l = new K(G(c));
      for (l.skipBits(167), n = l.readBits(5) + 1; a >= 2 ** 16; ) a = Math.floor(a / 2);
    }
    if (t.muxer.isQuickTime && t.track.source._codec !== "truehd" && (e = t.info.sampleRate < 2 ** 16 && t.info.numberOfChannels <= 2 ? 1 : 2), e === 0) r = [Array(6).fill(0), W(1), W(e), W(0), M(0), W(t.info.numberOfChannels), W(n), W(0), W(0), t.track.source._codec === "truehd" ? M(t.info.sampleRate) : [W(a < 2 ** 16 ? a : 0), W(0)]];
    else if (e === 1) {
      let c = o ? 0 : -2;
      r = [Array(6).fill(0), W(1), W(e), W(0), M(0), W(t.info.numberOfChannels), W(Math.min(n, 16)), ja(c), W(0), W(t.info.sampleRate < 2 ** 16 ? t.info.sampleRate : 0), W(0), o ? [M(1), M(n / 8), M(t.info.numberOfChannels * n / 8)] : [M(0), M(0), M(0)], M(2)];
    } else if (e === 2) {
      let c = 0;
      if (o) {
        let { dataType: l, littleEndian: u } = Fe(t.track.source._codec);
        l !== "ulaw" && l !== "alaw" && (i12 = "lpcm", s = null, c = (l === "float" ? 1 : 0) | (u ? 0 : 2) | (l === "signed" ? 4 : 0) | 8);
      }
      r = [Array(6).fill(0), W(1), W(e), W(0), M(0), W(3), W(16), ja(-2), W(0), M(65536), M(72), Wg(t.info.sampleRate), M(t.info.numberOfChannels), M(2130706432), o ? [M(n), M(c), M(t.info.numberOfChannels * n / 8), M(1)] : [M(0), M(0), M(0), M(0)]];
    } else Z(e), b(false);
    return q(i12, r, [(i12 === "ipcm" || i12 === "fpcm") && t.info.sampleRate >= 2 ** 16 ? hb(t) : null, s, Wu(t)]);
  };
  var hb = (i12) => re("srat", 0, 0, [M(i12.info.sampleRate)]);
  var zu = (i12) => {
    let t;
    switch (i12.track.source._codec) {
      case "aac":
        t = 64;
        break;
      case "mp3":
        t = 107;
        break;
      case "vorbis":
        t = 221;
        break;
      default:
        throw new Error(`Unhandled audio codec: ${i12.track.source._codec}`);
    }
    let e = [...Te(t), ...Te(21), ...np(0), ...M(i12.maxBitrate), ...M(i12.avgBitrate)];
    if (i12.info.decoderConfig.description) {
      let r = G(i12.info.decoderConfig.description);
      e = [...e, ...Te(5), ...Uu(r.byteLength), ...r];
    }
    return e = [...W(1), ...Te(0), ...Te(4), ...Uu(e.length), ...e, ...Te(6), ...Te(1), ...Te(2)], e = [...Te(3), ...Uu(e.length), ...e], re("esds", 0, 0, e);
  };
  var Pr = (i12) => q("wave", void 0, [gb(i12), i12.track.source._codec === "ac3" ? lp(i12) : i12.track.source._codec === "eac3" ? up(i12) : bb(i12), q("\0\0\0\0")]);
  var gb = (i12) => q("frma", [se(yp(i12.track.source._codec, i12.info.decoderConfig.codec, i12.muxer.isQuickTime))]);
  var bb = (i12) => {
    let { littleEndian: t } = Fe(i12.track.source._codec);
    return q("enda", [W(+t)]);
  };
  var yb = (i12) => {
    let t = i12.info.numberOfChannels, e = 312, r = i12.info.sampleRate, n = 0, a = 0, s = new Uint8Array(0), o = i12.info.decoderConfig?.description;
    if (o) {
      b(o.byteLength >= 18);
      let c = G(o), l = hr(c);
      t = l.outputChannelCount, e = l.preSkip, r = l.inputSampleRate, n = l.outputGain, a = l.channelMappingFamily, l.channelMappingTable && (s = l.channelMappingTable);
    }
    return q("dOps", [Te(0), Te(t), W(e), M(r), ja(n), Te(a), ...s]);
  };
  var kb = (i12) => {
    let t = i12.info.decoderConfig?.description;
    b(t);
    let e = G(t);
    return re("dfLa", 0, 0, [...e.subarray(4)]);
  };
  var Er = (i12) => {
    let { littleEndian: t, sampleSize: e } = Fe(i12.track.source._codec), r = +t;
    return re("pcmC", 0, 0, [Te(r), Te(8 * e)]);
  };
  var lp = (i12) => {
    b(i12.info.primingPacket);
    let t = xs(i12.info.primingPacket.data);
    if (!t) throw new Error("Couldn't extract AC-3 frame info from the audio packet. Ensure the packets contain valid AC-3 sync frames (as specified in ETSI TS 102 366).");
    let e = new Uint8Array(3), r = new K(e);
    return r.writeBits(2, t.fscod), r.writeBits(5, t.bsid), r.writeBits(3, t.bsmod), r.writeBits(3, t.acmod), r.writeBits(1, t.lfeon), r.writeBits(5, t.bitRateCode), r.writeBits(5, 0), q("dac3", [...e]);
  };
  var up = (i12) => {
    b(i12.info.primingPacket);
    let t = Ps(i12.info.primingPacket.data);
    if (!t) throw new Error("Couldn't extract E-AC-3 frame info from the audio packet. Ensure the packets contain valid E-AC-3 sync frames (as specified in ETSI TS 102 366).");
    let e = 16;
    for (let s of t.substreams) e += 23, s.numDepSub > 0 ? e += 9 : e += 1;
    let r = Math.ceil(e / 8), n = new Uint8Array(r), a = new K(n);
    a.writeBits(13, t.dataRate), a.writeBits(3, t.substreams.length - 1);
    for (let s of t.substreams) a.writeBits(2, s.fscod), a.writeBits(5, s.bsid), a.writeBits(1, 0), a.writeBits(1, 0), a.writeBits(3, s.bsmod), a.writeBits(3, s.acmod), a.writeBits(1, s.lfeon), a.writeBits(3, 0), a.writeBits(4, s.numDepSub), s.numDepSub > 0 ? a.writeBits(9, s.chanLoc) : a.writeBits(1, 0);
    return q("dec3", [...n]);
  };
  var Tb = (i12) => {
    b(i12.info.primingPacket);
    let t = fa(i12.info.primingPacket.data);
    if (!t) throw new Error("Couldn't extract DTS frame info from the audio packet. Ensure the packets contain valid DTS frames as specified in ETSI TS 102 114.");
    return q("ddts", [...lm(t)]);
  };
  var wb = (i12) => {
    b(i12.info.primingPacket);
    let t = i12.info.primingPacket.data;
    if (yn("truehd", t) !== "key") throw new Error("Couldn't extract TrueHD stream info from the audio packet. Ensure the first packet is an access unit carrying a major sync.");
    let e = N(t), r = e.getUint32(8), n = e.getUint16(18) & 32767;
    return q("dmlp", [M(r), W(n << 1), M(0)]);
  };
  var Sb = (i12, t) => q(i12, [Array(6).fill(0), W(1)], [Xb[t.track.source._codec](t), Wu(t)]);
  var Ab = (i12) => q("vttC", [...Y.encode(i12.info.config.description)]);
  var xb = (i12) => re("stts", 0, 0, [M(i12.timeToSampleTable.length), i12.timeToSampleTable.map((t) => [M(t.sampleCount), M(t.sampleDelta)])]);
  var Cb = (i12) => {
    if (i12.samples.every((e) => e.type === "key")) return null;
    let t = [...i12.samples.entries()].filter(([, e]) => e.type === "key");
    return re("stss", 0, 0, [M(t.length), t.map(([e]) => M(e + 1))]);
  };
  var Pb = (i12) => re("stsc", 0, 0, [M(i12.compactlyCodedChunkTable.length), i12.compactlyCodedChunkTable.map((t) => [M(t.firstChunk), M(t.samplesPerChunk), M(1)])]);
  var Eb = (i12) => {
    if (i12.type === "audio" && i12.info.requiresPcmTransformation) {
      let { sampleSize: t } = Fe(i12.track.source._codec);
      return re("stsz", 0, 0, [M(t * i12.info.numberOfChannels), M(i12.samples.reduce((e, r) => e + le(r.duration, i12.timescale), 0))]);
    }
    return re("stsz", 0, 0, [M(0), M(i12.samples.length), i12.samples.map((t) => M(t.size))]);
  };
  var Ib = (i12) => i12.finalizedChunks.length > 0 && J(i12.finalizedChunks).offset >= 2 ** 32 ? re("co64", 0, 0, [M(i12.finalizedChunks.length), i12.finalizedChunks.map((t) => er(t.offset))]) : re("stco", 0, 0, [M(i12.finalizedChunks.length), i12.finalizedChunks.map((t) => M(t.offset))]);
  var vb = (i12) => re("ctts", 1, 0, [M(i12.compositionTimeOffsetTable.length), i12.compositionTimeOffsetTable.map((t) => [M(t.sampleCount), Jt(t.sampleCompositionTimeOffset)])]);
  var _b = (i12) => {
    if (b(i12.compositionTimeOffsetTable.length > 0), i12.samples.length === 0) return null;
    let t = 1 / 0, e = -1 / 0, r = 1 / 0, n = -1 / 0;
    for (let s = 0; s < i12.compositionTimeOffsetTable.length; s++) {
      let o = i12.compositionTimeOffsetTable[s];
      t = Math.min(t, o.sampleCompositionTimeOffset), e = Math.max(e, o.sampleCompositionTimeOffset);
    }
    for (let s = 0; s < i12.samples.length; s++) {
      let o = i12.samples[s];
      r = Math.min(r, le(o.timestamp, i12.timescale)), n = Math.max(n, le(o.timestamp + o.duration, i12.timescale));
    }
    let a = Math.max(-t, 0);
    return n >= 2 ** 31 ? null : re("cslg", 0, 0, [Jt(a), Jt(t), Jt(e), Jt(r), Jt(n)]);
  };
  var dp = (i12, t) => {
    let e = [];
    for (let a of i12) if (e.length === 0) e.push({ sampleCount: 1, prerollSamples: a.prerollSamples });
    else {
      let s = e[e.length - 1];
      s.prerollSamples === a.prerollSamples ? s.sampleCount++ : e.push({ sampleCount: 1, prerollSamples: a.prerollSamples });
    }
    let r = e.filter((a) => a.prerollSamples !== 0);
    if (r.length === 0) return [];
    let n = t ? 65537 : 1;
    return [re("sgpd", 1, 0, [se("roll"), M(2), M(r.length), ...r.map((a) => ja(a.prerollSamples))]), re("sbgp", 0, 0, [se("roll"), M(e.length), ...e.map((a) => [M(a.sampleCount), M(a.prerollSamples !== 0 ? n++ : 0)])])];
  };
  var Rb = (i12) => q("mvex", void 0, i12.map(Mb));
  var Mb = (i12) => re("trex", 0, 0, [M(i12.track.id), M(1), M(0), M(0), M(0)]);
  var qu = (i12, t) => q("moof", void 0, [Fb(i12), ...t.map(Bb)]);
  var Fb = (i12) => re("mfhd", 0, 0, [M(i12)]);
  var mp = (i12) => {
    let t = 0, e = 0, r = 0, n = 0, a = i12.type === "delta";
    return e |= +a, a ? t |= 1 : t |= 2, t << 24 | e << 16 | r << 8 | n;
  };
  var Bb = (i12) => q("traf", void 0, [Ob(i12), Db(i12), Vb(i12), ...dp(i12.currentChunk.samples, true)]);
  var Ob = (i12) => {
    b(i12.currentChunk);
    let t = 0;
    t |= 8, t |= 16, t |= 32, t |= 131072;
    let e = i12.currentChunk.samples[1] ?? i12.currentChunk.samples[0], r = { duration: e.timescaleUnitsToNextSample, size: e.size, flags: mp(e) };
    return re("tfhd", 0, t, [M(i12.track.id), M(r.duration), M(r.size), M(r.flags)]);
  };
  var Db = (i12) => (b(i12.currentChunk), re("tfdt", 1, 0, [er(le(i12.currentChunk.startTimestamp, i12.timescale))]));
  var Vb = (i12) => {
    b(i12.currentChunk);
    let t = i12.currentChunk.offset - i12.currentChunk.moofOffset || 0;
    b(Kc(t));
    let e = i12.currentChunk.samples.map((h) => h.timescaleUnitsToNextSample), r = i12.currentChunk.samples.map((h) => h.size), n = i12.currentChunk.samples.map(mp), a = i12.currentChunk.samples.map((h) => le(h.timestamp - h.decodeTimestamp, i12.timescale)), s = new Set(e), o = new Set(r), c = new Set(n), l = new Set(a), u = c.size === 2 && n.lastIndexOf(n[0]) === 0, d = s.size > 1, m = o.size > 1, f = !u && c.size > 1, p = l.size > 1 || [...l].some((h) => h !== 0), g = 0;
    return g |= 1, g |= 4 * +u, g |= 256 * +d, g |= 512 * +m, g |= 1024 * +f, g |= 2048 * +p, re("trun", 1, g, [M(i12.currentChunk.samples.length), Jt(t), u ? M(n[0]) : [], i12.currentChunk.samples.map((h, y) => [d ? M(e[y]) : [], m ? M(r[y]) : [], f ? M(n[y]) : [], p ? Jt(a[y]) : []])]);
  };
  var fp = (i12) => q("mfra", void 0, [...i12.map(Ub), zb()]);
  var Ub = (i12) => {
    let e = [];
    for (let r of i12.finalizedChunks) {
      let n = r.samples.findIndex((s) => s.type === "key");
      if (n === -1) continue;
      let a = r.samples[n];
      e.push([er(le(a.timestamp, i12.timescale)), er(r.moofOffset), M(r.trafIndex + 1), M(1), M(n + 1)]);
    }
    return re("tfra", 1, 0, [M(i12.track.id), M(63), M(e.length), e]);
  };
  var zb = () => re("mfro", 0, 0, [M(0)]);
  var pp = () => q("vtte");
  var hp = (i12, t, e, r, n) => q("vttc", void 0, [n !== null ? q("vsid", [Jt(n)]) : null, e !== null ? q("iden", [...Y.encode(e)]) : null, t !== null ? q("ctim", [...Y.encode(Os(t))]) : null, r !== null ? q("sttg", [...Y.encode(r)]) : null, q("payl", [...Y.encode(i12)])]);
  var gp = (i12) => q("vtta", [...Y.encode(i12)]);
  var Nb = (i12) => {
    let t = [], e = i12.format._options.metadataFormat ?? "auto", r = i12.output._metadataTags;
    if (e === "mdir" || e === "auto" && !i12.isQuickTime) {
      let n = Wb(r);
      n && t.push(n);
    } else if (e === "mdta") {
      let n = qb(r);
      n && t.push(n);
    } else (e === "udta" || e === "auto" && i12.isQuickTime) && Lb(t, i12.output._metadataTags);
    return t.length === 0 ? null : q("udta", void 0, t);
  };
  var Lb = (i12, t) => {
    for (let { key: e, value: r } of qt(t)) switch (e) {
      case "title":
        i12.push(Ir("\xA9nam", r));
        break;
      case "description":
        i12.push(Ir("\xA9des", r));
        break;
      case "artist":
        i12.push(Ir("\xA9ART", r));
        break;
      case "album":
        i12.push(Ir("\xA9alb", r));
        break;
      case "albumArtist":
        i12.push(Ir("albr", r));
        break;
      case "genre":
        i12.push(Ir("\xA9gen", r));
        break;
      case "date":
        i12.push(Ir("\xA9day", r.toISOString().slice(0, 10)));
        break;
      case "comment":
        i12.push(Ir("\xA9cmt", r));
        break;
      case "lyrics":
        i12.push(Ir("\xA9lyr", r));
        break;
      case "raw":
        break;
      case "creationTime":
        break;
      case "discNumber":
      case "discsTotal":
      case "trackNumber":
      case "tracksTotal":
      case "beatsPerMinute":
      case "images":
        break;
      default:
        Z(e);
    }
    if (t.raw) for (let e in t.raw) {
      let r = t.raw[e];
      r == null || e.length !== 4 || i12.some((n) => n.type === e) || (typeof r == "string" ? i12.push(Ir(e, r)) : r instanceof Uint8Array && i12.push(q(e, Array.from(r))));
    }
  };
  var Ir = (i12, t) => {
    let e = Y.encode(t);
    return q(i12, [W(e.length), W(kp("und")), Array.from(e)]);
  };
  var ip = { "image/jpeg": 13, "image/png": 14, "image/bmp": 27 };
  var Hb = /* @__PURE__ */ new Set(["HMMT", "loci", "chpl"]);
  var bp = (i12, t) => {
    let e = [];
    for (let { key: r, value: n } of qt(i12)) switch (r) {
      case "title":
        e.push({ key: t ? "title" : "\xA9nam", value: Zt(n) });
        break;
      case "description":
        e.push({ key: t ? "description" : "\xA9des", value: Zt(n) });
        break;
      case "artist":
        e.push({ key: t ? "artist" : "\xA9ART", value: Zt(n) });
        break;
      case "album":
        e.push({ key: t ? "album" : "\xA9alb", value: Zt(n) });
        break;
      case "albumArtist":
        e.push({ key: t ? "album_artist" : "aART", value: Zt(n) });
        break;
      case "comment":
        e.push({ key: t ? "comment" : "\xA9cmt", value: Zt(n) });
        break;
      case "genre":
        e.push({ key: t ? "genre" : "\xA9gen", value: Zt(n) });
        break;
      case "beatsPerMinute":
        t || e.push({ key: "tmpo", value: q("data", [M(21), M(0), W(n)]) });
        break;
      case "lyrics":
        e.push({ key: t ? "lyrics" : "\xA9lyr", value: Zt(n) });
        break;
      case "date":
        e.push({ key: t ? "date" : "\xA9day", value: Zt(n.toISOString().slice(0, 10)) });
        break;
      case "images":
        for (let a of n) a.kind === "coverFront" && e.push({ key: "covr", value: q("data", [M(ip[a.mimeType] ?? 0), M(0), Array.from(a.data)]) });
        break;
      case "trackNumber":
        if (t) {
          let a = i12.tracksTotal !== void 0 ? `${n}/${i12.tracksTotal}` : n.toString();
          e.push({ key: "track", value: Zt(a) });
        } else e.push({ key: "trkn", value: q("data", [M(0), M(0), W(0), W(n), W(i12.tracksTotal ?? 0), W(0)]) });
        break;
      case "discNumber":
        t || e.push({ key: "disk", value: q("data", [M(0), M(0), W(0), W(n), W(i12.discsTotal ?? 0), W(0)]) });
        break;
      case "tracksTotal":
      case "discsTotal":
        break;
      case "raw":
        break;
      case "creationTime":
        break;
      default:
        Z(r);
    }
    if (i12.raw) for (let r in i12.raw) {
      let n = i12.raw[r];
      n == null || !t && (r.length !== 4 || Hb.has(r)) || e.some((a) => a.key === r) || (typeof n == "string" ? e.push({ key: r, value: Zt(n) }) : n instanceof Uint8Array ? e.push({ key: r, value: q("data", [M(0), M(0), Array.from(n)]) }) : n instanceof Bt && e.push({ key: r, value: q("data", [M(ip[n.mimeType] ?? 0), M(0), Array.from(n.data)]) }));
    }
    return e;
  };
  var Wb = (i12) => {
    let t = bp(i12, false);
    return t.length === 0 ? null : re("meta", 0, 0, void 0, [Hu(false, "mdir", "", "appl"), q("ilst", void 0, t.map((e) => q(e.key, void 0, [e.value])))]);
  };
  var qb = (i12) => {
    let t = bp(i12, true);
    return t.length === 0 ? null : q("meta", void 0, [Hu(false, "mdta", ""), re("keys", 0, 0, [M(t.length)], t.map((e) => q("mdta", [...Y.encode(e.key)]))), q("ilst", void 0, t.map((e, r) => {
      let n = String.fromCharCode(...M(r + 1));
      return q(n, void 0, [e.value]);
    }))]);
  };
  var Zt = (i12) => q("data", [M(1), M(0), ...Y.encode(i12)]);
  var Kb = (i12, t) => {
    switch (i12) {
      case "avc":
        return t.startsWith("avc3") ? "avc3" : "avc1";
      case "hevc":
        return "hvc1";
      case "vp8":
        return "vp08";
      case "vp9":
        return "vp09";
      case "av1":
        return "av01";
      case "prores":
        return t;
    }
  };
  var Gb = { avc: db, hevc: mb, vp8: rp, vp9: rp, av1: fb, prores: null };
  var yp = (i12, t, e) => {
    switch (i12) {
      case "aac":
        return "mp4a";
      case "mp3":
        return e ? ".mp3" : "mp4a";
      case "opus":
        return "Opus";
      case "vorbis":
        return "mp4a";
      case "flac":
        return "fLaC";
      case "ulaw":
        return "ulaw";
      case "alaw":
        return "alaw";
      case "pcm-u8":
        return "raw ";
      case "pcm-s8":
        return "sowt";
      case "ac3":
        return "ac-3";
      case "eac3":
        return "ec-3";
      case "dts":
        return t;
      case "truehd":
        return "mlpa";
    }
    if (e) switch (i12) {
      case "pcm-s16":
        return "sowt";
      case "pcm-s16be":
        return "twos";
      case "pcm-s24":
        return "in24";
      case "pcm-s24be":
        return "in24";
      case "pcm-s32":
        return "in32";
      case "pcm-s32be":
        return "in32";
      case "pcm-f32":
        return "fl32";
      case "pcm-f32be":
        return "fl32";
      case "pcm-f64":
        return "fl64";
      case "pcm-f64be":
        return "fl64";
    }
    else switch (i12) {
      case "pcm-s16":
        return "ipcm";
      case "pcm-s16be":
        return "ipcm";
      case "pcm-s24":
        return "ipcm";
      case "pcm-s24be":
        return "ipcm";
      case "pcm-s32":
        return "ipcm";
      case "pcm-s32be":
        return "ipcm";
      case "pcm-f32":
        return "fpcm";
      case "pcm-f32be":
        return "fpcm";
      case "pcm-f64":
        return "fpcm";
      case "pcm-f64be":
        return "fpcm";
    }
  };
  var Qb = (i12, t) => {
    switch (i12) {
      case "aac":
        return zu;
      case "mp3":
        return t ? null : zu;
      case "opus":
        return yb;
      case "vorbis":
        return zu;
      case "flac":
        return kb;
      case "ac3":
        return t ? Pr : lp;
      case "eac3":
        return t ? Pr : up;
      case "dts":
        return Tb;
      case "truehd":
        return wb;
    }
    if (t) switch (i12) {
      case "pcm-s24":
        return Pr;
      case "pcm-s24be":
        return Pr;
      case "pcm-s32":
        return Pr;
      case "pcm-s32be":
        return Pr;
      case "pcm-f32":
        return Pr;
      case "pcm-f32be":
        return Pr;
      case "pcm-f64":
        return Pr;
      case "pcm-f64be":
        return Pr;
    }
    else switch (i12) {
      case "pcm-s16":
        return Er;
      case "pcm-s16be":
        return Er;
      case "pcm-s24":
        return Er;
      case "pcm-s24be":
        return Er;
      case "pcm-s32":
        return Er;
      case "pcm-s32be":
        return Er;
      case "pcm-f32":
        return Er;
      case "pcm-f32be":
        return Er;
      case "pcm-f64":
        return Er;
      case "pcm-f64be":
        return Er;
    }
    return null;
  };
  var jb = { webvtt: "wvtt" };
  var Xb = { webvtt: Ab };
  var kp = (i12) => {
    b(i12.length === 3);
    let t = 0;
    for (let e = 0; e < 3; e++) t <<= 5, t += i12.charCodeAt(e) - 96;
    return t;
  };
  var vr = class {
    constructor(t, e) {
      this.finalized = false;
      this.started = false;
      this.pos = 0;
      this.trackedWrites = null;
      this.trackedStart = -1;
      this.trackedEnd = -1;
      if (t._writerAcquired) throw new Error("Can't have multiple Writers for the same Target.");
      if (t._closed) throw new Error("Can't create a Writer for a Target that has already been closed.");
      this.target = t, t._setMonotonicity(e), t._writerAcquired = true;
    }
    start() {
      b(!this.started), this.target._start(), this.started = true;
    }
    write(t) {
      b(this.started && !this.finalized), this.maybeTrackWrites(t), this.target._write(t, this.pos), this.pos += t.byteLength;
    }
    seek(t) {
      this.pos = t;
    }
    getPos() {
      return this.pos;
    }
    async flush() {
      return b(this.started && !this.finalized), this.target._flush();
    }
    async finalize() {
      b(this.started && !this.finalized), await this.target._finalize(), this.finalized = true;
    }
    maybeTrackWrites(t) {
      if (!this.trackedWrites) return;
      let e = this.getPos();
      if (e < this.trackedStart) {
        if (e + t.byteLength <= this.trackedStart) return;
        t = t.subarray(this.trackedStart - e), e = this.trackedStart;
      }
      let r = e + t.byteLength - this.trackedStart, n = this.trackedWrites.byteLength;
      for (; n < r; ) n *= 2;
      if (n !== this.trackedWrites.byteLength) {
        let a = new Uint8Array(n);
        a.set(this.trackedWrites, 0), this.trackedWrites = a;
      }
      this.trackedWrites.set(t, e - this.trackedStart), this.trackedEnd = Math.max(this.trackedEnd, e + t.byteLength);
    }
    startTrackingWrites() {
      this.trackedWrites = new Uint8Array(2 ** 10), this.trackedStart = this.getPos(), this.trackedEnd = this.trackedStart;
    }
    stopTrackingWrites() {
      if (!this.trackedWrites) throw new Error("Internal error: Can't get tracked writes since nothing was tracked.");
      let e = { data: this.trackedWrites.subarray(0, this.trackedEnd - this.trackedStart), start: this.trackedStart, end: this.trackedEnd };
      return this.trackedWrites = null, e;
    }
  };
  var wp = dd(Jl(), 1);
  var ze = class extends gt {
    constructor() {
      super(...arguments);
      this._writerAcquired = false;
      this._closed = false;
      this._monotonicity = null;
      this.onwrite = null;
    }
    _close() {
      return this._closed = true, this._release();
    }
    _setMonotonicity(e) {
      this._monotonicity !== false && (this._monotonicity = e);
    }
    _dispatchWrite(e, r) {
      this.onwrite?.(e, r), this._emit("write", { start: e, end: r });
    }
    slice(e) {
      if (!Number.isInteger(e) || e < 0) throw new TypeError("offset must be a non-negative integer.");
      return new yc(this, e);
    }
  };
  var Ku = 2 ** 16;
  var Gu = 2 ** 32;
  var rn = class extends ze {
    constructor(e = {}) {
      super();
      this.buffer = null;
      this._maxPos = 0;
      if (!e || typeof e != "object") throw new TypeError("BufferTarget options, when provided, must be an object.");
      if (e.onFinalize !== void 0 && typeof e.onFinalize != "function") throw new TypeError("options.onFinalize, when provided, must be a function.");
      if (this._options = e, this._supportsResize = "resize" in new ArrayBuffer(0), this._supportsResize) try {
        this._buffer = new ArrayBuffer(Ku, { maxByteLength: Gu });
      } catch {
        this._buffer = new ArrayBuffer(Ku), this._supportsResize = false;
      }
      else this._buffer = new ArrayBuffer(Ku);
      this._bytes = new Uint8Array(this._buffer);
    }
    _ensureSize(e) {
      b(this._buffer), b(this._bytes);
      let r = this._buffer.byteLength;
      for (; r < e; ) r *= 2;
      if (r !== this._buffer.byteLength) {
        if (r > Gu) throw new Error(`ArrayBuffer exceeded maximum size of ${Gu} bytes. Please consider using another target.`);
        if (this._supportsResize) this._buffer.resize(r);
        else {
          let n = new ArrayBuffer(r), a = new Uint8Array(n);
          a.set(this._bytes, 0), this._buffer = n, this._bytes = a;
        }
      }
    }
    _start() {
    }
    _write(e, r) {
      b(this._bytes), this._ensureSize(r + e.byteLength), this._bytes.set(e, r), this._maxPos = Math.max(this._maxPos, r + e.byteLength), this._dispatchWrite(r, r + e.byteLength);
    }
    async _flush() {
    }
    async _finalize() {
      b(this._buffer), "transferToFixedLength" in this._buffer ? this.buffer = this._buffer.transferToFixedLength(this._maxPos) : this.buffer = this._buffer.slice(0, this._maxPos), this._buffer = null, this._bytes = null, this._options.onFinalize && await this._options.onFinalize(this.buffer), this._emit("finalized");
    }
    async _release() {
    }
    _getSlice(e, r) {
      return b(this._bytes), this._bytes.slice(e, r);
    }
  };
  var $b = 2 ** 24;
  var Yb = 2;
  var $a = class extends ze {
    constructor(e, r = {}) {
      super();
      this._sections = [];
      this._lastWriteEnd = 0;
      this._lastFlushEnd = 0;
      this._streamWriter = null;
      this._writeError = null;
      this._chunks = [];
      if (!(e instanceof WritableStream)) throw new TypeError("StreamTarget requires a WritableStream instance.");
      if (r != null && typeof r != "object") throw new TypeError("StreamTarget options, when provided, must be an object.");
      if (r.chunked !== void 0 && typeof r.chunked != "boolean") throw new TypeError("options.chunked, when provided, must be a boolean.");
      if (r.chunkSize !== void 0 && (!Number.isInteger(r.chunkSize) || r.chunkSize < 1024)) throw new TypeError("options.chunkSize, when provided, must be an integer and not smaller than 1024.");
      this._writable = e, this._options = r, this._chunked = r.chunked ?? false, this._chunkSize = r.chunkSize ?? $b;
    }
    _start() {
      this._streamWriter = this._writable.getWriter();
    }
    _write(e, r) {
      if (r > this._lastWriteEnd) {
        let n = r - this._lastWriteEnd;
        this._write(new Uint8Array(n), this._lastWriteEnd);
      }
      this._sections.push({ data: e.slice(), start: r }), this._lastWriteEnd = Math.max(this._lastWriteEnd, r + e.byteLength), this._dispatchWrite(r, r + e.byteLength);
    }
    async _flush() {
      if (this._writeError !== null) throw this._writeError;
      if (b(this._streamWriter), this._sections.length === 0) return;
      let e = [], r = [...this._sections].sort((n, a) => n.start - a.start);
      e.push({ start: r[0].start, size: r[0].data.byteLength });
      for (let n = 1; n < r.length; n++) {
        let a = e[e.length - 1], s = r[n];
        s.start <= a.start + a.size ? a.size = Math.max(a.size, s.start + s.data.byteLength - a.start) : e.push({ start: s.start, size: s.data.byteLength });
      }
      for (let n of e) {
        n.data = new Uint8Array(n.size);
        for (let a of this._sections) n.start <= a.start && a.start < n.start + n.size && n.data.set(a.data, a.start - n.start);
        if (this._streamWriter.desiredSize !== null && this._streamWriter.desiredSize <= 0 && await this._streamWriter.ready, this._chunked) this._writeDataIntoChunks(n.data, n.start), this._tryToFlushChunks();
        else {
          if (this._monotonicity === true && n.start !== this._lastFlushEnd) throw new Error("Internal error: Monotonicity violation.");
          this._streamWriter.write({ type: "write", data: n.data, position: n.start }).catch((a) => {
            this._writeError ??= a;
          }), this._lastFlushEnd = n.start + n.data.byteLength;
        }
      }
      this._sections.length = 0;
    }
    _writeDataIntoChunks(e, r) {
      for (; ; ) {
        let n = this._chunks.findIndex((l) => l.start <= r && r < l.start + this._chunkSize);
        n === -1 && (n = this._createChunk(r));
        let a = this._chunks[n], s = r - a.start, o = e.subarray(0, Math.min(this._chunkSize - s, e.byteLength));
        a.data.set(o, s);
        let c = { start: s, end: s + o.byteLength };
        if (this._insertSectionIntoChunk(a, c), a.written[0].start === 0 && a.written[0].end === this._chunkSize && (a.shouldFlush = true), this._chunks.length > Yb) {
          for (let l = 0; l < this._chunks.length - 1; l++) this._chunks[l].shouldFlush = true;
          this._tryToFlushChunks();
        }
        if (o.byteLength === e.byteLength) break;
        e = e.subarray(o.byteLength), r += o.byteLength;
      }
    }
    _insertSectionIntoChunk(e, r) {
      let n = 0, a = e.written.length - 1, s = -1;
      for (; n <= a; ) {
        let o = Math.floor(n + (a - n + 1) / 2);
        e.written[o].start <= r.start ? (n = o + 1, s = o) : a = o - 1;
      }
      for (e.written.splice(s + 1, 0, r), (s === -1 || e.written[s].end < r.start) && s++; s < e.written.length - 1 && e.written[s].end >= e.written[s + 1].start; ) e.written[s].end = Math.max(e.written[s].end, e.written[s + 1].end), e.written.splice(s + 1, 1);
    }
    _createChunk(e) {
      let n = { start: Math.floor(e / this._chunkSize) * this._chunkSize, data: new Uint8Array(this._chunkSize), written: [], shouldFlush: false };
      return this._chunks.push(n), this._chunks.sort((a, s) => a.start - s.start), this._chunks.indexOf(n);
    }
    _tryToFlushChunks(e = false) {
      b(this._streamWriter);
      for (let r = 0; r < this._chunks.length; r++) {
        let n = this._chunks[r];
        if (!(!n.shouldFlush && !e)) {
          for (let a of n.written) {
            let s = n.start + a.start;
            if (this._monotonicity === true && s !== this._lastFlushEnd) throw new Error("Internal error: Monotonicity violation.");
            let o = a.start !== 0 || a.end !== n.data.byteLength, c;
            o && Je() ? c = n.data.slice(a.start, a.end) : c = n.data.subarray(a.start, a.end), this._streamWriter.write({ type: "write", data: c, position: s }).catch((l) => {
              this._writeError ??= l;
            }), this._lastFlushEnd = n.start + a.end;
          }
          this._chunks.splice(r--, 1);
        }
      }
    }
    async _finalize() {
      if (this._chunked && this._tryToFlushChunks(true), this._writeError !== null) throw this._writeError;
      b(this._streamWriter), await this._streamWriter.ready, await this._streamWriter.close(), this._emit("finalized");
    }
    async _release() {
      let e = this._streamWriter ?? this._writable.getWriter();
      e.desiredSize !== null && await e.close();
    }
  };
  var yc = class extends ze {
    constructor(t, e) {
      super(), this._baseTarget = t, this._offset = e;
    }
    _start() {
    }
    _write(t, e) {
      this._baseTarget._write(t, this._offset + e), this._dispatchWrite(e, e + t.byteLength);
    }
    _flush() {
      return this._baseTarget._flush();
    }
    async _finalize() {
      this._emit("finalized");
    }
    async _release() {
    }
    _setMonotonicity(t) {
      super._setMonotonicity(t), this._baseTarget._setMonotonicity(t);
    }
  };
  var Et = class {
    constructor(t, e) {
      this.rootPath = t;
      this.getTarget = e;
      if (typeof t != "string") throw new TypeError("rootPath must be a string.");
      if (typeof e != "function") throw new TypeError("getTarget must be a function.");
    }
  };
  var ut = 57600;
  var Ap = 0.5;
  var Tp = (i12) => {
    let t = {}, e = i12.track;
    return e.metadata.name !== void 0 && (t.name = e.metadata.name), t;
  };
  var le = (i12, t, e = true) => {
    let r = i12 * t;
    return e ? Math.round(r) : r;
  };
  var tn = (i12) => {
    if (i12.samples.length === 0) return 0;
    let t = 1 / 0, e = -1 / 0;
    for (let r = 0; r < i12.samples.length; r++) {
      let n = i12.samples[r];
      n.timestamp < t && (t = n.timestamp), n.timestamp + n.duration > e && (e = n.timestamp + n.duration);
    }
    return t === 1 / 0 ? 0 : e - t;
  };
  var kc = class extends Ce {
    constructor(e, r) {
      super(e);
      this.writer = null;
      this.boxWriter = null;
      this.initWriter = null;
      this.initBoxWriter = null;
      this.auxTarget = new rn();
      this.auxWriter = new vr(this.auxTarget, false);
      this.auxBoxWriter = new en(this.auxWriter);
      this.mdat = null;
      this.ftypSize = null;
      this.trackDatas = [];
      this.closedTracks = /* @__PURE__ */ new Set();
      this.allTracksKnown = te();
      this.finalizedChunks = [];
      this.wroteFragmentedHeader = false;
      this.nextFragmentNumber = 1;
      this.maxWrittenTimestamp = -1 / 0;
      this.minWrittenTimestamp = 1 / 0;
      this.maxWrittenEndTimestamp = -1 / 0;
      this.segmentHeaderSize = null;
      this.format = r, this.formatOptions = { ...r._options }, this.isQuickTime = r instanceof $n, this.isCmaf = r instanceof Xn, this.minimumFragmentDuration = this.formatOptions.minimumFragmentDuration ?? (r instanceof Xn ? 1 / 0 : 1), this.auxWriter.start();
    }
    async start() {
      let e = await this.mutex.acquire();
      try {
        let r = this.output._metadataTags.creationTime === void 0 ? /* @__PURE__ */ new Date() : this.output._metadataTags.creationTime;
        if (this.creationTime = r ? Math.floor(r.getTime() / 1e3) + to : 0, r && this.creationTime <= 0) throw new Error("creationTime must be after 1904-01-01T00:00:00Z for MP4/QuickTime files.");
        if (this.isCmaf ? (this.fastStart = "fragmented", this.isFragmented = true) : (this.writer = await this.output._getRootWriter((a) => this.formatOptions.fastStart !== void 0 ? this.formatOptions.fastStart === "in-memory" || this.formatOptions.fastStart === "fragmented" : a instanceof rn), this.boxWriter = new en(this.writer), this.fastStart = this.formatOptions.fastStart ?? (this.writer.target instanceof rn ? "in-memory" : false), this.isFragmented = this.fastStart === "fragmented"), this.isCmaf) {
          if (!this.output._hasInitTarget()) throw new Error("CMAF outputs require the initTarget field in OutputOptions to be set; the init segment will be written to it.");
          let a = await this.output._getInitTarget(), s = new vr(a, true);
          s.start(), this.initWriter = s, this.initBoxWriter = new en(s);
        }
        let n = this.output.tracks.some((a) => a.isVideoTrack() && a.source._codec === "avc");
        {
          let a = this.initBoxWriter ?? this.boxWriter;
          if (b(a), this.formatOptions.onFtyp && a.writer.startTrackingWrites(), a.writeBox(op({ isQuickTime: this.isQuickTime, holdsAvc: n, fragmented: this.isFragmented, cmaf: this.isCmaf })), this.formatOptions.onFtyp) {
            let { data: s, start: o } = a.writer.stopTrackingWrites();
            this.formatOptions.onFtyp(s, o);
          }
          this.ftypSize = a.writer.getPos(), this.isCmaf && await this.initWriter.flush();
        }
        if (this.fastStart !== "in-memory") if (this.fastStart === "reserve") for (let a of this.output.tracks) {
          if (a.metadata.maximumPacketCount === void 0) throw new Error("All tracks must specify maximumPacketCount in their metadata when using fastStart: 'reserve'.");
          if (a.metadata.maximumPacketCount > 2 ** 32 - 1) throw new Error(`Track #${a.id} has a maximumPacketCount of ${a.metadata.maximumPacketCount}, which exceeds the maximum of ${2 ** 32 - 1} packets per track that a non-fragmented file can hold.`);
        }
        else this.isFragmented || (b(this.writer), b(this.boxWriter), this.formatOptions.onMdat && this.writer.startTrackingWrites(), this.mdat = Xa(true), this.boxWriter.writeBox(this.mdat));
        await this.writer?.flush();
        for (let a of this.output.tracks) a.isVideoTrack() && a.metadata.decoderConfig ? this.getVideoTrackData(a, a.metadata.primingPacket ?? null, { decoderConfig: a.metadata.decoderConfig }) : a.isAudioTrack() && a.metadata.decoderConfig && this.getAudioTrackData(a, a.metadata.primingPacket ?? null, { decoderConfig: a.metadata.decoderConfig });
      } finally {
        e();
      }
    }
    allTracksAreKnown() {
      for (let e of this.output.tracks) if (!this.closedTracks.has(e) && !this.trackDatas.some((r) => r.track === e)) return false;
      return true;
    }
    async getMimeType() {
      await this.allTracksKnown.promise;
      let e = this.trackDatas.map((r) => r.type === "video" || r.type === "audio" ? r.info.decoderConfig.codec : { webvtt: "wvtt" }[r.track.source._codec]);
      return ro({ isQuickTime: this.isQuickTime, hasVideo: this.trackDatas.some((r) => r.type === "video"), hasAudio: this.trackDatas.some((r) => r.type === "audio"), codecStrings: e });
    }
    getVideoTrackData(e, r, n) {
      let a = this.trackDatas.find((p) => p.track === e);
      if (a) return a;
      Cr(n, e.source._codec), b(n), b(n.decoderConfig);
      let s = { ...n.decoderConfig };
      b(s.codedWidth !== void 0), b(s.codedHeight !== void 0);
      let o = false;
      if (e.source._codec === "avc" && !s.description) {
        if (!r) throw new Error("No AVC description provided; you must therefore provide a priming packet.");
        let p = mr(r.data);
        if (!p) throw new Error("Couldn't extract an AVCDecoderConfigurationRecord from the AVC packet. Make sure the packets are in Annex B format (as specified in ITU-T-REC-H.264) when not providing a description, or provide a description (must be an AVCDecoderConfigurationRecord as specified in ISO 14496-15) and ensure the packets are in AVCC format.");
        s.description = hn(p), o = true;
      } else if (e.source._codec === "hevc" && !s.description) {
        if (!r) throw new Error("No HEVC description provided; you must therefore provide a priming packet.");
        let p = pr(r.data);
        if (!p) throw new Error("Couldn't extract an HEVCDecoderConfigurationRecord from the HEVC packet. Make sure the packets are in Annex B format (as specified in ITU-T-REC-H.265) when not providing a description, or provide a description (must be an HEVCDecoderConfigurationRecord as specified in ISO 14496-15) and ensure the packets are in HEVC format.");
        s.description = Zd(p), o = true;
      }
      let c = xd(1 / (e.metadata.frameRate ?? ut), 1e6).den, l = s.displayAspectWidth, u = s.displayAspectHeight, d = l === void 0 || u === void 0 ? { num: 1, den: 1 } : Br({ num: l * s.codedHeight, den: u * s.codedWidth }), m = s.codec === "ap4h" || s.codec === "ap4x", f = { muxer: this, track: e, type: "video", info: { width: s.codedWidth, height: s.codedHeight, pixelAspectRatio: d, decoderConfig: s, requiresAnnexBTransformation: o, hasAlphaChannel: m }, timescale: c, samples: [], sampleQueue: [], timestampProcessingQueue: [], timeToSampleTable: [], compositionTimeOffsetTable: [], lastTimescaleUnits: null, lastSample: null, startTimestampOffset: null, finalizedChunks: [], currentChunk: null, compactlyCodedChunkTable: [], avgBitrate: e.source._nominalBitrate ?? e.metadata.averageBitrate ?? 0, maxBitrate: e.source._nominalBitrate ?? e.metadata.bitrate ?? 0 };
      return this.trackDatas.push(f), this.trackDatas.sort((p, g) => p.track.id - g.track.id), this.allTracksAreKnown() && this.allTracksKnown.resolve(), f;
    }
    getAudioTrackData(e, r, n) {
      let a = this.trackDatas.find((l) => l.track === e);
      if (a) return a;
      Re(n, e.source._codec), b(n), b(n.decoderConfig);
      let s = { ...n.decoderConfig }, o = false;
      if (e.source._codec === "aac" && !s.description) {
        if (!r) throw new Error("No AAC description provided; you must therefore provide a priming packet.");
        let l = xt(xe.tempFromBytes(r.data));
        if (!l) throw new Error("Couldn't parse ADTS header from the AAC packet. Make sure the packets are in ADTS format (as specified in ISO 13818-7) when not providing a description, or provide a description (must be an AudioSpecificConfig as specified in ISO 14496-3) and ensure the packets are raw AAC data.");
        let u, d = null;
        if (l.channelConfiguration === 0) {
          let m = l.crcCheck === null ? rt : Xe, f = lr(r.data.subarray(m));
          if (!f) throw new Error("ADTS frames with channel configuration 0 must begin with a program config element.");
          d = f.programConfigElement, u = Vr(d);
        } else u = cr[l.channelConfiguration];
        s.description = oi({ objectType: l.objectType, outputSampleRate: Qe[l.samplingFrequencyIndex], outputNumberOfChannels: u, programConfigElement: d }), o = true;
      }
      if (!r) {
        if (e.source._codec === "ac3" || e.source._codec === "eac3") throw new Error("AC-3/E-AC-3 require a priming packet.");
        if (e.source._codec === "dts") throw new Error("DTS requires a priming packet.");
        if (e.source._codec === "truehd") throw new Error("TrueHD requires a priming packet.");
      }
      let c = { muxer: this, track: e, type: "audio", info: { numberOfChannels: n.decoderConfig.numberOfChannels, sampleRate: n.decoderConfig.sampleRate, decoderConfig: s, requiresPcmTransformation: !this.isFragmented && oe.includes(e.source._codec), expectedNextPcmPacketTimestamp: null, requiresAdtsStripping: o, primingPacket: r, pendingEac3Packets: [], preroll: { packetCount: 0, accumulatedAudioSamples: 0, audioSampleDurationHistory: [] } }, timescale: s.sampleRate, samples: [], sampleQueue: [], timestampProcessingQueue: [], timeToSampleTable: [], compositionTimeOffsetTable: [], lastTimescaleUnits: null, lastSample: null, startTimestampOffset: null, finalizedChunks: [], currentChunk: null, compactlyCodedChunkTable: [], avgBitrate: e.source._nominalBitrate ?? e.metadata.averageBitrate ?? 0, maxBitrate: e.source._nominalBitrate ?? e.metadata.bitrate ?? 0 };
      return this.trackDatas.push(c), this.trackDatas.sort((l, u) => l.track.id - u.track.id), this.allTracksAreKnown() && this.allTracksKnown.resolve(), c;
    }
    getSubtitleTrackData(e, r) {
      let n = this.trackDatas.find((s) => s.track === e);
      if (n) return n;
      fc(r), b(r), b(r.config);
      let a = { muxer: this, track: e, type: "subtitle", info: { config: r.config }, timescale: 1e3, samples: [], sampleQueue: [], timestampProcessingQueue: [], timeToSampleTable: [], compositionTimeOffsetTable: [], lastTimescaleUnits: null, lastSample: null, startTimestampOffset: null, finalizedChunks: [], currentChunk: null, compactlyCodedChunkTable: [], avgBitrate: e.source._nominalBitrate ?? e.metadata.averageBitrate ?? 0, maxBitrate: e.source._nominalBitrate ?? e.metadata.bitrate ?? 0, lastCueEndTimestamp: null, cueQueue: [], nextSourceId: 0, cueToSourceId: /* @__PURE__ */ new WeakMap() };
      return this.trackDatas.push(a), this.trackDatas.sort((s, o) => s.track.id - o.track.id), this.allTracksAreKnown() && this.allTracksKnown.resolve(), a;
    }
    async addEncodedVideoPacket(e, r, n) {
      let a = await this.mutex.acquire();
      try {
        let s = this.getVideoTrackData(e, r, n), o = r.data;
        if (s.info.requiresAnnexBTransformation) {
          let l = [...di(o)].map((u) => o.subarray(u.offset, u.offset + u.length));
          if (l.length === 0) throw new Error("Failed to transform packet data. Make sure all packets are provided in Annex B format, as specified in ITU-T-REC-H.264 and ITU-T-REC-H.265.");
          o = ks(l, 4);
        }
        this.validateTimestamp(s.track, r.timestamp, r.type === "key");
        let c = this.createSampleForTrack(s, o, r.timestamp, r.duration, r.type, 0);
        await this.registerSample(s, c);
      } finally {
        a();
      }
    }
    async addEncodedAudioPacket(e, r, n) {
      let a = await this.mutex.acquire();
      try {
        let s = this.getAudioTrackData(e, r, n), o = r.data;
        if (s.info.requiresAdtsStripping) {
          let f = xt(xe.tempFromBytes(o));
          if (!f) throw new Error("Expected ADTS frame, didn't get one.");
          let p = f.crcCheck === null ? rt : Xe;
          if (o = o.subarray(p), f.channelConfiguration === 0) {
            let g = lr(o);
            g && (o = o.subarray(g.size));
          }
        }
        if (this.validateTimestamp(s.track, r.timestamp, r.type === "key"), e.source._codec === "eac3") {
          let f = Es(o), p = f ? f.reduce((y, k) => y + k.blockCount, 0) : 6, g = s.info.pendingEac3Packets, h = g.reduce((y, k) => y + k.blockCount, 0) + p;
          if (h > 6) throw new Error("E-AC-3 frames must add up to exactly six blocks to be muxed into MP4 samples.");
          g.push({ packet: r, blockCount: p }), h === 6 && await this.writePendingEac3Packets(s);
          return;
        }
        let c = r.timestamp, l = r.duration;
        if (s.info.requiresPcmTransformation) {
          let p = Fe(s.info.decoderConfig.codec).sampleSize * s.info.numberOfChannels;
          if (l = o.byteLength / p / s.info.sampleRate, s.info.expectedNextPcmPacketTimestamp !== null) {
            let g = c - s.info.expectedNextPcmPacketTimestamp;
            if (g < 0.01) c = s.info.expectedNextPcmPacketTimestamp;
            else {
              let h = await this.padWithSilence(s, s.info.expectedNextPcmPacketTimestamp, g);
              c = s.info.expectedNextPcmPacketTimestamp + h;
            }
          }
          s.info.expectedNextPcmPacketTimestamp = c + l;
        }
        let { preroll: u } = s.info, d = 0;
        if (e.source._codec === "aac" || e.source._codec === "vorbis") d = -Math.min(1, u.packetCount);
        else if (e.source._codec === "mp3") d = -Math.min(2, u.packetCount);
        else if (e.source._codec === "opus") {
          let f = Math.round(Du * tt);
          d = -u.audioSampleDurationHistory.length;
          let p = Ss(o);
          for (u.accumulatedAudioSamples += p.durationInSamples, u.audioSampleDurationHistory.push(p.durationInSamples); u.accumulatedAudioSamples - u.audioSampleDurationHistory[0] >= f; ) u.accumulatedAudioSamples -= u.audioSampleDurationHistory.shift(), b(u.audioSampleDurationHistory.length > 0);
        }
        u.packetCount++;
        let m = this.createSampleForTrack(s, o, c, l, r.type, d);
        await this.registerSample(s, m);
      } finally {
        a();
      }
    }
    async padWithSilence(e, r, n) {
      let a = le(n, e.timescale), { sampleSize: s, silentValue: o } = Fe(e.info.decoderConfig.codec), c = s * e.info.numberOfChannels, l = new Uint8Array(c * Math.min(a, e.timescale)).fill(o);
      for (let u = 0; u < a; u += e.timescale) {
        let d = Math.min(a - u, e.timescale), m = this.createSampleForTrack(e, l.subarray(0, c * d), r + u / e.timescale, d / e.timescale, "key", 0);
        await this.registerSample(e, m);
      }
      return a / e.timescale;
    }
    async addSubtitleCue(e, r, n) {
      let a = await this.mutex.acquire();
      try {
        let s = this.getSubtitleTrackData(e, n);
        if (this.validateTimestamp(s.track, r.timestamp, true), e.source._codec === "webvtt") {
          let o = le(r.timestamp, s.timescale) / s.timescale, c = le(r.timestamp + r.duration, s.timescale) / s.timescale;
          c > o && s.cueQueue.push({ cue: r, start: o, end: c }), await this.processWebVTTCues(s, o);
        }
      } finally {
        a();
      }
    }
    async processWebVTTCues(e, r) {
      for (; e.cueQueue.length > 0; ) {
        e.lastCueEndTimestamp ??= Math.min(0, e.cueQueue[0].start);
        let n = /* @__PURE__ */ new Set([]);
        for (let { start: u, end: d } of e.cueQueue) b(u <= r), b(e.lastCueEndTimestamp <= d), n.add(Math.max(u, e.lastCueEndTimestamp)), n.add(d);
        let a = [...n].sort((u, d) => u - d), s = a[0], o = a[1] ?? s;
        if (r < o) break;
        if (e.lastCueEndTimestamp < s) {
          this.auxWriter.seek(0);
          let u = pp();
          this.auxBoxWriter.writeBox(u);
          let d = this.auxTarget._getSlice(0, this.auxWriter.getPos()), m = this.createSampleForTrack(e, d, e.lastCueEndTimestamp, s - e.lastCueEndTimestamp, "key", 0);
          await this.registerSample(e, m), e.lastCueEndTimestamp = s;
        }
        this.auxWriter.seek(0);
        for (let u = 0; u < e.cueQueue.length; u++) {
          let { cue: d, start: m, end: f } = e.cueQueue[u];
          if (m >= o) break;
          kn.lastIndex = 0;
          let p = kn.test(d.text), g = e.cueToSourceId.get(d);
          if (g === void 0 && o < f && (g = e.nextSourceId++, e.cueToSourceId.set(d, g)), d.notes) {
            let y = gp(d.notes);
            this.auxBoxWriter.writeBox(y);
          }
          let h = hp(d.text, p ? s : null, d.identifier ?? null, d.settings ?? null, g ?? null);
          this.auxBoxWriter.writeBox(h), f === o && e.cueQueue.splice(u--, 1);
        }
        let c = this.auxTarget._getSlice(0, this.auxWriter.getPos()), l = this.createSampleForTrack(e, c, s, o - s, "key", 0);
        await this.registerSample(e, l), e.lastCueEndTimestamp = o;
      }
    }
    createSampleForTrack(e, r, n, a, s, o) {
      return { timestamp: n, decodeTimestamp: n, duration: a, data: r, size: r.byteLength, type: s, timescaleUnitsToNextSample: le(a, e.timescale), prerollSamples: o };
    }
    processTimestamps(e, r) {
      if (e.timestampProcessingQueue.length === 0) return;
      if (e.type === "audio" && e.info.requiresPcmTransformation) {
        b(!this.isFragmented), e.startTimestampOffset ??= e.timestampProcessingQueue[0].timestamp;
        let a = 0;
        for (let s = 0; s < e.timestampProcessingQueue.length; s++) {
          let o = e.timestampProcessingQueue[s], c = le(o.duration, e.timescale);
          a += c;
        }
        if (e.timeToSampleTable.length === 0) e.timeToSampleTable.push({ sampleCount: a, sampleDelta: 1 });
        else {
          let s = J(e.timeToSampleTable);
          s.sampleCount += a;
        }
        e.timestampProcessingQueue.length = 0;
        return;
      }
      let n = e.timestampProcessingQueue.map((a) => a.timestamp).sort((a, s) => a - s);
      this.isFragmented ? e.startTimestampOffset ??= Math.min(n[0], 0) : e.startTimestampOffset ??= n[0];
      for (let a = 0; a < e.timestampProcessingQueue.length; a++) {
        let s = e.timestampProcessingQueue[a];
        s.decodeTimestamp = n[a];
        let o = le(s.timestamp - s.decodeTimestamp, e.timescale), c = le(s.duration, e.timescale);
        if (e.lastTimescaleUnits !== null) {
          b(e.lastSample);
          let l = le(s.decodeTimestamp, e.timescale, false), u = Math.round(l - e.lastTimescaleUnits);
          if (b(u >= 0), e.lastTimescaleUnits += u, e.lastSample.timescaleUnitsToNextSample = u, !this.isFragmented) {
            let d = J(e.timeToSampleTable);
            if (b(d), d.sampleCount === 1) {
              d.sampleDelta = u;
              let f = e.timeToSampleTable[e.timeToSampleTable.length - 2];
              f && f.sampleDelta === u && (f.sampleCount++, e.timeToSampleTable.pop(), d = f);
            } else d.sampleDelta !== u && (d.sampleCount--, e.timeToSampleTable.push(d = { sampleCount: 1, sampleDelta: u }));
            d.sampleDelta === c ? d.sampleCount++ : e.timeToSampleTable.push({ sampleCount: 1, sampleDelta: c });
            let m = J(e.compositionTimeOffsetTable);
            b(m), m.sampleCompositionTimeOffset === o ? m.sampleCount++ : e.compositionTimeOffsetTable.push({ sampleCount: 1, sampleCompositionTimeOffset: o });
          }
        } else e.lastTimescaleUnits = le(s.decodeTimestamp, e.timescale, false), this.isFragmented || (e.timeToSampleTable.push({ sampleCount: 1, sampleDelta: c }), e.compositionTimeOffsetTable.push({ sampleCount: 1, sampleCompositionTimeOffset: o }));
        e.lastSample = s;
      }
      if (e.timestampProcessingQueue.length = 0, b(e.lastSample), b(e.lastTimescaleUnits !== null), r !== void 0 && e.lastSample.timescaleUnitsToNextSample === 0) {
        b(r.type === "key");
        let a = le(r.timestamp, e.timescale, false), s = Math.round(a - e.lastTimescaleUnits);
        e.lastSample.timescaleUnitsToNextSample = s;
      }
    }
    async registerSample(e, r) {
      r.type === "key" && this.processTimestamps(e, r), e.timestampProcessingQueue.push(r), e.sampleQueue.push(r), await this.interleaveSamples();
    }
    async addSampleToTrack(e, r) {
      if (!this.isFragmented && (e.samples.push(r), this.fastStart === "reserve")) {
        let a = e.track.metadata.maximumPacketCount;
        if (b(a !== void 0), e.samples.length > a) throw new Error(`Track #${e.track.id} has already reached the maximum packet count (${a}). Either add fewer packets or increase the maximum packet count.`);
      }
      let n = false;
      if (!e.currentChunk) n = true;
      else {
        e.currentChunk.startTimestamp = Math.min(e.currentChunk.startTimestamp, r.timestamp);
        let a = r.timestamp - e.currentChunk.startTimestamp;
        if (this.isFragmented) {
          let s = this.trackDatas.every((c) => {
            if (e === c) return r.type === "key";
            let l = c.sampleQueue[0];
            return l ? l.type === "key" : this.closedTracks.has(c.track);
          }), o = this.wroteFragmentedHeader || this.trackDatas.every((c) => c.startTimestampOffset !== null || this.closedTracks.has(c.track));
          a >= this.minimumFragmentDuration && s && r.timestamp > this.maxWrittenTimestamp && o && (n = true, await this.finalizeFragment());
        } else n = a >= Ap;
      }
      if (n) {
        if (!this.isFragmented) {
          let a = this.trackDatas.filter((s) => s.currentChunk && r.timestamp - s.currentChunk.startTimestamp >= Ap).sort((s, o) => s.currentChunk.startTimestamp - o.currentChunk.startTimestamp);
          for (let s of a) await this.finalizeCurrentChunk(s);
        }
        e.currentChunk = { startTimestamp: r.timestamp, samples: [], offset: null, moofOffset: null, trafIndex: null };
      }
      b(e.currentChunk), e.currentChunk.samples.push(r), this.isFragmented && (this.maxWrittenTimestamp = Math.max(this.maxWrittenTimestamp, r.timestamp), this.maxWrittenEndTimestamp = Math.max(this.maxWrittenEndTimestamp, r.timestamp + r.duration), this.minWrittenTimestamp = Math.min(this.minWrittenTimestamp, r.timestamp));
    }
    async finalizeCurrentChunk(e) {
      b(!this.isFragmented), b(this.writer);
      let r = e.currentChunk;
      b(r), e.currentChunk = null, e.finalizedChunks.push(r), this.finalizedChunks.push(r);
      let n = r.samples.length;
      if (e.type === "audio" && e.info.requiresPcmTransformation && (n = r.samples.reduce((a, s) => a + le(s.duration, e.timescale), 0)), (e.compactlyCodedChunkTable.length === 0 || J(e.compactlyCodedChunkTable).samplesPerChunk !== n) && e.compactlyCodedChunkTable.push({ firstChunk: e.finalizedChunks.length, samplesPerChunk: n }), this.fastStart === "in-memory") {
        r.offset = 0;
        return;
      }
      r.offset = this.writer.getPos();
      for (let a of r.samples) b(a.data), this.writer.write(a.data), a.data = null;
      await this.writer.flush();
    }
    async interleaveSamples(e = false) {
      if (!(!e && !this.allTracksAreKnown())) {
        this.fastStart === "reserve" && !this.mdat && await this.createFastStartReserveMdat();
        e: for (; ; ) {
          let r = null, n = 1 / 0;
          for (let s of this.trackDatas) {
            if (!e && s.sampleQueue.length === 0 && !this.closedTracks.has(s.track)) break e;
            s.sampleQueue.length > 0 && s.sampleQueue[0].timestamp < n && (r = s, n = s.sampleQueue[0].timestamp);
          }
          if (!r) break;
          let a = r.sampleQueue.shift();
          await this.addSampleToTrack(r, a);
        }
      }
    }
    async finalizeFragment(e = !this.isCmaf) {
      if (b(this.isFragmented), !this.wroteFragmentedHeader) {
        this.wroteFragmentedHeader = true;
        let p = this.initBoxWriter ?? this.boxWriter;
        b(p), this.formatOptions.onMoov && p.writer.startTrackingWrites(), this.ensureOneEnabledTrack();
        let g = jn(this);
        if (p.writeBox(g), this.formatOptions.onMoov) {
          let { data: h, start: y } = p.writer.stopTrackingWrites();
          this.formatOptions.onMoov(h, y);
        }
        if (this.isCmaf) {
          b(this.initWriter), await this.initWriter.flush(), await this.initWriter.finalize(), this.writer = await this.output._getRootWriter(true), this.boxWriter = new en(this.writer);
          let h = this.boxWriter.measureBox(Nu()), y = this.boxWriter.measureBox(Lu(this, 0));
          this.segmentHeaderSize = h + y, this.writer.seek(this.segmentHeaderSize);
        }
      }
      b(this.writer), b(this.boxWriter);
      let r = this.trackDatas.filter((p) => p.currentChunk);
      if (r.length === 0) {
        e && await this.writer.flush();
        return;
      }
      let n = this.nextFragmentNumber++, a = qu(n, r), s = this.writer.getPos(), o = s + this.boxWriter.measureBox(a), c = o + Ot, l = 1 / 0;
      for (let p = 0; p < r.length; p++) {
        let g = r[p];
        b(g.currentChunk), b(g.startTimestampOffset !== null), l = Math.min(l, g.currentChunk.startTimestamp), g.currentChunk.offset = c, g.currentChunk.moofOffset = s, g.currentChunk.trafIndex = p, g.currentChunk.startTimestamp -= g.startTimestampOffset;
        for (let h of g.currentChunk.samples) c += h.size, h.timestamp -= g.startTimestampOffset, h.decodeTimestamp -= g.startTimestampOffset;
      }
      let u = c - o, d = u >= 2 ** 32;
      if (d) {
        for (let p of r) p.currentChunk.offset += br - Ot;
        u += br - Ot;
      }
      if (J(r).currentChunk.offset - s >= 2 ** 31) throw new Error("The data of a fragment's track must start less than 2 GiB after its moof box; use shorter fragments.");
      this.formatOptions.onMoof && this.writer.startTrackingWrites();
      let m = qu(n, r);
      if (this.boxWriter.writeBox(m), this.formatOptions.onMoof) {
        let { data: p, start: g } = this.writer.stopTrackingWrites();
        this.formatOptions.onMoof(p, g, l);
      }
      b(this.writer.getPos() === o), this.formatOptions.onMdat && this.writer.startTrackingWrites();
      let f = Xa(d);
      f.size = u, this.boxWriter.writeBox(f), this.writer.seek(o + (d ? br : Ot));
      for (let p of r) for (let g of p.currentChunk.samples) this.writer.write(g.data), g.data = null;
      if (this.formatOptions.onMdat) {
        let { data: p, start: g } = this.writer.stopTrackingWrites();
        this.formatOptions.onMdat(p, g);
      }
      for (let p of r) p.finalizedChunks.push(p.currentChunk), this.finalizedChunks.push(p.currentChunk), p.currentChunk = null;
      e && await this.writer.flush();
    }
    async createFastStartReserveMdat() {
      b(this.writer), b(this.boxWriter), this.ensureOneEnabledTrack();
      let e = jn(this), n = this.boxWriter.measureBox(e) + this.computeSampleTableSizeUpperBound() + 4096;
      b(this.ftypSize !== null), this.writer.seek(this.ftypSize + n), this.formatOptions.onMdat && this.writer.startTrackingWrites(), this.mdat = Xa(true), this.boxWriter.writeBox(this.mdat);
    }
    computeSampleTableSizeUpperBound() {
      b(this.fastStart === "reserve");
      let e = 0;
      for (let r of this.trackDatas) {
        let n = r.track.metadata.maximumPacketCount;
        b(n !== void 0), e += 8 * Math.ceil(2 / 3 * n), e += 4 * n, e += 8 * Math.ceil(2 / 3 * n), e += 12 * Math.ceil(2 / 3 * n), e += 4 * n, e += 8 * n, r.type === "audio" && (e += 2 * n, e += 8 * n);
      }
      return e;
    }
    async onTrackClose(e) {
      let r = await this.mutex.acquire();
      try {
        let n = this.trackDatas.find((a) => a.track === e);
        n?.type === "subtitle" && e.source._codec === "webvtt" && await this.processWebVTTCues(n, 1 / 0), n?.type === "audio" && n.info.pendingEac3Packets.length > 0 && await this.writePendingEac3Packets(n), this.closedTracks.add(e), n && this.processTimestamps(n), this.allTracksAreKnown() && this.allTracksKnown.resolve(), await this.interleaveSamples();
      } finally {
        r();
      }
    }
    ensureOneEnabledTrack() {
      for (let e of ["video", "audio", "subtitle"]) {
        let r = this.trackDatas.filter((a) => a.type === e);
        if (r.length === 0) continue;
        if (!r.some((a) => a.track.metadata.disposition?.default !== false)) {
          let a = r[0];
          a.track.metadata.disposition = { ...a.track.metadata.disposition, default: true };
        }
      }
    }
    async forceFragmentFinalization() {
      b(this.isFragmented);
      let e = await this.mutex.acquire();
      try {
        for (let r of this.trackDatas) r.type === "subtitle" && r.track.source._codec === "webvtt" && await this.processWebVTTCues(r, 1 / 0), this.processTimestamps(r);
        await this.interleaveSamples(true), await this.finalizeFragment();
      } finally {
        e();
      }
    }
    async writePendingEac3Packets(e) {
      let r = e.info.pendingEac3Packets.map((o) => o.packet);
      e.info.pendingEac3Packets.length = 0;
      let n = r[0].data;
      if (r.length > 1) {
        n = new Uint8Array(r.reduce((c, l) => c + l.data.byteLength, 0));
        let o = 0;
        for (let c of r) n.set(c.data, o), o += c.data.byteLength;
      }
      let a = r.reduce((o, c) => o + c.duration, 0), s = this.createSampleForTrack(e, n, r[0].timestamp, a, "key", 0);
      await this.registerSample(e, s);
    }
    async finalize() {
      let e = await this.mutex.acquire();
      this.allTracksKnown.resolve(), this.ensureOneEnabledTrack();
      for (let r of this.trackDatas) r.type === "subtitle" && r.track.source._codec === "webvtt" && await this.processWebVTTCues(r, 1 / 0), r.type === "audio" && r.info.pendingEac3Packets.length > 0 && await this.writePendingEac3Packets(r), this.closedTracks.add(r.track), this.processTimestamps(r);
      if (await this.interleaveSamples(true), this.isFragmented) await this.finalizeFragment(false);
      else {
        let r = this.trackDatas.filter((n) => n.currentChunk).sort((n, a) => n.currentChunk.startTimestamp - a.currentChunk.startTimestamp);
        for (let n of r) await this.finalizeCurrentChunk(n);
        for (let n of this.trackDatas) {
          let a = tn(n);
          if (a > 0) {
            let l = 0;
            for (let u of n.samples) l += u.size;
            n.avgBitrate = Math.round(8 * l / a);
          } else n.avgBitrate = 0;
          let s = 0, o = 0, c = 0;
          for (let l = 0; l < n.samples.length; l++) {
            let u = n.samples[l];
            for (o += u.size; u.decodeTimestamp - n.samples[s].decodeTimestamp >= 1; ) o -= n.samples[s].size, s++;
            c = Math.max(c, o);
          }
          if (n.maxBitrate = 8 * c, n.startTimestampOffset !== null) for (let l = 0; l < n.samples.length; l++) {
            let u = n.samples[l];
            u.timestamp -= n.startTimestampOffset, u.decodeTimestamp -= n.startTimestampOffset;
          }
        }
      }
      if (b(this.writer), b(this.boxWriter), this.fastStart === "in-memory") {
        this.mdat = Xa(false);
        let r, n = null;
        for (; ; ) {
          let s = this.boxWriter.measureBox(jn(this)), o = this.boxWriter.measureBox(this.mdat), c = s + o;
          if (c === n) break;
          n = c, r = o;
          let l = this.writer.getPos() + c;
          for (let u of this.finalizedChunks) {
            u.offset = l;
            for (let { data: d } of u.samples) b(d), l += d.byteLength, r += d.byteLength;
          }
          r >= 2 ** 32 && (this.mdat.largeSize = true);
        }
        this.formatOptions.onMoov && this.writer.startTrackingWrites();
        let a = jn(this);
        if (this.boxWriter.writeBox(a), this.formatOptions.onMoov) {
          let { data: s, start: o } = this.writer.stopTrackingWrites();
          this.formatOptions.onMoov(s, o);
        }
        this.formatOptions.onMdat && this.writer.startTrackingWrites(), this.mdat.size = r, this.boxWriter.writeBox(this.mdat);
        for (let s of this.finalizedChunks) {
          for (let o of s.samples) b(o.data), this.writer.write(o.data), o.data = null;
          await this.writer.flush();
        }
        if (this.formatOptions.onMdat) {
          let { data: s, start: o } = this.writer.stopTrackingWrites();
          this.formatOptions.onMdat(s, o);
        }
      } else if (this.isFragmented) if (this.isCmaf) {
        let r = this.segmentHeaderSize !== null ? this.writer.getPos() - this.segmentHeaderSize : 0;
        if (r >= 2 ** 31) throw new Error("CMAF segments must be smaller than 2 GiB, as their sidx box can't index anything larger.");
        this.writer.seek(0), this.boxWriter.writeBox(Nu()), this.boxWriter.writeBox(Lu(this, r));
      } else {
        let r = this.writer.getPos(), n = fp(this.trackDatas);
        this.boxWriter.writeBox(n);
        let a = this.writer.getPos() - r;
        this.writer.seek(this.writer.getPos() - 4), this.boxWriter.writeU32(a);
      }
      else {
        b(this.mdat);
        let r = this.boxWriter.offsets.get(this.mdat);
        b(r !== void 0);
        let n = this.writer.getPos() - r;
        if (this.mdat.size = n, this.mdat.largeSize = n >= 2 ** 32, this.boxWriter.patchBox(this.mdat), this.formatOptions.onMdat) {
          let { data: s, start: o } = this.writer.stopTrackingWrites();
          this.formatOptions.onMdat(s, o);
        }
        let a = jn(this);
        if (this.fastStart === "reserve") {
          b(this.ftypSize !== null);
          let s = this.boxWriter.offsets.get(this.mdat) - this.ftypSize, o = this.boxWriter.measureBox(a);
          if (o + 8 > s) throw new Error(`The moov box (${o} bytes) plus a free box (8 bytes) exceed the space reserved for them (${s} bytes) with fastStart: 'reserve'. This is a bug; please report it.`);
          this.writer.seek(this.ftypSize + o), this.boxWriter.writeBox(cp(s - o)), this.writer.seek(this.ftypSize);
        }
        if (this.formatOptions.onMoov && this.writer.startTrackingWrites(), this.boxWriter.writeBox(a), this.formatOptions.onMoov) {
          let { data: s, start: o } = this.writer.stopTrackingWrites();
          this.formatOptions.onMoov(s, o);
        }
      }
      e();
    }
  };
  var Zb = -(2 ** 15);
  var Jb = 2 ** 15 - 1;
  var wc = class {
    constructor(t) {
      this.writer = t;
      this.helper = new Uint8Array(8);
      this.helperView = new DataView(this.helper.buffer);
      this.crc = 0;
    }
    writeAndUpdateCrc(t) {
      for (let e of t) {
        this.crc ^= e;
        for (let r = 0; r < 8; r++) this.crc = this.crc >>> 1 ^ (this.crc & 1 ? 40961 : 0);
      }
      this.writer.write(t);
    }
    writeU32(t) {
      this.helperView.setUint32(0, t, false), this.writeAndUpdateCrc(this.helper.subarray(0, 4));
    }
    writeXingFrame(t) {
      let e = this.writer.getPos();
      this.crc = 0;
      let r = 255, n = 224 | t.mpegVersionId << 3 | t.layer << 1 | 1, a;
      t.mpegVersionId & 2 ? a = t.mpegVersionId & 1 ? 0 : 1 : a = 1;
      let s = 0, o = li(t.mpegVersionId, t.channel), c = t.encoderDelayInSamples === null ? 155 : o + 8 + 4 + 4 + 100 + 36, l = -1, u = a * 16 * 4 + t.layer * 16;
      for (let h = 0; h < 16; h++) {
        let y = ps[u + h];
        if (1e3 * y < (t.targetBitrate ?? 0)) continue;
        if (hs(a, t.layer, 1e3 * y, t.sampleRate, s) >= c) {
          l = h;
          break;
        }
      }
      if (l === -1) throw new Error("No suitable bitrate found.");
      let d = l << 4 | t.frequencyIndex << 2 | s << 1, m = t.channel << 6 | t.modeExtension << 4 | t.copyright << 3 | t.original << 2 | t.emphasis;
      this.helper[0] = r, this.helper[1] = n, this.helper[2] = d, this.helper[3] = m, this.writeAndUpdateCrc(this.helper.subarray(0, 4)), this.writeAndUpdateCrc(new Uint8Array(o - 4)), this.writeU32(t.isCbr ? ci : Ur);
      let f = 0;
      if (t.frameCount !== null && (f |= 1), t.fileSize !== null && (f |= 2), t.toc !== null && (f |= 4), this.writeU32(f), this.writeU32(t.frameCount ?? 0), this.writeU32(t.fileSize ?? 0), this.writeAndUpdateCrc(t.toc ?? new Uint8Array(100)), t.encoderDelayInSamples !== null) {
        let h = new Uint8Array(36);
        h.set([76, 65, 77, 69]), h[21] = t.encoderDelayInSamples >> 4, h[22] = (t.encoderDelayInSamples & 15) << 4 | 2, h[23] = 17, this.writeAndUpdateCrc(h.subarray(0, 34)), new DataView(h.buffer).setUint16(34, this.crc), this.writer.write(h.subarray(34));
      }
      let p = ps[u + l], g = hs(a, t.layer, 1e3 * p, t.sampleRate, s);
      this.writer.write(new Uint8Array(e + g - this.writer.getPos()));
    }
  };
  var Sc = class extends Ce {
    constructor(e, r) {
      super(e);
      this.xingFrameData = null;
      this.frameCount = 0;
      this.frameBitrate = null;
      this.hasVariableBitrate = false;
      this.framePositions = [];
      this.xingFramePos = null;
      this.format = r, this.writeXingHeader = r._options.xingHeader !== false;
    }
    async start() {
      let e = await this.mutex.acquire();
      try {
        this.writer = await this.output._getRootWriter(!this.writeXingHeader), this.mp3Writer = new wc(this.writer), Dr(this.output._metadataTags) || new Ai(this.writer).writeId3V2Tag(this.output._metadataTags);
      } finally {
        e();
      }
    }
    async getMimeType() {
      return "audio/mpeg";
    }
    async addEncodedVideoPacket() {
      throw new Error("MP3 does not support video.");
    }
    async addEncodedAudioPacket(e, r) {
      let n = await this.mutex.acquire();
      try {
        if (this.writeXingHeader) {
          let a = N(r.data);
          if (a.byteLength < 4) throw new Error("Invalid MP3 header in sample.");
          let s = a.getUint32(0, false), o = ur(s, null).header;
          if (!o) throw new Error("Invalid MP3 header in sample.");
          if (!this.xingFrameData && o.layer !== 1) this.writeXingHeader = false;
          else if (!this.xingFrameData) {
            let c = li(o.mpegVersionId, o.channel);
            if (a.byteLength >= c + 4) {
              let u = a.getUint32(c, false);
              if (u === Ur || u === ci) return;
            }
            let l = r.timestamp < 0 ? Math.round(-r.timestamp * o.sampleRate) - 529 : null;
            l !== null && (l < 0 || l > 4095) && (l = null), this.xingFrameData = { mpegVersionId: o.mpegVersionId, layer: o.layer, frequencyIndex: o.frequencyIndex, sampleRate: o.sampleRate, channel: o.channel, modeExtension: o.modeExtension, copyright: o.copyright, original: o.original, emphasis: o.emphasis, targetBitrate: o.bitrate, isCbr: false, frameCount: null, fileSize: null, toc: null, encoderDelayInSamples: l }, this.xingFramePos = this.writer.getPos(), this.mp3Writer.writeXingFrame(this.xingFrameData);
          }
          this.frameBitrate === null ? this.frameBitrate = o.bitrate : o.bitrate !== this.frameBitrate && (this.hasVariableBitrate = true);
        }
        this.validateTimestamp(e, r.timestamp, r.type === "key"), this.writeXingHeader && this.framePositions.push(this.writer.getPos()), this.writer.write(r.data), this.frameCount++, await this.writer.flush();
      } finally {
        n();
      }
    }
    async addSubtitleCue() {
      throw new Error("MP3 does not support subtitles.");
    }
    async finalize() {
      let e = await this.mutex.acquire();
      if (this.frameCount === 0) {
        if (!this.writeXingHeader) throw new Error("Cannot finalize an empty MP3 file: not a single packet was added and the Xing header is disabled, so there's no frame we could write.");
        let n = this.output.tracks[0];
        b(n?.isAudioTrack());
        let a = n.metadata.primingPacket;
        if (a) {
          let s = N(a.data);
          if (s.byteLength < 4) throw new Error("Invalid MP3 header in priming packet.");
          let o = s.getUint32(0, false), c = ur(o, null).header;
          if (!c) throw new Error("Invalid MP3 header in priming packet.");
          this.xingFrameData = { mpegVersionId: c.mpegVersionId, layer: c.layer, frequencyIndex: c.frequencyIndex, sampleRate: c.sampleRate, channel: c.channel, modeExtension: c.modeExtension, copyright: c.copyright, original: c.original, emphasis: c.emphasis, targetBitrate: c.bitrate, isCbr: false, frameCount: null, fileSize: null, toc: null, encoderDelayInSamples: null };
        } else if (n.metadata.decoderConfig) {
          let { sampleRate: s, numberOfChannels: o } = n.metadata.decoderConfig, c = [3, 2, 0], l = null, u = -1;
          for (let d = 0; d < c.length; d++) if (u = il.indexOf(s << d), u !== -1) {
            l = c[d];
            break;
          }
          if (l === null) throw new Error(`${s} Hz is not a valid MP3 sample rate.`);
          this.xingFrameData = { mpegVersionId: l, layer: 1, frequencyIndex: u, sampleRate: s, channel: o === 1 ? 3 : 0, modeExtension: 0, copyright: 0, original: 0, emphasis: 0, targetBitrate: null, isCbr: false, frameCount: null, fileSize: null, toc: null, encoderDelayInSamples: null };
        } else throw new Error("Cannot finalize an empty MP3 file: no packets were added and the track specified neither a decoderConfig nor a primingPacket in its metadata, so there's no telling what the file should look like.");
        this.xingFramePos = this.writer.getPos(), this.mp3Writer.writeXingFrame(this.xingFrameData);
      }
      if (this.writeXingHeader) {
        b(this.xingFrameData), b(this.xingFramePos !== null);
        let a = this.writer.getPos() - this.xingFramePos;
        if (this.writer.seek(this.xingFramePos), this.framePositions.length > 0) {
          let s = new Uint8Array(100);
          for (let o = 0; o < 100; o++) {
            let c = Math.floor(this.framePositions.length * (o / 100)), l = this.framePositions[c] - this.xingFramePos;
            s[o] = 256 * (l / a);
          }
          this.xingFrameData.toc = s;
        }
        if (this.xingFrameData.isCbr = this.frameBitrate !== null && !this.hasVariableBitrate, this.xingFrameData.frameCount = this.frameCount, this.xingFrameData.fileSize = a, this.format._options.onXingFrame && this.writer.startTrackingWrites(), this.mp3Writer.writeXingFrame(this.xingFrameData), this.format._options.onXingFrame) {
          let { data: s, start: o } = this.writer.stopTrackingWrites();
          this.format._options.onXingFrame(s, o);
        }
      }
      e();
    }
  };
  var Ep = 4096;
  var ay = 79764919;
  var Ip = new Uint32Array(256);
  for (let i12 = 0; i12 < 256; i12++) {
    let t = i12 << 24;
    for (let e = 0; e < 8; e++) t = t & 2147483648 ? t << 1 ^ ay : t << 1;
    Ip[i12] = t >>> 0 & 4294967295;
  }
  var vp = (i12) => {
    let t = 4294967295;
    for (let e = 0; e < i12.length; e++) {
      let r = i12[e];
      t = (t << 8 ^ Ip[t >>> 24 ^ r]) >>> 0;
    }
    return t;
  };
  var an = new Uint8Array(16);
  {
    let i12 = N(an);
    an[0] = 0, i12.setUint16(1, 45069, false), i12.setUint16(3, 1, false), an[5] = 193, an[6] = 0, an[7] = 0, i12.setUint16(8, 1, false), i12.setUint16(10, 57344 | Ep & 8191, false), i12.setUint32(12, vp(an.subarray(0, 12)), false);
  }
  var Cc = class {
    constructor(t) {
      this.writer = t;
      this.helper = new Uint8Array(8);
      this.helperView = new DataView(this.helper.buffer);
    }
    writeU16(t) {
      this.helperView.setUint16(0, t, true), this.writer.write(this.helper.subarray(0, 2));
    }
    writeU32(t) {
      this.helperView.setUint32(0, t, true), this.writer.write(this.helper.subarray(0, 4));
    }
    writeU64(t) {
      this.helperView.setUint32(0, t, true), this.helperView.setUint32(4, Math.floor(t / 2 ** 32), true), this.writer.write(this.helper);
    }
    writeAscii(t) {
      this.writer.write(Y.encode(t));
    }
  };
  var Pc = class extends Ce {
    constructor(e, r) {
      super(e);
      this.headerWritten = false;
      this.dataSize = 0;
      this.sampleRate = null;
      this.sampleCount = 0;
      this.riffSizePos = null;
      this.dataSizePos = null;
      this.factSampleCountPos = null;
      this.ds64RiffSizePos = null;
      this.ds64DataSizePos = null;
      this.ds64SampleCountPos = null;
      this.format = r, this.isRf64 = !!r._options.large, this.appendOnly = !!r._options.appendOnly;
    }
    async start() {
      let e = await this.mutex.acquire();
      try {
        this.writer = await this.output._getRootWriter(this.appendOnly), this.riffWriter = new Cc(this.writer);
        let r = this.output.tracks[0];
        b(r?.isAudioTrack()), r.metadata.decoderConfig && (Re({ decoderConfig: r.metadata.decoderConfig }, r.source._codec), this.writeHeader(r, r.metadata.decoderConfig), this.sampleRate = r.metadata.decoderConfig.sampleRate, this.headerWritten = true);
      } finally {
        e();
      }
    }
    async getMimeType() {
      return "audio/wav";
    }
    async addEncodedVideoPacket() {
      throw new Error("WAVE does not support video.");
    }
    async addEncodedAudioPacket(e, r, n) {
      let a = await this.mutex.acquire();
      try {
        if (this.headerWritten || (Re(n, e.source._codec), b(n), b(n.decoderConfig), this.writeHeader(e, n.decoderConfig), this.sampleRate = n.decoderConfig.sampleRate, this.headerWritten = true), this.validateTimestamp(e, r.timestamp, r.type === "key"), !this.isRf64 && this.writer.getPos() + r.data.byteLength >= 2 ** 32) throw new Error("Adding more audio data would exceed the maximum RIFF size of 4 GiB. To write larger files, use RF64 by setting `large: true` in the WavOutputFormatOptions.");
        this.writer.write(r.data), this.dataSize += r.data.byteLength, this.sampleCount += Math.round(r.duration * this.sampleRate), await this.writer.flush();
      } finally {
        a();
      }
    }
    async addSubtitleCue() {
      throw new Error("WAVE does not support subtitles.");
    }
    writeHeader(e, r) {
      this.format._options.onHeader && this.writer.startTrackingWrites();
      let n, a = e.source._codec, s = Fe(a);
      s.dataType === "ulaw" ? n = 7 : s.dataType === "alaw" ? n = 6 : s.dataType === "float" ? n = 3 : n = 1;
      let o = r.numberOfChannels, c = r.sampleRate, l = 8 * s.sampleSize, u = s.sampleSize * o, d = o > 2 || n === 1 && l > 16, m = this.appendOnly ? 4294967295 : 0, f = () => {
        this.appendOnly ? (this.riffWriter.writeU32(4294967295), this.riffWriter.writeU32(2147483647)) : this.riffWriter.writeU64(0);
      };
      if (this.riffWriter.writeAscii(this.isRf64 ? "RF64" : "RIFF"), this.isRf64 ? this.riffWriter.writeU32(4294967295) : (this.riffSizePos = this.writer.getPos(), this.riffWriter.writeU32(m)), this.riffWriter.writeAscii("WAVE"), this.isRf64 && (this.riffWriter.writeAscii("ds64"), this.riffWriter.writeU32(28), this.ds64RiffSizePos = this.writer.getPos(), f(), this.ds64DataSizePos = this.writer.getPos(), f(), this.ds64SampleCountPos = this.writer.getPos(), this.riffWriter.writeU64(0), this.riffWriter.writeU32(0)), this.riffWriter.writeAscii("fmt "), this.riffWriter.writeU32(d ? 40 : 16), this.riffWriter.writeU16(d ? 65534 : n), this.riffWriter.writeU16(o), this.riffWriter.writeU32(c), this.riffWriter.writeU32(c * u), this.riffWriter.writeU16(u), this.riffWriter.writeU16(l), d) {
        let p = { 1: 4, 2: 3, 3: 7, 4: 51, 5: 55, 6: 63, 7: 1807, 8: 1599 }, g = new Uint8Array([0, 0, 16, 0, 128, 0, 0, 170, 0, 56, 155, 113]);
        this.riffWriter.writeU16(22), this.riffWriter.writeU16(l), this.riffWriter.writeU32(p[o] ?? 0), this.riffWriter.writeU32(n), this.writer.write(g);
      }
      if (n !== 1 && !this.appendOnly && (this.riffWriter.writeAscii("fact"), this.riffWriter.writeU32(4), this.factSampleCountPos = this.writer.getPos(), this.riffWriter.writeU32(0)), !Dr(this.output._metadataTags)) {
        let p = this.format._options.metadataFormat ?? "info";
        p === "info" ? this.writeInfoChunk(this.output._metadataTags) : p === "id3" ? this.writeId3Chunk(this.output._metadataTags) : Z(p);
      }
      if (this.riffWriter.writeAscii("data"), this.isRf64 ? this.riffWriter.writeU32(4294967295) : (this.dataSizePos = this.writer.getPos(), this.riffWriter.writeU32(m)), this.format._options.onHeader) {
        let { data: p, start: g } = this.writer.stopTrackingWrites();
        this.format._options.onHeader(p, g);
      }
    }
    writeInfoChunk(e) {
      let r = this.writer.getPos();
      this.riffWriter.writeAscii("LIST"), this.riffWriter.writeU32(0), this.riffWriter.writeAscii("INFO");
      let n = /* @__PURE__ */ new Set(), a = (c, l) => {
        if (!Ht(l)) {
          O._warn(`Didn't write tag '${c}' because '${l}' is not ISO 8859-1-compatible.`);
          return;
        }
        let u = l.length + 1, d = new Uint8Array(u);
        for (let m = 0; m < l.length; m++) d[m] = l.charCodeAt(m);
        this.riffWriter.writeAscii(c), this.riffWriter.writeU32(u), this.writer.write(d), u & 1 && this.writer.write(new Uint8Array(1)), n.add(c);
      };
      for (let { key: c, value: l } of qt(e)) switch (c) {
        case "title":
          a("INAM", l), n.add("INAM");
          break;
        case "artist":
          a("IART", l), n.add("IART");
          break;
        case "album":
          a("IPRD", l), n.add("IPRD");
          break;
        case "trackNumber":
          {
            let u = e.tracksTotal !== void 0 ? `${l}/${e.tracksTotal}` : l.toString();
            a("ITRK", u), n.add("ITRK");
          }
          break;
        case "genre":
          a("IGNR", l), n.add("IGNR");
          break;
        case "date":
          a("ICRD", l.toISOString().slice(0, 10)), n.add("ICRD");
          break;
        case "comment":
          a("ICMT", l), n.add("ICMT");
          break;
        case "albumArtist":
        case "discNumber":
        case "tracksTotal":
        case "discsTotal":
        case "beatsPerMinute":
        case "description":
        case "lyrics":
        case "images":
        case "creationTime":
          break;
        case "raw":
          break;
        default:
          Z(c);
      }
      if (e.raw) for (let c in e.raw) {
        let l = e.raw[c];
        l == null || c.length !== 4 || n.has(c) || typeof l == "string" && a(c, l);
      }
      let s = this.writer.getPos(), o = s - r - 8;
      this.writer.seek(r + 4), this.riffWriter.writeU32(o), this.writer.seek(s), o & 1 && this.writer.write(new Uint8Array(1));
    }
    writeId3Chunk(e) {
      let r = this.writer.getPos();
      this.riffWriter.writeAscii("ID3 "), this.riffWriter.writeU32(0);
      let a = new Ai(this.writer).writeId3V2Tag(e), s = this.writer.getPos();
      this.writer.seek(r + 4), this.riffWriter.writeU32(a), this.writer.seek(s), a & 1 && this.writer.write(new Uint8Array(1));
    }
    async finalize() {
      let e = await this.mutex.acquire();
      if (!this.headerWritten) throw new Error("Cannot finalize an empty WAVE file: no packets were added and the track specified no decoderConfig in its metadata, so there's no telling what the file should look like.");
      this.dataSize & 1 && !this.appendOnly && this.writer.write(new Uint8Array(1));
      let r = this.writer.getPos();
      this.factSampleCountPos !== null && (this.writer.seek(this.factSampleCountPos), this.riffWriter.writeU32(Math.min(this.sampleCount, 4294967295))), this.appendOnly || (this.isRf64 ? (b(this.ds64RiffSizePos !== null), this.writer.seek(this.ds64RiffSizePos), this.riffWriter.writeU64(r - 8), b(this.ds64DataSizePos !== null), this.writer.seek(this.ds64DataSizePos), this.riffWriter.writeU64(this.dataSize), b(this.ds64SampleCountPos !== null), this.writer.seek(this.ds64SampleCountPos), this.riffWriter.writeU64(this.sampleCount)) : (b(this.riffSizePos !== null), this.writer.seek(this.riffSizePos), this.riffWriter.writeU32(r - 8), b(this.dataSizePos !== null), this.writer.seek(this.dataSizePos), this.riffWriter.writeU32(this.dataSize))), e();
    }
  };
  var Ke = class {
    get supportsVideoRotationMetadata() {
      return this.supportsVideoTransformationMetadata;
    }
    get requiresMaximumPacketCount() {
      return false;
    }
    getSupportedVideoCodecs() {
      return this.getSupportedCodecs().filter((t) => ue.includes(t));
    }
    getSupportedAudioCodecs() {
      return this.getSupportedCodecs().filter((t) => he.includes(t));
    }
    getSupportedSubtitleCodecs() {
      return this.getSupportedCodecs().filter((t) => je.includes(t));
    }
    _codecUnsupportedHint(t) {
      return "";
    }
    _isFragmentedIsobmff() {
      return false;
    }
    _withoutXingHeader() {
      return this;
    }
  };
  var Yn = class extends Ke {
    constructor(t = {}) {
      if (!t || typeof t != "object") throw new TypeError("options must be an object.");
      if (t.fastStart !== void 0 && ![false, "in-memory", "reserve", "fragmented"].includes(t.fastStart)) throw new TypeError("options.fastStart, when provided, must be false, 'in-memory', 'reserve', or 'fragmented'.");
      if (t.minimumFragmentDuration !== void 0 && (!Ee(t.minimumFragmentDuration) || t.minimumFragmentDuration < 0)) throw new TypeError("options.minimumFragmentDuration, when provided, must be a non-negative number.");
      if (t.onFtyp !== void 0 && typeof t.onFtyp != "function") throw new TypeError("options.onFtyp, when provided, must be a function.");
      if (t.onMoov !== void 0 && typeof t.onMoov != "function") throw new TypeError("options.onMoov, when provided, must be a function.");
      if (t.onMdat !== void 0 && typeof t.onMdat != "function") throw new TypeError("options.onMdat, when provided, must be a function.");
      if (t.onMoof !== void 0 && typeof t.onMoof != "function") throw new TypeError("options.onMoof, when provided, must be a function.");
      if (t.metadataFormat !== void 0 && !["mdir", "mdta", "udta", "auto"].includes(t.metadataFormat)) throw new TypeError("options.metadataFormat, when provided, must be either 'auto', 'mdir', 'mdta', or 'udta'.");
      super(), this._options = t;
    }
    getSupportedTrackCounts() {
      return { video: { min: 0, max: 4294967295 }, audio: { min: 0, max: 4294967295 }, subtitle: { min: 0, max: 4294967295 }, total: { min: 0, max: 4294967295 } };
    }
    get supportsVideoTransformationMetadata() {
      return true;
    }
    get supportsTimestampedMediaData() {
      return true;
    }
    get negativeTimestampSupport() {
      return "full";
    }
    get requiresMaximumPacketCount() {
      return this._options.fastStart === "reserve";
    }
    _createMuxer(t) {
      return new kc(t, this);
    }
    _isFragmentedIsobmff() {
      return this._options.fastStart === "fragmented";
    }
  };
  var vc = class extends Yn {
    constructor(t) {
      super(t);
    }
    get _name() {
      return "MP4";
    }
    get fileExtension() {
      return ".mp4";
    }
    get mimeType() {
      return "video/mp4";
    }
    getSupportedCodecs() {
      return [...ue, ...xr, "pcm-s16", "pcm-s16be", "pcm-s24", "pcm-s24be", "pcm-s32", "pcm-s32be", "pcm-f32", "pcm-f32be", "pcm-f64", "pcm-f64be", ...je];
    }
    _codecUnsupportedHint(t) {
      return new $n().getSupportedCodecs().includes(t) ? " Switching to MOV will grant support for this codec." : "";
    }
  };
  var Xn = class extends Yn {
    constructor(t) {
      super(t);
    }
    get _name() {
      return "CMAF";
    }
    get fileExtension() {
      return ".m4s";
    }
    get mimeType() {
      return "video/mp4";
    }
    getSupportedCodecs() {
      return [...ue, ...xr, "pcm-s16", "pcm-s16be", "pcm-s24", "pcm-s24be", "pcm-s32", "pcm-s32be", "pcm-f32", "pcm-f32be", "pcm-f64", "pcm-f64be", ...je];
    }
  };
  var $n = class extends Yn {
    constructor(t) {
      super(t);
    }
    get _name() {
      return "MOV";
    }
    get fileExtension() {
      return ".mov";
    }
    get mimeType() {
      return "video/quicktime";
    }
    getSupportedCodecs() {
      return [...ue, ...he];
    }
    _codecUnsupportedHint(t) {
      return new vc().getSupportedCodecs().includes(t) ? " Switching to MP4 will grant support for this codec." : "";
    }
  };
  var Xu = class i9 extends Ke {
    constructor(t = {}) {
      if (!t || typeof t != "object") throw new TypeError("options must be an object.");
      if (t.xingHeader !== void 0 && typeof t.xingHeader != "boolean") throw new TypeError("options.xingHeader, when provided, must be a boolean.");
      if (t.onXingFrame !== void 0 && typeof t.onXingFrame != "function") throw new TypeError("options.onXingFrame, when provided, must be a function.");
      super(), this._options = t;
    }
    _createMuxer(t) {
      return new Sc(t, this);
    }
    get _name() {
      return "MP3";
    }
    getSupportedTrackCounts() {
      return { video: { min: 0, max: 0 }, audio: { min: 1, max: 1 }, subtitle: { min: 0, max: 0 }, total: { min: 1, max: 1 } };
    }
    get fileExtension() {
      return ".mp3";
    }
    get mimeType() {
      return "audio/mpeg";
    }
    getSupportedCodecs() {
      return ["mp3"];
    }
    get supportsVideoTransformationMetadata() {
      return false;
    }
    get supportsTimestampedMediaData() {
      return false;
    }
    get negativeTimestampSupport() {
      return null;
    }
    _withoutXingHeader() {
      return new i9({ ...this._options, xingHeader: false });
    }
  };
  var $u = class extends Ke {
    constructor(t = {}) {
      if (!t || typeof t != "object") throw new TypeError("options must be an object.");
      if (t.appendOnly !== void 0 && typeof t.appendOnly != "boolean") throw new TypeError("options.appendOnly, when provided, must be a boolean.");
      if (t.large !== void 0 && typeof t.large != "boolean") throw new TypeError("options.large, when provided, must be a boolean.");
      if (t.metadataFormat !== void 0 && !["info", "id3"].includes(t.metadataFormat)) throw new TypeError("options.metadataFormat, when provided, must be either 'info' or 'id3'.");
      if (t.onHeader !== void 0 && typeof t.onHeader != "function") throw new TypeError("options.onHeader, when provided, must be a function.");
      super(), this._options = t;
    }
    _createMuxer(t) {
      return new Pc(t, this);
    }
    get _name() {
      return "WAVE";
    }
    getSupportedTrackCounts() {
      return { video: { min: 0, max: 0 }, audio: { min: 1, max: 1 }, subtitle: { min: 0, max: 0 }, total: { min: 1, max: 1 } };
    }
    get fileExtension() {
      return ".wav";
    }
    get mimeType() {
      return "audio/wav";
    }
    getSupportedCodecs() {
      return [...oe.filter((t) => ["pcm-s16", "pcm-s24", "pcm-s32", "pcm-f32", "pcm-f64", "pcm-u8", "ulaw", "alaw"].includes(t))];
    }
    get supportsVideoTransformationMetadata() {
      return false;
    }
    get supportsTimestampedMediaData() {
      return false;
    }
    get negativeTimestampSupport() {
      return null;
    }
  };
  var id = ["video", "audio", "subtitle"];
  var Zn = class i10 {
    constructor(t, e, r, n, a) {
      this.id = t, this.output = e, this.type = r, this.source = n, this.metadata = a;
    }
    isVideoTrack() {
      return this.type === "video";
    }
    isAudioTrack() {
      return this.type === "audio";
    }
    isSubtitleTrack() {
      return this.type === "subtitle";
    }
    canBePairedWith(t) {
      if (!(t instanceof i10)) throw new TypeError("other must be an OutputTrack.");
      if (this === t) return false;
      let e = Ft(this.metadata.group), r = Ft(t.metadata.group);
      for (let n of e) if (this.type !== t.type && r.some((o) => n === o) || r.some((o) => n._pairedGroups.has(o))) return true;
      return false;
    }
  };
  var Rc = class extends Zn {
    constructor(t, e, r, n) {
      super(t, e, "video", r, n);
    }
  };
  var Mc = class extends Zn {
    constructor(t, e, r, n) {
      super(t, e, "audio", r, n);
    }
  };
  var Fc = class extends Zn {
    constructor(t, e, r, n) {
      super(t, e, "subtitle", r, n);
    }
  };
  var It = class i11 {
    constructor() {
      this._pairedGroups = /* @__PURE__ */ new Set();
    }
    pairWith(t) {
      if (!(t instanceof i11)) throw new TypeError("other must be an OutputTrackGroup.");
      if (this === t) throw new TypeError("Cannot pair a group with itself.");
      this._pairedGroups.add(t), t._pairedGroups.add(this);
    }
  };
  var rd = (i12) => {
    if (!i12 || typeof i12 != "object") throw new TypeError("metadata must be an object.");
    if (i12.languageCode !== void 0 && !Fr(i12.languageCode)) throw new TypeError("metadata.languageCode, when provided, must be a three-letter, ISO 639-2/T language code.");
    if (i12.name !== void 0 && typeof i12.name != "string") throw new TypeError("metadata.name, when provided, must be a string.");
    if (i12.disposition !== void 0 && Ud(i12.disposition), i12.maximumPacketCount !== void 0 && (!Number.isInteger(i12.maximumPacketCount) || i12.maximumPacketCount < 0)) throw new TypeError("metadata.maximumPacketCount, when provided, must be a non-negative integer.");
    if (i12.bitrate !== void 0 && (!Number.isFinite(i12.bitrate) || i12.bitrate < 0)) throw new TypeError("metadata.bitrate, when provided, must be a non-negative number.");
    if (i12.averageBitrate !== void 0 && (!Number.isFinite(i12.averageBitrate) || i12.averageBitrate < 0)) throw new TypeError("metadata.averageBitrate, when provided, must be a non-negative number.");
    if (i12.group !== void 0 && !(i12.group instanceof It) && (!Array.isArray(i12.group) || i12.group.some((t) => !(t instanceof It)))) throw new TypeError("metadata.group, when provided, must be an OutputTrackGroup instance or an array of OutputTrackGroup instances.");
  };
  var Jr = class extends gt {
    constructor(e) {
      super();
      this.state = "pending";
      this.defaultTrackGroup = new It();
      this.tracks = [];
      this._onFinalize = null;
      this._unfinalizedTargets = /* @__PURE__ */ new Set();
      this._targetsClosed = false;
      this._rootWriterPromise = null;
      this._startPromise = null;
      this._cancelPromise = null;
      this._canceled = te();
      this._finalizePromise = null;
      this._mutex = new Pe();
      this._metadataTags = {};
      this._rootTarget = null;
      this._rootTargetPromise = null;
      this._firstMediaStreamTimestamp = null;
      if (!e || typeof e != "object") throw new TypeError("options must be an object.");
      if (!(e.format instanceof Ke)) throw new TypeError("options.format must be an OutputFormat.");
      if (!(e.target instanceof ze || e.target instanceof Et)) throw new TypeError("options.target must be a Target or a PathedTarget.");
      if (e.target instanceof ze && this._rememberTarget(e.target), e.initTarget !== void 0 && !(e.initTarget instanceof ze) && typeof e.initTarget != "function") throw new Error("options.initTarget, when provided, must be a Target or a function that returns or resolves to a Target.");
      if (e.onFinalize !== void 0 && typeof e.onFinalize != "function") throw new TypeError("options.onFinalize, when provided, must be a function.");
      this.format = e.format, this._target = e.target, this._onFinalize = e.onFinalize ?? null, this._initTarget = e.initTarget ?? null, this._initTarget instanceof ze && this._rememberTarget(this._initTarget), this._muxer = e.format._createMuxer(this);
    }
    get target() {
      let e = "Output.target cannot be used when using PathedTarget with an async callback. Use the 'target' event instead.";
      if (this._rootTargetPromise) throw new TypeError(e);
      let r = this._getRootTarget();
      if (R(r)) throw r.catch(() => {
      }), new TypeError(e);
      return r;
    }
    _getTargetValidated(e) {
      b(this._target instanceof Et);
      let r = this._target.getTarget(e), n = (a) => {
        if (!(a instanceof ze)) throw new TypeError("getTarget must return a Target.");
        return a;
      };
      return R(r) ? r.then(n) : n(r);
    }
    async _getTarget(e) {
      b(this._target instanceof Et);
      let r = await this._getTargetValidated(e);
      if (this._emit("target", { target: r, request: e, isRoot: e.isRoot }), this._targetsClosed) throw await r._close(), new Error(this.state === "canceled" ? "Output has been canceled." : "Output has already been finalized.");
      return this._rememberTarget(r), r;
    }
    _rememberTarget(e) {
      this._unfinalizedTargets.add(e), e.on("finalized", () => this._unfinalizedTargets.delete(e), { once: true });
    }
    async _getInitTarget() {
      if (b(this._initTarget !== null), this._initTarget instanceof ze) return this._initTarget;
      let e = await this._initTarget();
      if (!(e instanceof ze)) throw new TypeError("initTarget must return or resolve to a Target.");
      return this._targetsClosed ? await e._close() : this._rememberTarget(e), e;
    }
    _hasInitTarget() {
      return this._initTarget !== null;
    }
    _getRootTarget() {
      if (this._rootTarget) return this._rootTarget;
      if (this._rootTargetPromise) return this._rootTargetPromise;
      if (this._target instanceof ze) return this._emit("target", { target: this._target, request: null, isRoot: true }), this._rootTarget = this._target, this._target;
      let e = { path: this._target.rootPath, isRoot: true, mimeType: this.format.mimeType }, r = this._getTargetValidated(e), n = (a) => (this._targetsClosed ? a._close().catch(() => {
      }) : this._rememberTarget(a), this._emit("target", { target: a, request: e, isRoot: true }), this._rootTarget = a, a);
      return R(r) ? this._rootTargetPromise = r.then(n) : n(r);
    }
    _getRootWriter(e) {
      return this._rootWriterPromise ??= (async () => {
        let r = await this._getRootTarget(), n = new vr(r, typeof e == "boolean" ? e : e(r));
        return n.start(), n;
      })();
    }
    addVideoTrack(e, r = {}) {
      if (!(e instanceof Yr)) throw new TypeError("source must be a VideoSource.");
      if (rd(r), r.rotation !== void 0 && ![0, 90, 180, 270].includes(r.rotation)) throw new TypeError(`Invalid video rotation: ${r.rotation}. Has to be 0, 90, 180 or 270.`);
      if (r.flip !== void 0 && typeof r.flip != "boolean") throw new TypeError("metadata.flip, when provided, must be a boolean.");
      if (r.transformationMatrix !== void 0 && (!Array.isArray(r.transformationMatrix) || r.transformationMatrix.length !== 9 || !r.transformationMatrix.every((a) => Number.isFinite(a)))) throw new TypeError("metadata.transformationMatrix, when provided, must be an array of 9 finite numbers.");
      if (r.frameRate !== void 0 && (!Number.isFinite(r.frameRate) || r.frameRate <= 0)) throw new TypeError(`Invalid video frame rate: ${r.frameRate}. Must be a positive number.`);
      if (r.hasOnlyKeyPackets !== void 0 && typeof r.hasOnlyKeyPackets != "boolean") throw new TypeError("metadata.hasOnlyKeyPackets, when provided, must be a boolean.");
      if (r.canBeTransparent !== void 0 && typeof r.canBeTransparent != "boolean") throw new TypeError("metadata.canBeTransparent, when provided, must be a boolean.");
      if (r.decoderConfig !== void 0 && Cr({ decoderConfig: r.decoderConfig }, e._codec), r.primingPacket !== void 0) {
        if (!(r.primingPacket instanceof ee)) throw new TypeError("metadata.primingPacket, when provided, must be an EncodedPacket.");
        if (r.decoderConfig === void 0) throw new TypeError("metadata.primingPacket can only be provided alongside metadata.decoderConfig.");
      }
      let n = { ...r };
      return n.group ??= this.defaultTrackGroup, this._addTrack(new Rc(this.tracks.length + 1, this, e, n));
    }
    addAudioTrack(e, r = {}) {
      if (!(e instanceof Zr)) throw new TypeError("source must be an AudioSource.");
      if (rd(r), r.decoderConfig !== void 0 && Re({ decoderConfig: r.decoderConfig }, e._codec), r.primingPacket !== void 0) {
        if (!(r.primingPacket instanceof ee)) throw new TypeError("metadata.primingPacket, when provided, must be an EncodedPacket.");
        if (r.decoderConfig === void 0) throw new TypeError("metadata.primingPacket can only be provided alongside metadata.decoderConfig.");
      }
      let n = { ...r };
      return n.group ??= this.defaultTrackGroup, this._addTrack(new Mc(this.tracks.length + 1, this, e, n));
    }
    addSubtitleTrack(e, r = {}) {
      if (!(e instanceof Gn)) throw new TypeError("source must be a SubtitleSource.");
      rd(r);
      let n = { ...r };
      return n.group ??= this.defaultTrackGroup, this._addTrack(new Fc(this.tracks.length + 1, this, e, n));
    }
    setMetadataTags(e) {
      if (ra(e), this.state !== "pending") throw new Error("Cannot set metadata tags after output has been started or canceled.");
      this._metadataTags = e;
    }
    _addTrack(e) {
      if (this.state !== "pending") throw new Error("Cannot add track after output has been started or canceled.");
      if (e.source._connectedTrack) throw new Error("Source is already used for a track.");
      let r = this.format.getSupportedTrackCounts(), n = this.tracks.reduce((o, c) => o + (c.type === e.type ? 1 : 0), 0), a = r[e.type].max;
      if (n === a) throw new Error(a === 0 ? `${this.format._name} does not support ${e.type} tracks.` : `${this.format._name} does not support more than ${a} ${e.type} track${a === 1 ? "" : "s"}.`);
      let s = r.total.max;
      if (this.tracks.length === s) throw new Error(`${this.format._name} does not support more than ${s} track${s === 1 ? "" : "s"} in total.`);
      if (e.isVideoTrack()) {
        let o = this.format.getSupportedVideoCodecs();
        if (o.length === 0) throw new Error(`${this.format._name} does not support video tracks.` + this.format._codecUnsupportedHint(e.source._codec));
        if (!o.includes(e.source._codec)) throw new Error(`Codec '${e.source._codec}' cannot be contained within ${this.format._name}. Supported video codecs are: ${o.map((c) => `'${c}'`).join(", ")}.` + this.format._codecUnsupportedHint(e.source._codec));
      } else if (e.isAudioTrack()) {
        let o = this.format.getSupportedAudioCodecs();
        if (o.length === 0) throw new Error(`${this.format._name} does not support audio tracks.` + this.format._codecUnsupportedHint(e.source._codec));
        if (!o.includes(e.source._codec)) throw new Error(`Codec '${e.source._codec}' cannot be contained within ${this.format._name}. Supported audio codecs are: ${o.map((c) => `'${c}'`).join(", ")}.` + this.format._codecUnsupportedHint(e.source._codec));
      } else if (e.isSubtitleTrack()) {
        let o = this.format.getSupportedSubtitleCodecs();
        if (o.length === 0) throw new Error(`${this.format._name} does not support subtitle tracks.` + this.format._codecUnsupportedHint(e.source._codec));
        if (!o.includes(e.source._codec)) throw new Error(`Codec '${e.source._codec}' cannot be contained within ${this.format._name}. Supported subtitle codecs are: ${o.map((c) => `'${c}'`).join(", ")}.` + this.format._codecUnsupportedHint(e.source._codec));
      }
      return this.tracks.push(e), e.source._connectedTrack = e, e;
    }
    hasEnoughTracks() {
      let e = this.format.getSupportedTrackCounts();
      for (let n of id) {
        let a = this.tracks.reduce((o, c) => o + (c.type === n ? 1 : 0), 0), s = e[n].min;
        if (a < s) return false;
      }
      let r = e.total.min;
      return !(this.tracks.length < r);
    }
    async start() {
      let e = this.format.getSupportedTrackCounts();
      for (let n of id) {
        let a = this.tracks.reduce((o, c) => o + (c.type === n ? 1 : 0), 0), s = e[n].min;
        if (a < s) throw new Error(s === e[n].max ? `${this.format._name} requires exactly ${s} ${n} track${s === 1 ? "" : "s"}.` : `${this.format._name} requires at least ${s} ${n} track${s === 1 ? "" : "s"}.`);
      }
      let r = e.total.min;
      if (this.tracks.length < r) throw new Error(r === e.total.max ? `${this.format._name} requires exactly ${r} track${r === 1 ? "" : "s"}.` : `${this.format._name} requires at least ${r} track${r === 1 ? "" : "s"}.`);
      if (this._cancelPromise || this.state === "canceled") throw new Error("Output has been canceled.");
      return this._startPromise ? (O._warn("Output has already been started."), this._startPromise) : this._startPromise = (async () => {
        this.state = "started";
        let n = this._mutex.acquire();
        try {
          try {
            await this._muxer.start();
            let a = this.tracks.map((s) => s.source._start());
            await Promise.all(a);
          } finally {
            (await n)();
          }
        } catch (a) {
          throw await this.cancel(), a;
        }
      })();
    }
    getMimeType() {
      return Promise.race([this._muxer.getMimeType(), this._canceled.promise.then(() => {
        throw new Error("Output has been canceled.");
      })]);
    }
    async cancel() {
      if (this._cancelPromise || this.state === "canceled") return this._cancelPromise ?? void 0;
      if (this.state === "finalized") {
        O._warn("Output has already been finalized.");
        return;
      } else if (this._finalizePromise) return this._finalizePromise.catch(() => {
      });
      return this._cancelPromise = (async () => {
        let e = await this._mutex.acquire();
        try {
          this.state = "canceled", this._canceled.resolve();
          let r = this.tracks.map((n) => n.source._flushOrWaitForOngoingClose(true).catch(() => {
          }));
          await Promise.all(r), this._targetsClosed = true, await Promise.all([...this._unfinalizedTargets].map((n) => n._close().catch(() => {
          }))), this._unfinalizedTargets.clear();
        } finally {
          e();
        }
      })();
    }
    async finalize() {
      if (this.state === "pending") throw new Error("Cannot finalize before starting.");
      if (this._cancelPromise || this.state === "canceled") throw new Error("Cannot finalize after canceling.");
      return this._finalizePromise ? (O._warn("Output has already been finalized."), this._finalizePromise) : this._finalizePromise = (async () => {
        let e = await this._mutex.acquire();
        try {
          this.state = "finalizing";
          let r = this.tracks.map((n) => n.source._flushOrWaitForOngoingClose(false));
          if (await Promise.all(r), await this._muxer.finalize(), this._rootWriterPromise) {
            let n = await this._rootWriterPromise;
            n.finalized || (await n.flush(), await n.finalize());
          }
          this._onFinalize && await this._onFinalize(), this.state = "finalized";
        } catch (r) {
          throw this.state = "canceled", this._canceled.resolve(), r;
        } finally {
          this._targetsClosed = true, await Promise.all([...this._unfinalizedTargets].map((r) => r._close().catch(() => {
          }))), this._unfinalizedTargets.clear(), e();
        }
      })();
    }
  };
  var Fp = Symbol.for("mediabunny loaded");
  globalThis[Fp] && O._error(`[WARNING]
Mediabunny was loaded twice. This will likely cause Mediabunny not to work correctly. Check if multiple dependencies are importing different versions of Mediabunny, or if something is being bundled incorrectly.`);
  globalThis[Fp] = true;

  // apps/audioedit/media-engine.mjs?v=93f504fc
  var import_audio_core = __toESM(require_audio_core(), 1);
  var core = globalThis.AudioEditCore;
  var pcmBytes = Object.freeze({ "pcm-u8": 1, "pcm-s16": 2, "pcm-s24": 3, "pcm-s32": 4, "pcm-f32": 4 });
  var abortIfNeeded = (signal) => {
    if (signal?.aborted) throw new DOMException("\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002", "AbortError");
  };
  var inputFor = (file) => {
    core.checkFile(file);
    return new Xi({ formats: [du, lu, Vf], source: new tu(file, { maxCacheSize: 4 * 1024 ** 2 }) });
  };
  async function inspectInput(input, onProgress = () => {
  }, signal) {
    abortIfNeeded(signal);
    let tracks, videos, track, codec, sampleRate, channels, config, format;
    try {
      [tracks, videos, format] = await Promise.all([input.getAudioTracks(), input.getVideoTracks(), input.getFormat()]);
      if (tracks.length !== 1 || videos.length) throw new Error("\u97F3\u58F01\u672C\u306EMP3\u30FBM4A\u30FBWAV\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002\u6620\u50CF\u30FB\u8907\u6570\u97F3\u58F0\u306B\u306F\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u305B\u3093\u3002");
      track = tracks[0];
      [codec, sampleRate, channels, config] = await Promise.all([track.getCodec(), track.getSampleRate(), track.getNumberOfChannels(), track.getDecoderConfig()]);
    } catch (error) {
      if (error.message.startsWith("\u97F3\u58F01\u672C")) throw error;
      throw new Error("\u97F3\u58F0\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002MP3\u30FBAAC\u306EM4A\u30FB\u975E\u5727\u7E2EPCM\u306EWAV\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
    }
    const kind = format === du && codec === "mp3" ? "mp3" : format === lu && codec === "aac" ? "m4a" : format === Vf && pcmBytes[codec] ? "wav" : null;
    if (!kind || !config || !Number.isInteger(sampleRate) || sampleRate < 8e3 || sampleRate > 192e3 || channels < 1 || channels > 2)
      throw new Error("8\u301C192kHz\u30FB\u30E2\u30CE\u30E9\u30EB\uFF0F\u30B9\u30C6\u30EC\u30AA\u306EMP3\u3001AAC\u306EM4A\u3001PCM WAV\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
    let duration;
    if (kind === "mp3") {
      const sink = new Ct(track);
      let count = 0;
      duration = 0;
      for await (const packet of sink.packets(void 0, void 0, { metadataOnly: true })) {
        abortIfNeeded(signal);
        duration = packet.timestamp + packet.duration;
        if (duration > core.LIMITS.seconds + 1e-3) throw new Error("4\u6642\u9593\u4EE5\u5185\u306E\u97F3\u58F0\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
        if (++count % 4096 === 0) onProgress(Math.min(0.99, duration / core.LIMITS.seconds));
      }
    } else duration = await track.computeDuration();
    abortIfNeeded(signal);
    const firstTimestamp = await track.getFirstTimestamp();
    if (!Number.isFinite(duration) || duration <= 0 || duration > core.LIMITS.seconds + 1e-3 || Math.abs(firstTimestamp) > 1)
      throw new Error("4\u6642\u9593\u4EE5\u5185\u3067\u3001\u6642\u523B\u60C5\u5831\u3092\u8AAD\u307F\u53D6\u308C\u308B\u97F3\u58F0\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
    return { track, config, info: { kind, codec, duration, sampleRate, channels } };
  }
  async function inspectAudio(file, onProgress, signal) {
    const input = inputFor(file);
    try {
      return (await inspectInput(input, onProgress, signal)).info;
    } finally {
      input.dispose();
    }
  }
  function trimPcm(packet, range, info) {
    const rate = info.sampleRate, block = pcmBytes[info.codec] * info.channels;
    const first = Math.max(0, Math.ceil((range.start - packet.timestamp) * rate - 1e-6));
    const last = Math.min(packet.data.byteLength / block, Math.floor((range.end - packet.timestamp) * rate + 1e-6));
    if (last <= first) return null;
    return new ee(packet.data.subarray(first * block, last * block), "key", packet.timestamp + first / rate, (last - first) / rate);
  }
  async function exportAudio(file, values, onProgress = () => {
  }, signal, options = {}) {
    const input = inputFor(file), store = new core.ByteStore(options.maximumBytes);
    let output;
    try {
      const { track, config, info } = await inspectInput(input, (p) => onProgress(-Math.max(p, 1e-3)), signal);
      const range = core.selection(info.duration, values.start, values.end);
      abortIfNeeded(signal);
      const sink = new Ct(track), source = new Ii(info.codec);
      const type = { mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav" }[info.kind];
      const format = info.kind === "mp3" ? new Xu() : info.kind === "m4a" ? new vc({ fastStart: false }) : new $u();
      const target = new $a(new WritableStream({ write(chunk) {
        abortIfNeeded(signal);
        store.write(chunk);
      } }), { chunked: true, chunkSize: 1024 ** 2 });
      output = new Jr({ format, target });
      output.addAudioTrack(source);
      await output.start();
      let first = null, end = null, count = 0;
      const beginning = await sink.getPacket(range.start) || await sink.getFirstPacket();
      if (!beginning) throw new Error("\u6307\u5B9A\u7BC4\u56F2\u306B\u4FDD\u5B58\u3067\u304D\u308B\u97F3\u58F0\u304C\u3042\u308A\u307E\u305B\u3093\u3002");
      for await (const packet of sink.packets(beginning)) {
        abortIfNeeded(signal);
        if (packet.timestamp >= range.end - 1e-8) break;
        let kept = packet;
        if (info.kind === "wav") kept = trimPcm(packet, range, info);
        else if (packet.timestamp < range.start - 1e-8 || packet.timestamp + packet.duration > range.end + 1e-8) continue;
        if (!kept) continue;
        first ??= kept.timestamp;
        end = kept.timestamp + kept.duration;
        await source.add(kept.clone({ timestamp: kept.timestamp - first }), count++ === 0 ? { decoderConfig: config } : void 0);
        if (count % 32 === 0) onProgress(0.2 + 0.75 * (end - range.start) / (range.end - range.start));
      }
      if (!count) throw new Error("\u7BC4\u56F2\u304C\u77ED\u3059\u304E\u307E\u3059\u3002\u5C11\u3057\u9577\u3044\u7BC4\u56F2\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
      source.close();
      await output.finalize();
      abortIfNeeded(signal);
      const result = { blob: store.blob(type), kind: info.kind, start: first, end, duration: end - first, packets: count };
      onProgress(1);
      return result;
    } catch (error) {
      if (error.name === "AbortError" || /[ぁ-んァ-ヶ一-龯]/.test(error.message)) throw error;
      throw new Error("\u97F3\u58F0\u306E\u4F5C\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u5BFE\u5FDC\u5F62\u5F0F\u30FB\u7A7A\u304D\u30E1\u30E2\u30EA\u3092\u78BA\u8A8D\u3057\u3001\u77ED\u3044\u7BC4\u56F2\u3067\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    } finally {
      if (output && output.state !== "finalized") await output.cancel().catch(() => {
      });
      input.dispose();
      store.clear();
    }
  }

  // apps/audioedit/audio-worker.js
  self.onmessage = async (event) => {
    const { type, file, range } = event.data;
    const progress = (value) => self.postMessage({ type: "progress", progress: value });
    try {
      if (type === "inspect") self.postMessage({ type: "done", info: await inspectAudio(file, progress) });
      else if (type === "export") self.postMessage({ type: "done", result: await exportAudio(file, range, progress) });
      else throw new Error("\u672A\u5BFE\u5FDC\u306E\u51E6\u7406\u3067\u3059\u3002");
    } catch (error) {
      self.postMessage({ type: "error", message: error.message });
    }
  };
})();
/*!
 * Copyright (c) 2026-present, Vanilagy and contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */
