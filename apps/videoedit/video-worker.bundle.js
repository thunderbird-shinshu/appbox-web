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

  // apps/videoedit/video-core.js?v=92807b21
  var require_video_core = __commonJS({
    "apps/videoedit/video-core.js?v=92807b21"(exports, module) {
      (function(root, factory) {
        "use strict";
        const api = factory();
        if (typeof module === "object" && module.exports) module.exports = api;
        root.VideoEditCore = api;
      })(typeof globalThis !== "undefined" ? globalThis : exports, function() {
        "use strict";
        const LIMITS = Object.freeze({
          inputBytes: 1024 ** 3,
          outputBytes: 128 * 1024 ** 2,
          edge: 4096,
          pixels: 8847360,
          duration: 4 * 3600
        });
        function checkFile(file) {
          if (!file || !Number.isFinite(file.size) || file.size <= 0) throw new Error("\u7A7A\u306E\u52D5\u753B\u306F\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3002");
          if (file.size > LIMITS.inputBytes) throw new Error("1GB\u4EE5\u4E0B\u306E\u52D5\u753B\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
        }
        function checkMedia(info) {
          if (!info || !Number.isFinite(info.duration) || info.duration <= 0 || info.duration > LIMITS.duration)
            throw new Error("\u518D\u751F\u6642\u9593\u3092\u78BA\u8A8D\u3067\u304D\u306A\u3044\u52D5\u753B\u3001\u307E\u305F\u306F4\u6642\u9593\u3092\u8D85\u3048\u308B\u52D5\u753B\u306F\u6271\u3048\u307E\u305B\u3093\u3002");
          if (![info.width, info.height].every((n) => Number.isInteger(n) && n >= 2 && n <= LIMITS.edge) || info.width * info.height > LIMITS.pixels) throw new Error("\u6620\u50CF\u30B5\u30A4\u30BA\u304C\u4E0A\u9650\u3092\u8D85\u3048\u3066\u3044\u307E\u3059\uFF08\u6700\u59274096px\u30FB\u7D04880\u4E07\u753B\u7D20\uFF09\u3002");
          if (info.videoCount !== 1 || ![0, 1].includes(info.audioCount))
            throw new Error("\u6620\u50CF1\u672C\u30FB\u97F3\u58F00\uFF5E1\u672C\u306EMP4\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
          if (info.videoCodec !== "avc" || info.audioCount && info.audioCodec !== "aac")
            throw new Error("H.264\u6620\u50CF\u3068AAC\u97F3\u58F0\uFF08\u307E\u305F\u306F\u97F3\u58F0\u306A\u3057\uFF09\u306EMP4\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
          if (info.audioCount && ![1, 2].includes(info.channels)) throw new Error("\u97F3\u58F0\u306F\u30E2\u30CE\u30E9\u30EB\u307E\u305F\u306F\u30B9\u30C6\u30EC\u30AA\u306B\u5BFE\u5FDC\u3057\u307E\u3059\u3002");
          return info;
        }
        function fullCrop(info) {
          return { left: 0, top: 0, width: info.width, height: info.height };
        }
        function selectionError(message, fields) {
          return Object.assign(new Error(message), { fields });
        }
        function selection(info, values) {
          checkMedia(info);
          if (!values || typeof values.start !== "number" || typeof values.end !== "number")
            throw selectionError("\u6642\u9593\u7BC4\u56F2\u3092\u6570\u5024\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ["start", "end"]);
          const start = Number(values.start), end = Number(values.end);
          const timeFields = [];
          if (!Number.isFinite(start) || start < 0 || start >= info.duration) timeFields.push("start");
          if (!Number.isFinite(end) || end <= 0 || end > info.duration + 1e-5) timeFields.push("end");
          if (end <= start) timeFields.push("start", "end");
          if (timeFields.length)
            throw selectionError("\u958B\u59CB\u3068\u7D42\u4E86\u3092\u300C0 \u2266 \u958B\u59CB \uFF1C \u7D42\u4E86 \u2266 \u52D5\u753B\u306E\u9577\u3055\u300D\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", [...new Set(timeFields)]);
          const r = values.cropEnabled ? values.crop : fullCrop(info);
          const cropFields = [];
          for (const key of ["left", "top", "width", "height"])
            if (!r || !Number.isInteger(r[key]) || r[key] < (["width", "height"].includes(key) ? 2 : 0)) cropFields.push("crop." + key);
          if (r?.left + r?.width > info.width) cropFields.push("crop.left", "crop.width");
          if (r?.top + r?.height > info.height) cropFields.push("crop.top", "crop.height");
          if (cropFields.length)
            throw selectionError("\u5207\u308A\u629C\u304F\u7BC4\u56F2\u3092\u52D5\u753B\u5185\u306B\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u6A2A\u5E45\u30FB\u9AD8\u3055\u306F2px\u4EE5\u4E0A\u304C\u5FC5\u8981\u3067\u3059\u3002", [...new Set(cropFields)]);
          const crop = { left: r.left, top: r.top, width: Math.floor(r.width / 2) * 2, height: Math.floor(r.height / 2) * 2 };
          const bitrate = Math.round(Math.max(5e5, Math.min(12e6, crop.width * crop.height * 3)));
          return {
            start,
            end: Math.min(end, info.duration),
            crop,
            bitrate,
            duration: end - start,
            estimatedBytes: Math.ceil((bitrate + (info.audioCount ? 128e3 : 0)) * (end - start) / 8 * 1.25 + 1048576)
          };
        }
        function containRect(boxW, boxH, mediaW, mediaH) {
          const scale = Math.min(boxW / mediaW, boxH / mediaH);
          return {
            left: (boxW - mediaW * scale) / 2,
            top: (boxH - mediaH * scale) / 2,
            width: mediaW * scale,
            height: mediaH * scale,
            scale
          };
        }
        function mediaPoint(x, y, boxW, boxH, info) {
          const r = containRect(boxW, boxH, info.width, info.height);
          return {
            x: Math.max(0, Math.min(info.width, (x - r.left) / r.scale)),
            y: Math.max(0, Math.min(info.height, (y - r.top) / r.scale))
          };
        }
        const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
        function trimRange(info, values, edge, target) {
          const gap = Math.min(0.01, info.duration);
          let start = Number.isFinite(values.start) ? clamp(values.start, 0, info.duration - gap) : 0;
          let end = Number.isFinite(values.end) ? clamp(values.end, gap, info.duration) : info.duration;
          if (end - start < gap - 1e-9) {
            start = 0;
            end = info.duration;
          }
          if (Number.isFinite(target)) {
            if (edge === "start") start = clamp(target, 0, end - gap);
            if (edge === "end") end = clamp(target, start + gap, info.duration);
          }
          return { start, end };
        }
        function cropRatio(value, info) {
          if (value === "original") return info.width / info.height;
          return { "1": 1, "4:3": 4 / 3, "16:9": 16 / 9, "3:4": 3 / 4, "35:45": 35 / 45 }[value] || null;
        }
        function fitCrop(info, crop, ratio = null, axis = "width") {
          const left = clamp(Math.round(crop.left), 0, info.width - 2), top = clamp(Math.round(crop.top), 0, info.height - 2);
          const maxWidth = info.width - left, maxHeight = info.height - top;
          let width = Math.max(2, crop.width), height = Math.max(2, crop.height);
          if (ratio) {
            if (axis === "height") width = height * ratio;
            else height = width / ratio;
            const scale = Math.min(1, maxWidth / width, maxHeight / height);
            width *= scale;
            height *= scale;
          }
          return { left, top, width: clamp(Math.round(width), 2, maxWidth), height: clamp(Math.round(height), 2, maxHeight) };
        }
        function cropHandles(crop) {
          return {
            nw: { x: crop.left, y: crop.top },
            ne: { x: crop.left + crop.width, y: crop.top },
            se: { x: crop.left + crop.width, y: crop.top + crop.height },
            sw: { x: crop.left, y: crop.top + crop.height }
          };
        }
        function cropHit(crop, point, tolerance) {
          if (!crop) return "new";
          const handles = Object.entries(cropHandles(crop)).map(([key, handle]) => [key, Math.max(Math.abs(point.x - handle.x), Math.abs(point.y - handle.y))]);
          handles.sort((a, b2) => a[1] - b2[1]);
          if (handles[0][1] <= tolerance) return handles[0][0];
          return point.x >= crop.left && point.x <= crop.left + crop.width && point.y >= crop.top && point.y <= crop.top + crop.height ? "move" : "new";
        }
        function moveCrop(crop, start, point, info) {
          return {
            ...crop,
            left: clamp(Math.round(crop.left + point.x - start.x), 0, info.width - crop.width),
            top: clamp(Math.round(crop.top + point.y - start.y), 0, info.height - crop.height)
          };
        }
        function centerCrop(crop, info) {
          return { ...crop, left: Math.floor((info.width - crop.width) / 2), top: Math.floor((info.height - crop.height) / 2) };
        }
        function resizeCrop(crop, handle, point, info, ratio) {
          const opposite = { nw: "se", ne: "sw", se: "nw", sw: "ne" }[handle];
          return dragCrop(cropHandles(crop)[opposite], point, info, ratio);
        }
        function dragCrop(a, b2, info, ratio = null) {
          if (ratio) {
            const signX = b2.x >= a.x ? 1 : -1, signY = b2.y >= a.y ? 1 : -1;
            const x = clamp(Math.round(a.x), signX > 0 ? 0 : 2, signX > 0 ? info.width - 2 : info.width);
            const y = clamp(Math.round(a.y), signY > 0 ? 0 : 2, signY > 0 ? info.height - 2 : info.height);
            const maxWidth = signX > 0 ? info.width - x : x, maxHeight = signY > 0 ? info.height - y : y;
            const width = Math.max(2, Math.abs(b2.x - x), Math.abs(b2.y - y) * ratio);
            const size = fitCrop({ width: maxWidth, height: maxHeight }, { left: 0, top: 0, width, height: width / ratio }, ratio);
            return { left: signX > 0 ? x : x - size.width, top: signY > 0 ? y : y - size.height, width: size.width, height: size.height };
          }
          const left = Math.min(info.width - 2, Math.max(0, Math.floor(Math.min(a.x, b2.x))));
          const top = Math.min(info.height - 2, Math.max(0, Math.floor(Math.min(a.y, b2.y))));
          return {
            left,
            top,
            width: Math.max(2, Math.min(info.width - left, Math.ceil(Math.abs(a.x - b2.x)))),
            height: Math.max(2, Math.min(info.height - top, Math.ceil(Math.abs(a.y - b2.y))))
          };
        }
        function filename(name) {
          const base = String(name || "\u52D5\u753B").replace(/\.[^.]+$/, "").normalize("NFC").replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, "_").replace(/[. ]+$/g, "").slice(0, 100) || "\u52D5\u753B";
          return base + "_\u7DE8\u96C6\u6E08.mp4";
        }
        function time(seconds) {
          if (!Number.isFinite(seconds)) return "--:--";
          const t = Math.round(Math.max(0, seconds) * 10) / 10, h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60;
          return (h ? h + ":" : "") + String(m).padStart(2, "0") + ":" + (t % 60).toFixed(1).padStart(4, "0");
        }
        class ByteStore {
          constructor(maximum = LIMITS.outputBytes) {
            this.maximum = maximum;
            this.data = new Uint8Array(0);
            this.size = 0;
          }
          write(chunk) {
            const end = chunk.position + chunk.data.byteLength;
            if (!Number.isSafeInteger(chunk.position) || chunk.position < 0 || !Number.isSafeInteger(end) || end > this.maximum)
              throw new Error("\u51FA\u529B\u304C128MB\u3092\u8D85\u3048\u307E\u3057\u305F\u3002\u6642\u9593\u7BC4\u56F2\u307E\u305F\u306F\u753B\u9762\u9818\u57DF\u3092\u5C0F\u3055\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
            if (end > this.data.length) {
              const next = new Uint8Array(Math.min(this.maximum, Math.max(end, this.data.length * 2, 1048576)));
              next.set(this.data);
              this.data = next;
            }
            this.data.set(chunk.data, chunk.position);
            this.size = Math.max(this.size, end);
          }
          blob() {
            return new Blob([this.data.subarray(0, this.size)], { type: "video/mp4" });
          }
          clear() {
            this.data = new Uint8Array(0);
            this.size = 0;
          }
        }
        return Object.freeze({
          LIMITS,
          checkFile,
          checkMedia,
          fullCrop,
          selection,
          containRect,
          mediaPoint,
          trimRange,
          cropRatio,
          fitCrop,
          cropHandles,
          cropHit,
          moveCrop,
          centerCrop,
          resizeCrop,
          dragCrop,
          filename,
          time,
          ByteStore
        });
      });
    }
  });

  // apps/videoedit/audio-settings.js?v=3c01fb1c
  var require_audio_settings = __commonJS({
    "apps/videoedit/audio-settings.js?v=3c01fb1c"(exports, module) {
      (function(root, factory) {
        "use strict";
        const api = factory();
        if (typeof module === "object" && module.exports) module.exports = api;
        root.VideoAudioSettings = api;
      })(typeof globalThis !== "undefined" ? globalThis : exports, function() {
        "use strict";
        const RATE = 48e3, BLOCK = 2048;
        const fail = (message, fields) => {
          throw Object.assign(new Error(message), { fields });
        };
        function checkFile(file) {
          if (!file || !Number.isFinite(file.size) || file.size <= 0) throw new Error("\u7A7A\u306E\u97F3\u58F0\u306F\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3002");
          if (file.size > 1024 ** 3) throw new Error("\u8FFD\u52A0\u3059\u308B\u97F3\u58F0\u306F1GB\u4EE5\u4E0B\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
        }
        function selection(duration, audioInfo, values, hasOriginal) {
          if (!audioInfo || !Number.isFinite(audioInfo.duration) || audioInfo.duration <= 0 || audioInfo.duration > 14400)
            fail("4\u6642\u9593\u4EE5\u5185\u3067\u518D\u751F\u6642\u9593\u3092\u78BA\u8A8D\u3067\u304D\u308B\u97F3\u58F0\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002", []);
          const fields = [];
          for (const key of ["start", "end", "offset", "originalVolume", "addedVolume"])
            if (typeof values?.[key] !== "number" || !Number.isFinite(values[key])) fields.push(key);
          if (fields.length) fail("\u97F3\u58F0\u306E\u7BC4\u56F2\u30FB\u8FFD\u52A0\u4F4D\u7F6E\u30FB\u97F3\u91CF\u3092\u6570\u5024\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002", fields);
          if (values.start < 0 || values.end > audioInfo.duration + 1e-6 || values.end <= values.start)
            fail("\u97F3\u58F0\u306E\u7BC4\u56F2\u3092\u300C0 \u2266 \u958B\u59CB \uFF1C \u7D42\u4E86 \u2266 \u97F3\u58F0\u306E\u9577\u3055\u300D\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ["start", "end"]);
          if (!Number.isFinite(duration) || duration <= 0 || values.offset < 0 || values.offset >= duration)
            fail("\u97F3\u58F0\u306E\u8FFD\u52A0\u4F4D\u7F6E\u3092\u3001\u5207\u308A\u51FA\u3057\u5F8C\u306E\u52D5\u753B\u306E\u9577\u3055\u3088\u308A\u524D\u306B\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ["offset"]);
          for (const key of ["originalVolume", "addedVolume"])
            if (values[key] < 0 || values[key] > 100) fail("\u97F3\u91CF\u306F0\u301C100%\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", [key]);
          if (!["mix", "replace"].includes(values.mode)) fail("\u5143\u306E\u97F3\u58F0\u306B\u91CD\u306D\u308B\u304B\u3001\u7F6E\u304D\u63DB\u3048\u308B\u304B\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002", ["mode"]);
          const original = hasOriginal && values.mode === "mix" ? values.originalVolume / 100 : 0;
          const added = values.addedVolume / 100, divisor = Math.max(1, original + added);
          const length = Math.min(values.end - values.start, duration - values.offset);
          if (length < 1 / RATE) fail("\u97F3\u58F0\u306E\u4F7F\u7528\u7BC4\u56F2\u3092\u3082\u3046\u5C11\u3057\u9577\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ["start", "end", "offset"]);
          return {
            start: values.start,
            end: values.start + length,
            offset: values.offset,
            duration,
            originalGain: original / divisor,
            addedGain: added / divisor,
            normalized: divisor > 1,
            channels: 2,
            sampleRate: RATE,
            frames: Math.ceil(duration * RATE - 1e-6)
          };
        }
        return Object.freeze({ RATE, BLOCK, checkFile, selection });
      });
    }
  });

  // apps/videoedit/vendor/mediabunny-1.66.1.mjs?v=19062c19
  var Bp = Object.create;
  var ud = Object.defineProperty;
  var Op = Object.getOwnPropertyDescriptor;
  var Dp = Object.getOwnPropertyNames;
  var Vp = Object.getPrototypeOf;
  var Up = Object.prototype.hasOwnProperty;
  var cd = (i14, t) => (t = Symbol[i14]) ? t : Symbol.for("Symbol." + i14);
  var ld = (i14) => {
    throw TypeError(i14);
  };
  var zp = (i14, t) => () => (t || i14((t = { exports: {} }).exports, t), t.exports);
  var Np = (i14, t, e, r) => {
    if (t && typeof t == "object" || typeof t == "function") for (let n of Dp(t)) !Up.call(i14, n) && n !== e && ud(i14, n, { get: () => t[n], enumerable: !(r = Op(t, n)) || r.enumerable });
    return i14;
  };
  var dd = (i14, t, e) => (e = i14 != null ? Bp(Vp(i14)) : {}, Np(t || !i14 || !i14.__esModule ? ud(e, "default", { value: i14, enumerable: true }) : e, i14));
  var pt = (i14, t, e) => {
    if (t != null) {
      typeof t != "object" && typeof t != "function" && ld("Object expected");
      var r, n;
      e && (r = t[cd("asyncDispose")]), r === void 0 && (r = t[cd("dispose")], e && (n = r)), typeof r != "function" && ld("Object not disposable"), n && (r = function() {
        try {
          n.call(this);
        } catch (a) {
          return Promise.reject(a);
        }
      }), i14.push([e, r, t]);
    } else e && i14.push([e]);
    return t;
  };
  var ht = (i14, t, e) => {
    var r = typeof SuppressedError == "function" ? SuppressedError : function(s, o, c, l) {
      return l = Error(c), l.name = "SuppressedError", l.error = s, l.suppressed = o, l;
    }, n = (s) => t = e ? new r(s, t, "An error was suppressed during disposal") : (e = true, s), a = (s) => {
      for (; s = i14.pop(); ) try {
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
  function b(i14) {
    if (!i14) throw new Error("Assertion failed.");
  }
  var Wc = Math.PI / 180;
  var es = 180 / Math.PI;
  var ti = (i14) => {
    let t = (i14 % 360 + 360) % 360;
    if (t === 0 || t === 90 || t === 180 || t === 270) return t;
    throw new Error(`Invalid rotation ${i14}.`);
  };
  var ri = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  var ts = (i14, t, e) => {
    let [r, n, , a, s] = i14, o = Math.abs(r) * t + Math.abs(a) * e, c = Math.abs(n) * t + Math.abs(s) * e;
    return ir(ir(md(-t / 2, -e / 2), i14), md(o / 2, c / 2));
  };
  var vi = (i14) => {
    let [t, e] = i14, r = Math.atan2(e, qc(i14) ? -t : t);
    return ti(ss(r * es, 90));
  };
  var qc = (i14) => {
    let [t, e, , r, n] = i14;
    return t * n - e * r < 0;
  };
  var cn = (i14) => {
    let t = i14 * Wc, e = Math.round(Math.cos(t)), r = Math.round(Math.sin(t));
    return [e, r, 0, -r, e, 0, 0, 0, 1];
  };
  var md = (i14, t) => [1, 0, 0, 0, 1, 0, i14, t, 1];
  var rs = (i14, t) => [i14, 0, 0, 0, t, 0, 0, 0, 1];
  var ir = (i14, t) => {
    let e = new Array(9);
    for (let r = 0; r < 3; r++) for (let n = 0; n < 3; n++) e[3 * r + n] = i14[3 * r] * t[n] + i14[3 * r + 1] * t[3 + n] + i14[3 * r + 2] * t[6 + n];
    return e;
  };
  var is = (i14, t, e, r) => ({ rotation: ti(i14 + (t ? -e : e)), flip: t !== r });
  var J = (i14) => i14 && i14[i14.length - 1];
  var nr = (i14) => i14 >= 0 && i14 < 2 ** 32;
  var Kc = (i14) => i14 >= -(2 ** 31) && i14 < 2 ** 31;
  var V = (i14) => {
    let t = 0;
    for (; i14.readBits(1) === 0 && t < 32; ) t++;
    if (t >= 32) throw new Error("Invalid exponential-Golomb code.");
    return 2 ** t - 1 + i14.readBits(t);
  };
  var _i = (i14, t) => {
    let e = t + 1, r = Math.floor(Math.log2(e));
    i14.writeBits(r, 0), i14.writeBits(1, 1), i14.writeBits(r, e - 2 ** r);
  };
  var ar = (i14) => {
    let t = V(i14);
    return t % 2 === 0 ? -(t / 2) : (t + 1) / 2;
  };
  var G = (i14) => i14.constructor === Uint8Array ? i14 : ArrayBuffer.isView(i14) ? new Uint8Array(i14.buffer, i14.byteOffset, i14.byteLength) : new Uint8Array(i14);
  var N = (i14) => i14.constructor === DataView ? i14 : ArrayBuffer.isView(i14) ? new DataView(i14.buffer, i14.byteOffset, i14.byteLength) : new DataView(i14);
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
  var Gc = (i14) => Object.fromEntries(Object.entries(i14).map(([t, e]) => [e, t]));
  var vt = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12 };
  var bt = Gc(vt);
  var _t = { bt709: 1, smpte170m: 6, linear: 8, "iec61966-2-1": 13, pq: 16, hlg: 18 };
  var yt = Gc(_t);
  var Rt = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, "bt2020-ncl": 9 };
  var kt = Gc(Rt);
  var ln = (i14) => !!i14 && !!i14.primaries && !!i14.transfer && !!i14.matrix && i14.fullRange != null;
  var ns = (i14) => !i14 || i14.primaries == null && i14.transfer == null && i14.matrix == null && i14.fullRange == null;
  var as = { primaries: void 0, transfer: void 0, matrix: void 0, fullRange: void 0 };
  var Rr = (i14) => i14 instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && i14 instanceof SharedArrayBuffer || ArrayBuffer.isView(i14);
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
  var ni = (i14) => [...i14].map((t) => t.toString(16).padStart(2, "0")).join("");
  var gd = (i14) => {
    b(i14.length % 2 === 0);
    let t = new Uint8Array(i14.length / 2);
    for (let e = 0; e < i14.length; e += 2) t[e / 2] = parseInt(i14.slice(e, e + 2), 16);
    return t;
  };
  var Qc = (i14) => (i14 = i14 >> 1 & 1431655765 | (i14 & 1431655765) << 1, i14 = i14 >> 2 & 858993459 | (i14 & 858993459) << 2, i14 = i14 >> 4 & 252645135 | (i14 & 252645135) << 4, i14 = i14 >> 8 & 16711935 | (i14 & 16711935) << 8, i14 = i14 >> 16 & 65535 | (i14 & 65535) << 16, i14 >>> 0);
  var Mr = (i14, t, e) => {
    let r = 0, n = i14.length - 1, a = -1;
    for (; r <= n; ) {
      let s = r + n >> 1, o = e(i14[s]);
      o === t ? (a = s, n = s - 1) : o < t ? r = s + 1 : n = s - 1;
    }
    return a;
  };
  var j = (i14, t, e) => {
    let r = 0, n = i14.length - 1, a = -1;
    for (; r <= n; ) {
      let s = r + (n - r + 1) / 2 | 0;
      e(i14[s]) <= t ? (a = s, r = s + 1) : n = s - 1;
    }
    return a;
  };
  var jc = (i14, t, e) => {
    let r = j(i14, e(t), e);
    i14.splice(r + 1, 0, t);
  };
  var te = () => {
    let i14, t;
    return { promise: new Promise((r, n) => {
      i14 = r, t = n;
    }), resolve: i14, reject: t };
  };
  var un = (i14, t) => {
    let e = i14.indexOf(t);
    e !== -1 && i14.splice(e, 1);
  };
  var Xc = (i14, t) => {
    for (let e = i14.length - 1; e >= 0; e--) if (t(i14[e])) return i14[e];
  };
  var sr = (i14, t) => {
    for (let e = i14.length - 1; e >= 0; e--) if (t(i14[e])) return e;
    return -1;
  };
  var bd = async function* (i14) {
    Symbol.iterator in i14 ? yield* i14[Symbol.iterator]() : yield* i14[Symbol.asyncIterator]();
  };
  var yd = (i14) => {
    if (!(Symbol.iterator in i14) && !(Symbol.asyncIterator in i14)) throw new TypeError("Argument must be an iterable or async iterable.");
  };
  var Z = (i14) => {
    throw new Error(`Unexpected value: ${i14}`);
  };
  var Ri = (i14, t, e) => {
    let r = i14.getUint8(t), n = i14.getUint8(t + 1), a = i14.getUint8(t + 2);
    return e ? r | n << 8 | a << 16 : r << 16 | n << 8 | a;
  };
  var kd = (i14, t, e) => Ri(i14, t, e) << 8 >> 8;
  var Mi = (i14, t, e, r) => {
    e = e >>> 0, e = e & 16777215, r ? (i14.setUint8(t, e & 255), i14.setUint8(t + 1, e >>> 8 & 255), i14.setUint8(t + 2, e >>> 16 & 255)) : (i14.setUint8(t, e >>> 16 & 255), i14.setUint8(t + 1, e >>> 8 & 255), i14.setUint8(t + 2, e & 255));
  };
  var Td = (i14, t, e, r) => {
    e = ne(e, -8388608, 8388607), e < 0 && (e = e + 16777216 & 16777215), Mi(i14, t, e, r);
  };
  var ne = (i14, t, e) => Math.max(t, Math.min(e, i14));
  var Sd = (i14, t, e) => i14 + (t - i14) * e;
  var $c = (i14, t) => i14 - Math.floor(i14 / t) * t;
  var ce = "und";
  var Me = (i14) => {
    let t = Math.round(i14);
    return Math.abs(i14 / t - 1) < 10 * Number.EPSILON ? t : i14;
  };
  var ss = (i14, t) => Math.round(i14 / t) * t;
  var Mt = (i14, t) => Math.round(i14 * t) / t;
  var dn = (i14, t) => Math.floor(i14 / t) * t;
  var Yc = (i14, t) => Math.floor(i14 * t) / t;
  var Ad = (i14) => {
    let t = 0;
    for (; i14; ) t++, i14 >>= 1;
    return t;
  };
  var os = (i14) => {
    let t = 0;
    for (; i14 !== 0; ) i14 &= i14 - 1, t++;
    return t;
  };
  var Hp = /^[a-z]{3}$/;
  var Fr = (i14) => Hp.test(i14);
  var or = 1e6 * (1 + Number.EPSILON);
  var xd = (i14, t) => {
    let e = i14 < 0 ? -1 : 1;
    i14 = Math.abs(i14);
    let r = 0, n = 1, a = 1, s = 0, o = i14;
    for (; ; ) {
      let c = Math.floor(o), l = c * a + r, u = c * s + n;
      if (u > t) return { num: e * a, den: s };
      if (r = a, n = s, a = l, s = u, o = 1 / (o - c), !isFinite(o)) break;
    }
    return { num: e * a, den: s };
  };
  var ei = class {
    constructor() {
      this.currentPromise = Promise.resolve();
    }
    call(t) {
      let e = this.currentPromise.then(t);
      return this.currentPromise = e.catch(() => {
      }), e;
    }
  };
  var Vc = null;
  var Je = () => Vc !== null ? Vc : Vc = !!(typeof navigator < "u" && (navigator.vendor?.match(/apple/i) || /AppleWebKit/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent) || /\b(iPad|iPhone|iPod)\b/.test(navigator.userAgent)));
  var Uc = null;
  var Wt = () => Uc !== null ? Uc : Uc = typeof navigator < "u" && navigator.userAgent?.includes("Firefox");
  var zc = null;
  var Fi = () => zc !== null ? zc : zc = !!(typeof navigator < "u" && (navigator.vendor?.includes("Google Inc") || /Chrome/.test(navigator.userAgent)));
  var Nc = null;
  var Cd = () => {
    if (Nc !== null) return Nc;
    if (typeof navigator > "u") return null;
    let i14 = /\bChrome\/(\d+)/.exec(navigator.userAgent);
    return i14 ? Nc = Number(i14[1]) : null;
  };
  var Lc = null;
  var Pd = () => Lc !== null ? Lc : Lc = typeof navigator < "u" && /Android/.test(navigator.userAgent);
  var mn = (i14) => typeof globalThis.isSecureContext < "u" && !globalThis.isSecureContext ? `${i14} is not available in this environment; this may be because this page is running in an insecure context. Try serving your page over HTTPS or use localhost.` : `${i14} is not available in this environment.`;
  var Ed = (i14) => i14 instanceof DOMException && i14.name === "QuotaExceededError" && /reclaimed/i.test(i14.message);
  var Wp = (async () => {
  })().constructor;
  var R = (i14) => i14 instanceof Wp || i14 instanceof Promise ? true : typeof i14?.then == "function";
  var Bi = (i14, t) => i14 !== -1 ? i14 : t;
  var ls = (i14, t, e, r) => i14 <= r && e <= t;
  var qt = function* (i14) {
    for (let t in i14) {
      let e = i14[t];
      e !== void 0 && (yield { key: t, value: e });
    }
  };
  var Oi = (i14) => {
    let t;
    try {
      t = atob(i14);
    } catch {
      throw new Error("Invalid base64 string.");
    }
    let e = new Uint8Array(t.length);
    for (let r = 0; r < t.length; r++) e[r] = t.charCodeAt(r);
    return e;
  };
  var us = (i14, t) => {
    if (i14.length !== t.length) return false;
    for (let e = 0; e < i14.length; e++) if (i14[e] !== t[e]) return false;
    return true;
  };
  var fn = () => {
    Symbol.dispose ??= Symbol("Symbol.dispose");
  };
  var Ee = (i14) => typeof i14 == "number" && !Number.isNaN(i14);
  var Ie = (i14, t) => {
    if (/^(?:[a-z][a-z0-9+.-]*:\/\/|(?:data|blob):)/i.test(t)) return t;
    if (i14.includes("://")) {
      let l = i14.search(/[?#]/);
      l !== -1 && (i14 = i14.slice(0, l));
    }
    let e = t.search(/[?#]/), r = e === -1 ? "" : t.slice(e);
    e !== -1 && (t = t.slice(0, e));
    let n;
    if (t === "") n = i14;
    else if (t.startsWith("/")) {
      let l = i14.indexOf("://");
      if (l === -1) n = t;
      else if (t.startsWith("//")) n = i14.slice(0, l + 1) + t;
      else {
        let u = i14.indexOf("/", l + 3);
        u === -1 ? n = i14 + t : n = i14.slice(0, u) + t;
      }
    } else {
      let l = i14.indexOf("://"), u = i14.lastIndexOf("/");
      l !== -1 && u === l + 2 ? n = i14 + "/" + t : u === -1 ? n = t : n = i14.slice(0, u + 1) + t;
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
  var _d = (i14, t) => {
    let e = i14.indexOf("#"), r = e === -1 ? i14 : i14.slice(0, e), n = r.indexOf("?");
    return n === -1 ? null : new URLSearchParams(r.slice(n + 1)).get(t);
  };
  var Di = (i14, t) => {
    let e = 0;
    for (let r = 0; r < i14.length; r++) t(i14[r]) && e++;
    return e;
  };
  var ai = (i14, t) => {
    let e = -1, r = 1 / 0;
    for (let n = 0; n < i14.length; n++) {
      let a = t(i14[n]);
      (e === -1 || a < r) && (r = a, e = n);
    }
    return e;
  };
  var Br = (i14) => {
    b(Number.isInteger(i14.num)), b(Number.isInteger(i14.den)), b(i14.den !== 0);
    let t = Math.abs(i14.num), e = Math.abs(i14.den);
    for (; e !== 0; ) {
      let n = t % e;
      t = e, e = n;
    }
    let r = t || 1;
    return { num: i14.num / r, den: i14.den / r };
  };
  var Md = (i14, t) => {
    if (typeof i14 != "object" || !i14) throw new TypeError(`${t} must be an object.`);
    if (!Number.isInteger(i14.left) || i14.left < 0) throw new TypeError(`${t}.left must be a non-negative integer.`);
    if (!Number.isInteger(i14.top) || i14.top < 0) throw new TypeError(`${t}.top must be a non-negative integer.`);
    if (!Number.isInteger(i14.width) || i14.width < 0) throw new TypeError(`${t}.width must be a non-negative integer.`);
    if (!Number.isInteger(i14.height) || i14.height < 0) throw new TypeError(`${t}.height must be a non-negative integer.`);
  };
  var Or = (i14) => new Promise((t) => setTimeout(t, i14));
  var Ft = (i14) => Array.isArray(i14) ? i14 : [i14];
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
  var Vi = (i14) => Math.ceil(i14 / 2) * 2;
  var ds = (i14) => i14 !== null && typeof i14 == "object" && Object.getPrototypeOf(i14) === Object.prototype && Object.values(i14).every((t) => typeof t == "string");
  var pn = (i14, t = 0, e = 1) => {
    let r = /* @__PURE__ */ new Date(0);
    return r.setUTCFullYear(i14, t, e), r;
  };
  var Gp = /^(\d{4})(?:-(\d{2})(?:-(\d{2})(?:[T ](\d{2})(?::(\d{2})(?::(\d{2})(?:\.(\d+))?)?)?)?)?)?(?:Z|([+-])(\d{2})(?::?(\d{2}))?)?$/;
  var Kt = (i14) => {
    let t = Gp.exec(i14);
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
  var ra = (i14) => {
    if (!i14 || typeof i14 != "object") throw new TypeError("tags must be an object.");
    if (i14.title !== void 0 && typeof i14.title != "string") throw new TypeError("tags.title, when provided, must be a string.");
    if (i14.description !== void 0 && typeof i14.description != "string") throw new TypeError("tags.description, when provided, must be a string.");
    if (i14.artist !== void 0 && typeof i14.artist != "string") throw new TypeError("tags.artist, when provided, must be a string.");
    if (i14.album !== void 0 && typeof i14.album != "string") throw new TypeError("tags.album, when provided, must be a string.");
    if (i14.albumArtist !== void 0 && typeof i14.albumArtist != "string") throw new TypeError("tags.albumArtist, when provided, must be a string.");
    if (i14.trackNumber !== void 0 && (!Number.isInteger(i14.trackNumber) || i14.trackNumber <= 0)) throw new TypeError("tags.trackNumber, when provided, must be a positive integer.");
    if (i14.tracksTotal !== void 0 && (!Number.isInteger(i14.tracksTotal) || i14.tracksTotal <= 0)) throw new TypeError("tags.tracksTotal, when provided, must be a positive integer.");
    if (i14.discNumber !== void 0 && (!Number.isInteger(i14.discNumber) || i14.discNumber <= 0)) throw new TypeError("tags.discNumber, when provided, must be a positive integer.");
    if (i14.discsTotal !== void 0 && (!Number.isInteger(i14.discsTotal) || i14.discsTotal <= 0)) throw new TypeError("tags.discsTotal, when provided, must be a positive integer.");
    if (i14.genre !== void 0 && typeof i14.genre != "string") throw new TypeError("tags.genre, when provided, must be a string.");
    if (i14.date !== void 0 && (!(i14.date instanceof Date) || Number.isNaN(i14.date.getTime()))) throw new TypeError("tags.date, when provided, must be a valid Date.");
    if (i14.creationTime !== void 0 && i14.creationTime !== null && (!(i14.creationTime instanceof Date) || Number.isNaN(i14.creationTime.getTime()))) throw new TypeError("tags.creationTime, when provided, must be a valid Date or null.");
    if (i14.beatsPerMinute !== void 0 && (!Number.isInteger(i14.beatsPerMinute) || i14.beatsPerMinute <= 0)) throw new TypeError("tags.beatsPerMinute, when provided, must be a positive integer.");
    if (i14.lyrics !== void 0 && typeof i14.lyrics != "string") throw new TypeError("tags.lyrics, when provided, must be a string.");
    if (i14.images !== void 0) {
      if (!Array.isArray(i14.images)) throw new TypeError("tags.images, when provided, must be an array.");
      for (let t of i14.images) {
        if (!t || typeof t != "object") throw new TypeError("Each image in tags.images must be an object.");
        if (!(t.data instanceof Uint8Array)) throw new TypeError("Each image.data must be a Uint8Array.");
        if (typeof t.mimeType != "string") throw new TypeError("Each image.mimeType must be a string.");
        if (!["coverFront", "coverBack", "unknown"].includes(t.kind)) throw new TypeError("Each image.kind must be 'coverFront', 'coverBack', or 'unknown'.");
        if (t.name !== void 0 && typeof t.name != "string") throw new TypeError("Each image.name, when provided, must be a string.");
        if (t.description !== void 0 && typeof t.description != "string") throw new TypeError("Each image.description, when provided, must be a string.");
      }
    }
    if (i14.comment !== void 0 && typeof i14.comment != "string") throw new TypeError("tags.comment, when provided, must be a string.");
    if (i14.raw !== void 0) {
      if (!i14.raw || typeof i14.raw != "object") throw new TypeError("tags.raw, when provided, must be an object.");
      for (let t of Object.values(i14.raw)) if (t !== null && typeof t != "string" && !(Array.isArray(t) && t.every((e) => typeof e == "string")) && !(t instanceof Uint8Array) && !(Array.isArray(t) && t.every((e) => e instanceof Uint8Array)) && !(t instanceof Bt) && !(t instanceof si) && !ds(t)) throw new TypeError("Each value in tags.raw must be a string, string array, Uint8Array, Uint8Array array, RichImageData, AttachedFile, Record<string, string>, or null.");
    }
  };
  var De = { default: true, primary: true, forced: false, original: false, commentary: false, hearingImpaired: false, visuallyImpaired: false };
  var Ud = (i14) => {
    if (!i14 || typeof i14 != "object") throw new TypeError("disposition must be an object.");
    if (i14.default !== void 0 && typeof i14.default != "boolean") throw new TypeError("disposition.default must be a boolean.");
    if (i14.primary !== void 0 && typeof i14.primary != "boolean") throw new TypeError("disposition.primary must be a boolean.");
    if (i14.forced !== void 0 && typeof i14.forced != "boolean") throw new TypeError("disposition.forced must be a boolean.");
    if (i14.original !== void 0 && typeof i14.original != "boolean") throw new TypeError("disposition.original must be a boolean.");
    if (i14.commentary !== void 0 && typeof i14.commentary != "boolean") throw new TypeError("disposition.commentary must be a boolean.");
    if (i14.hearingImpaired !== void 0 && typeof i14.hearingImpaired != "boolean") throw new TypeError("disposition.hearingImpaired must be a boolean.");
    if (i14.visuallyImpaired !== void 0 && typeof i14.visuallyImpaired != "boolean") throw new TypeError("disposition.visuallyImpaired must be a boolean.");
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
  var Tt = (i14) => {
    if (!i14 || i14.byteLength < 2) throw new TypeError("AAC description must be at least 2 bytes long.");
    let t = new K(i14), e = el(t), { frequencyIndex: r, sampleRate: n } = tl(t), a = t.readBits(4), s = null;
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
  var el = (i14) => {
    let t = i14.readBits(5);
    return t === 31 ? 32 + i14.readBits(6) : t;
  };
  var tl = (i14) => {
    let t = i14.readBits(4);
    return t === 15 ? { frequencyIndex: t, sampleRate: i14.readBits(24) } : { frequencyIndex: t, sampleRate: t < Qe.length ? Qe[t] : null };
  };
  var oi = (i14) => {
    let t = i14.objectType === 5 || i14.objectType === 29, e = i14.objectType === 29, r = t ? i14.outputSampleRate / 2 : i14.outputSampleRate, n = e ? 1 : i14.outputNumberOfChannels, a = i14.programConfigElement ? 0 : cr.indexOf(n);
    if (a === -1) throw new TypeError(`Unsupported number of channels: ${i14.outputNumberOfChannels}`);
    let s = 16;
    i14.objectType >= 32 && (s += 6), rl(r) === 15 && (s += 24), t && (s += 9, rl(i14.outputSampleRate) === 15 && (s += 24));
    let o = Math.ceil(s / 8) + (i14.programConfigElement ? Ld(i14.programConfigElement) : 0), c = new Uint8Array(o), l = new K(c);
    return zd(l, i14.objectType), Nd(l, r), l.writeBits(4, a), t && (Nd(l, i14.outputSampleRate), zd(l, 2)), l.writeBits(3, 0), i14.programConfigElement && Hd(l, i14.programConfigElement), c.subarray(0, Math.ceil(l.pos / 8));
  };
  var zd = (i14, t) => {
    t < 32 ? i14.writeBits(5, t) : (i14.writeBits(5, 31), i14.writeBits(6, t - 32));
  };
  var Nd = (i14, t) => {
    let e = rl(t);
    i14.writeBits(4, e), e === 15 && i14.writeBits(24, t);
  };
  var rl = (i14) => {
    let t = Qe.indexOf(i14);
    return t === -1 ? 15 : t;
  };
  var Ld = (i14) => 64 + i14.comment.byteLength;
  var Hd = (i14, t) => {
    i14.writeBits(4, t.elementInstanceTag), i14.writeBits(2, t.objectType), i14.writeBits(4, t.samplingFrequencyIndex), i14.writeBits(4, t.frontElements.length), i14.writeBits(4, t.sideElements.length), i14.writeBits(4, t.backElements.length), i14.writeBits(2, t.lfeElementTags.length), i14.writeBits(3, t.assocDataElementTags.length), i14.writeBits(4, t.ccElements.length), i14.writeBits(1, +(t.monoMixdownElementNumber !== null)), t.monoMixdownElementNumber !== null && i14.writeBits(4, t.monoMixdownElementNumber), i14.writeBits(1, +(t.stereoMixdownElementNumber !== null)), t.stereoMixdownElementNumber !== null && i14.writeBits(4, t.stereoMixdownElementNumber), i14.writeBits(1, +(t.matrixMixdown !== null)), t.matrixMixdown && (i14.writeBits(2, t.matrixMixdown.index), i14.writeBits(1, +t.matrixMixdown.pseudoSurroundEnabled));
    for (let e of [...t.frontElements, ...t.sideElements, ...t.backElements]) i14.writeBits(1, +e.isCpe), i14.writeBits(4, e.tagSelect);
    for (let e of [...t.lfeElementTags, ...t.assocDataElementTags]) i14.writeBits(4, e);
    for (let e of t.ccElements) i14.writeBits(1, +e.isIndependentlySwitched), i14.writeBits(4, e.tagSelect);
    i14.pos = 8 * Math.ceil(i14.pos / 8), i14.writeBits(8, t.comment.byteLength), i14.bytes.set(t.comment, i14.pos / 8), i14.pos += 8 * t.comment.byteLength;
  };
  var lr = (i14) => {
    let t = new K(i14);
    if (t.readBits(3) !== 5) return null;
    let e = Wd(t), r = t.pos / 8;
    if (r > i14.byteLength) throw new Error("Invalid ADTS frame: its program config element extends past the end of the frame.");
    return { programConfigElement: e, size: r };
  };
  var Wd = (i14) => {
    let t = i14.readBits(4), e = i14.readBits(2), r = i14.readBits(4), n = i14.readBits(4), a = i14.readBits(4), s = i14.readBits(4), o = i14.readBits(2), c = i14.readBits(3), l = i14.readBits(4), u = i14.readBits(1) ? i14.readBits(4) : null, d = i14.readBits(1) ? i14.readBits(4) : null, m = i14.readBits(1) ? { index: i14.readBits(2), pseudoSurroundEnabled: !!i14.readBits(1) } : null, f = (A) => Array.from({ length: A }, () => ({ isCpe: !!i14.readBits(1), tagSelect: i14.readBits(4) })), p = f(n), g = f(a), h = f(s), y = Array.from({ length: o }, () => i14.readBits(4)), k = Array.from({ length: c }, () => i14.readBits(4)), T = Array.from({ length: l }, () => ({ isIndependentlySwitched: !!i14.readBits(1), tagSelect: i14.readBits(4) }));
    i14.pos = 8 * Math.ceil(i14.pos / 8);
    let S = i14.readBits(8), w = i14.bytes.slice(i14.pos / 8, i14.pos / 8 + S);
    return i14.pos += 8 * S, { elementInstanceTag: t, objectType: e, samplingFrequencyIndex: r, frontElements: p, sideElements: g, backElements: h, lfeElementTags: y, assocDataElementTags: k, ccElements: T, monoMixdownElementNumber: u, stereoMixdownElementNumber: d, matrixMixdown: m, comment: w };
  };
  var Vr = (i14) => [...i14.frontElements, ...i14.sideElements, ...i14.backElements].reduce((e, r) => e + (r.isCpe ? 2 : 1), i14.lfeElementTags.length);
  var il = [44100, 48e3, 32e3];
  var ps = [-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, -1, -1, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384, -1, -1, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, -1, -1, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, -1, -1, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256, -1];
  var Ur = 1483304551;
  var ci = 1231971951;
  var qd = 1447187017;
  var hs = (i14, t, e, r, n) => t === 0 ? 0 : t === 1 ? Math.floor(144 * e / (r << i14)) + n : t === 2 ? Math.floor(144 * e / r) + n : (Math.floor(12 * e / r) + n) * 4;
  var Kd = (i14, t, e, r) => t === 0 ? 0 : t === 1 ? 144 * e / (r << i14) : t === 2 ? 144 * e / r : 12 * e / r * 4;
  var li = (i14, t) => i14 === 3 ? t === 3 ? 21 : 36 : t === 3 ? 13 : 21;
  var ur = (i14, t) => {
    let e = i14 >>> 24, r = i14 >>> 16 & 255, n = i14 >>> 8 & 255, a = i14 & 255;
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
  var ia = (i14) => {
    let t = 2130706432, e = 0;
    for (; t !== 0; ) e >>= 1, e |= i14 & t, t >>= 8;
    return e;
  };
  var ui = (i14) => i14 === 3 ? 1 : 2;
  var Ui = [48e3, 44100, 32e3];
  var nl = [24e3, 22050, 16e3];
  var jp = "1.66.1";
  var zr = `Mediabunny v${jp}`;
  var di = function* (i14) {
    let t = 0, e = -1;
    for (; t < i14.length - 2; ) {
      let r = i14.indexOf(0, t);
      if (r === -1 || r >= i14.length - 2) break;
      t = r;
      let n = 0;
      if (t + 3 < i14.length && i14[t + 1] === 0 && i14[t + 2] === 0 && i14[t + 3] === 1 ? n = 4 : i14[t + 1] === 0 && i14[t + 2] === 1 && (n = 3), n === 0) {
        t++;
        continue;
      }
      e !== -1 && t > e && (yield { offset: e, length: t - e }), e = t + n, t = e;
    }
    e !== -1 && e < i14.length && (yield { offset: e, length: i14.length - e });
  };
  var bs = function* (i14, t) {
    let e = 0, r = new DataView(i14.buffer, i14.byteOffset, i14.byteLength);
    for (; e + t <= i14.length; ) {
      let n;
      t === 1 ? n = r.getUint8(e) : t === 2 ? n = r.getUint16(e, false) : t === 3 ? n = Ri(r, e, false) : (b(t === 4), n = r.getUint32(e, false)), e += t, yield { offset: e, length: n }, e += n;
    }
  };
  var sl = (i14, t) => {
    if (t.description) {
      let n = (G(t.description)[4] & 3) + 1;
      return bs(i14, n);
    } else return di(i14);
  };
  var dr = (i14) => i14 & 31;
  var ys = (i14) => {
    let t = new Uint8Array(i14.length), e = i14.length, r = 0;
    for (let n = 0; n < e; n++) n + 2 < e && i14[n] === 0 && i14[n + 1] === 0 && i14[n + 2] === 3 ? (t[r++] = 0, t[r++] = 0, n += 2) : t[r++] = i14[n];
    return t.subarray(0, r);
  };
  var Xp = (i14) => {
    let t = [], e = 0;
    for (let r of i14) e === 2 && r <= 3 && (t.push(3), e = 0), t.push(r), e = r === 0 ? e + 1 : 0;
    return new Uint8Array(t);
  };
  var al = new Uint8Array([0, 0, 0, 1]);
  var sa = (i14) => {
    let t = i14.reduce((n, a) => n + al.byteLength + a.byteLength, 0), e = new Uint8Array(t), r = 0;
    for (let n of i14) e.set(al, r), r += al.byteLength, e.set(n, r), r += n.byteLength;
    return e;
  };
  var ks = (i14, t) => {
    let e = i14.reduce((a, s) => a + t + s.byteLength, 0), r = new Uint8Array(e), n = 0;
    for (let a of i14) {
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
  var $d = (i14, t) => {
    if (t.description) {
      let n = (G(t.description)[4] & 3) + 1;
      return ks(i14, n);
    } else return sa(i14);
  };
  var mr = (i14) => {
    try {
      let t = [], e = [], r = [];
      for (let o of di(i14)) {
        let c = i14.subarray(o.offset, o.offset + o.length), l = dr(c[0]);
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
  var hn = (i14) => {
    let t = [];
    t.push(i14.configurationVersion), t.push(i14.avcProfileIndication), t.push(i14.profileCompatibility), t.push(i14.avcLevelIndication), t.push(252 | i14.lengthSizeMinusOne & 3), t.push(224 | i14.sequenceParameterSets.length & 31);
    for (let e of i14.sequenceParameterSets) {
      let r = e.byteLength;
      t.push(r >> 8), t.push(r & 255);
      for (let n = 0; n < r; n++) t.push(e[n]);
    }
    t.push(i14.pictureParameterSets.length);
    for (let e of i14.pictureParameterSets) {
      let r = e.byteLength;
      t.push(r >> 8), t.push(r & 255);
      for (let n = 0; n < r; n++) t.push(e[n]);
    }
    if (ol(i14.avcProfileIndication) && i14.chromaFormat !== null) {
      b(i14.bitDepthLumaMinus8 !== null), b(i14.bitDepthChromaMinus8 !== null), b(i14.sequenceParameterSetExt !== null), t.push(252 | i14.chromaFormat & 3), t.push(248 | i14.bitDepthLumaMinus8 & 7), t.push(248 | i14.bitDepthChromaMinus8 & 7), t.push(i14.sequenceParameterSetExt.length);
      for (let e of i14.sequenceParameterSetExt) {
        let r = e.byteLength;
        t.push(r >> 8), t.push(r & 255);
        for (let n = 0; n < r; n++) t.push(e[n]);
      }
    }
    return new Uint8Array(t);
  };
  var fr = (i14) => {
    try {
      let t = N(i14), e = 0, r = t.getUint8(e++), n = t.getUint8(e++), a = t.getUint8(e++), s = t.getUint8(e++), o = t.getUint8(e++) & 3, c = t.getUint8(e++) & 31, l = [];
      for (let f = 0; f < c; f++) {
        let p = t.getUint16(e, false);
        e += 2, l.push(i14.subarray(e, e + p)), e += p;
      }
      let u = t.getUint8(e++), d = [];
      for (let f = 0; f < u; f++) {
        let p = t.getUint16(e, false);
        e += 2, d.push(i14.subarray(e, e + p)), e += p;
      }
      let m = { configurationVersion: r, avcProfileIndication: n, profileCompatibility: a, avcLevelIndication: s, lengthSizeMinusOne: o, sequenceParameterSets: l, pictureParameterSets: d, chromaFormat: null, bitDepthLumaMinus8: null, bitDepthChromaMinus8: null, sequenceParameterSetExt: null };
      if (ol(n) && e + 4 <= i14.length) {
        let f = t.getUint8(e++) & 3, p = t.getUint8(e++) & 7, g = t.getUint8(e++) & 7, h = t.getUint8(e++);
        m.chromaFormat = f, m.bitDepthLumaMinus8 = p, m.bitDepthChromaMinus8 = g;
        let y = [];
        for (let k = 0; k < h; k++) {
          let T = t.getUint16(e, false);
          e += 2, y.push(i14.subarray(e, e + T)), e += T;
        }
        m.sequenceParameterSetExt = y;
      }
      return m;
    } catch (t) {
      return O._error("Error deserializing AVC Decoder Configuration Record:", t), null;
    }
  };
  var ol = (i14) => i14 !== 66 && i14 !== 77 && i14 !== 88;
  var Yd = { 1: { num: 1, den: 1 }, 2: { num: 12, den: 11 }, 3: { num: 10, den: 11 }, 4: { num: 16, den: 11 }, 5: { num: 40, den: 33 }, 6: { num: 24, den: 11 }, 7: { num: 20, den: 11 }, 8: { num: 32, den: 11 }, 9: { num: 80, den: 33 }, 10: { num: 18, den: 11 }, 11: { num: 15, den: 11 }, 12: { num: 64, den: 33 }, 13: { num: 160, den: 99 }, 14: { num: 4, den: 3 }, 15: { num: 3, den: 2 }, 16: { num: 2, den: 1 } };
  var Gt = (i14) => {
    try {
      let t = ys(i14), e = new K(t);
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
  var Qd = (i14) => {
    let t = V(i14);
    i14.skipBits(4), i14.skipBits(4);
    for (let e = 0; e <= t; e++) V(i14), V(i14), i14.skipBits(1);
    i14.skipBits(5), i14.skipBits(5), i14.skipBits(5), i14.skipBits(5);
  };
  var cl = (i14) => {
    b(i14.bitstreamRestrictionFlag !== 1);
    let t = new Uint8Array(i14.emulationUnpreventedBytes.byteLength + 64), e = new K(i14.emulationUnpreventedBytes), r = new K(t);
    i14.bitstreamRestrictionFlag === null ? (r.copyBits(i14.vuiParametersFlagBitOffset, e), r.writeBits(1, 1), r.writeBits(1, 0), r.writeBits(1, 0), r.writeBits(1, 0), r.writeBits(1, 0), r.writeBits(1, 0), r.writeBits(1, 0), r.writeBits(1, 0), r.writeBits(1, 0)) : (b(i14.bitstreamRestrictionFlagBitOffset !== null), r.copyBits(i14.bitstreamRestrictionFlagBitOffset, e)), r.writeBits(1, 1), r.writeBits(1, 1), _i(r, 2), _i(r, 1), _i(r, 16), _i(r, 16), _i(r, i14.numReorderFrames), _i(r, i14.maxDecFrameBuffering), r.writeBits(1, 1), r.writeBits((8 - r.pos % 8) % 8, 0);
    let n = r.pos / 8;
    return b(Number.isInteger(n)), Xp(t.subarray(0, n));
  };
  var $p = (i14, t) => {
    if (t.description) {
      let n = (G(t.description)[21] & 3) + 1;
      return ks(i14, n);
    } else return sa(i14);
  };
  var na = (i14, t) => {
    if (t.description) {
      let n = (G(t.description)[21] & 3) + 1;
      return bs(i14, n);
    } else return di(i14);
  };
  var Qt = (i14) => i14 >> 1 & 63;
  var Ni = (i14) => {
    try {
      let t = new K(ys(i14));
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
  var pr = (i14) => {
    try {
      let t = [], e = [], r = [], n = [], a = [];
      for (let d of di(i14)) {
        let m = i14.subarray(d.offset, d.offset + d.length), f = Qt(m[0]);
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
  var Yp = (i14, t) => {
    let e = i14.readBits(2), r = i14.readBits(1), n = i14.readBits(5), a = 0;
    for (let u = 0; u < 32; u++) a = a << 1 | i14.readBits(1);
    let s = new Uint8Array(6);
    for (let u = 0; u < 6; u++) s[u] = i14.readBits(8);
    let o = i14.readBits(8), c = [], l = [];
    for (let u = 0; u < t; u++) c.push(i14.readBits(1)), l.push(i14.readBits(1));
    if (t > 0) for (let u = t; u < 8; u++) i14.skipBits(2);
    for (let u = 0; u < t; u++) c[u] && i14.skipBits(88), l[u] && i14.skipBits(8);
    return { general_profile_space: e, general_tier_flag: r, general_profile_idc: n, general_profile_compatibility_flags: a, general_constraint_indicator_flags: s, general_level_idc: o };
  };
  var Zp = (i14) => {
    for (let t = 0; t < 4; t++) for (let e = 0; e < (t === 3 ? 2 : 6); e++) if (!i14.readBits(1)) V(i14);
    else {
      let n = Math.min(64, 1 << 4 + (t << 1));
      t > 1 && ar(i14);
      for (let a = 0; a < n; a++) ar(i14);
    }
  };
  var Jp = (i14, t) => {
    let e = [];
    for (let r = 0; r < t; r++) e[r] = eh(i14, r, t, e);
  };
  var eh = (i14, t, e, r) => {
    let n = 0, a = 0, s = 0;
    if (t !== 0 && (a = i14.readBits(1)), a) {
      if (t === e) {
        let c = V(i14);
        s = t - (c + 1);
      } else s = t - 1;
      i14.readBits(1), V(i14);
      let o = r[s] ?? 0;
      for (let c = 0; c <= o; c++) (i14.readBits(1) || i14.readBits(1)) && n++;
    } else {
      let o = V(i14), c = V(i14);
      for (let l = 0; l < o; l++) V(i14), i14.readBits(1);
      for (let l = 0; l < c; l++) V(i14), i14.readBits(1);
      n = o + c;
    }
    return n;
  };
  var th = (i14, t) => {
    let e = 2, r = 2, n = 2, a = 0, s = 0, o = { num: 1, den: 1 };
    if (i14.readBits(1)) {
      let c = i14.readBits(8);
      if (c === 255) o = { num: i14.readBits(16), den: i14.readBits(16) };
      else {
        let l = Yd[c];
        l && (o = l);
      }
    }
    return i14.readBits(1) && i14.readBits(1), i14.readBits(1) && (i14.readBits(3), a = i14.readBits(1), i14.readBits(1) && (e = i14.readBits(8), r = i14.readBits(8), n = i14.readBits(8))), i14.readBits(1) && (V(i14), V(i14)), i14.readBits(1), i14.readBits(1), i14.readBits(1), i14.readBits(1) && (V(i14), V(i14), V(i14), V(i14)), i14.readBits(1) && (i14.readBits(32), i14.readBits(32), i14.readBits(1) && V(i14), i14.readBits(1) && rh(i14, true, t)), i14.readBits(1) && (i14.readBits(1), i14.readBits(1), i14.readBits(1), s = V(i14), V(i14), V(i14), V(i14), V(i14)), { pixelAspectRatio: o, colourPrimaries: e, transferCharacteristics: r, matrixCoefficients: n, fullRangeFlag: a, minSpatialSegmentationIdc: s };
  };
  var rh = (i14, t, e) => {
    let r = false, n = false, a = false;
    t && (r = i14.readBits(1) === 1, n = i14.readBits(1) === 1, (r || n) && (a = i14.readBits(1) === 1, a && (i14.readBits(8), i14.readBits(5), i14.readBits(1), i14.readBits(5)), i14.readBits(4), i14.readBits(4), a && i14.readBits(4), i14.readBits(5), i14.readBits(5), i14.readBits(5)));
    for (let s = 0; s <= e; s++) {
      let o = i14.readBits(1) === 1, c = true;
      o || (c = i14.readBits(1) === 1);
      let l = false;
      c ? V(i14) : l = i14.readBits(1) === 1;
      let u = 1;
      l || (u = V(i14) + 1), r && jd(i14, u, a), n && jd(i14, u, a);
    }
  };
  var jd = (i14, t, e) => {
    for (let r = 0; r < t; r++) V(i14), V(i14), e && (V(i14), V(i14)), i14.readBits(1);
  };
  var Zd = (i14) => {
    let t = [];
    t.push(i14.configurationVersion), t.push((i14.generalProfileSpace & 3) << 6 | (i14.generalTierFlag & 1) << 5 | i14.generalProfileIdc & 31), t.push(i14.generalProfileCompatibilityFlags >>> 24 & 255), t.push(i14.generalProfileCompatibilityFlags >>> 16 & 255), t.push(i14.generalProfileCompatibilityFlags >>> 8 & 255), t.push(i14.generalProfileCompatibilityFlags & 255), t.push(...i14.generalConstraintIndicatorFlags), t.push(i14.generalLevelIdc & 255), t.push(240 | i14.minSpatialSegmentationIdc >> 8 & 15), t.push(i14.minSpatialSegmentationIdc & 255), t.push(252 | i14.parallelismType & 3), t.push(252 | i14.chromaFormatIdc & 3), t.push(248 | i14.bitDepthLumaMinus8 & 7), t.push(248 | i14.bitDepthChromaMinus8 & 7), t.push(i14.avgFrameRate >> 8 & 255), t.push(i14.avgFrameRate & 255), t.push((i14.constantFrameRate & 3) << 6 | (i14.numTemporalLayers & 7) << 3 | (i14.temporalIdNested & 1) << 2 | i14.lengthSizeMinusOne & 3), t.push(i14.arrays.length & 255);
    for (let e of i14.arrays) {
      t.push((e.arrayCompleteness & 1) << 7 | 0 | e.nalUnitType & 63), t.push(e.nalUnits.length >> 8 & 255), t.push(e.nalUnits.length & 255);
      for (let r of e.nalUnits) {
        t.push(r.length >> 8 & 255), t.push(r.length & 255);
        for (let n = 0; n < r.length; n++) t.push(r[n]);
      }
    }
    return new Uint8Array(t);
  };
  var gn = (i14) => {
    try {
      let t = N(i14), e = 0, r = t.getUint8(e++), n = t.getUint8(e++), a = n >> 6 & 3, s = n >> 5 & 1, o = n & 31, c = t.getUint32(e, false);
      e += 4;
      let l = i14.subarray(e, e + 6);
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
          e += 2, _.push(i14.subarray(e, e + D)), e += D;
        }
        C.push({ arrayCompleteness: x, nalUnitType: P, nalUnits: _ });
      }
      return { configurationVersion: r, generalProfileSpace: a, generalTierFlag: s, generalProfileIdc: o, generalProfileCompatibilityFlags: c, generalConstraintIndicatorFlags: l, generalLevelIdc: u, minSpatialSegmentationIdc: d, parallelismType: m, chromaFormatIdc: f, bitDepthLumaMinus8: p, bitDepthChromaMinus8: g, avgFrameRate: h, constantFrameRate: k, numTemporalLayers: T, temporalIdNested: S, lengthSizeMinusOne: w, arrays: C };
    } catch (t) {
      return O._error("Error deserializing HEVC Decoder Configuration Record:", t), null;
    }
  };
  var Jd = (i14, t) => {
    let e = /* @__PURE__ */ new Set(), r = 0;
    for (let a of na(i14, t)) {
      if (r === 4) {
        e.add(a.offset);
        continue;
      }
      let s = Qt(i14[a.offset]);
      if (r === 3 && s !== 37) {
        e.add(a.offset);
        continue;
      }
      let o = false;
      s === 35 ? r > 0 ? o = true : r = 1 : s <= 31 ? r > 2 ? o = true : r = 2 : s === 36 ? r !== 2 ? o = true : r = 3 : s === 37 ? r < 2 ? o = true : r = 4 : s === 32 || s === 33 || s === 34 || s === 39 || s >= 41 && s <= 44 || s >= 48 && s <= 55 ? r > 1 ? o = true : r = 1 : (s === 38 || s === 40 || s >= 45 && s <= 47 || s >= 56 && s <= 63) && r < 2 && (o = true), o && e.add(a.offset);
    }
    if (e.size === 0) return null;
    let n = [];
    for (let a of na(i14, t)) e.has(a.offset) || n.push(i14.subarray(a.offset, a.offset + a.length));
    return $p(n, t);
  };
  var ih = { 1: { colourPrimaries: 5, transferCharacteristics: 6, matrixCoefficients: 5 }, 2: { colourPrimaries: 1, transferCharacteristics: 1, matrixCoefficients: 1 }, 3: { colourPrimaries: 6, transferCharacteristics: 6, matrixCoefficients: 6 }, 4: { colourPrimaries: 7, transferCharacteristics: 7, matrixCoefficients: 7 }, 5: { colourPrimaries: 9, transferCharacteristics: 14, matrixCoefficients: 9 }, 7: { colourPrimaries: 1, transferCharacteristics: 13, matrixCoefficients: 0 } };
  var bn = (i14) => {
    let t = new K(i14);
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
  var em = (i14) => i14.colourPrimaries !== 2 || i14.transferCharacteristics !== 2 || i14.matrixCoefficients !== 2;
  var tm = function* (i14) {
    let t = new K(i14), e = () => {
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
      b(t.pos % 8 === 0), yield { type: r, data: i14.subarray(t.pos / 8, t.pos / 8 + s) }, t.skipBits(s * 8);
    }
  };
  var mi = (i14) => {
    for (let { type: t, data: e } of tm(i14)) {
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
  var Ts = (i14) => i14.colourPrimaries !== 2 || i14.transferCharacteristics !== 2 || i14.matrixCoefficients !== 2;
  var ws = (i14) => {
    if (i14.length < 28) return null;
    let e = N(i14);
    return e.getUint32(4) !== 1768124518 || e.getUint16(8) < 20 ? null : { fullRange: false, colourPrimaries: e.getUint8(22), transferCharacteristics: e.getUint8(23), matrixCoefficients: e.getUint8(24) };
  };
  var hr = (i14) => {
    if (i14.byteLength < 19) throw new Error("Invalid Opus identification header: too short.");
    let t = N(i14), e = t.getUint8(9), r = t.getUint16(10, true), n = t.getUint32(12, true), a = t.getInt16(16, true), s = t.getUint8(18), o = null;
    return s && (o = i14.subarray(19)), { outputChannelCount: e, preSkip: r, inputSampleRate: n, outputGain: a, channelMappingFamily: s, channelMappingTable: o };
  };
  var nh = [480, 960, 1920, 2880, 480, 960, 1920, 2880, 480, 960, 1920, 2880, 480, 960, 480, 960, 120, 240, 480, 960, 120, 240, 480, 960, 120, 240, 480, 960, 120, 240, 480, 960];
  var Ss = (i14) => {
    let t = i14[0] >> 3, e = i14[0] & 3, r;
    return e === 0 ? r = 1 : e === 1 || e === 2 ? r = 2 : r = i14[1] & 63, { durationInSamples: nh[t] * r };
  };
  var As = (i14) => {
    if (i14.length < 7) throw new Error("Setup header is too short.");
    if (i14[0] !== 5) throw new Error("Wrong packet type in Setup header.");
    if (String.fromCharCode(...i14.slice(1, 7)) !== "vorbis") throw new Error("Invalid packet signature in Setup header.");
    let e = i14.length, r = new Uint8Array(e);
    for (let d = 0; d < e; d++) r[d] = i14[e - 1 - d];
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
  var fi = (i14, t, e) => {
    switch (i14) {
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
        Z(i14), b(false);
    }
  };
  var rm = (i14, t) => {
    if (i14 === "vp8") return t[0] >> 4 & 1;
    if (i14 === "vp9") {
      let e = (n) => {
        let a = new K(n);
        a.skipBits(2);
        let s = a.readBits(1), o = a.readBits(1);
        return s === 1 && o === 1 && a.skipBits(1), a.readBits(1) === 1 ? true : (a.skipBits(1), a.readBits(1) === 1);
      }, r = t[t.length - 1];
      if ((r & 224) === 192) {
        let n = (r & 7) + 1, a = (r >> 3 & 3) + 1, s = t.length - (2 + n * a);
        if (t[s] === r) {
          let o = 0, c = 0;
          for (let l = 0; l < n; l++) {
            let u = 0;
            for (let d = 0; d < a; d++) u += t[s + 1 + l * a + d] * 2 ** (8 * d);
            e(t.subarray(c, c + u)) && o++, c += u;
          }
          return o;
        }
      }
      return e(t) ? 1 : 0;
    }
    return 1;
  };
  var yn = (i14, t) => i14 === "truehd" ? (t.byteLength >= 8 ? N(t).getUint32(4) : null) === 4168249274 ? "key" : "delta" : "key";
  var oa = (i14, t) => {
    let e = N(i14), r = 0;
    if (i14.length < 4) return;
    let n = e.getUint32(r, true);
    r += 4;
    let a = ge.decode(i14.subarray(r, r + n));
    if (r += n, n > 0 && (t.raw ??= {}, t.raw.vendor ??= a), r + 4 > i14.length) return;
    let s = e.getUint32(r, true);
    r += 4;
    for (let o = 0; o < s && !(r + 4 > i14.length); o++) {
      let c = e.getUint32(r, true);
      r += 4;
      let l = ge.decode(i14.subarray(r, r + c));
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
  var xs = (i14) => {
    if (i14.length < 7 || i14[0] !== 11 || i14[1] !== 119) return null;
    let t = new K(i14);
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
  var Ps = (i14) => {
    if (i14.length < 6 || i14[0] !== 11 || i14[1] !== 119) return null;
    let t = new K(i14);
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
    for (; h + 2 <= i14.length && (t.seekToByte(h), !(t.readBits(16) !== 2935 || t.readBits(2) !== 1)); ) {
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
  var Es = (i14) => {
    let t = [], e = 0;
    for (; e < i14.length; ) {
      if (e + 6 > i14.length || i14[e] !== 11 || i14[e + 1] !== 119) return null;
      let r = i14[e + 2] >> 6, n = (i14[e + 2] & 7) << 8 | i14[e + 3], s = i14[e + 4] >> 6 === 3 ? 3 : i14[e + 4] >> 4 & 3, o = i14[e + 5] >> 3, c = 2 * (n + 1);
      if (o <= 10 || e + c > i14.length) return null;
      if (r === 1) {
        let l = J(t);
        if (!l) return null;
        l.size += c;
      } else t.push({ offset: e, size: c, blockCount: Cs[s] });
      e += c;
    }
    return t;
  };
  var am = (i14) => {
    if (i14.length < 2) return null;
    let t = new K(i14), e = t.readBits(13), r = t.readBits(3), n = [];
    for (let a = 0; a <= r && !(Math.ceil(t.pos / 8) + 3 > i14.length); a++) {
      let s = t.readBits(2), o = t.readBits(5);
      t.skipBits(1), t.skipBits(1);
      let c = t.readBits(3), l = t.readBits(3), u = t.readBits(1);
      t.skipBits(3);
      let d = t.readBits(4), m = 0;
      d > 0 ? m = t.readBits(9) : t.skipBits(1), n.push({ fscod: s, fscod2: null, bsid: o, bsmod: c, acmod: l, lfeon: u, numDepSub: d, chanLoc: m });
    }
    return n.length === 0 ? null : { dataRate: e, substreams: n };
  };
  var Is = (i14) => {
    let t = i14.substreams[0];
    return b(t), t.fscod < 3 ? Ui[t.fscod] : t.fscod2 !== null && t.fscod2 < 3 ? nl[t.fscod2] : null;
  };
  var vs = (i14) => {
    let t = i14.substreams[0];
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
  var fa = (i14) => {
    let t = ll(i14), e = N(i14), r = t ? Math.ceil(t.frameSize / 4) * 4 : 0, n = null;
    for (; r + 4 <= i14.length && e.getUint32(r) === ah; ) {
      let s = pa(i14.subarray(r));
      if (!s) break;
      n ??= s, r += s.frameSize;
    }
    if (t) return { frameSize: n ? r : t.frameSize, sampleRate: t.sampleRate, numberOfChannels: t.numberOfChannels, sampleCount: t.sampleCount, channelLayout: t.channelLayout, pcmResolution: t.pcmResolution, bitRate: t.bitRate, core: t, hasExtensions: n !== null };
    if (!n?.asset) return null;
    let { asset: a } = n;
    return { frameSize: r, sampleRate: a.sampleRate, numberOfChannels: a.numberOfChannels, sampleCount: a.sampleCount, channelLayout: a.channelLayout, pcmResolution: a.pcmResolution, bitRate: 0, core: null, hasExtensions: true };
  };
  var Ms = (i14) => {
    let t = fa(i14);
    return t?.core ? t.hasExtensions ? "dtsh" : "dtsc" : null;
  };
  var ll = (i14) => {
    if (i14.length < ma || i14[0] !== 127 || i14[1] !== 254 || i14[2] !== 128 || i14[3] !== 1) return null;
    let t = new K(i14);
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
  var pa = (i14) => {
    if (i14.length < _s || i14[0] !== 100 || i14[1] !== 88 || i14[2] !== 32 || i14[3] !== 37) return null;
    let t = new K(i14);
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
  var cm = (i14) => {
    if (i14.length < Rs) return null;
    let t = N(i14), e = t.getUint32(0);
    if (e === 0) return null;
    let r = new K(i14);
    r.seekToByte(13);
    let n = r.readBits(2);
    r.skipBits(5);
    let a = r.readBits(1), s = r.readBits(6);
    r.skipBits(14), r.skipBits(1), r.skipBits(3);
    let o = r.readBits(16), c = null;
    return o !== 0 ? c = gh(o) : s < gs.length && (c = gs[s] + a), { sampleRate: e, maxBitrate: t.getUint32(4), avgBitrate: t.getUint32(8), pcmSampleDepth: i14[12], sampleCount: om[n], channelLayout: o, numberOfChannels: c };
  };
  var hh = { 0: 2, 2: 4, 6: 3 };
  var lm = (i14) => {
    let t = new Uint8Array(Rs), e = N(t);
    e.setUint32(0, i14.sampleRate), e.setUint32(4, i14.bitRate), e.setUint32(8, i14.bitRate), t[12] = i14.pcmResolution;
    let r = 0;
    if (i14.core && !i14.hasExtensions) {
      let { extAudioId: a } = i14.core;
      r = a === null ? 1 : hh[a] ?? 0;
    }
    let n = new K(t);
    return n.seekToByte(13), n.writeBits(2, Math.max(om.indexOf(i14.sampleCount), 0)), n.writeBits(5, r), n.writeBits(1, i14.core?.lfePresent ? 1 : 0), n.writeBits(6, i14.core?.amode ?? 0), n.writeBits(14, i14.core ? i14.core.frameSize - 1 : 0), n.writeBits(1, 0), n.writeBits(3, 0), n.writeBits(16, i14.channelLayout), n.writeBits(1, 0), n.writeBits(1, 0), n.writeBits(1, 0), n.writeBits(5, 0), t;
  };
  var gh = (i14) => os(i14) + os(i14 & mh);
  var kn = /<(?:(\d{2,}):)?(\d{2}):(\d{2}).(\d{3})>/g;
  var Os = (i14) => {
    let t = Math.round(1e3 * i14), e = Math.floor(t / (60 * 60 * 1e3)), r = Math.floor(t % (60 * 60 * 1e3) / (60 * 1e3)), n = Math.floor(t % (60 * 1e3) / 1e3), a = t % 1e3;
    return e.toString().padStart(2, "0") + ":" + r.toString().padStart(2, "0") + ":" + n.toString().padStart(2, "0") + "." + a.toString().padStart(3, "0");
  };
  var um = (i14) => {
    let r = i14 >> 2, n = 4096, a = 0, s = 12, o = 0;
    for (r < 0 && (r = -r, a = 128), r += 33, r > 8191 && (r = 8191); (r & n) !== n && s >= 5; ) n >>= 1, s--;
    return o = r >> s - 4 & 15, ~(a | s - 5 << 4 | o) & 255;
  };
  var dm = (i14) => {
    let e = 0, r = 0, n = ~i14;
    n & 128 && (n &= -129, e = -1), r = ((n & 240) >> 4) + 5;
    let a = (1 << r | (n & 15) << r - 4 | 1 << r - 5) - 33;
    return (e === 0 ? a : -a) << 2;
  };
  var mm = (i14) => {
    let e = 2048, r = 0, n = 11, a = 0, s = i14 >> 3;
    for (s < 0 ? s = -s - 1 : r = 128, s > 4095 && (s = 4095); (s & e) !== e && n >= 5; ) e >>= 1, n--;
    return a = s >> (n === 4 ? 1 : n - 4) & 15, (r | n - 4 << 4 | a) ^ 85;
  };
  var fm = (i14) => {
    let t = 0, e = 0, r = i14 ^ 85;
    r & 128 && (r &= -129, t = -1), e = ((r & 240) >> 4) + 4;
    let n = 0;
    return e !== 4 ? n = 1 << e | (r & 15) << e - 4 | 1 << e - 5 : n = r << 1 | 1, (t === 0 ? -n : n) << 3;
  };
  fn();
  var km = -1 / 0;
  var Tm = -1 / 0;
  var ka = null;
  typeof FinalizationRegistry < "u" && (ka = new FinalizationRegistry((i14) => {
    let t = performance.now();
    i14.type === "video" ? (t - km >= 1e3 && (O._error("A VideoSample was garbage collected without first being closed. For proper resource management, make sure to call close() on all your VideoSamples as soon as you're done using them."), km = t), typeof VideoFrame < "u" && i14.data instanceof VideoFrame && i14.data.close()) : (t - Tm >= 1e3 && (O._error("An AudioSample was garbage collected without first being closed. For proper resource management, make sure to call close() on all your AudioSamples as soon as you're done using them."), Tm = t), typeof AudioData < "u" && i14.data instanceof AudioData && i14.data.close());
  }));
  var gr = class {
    constructor() {
      this._referenceCount = 0;
      this._lastAllocationBuffer = null;
    }
  };
  var Ls = ["I420", "I420P10", "I420P12", "I420A", "I420AP10", "I420AP12", "I422", "I422P10", "I422P12", "I422A", "I422AP10", "I422AP12", "I444", "I444P10", "I444P12", "I444A", "I444AP10", "I444AP12", "NV12", "RGBA", "RGBX", "BGRA", "BGRX"];
  var Ah = new Set(Ls);
  var et = class i2 {
    constructor(t, e) {
      this._closed = false;
      if (t instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && t instanceof SharedArrayBuffer || ArrayBuffer.isView(t)) {
        if (!e || typeof e != "object") throw new TypeError("init must be an object.");
        if (e.format === void 0 || !Ah.has(e.format)) throw new TypeError("init.format must be one of: " + Ls.join(", "));
        if (!Number.isInteger(e.codedWidth) || e.codedWidth <= 0) throw new TypeError("init.codedWidth must be a positive integer.");
        if (!Number.isInteger(e.codedHeight) || e.codedHeight <= 0) throw new TypeError("init.codedHeight must be a positive integer.");
        if (e.rotation !== void 0 && ![0, 90, 180, 270].includes(e.rotation)) throw new TypeError("init.rotation, when provided, must be 0, 90, 180, or 270.");
        if (e.flip !== void 0 && typeof e.flip != "boolean") throw new TypeError("init.flip, when provided, must be a boolean.");
        if (!Number.isFinite(e.timestamp)) throw new TypeError("init.timestamp must be a number.");
        if (e.duration !== void 0 && (!Number.isFinite(e.duration) || e.duration < 0)) throw new TypeError("init.duration, when provided, must be a non-negative number.");
        if (e.layout !== void 0) {
          if (!Array.isArray(e.layout)) throw new TypeError("init.layout, when provided, must be an array.");
          for (let s of e.layout) {
            if (!s || typeof s != "object" || Array.isArray(s)) throw new TypeError("Each entry in init.layout must be an object.");
            if (!Number.isInteger(s.offset) || s.offset < 0) throw new TypeError("plane.offset must be a non-negative integer.");
            if (!Number.isInteger(s.stride) || s.stride < 0) throw new TypeError("plane.stride must be a non-negative integer.");
          }
          let a = Ta(e.format).length;
          if (e.layout.length !== a) throw new TypeError(`init.layout must have ${a} entries for format ${e.format}.`);
        }
        if (e.visibleRect !== void 0 && ml(e.visibleRect), e.displayWidth !== void 0 && (!Number.isInteger(e.displayWidth) || e.displayWidth <= 0)) throw new TypeError("init.displayWidth, when provided, must be a positive integer.");
        if (e.displayHeight !== void 0 && (!Number.isInteger(e.displayHeight) || e.displayHeight <= 0)) throw new TypeError("init.displayHeight, when provided, must be a positive integer.");
        if (e.displayWidth !== void 0 != (e.displayHeight !== void 0)) throw new TypeError("init.displayWidth and init.displayHeight must be either both provided or both omitted.");
        this.format = e.format, this.rotation = e.rotation ?? 0, this.flip = e.flip ?? false, this.timestamp = e.timestamp, this.duration = e.duration ?? 0;
        let r = e.layout ?? Ph(e.format, e.codedWidth, e.codedHeight), n = e.colorSpace ?? null;
        n === null && (this.format === "RGBA" || this.format === "RGBX" || this.format === "BGRA" || this.format === "BGRX" ? n = { primaries: "bt709", transfer: "iec61966-2-1", matrix: "rgb", fullRange: true } : n = { primaries: "bt709", transfer: "bt709", matrix: "bt709", fullRange: false }), this.visibleRect = { left: e.visibleRect?.left ?? 0, top: e.visibleRect?.top ?? 0, width: e.visibleRect?.width ?? e.codedWidth, height: e.visibleRect?.height ?? e.codedHeight }, e.displayWidth !== void 0 ? (this.squarePixelWidth = this.rotation % 180 === 0 ? e.displayWidth : e.displayHeight, this.squarePixelHeight = this.rotation % 180 === 0 ? e.displayHeight : e.displayWidth) : (this.squarePixelWidth = this.visibleRect.width, this.squarePixelHeight = this.visibleRect.height), this._data = e._doNotCopy ? G(t) : G(t).slice(), this._layout = r, this.colorSpace = new Tn(n);
      } else if (typeof VideoFrame < "u" && t instanceof VideoFrame) {
        if (t.codedWidth === 0) throw new TypeError("data must not be a closed VideoFrame.");
        if (e?.rotation !== void 0 && ![0, 90, 180, 270].includes(e.rotation)) throw new TypeError("init.rotation, when provided, must be 0, 90, 180, or 270.");
        if (e?.flip !== void 0 && typeof e.flip != "boolean") throw new TypeError("init.flip, when provided, must be a boolean.");
        if (e?.timestamp !== void 0 && !Number.isFinite(e?.timestamp)) throw new TypeError("init.timestamp, when provided, must be a number.");
        if (e?.duration !== void 0 && (!Number.isFinite(e.duration) || e.duration < 0)) throw new TypeError("init.duration, when provided, must be a non-negative number.");
        e?.visibleRect !== void 0 && ml(e.visibleRect), this._data = t, this._layout = null, this.format = t.format, this.visibleRect = { left: t.visibleRect?.x ?? 0, top: t.visibleRect?.y ?? 0, width: t.visibleRect?.width ?? t.codedWidth, height: t.visibleRect?.height ?? t.codedHeight }, this.rotation = e?.rotation ?? 0, this.flip = e?.flip ?? false, this.squarePixelWidth = t.displayWidth, this.squarePixelHeight = t.displayHeight, this.timestamp = e?.timestamp ?? t.timestamp / 1e6, this.duration = e?.duration ?? (t.duration ?? 0) / 1e6;
        let { primaries: r, transfer: n, matrix: a, fullRange: s } = t.colorSpace;
        this.colorSpace = new Tn({ primaries: r !== null && r in vt ? r : null, transfer: n !== null && n in _t ? n : null, matrix: a !== null && a in Rt ? a : null, fullRange: s });
      } else if (typeof HTMLImageElement < "u" && t instanceof HTMLImageElement || typeof SVGImageElement < "u" && t instanceof SVGImageElement || typeof ImageBitmap < "u" && t instanceof ImageBitmap || typeof HTMLVideoElement < "u" && t instanceof HTMLVideoElement || typeof HTMLCanvasElement < "u" && t instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && t instanceof OffscreenCanvas) {
        if (!e || typeof e != "object") throw new TypeError("init must be an object.");
        if (e.rotation !== void 0 && ![0, 90, 180, 270].includes(e.rotation)) throw new TypeError("init.rotation, when provided, must be 0, 90, 180, or 270.");
        if (e.flip !== void 0 && typeof e.flip != "boolean") throw new TypeError("init.flip, when provided, must be a boolean.");
        if (!Number.isFinite(e.timestamp)) throw new TypeError("init.timestamp must be a number.");
        if (e.duration !== void 0 && (!Number.isFinite(e.duration) || e.duration < 0)) throw new TypeError("init.duration, when provided, must be a non-negative number.");
        if (e.visibleRect !== void 0 && ml(e.visibleRect), typeof VideoFrame < "u") return new i2(new VideoFrame(t, { timestamp: Math.trunc(e.timestamp * or), duration: Math.trunc((e.duration ?? 0) * or) || void 0, visibleRect: e.visibleRect && { x: e.visibleRect.left, y: e.visibleRect.top, width: e.visibleRect.width, height: e.visibleRect.height } }), e);
        let r = 0, n = 0;
        if ("naturalWidth" in t ? (r = t.naturalWidth, n = t.naturalHeight) : "videoWidth" in t ? (r = t.videoWidth, n = t.videoHeight) : "width" in t && (r = Number(t.width), n = Number(t.height)), !r || !n) throw new TypeError("Could not determine dimensions.");
        let a = e.visibleRect ?? { left: 0, top: 0, width: r, height: n }, s = new OffscreenCanvas(a.width, a.height), o = s.getContext("2d", { alpha: Wt(), willReadFrequently: true });
        if (!o) throw new Error("OffscreenCanvas must have support for the '2d' context in order to create a VideoSample from this data.");
        o.drawImage(t, -a.left, -a.top), this._data = s, this._layout = null, this.format = "RGBX", this.visibleRect = { left: 0, top: 0, width: a.width, height: a.height }, this.squarePixelWidth = a.width, this.squarePixelHeight = a.height, this.rotation = e.rotation ?? 0, this.flip = e.flip ?? false, this.timestamp = e.timestamp, this.duration = e.duration ?? 0, this.colorSpace = new Tn({ matrix: "rgb", primaries: "bt709", transfer: "iec61966-2-1", fullRange: true });
      } else if (t instanceof gr) {
        if (!e || typeof e != "object") throw new TypeError("init must be an object.");
        if (e.rotation !== void 0 && ![0, 90, 180, 270].includes(e.rotation)) throw new TypeError("init.rotation, when provided, must be 0, 90, 180, or 270.");
        if (e.flip !== void 0 && typeof e.flip != "boolean") throw new TypeError("init.flip, when provided, must be a boolean.");
        if (!Number.isFinite(e.timestamp)) throw new TypeError("init.timestamp must be a number.");
        if (e.duration !== void 0 && (!Number.isFinite(e.duration) || e.duration < 0)) throw new TypeError("init.duration, when provided, must be a non-negative number.");
        if (this.format = t.getFormat(), this.format !== null && !Ls.includes(this.format)) throw new TypeError("getFormat() must return a VideoSamplePixelFormat or null.");
        if (this.visibleRect = { left: 0, top: 0, width: t.getCodedWidth(), height: t.getCodedHeight() }, !Number.isInteger(this.visibleRect.width) || this.visibleRect.width <= 0) throw new TypeError("getCodedWidth() must return a positive integer.");
        if (!Number.isInteger(this.visibleRect.height) || this.visibleRect.height <= 0) throw new TypeError("getCodedHeight() must return a positive integer.");
        if (this.squarePixelWidth = t.getSquarePixelWidth(), !Number.isInteger(this.squarePixelWidth) || this.squarePixelWidth <= 0) throw new TypeError("getSquarePixelWidth() must return a positive integer.");
        if (this.squarePixelHeight = t.getSquarePixelHeight(), !Number.isInteger(this.squarePixelHeight) || this.squarePixelHeight <= 0) throw new TypeError("getSquarePixelHeight() must return a positive integer.");
        this.rotation = e.rotation ?? 0, this.flip = e.flip ?? false, this.timestamp = e.timestamp, this.duration = e.duration ?? 0, this.colorSpace = t.getColorSpace(), this._data = t, t._referenceCount++;
      } else throw new TypeError("Invalid data type: Must be a BufferSource, CanvasImageSource, or VideoSampleResource.");
      this.encodeOptions = e?.encodeOptions ?? {}, this.pixelAspectRatio = Br({ num: this.squarePixelWidth * this.codedHeight, den: this.squarePixelHeight * this.codedWidth }), ka?.register(this, { type: "video", data: this._data }, this);
    }
    get codedWidth() {
      return this.visibleRect.width;
    }
    get codedHeight() {
      return this.visibleRect.height;
    }
    get displayWidth() {
      return this.rotation % 180 === 0 ? this.squarePixelWidth : this.squarePixelHeight;
    }
    get displayHeight() {
      return this.rotation % 180 === 0 ? this.squarePixelHeight : this.squarePixelWidth;
    }
    get microsecondTimestamp() {
      return Math.trunc(or * this.timestamp);
    }
    get microsecondDuration() {
      return Math.trunc(or * this.duration);
    }
    get hasAlpha() {
      return this.format && this.format.includes("A");
    }
    clone() {
      if (this._closed) throw new Error("VideoSample is closed.");
      return b(this._data !== null), this._data instanceof gr ? new i2(this._data, { timestamp: this.timestamp, duration: this.duration, rotation: this.rotation, flip: this.flip, encodeOptions: this.encodeOptions }) : ba(this._data) ? new i2(this._data.clone(), { timestamp: this.timestamp, duration: this.duration, rotation: this.rotation, flip: this.flip, encodeOptions: this.encodeOptions }) : this._data instanceof Uint8Array ? (b(this._layout), new i2(this._data, { format: this.format, layout: this._layout, codedWidth: this.codedWidth, codedHeight: this.codedHeight, timestamp: this.timestamp, duration: this.duration, colorSpace: this.colorSpace, rotation: this.rotation, flip: this.flip, visibleRect: this.visibleRect, displayWidth: this.displayWidth, displayHeight: this.displayHeight, encodeOptions: this.encodeOptions, _doNotCopy: true })) : new i2(this._data, { format: this.format, codedWidth: this.codedWidth, codedHeight: this.codedHeight, timestamp: this.timestamp, duration: this.duration, colorSpace: this.colorSpace, rotation: this.rotation, flip: this.flip, visibleRect: this.visibleRect, displayWidth: this.displayWidth, displayHeight: this.displayHeight, encodeOptions: this.encodeOptions });
    }
    close() {
      this._closed || (ka?.unregister(this), this._data instanceof gr ? (this._data._referenceCount--, this._data._referenceCount === 0 && this._data.close()) : ba(this._data) ? this._data.close() : this._data = null, this._closed = true);
    }
    allocationSize(t = {}) {
      if (Am(t), this._closed) throw new Error("VideoSample is closed.");
      if ((t.format ?? this.format) == null) throw new Error("Cannot get allocation size when format is null.");
      return ba(this._data) ? this._data.allocationSize(t) : xm(this, t).allocationSize;
    }
    async copyTo(t, e = {}) {
      if (!Rr(t)) throw new TypeError("destination must be an ArrayBuffer or an ArrayBuffer view.");
      if (Am(e), this._closed) throw new Error("VideoSample is closed.");
      if ((e.format ?? this.format) == null) throw new Error("Cannot copy video sample data when format is null.");
      if (b(this._data !== null), ba(this._data)) return this._data.copyTo(t, e);
      if (e.format && !["RGBA", "RGBX", "BGRA", "BGRX"].includes(this.format) && ["RGBA", "RGBX", "BGRA", "BGRX"].includes(e.format)) if (this._data instanceof gr) {
        var l = [];
        try {
          let f = pt(l, await this._data.toRgbSample({ timestamp: this.timestamp, duration: this.duration, rotation: this.rotation, flip: this.flip }, e.colorSpace ?? "srgb"));
          if (!(f instanceof i2)) throw new TypeError("toRgbSample() must return a VideoSample.");
          if (!["RGBA", "RGBX", "BGRA", "BGRX"].includes(f.format)) throw new Error(`Sample returned by toRgbSample was expected to have an RGB format, got '${f.format}' instead.`);
          return await f.copyTo(t, e);
        } catch (u) {
          var d = u, m = true;
        } finally {
          ht(l, d, m);
        }
      } else {
        if (typeof VideoFrame > "u") throw new Error("For this sample, converting from a non-RGB to an RGB format requires VideoFrame to be defined.");
        let f = this.toVideoFrame();
        try {
          return await f.copyTo(t, e);
        } finally {
          f.close();
        }
      }
      let r = xm(this, e);
      b(this.format);
      let n = G(t);
      if (n.byteLength < r.allocationSize) throw new TypeError(`Destination buffer too small. Required: ${r.allocationSize}, Available: ${n.byteLength}`);
      let a = Ta(this.format), s;
      if (this._data instanceof gr) {
        let f = this._data.getDataPlanes();
        if (R(f) && (f = await f), !Array.isArray(f) || f.some((p) => !(p.data instanceof Uint8Array) || !Number.isInteger(p.stride) || p.stride < 0)) throw new TypeError('getDataPlanes() must return an array of objects with a Uint8Array "data" property and a non-negative integer "stride" property.');
        s = f;
      } else if (this._data instanceof Uint8Array) b(this._layout), b(this._layout.length === a.length), s = this._layout.map((f, p) => {
        let g = Math.ceil((this.visibleRect.top + this.visibleRect.height) / a[p].heightDivisor);
        return { data: this._data.subarray(f.offset, f.offset + f.stride * g), stride: f.stride };
      });
      else {
        let p = this._data.getContext("2d");
        b(p);
        let g = p.getImageData(0, 0, this.codedWidth, this.codedHeight);
        s = [{ data: G(g.data), stride: 4 * this.codedWidth }];
      }
      let o = [], c = a.length;
      for (let f = 0; f < c; f++) {
        let p = r.computedLayouts[f], g = s[f].stride, h = s[f].data, y = p.sourceTop * g;
        y += p.sourceLeftBytes;
        let k = p.destinationOffset, T = p.sourceWidthBytes, S = { offset: k, stride: p.destinationStride };
        for (let w = 0; w < p.sourceHeight; w++) {
          if (y + T > h.byteLength) throw new Error("Source buffer OOB read.");
          if (k + T > n.byteLength) throw new Error("Destination buffer OOB write.");
          let A = h.subarray(y, y + T);
          n.set(A, k), y += g, k += p.destinationStride;
        }
        o.push(S);
      }
      if (e.format !== void 0) {
        let f = this.format.startsWith("RGB") !== e.format.startsWith("RGB"), p = this.format.includes("X") && e.format.includes("A");
        if (f || p) {
          let g = r.computedLayouts[0];
          for (let h = 0; h < g.sourceHeight; h++) {
            let y = g.destinationOffset + h * g.destinationStride, k = y + g.sourceWidthBytes;
            for (let T = y; T < k; T += 4) {
              if (f) {
                let S = n[T], w = n[T + 2];
                n[T] = w, n[T + 2] = S;
              }
              p && (n[T + 3] = 255);
            }
          }
        }
      }
      return o;
    }
    toVideoFrame() {
      if (this._closed) throw new Error("VideoSample is closed.");
      if (b(this._data !== null), this._data instanceof gr) {
        if (this.format === null) throw new Error("Cannot convert a VideoSampleResource-backed VideoSample to VideoFrame if format is null.");
        let t = this._data.getDataPlanes();
        if (R(t)) throw new Error("Cannot convert a VideoSampleResource-backed VideoSample to VideoFrame if getDataPlanes() returns a promise.");
        let e = t.reduce((s, o) => s + o.data.byteLength, 0), r = new Uint8Array(e), n = 0, a = [];
        for (let s of t) r.set(s.data, n), a.push(n), n += s.data.byteLength;
        return new VideoFrame(r, { format: this.format, layout: t.map((s, o) => ({ offset: a[o], stride: s.stride })), codedWidth: this.codedWidth, codedHeight: this.codedHeight, timestamp: this.microsecondTimestamp, duration: this.microsecondDuration || void 0, colorSpace: this.colorSpace, visibleRect: this.visibleRect, displayWidth: this.squarePixelWidth, displayHeight: this.squarePixelHeight });
      } else return ba(this._data) ? new VideoFrame(this._data, { timestamp: this.microsecondTimestamp, duration: this.microsecondDuration || void 0 }) : this._data instanceof Uint8Array ? (b(this._layout), new VideoFrame(this._data, { format: this.format, codedWidth: this.visibleRect.left + this.visibleRect.width, codedHeight: this.visibleRect.top + this.visibleRect.height, layout: this._layout, timestamp: this.microsecondTimestamp, duration: this.microsecondDuration || void 0, colorSpace: this.colorSpace, visibleRect: { x: this.visibleRect.left, y: this.visibleRect.top, width: this.visibleRect.width, height: this.visibleRect.height }, displayWidth: this.squarePixelWidth, displayHeight: this.squarePixelHeight })) : new VideoFrame(this._data, { timestamp: this.microsecondTimestamp, duration: this.microsecondDuration || void 0 });
    }
    draw(t, e, r, n, a, s, o, c, l) {
      let u = 0, d = 0, m = this.displayWidth, f = this.displayHeight, p = 0, g = 0, h = this.displayWidth, y = this.displayHeight;
      if (s !== void 0 ? (u = e, d = r, m = n, f = a, p = s, g = o, c !== void 0 ? (h = c, y = l) : (h = m, y = f)) : (p = e, g = r, n !== void 0 && (h = n, y = a)), !(typeof CanvasRenderingContext2D < "u" && t instanceof CanvasRenderingContext2D || typeof OffscreenCanvasRenderingContext2D < "u" && t instanceof OffscreenCanvasRenderingContext2D)) throw new TypeError("context must be a CanvasRenderingContext2D or OffscreenCanvasRenderingContext2D.");
      if (!Number.isFinite(u)) throw new TypeError("sx must be a number.");
      if (!Number.isFinite(d)) throw new TypeError("sy must be a number.");
      if (!Number.isFinite(m) || m < 0) throw new TypeError("sWidth must be a non-negative number.");
      if (!Number.isFinite(f) || f < 0) throw new TypeError("sHeight must be a non-negative number.");
      if (!Number.isFinite(p)) throw new TypeError("dx must be a number.");
      if (!Number.isFinite(g)) throw new TypeError("dy must be a number.");
      if (!Number.isFinite(h) || h < 0) throw new TypeError("dWidth must be a non-negative number.");
      if (!Number.isFinite(y) || y < 0) throw new TypeError("dHeight must be a non-negative number.");
      if (this._closed) throw new Error("VideoSample is closed.");
      ({ sx: u, sy: d, sWidth: m, sHeight: f } = this._unmapSourceRegion(u, d, m, f, this.rotation, this.flip));
      let k = this.toCanvasImageSource();
      t.save();
      let T = p + h / 2, S = g + y / 2;
      t.translate(T, S), this.flip && t.scale(-1, 1), t.rotate(this.rotation * Math.PI / 180);
      let w = this.rotation % 180 === 0 ? 1 : h / y;
      t.scale(1 / w, w), t.drawImage(k, u, d, m, f, -h / 2, -y / 2, h, y), t.restore();
    }
    drawWithFit(t, e) {
      if (!(typeof CanvasRenderingContext2D < "u" && t instanceof CanvasRenderingContext2D || typeof OffscreenCanvasRenderingContext2D < "u" && t instanceof OffscreenCanvasRenderingContext2D)) throw new TypeError("context must be a CanvasRenderingContext2D or OffscreenCanvasRenderingContext2D.");
      if (!e || typeof e != "object") throw new TypeError("options must be an object.");
      if (!["fill", "contain", "cover"].includes(e.fit)) throw new TypeError("options.fit must be 'fill', 'contain', or 'cover'.");
      if (e.rotation !== void 0 && ![0, 90, 180, 270].includes(e.rotation)) throw new TypeError("options.rotation, when provided, must be 0, 90, 180, or 270.");
      if (e.flip !== void 0 && typeof e.flip != "boolean") throw new TypeError("options.flip, when provided, must be a boolean.");
      e.crop !== void 0 && bi(e.crop, "options.");
      let r = t.canvas.width, n = t.canvas.height, a = e.rotation ?? this.rotation, s = e.flip ?? this.flip, [o, c] = a % 180 === 0 ? [this.squarePixelWidth, this.squarePixelHeight] : [this.squarePixelHeight, this.squarePixelWidth], l = e.crop;
      l && (l = wn(l, o, c));
      let u, d, m, f, { sx: p, sy: g, sWidth: h, sHeight: y } = this._unmapSourceRegion(l?.left ?? 0, l?.top ?? 0, l?.width ?? o, l?.height ?? c, a, s);
      if (e.fit === "fill") u = 0, d = 0, m = r, f = n;
      else {
        let [S, w] = l ? [l.width, l.height] : [o, c], A = e.fit === "contain" ? Math.min(r / S, n / w) : Math.max(r / S, n / w);
        m = S * A, f = w * A, u = (r - m) / 2, d = (n - f) / 2;
      }
      let k = this.toCanvasImageSource();
      t.save();
      let T = a % 180 === 0 ? 1 : m / f;
      t.translate(r / 2, n / 2), s && t.scale(-1, 1), t.rotate(a * Math.PI / 180), t.scale(1 / T, T), t.translate(-r / 2, -n / 2), t.drawImage(k, p, g, h, y, u, d, m, f), t.restore();
    }
    _unmapSourceRegion(t, e, r, n, a, s) {
      return s && (t = (a % 180 === 0 ? this.squarePixelWidth : this.squarePixelHeight) - t - r), a === 90 ? [t, e, r, n] = [e, this.squarePixelHeight - t - r, n, r] : a === 180 ? [t, e] = [this.squarePixelWidth - t - r, this.squarePixelHeight - e - n] : a === 270 && ([t, e, r, n] = [this.squarePixelWidth - e - n, t, n, r]), { sx: t, sy: e, sWidth: r, sHeight: n };
    }
    _drawWithFitAndMipmapping(t, e, r) {
      let n = t.width, a = t.height, [s, o] = r.rotation % 180 === 0 ? [this.squarePixelWidth, this.squarePixelHeight] : [this.squarePixelHeight, this.squarePixelWidth], c = r.crop ? r.crop.width : s, l = r.crop ? r.crop.height : o, u = 0;
      2 * n < c && 2 * a < l && (u = Math.floor(Math.log2(Math.min(c / n, l / a))));
      let d = n * 2 ** u, m = a * 2 ** u, { canvas: f, context: p, isNew: g } = u > 0 ? Sm(d, m) : { canvas: t, context: e, isNew: r.targetIsFresh };
      p.imageSmoothingQuality = "high", r.fillBlack ? (p.fillStyle = "black", p.fillRect(0, 0, d, m)) : g || p.clearRect(0, 0, d, m), this.drawWithFit(p, { fit: r.fit, rotation: r.rotation, flip: r.flip, crop: r.crop }), p.globalCompositeOperation = "copy";
      for (let h = u; h > 1; h--) {
        let y = n * 2 ** h, k = a * 2 ** h;
        p.drawImage(f, 0, 0, y, k, 0, 0, y / 2, k / 2);
      }
      p.globalCompositeOperation = "source-over", u > 0 && (e.imageSmoothingQuality = "high", e.globalCompositeOperation = "copy", e.drawImage(f, 0, 0, 2 * n, 2 * a, 0, 0, n, a), e.globalCompositeOperation = "source-over");
    }
    toCanvasImageSource() {
      if (this._closed) throw new Error("VideoSample is closed.");
      if (b(this._data !== null), this._data instanceof gr || this._data instanceof Uint8Array) {
        let t = this.toVideoFrame();
        return queueMicrotask(() => t.close()), t;
      } else return this._data;
    }
    async transform(t) {
      if (!t || typeof t != "object") throw new TypeError("options must be an object.");
      if (t.width !== void 0 && (!Number.isInteger(t.width) || t.width <= 0)) throw new TypeError("options.width, when provided, must be a positive integer.");
      if (t.height !== void 0 && (!Number.isInteger(t.height) || t.height <= 0)) throw new TypeError("options.height, when provided, must be a positive integer.");
      if (t.roundDimensionsTo !== void 0 && (!Number.isInteger(t.roundDimensionsTo) || t.roundDimensionsTo <= 0)) throw new TypeError("options.roundDimensionsTo, when provided, must be a positive integer.");
      if (t.fit !== void 0 && !["fill", "contain", "cover"].includes(t.fit)) throw new TypeError('options.fit, when provided, must be one of "fill", "contain", or "cover".');
      if (t.width !== void 0 && t.height !== void 0 && t.fit === void 0) throw new TypeError("When both options.width and options.height are provided, options.fit must also be provided.");
      if (t.rotate !== void 0 && ![0, 90, 180, 270].includes(t.rotate)) throw new TypeError("options.rotate, when provided, must be 0, 90, 180 or 270.");
      if (t.flip !== void 0 && typeof t.flip != "boolean") throw new TypeError("options.flip, when provided, must be a boolean.");
      if (t.crop !== void 0 && bi(t.crop, "options."), t.alpha !== void 0 && !["keep", "discard"].includes(t.alpha)) throw new TypeError("options.alpha, when provided, must be 'keep' or 'discard'.");
      let { rotation: e, flip: r } = is(this.rotation, this.flip, t.rotate ?? 0, t.flip ?? false), [n, a] = e % 180 === 0 ? [this.squarePixelWidth, this.squarePixelHeight] : [this.squarePixelHeight, this.squarePixelWidth], s = t.crop;
      s && (s = wn(s, n, a));
      let o = s ? s.width : n, c = s ? s.height : a, l = o / c, u, d;
      t.width !== void 0 && t.height === void 0 ? (u = t.width, d = u / l) : t.width === void 0 && t.height !== void 0 ? (d = t.height, u = d * l) : t.width !== void 0 && t.height !== void 0 ? (u = t.width, d = t.height) : (u = o, d = c), u = ss(u, t.roundDimensionsTo ?? 1), d = ss(d, t.roundDimensionsTo ?? 1);
      let m = { width: u, height: d, fit: t.fit ?? "fill", rotation: e, flip: r, crop: s ?? { left: 0, top: 0, width: n, height: a }, alpha: t.alpha ?? "keep" };
      for (let h of fl) {
        let y = h(this, m);
        if (R(y) && (y = await y), y !== null) return y;
      }
      let { canvas: f, context: p, isNew: g } = Sm(m.width, m.height);
      return this._drawWithFitAndMipmapping(f, p, { fit: m.fit, rotation: m.rotation, flip: m.flip, crop: m.crop, targetIsFresh: g, fillBlack: m.alpha === "discard" }), new i2(f, { timestamp: this.timestamp, duration: this.duration, rotation: 0, flip: false, encodeOptions: this.encodeOptions });
    }
    setRotation(t) {
      if (![0, 90, 180, 270].includes(t)) throw new TypeError("newRotation must be 0, 90, 180, or 270.");
      this.rotation = t;
    }
    setFlip(t) {
      if (typeof t != "boolean") throw new TypeError("newFlip must be a boolean.");
      this.flip = t;
    }
    setTimestamp(t) {
      if (!Number.isFinite(t)) throw new TypeError("newTimestamp must be a number.");
      this.timestamp = t;
    }
    setDuration(t) {
      if (!Number.isFinite(t) || t < 0) throw new TypeError("newDuration must be a non-negative number.");
      this.duration = t;
    }
    setEncodeOptions(t) {
      if (!t || typeof t != "object") throw new TypeError("newEncodeOptions must be an object.");
      this.encodeOptions = t;
    }
    [Symbol.dispose]() {
      this.close();
    }
  };
  var fl = [];
  var Ch = 3;
  var ga = [];
  var wm = 0;
  var Sm = (i14, t) => {
    for (let n of ga) if (n.canvas.width === i14 && n.canvas.height === t) return n.age = wm++, { canvas: n.canvas, context: n.context, isNew: false };
    let e;
    if (typeof OffscreenCanvas < "u") e = new OffscreenCanvas(i14, t);
    else {
      if (typeof window > "u" || typeof document > "u") throw new Error("Cannot transform VideoSamples in this environment. Either run in an environment with OffscreenCanvas or HTMLCanvasElement, or supply a custom VideoSample transformer using registerVideoSampleTransformer().");
      e = document.createElement("canvas"), e.width = i14, e.height = t;
    }
    let r = e.getContext("2d", { alpha: true, willReadFrequently: false });
    if (!r) throw new Error("The '2d' canvas context is required to transform VideoSamples. Register a custom transformer using registerVideoSampleTransformer to work around this limitation.");
    return ga.length >= Ch && ga.splice(ai(ga, (n) => n.age), 1), ga.push({ canvas: e, context: r, age: wm++ }), { canvas: e, context: r, isNew: true };
  };
  var Tn = class {
    constructor(t) {
      if (t !== void 0) {
        if (!t || typeof t != "object") throw new TypeError("init.colorSpace, when provided, must be an object.");
        let e = Object.keys(vt);
        if (t.primaries != null && !e.includes(t.primaries)) throw new TypeError(`init.colorSpace.primaries, when provided, must be one of ${e.join(", ")}.`);
        let r = Object.keys(_t);
        if (t.transfer != null && !r.includes(t.transfer)) throw new TypeError(`init.colorSpace.transfer, when provided, must be one of ${r.join(", ")}.`);
        let n = Object.keys(Rt);
        if (t.matrix != null && !n.includes(t.matrix)) throw new TypeError(`init.colorSpace.matrix, when provided, must be one of ${n.join(", ")}.`);
        if (t.fullRange != null && typeof t.fullRange != "boolean") throw new TypeError("init.colorSpace.fullRange, when provided, must be a boolean.");
      }
      this.primaries = t?.primaries ?? null, this.transfer = t?.transfer ?? null, this.matrix = t?.matrix ?? null, this.fullRange = t?.fullRange ?? null;
    }
    toJSON() {
      return { primaries: this.primaries, transfer: this.transfer, matrix: this.matrix, fullRange: this.fullRange };
    }
  };
  var ba = (i14) => typeof VideoFrame < "u" && i14 instanceof VideoFrame;
  var wn = (i14, t, e) => {
    let r = Math.min(i14.left, t), n = Math.min(i14.top, e), a = Math.min(i14.width, t - r), s = Math.min(i14.height, e - n);
    return b(a >= 0), b(s >= 0), { left: r, top: n, width: a, height: s };
  };
  var bi = (i14, t) => {
    if (!i14 || typeof i14 != "object") throw new TypeError(t + "crop, when provided, must be an object.");
    if (!Number.isInteger(i14.left) || i14.left < 0) throw new TypeError(t + "crop.left must be a non-negative integer.");
    if (!Number.isInteger(i14.top) || i14.top < 0) throw new TypeError(t + "crop.top must be a non-negative integer.");
    if (!Number.isInteger(i14.width) || i14.width < 0) throw new TypeError(t + "crop.width must be a non-negative integer.");
    if (!Number.isInteger(i14.height) || i14.height < 0) throw new TypeError(t + "crop.height must be a non-negative integer.");
  };
  var ml = (i14) => {
    if (Md(i14, "init.visibleRect"), i14.width === 0 || i14.height === 0) throw new TypeError("init.visibleRect must not be empty.");
  };
  var Am = (i14) => {
    if (!i14 || typeof i14 != "object") throw new TypeError("options must be an object.");
    if (i14.colorSpace !== void 0 && !["display-p3", "srgb"].includes(i14.colorSpace)) throw new TypeError("options.colorSpace, when provided, must be 'display-p3' or 'srgb'.");
    if (i14.format !== void 0 && typeof i14.format != "string") throw new TypeError("options.format, when provided, must be a string.");
    if (i14.layout !== void 0) {
      if (!Array.isArray(i14.layout)) throw new TypeError("options.layout, when provided, must be an array.");
      for (let t of i14.layout) {
        if (!t || typeof t != "object") throw new TypeError("Each entry in options.layout must be an object.");
        if (!Number.isInteger(t.offset) || t.offset < 0) throw new TypeError("plane.offset must be a non-negative integer.");
        if (!Number.isInteger(t.stride) || t.stride < 0) throw new TypeError("plane.stride must be a non-negative integer.");
      }
    }
    if (i14.rect !== void 0) {
      if (!i14.rect || typeof i14.rect != "object") throw new TypeError("options.rect, when provided, must be an object.");
      if (i14.rect.x !== void 0 && (!Number.isInteger(i14.rect.x) || i14.rect.x < 0)) throw new TypeError("options.rect.x, when provided, must be a non-negative integer.");
      if (i14.rect.y !== void 0 && (!Number.isInteger(i14.rect.y) || i14.rect.y < 0)) throw new TypeError("options.rect.y, when provided, must be a non-negative integer.");
      if (i14.rect.width !== void 0 && (!Number.isInteger(i14.rect.width) || i14.rect.width < 0)) throw new TypeError("options.rect.width, when provided, must be a non-negative integer.");
      if (i14.rect.height !== void 0 && (!Number.isInteger(i14.rect.height) || i14.rect.height < 0)) throw new TypeError("options.rect.height, when provided, must be a non-negative integer.");
    }
  };
  var Ph = (i14, t, e) => {
    let r = Ta(i14), n = [], a = 0;
    for (let s of r) {
      let o = Math.ceil(t / s.widthDivisor), c = Math.ceil(e / s.heightDivisor), l = o * s.sampleBytes, u = l * c;
      n.push({ offset: a, stride: l }), a += u;
    }
    return n;
  };
  var Ta = (i14) => {
    let t = (e, r, n, a, s) => {
      let o = [{ sampleBytes: e, widthDivisor: 1, heightDivisor: 1 }, { sampleBytes: r, widthDivisor: n, heightDivisor: a }, { sampleBytes: r, widthDivisor: n, heightDivisor: a }];
      return s && o.push({ sampleBytes: e, widthDivisor: 1, heightDivisor: 1 }), o;
    };
    switch (i14) {
      case "I420":
        return t(1, 1, 2, 2, false);
      case "I420P10":
      case "I420P12":
        return t(2, 2, 2, 2, false);
      case "I420A":
        return t(1, 1, 2, 2, true);
      case "I420AP10":
      case "I420AP12":
        return t(2, 2, 2, 2, true);
      case "I422":
        return t(1, 1, 2, 1, false);
      case "I422P10":
      case "I422P12":
        return t(2, 2, 2, 1, false);
      case "I422A":
        return t(1, 1, 2, 1, true);
      case "I422AP10":
      case "I422AP12":
        return t(2, 2, 2, 1, true);
      case "I444":
        return t(1, 1, 1, 1, false);
      case "I444P10":
      case "I444P12":
        return t(2, 2, 1, 1, false);
      case "I444A":
        return t(1, 1, 1, 1, true);
      case "I444AP10":
      case "I444AP12":
        return t(2, 2, 1, 1, true);
      case "NV12":
        return [{ sampleBytes: 1, widthDivisor: 1, heightDivisor: 1 }, { sampleBytes: 2, widthDivisor: 2, heightDivisor: 2 }];
      case "RGBA":
      case "RGBX":
      case "BGRA":
      case "BGRX":
        return [{ sampleBytes: 4, widthDivisor: 1, heightDivisor: 1 }];
      default:
        Z(i14), b(false);
    }
  };
  var xm = (i14, t) => {
    let e = { x: i14.visibleRect.left, y: i14.visibleRect.top, width: i14.visibleRect.width, height: i14.visibleRect.height }, r = t.rect, n = Eh(e, r, i14.visibleRect.left + i14.visibleRect.width, i14.visibleRect.top + i14.visibleRect.height, i14.format), a = t.layout, s;
    if (!t.format || t.format === i14.format) s = i14.format;
    else if (["RGBA", "RGBX", "BGRA", "BGRX"].includes(t.format)) s = t.format;
    else throw new Error("NotSupportedError: Invalid destination format.");
    return vh(n, s, a);
  };
  var Eh = (i14, t, e, r, n) => {
    let a = { ...i14 };
    if (t !== void 0) {
      if (!t.width || !t.height) throw new TypeError("visibleRect dimensions cannot be zero.");
      if ((t.x || 0) + (t.width || 0) > e) throw new TypeError("visibleRect exceeds codedWidth.");
      if ((t.y || 0) + (t.height || 0) > r) throw new TypeError("visibleRect exceeds codedHeight.");
      a.x = t.x || 0, a.y = t.y || 0, a.width = t.width || 0, a.height = t.height || 0;
    }
    if (!Ih(n, a)) throw new TypeError("visibleRect alignment is invalid for the format.");
    return a;
  };
  var Ih = (i14, t) => {
    if (i14 === null) return true;
    let e = Ta(i14);
    for (let r = 0; r < e.length; r++) {
      let n = e[r], a = n.widthDivisor, s = n.heightDivisor;
      if ((t.x || 0) % a !== 0 || (t.y || 0) % s !== 0) return false;
    }
    return true;
  };
  var vh = (i14, t, e) => {
    let r = Ta(t), n = r.length;
    if (e !== void 0 && e.length !== n) throw new TypeError(`Layout must have ${n} planes.`);
    let a = 0, s = [], o = [];
    for (let c = 0; c < n; c++) {
      let l = r[c], u = l.sampleBytes, d = l.widthDivisor, m = l.heightDivisor, f = { destinationOffset: 0, destinationStride: 0, sourceTop: 0, sourceHeight: 0, sourceLeftBytes: 0, sourceWidthBytes: 0 };
      if (f.sourceTop = Math.ceil(Math.trunc(i14.y || 0) / m), f.sourceHeight = Math.ceil(Math.trunc(i14.height || 0) / m), f.sourceLeftBytes = Math.floor(Math.trunc(i14.x || 0) / d) * u, f.sourceWidthBytes = Math.ceil(Math.trunc(i14.width || 0) / d) * u, e !== void 0) {
        let h = e[c];
        if (h.stride < f.sourceWidthBytes) throw new TypeError(`Stride for plane ${c} is too small.`);
        f.destinationOffset = h.offset, f.destinationStride = h.stride;
      } else f.destinationOffset = a, f.destinationStride = f.sourceWidthBytes;
      let g = f.destinationStride * f.sourceHeight + f.destinationOffset;
      if (g > 4294967295) throw new TypeError("Allocation size exceeds limit.");
      o.push(g), a = Math.max(a, g);
      for (let h = 0; h < c; h++) {
        let y = s[h];
        if (!(o[c] <= y.destinationOffset || o[h] <= f.destinationOffset)) throw new TypeError("Planes overlap.");
      }
      s.push(f);
    }
    return { allocationSize: a, computedLayouts: s };
  };
  var Ns = /* @__PURE__ */ new Set(["f32", "f32-planar", "s16", "s16-planar", "s32", "s32-planar", "u8", "u8-planar"]);
  var gi = class {
    constructor() {
      this._referenceCount = 0;
    }
  };
  var ve = class i3 {
    constructor(t) {
      this._closed = false;
      if (ya(t)) {
        if (t.format === null) throw new TypeError("AudioData with null format is not supported.");
        this._data = t, this.format = t.format, this.sampleRate = t.sampleRate, this.numberOfFrames = t.numberOfFrames, this.numberOfChannels = t.numberOfChannels, this.timestamp = t.timestamp / 1e6, this.duration = t.numberOfFrames / t.sampleRate;
      } else if (t instanceof gi) {
        if (this.format = t.getFormat(), !Ns.has(this.format)) throw new TypeError("getFormat() must return an AudioSampleFormat.");
        if (this.sampleRate = t.getSampleRate(), !Number.isInteger(this.sampleRate) || this.sampleRate <= 0) throw new TypeError("getSampleRate() must return a positive integer.");
        if (this.numberOfFrames = t.getNumberOfFrames(), !Number.isInteger(this.numberOfFrames) || this.numberOfFrames < 0) throw new TypeError("getNumberOfFrames() must return a non-negative integer.");
        if (this.numberOfChannels = t.getNumberOfChannels(), !Number.isInteger(this.numberOfChannels) || this.numberOfChannels <= 0) throw new TypeError("getNumberOfChannels() must return a positive integer.");
        if (this.timestamp = t.getTimestamp(), !Number.isFinite(this.timestamp)) throw new TypeError("getTimestamp() must return a finite number.");
        this.duration = this.numberOfFrames / this.sampleRate, this._data = t, t._referenceCount++;
      } else {
        if (!t || typeof t != "object") throw new TypeError("Invalid AudioDataInit: must be an object.");
        if (!Ns.has(t.format)) throw new TypeError("Invalid AudioDataInit: invalid format.");
        if (!Number.isFinite(t.sampleRate) || t.sampleRate <= 0) throw new TypeError("Invalid AudioDataInit: sampleRate must be > 0.");
        if (!Number.isInteger(t.numberOfChannels) || t.numberOfChannels <= 0) throw new TypeError("Invalid AudioDataInit: numberOfChannels must be an integer > 0.");
        if (!Number.isFinite(t?.timestamp)) throw new TypeError("init.timestamp must be a number.");
        let e = t.data.byteLength / (wt(t.format) * t.numberOfChannels);
        if (!Number.isInteger(e)) throw new TypeError("Invalid AudioDataInit: data size is not a multiple of frame size.");
        this.format = t.format, this.sampleRate = t.sampleRate, this.numberOfFrames = e, this.numberOfChannels = t.numberOfChannels, this.timestamp = t.timestamp, this.duration = e / t.sampleRate;
        let r;
        if (t.data instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && t.data instanceof SharedArrayBuffer) r = new Uint8Array(t.data);
        else if (ArrayBuffer.isView(t.data)) r = new Uint8Array(t.data.buffer, t.data.byteOffset, t.data.byteLength);
        else throw new TypeError("Invalid AudioDataInit: data is not a BufferSource.");
        let n = this.numberOfFrames * this.numberOfChannels * wt(this.format);
        if (r.byteLength < n) throw new TypeError("Invalid AudioDataInit: insufficient data size.");
        this._data = t._doNotCopy ? r : r.slice();
      }
      ka?.register(this, { type: "audio", data: this._data }, this);
    }
    get microsecondTimestamp() {
      return Math.trunc(or * this.timestamp);
    }
    get microsecondDuration() {
      return Math.trunc(or * this.duration);
    }
    allocationSize(t) {
      if (!t || typeof t != "object") throw new TypeError("options must be an object.");
      if (!Number.isInteger(t.planeIndex) || t.planeIndex < 0) throw new TypeError("planeIndex must be a non-negative integer.");
      if (t.format !== void 0 && !Ns.has(t.format)) throw new TypeError("Invalid format.");
      if (t.frameOffset !== void 0 && (!Number.isInteger(t.frameOffset) || t.frameOffset < 0)) throw new TypeError("frameOffset must be a non-negative integer.");
      if (t.frameCount !== void 0 && (!Number.isInteger(t.frameCount) || t.frameCount < 0)) throw new TypeError("frameCount must be a non-negative integer.");
      if (this._closed) throw new Error("AudioSample is closed.");
      let e = t.format ?? this.format, r = t.frameOffset ?? 0;
      if (r > 0 && r >= this.numberOfFrames) throw new RangeError("frameOffset out of range");
      let n = t.frameCount !== void 0 ? t.frameCount : this.numberOfFrames - r;
      if (n > this.numberOfFrames - r) throw new RangeError("frameCount out of range");
      let a = wt(e), s = Li(e);
      if (s && t.planeIndex >= this.numberOfChannels) throw new RangeError("planeIndex out of range");
      if (!s && t.planeIndex !== 0) throw new RangeError("planeIndex out of range");
      return (s ? n : n * this.numberOfChannels) * a;
    }
    copyTo(t, e) {
      if (!Rr(t)) throw new TypeError("destination must be an ArrayBuffer or an ArrayBuffer view.");
      if (!e || typeof e != "object") throw new TypeError("options must be an object.");
      if (!Number.isInteger(e.planeIndex) || e.planeIndex < 0) throw new TypeError("planeIndex must be a non-negative integer.");
      if (e.format !== void 0 && !Ns.has(e.format)) throw new TypeError("Invalid format.");
      if (e.frameOffset !== void 0 && (!Number.isInteger(e.frameOffset) || e.frameOffset < 0)) throw new TypeError("frameOffset must be a non-negative integer.");
      if (e.frameCount !== void 0 && (!Number.isInteger(e.frameCount) || e.frameCount < 0)) throw new TypeError("frameCount must be a non-negative integer.");
      if (this._closed) throw new Error("AudioSample is closed.");
      let { format: r, frameCount: n, frameOffset: a } = e, { planeIndex: s } = e, o = this.format, c = r ?? this.format;
      if (!c) throw new Error("Destination format not determined");
      let l = this.numberOfFrames, u = this.numberOfChannels, d = a ?? 0;
      if (d > 0 && d >= l) throw new RangeError("frameOffset out of range");
      let m = n !== void 0 ? n : l - d;
      if (m > l - d) throw new RangeError("frameCount out of range");
      let f = wt(c), p = Li(c);
      if (p && s >= u) throw new RangeError("planeIndex out of range");
      if (!p && s !== 0) throw new RangeError("planeIndex out of range");
      let h = (p ? m : m * u) * f;
      if (t.byteLength < h) throw new RangeError("Destination buffer is too small");
      let y = N(t), k = Pm(c);
      if (ya(this._data)) if (Je() && u > 2 && c !== o) {
        _h(this._data, y, o, c, u, s, d, m);
        return;
      } else try {
        this._data.copyTo(t, { planeIndex: s, frameOffset: d, frameCount: m, format: c });
        return;
      } catch (E) {
        if (c === "f32-planar") throw E;
        o = "f32-planar";
      }
      let T = Cm(o), S = wt(o), w = Li(o), A;
      if (this._data instanceof gi) {
        let E = (I) => {
          let x = this._data.getDataPlane(I);
          if (!(x instanceof Uint8Array)) throw new TypeError("getDataPlane() must return a Uint8Array.");
          let P = l * S * (w ? 1 : u);
          if (x.byteLength !== P) throw new TypeError(`Data plane ${I} has invalid size. Expected exactly ${P} bytes, got ${x.byteLength} bytes.`);
          return x;
        };
        if (w) if (p) A = E(s), s = 0;
        else {
          A = new Uint8Array(l * S * u);
          for (let I = 0; I < u; I++) {
            let x = E(I);
            A.set(x, I * l * S);
          }
        }
        else A = E(0);
      } else if (this._data instanceof Uint8Array) A = this._data;
      else if (b(o === "f32-planar"), p) A = new Uint8Array(this._data.allocationSize({ format: "f32-planar", planeIndex: s })), this._data.copyTo(A, { format: "f32-planar", planeIndex: s }), s = 0;
      else {
        A = new Uint8Array(this._data.allocationSize({ format: "f32-planar", planeIndex: 0 }) * u);
        for (let E = 0; E < u; E++) this._data.copyTo(A.subarray(E * l * S, (E + 1) * l * S), { format: "f32-planar", planeIndex: E });
      }
      let C = N(A);
      for (let E = 0; E < m; E++) if (p) {
        let I = E * f, x;
        w ? x = (s * l + (E + d)) * S : x = ((E + d) * u + s) * S;
        let P = T(C, x);
        k(y, I, P);
      } else for (let I = 0; I < u; I++) {
        let P = (E * u + I) * f, v;
        w ? v = (I * l + (E + d)) * S : v = ((E + d) * u + I) * S;
        let _ = T(C, v);
        k(y, P, _);
      }
    }
    clone() {
      if (this._closed) throw new Error("AudioSample is closed.");
      if (this._data instanceof gi) {
        let t = new i3(this._data);
        return t.setTimestamp(this.timestamp), t;
      } else if (ya(this._data)) {
        let t = new i3(this._data.clone());
        return t.setTimestamp(this.timestamp), t;
      } else return new i3({ format: this.format, sampleRate: this.sampleRate, numberOfFrames: this.numberOfFrames, numberOfChannels: this.numberOfChannels, timestamp: this.timestamp, data: this._data, _doNotCopy: true });
    }
    trim(t, e = this.numberOfFrames) {
      if (!Number.isInteger(t) || t < 0) throw new TypeError("startFrame must be a non-negative integer.");
      if (!Number.isInteger(e) || e < 0) throw new TypeError("endFrame must be a non-negative integer.");
      if (t > this.numberOfFrames) throw new RangeError("startFrame out of range.");
      if (e > this.numberOfFrames) throw new RangeError("endFrame out of range.");
      if (e < t) throw new RangeError("endFrame must not be less than startFrame.");
      if (this._closed) throw new Error("AudioSample is closed.");
      let r = e - t, n = wt(this.format), a;
      if (Li(this.format)) {
        let s = r * n;
        if (a = new Uint8Array(s * this.numberOfChannels), r > 0) for (let o = 0; o < this.numberOfChannels; o++) this.copyTo(a.subarray(o * s, (o + 1) * s), { planeIndex: o, format: this.format, frameOffset: t, frameCount: r });
      } else a = new Uint8Array(r * this.numberOfChannels * n), r > 0 && this.copyTo(a, { planeIndex: 0, format: this.format, frameOffset: t, frameCount: r });
      return new i3({ data: a, format: this.format, sampleRate: this.sampleRate, numberOfChannels: this.numberOfChannels, timestamp: this.timestamp + t / this.sampleRate, _doNotCopy: true });
    }
    close() {
      this._closed || (ka?.unregister(this), this._data instanceof gi ? (this._data._referenceCount--, this._data._referenceCount === 0 && this._data.close()) : ya(this._data) ? this._data.close() : this._data = new Uint8Array(0), this._closed = true);
    }
    toAudioData() {
      if (this._closed) throw new Error("AudioSample is closed.");
      return this._data instanceof gi ? this._createAudioDataFromData() : ya(this._data) ? this._data.timestamp === this.microsecondTimestamp ? this._data.clone() : this._createAudioDataFromData() : new AudioData({ format: this.format, sampleRate: this.sampleRate, numberOfFrames: this.numberOfFrames, numberOfChannels: this.numberOfChannels, timestamp: this.microsecondTimestamp, data: this._data.buffer instanceof ArrayBuffer ? this._data : this._data.slice() });
    }
    _createAudioDataFromData() {
      if (Li(this.format)) {
        let t = this.allocationSize({ planeIndex: 0, format: this.format }), e = new ArrayBuffer(t * this.numberOfChannels);
        for (let r = 0; r < this.numberOfChannels; r++) this.copyTo(new Uint8Array(e, r * t, t), { planeIndex: r, format: this.format });
        return new AudioData({ format: this.format, sampleRate: this.sampleRate, numberOfFrames: this.numberOfFrames, numberOfChannels: this.numberOfChannels, timestamp: this.microsecondTimestamp, data: e });
      } else {
        let t = new ArrayBuffer(this.allocationSize({ planeIndex: 0, format: this.format }));
        return this.copyTo(t, { planeIndex: 0, format: this.format }), new AudioData({ format: this.format, sampleRate: this.sampleRate, numberOfFrames: this.numberOfFrames, numberOfChannels: this.numberOfChannels, timestamp: this.microsecondTimestamp, data: t });
      }
    }
    toAudioBuffer() {
      if (this._closed) throw new Error("AudioSample is closed.");
      let t = new AudioBuffer({ numberOfChannels: this.numberOfChannels, length: this.numberOfFrames, sampleRate: this.sampleRate }), e = new Float32Array(this.allocationSize({ planeIndex: 0, format: "f32-planar" }) / 4);
      for (let r = 0; r < this.numberOfChannels; r++) this.copyTo(e, { planeIndex: r, format: "f32-planar" }), t.copyToChannel(e, r);
      return t;
    }
    setTimestamp(t) {
      if (!Number.isFinite(t)) throw new TypeError("newTimestamp must be a number.");
      this.timestamp = t;
    }
    [Symbol.dispose]() {
      this.close();
    }
    static *_fromAudioBuffer(t, e) {
      if (!(t instanceof AudioBuffer)) throw new TypeError("audioBuffer must be an AudioBuffer.");
      let r = 48e3 * 5, n = t.numberOfChannels, a = t.sampleRate, s = t.length, o = Math.floor(r / n), c = 0, l = s;
      for (; l > 0; ) {
        let u = Math.min(o, l), d = new Float32Array(n * u);
        for (let m = 0; m < n; m++) t.copyFromChannel(d.subarray(m * u, (m + 1) * u), m, c);
        yield new i3({ format: "f32-planar", sampleRate: a, numberOfFrames: u, numberOfChannels: n, timestamp: e + c / a, data: d, _doNotCopy: true }), c += u, l -= u;
      }
    }
    static fromAudioBuffer(t, e) {
      if (!(t instanceof AudioBuffer)) throw new TypeError("audioBuffer must be an AudioBuffer.");
      let r = 48e3 * 5, n = t.numberOfChannels, a = t.sampleRate, s = t.length, o = Math.floor(r / n), c = 0, l = s, u = [];
      for (; l > 0; ) {
        let d = Math.min(o, l), m = new Float32Array(n * d);
        for (let p = 0; p < n; p++) t.copyFromChannel(m.subarray(p * d, (p + 1) * d), p, c);
        let f = new i3({ format: "f32-planar", sampleRate: a, numberOfFrames: d, numberOfChannels: n, timestamp: e + c / a, data: m, _doNotCopy: true });
        u.push(f), c += d, l -= d;
      }
      return u;
    }
  };
  var wt = (i14) => {
    switch (i14) {
      case "u8":
      case "u8-planar":
        return 1;
      case "s16":
      case "s16-planar":
        return 2;
      case "s32":
      case "s32-planar":
        return 4;
      case "f32":
      case "f32-planar":
        return 4;
      default:
        throw new Error("Unknown AudioSampleFormat");
    }
  };
  var Li = (i14) => {
    switch (i14) {
      case "u8-planar":
      case "s16-planar":
      case "s32-planar":
      case "f32-planar":
        return true;
      default:
        return false;
    }
  };
  var Cm = (i14) => {
    switch (i14) {
      case "u8":
      case "u8-planar":
        return (t, e) => (t.getUint8(e) - 128) / 128;
      case "s16":
      case "s16-planar":
        return (t, e) => t.getInt16(e, true) / 32768;
      case "s32":
      case "s32-planar":
        return (t, e) => t.getInt32(e, true) / 2147483648;
      case "f32":
      case "f32-planar":
        return (t, e) => t.getFloat32(e, true);
    }
  };
  var Pm = (i14) => {
    switch (i14) {
      case "u8":
      case "u8-planar":
        return (t, e, r) => t.setUint8(e, ne(Math.round(r * 128) + 128, 0, 255));
      case "s16":
      case "s16-planar":
        return (t, e, r) => t.setInt16(e, ne(Math.round(r * 32768), -32768, 32767), true);
      case "s32":
      case "s32-planar":
        return (t, e, r) => t.setInt32(e, ne(Math.round(r * 2147483648), -2147483648, 2147483647), true);
      case "f32":
      case "f32-planar":
        return (t, e, r) => t.setFloat32(e, r, true);
    }
  };
  var ya = (i14) => typeof AudioData < "u" && i14 instanceof AudioData;
  var Em = (i14) => {
    switch (i14) {
      case "u8-planar":
        return "u8";
      case "s16-planar":
        return "s16";
      case "s32-planar":
        return "s32";
      case "f32-planar":
        return "f32";
      default:
        return i14;
    }
  };
  var _h = (i14, t, e, r, n, a, s, o) => {
    let c = Cm(e), l = Pm(r), u = wt(e), d = wt(r), m = Li(e);
    if (Li(r)) if (m) {
      let p = new ArrayBuffer(o * u), g = N(p);
      i14.copyTo(p, { planeIndex: a, frameOffset: s, frameCount: o, format: e });
      for (let h = 0; h < o; h++) {
        let y = h * u, k = h * d, T = c(g, y);
        l(t, k, T);
      }
    } else {
      let p = new ArrayBuffer(o * n * u), g = N(p);
      i14.copyTo(p, { planeIndex: 0, frameOffset: s, frameCount: o, format: e });
      for (let h = 0; h < o; h++) {
        let y = (h * n + a) * u, k = h * d, T = c(g, y);
        l(t, k, T);
      }
    }
    else if (m) {
      let p = o * u, g = new ArrayBuffer(p), h = N(g);
      for (let y = 0; y < n; y++) {
        i14.copyTo(g, { planeIndex: y, frameOffset: s, frameCount: o, format: e });
        for (let k = 0; k < o; k++) {
          let T = k * u, S = (k * n + y) * d, w = c(h, T);
          l(t, S, w);
        }
      }
    } else {
      let p = new ArrayBuffer(o * n * u), g = N(p);
      i14.copyTo(p, { planeIndex: 0, frameOffset: s, frameCount: o, format: e });
      for (let h = 0; h < o; h++) for (let y = 0; y < n; y++) {
        let k = h * n + y, T = k * u, S = k * d, w = c(g, T);
        l(t, S, w);
      }
    }
  };
  var Im = (i14, t) => {
    let e = i14.allocationSize({ format: t, planeIndex: 0 }), r = new ArrayBuffer(e);
    return i14.copyTo(r, { format: t, planeIndex: 0 }), new ve({ data: r, format: t, numberOfChannels: i14.numberOfChannels, sampleRate: i14.sampleRate, timestamp: i14.timestamp, duration: i14.duration, _doNotCopy: true });
  };
  var Hs = /* @__PURE__ */ new Map();
  var Ws = /* @__PURE__ */ new Map();
  var qs = (i14) => {
    if (!i14 || typeof i14 != "object") throw new TypeError("Encoding config must be an object.");
    if (!ue.includes(i14.codec)) throw new TypeError(`Invalid video codec '${i14.codec}'. Must be one of: ${ue.join(", ")}.`);
    let t = i14.bitrate;
    if (i14.quality === void 0 && t === void 0) throw new TypeError("config.quality must be provided.");
    if (i14.quality !== void 0 && t !== void 0) throw new TypeError("config.quality and config.bitrate cannot both be provided.");
    if (i14.quality !== void 0 && !(i14.quality instanceof de)) throw new TypeError("config.quality, when provided, must be a Quality.");
    if (t !== void 0 && !(t instanceof de) && (!Number.isInteger(t) || t <= 0)) throw new TypeError("config.bitrate, when provided, must be a positive integer or a quality.");
    if (i14.keyFrameInterval !== void 0 && (!Number.isFinite(i14.keyFrameInterval) || i14.keyFrameInterval < 0)) throw new TypeError("config.keyFrameInterval, when provided, must be a non-negative number.");
    if (i14.sizeChangeBehavior !== void 0 && !["deny", "passThrough", "fill", "contain", "cover"].includes(i14.sizeChangeBehavior)) throw new TypeError("config.sizeChangeBehavior, when provided, must be 'deny', 'passThrough', 'fill', 'contain' or 'cover'.");
    if (i14.transform !== void 0) {
      if (typeof i14.transform != "object" || !i14.transform) throw new TypeError("config.transform, when provided, must be an object.");
      if (i14.transform.width !== void 0 && (!Number.isInteger(i14.transform.width) || i14.transform.width <= 0)) throw new TypeError("config.transform.width, when provided, must be a positive integer.");
      if (i14.transform.height !== void 0 && (!Number.isInteger(i14.transform.height) || i14.transform.height <= 0)) throw new TypeError("config.transform.height, when provided, must be a positive integer.");
      if (i14.transform.fit !== void 0 && !["fill", "contain", "cover"].includes(i14.transform.fit)) throw new TypeError('config.transform.fit, when provided, must be one of "fill", "contain", or "cover".');
      if (i14.transform.width !== void 0 && i14.transform.height !== void 0 && i14.transform.fit === void 0 && !["fill", "contain", "cover"].includes(i14.sizeChangeBehavior)) throw new TypeError("When both config.transform.width and config.transform.height are provided, config.transform.fit must also be provided.");
      if (i14.transform.fit !== void 0 && ["fill", "contain", "cover"].includes(i14.sizeChangeBehavior) && i14.transform.fit !== i14.sizeChangeBehavior) throw new TypeError("config.transform.fit, when provided, cannot differ from config.sizeChangeBehavior when config.sizeChangeBehavior is 'fill', 'contain' or 'cover', as sizeChangeBehavior already determines the fitting algorithm.");
      if (i14.transform.rotate !== void 0 && ![0, 90, 180, 270].includes(i14.transform.rotate)) throw new TypeError("config.transform.rotate, when provided, must be 0, 90, 180 or 270.");
      if (i14.transform.flip !== void 0 && typeof i14.transform.flip != "boolean") throw new TypeError("config.transform.flip, when provided, must be a boolean.");
      if (i14.transform.crop !== void 0 && bi(i14.transform.crop, "config.transform."), i14.transform.alpha !== void 0 && !["keep", "discard"].includes(i14.transform.alpha)) throw new TypeError("config.transform.alpha, when provided, must be 'keep' or 'discard'.");
      if (i14.transform.process !== void 0 && typeof i14.transform.process != "function") throw new TypeError("config.transform.process, when provided, must be a function.");
      if (i14.transform.frameRate !== void 0 && (!Number.isFinite(i14.transform.frameRate) || i14.transform.frameRate <= 0)) throw new TypeError("config.transform.frameRate, when provided, must be a finite positive number.");
      if (i14.transform.force !== void 0 && typeof i14.transform.force != "boolean") throw new TypeError("config.transform.force, when provided, must be a boolean.");
    }
    if (i14.onEncodedPacket !== void 0 && typeof i14.onEncodedPacket != "function") throw new TypeError("config.onEncodedPacket, when provided, must be a function.");
    if (i14.onEncoderConfig !== void 0 && typeof i14.onEncoderConfig != "function") throw new TypeError("config.onEncoderConfig, when provided, must be a function.");
    if (i14.onEncodedSample !== void 0 && typeof i14.onEncodedSample != "function") throw new TypeError("config.onEncodedSample, when provided, must be a function.");
    Rm(i14.codec, i14);
  };
  var Rm = (i14, t) => {
    if (!t || typeof t != "object") throw new TypeError("Encoding options must be an object.");
    if (t.alpha !== void 0 && !["discard", "keep"].includes(t.alpha)) throw new TypeError("options.alpha, when provided, must be 'discard' or 'keep'.");
    let e = t.bitrateMode;
    if (e !== void 0 && !["constant", "variable"].includes(e)) throw new TypeError("bitrateMode, when provided, must be 'constant' or 'variable'.");
    if (t.latencyMode !== void 0 && !["quality", "realtime"].includes(t.latencyMode)) throw new TypeError("latencyMode, when provided, must be 'quality' or 'realtime'.");
    if (t.fullCodecString !== void 0 && typeof t.fullCodecString != "string") throw new TypeError("fullCodecString, when provided, must be a string.");
    if (t.fullCodecString !== void 0 && at(t.fullCodecString) !== i14) throw new TypeError(`fullCodecString, when provided, must be a string that matches the specified codec (${i14}).`);
    if (t.hardwareAcceleration !== void 0 && !["no-preference", "prefer-hardware", "prefer-software"].includes(t.hardwareAcceleration)) throw new TypeError("hardwareAcceleration, when provided, must be 'no-preference', 'prefer-hardware' or 'prefer-software'.");
    if (t.scalabilityMode !== void 0 && typeof t.scalabilityMode != "string") throw new TypeError("scalabilityMode, when provided, must be a string.");
    if (t.contentHint !== void 0 && typeof t.contentHint != "string") throw new TypeError("contentHint, when provided, must be a string.");
  };
  var hl = (i14) => {
    let t = i14.bitrateMode, e = i14.quality._toVideoRateControl(i14.codec, i14.width, i14.height, t), r = (a, s, o) => ({ codec: i14.fullCodecString ?? Us(i14.codec, i14.width, i14.height, o, i14.alpha === "keep"), width: i14.width, height: i14.height, displayWidth: i14.squarePixelWidth, displayHeight: i14.squarePixelHeight, bitrate: a, bitrateMode: s, alpha: i14.alpha ?? "discard", framerate: i14.framerate, latencyMode: i14.latencyMode, hardwareAcceleration: i14.hardwareAcceleration, scalabilityMode: i14.scalabilityMode, contentHint: i14.contentHint, ...Om(i14.codec) }), n = [];
    return e.quantizer !== null && n.push({ config: r(void 0, "quantizer", e.bitrate), quantizer: e.quantizer }), e.bitrateMode !== "quantizer" && n.push({ config: r(e.bitrate, e.bitrateMode, e.bitrate), quantizer: null }), b(n.length > 0), n;
  };
  var Ks = (i14) => {
    if (!i14 || typeof i14 != "object") throw new TypeError("Encoding config must be an object.");
    if (!he.includes(i14.codec)) throw new TypeError(`Invalid audio codec '${i14.codec}'. Must be one of: ${he.join(", ")}.`);
    let t = i14.bitrate;
    if (i14.quality === void 0 && t === void 0 && !(oe.includes(i14.codec) || i14.codec === "flac" || i14.codec === "truehd")) throw new TypeError("config.quality must be provided for compressed audio codecs.");
    if (i14.quality !== void 0 && t !== void 0) throw new TypeError("config.quality and config.bitrate cannot both be provided.");
    if (i14.quality !== void 0 && !(i14.quality instanceof de)) throw new TypeError("config.quality, when provided, must be a Quality.");
    if (t !== void 0 && !(t instanceof de) && (!Number.isInteger(t) || t <= 0)) throw new TypeError("config.bitrate, when provided, must be a positive integer or a quality.");
    if (i14.transform !== void 0) {
      if (typeof i14.transform != "object" || !i14.transform) throw new TypeError("config.transform, when provided, must be an object.");
      if (i14.transform.numberOfChannels !== void 0 && (!Number.isInteger(i14.transform.numberOfChannels) || i14.transform.numberOfChannels <= 0)) throw new TypeError("config.transform.numberOfChannels, when provided, must be a positive integer.");
      if (i14.transform.sampleRate !== void 0 && (!Number.isInteger(i14.transform.sampleRate) || i14.transform.sampleRate <= 0)) throw new TypeError("config.transform.sampleRate, when provided, must be a positive integer.");
      if (i14.transform.sampleFormat !== void 0 && !["u8", "s16", "s32", "f32"].includes(i14.transform.sampleFormat)) throw new TypeError("config.transform.sampleFormat, when provided, must be one of: u8, s16, s32, f32.");
      if (i14.transform.process !== void 0 && typeof i14.transform.process != "function") throw new TypeError("config.transform.process, when provided, must be a function.");
    }
    if (i14.onEncodedPacket !== void 0 && typeof i14.onEncodedPacket != "function") throw new TypeError("config.onEncodedPacket, when provided, must be a function.");
    if (i14.onEncoderConfig !== void 0 && typeof i14.onEncoderConfig != "function") throw new TypeError("config.onEncoderConfig, when provided, must be a function.");
    if (i14.onEncodedSample !== void 0 && typeof i14.onEncodedSample != "function") throw new TypeError("config.onEncodedSample, when provided, must be a function.");
    Mm(i14.codec, i14);
  };
  var Mm = (i14, t) => {
    if (!t || typeof t != "object") throw new TypeError("Encoding options must be an object.");
    let e = t.bitrateMode;
    if (e !== void 0 && !["constant", "variable"].includes(e)) throw new TypeError("bitrateMode, when provided, must be 'constant' or 'variable'.");
    if (t.fullCodecString !== void 0 && typeof t.fullCodecString != "string") throw new TypeError("fullCodecString, when provided, must be a string.");
    if (t.fullCodecString !== void 0 && at(t.fullCodecString) !== i14) throw new TypeError(`fullCodecString, when provided, must be a string that matches the specified codec (${i14}).`);
  };
  var gl = (i14) => {
    let t = i14.bitrateMode;
    return { codec: i14.fullCodecString ?? zs(i14.codec), numberOfChannels: i14.numberOfChannels, sampleRate: i14.sampleRate, bitrate: i14.quality?._toAudioBitrate(i14.codec, i14.numberOfChannels), bitrateMode: i14.quality?._bitrateMode ?? t, ...Xs(i14.codec) };
  };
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
  var pl = (i14) => 0.3 * Math.exp(2.5538 * i14);
  var _m = (i14, t, e, r) => {
    let n = t * e, a = 1920 * 1080, s = 3e6, o = Math.pow(n / a, 0.95), c = s * o, l = { avc: 1, hevc: 0.6, vp9: 0.6, av1: 0.4, vp8: 1.2, prores: 22e7 / s }, d = c * l[i14] * r;
    return Math.ceil(d / 1e3) * 1e3;
  };
  var bl = (i14, t) => {
    if (i14 === "avc") return { avc: { quantizer: t } };
    if (i14 === "hevc") return { hevc: { quantizer: t } };
    if (i14 === "vp9") return { vp9: { quantizer: t } };
    if (i14 === "av1") return { av1: { quantizer: t } };
    b(false);
  };
  var Mh = new de("very-low");
  var Fh = new de("low");
  var Bh = new de("medium");
  var Oh = new de("high");
  var Dh = new de("very-high");
  var Gs = async (i14, t = {}) => {
    let { width: e = 1280, height: r = 720, quality: n, bitrate: a, frameRate: s, ...o } = t;
    if (!ue.includes(i14)) return false;
    if (!Number.isInteger(e) || e <= 0) throw new TypeError("width must be a positive integer.");
    if (!Number.isInteger(r) || r <= 0) throw new TypeError("height must be a positive integer.");
    if (n !== void 0 && !(n instanceof de)) throw new TypeError("quality, when provided, must be a Quality.");
    if (n !== void 0 && a !== void 0) throw new TypeError("quality and bitrate cannot both be provided.");
    if (a !== void 0 && !(a instanceof de) && (!Number.isInteger(a) || a <= 0)) throw new TypeError("bitrate must be a positive integer or a quality.");
    if (s !== void 0 && (!Number.isFinite(s) || s <= 0)) throw new TypeError("frameRate, when provided, must be a finite positive number.");
    Rm(i14, o);
    let c = yi(n, a) ?? new de("medium"), l;
    try {
      l = hl({ codec: i14, width: e, height: r, quality: c, framerate: s, ...o, alpha: "discard" });
    } catch {
      return false;
    }
    let u = JSON.stringify(l), d = Hs.get(u);
    if (d) return d;
    let m = (async () => {
      for (let { config: p } of l) if (Sn.some((g) => g.supports(i14, p))) return true;
      if (typeof VideoEncoder > "u" || (e % 2 === 1 || r % 2 === 1) && (i14 === "avc" || i14 === "hevc")) return false;
      for (let { config: p, quantizer: g } of l) {
        try {
          if (!(await VideoEncoder.isConfigSupported(p)).supported) continue;
        } catch {
          continue;
        }
        if (!Wt() || await new Promise(async (y) => {
          let k = new VideoEncoder({ output: () => {
          }, error: () => y(false) });
          try {
            k.configure(p);
            let T = new Uint8Array(e * r * 4), S = new VideoFrame(T, { format: "RGBA", codedWidth: e, codedHeight: r, timestamp: 0 });
            k.encode(S, g !== null ? bl(i14, g) : void 0), S.close(), await k.flush(), y(true);
          } catch {
            y(false);
          } finally {
            k.state !== "closed" && k.close();
          }
        })) return true;
      }
      return false;
    })();
    return Hs.set(u, m), m;
  };
  var Qs = async (i14, t = {}) => {
    let { numberOfChannels: e = 2, sampleRate: r = 48e3, quality: n, bitrate: a, ...s } = t;
    if (!he.includes(i14)) return false;
    if (!Number.isInteger(e) || e <= 0) throw new TypeError("numberOfChannels must be a positive integer.");
    if (!Number.isInteger(r) || r <= 0) throw new TypeError("sampleRate must be a positive integer.");
    if (n !== void 0 && !(n instanceof de)) throw new TypeError("quality, when provided, must be a Quality.");
    if (n !== void 0 && a !== void 0) throw new TypeError("quality and bitrate cannot both be provided.");
    if (a !== void 0 && !(a instanceof de) && (!Number.isInteger(a) || a <= 0)) throw new TypeError("bitrate must be a positive integer.");
    Mm(i14, s);
    let o = yi(n, a) ?? new de("medium"), c = gl({ codec: i14, numberOfChannels: e, sampleRate: r, quality: o, ...s }), l = JSON.stringify(c), u = Ws.get(l);
    if (u) return u;
    let d = (async () => {
      if (An.some((m) => m.supports(i14, c)) || oe.includes(i14)) return true;
      if (typeof AudioEncoder > "u") return false;
      try {
        return (await AudioEncoder.isConfigSupported(c)).supported === true;
      } catch {
        return false;
      }
    })();
    return Ws.set(l, d), d;
  };
  var yi = (i14, t) => {
    if (i14 !== void 0) return i14;
    if (t !== void 0) return t instanceof de ? t : new de({ bitrate: t });
  };
  var wa = async (i14 = he, t) => {
    let e = await Promise.all(i14.map((r) => Qs(r, t)));
    return i14.filter((r, n) => e[n]);
  };
  var yl = async (i14, t) => {
    for (let e of i14) if (await Gs(e, t)) return e;
    return null;
  };
  var pi = [];
  var hi = [];
  var Sn = [];
  var An = [];
  var Ae = new Uint8Array(0);
  var ee = class i4 {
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
      return t.copyTo(r), new i4(r, t.type, t.timestamp / 1e6, (t.duration ?? 0) / 1e6, void 0, void 0, e);
    }
    clone(t) {
      if (t !== void 0 && (typeof t != "object" || t === null)) throw new TypeError("options, when provided, must be an object.");
      if (t?.data !== void 0 && !(t.data instanceof Uint8Array)) throw new TypeError("options.data, when provided, must be a Uint8Array.");
      if (t?.type !== void 0 && t.type !== "key" && t.type !== "delta") throw new TypeError('options.type, when provided, must be either "key" or "delta".');
      if (t?.timestamp !== void 0 && !Number.isFinite(t.timestamp)) throw new TypeError("options.timestamp, when provided, must be a number.");
      if (t?.duration !== void 0 && !Number.isFinite(t.duration)) throw new TypeError("options.duration, when provided, must be a number.");
      if (t?.sequenceNumber !== void 0 && !Number.isFinite(t.sequenceNumber)) throw new TypeError("options.sequenceNumber, when provided, must be a number.");
      if (t?.sideData !== void 0 && (typeof t.sideData != "object" || t.sideData === null)) throw new TypeError("options.sideData, when provided, must be an object.");
      return new i4(t?.data ?? this.data, t?.type ?? this.type, t?.timestamp ?? this.timestamp, t?.duration ?? this.duration, t?.sequenceNumber ?? this.sequenceNumber, t?.data?.byteLength ?? this.byteLength, t?.sideData ?? this.sideData);
    }
  };
  var eo = class {
    constructor(t) {
      this.sourceSampleRate = null;
      this.sourceNumberOfChannels = null;
      this.startTime = null;
      this.bufferStartFrame = 0;
      this.maxWrittenFrame = null;
      this.targetSampleRate = t.targetSampleRate, this.targetNumberOfChannels = t.targetNumberOfChannels, this.onSample = t.onSample, this.bufferSizeInFrames = Math.floor(this.targetSampleRate * 5), this.bufferSizeInSamples = this.bufferSizeInFrames * this.targetNumberOfChannels;
    }
    doChannelMixerSetup() {
      b(this.sourceNumberOfChannels !== null);
      let t = this.sourceNumberOfChannels, e = this.targetNumberOfChannels;
      t === 1 && e === 2 ? this.channelMixer = (r, n) => r[n * t] : t === 1 && e === 4 ? this.channelMixer = (r, n, a) => r[n * t] * +(a < 2) : t === 1 && e === 6 ? this.channelMixer = (r, n, a) => r[n * t] * +(a === 2) : t === 2 && e === 1 ? this.channelMixer = (r, n) => {
        let a = n * t;
        return 0.5 * (r[a] + r[a + 1]);
      } : t === 2 && e === 4 ? this.channelMixer = (r, n, a) => a < 2 ? r[n * t + a] : 0 : t === 2 && e === 6 ? this.channelMixer = (r, n, a) => a < 2 ? r[n * t + a] : 0 : t === 4 && e === 1 ? this.channelMixer = (r, n) => {
        let a = n * t;
        return 0.25 * (r[a] + r[a + 1] + r[a + 2] + r[a + 3]);
      } : t === 4 && e === 2 ? this.channelMixer = (r, n, a) => {
        let s = n * t;
        return 0.5 * (r[s + a] + r[s + a + 2]);
      } : t === 4 && e === 6 ? this.channelMixer = (r, n, a) => {
        let s = n * t;
        return a < 2 ? r[s + a] : a === 2 || a === 3 ? 0 : r[s + a - 2];
      } : t === 6 && e === 1 ? this.channelMixer = (r, n) => {
        let a = n * t;
        return Math.SQRT1_2 * (r[a] + r[a + 1]) + r[a + 2] + 0.5 * (r[a + 4] + r[a + 5]);
      } : t === 6 && e === 2 ? this.channelMixer = (r, n, a) => {
        let s = n * t;
        return r[s + a] + Math.SQRT1_2 * (r[s + 2] + r[s + a + 4]);
      } : t === 6 && e === 4 ? this.channelMixer = (r, n, a) => {
        let s = n * t;
        return a < 2 ? r[s + a] + Math.SQRT1_2 * r[s + 2] : r[s + a + 2];
      } : this.channelMixer = (r, n, a) => a < t ? r[n * t + a] : 0;
    }
    ensureTempBufferSize(t) {
      let e = this.tempSourceBuffer.length;
      for (; e < t; ) e *= 2;
      if (e !== this.tempSourceBuffer.length) {
        let r = new Float32Array(e);
        r.set(this.tempSourceBuffer), this.tempSourceBuffer = r;
      }
    }
    async add(t) {
      if (this.sourceSampleRate === null) {
        this.sourceSampleRate = t.sampleRate, this.sourceNumberOfChannels = t.numberOfChannels, this.startTime = t.timestamp;
        let l = Math.ceil(this.targetSampleRate / this.sourceSampleRate);
        this.bufferCapacityInFrames = this.bufferSizeInFrames + l, this.outputBuffer = new Float32Array(this.bufferCapacityInFrames * this.targetNumberOfChannels), this.tempSourceBuffer = new Float32Array(this.sourceSampleRate * this.sourceNumberOfChannels), this.doChannelMixerSetup();
      }
      b(this.startTime !== null);
      let e = t.numberOfFrames * t.numberOfChannels;
      this.ensureTempBufferSize(e);
      let r = t.allocationSize({ planeIndex: 0, format: "f32" }), n = new Float32Array(this.tempSourceBuffer.buffer, 0, r / 4);
      t.copyTo(n, { planeIndex: 0, format: "f32" });
      let a = Math.round((t.timestamp - this.startTime) * this.sourceSampleRate), s = a + t.numberOfFrames, o = Math.floor((a - 1) * this.targetSampleRate / this.sourceSampleRate) + 1, c = Math.ceil(s * this.targetSampleRate / this.sourceSampleRate);
      for (let l = o; l < c; l++) {
        if (l < this.bufferStartFrame) continue;
        for (; l >= this.bufferStartFrame + this.bufferCapacityInFrames; ) await this.finalizeCurrentBuffer(), this.bufferStartFrame += this.bufferSizeInFrames;
        let u = l - this.bufferStartFrame;
        b(u < this.bufferCapacityInFrames);
        let d = l * this.sourceSampleRate / this.targetSampleRate - a, m = Math.floor(d), f = Math.ceil(d), p = d - m;
        for (let g = 0; g < this.targetNumberOfChannels; g++) {
          let h = 0, y = 0;
          m >= 0 && m < t.numberOfFrames && (h = this.channelMixer(n, m, g)), f >= 0 && f < t.numberOfFrames && (y = this.channelMixer(n, f, g));
          let k = h + p * (y - h), T = u * this.targetNumberOfChannels + g;
          this.outputBuffer[T] += k;
        }
        this.maxWrittenFrame === null ? this.maxWrittenFrame = u : this.maxWrittenFrame = Math.max(this.maxWrittenFrame, u);
      }
    }
    async finalizeCurrentBuffer() {
      if (this.maxWrittenFrame === null) return;
      b(this.startTime !== null);
      let t = Math.min(this.maxWrittenFrame + 1, this.bufferSizeInFrames) * this.targetNumberOfChannels, e = new Float32Array(t);
      e.set(this.outputBuffer.subarray(0, t));
      let r = new ve({ format: "f32", sampleRate: this.targetSampleRate, numberOfChannels: this.targetNumberOfChannels, timestamp: this.startTime + this.bufferStartFrame / this.targetSampleRate, data: e, _doNotCopy: true });
      await this.onSample(r), this.outputBuffer.copyWithin(0, this.bufferSizeInSamples), this.outputBuffer.fill(0, this.outputBuffer.length - this.bufferSizeInSamples), this.maxWrittenFrame = this.maxWrittenFrame >= this.bufferSizeInFrames ? this.maxWrittenFrame - this.bufferSizeInFrames : null;
    }
    async finalize() {
      for (; this.maxWrittenFrame !== null; ) await this.finalizeCurrentBuffer(), this.bufferStartFrame += this.bufferSizeInFrames;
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
  var ro = (i14) => {
    let e = (i14.hasVideo ? "video/" : i14.hasAudio ? "audio/" : "application/") + (i14.isQuickTime ? "quicktime" : "mp4");
    if (i14.codecStrings.length > 0) {
      let r = [...new Set(i14.codecStrings)];
      e += `; codecs="${r.join(", ")}"`;
    }
    return e;
  };
  var io = (i14) => {
    if (i14.length < 24) throw new Error("Invalid pssh box: too small.");
    let t = N(i14), e = 0, r = t.getUint8(e);
    e += 1, e += 3;
    let n = ni(i14.subarray(e, e + 16));
    e += 16;
    let a = null;
    if (r > 0) {
      let o = t.getUint32(e);
      if (e += 4, e + 16 * o + 4 > i14.length) throw new Error("Invalid pssh box: key ID count exceeds box size.");
      if (o > 0) {
        a = [];
        for (let c = 0; c < o; c++) a.push(ni(i14.subarray(e, e + 16))), e += 16;
      }
    }
    let s = t.getUint32(e);
    return e += 4, { systemId: n, keyIds: a, data: i14.slice(e, e + s) };
  };
  var no = (i14, t) => {
    if (i14.systemId !== t.systemId || !us(i14.data, t.data)) return false;
    let e = i14.keyIds, r = t.keyIds;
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
    let i14 = new Uint8Array(256), t = new Uint8Array(256), e = new Uint8Array(256);
    for (let a = 0, s = 1; a < 256; a++) e[a] = s, t[s] = a, s = s ^ s << 1 ^ (s & 128 ? 283 : 0);
    let r = (a, s) => a && s ? e[(t[a] + t[s]) % 255] : 0;
    i14[0] = 99;
    for (let a = 1; a < 256; a++) {
      let s = e[255 - t[a]], o = s ^ s << 1 ^ s << 2 ^ s << 3 ^ s << 4;
      o = o >>> 8 ^ o & 255 ^ 99, i14[a] = o;
    }
    for (let a = 0; a < 256; a++) {
      let s = i14[a], o = i14.indexOf(a);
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
  var Um = (i14, t, e) => {
    let r = false, n = false, a = 0, s = 2 ** 16, o = 16, c = new Sa(), l = () => {
      n || (n = true, e());
    };
    return new ReadableStream({ pull: async (u) => {
      try {
        r || (c.init(await t()), r = true);
        let d = s + o, m = i14.requestSliceRange(a, 0, d);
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
  var oo = class i5 extends _e {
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
      if (r.constructor !== i5) throw new Error("Init input must match the input's format.");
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
  var kl = (i14, t) => {
    if (i14.sortedCompositionTimeOffsets) return Qm(i14, t, false);
    {
      let e = j(i14.sampleTimingEntries, t, (n) => n.startDecodeTimestamp);
      if (e === -1) return -1;
      let r = i14.sampleTimingEntries[e];
      return r.delta === 0 ? r.startIndex + r.count - 1 : r.startIndex + Math.min(Math.floor((t - r.startDecodeTimestamp) / r.delta), r.count - 1);
    }
  };
  var Kh = (i14, t) => {
    if (!i14.keySampleIndices) return kl(i14, t);
    if (i14.sortedCompositionTimeOffsets) return Qm(i14, t, true);
    {
      let e = kl(i14, t), r = j(i14.keySampleIndices, e, (n) => n);
      return i14.keySampleIndices[r] ?? -1;
    }
  };
  var Gh = (i14, t) => {
    if (t >= i14.sampleCount) return null;
    let e = j(i14.sampleTimingEntries, t, (h) => h.startIndex), r = i14.sampleTimingEntries[e], a = r.startDecodeTimestamp + (t - r.startIndex) * r.delta, s = j(i14.sampleCompositionTimeOffsets, t, (h) => h.startIndex), o = i14.sampleCompositionTimeOffsets[s];
    o && t - o.startIndex < o.count && (a += o.offset);
    let c = i14.sampleSizes[Math.min(t, i14.sampleSizes.length - 1)], l = j(i14.sampleToChunk, t, (h) => h.startSampleIndex), u = i14.sampleToChunk[l], d = u.startChunkIndex + Math.floor((t - u.startSampleIndex) / u.samplesPerChunk), m = i14.chunkOffsets[d], f = u.startSampleIndex + (d - u.startChunkIndex) * u.samplesPerChunk, p = m;
    i14.sampleSizes.length === 1 ? p += c * (t - f) : p += i14.cumulativeSampleSizes[t] - i14.cumulativeSampleSizes[f];
    let g = r.delta;
    if (i14.sortedCompositionTimeOffsets) {
      let h = Qh(i14, t, a);
      h !== null && (g = h - a);
    }
    return { presentationTimestamp: a, duration: g, sampleOffset: p, sampleSize: c, chunkOffset: m, isKeyFrame: i14.keySampleIndices ? Mr(i14.keySampleIndices, t, (h) => h) !== -1 : true };
  };
  var Qm = (i14, t, e) => {
    let r = i14.sortedCompositionTimeOffsets, n = -1, a = -1 / 0, s = j(r, t, (o) => o.startTimestamp);
    for (let o = s; o >= 0; o--) {
      let c = r[o];
      if (c.maxLastTimestamp < a) break;
      let l = c.lastTimestamp <= t ? c.startIndex + c.count - 1 : jm(i14, c, (d, m) => m > t) - 1;
      if (e) {
        let d = j(i14.keySampleIndices, l, (m) => m);
        l = i14.keySampleIndices[d] ?? -1;
      }
      if (l < c.startIndex) continue;
      let u = Tl(i14, l) + c.offset;
      (u > a || u === a && l > n) && (n = l, a = u);
    }
    return n;
  };
  var Qh = (i14, t, e) => {
    let r = i14.sortedCompositionTimeOffsets, n = j(r, e, (s) => s.startTimestamp), a = r[n + 1]?.startTimestamp ?? null;
    for (let s = n; s >= 0; s--) {
      let o = r[s];
      if (o.maxLastTimestamp < e) break;
      let c = jm(i14, o, (u, d) => d > e || d === e && u > t);
      if (c === o.startIndex + o.count) continue;
      let l = Tl(i14, c) + o.offset;
      (a === null || l < a) && (a = l);
    }
    return a;
  };
  var jm = (i14, t, e) => {
    let r = t.startIndex, n = t.startIndex + t.count;
    for (; r < n; ) {
      let a = Math.floor((r + n) / 2);
      e(a, Tl(i14, a) + t.offset) ? n = a : r = a + 1;
    }
    return r;
  };
  var Tl = (i14, t) => {
    let e = j(i14.sampleTimingEntries, t, (n) => n.startIndex), r = i14.sampleTimingEntries[e];
    return r.startDecodeTimestamp + (t - r.startIndex) * r.delta;
  };
  var jh = (i14, t) => {
    if (!i14.keySampleIndices) return t + 1;
    let e = j(i14.keySampleIndices, t, (r) => r);
    return i14.keySampleIndices[e + 1] ?? -1;
  };
  var ao = (i14, t) => {
    i14.startTimestamp += t, i14.endTimestamp += t, i14.endDecodeTimestamp += t;
    for (let e of i14.samples) e.presentationTimestamp += t;
    for (let e of i14.presentationTimestamps) e.presentationTimestamp += t;
  };
  var Nm = (i14) => [ki(i14), ki(i14), so(i14), ki(i14), ki(i14), so(i14), ki(i14), ki(i14), so(i14)];
  var Lm = (i14, t) => {
    let e = i14.info;
    if (e.type !== "video") return;
    let { num: r, den: n } = t;
    !(r > 0 && n > 0) || r === n || (r > n ? (e.squarePixelWidth = Math.round(e.width * r / n), e.squarePixelHeight = e.height) : (e.squarePixelWidth = e.width, e.squarePixelHeight = Math.round(e.height * n / r)));
  };
  var Hm = (i14, t) => {
    for (; i14.length > 0 && J(i14).startIndex >= t; ) i14.pop();
    let e = J(i14);
    e && (e.count = Math.min(e.count, t - e.startIndex));
  };
  var Wm = (i14, t) => t ? t.encryptionAuxInfo ??= { defaultSampleInfoSize: 0, sampleSizes: null, sampleCount: 0, offset: null, resolved: null } : i14.encryptionAuxInfo ??= { defaultSampleInfoSize: 0, sampleSizes: null, sampleCount: 0, offset: null, resolved: null };
  var Xm = async (i14, t, e) => {
    if (e.resolved) return e.resolved;
    if (e.offset === null || e.sampleCount === 0) throw new Error("Incomplete saiz/saio info; cannot resolve encryption data.");
    let r = 0;
    if (e.defaultSampleInfoSize > 0) r = e.defaultSampleInfoSize * e.sampleCount;
    else {
      b(e.sampleSizes);
      for (let o = 0; o < e.sampleCount; o++) r += e.sampleSizes[o];
    }
    let n = i14.requestSlice(e.offset, r);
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
  var qm = (i14) => i14.defaultConstantIv ? { iv: i14.defaultConstantIv, subsamples: null } : null;
  var Km = async (i14, t, e, r) => {
    b(i14.encryptionInfo);
    let n = i14.encryptionInfo;
    if (n.defaultKid === null) throw new Error("Invalid file: encrypted track is missing its tenc box.");
    let a = n.defaultKid, s, o = i14.demuxer.decryptionKeyCache.get(a);
    if (o) s = await o;
    else {
      if (!i14.demuxer.input._formatOptions.isobmff?.resolveKeyId) throw new Error("Encrypted media samples encountered. To decrypt them, please provide a callback for InputOptions.formatOptions.isobmff.resolveKeyId.");
      let c = (async () => {
        let l = i14.demuxer.psshBoxes;
        if (r) {
          l = [...l, ...r.psshBoxes].filter((d) => d.keyIds === null || d.keyIds.includes(a));
          for (let d = 0; d < l.length - 1; d++) for (let m = d + 1; m < l.length; m++) no(l[d], l[m]) && (l.splice(m, 1), m--);
        }
        let u = await i14.demuxer.input._formatOptions.isobmff.resolveKeyId({ keyId: a, psshBoxes: l });
        if (!(typeof u == "string" && u.length === 32 && hd.test(u) || u instanceof Uint8Array && u.byteLength === 16)) throw new TypeError("resolveKeyId must return a 32-character hex string or a 16-byte Uint8Array containing the decryption key.");
        return u instanceof Uint8Array ? u : gd(u);
      })();
      i14.demuxer.decryptionKeyCache.set(a, c), s = await c;
    }
    return n.scheme === "cenc" || n.scheme === "cens" ? Xh(s, n, t, e) : $h(s, n, t, e);
  };
  var Xh = async (i14, t, e, r) => {
    let n = new Uint8Array(16);
    n.set(e.iv, 0);
    let a = await crypto.subtle.importKey("raw", i14, { name: "AES-CTR" }, false, ["decrypt"]), s = async (p) => {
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
  var $h = (i14, t, e, r) => {
    let n = new Sa();
    n.init({ key: i14, iv: e.iv });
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
  var $m = (i14, t, e, r) => {
    let n = [], a = t !== 0 || e !== 0, s = 0;
    for (let o of i14) {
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
  var Cl = (i14) => {
    if (i14.remainingLength < 1) return null;
    let t = H(i14);
    if (i14.skip(-1), t === 0) return null;
    let e = 1, r = 128;
    for (; (t & r) === 0; ) e++, r >>= 1;
    return i14.remainingLength < e ? null : e;
  };
  var Rn = (i14) => {
    if (i14.remainingLength < 1) return null;
    let t = H(i14);
    if (t === 0) return null;
    let e = 1, r = 128;
    for (; (t & r) === 0; ) e++, r >>= 1;
    if (i14.remainingLength < e - 1) return null;
    let n = t & r - 1;
    for (let a = 1; a < e; a++) n *= 256, n += H(i14);
    return n;
  };
  var X = (i14, t) => {
    if (t > 8) throw new Error("Bad unsigned int size " + t);
    let e = 0;
    for (let r = 0; r < t; r++) e *= 256, e += H(i14);
    return e;
  };
  var Pl = (i14, t) => {
    if (t > 8) throw new Error("Bad unsigned int size " + t);
    let e = 0n;
    for (let r = 0; r < t; r++) e <<= 8n, e += BigInt(H(i14));
    return e;
  };
  var ef = (i14, t) => t === 0 ? 0n : BigInt.asIntN(8 * t, Pl(i14, t));
  var tf = (i14) => {
    let t = Cl(i14);
    return t === null || i14.remainingLength < t ? null : X(i14, t);
  };
  var El = (i14) => {
    let t = i14.filePos, e = Rn(i14);
    if (e === null) return null;
    let r = i14.filePos - t;
    if (e !== 2 ** (7 * r) - 1) return e;
  };
  var Vt = (i14) => {
    b(i14.remainingLength >= st);
    let t = tf(i14);
    if (t === null) return null;
    let e = El(i14);
    return e === null ? null : { id: t, size: e };
  };
  var Si = (i14, t) => {
    let e = U(i14, t), r = "";
    for (let n = 0; n < t && e[n] !== 0; n++) r += String.fromCharCode(e[n]);
    return r;
  };
  var Wi = (i14, t) => {
    let e = U(i14, t), r = 0;
    for (; r < t && e[r] !== 0; ) r += 1;
    return ge.decode(e.subarray(0, r));
  };
  var qi = (i14, t) => {
    if (t === 0) return 0;
    if (t !== 4 && t !== 8) throw new Error("Bad float size " + t);
    return t === 4 ? rf(i14) : fo(i14);
  };
  var ko = async (i14, t, e, r) => {
    let n = new Set(e), a = t;
    for (; r === null || a < r; ) {
      let s = i14.requestSliceRange(a, st, $t);
      if (R(s) && (s = await s), !s) break;
      let o = Vt(s);
      if (!o) break;
      if (n.has(o.id)) return { pos: a, found: true };
      kr(o.size), a = s.filePos + o.size;
    }
    return { pos: r !== null && r > a ? r : a, found: false };
  };
  var Il = async (i14, t, e, r) => {
    let a = new Set(e), s = t;
    for (; s < r; ) {
      let o = i14.requestSliceRange(s, 0, Math.min(65536, r - s));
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
  function kr(i14) {
    if (i14 === void 0) throw new Error("Undefined element size is used in a place where it is not supported.");
  }
  var To = (i14) => {
    let e = (i14.hasVideo ? "video/" : i14.hasAudio ? "audio/" : "application/") + (i14.isWebM ? "webm" : "x-matroska");
    if (i14.codecStrings.length > 0) {
      let r = [...new Set(i14.codecStrings.filter(Boolean))];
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
  var sf = (i14, t) => {
    let e = i14.filePos;
    t.raw ??= {}, t.raw.TAG ??= U(i14, Tr - 3), i14.filePos = e;
    let r = Mn(i14, 30);
    r && (t.title ??= r);
    let n = Mn(i14, 30);
    n && (t.artist ??= n);
    let a = Mn(i14, 30);
    a && (t.album ??= a);
    let s = Mn(i14, 4), o = Number.parseInt(s, 10);
    Number.isInteger(o) && o > 0 && (t.date ??= pn(o));
    let c = U(i14, 30), l;
    if (c[28] === 0 && c[29] !== 0) {
      let d = c[29];
      d > 0 && (t.trackNumber ??= d), i14.skip(-30), l = Mn(i14, 28), i14.skip(2);
    } else i14.skip(-30), l = Mn(i14, 30);
    l && (t.comment ??= l);
    let u = H(i14);
    u < Fn.length && (t.genre ??= Fn[u]);
  };
  var Mn = (i14, t) => {
    let e = U(i14, t), r = Bi(e.indexOf(0), e.length), n = e.subarray(0, r), a = "";
    for (let s = 0; s < n.length; s++) a += String.fromCharCode(n[s]);
    return a.trimEnd();
  };
  var wr = async (i14, t) => {
    let e = t;
    for (; ; ) {
      let r = i14.requestSlice(e, At);
      if (R(r) && (r = await r), !r) return e;
      let n = qr(r);
      if (!n) return e;
      e = r.filePos + n.size;
    }
  };
  var qr = (i14) => {
    let t = i14.filePos, e = ae(i14, 3), r = H(i14), n = H(i14), a = H(i14), s = B(i14);
    if (e !== "ID3" || r === 255 || n === 255 || (s & 2155905152) !== 0) return i14.filePos = t, null;
    let o = ia(s);
    return r === 4 && a & 16 && (o += At), { majorVersion: r, revision: n, flags: a, size: o };
  };
  var xi = (i14, t, e) => {
    if (![2, 3, 4].includes(t.majorVersion)) {
      O._warn(`Unsupported ID3v2 major version: ${t.majorVersion}`);
      return;
    }
    if (t.majorVersion === 2 && t.flags & 64) {
      O._warn("Skipping compressed ID3v2.2 tag");
      return;
    }
    let r = t.majorVersion === 4 && t.flags & 16 ? t.size - At : t.size, n = U(i14, r), a = new Ml(t, n);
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
  var Pa = async (i14, t, e, r) => {
    let n = t;
    for (; ; ) {
      let a = await Ao(i14, n, t + e, r);
      if (!a) return null;
      let { header: s } = a, o = li(s.mpegVersionId, s.channel), c = i14.requestSlice(a.startPos + o, 4);
      if (R(c) && (c = await c), c) {
        let d = B(c);
        if (d === Ur || d === ci) return a;
      }
      let l = a.startPos + s.totalSize;
      if (l === i14.fileSize) return a;
      if (l + Tr === i14.fileSize) {
        let d = i14.requestSlice(l, 3);
        if (R(d) && (d = await d), d && ae(d, 3) === "TAG") return a;
      }
      let u = await Ao(i14, l, l + 4);
      if (u && u.header.channel === s.channel && u.header.sampleRate === s.sampleRate) return a;
      n = a.startPos + 1;
    }
  };
  var Ao = async (i14, t, e, r = null) => {
    let a = t;
    for (; e === null || a < e; ) {
      let s = e !== null ? Math.min(65536, e - a) : 65536, o = i14.requestSliceRange(a, 4, s);
      if (R(o) && (o = await o), !o || o.length < 4) break;
      for (; o.remainingLength >= 4; ) {
        let c = o.filePos, l = B(o), u = i14.fileSize !== null ? i14.fileSize - a : null, d = ur(l, u);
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
  for (let i14 = 0; i14 < 256; i14++) {
    let t = i14 << 24;
    for (let e = 0; e < 8; e++) t = t & 2147483648 ? t << 1 ^ Jh : t << 1;
    of[i14] = t >>> 0 & 4294967295;
  }
  var Ia = (i14, t, e) => {
    let r = 0, n = null;
    if (i14.length > 0) if (t.codec === "vorbis") {
      b(t.vorbisInfo);
      let a = t.vorbisInfo.modeBlockflags.length, o = (1 << Ad(a - 1)) - 1 << 1, c = (i14[0] & o) >> 1;
      if (c >= t.vorbisInfo.modeBlockflags.length) throw new Error("Invalid mode number.");
      let l = e ?? t.vorbisInfo.blocksizes[0], u = t.vorbisInfo.modeBlockflags[c];
      if (n = t.vorbisInfo.blocksizes[u], u === 1) {
        let d = (o | 1) + 1, m = i14[0] & d ? 1 : 0;
        l = t.vorbisInfo.blocksizes[m];
      }
      r = l + n >> 2;
    } else t.codec === "opus" && (r = Ss(i14).durationInSamples);
    return { durationInSamples: r, vorbisBlockSize: n };
  };
  var Po = (i14) => {
    let t = "audio/ogg";
    if (i14.codecStrings.length > 0) {
      let e = [...new Set(i14.codecStrings)];
      t += `; codecs="${e.join(", ")}"`;
    }
    return t;
  };
  var Kr = 27;
  var Gi = 282;
  var Eo = Gi + 255 * 255;
  var On = (i14) => {
    let t = i14.filePos;
    if (Yt(i14) !== Ea) return null;
    i14.skip(1);
    let r = H(i14), n = uf(i14), a = Yt(i14), s = Yt(i14), o = Yt(i14), c = H(i14);
    if (c === 0 || i14.remainingLength < c) return null;
    let l = new Uint8Array(c);
    for (let f = 0; f < c; f++) l[f] = H(i14);
    let u = 27 + c, d = l.reduce((f, p) => f + p, 0), m = u + d;
    return { headerStartPos: t, totalSize: m, dataStartPos: t + u, dataSize: d, headerType: r, granulePosition: n, serialNumber: a, sequenceNumber: s, checksum: o, lacingValues: l };
  };
  var lf = (i14, t, e) => {
    for (; i14.filePos < t - 3; ) {
      let r = Yt(i14), n = r & 255, a = r >>> 8 & 255, s = r >>> 16 & 255, o = r >>> 24 & 255, c = 79;
      if (!(n !== c && a !== c && s !== c && o !== c)) {
        if (i14.skip(-4), r === Ea) {
          if (e === void 0 || i14.filePos + 18 > i14.end) return true;
          i14.skip(14);
          let l = Yt(i14);
          if (i14.skip(-18), l === e) return true;
        }
        i14.skip(1);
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
  var mf = (i14, t, e) => {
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
      let s = Xc(i14, (o) => o.headerStartPos < r.headerStartPos);
      if (!s) return null;
      r = s, n = r.lacingValues.length;
    }
    if (b(n !== -1), n === r.lacingValues.length) {
      let a = i14[i14.indexOf(r) + 1];
      b(a), r = a, n = 0;
    }
    return { page: r, segmentIndex: n };
  };
  var ff = (i14, t, e) => {
    if (e > 0) return { page: t, segmentIndex: e - 1 };
    let r = Xc(i14, (n) => n.headerStartPos < t.headerStartPos);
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
  var _a = async (i14, t, e, r) => {
    let n = (s, o) => s.objectType === o.objectType && s.samplingFrequencyIndex === o.samplingFrequencyIndex && s.channelConfiguration === o.channelConfiguration, a = i14.requestSliceRange(t, rt, e + Xe);
    if (R(a) && (a = await a), !a) return null;
    for (let s = t; s < Math.min(t + e, a.end); s++) {
      if (a.filePos = s, H(a) !== 255) continue;
      a.filePos = s;
      let o = xt(a);
      if (!o || r && !n(o, r)) continue;
      let c = s + o.frameLength;
      if (c === i14.fileSize) return o;
      let l = i14.requestSliceRange(c, rt, Xe);
      R(l) && (l = await l);
      let u = l && xt(l);
      if (u && n(o, u)) return o;
    }
    return null;
  };
  var xt = (i14) => {
    let t = i14.filePos;
    if (i14.remainingLength < rt) return null;
    let e = U(i14, rt), r = new K(e);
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
      if (i14.remainingLength < 2) return null;
      m = me(i14);
    }
    return u < i14.filePos - t ? null : { objectType: o, samplingFrequencyIndex: c, channelConfiguration: l, frameLength: u, numberOfAacFrames: d, crcCheck: m, startPos: t };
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
  var Mo = (i14) => i14 === 0 ? null : i14 === 1 ? 192 : i14 >= 2 && i14 <= 5 ? 144 * 2 ** i14 : i14 === 6 ? "uncommon-u8" : i14 === 7 ? "uncommon-u16" : i14 >= 8 && i14 <= 15 ? 2 ** i14 : null;
  var pf = (i14, t) => {
    switch (i14) {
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
  var Fo = (i14) => {
    let t = 0, e = new K(U(i14, 1));
    for (; e.readBits(1) === 1; ) t++;
    if (t === 0) return e.readBits(7);
    let r = [], n = t - 1, a = new K(U(i14, n)), s = 8 - t - 1;
    for (let c = 0; c < s; c++) r.unshift(e.readBits(1));
    for (let c = 0; c < n; c++) for (let l = 0; l < 8; l++) {
      let u = a.readBits(1);
      l < 2 || r.unshift(u);
    }
    return r.reduce((c, l, u) => c + l * 2 ** u, 0);
  };
  var Bo = (i14, t) => {
    if (t === "uncommon-u16") return me(i14) + 1;
    if (t === "uncommon-u8") return H(i14) + 1;
    if (typeof t == "number") return t;
    Z(t), b(false);
  };
  var hf = (i14, t) => t === "uncommon-u16" ? me(i14) : t === "uncommon-u16-10" ? me(i14) * 10 : t === "uncommon-u8" ? 1e3 * H(i14) : typeof t == "number" ? t : null;
  var gf = (i14) => {
    let e = 0;
    for (let r of i14) {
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
  var Do = (i14) => {
    let t = "video/MP2T", e = [...new Set(i14.filter(Boolean))];
    return e.length > 0 && (t += `; codecs="${e.join(", ")}"`), t;
  };
  var Vo = (i14) => {
    let t = 60 * Ve;
    return { reference: i14 >= Vn - t ? i14 - t - Vn : i14 - t };
  };
  var Uo = (i14, t) => t.reference + $c(i14 - t.reference, Vn);
  var Tf = "PES packet is missing PTS where it was expected. PES packets without PTS are not currently supported. If you think this file should be supported, please report it.";
  var bf = 5;
  var ig = 1212435798;
  var ng = 1212436562;
  var ag = 1146376960;
  var sg = /* @__PURE__ */ new Set([133, 134, 162]);
  var yf = /* @__PURE__ */ new Set();
  var zo = class i6 extends _e {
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
                if (T.constructor !== i6) throw new Error("Init input must match the input's format.");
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
  var Qr = (i14, t, e) => {
    if (t.payload.byteLength < 3) return null;
    let r = new K(t.payload);
    if (r.readBits(24) !== 1) return null;
    let a = r.readBits(8);
    if (r.skipBits(16), a === 188 || a === 190 || a === 191 || a === 240 || a === 241 || a === 255 || a === 242 || a === 248) return null;
    r.skipBits(8);
    let s = r.readBits(2);
    r.skipBits(14);
    let o = null;
    if (s === 2 || s === 3) o = 0, r.skipBits(4), o += r.readBits(3) * (1 << 30), r.skipBits(1), o += r.readBits(15) * 32768, r.skipBits(1), o += r.readBits(15), o = i14.normalizeTimestamp(o);
    else if (e) throw new Error(Tf);
    return { sectionStartPos: t.startPos, pts: o, randomAccessIndicator: t.randomAccessIndicator };
  };
  var No = class i7 {
    constructor(t) {
      this.elementaryStream = t;
      this.packetBuffers = /* @__PURE__ */ new WeakMap();
      this.packetSectionStarts = /* @__PURE__ */ new WeakMap();
    }
    getNumber() {
      let t = this.elementaryStream.demuxer, e = this.elementaryStream.info.type, r = 0;
      for (let n of t.trackBackingEntries) if (n.getType() === e && r++, b(n instanceof i7), n.elementaryStream === this.elementaryStream) break;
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
  var Ll = (i14, t) => {
    let e = i14.referencePesPackets, r = j(e, t.sectionStartPos, (a) => a.sectionStartPos), n = i14.demuxer.minReferencePointByteDistance;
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
  var Lo = (i14) => i14.length === 0 || i14.startsWith("#") && !i14.startsWith("#EXT");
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
  var Ba = async (i14) => {
    let t = await i14.getTracks(), e = [...t.filter((r) => r.type === "video"), ...t.filter((r) => r.type !== "video")];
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
  var xf = (i14, t, e) => (Math.floor(Me(e * i14)) - Math.round(e * t)) / e;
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
  var ou = (i14, t) => i14.path === t.path;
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
  var Ef = typeof FinalizationRegistry < "u" ? new FinalizationRegistry((i14) => {
    i14.cancel().catch(() => {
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
  typeof FinalizationRegistry < "u" && (iu = new FinalizationRegistry((i14) => {
    i14.close();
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
  var vf = (i14, t, e) => {
    let r = new Uint8Array(t - i14);
    for (let n of e) r.set(n.bytes, n.start - i14);
    return { bytes: r, view: N(r), offset: i14 };
  };
  var cu = { none: (i14, t) => ({ start: i14, end: t }), fileSystem: (i14, t) => (i14 = Math.floor((i14 - 65536) / 65536) * 65536, t = Math.ceil((t + 65536) / 65536) * 65536, { start: i14, end: t }), network: (i14, t, e) => {
    i14 = Math.max(0, Math.floor((i14 - 65536) / 65536) * 65536);
    for (let n of e) {
      let s = Math.max((n.startPos + n.targetPos) / 2, n.targetPos - 8388608);
      if (ls(i14, t, s, n.targetPos)) {
        let o = n.targetPos - n.startPos, c = Math.ceil((o + 1) / 8388608) * 8388608, l = 2 ** Math.ceil(Math.log2(o + 1)), u = Math.min(l, c);
        t = Math.max(t, n.startPos + u);
      }
    }
    return t = Math.max(t, i14 + ug), { start: i14, end: t };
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
  var jo = (i14) => {
    let t = i14.get("default");
    if (t === null) return false;
    let e = t.toUpperCase();
    if (e === "YES") return true;
    if (e === "NO") return false;
    throw new Error(`Invalid M3U8 file; #EXT-X-MEDIA DEFAULT attribute must be YES or NO, got "${t}".`);
  };
  var Mf = (i14) => {
    let t = i14.get("autoselect");
    if (t === null) return false;
    let e = t.toUpperCase();
    if (e === "YES") return true;
    if (e === "NO") return false;
    throw new Error(`Invalid M3U8 file; #EXT-X-MEDIA AUTOSELECT attribute must be YES or NO, got "${t}".`);
  };
  var Ff = (i14) => {
    if (i14 === null) return ce;
    let t = i14.split("-")[0];
    return t || ce;
  };
  var Bf = (i14) => {
    if (i14 === null) return null;
    let [t, e] = i14.split("/");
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
  var Nf = (i14, t) => {
    if (!i14 || typeof i14 != "object") throw new TypeError(`${t}, when provided, must be an object.`);
    if (i14.isobmff !== void 0) {
      if (!i14.isobmff || typeof i14.isobmff != "object") throw new TypeError(`${t}.isobmff, when provided, must be an object.`);
      if (i14.isobmff.resolveKeyId !== void 0 && typeof i14.isobmff.resolveKeyId != "function") throw new TypeError(`${t}.isobmff.resolveKeyId, when provided, must be a function.`);
    }
    if (i14.hls !== void 0) {
      if (!i14.hls || typeof i14.hls != "object") throw new TypeError(`${t}.hls, when provided, must be an object.`);
      if (i14.hls.offsetTimestampsByDateTime !== void 0 && typeof i14.hls.offsetTimestampsByDateTime != "boolean") throw new TypeError(`${t}.hls.offsetTimestampsByDateTime, when provided, must be a boolean.`);
    }
  };
  var $i = (i14) => {
    if (!i14 || typeof i14 != "object") throw new TypeError("options must be an object.");
    if (i14.metadataOnly !== void 0 && typeof i14.metadataOnly != "boolean") throw new TypeError("options.metadataOnly, when defined, must be a boolean.");
    if (i14.verifyKeyPackets !== void 0 && typeof i14.verifyKeyPackets != "boolean") throw new TypeError("options.verifyKeyPackets, when defined, must be a boolean.");
    if (i14.verifyKeyPackets && i14.metadataOnly) throw new TypeError("options.verifyKeyPackets and options.metadataOnly cannot be enabled together.");
    if (i14.skipLiveWait !== void 0 && typeof i14.skipLiveWait != "boolean") throw new TypeError("options.skipLiveWait, when defined, must be a boolean.");
  };
  var jr = (i14) => {
    if (!Ee(i14)) throw new TypeError("timestamp must be a number.");
  };
  var hu = (i14, t, e) => e.verifyKeyPackets ? t.then(async (r) => {
    if (!r || r.type === "delta") return r;
    let n = await i14.determinePacketType(r);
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
  var Lf = 4;
  var La = class {
    constructor(t, e) {
      this.onSample = t;
      this.onError = e;
      this.onDequeue = null;
    }
  };
  var Ha = class {
    mediaSamplesInRange(t = -1 / 0, e = 1 / 0, r) {
      jr(t), jr(e);
      let n = [], a = false, s = null, { promise: o, resolve: c } = te(), { promise: l, resolve: u } = te(), d = false, m = false, f = false, p = null, g = null, h = false, y = { ...r, verifyKeyPackets: true, metadataOnly: false }, k = this._track, T = () => {
        s?.close(), s = null;
        for (let w of n) w.close();
        n.length = 0;
      }, S = () => {
        f = true, m = true, u(), c();
      };
      return k.input._disposed || k.input._disposeCallbacks.add(S), (async () => {
        p = await this._createDecoder((v) => {
          if (u(), v.timestamp >= e && (m = true), m) {
            v.close();
            return;
          }
          s && (v.timestamp > t ? (n.push(s), a = true) : s.close()), v.timestamp >= t && (n.push(v), a = true), s = a ? null : v, n.length > 0 && (c(), { promise: o, resolve: c } = te());
        }, (v) => {
          h || (g = v, h = true, c());
        }), p.onDequeue = () => u();
        let w = this._createPacketSink(), A = await this._getPreRollDuration(), C = await w.getPacket(t, y), E = await w.getKeyPacket((C?.timestamp ?? t) - A, y) ?? await w.getFirstKeyPacket(y), I = E, P = w.packets(E ?? void 0, void 0, y);
        for (await P.next(); I && !m && !this._track.input._disposed; ) {
          if (n.length + p.getDecodeQueueSize() >= Lf) {
            ({ promise: l, resolve: u } = te()), await l;
            continue;
          }
          p.decode(I);
          let v = await P.next();
          if (v.done) break;
          I = v.value;
        }
        await P.return(), !f && !this._track.input._disposed && await p.flush(), !a && s && (n.push(s), s = null), d = true, c();
      })().catch((w) => {
        h || (g = w, h = true, c());
      }).finally(() => {
        k.input._disposeCallbacks.delete(S), p?.close(), k.input._disposed && T();
      }), { async next() {
        for (; ; ) {
          if (k.input._disposed) throw S(), T(), new be();
          if (f) return { value: void 0, done: true };
          if (h) throw S(), T(), g;
          if (n.length > 0) {
            let w = n.shift();
            return u(), { value: w, done: false };
          } else if (!d) await o;
          else return { value: void 0, done: true };
        }
      }, async return() {
        return S(), T(), { value: void 0, done: true };
      }, async throw(w) {
        throw await this.return(), w;
      }, [Symbol.asyncIterator]() {
        return this;
      } };
    }
    mediaSamplesAtTimestamps(t, e) {
      yd(t);
      let r = bd(t), n = [], a = [], { promise: s, resolve: o } = te(), { promise: c, resolve: l } = te(), u = false, d = false, { promise: m, resolve: f } = te(), p = null, g = null, h = false, y = (E) => {
        a.push(E), o(), { promise: s, resolve: o } = te();
      }, k = null, T = (E) => {
        for (let I = 0; I < E; I++) y(k && (I < E - 1 ? k.clone() : k));
        E === 0 && k?.close(), k = null;
      }, S = { ...e, verifyKeyPackets: true, metadataOnly: false }, w = this._track, A = () => {
        k?.close(), k = null;
        for (let E of a) E?.close();
        a.length = 0;
      }, C = () => {
        d = true, f(), l(), o();
      };
      return w.input._disposed || w.input._disposeCallbacks.add(C), (async () => {
        p = await this._createDecoder((z) => {
          if (l(), d) {
            z.close();
            return;
          }
          let $ = 0;
          for (; n.length > 0 && z.timestamp - n[0] > 1e-10; ) $++, n.shift();
          T($), k = z;
        }, (z) => {
          h || (g = z, h = true, o());
        }), p.onDequeue = () => l();
        let E = this._createPacketSink(), I = await this._getPreRollDuration(), x = null, P = -1 / 0, v = null, _ = null, F = -1, D = async () => {
          b(v), b(p);
          let z = _;
          for (z || (z = v, p.decode(z)); z.sequenceNumber < F; ) {
            for (; a.length + p.getDecodeQueueSize() >= Lf && !d; ) ({ promise: c, resolve: l } = te()), await c;
            if (d) break;
            let $ = await E.getNextPacket(z, S);
            if (!$) throw new Error("Internal error: couldn't get next packet when one was expected.");
            p.decode($), z = $;
          }
          _ = z;
        }, L = async () => {
          b(p), await p.flush(), T(n.length), n.length = 0;
        };
        try {
          for (; ; ) {
            let z = r.next();
            z.catch(() => {
            });
            let $ = await Promise.race([z, m]);
            if (!$ || $.done) break;
            let fe = $.value;
            if (jr(fe), d || this._track.input._disposed) break;
            let ye = await E.getPacket(fe, S), we = ye && await E.getKeyPacket(ye.timestamp - I, S);
            if (ye && !we) {
              let Ye = await E.getFirstKeyPacket(S);
              Ye && Ye.timestamp <= ye.timestamp && (we = Ye);
            }
            if (!ye || !we) {
              x && await L(), y(null), x = null;
              continue;
            }
            (!x || we.sequenceNumber > F + 1 || fe < P) && (x && await L(), v = we, _ = null, F = -1), n.push(fe), F = Math.max(ye.sequenceNumber, F), x = ye, P = fe, await D();
          }
        } finally {
          r.return().catch(() => {
          });
        }
        !d && !this._track.input._disposed && await L(), u = true, o();
      })().catch((E) => {
        h || (g = E, h = true, o());
      }).finally(() => {
        w.input._disposeCallbacks.delete(C), p?.close(), w.input._disposed && A();
      }), { async next() {
        for (; ; ) {
          if (w.input._disposed) throw C(), A(), new be();
          if (d) return { value: void 0, done: true };
          if (h) throw C(), A(), g;
          if (a.length > 0) {
            let E = a.shift();
            return b(E !== void 0), l(), { value: E, done: false };
          } else if (!u) await s;
          else return { value: void 0, done: true };
        }
      }, async return() {
        return C(), A(), { value: void 0, done: true };
      }, async throw(E) {
        throw await this.return(), E;
      }, [Symbol.asyncIterator]() {
        return this;
      } };
    }
  };
  var bu = class extends La {
    constructor(e, r, n, a, s, o, c) {
      super(e, r);
      this.codec = n;
      this.decoderConfig = a;
      this.rotation = s;
      this.flip = o;
      this.timeResolution = c;
      this.decoder = null;
      this.customDecoder = null;
      this.customDecoderCallSerializer = new ei();
      this.customDecoderQueueSize = 0;
      this.inputTimestamps = [];
      this.sampleQueue = [];
      this.currentPacketIndex = 0;
      this.raslSkipped = false;
      this.alphaDecoder = null;
      this.alphaHadKeyframe = false;
      this.colorQueue = [];
      this.alphaQueue = [];
      this.merger = null;
      this.decodedAlphaChunkCount = 0;
      this.alphaDecoderQueueSize = 0;
      this.nullAlphaFrameQueue = [];
      this.currentAlphaPacketIndex = 0;
      this.alphaRaslSkipped = false;
      this.finalSamples = [];
      this.mergeAlphaPromises = [];
      this.flushing = false;
      this.frameCopyContext = null;
      let l = pi.find((u) => u.supports(n, a));
      if (l) this.customDecoder = new l(), this.customDecoder.codec = n, this.customDecoder.config = a, this.customDecoder.onSample = (u) => {
        if (!(u instanceof et)) throw new TypeError("The argument passed to onSample must be a VideoSample.");
        this.finalizeAndEmitSample(u);
      }, this.customDecoder.onError = (u) => {
        r(u);
      }, this.customDecoderCallSerializer.call(() => this.customDecoder.init()).catch((u) => r(u));
      else {
        let u = (m) => {
          if (this.alphaQueue.length > 0) {
            let f = this.alphaQueue.shift();
            b(f !== void 0), this.mergeAlpha(m, f);
          } else this.colorQueue.push(m);
        };
        if (Fi()) {
          if (n === "avc" && this.decoderConfig.description) {
            let m = fr(G(this.decoderConfig.description));
            if (m && m.sequenceParameterSets.length > 0) {
              let f = Gt(m.sequenceParameterSets[0]);
              f && f.frameMbsOnlyFlag === 0 && (this.decoderConfig = { ...this.decoderConfig, hardwareAcceleration: "prefer-software" });
              let p = false;
              for (let g = 0; g < m.sequenceParameterSets.length; g++) {
                let h = Gt(m.sequenceParameterSets[g]);
                h && h.maxDecFrameBuffering !== 0 && h.bitstreamRestrictionFlag !== 1 && (m.sequenceParameterSets[g] = cl(h), p = true);
              }
              p && (this.decoderConfig = { ...this.decoderConfig, description: hn(m) });
            }
          }
          ln(this.decoderConfig.colorSpace) || (this.decoderConfig = { ...this.decoderConfig, colorSpace: { primaries: this.decoderConfig.colorSpace?.primaries ?? "bt709", matrix: this.decoderConfig.colorSpace?.matrix ?? "bt709", transfer: this.decoderConfig.colorSpace?.transfer ?? "bt709", fullRange: this.decoderConfig.colorSpace?.fullRange ?? false } });
        }
        let d = new Error("Decoding error").stack;
        this.decoder = new VideoDecoder({ output: (m) => {
          try {
            u(this.copyFrameIfNeeded(m));
          } catch (f) {
            this.onError(f);
          }
        }, error: (m) => {
          m.stack = d, this.onError(m);
        } }), this.decoder.addEventListener("dequeue", () => {
          this.onDequeue?.();
        }), this.decoder.configure(this.decoderConfig);
      }
    }
    getDecodeQueueSize() {
      return this.customDecoder ? this.customDecoderQueueSize : (b(this.decoder), Math.max(this.decoder.decodeQueueSize, this.alphaDecoder?.decodeQueueSize ?? 0) + this.finalSamples.length);
    }
    decode(e) {
      if (this.codec === "hevc" && this.currentPacketIndex > 0 && !this.raslSkipped) {
        if (this.hasHevcRaslPicture(e.data)) return;
        this.raslSkipped = true;
      }
      if (this.customDecoder) this.customDecoderQueueSize++, this.customDecoderCallSerializer.call(() => this.customDecoder.decode(e)).catch((r) => this.onError(r)).finally(() => {
        this.customDecoderQueueSize--, this.onDequeue?.();
      });
      else {
        if (b(this.decoder), !Je()) {
          let r = rm(this.codec, e.data);
          for (let n = 0; n < r; n++) jc(this.inputTimestamps, e.timestamp, (a) => a);
        }
        if (Fi() && this.currentPacketIndex === 0) {
          let r = this.fixFirstPacketDataForChromium(e.data);
          r && (e = e.clone({ data: r }));
        }
        this.decoder.decode(e.toEncodedVideoChunk()), this.decodeAlphaData(e);
      }
      this.currentPacketIndex++;
    }
    decodeAlphaData(e) {
      if (!e.sideData.alpha) {
        this.pushNullAlphaFrame();
        return;
      }
      if (this.merger || (this.merger = new yu()), !this.alphaDecoder) {
        let n = (s) => {
          if (this.colorQueue.length > 0) {
            let o = this.colorQueue.shift();
            b(o !== void 0), this.mergeAlpha(o, s);
          } else this.alphaQueue.push(s);
          for (this.decodedAlphaChunkCount++; this.nullAlphaFrameQueue.length > 0 && this.nullAlphaFrameQueue[0] === this.decodedAlphaChunkCount; ) if (this.nullAlphaFrameQueue.shift(), this.colorQueue.length > 0) {
            let o = this.colorQueue.shift();
            b(o !== void 0), this.mergeAlpha(o, null);
          } else this.alphaQueue.push(null);
          this.alphaDecoderQueueSize--;
        }, a = new Error("Decoding error").stack;
        this.alphaDecoder = new VideoDecoder({ output: (s) => {
          try {
            n(this.copyFrameIfNeeded(s));
          } catch (o) {
            this.onError(o);
          }
        }, error: (s) => {
          s.stack = a, this.onError(s);
        } }), this.alphaDecoder.addEventListener("dequeue", () => {
          this.onDequeue?.();
        }), this.alphaDecoder.configure({ ...this.decoderConfig, colorSpace: { fullRange: true, matrix: "bt709", primaries: "bt709", transfer: "bt709" } });
      }
      let r = fi(this.codec, this.decoderConfig, e.sideData.alpha);
      if (this.alphaHadKeyframe || (this.alphaHadKeyframe = r === "key"), this.alphaHadKeyframe) {
        if (this.codec === "hevc" && this.currentAlphaPacketIndex > 0 && !this.alphaRaslSkipped) {
          if (this.hasHevcRaslPicture(e.sideData.alpha)) {
            this.pushNullAlphaFrame();
            return;
          }
          this.alphaRaslSkipped = true;
        }
        if (Fi() && this.currentAlphaPacketIndex === 0) {
          let n = this.fixFirstPacketDataForChromium(e.sideData.alpha);
          n && (e = e.clone({ sideData: { ...e.sideData, alpha: n } }));
        }
        this.currentAlphaPacketIndex++, this.alphaDecoder.decode(e.alphaToEncodedVideoChunk(r ?? e.type)), this.alphaDecoderQueueSize++;
      } else this.pushNullAlphaFrame();
    }
    fixFirstPacketDataForChromium(e) {
      if (this.codec === "avc") {
        let r = [], n = false;
        for (let a of sl(e, this.decoderConfig)) {
          let s = dr(e[a.offset]);
          if (n ||= s >= 1 && s <= 5, s === 9) {
            if (n) break;
            r.length = 0;
          }
          s >= 20 && s <= 31 || r.push(e.subarray(a.offset, a.offset + a.length));
        }
        if (!this.decoderConfig.description) for (let a = 0; a < r.length; a++) {
          let s = r[a];
          if (dr(s[0]) !== 7) continue;
          let o = Gt(s);
          o && o.maxDecFrameBuffering !== 0 && o.bitstreamRestrictionFlag !== 1 && (r[a] = cl(o));
        }
        return $d(r, this.decoderConfig);
      } else return this.codec === "hevc" ? Jd(e, this.decoderConfig) : null;
    }
    pushNullAlphaFrame() {
      this.alphaDecoderQueueSize === 0 ? this.alphaQueue.push(null) : this.nullAlphaFrameQueue.push(this.decodedAlphaChunkCount + this.alphaDecoderQueueSize);
    }
    hasHevcRaslPicture(e) {
      for (let r of na(e, this.decoderConfig)) {
        let n = Qt(e[r.offset]);
        if (n === 8 || n === 9) return true;
      }
      return false;
    }
    sampleHandler(e) {
      if (Je()) {
        if (this.sampleQueue.length > 0 && e.timestamp >= J(this.sampleQueue).timestamp) {
          for (let r of this.sampleQueue) this.finalizeAndEmitSample(r);
          this.sampleQueue.length = 0;
        }
        jc(this.sampleQueue, e, (r) => r.timestamp);
      } else {
        let r = this.inputTimestamps.shift();
        b(r !== void 0), e.setTimestamp(r), this.finalizeAndEmitSample(e);
      }
    }
    finalizeAndEmitSample(e) {
      e.setTimestamp(Math.round(e.timestamp * this.timeResolution) / this.timeResolution), e.setDuration(Math.round(e.duration * this.timeResolution) / this.timeResolution), e.setRotation(this.rotation), e.setFlip(this.flip), this.onSample(e);
    }
    async mergeAlpha(e, r) {
      let n = te();
      this.mergeAlphaPromises.push(n.promise);
      let a = { sample: null };
      this.finalSamples.push(a);
      try {
        if (!r) a.sample = new et(e);
        else {
          b(this.merger);
          let s = await this.merger.merge(e, r);
          a.sample = new et(s);
        }
        for (; this.finalSamples.length > 0 && this.finalSamples[0].sample !== null; ) {
          let s = this.finalSamples.shift();
          this.sampleHandler(s.sample);
        }
      } catch (s) {
        for (un(this.finalSamples, a); this.finalSamples.length > 0 && this.finalSamples[0].sample !== null; ) this.finalSamples.shift().sample.close();
        this.onError(s);
      } finally {
        un(this.mergeAlphaPromises, n.promise), n.resolve();
      }
    }
    copyFrameIfNeeded(e) {
      if (!Fi() || !Pd()) return e;
      let r = e.visibleRect, n = r.width, a = r.height;
      if (!this.frameCopyContext) {
        let c;
        if (typeof OffscreenCanvas < "u" ? c = new OffscreenCanvas(n, a).getContext("2d", { alpha: false }) : c = document.createElement("canvas").getContext("2d", { alpha: false }), !c) throw new Error("The '2d' canvas context is required to decode video on Chromium for Android.");
        this.frameCopyContext = c;
      }
      let s = this.frameCopyContext.canvas;
      (s.width !== n || s.height !== a) && (s.width = n, s.height = a), this.frameCopyContext.drawImage(e, 0, 0, n, a), this.flushing && this.frameCopyContext.getImageData(0, 0, 1, 1);
      let o = new VideoFrame(s, { timestamp: e.timestamp, duration: e.duration ?? void 0, displayWidth: e.displayWidth, displayHeight: e.displayHeight });
      return e.close(), o;
    }
    async flush() {
      if (this.customDecoder ? await this.customDecoderCallSerializer.call(() => this.customDecoder.flush()) : (b(this.decoder), this.flushing = true, await Promise.all([this.decoder.flush(), this.alphaDecoder?.flush()]), this.flushing = false, await Promise.all(this.mergeAlphaPromises), this.inputTimestamps.length = 0, this.colorQueue.forEach((e) => e.close()), this.colorQueue.length = 0, this.alphaQueue.forEach((e) => e?.close()), this.alphaQueue.length = 0, this.alphaHadKeyframe = false, this.decodedAlphaChunkCount = 0, this.alphaDecoderQueueSize = 0, this.nullAlphaFrameQueue.length = 0, this.currentAlphaPacketIndex = 0, this.alphaRaslSkipped = false), Je()) {
        for (let e of this.sampleQueue) this.finalizeAndEmitSample(e);
        this.sampleQueue.length = 0;
      }
      this.currentPacketIndex = 0, this.raslSkipped = false;
    }
    close() {
      this.customDecoder ? this.customDecoderCallSerializer.call(() => this.customDecoder.close()).catch((e) => this.onError(e)) : (b(this.decoder), this.decoder.state !== "closed" && this.decoder.close(), this.alphaDecoder && this.alphaDecoder.state !== "closed" && this.alphaDecoder.close(), this.colorQueue.forEach((e) => e.close()), this.colorQueue.length = 0, this.alphaQueue.forEach((e) => e?.close()), this.alphaQueue.length = 0, this.merger?.close());
      for (let e of this.sampleQueue) e.close();
      this.sampleQueue.length = 0;
    }
  };
  var gu = null;
  var yu = class {
    constructor() {
      this.workers = [];
      this.nextWorkerIndex = 0;
      this.pendingRequests = /* @__PURE__ */ new Map();
      this.nextRequestId = 0;
    }
    merge(t, e) {
      if (this.workers.length === 0) {
        if (!gu) {
          let o = new Blob([`(${wg.toString()})()`], { type: "application/javascript" });
          gu = URL.createObjectURL(o);
        }
        let s = ne(navigator.hardwareConcurrency, 1, 4);
        for (let o = 0; o < s; o++) {
          let c = new Worker(gu);
          c.addEventListener("message", (l) => {
            let u = l.data, d = this.pendingRequests.get(u.id);
            if (!d) {
              "frame" in u && u.frame.close();
              return;
            }
            this.pendingRequests.delete(u.id), "error" in u ? d.reject(new Error(u.error)) : d.resolve(u.frame);
          }), c.addEventListener("error", (l) => {
            let u = new Error(l.message || "Color/alpha merge worker error.");
            for (let d of this.pendingRequests.values()) d.reject(u);
            this.pendingRequests.clear();
          }), this.workers.push(c);
        }
      }
      let r = this.nextRequestId++, n = te();
      this.pendingRequests.set(r, n);
      let a = this.workers[this.nextWorkerIndex];
      return this.nextWorkerIndex = (this.nextWorkerIndex + 1) % this.workers.length, a.postMessage({ id: r, color: t, alpha: e }, { transfer: [t, e] }), n.promise;
    }
    close() {
      for (let e of this.workers) e.terminate();
      this.workers.length = 0;
      let t = new Error("Color/alpha merger closed.");
      for (let e of this.pendingRequests.values()) e.reject(t);
      this.pendingRequests.clear();
    }
  };
  var wg = () => {
    let i14 = null, t = null, e = Promise.resolve();
    self.addEventListener("message", (c) => {
      let { id: l, color: u, alpha: d } = c.data;
      e = e.then(async () => {
        try {
          let m = await r(u, d);
          self.postMessage({ id: l, frame: m }, { transfer: [m] });
        } catch (m) {
          self.postMessage({ id: l, error: m.message });
        } finally {
          u.close(), d.close();
        }
      });
    });
    let r = async (c, l) => {
      let u = c.format, d = l.format;
      if (!u || !d) throw new Error("CPU color/alpha merging requires a known VideoFrame format.");
      let m = u.includes("P10"), f = u.includes("P12"), p = d.includes("P10"), g = d.includes("P12");
      if (p !== m || g !== f) throw new Error(`CPU color/alpha merging requires the alpha frame to have the same bit depth as the color frame (color: '${u}', alpha: '${d}').`);
      if (u === "RGBX" || u === "RGBA" || u === "BGRX" || u === "BGRA") return await n(c, l, u);
      if (u === "I420" || u === "I420P10" || u === "I420P12" || u === "I422" || u === "I422P10" || u === "I422P12" || u === "I444" || u === "I444P10" || u === "I444P12") return await a(c, l, u);
      if (u === "NV12") return await s(c, l);
      throw new Error(`CPU color/alpha merging does not support format '${u}'.`);
    }, n = async (c, l, u) => {
      let d = c.visibleRect?.width ?? c.codedWidth, m = c.visibleRect?.height ?? c.codedHeight, f = d * m, p = new Uint8Array(f * 4);
      await c.copyTo(p);
      let g = await o(l, d, m, 1);
      for (let k = 0, T = 3; k < f; k++, T += 4) p[T] = g[k];
      let y = { format: u === "RGBX" || u === "RGBA" ? "RGBA" : "BGRA", codedWidth: d, codedHeight: m, displayWidth: c.displayWidth, displayHeight: c.displayHeight, colorSpace: c.colorSpace.toJSON(), timestamp: c.timestamp, duration: c.duration ?? void 0, transfer: [p.buffer] };
      return new VideoFrame(p, y);
    }, a = async (c, l, u) => {
      let d = c.visibleRect?.width ?? c.codedWidth, m = c.visibleRect?.height ?? c.codedHeight, f = u.includes("P10"), p = u.includes("P12"), g = f || p ? 2 : 1, h, y;
      u.startsWith("I420") ? (h = Math.ceil(d / 2), y = Math.ceil(m / 2)) : u.startsWith("I422") ? (h = Math.ceil(d / 2), y = m) : (h = d, y = m);
      let k = d * m, T = h * y, S = k * g, w = T * g, A = k * g, C = S + 2 * w + A, E = new Uint8Array(C);
      await c.copyTo(E);
      let I = await o(l, d, m, g), x = S + 2 * w;
      E.set(I, x);
      let v = { format: u.slice(0, 4) + "A" + u.slice(4), codedWidth: d, codedHeight: m, displayWidth: c.displayWidth, displayHeight: c.displayHeight, colorSpace: c.colorSpace.toJSON(), timestamp: c.timestamp, duration: c.duration ?? void 0, transfer: [E.buffer] };
      return new VideoFrame(E, v);
    }, s = async (c, l) => {
      let u = c.visibleRect?.width ?? c.codedWidth, d = c.visibleRect?.height ?? c.codedHeight, m = u * d, f = Math.ceil(u / 2), p = Math.ceil(d / 2), g = f * p, h = c.allocationSize();
      (!t || t.byteLength !== h) && (t = new Uint8Array(h)), await c.copyTo(t);
      let y = new Uint8Array(m + 2 * g + m);
      y.set(t.subarray(0, m), 0);
      let k = m, T = m + g, S = m;
      for (let C = 0; C < g; C++) y[k + C] = t[S + C * 2], y[T + C] = t[S + C * 2 + 1];
      let w = await o(l, u, d, 1);
      y.set(w, m + 2 * g);
      let A = { format: "I420A", codedWidth: u, codedHeight: d, displayWidth: c.displayWidth, displayHeight: c.displayHeight, colorSpace: c.colorSpace.toJSON(), timestamp: c.timestamp, duration: c.duration ?? void 0, transfer: [y.buffer] };
      return new VideoFrame(y, A);
    }, o = async (c, l, u, d) => {
      let m = c.allocationSize();
      (!i14 || i14.byteLength !== m) && (i14 = new Uint8Array(m)), await c.copyTo(i14);
      let f = c.format;
      if (f === "RGBA" || f === "BGRA" || f === "RGBX" || f === "BGRX") {
        let p = f === "RGBA" || f === "RGBX" ? 0 : 2, g = l * u;
        for (let h = 0; h < g; h++) i14[h] = i14[h * 4 + p];
        return i14.subarray(0, g);
      } else {
        let p = i14.subarray(0, l * u * d);
        if (c.colorSpace.fullRange === false) {
          let g = f.includes("P12") ? 12 : f.includes("P10") ? 10 : 8, h = 16 << g - 8, y = 235 << g - 8, k = (1 << g) - 1, T = d === 2 ? new Uint16Array(p.buffer, 0, l * u) : p;
          for (let S = 0; S < T.length; S++) {
            let w = Math.round((T[S] - h) * k / (y - h));
            T[S] = Math.min(Math.max(w, 0), k);
          }
        }
        return p;
      }
    };
  };
  var Hf = (i14) => {
    if (!i14 || typeof i14 != "object") throw new TypeError("decoderOptions must be an object.");
    if (i14.hardwareAcceleration !== void 0 && !["no-preference", "prefer-hardware", "prefer-software"].includes(i14.hardwareAcceleration)) throw new TypeError("decoderOptions.hardwareAcceleration, when provided, must be 'no-preference', 'prefer-hardware' or 'prefer-software'.");
    if (i14.optimizeForLatency !== void 0 && typeof i14.optimizeForLatency != "boolean") throw new TypeError("decoderOptions.optimizeForLatency, when provided, must be a boolean.");
  };
  var Yi = class extends Ha {
    constructor(t, e = {}) {
      if (!(t instanceof Xr)) throw new TypeError("videoTrack must be an InputVideoTrack.");
      Hf(e), super(), this._track = t, this._decoderOptions = e;
    }
    async _createDecoder(t, e) {
      if (!await this._track.canDecode()) throw typeof VideoDecoder > "u" ? new Error(mn("VideoDecoder")) : new Error("This video track cannot be decoded in this environment. Make sure to check decodability before using a track.");
      let r = await this._track.getCodec(), n = await this._track.getRotation(), a = await this._track.getFlip(), s = await this._track.getDecoderConfig(), o = await this._track.getTimeResolution();
      return b(r && s), s = { ...s, hardwareAcceleration: this._decoderOptions.hardwareAcceleration, optimizeForLatency: this._decoderOptions.optimizeForLatency }, new bu(t, e, r, s, n, a, o);
    }
    _createPacketSink() {
      return new Ct(this._track);
    }
    async _getPreRollDuration() {
      return 0;
    }
    async getSample(t, e = {}) {
      jr(t);
      for await (let r of this.mediaSamplesAtTimestamps([t], e)) return r;
      throw new Error("Internal error: Iterator returned nothing.");
    }
    samples(t, e, r = {}) {
      return this.mediaSamplesInRange(t, e, r);
    }
    samplesAtTimestamps(t, e = {}) {
      return this.mediaSamplesAtTimestamps(t, e);
    }
  };
  var Tu = class extends La {
    constructor(e, r, n, a) {
      super(e, r);
      this.decoder = null;
      this.customDecoder = null;
      this.customDecoderCallSerializer = new ei();
      this.customDecoderQueueSize = 0;
      this.currentTimestamp = null;
      this.expectedFirstTimestamp = null;
      this.timestampOffset = 0;
      let s = n === "opus" && a.description ? hr(G(a.description)).preSkip / tt : 0, o = (l) => {
        let u = l.timestamp;
        this.expectedFirstTimestamp !== null && this.currentTimestamp === null && (this.timestampOffset = this.expectedFirstTimestamp + s - u), u += this.timestampOffset, (this.currentTimestamp === null || Math.abs(u - this.currentTimestamp) >= l.duration) && (this.currentTimestamp = u);
        let d = this.currentTimestamp;
        if (this.currentTimestamp += l.duration, l.numberOfFrames === 0) {
          l.close();
          return;
        }
        let m = a.sampleRate;
        l.setTimestamp(Math.round(d * m) / m), e(l);
      }, c = hi.find((l) => l.supports(n, a));
      if (c) this.customDecoder = new c(), this.customDecoder.codec = n, this.customDecoder.config = a, this.customDecoder.onSample = (l) => {
        if (!(l instanceof ve)) throw new TypeError("The argument passed to onSample must be an AudioSample.");
        o(l);
      }, this.customDecoder.onError = (l) => {
        r(l);
      }, this.customDecoderCallSerializer.call(() => this.customDecoder.init()).catch((l) => r(l));
      else {
        let l = new Error("Decoding error").stack;
        this.decoder = new AudioDecoder({ output: (u) => {
          try {
            o(new ve(u));
          } catch (d) {
            this.onError(d);
          }
        }, error: (u) => {
          u.stack = l, this.onError(u);
        } }), this.decoder.addEventListener("dequeue", () => {
          this.onDequeue?.();
        }), this.decoder.configure(a);
      }
    }
    getDecodeQueueSize() {
      return this.customDecoder ? this.customDecoderQueueSize : (b(this.decoder), this.decoder.decodeQueueSize);
    }
    decode(e) {
      this.customDecoder ? (this.customDecoderQueueSize++, this.customDecoderCallSerializer.call(() => this.customDecoder.decode(e)).catch((r) => this.onError(r)).finally(() => {
        this.customDecoderQueueSize--, this.onDequeue?.();
      })) : (b(this.decoder), this.expectedFirstTimestamp ??= e.timestamp, this.decoder.decode(e.toEncodedAudioChunk()));
    }
    async flush() {
      this.customDecoder ? await this.customDecoderCallSerializer.call(() => this.customDecoder.flush()) : (b(this.decoder), await this.decoder.flush()), this.currentTimestamp = null, this.expectedFirstTimestamp = null, this.timestampOffset = 0;
    }
    close() {
      this.customDecoder ? this.customDecoderCallSerializer.call(() => this.customDecoder.close()).catch((e) => this.onError(e)) : (b(this.decoder), this.decoder.state !== "closed" && this.decoder.close());
    }
  };
  var wu = class extends La {
    constructor(e, r, n) {
      super(e, r);
      this.decoderConfig = n;
      this.currentTimestamp = null;
      b(oe.includes(n.codec)), this.codec = n.codec;
      let { dataType: a, sampleSize: s, littleEndian: o } = Fe(this.codec);
      switch (this.inputSampleSize = s, s) {
        case 1:
          a === "unsigned" ? this.readInputValue = (c, l) => c.getUint8(l) - 2 ** 7 : a === "signed" ? this.readInputValue = (c, l) => c.getInt8(l) : a === "ulaw" ? this.readInputValue = (c, l) => dm(c.getUint8(l)) : a === "alaw" ? this.readInputValue = (c, l) => fm(c.getUint8(l)) : b(false);
          break;
        case 2:
          a === "unsigned" ? this.readInputValue = (c, l) => c.getUint16(l, o) - 2 ** 15 : a === "signed" ? this.readInputValue = (c, l) => c.getInt16(l, o) : b(false);
          break;
        case 3:
          a === "unsigned" ? this.readInputValue = (c, l) => Ri(c, l, o) - 2 ** 23 : a === "signed" ? this.readInputValue = (c, l) => kd(c, l, o) : b(false);
          break;
        case 4:
          a === "unsigned" ? this.readInputValue = (c, l) => c.getUint32(l, o) - 2 ** 31 : a === "signed" ? this.readInputValue = (c, l) => c.getInt32(l, o) : a === "float" ? this.readInputValue = (c, l) => c.getFloat32(l, o) : b(false);
          break;
        case 8:
          a === "float" ? this.readInputValue = (c, l) => c.getFloat64(l, o) : b(false);
          break;
        default:
          Z(s), b(false);
      }
      switch (s) {
        case 1:
          a === "ulaw" || a === "alaw" ? (this.outputSampleSize = 2, this.outputFormat = "s16", this.writeOutputValue = (c, l, u) => c.setInt16(l, u, true)) : (this.outputSampleSize = 1, this.outputFormat = "u8", this.writeOutputValue = (c, l, u) => c.setUint8(l, u + 2 ** 7));
          break;
        case 2:
          this.outputSampleSize = 2, this.outputFormat = "s16", this.writeOutputValue = (c, l, u) => c.setInt16(l, u, true);
          break;
        case 3:
          this.outputSampleSize = 4, this.outputFormat = "s32", this.writeOutputValue = (c, l, u) => c.setInt32(l, u << 8, true);
          break;
        case 4:
          this.outputSampleSize = 4, a === "float" ? (this.outputFormat = "f32", this.writeOutputValue = (c, l, u) => c.setFloat32(l, u, true)) : (this.outputFormat = "s32", this.writeOutputValue = (c, l, u) => c.setInt32(l, u, true));
          break;
        case 8:
          this.outputSampleSize = 4, this.outputFormat = "f32", this.writeOutputValue = (c, l, u) => c.setFloat32(l, u, true);
          break;
        default:
          Z(s), b(false);
      }
    }
    getDecodeQueueSize() {
      return 0;
    }
    decode(e) {
      let r = N(e.data), n = Math.floor(e.byteLength / this.decoderConfig.numberOfChannels / this.inputSampleSize);
      if (n === 0) return;
      let a = n * this.decoderConfig.numberOfChannels * this.outputSampleSize, s = new ArrayBuffer(a), o = new DataView(s);
      for (let m = 0; m < n * this.decoderConfig.numberOfChannels; m++) {
        let f = m * this.inputSampleSize, p = m * this.outputSampleSize, g = this.readInputValue(r, f);
        this.writeOutputValue(o, p, g);
      }
      let c = n / this.decoderConfig.sampleRate;
      (this.currentTimestamp === null || Math.abs(e.timestamp - this.currentTimestamp) >= c) && (this.currentTimestamp = e.timestamp);
      let l = this.currentTimestamp;
      this.currentTimestamp += c;
      let u = this.decoderConfig.sampleRate, d = new ve({ format: this.outputFormat, data: s, numberOfChannels: this.decoderConfig.numberOfChannels, sampleRate: u, numberOfFrames: n, timestamp: Mt(l, u), _doNotCopy: true });
      this.onSample(d);
    }
    async flush() {
      this.currentTimestamp = null;
    }
    close() {
    }
  };
  var Hn = class extends Ha {
    constructor(t) {
      if (!(t instanceof $r)) throw new TypeError("audioTrack must be an InputAudioTrack.");
      super(), this._track = t;
    }
    async _createDecoder(t, e) {
      if (!await this._track.canDecode()) throw typeof AudioDecoder > "u" ? new Error(mn("AudioDecoder")) : new Error("This audio track cannot be decoded in this environment. Make sure to check decodability before using a track.");
      let r = await this._track.getCodec(), n = await this._track.getDecoderConfig();
      return b(r && n), oe.includes(n.codec) ? new wu(t, e, n) : new Tu(t, e, r, n);
    }
    _createPacketSink() {
      return new Ct(this._track);
    }
    async _getPreRollDuration() {
      let t = await this._track.getPreRollDuration();
      return b(t !== null), t;
    }
    async getSample(t, e = {}) {
      jr(t);
      for await (let r of this.mediaSamplesAtTimestamps([t], e)) return r;
      throw new Error("Internal error: Iterator returned nothing.");
    }
    samples(t, e, r = {}) {
      return this.mediaSamplesInRange(t, e, r);
    }
    samplesAtTimestamps(t, e = {}) {
      return this.mediaSamplesAtTimestamps(t, e);
    }
  };
  var Zi = class i8 {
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
      if (!(t instanceof i8)) throw new TypeError("other must be an InputTrack.");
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
  var ke = (i14, t, e) => {
    if (R(i14)) throw new Error(`'${t}' is deprecated and not available synchronously for this track. Use the preferred '${e}()' instead.`);
    return i14;
  };
  var Au = (i14) => {
    if (i14 !== void 0 && typeof i14 != "function") throw new TypeError("predicate, when provided, must be a function.");
    return i14 ? (t) => {
      let e = (n) => {
        if (typeof n != "boolean") throw new TypeError("predicate must return or resolve to a boolean value.");
        return n;
      }, r = i14(t);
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
  var Wf = (i14, t) => i14 === 0 || t === 0 ? { num: 1, den: 1 } : Br({ num: i14, den: t });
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
  var cc = (i14) => -(i14 ?? -1 / 0);
  var Ji = (i14) => -i14;
  var Wn = (i14) => {
    if (typeof i14 != "object" || !i14) throw new TypeError("query must be an object.");
    if (i14.filter !== void 0 && typeof i14.filter != "function") throw new TypeError("query.filter, when provided, must be a function.");
    if (i14.sortBy !== void 0 && typeof i14.sortBy != "function") throw new TypeError("query.sortBy, when provided, must be a function.");
    return { filter: i14.filter ? (t) => {
      let e = (n) => {
        if (typeof n != "boolean") throw new TypeError("query.filter must return or resolve to a boolean.");
        return n;
      }, r = i14.filter(t);
      return R(r) ? r.then(e) : e(r);
    } : void 0, sortBy: i14.sortBy ? (t) => {
      let e = (n) => {
        if (typeof n != "number" && (!Array.isArray(n) || !n.every((a) => typeof a == "number"))) throw new TypeError("query.sortBy must return or resolve to a number or an array of numbers.");
        return n;
      }, r = i14.sortBy(t);
      return R(r) ? r.then(e) : e(r);
    } : void 0 };
  };
  var Pi = (i14, t) => ({ filter: i14?.filter || t?.filter ? (e) => {
    let r = i14?.filter?.(e) ?? true, n = (a) => a === false ? false : t?.filter?.(e) ?? true;
    return R(r) ? r.then(n) : n(r);
  } : void 0, sortBy: i14?.sortBy || t?.sortBy ? (e) => {
    let r = i14?.sortBy?.(e) ?? [], n = t?.sortBy?.(e) ?? [], a = (s, o) => [...Array.isArray(s) ? s : [s], ...Array.isArray(o) ? o : [o]];
    return R(r) || R(n) ? Promise.all([r, n]).then(([s, o]) => a(s, o)) : a(r, n);
  } : void 0 });
  var lc = async (i14, t) => {
    let e = i14;
    if (t?.filter) {
      let s = i14.map((c) => t.filter(c));
      if (s.some((c) => R(c))) {
        let c = await Promise.all(s);
        e = i14.filter((l, u) => c[u]);
      } else e = i14.filter((c, l) => s[l]);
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
  var Ag = (i14, t) => {
    let n = 1.000000001, a = 1e3, s = [12, 15, 20, 24e3 / 1001, 24, 25, 3e4 / 1001, 30, 48, 50, 6e4 / 1001, 60, 100, 12e4 / 1001, 120, 144, 240];
    if (i14.length < 2) return null;
    let o = new Float64Array(i14.length - 1);
    for (let E = 1; E < i14.length; E++) {
      let I = i14[E] - i14[E - 1];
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
  var qf = (i14, t, e) => {
    for (let r = 1; r <= e; r++) {
      let n = Math.floor(i14 * r) + 1;
      if (n / r < t) return Br({ num: n, den: r });
    }
    return null;
  };
  var xg = (i14) => {
    let t = [23.976023976023978, 29.970029970029973, 59.940059940059946, 119.88011988011989], e = [12, 15, 20, 24, 25, 30, 48, 50, 60, 100, 120, 144, 240], r = 5e-4, n = 0.025;
    for (let o of t) if (Math.abs(o / i14 - 1) <= r) return o;
    let a = i14, s = 1 / 0;
    for (let o of e) {
      let c = Math.abs(o / i14 - 1);
      c <= n && c < s && (a = o, s = c);
    }
    return a;
  };
  fn();
  var Cg = 1;
  var Rf = 2;
  var Xi = class i9 extends gt {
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
      if (e.initInput !== void 0 && !(e.initInput instanceof i9)) throw new TypeError("options.initInput, when provided, must be an Input.");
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
  var xe = class i10 {
    constructor(t, e, r, n, a) {
      this.bytes = t;
      this.view = e;
      this.offset = r;
      this.start = n;
      this.end = a;
      this.bufferPos = n - r;
    }
    static tempFromBytes(t) {
      return new i10(t, N(t), 0, 0, t.length);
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
      return new i10(this.bytes, this.view, this.offset, t, t + e);
    }
  };
  var lt = (i14, t) => {
    if (t < 0 || i14.filePos < i14.start || i14.filePos + t > i14.end) throw new RangeError(`Tried reading [${i14.filePos}, ${i14.filePos + t}), but slice is [${i14.start}, ${i14.end}). This is likely an internal error, please report it alongside the file that caused it.`);
  };
  var U = (i14, t) => {
    lt(i14, t);
    let e = i14.bytes.subarray(i14.bufferPos, i14.bufferPos + t);
    return i14.bufferPos += t, e;
  };
  var H = (i14) => (lt(i14, 1), i14.view.getUint8(i14.bufferPos++));
  var va = (i14, t) => {
    lt(i14, 2);
    let e = i14.view.getUint16(i14.bufferPos, t);
    return i14.bufferPos += 2, e;
  };
  var me = (i14) => {
    lt(i14, 2);
    let t = i14.view.getUint16(i14.bufferPos, false);
    return i14.bufferPos += 2, t;
  };
  var Xt = (i14) => {
    lt(i14, 3);
    let t = Ri(i14.view, i14.bufferPos, false);
    return i14.bufferPos += 3, t;
  };
  var Aa = (i14) => {
    lt(i14, 2);
    let t = i14.view.getInt16(i14.bufferPos, false);
    return i14.bufferPos += 2, t;
  };
  var Gr = (i14, t) => {
    lt(i14, 4);
    let e = i14.view.getUint32(i14.bufferPos, t);
    return i14.bufferPos += 4, e;
  };
  var B = (i14) => {
    lt(i14, 4);
    let t = i14.view.getUint32(i14.bufferPos, false);
    return i14.bufferPos += 4, t;
  };
  var Yt = (i14) => {
    lt(i14, 4);
    let t = i14.view.getUint32(i14.bufferPos, true);
    return i14.bufferPos += 4, t;
  };
  var Hr = (i14) => {
    lt(i14, 4);
    let t = i14.view.getInt32(i14.bufferPos, false);
    return i14.bufferPos += 4, t;
  };
  var Pg = (i14) => {
    lt(i14, 4);
    let t = i14.view.getInt32(i14.bufferPos, true);
    return i14.bufferPos += 4, t;
  };
  var Dl = (i14, t) => {
    let e, r;
    return t ? (e = Gr(i14, true), r = Gr(i14, true)) : (r = Gr(i14, false), e = Gr(i14, false)), r * 4294967296 + e;
  };
  var qe = (i14) => {
    let t = B(i14), e = B(i14);
    return t * 4294967296 + e;
  };
  var Ym = (i14) => {
    let t = Hr(i14), e = B(i14);
    return t * 4294967296 + e;
  };
  var uf = (i14) => {
    let t = Yt(i14);
    return Pg(i14) * 4294967296 + t;
  };
  var rf = (i14) => {
    lt(i14, 4);
    let t = i14.view.getFloat32(i14.bufferPos, false);
    return i14.bufferPos += 4, t;
  };
  var fo = (i14) => {
    lt(i14, 8);
    let t = i14.view.getFloat64(i14.bufferPos, false);
    return i14.bufferPos += 8, t;
  };
  var ae = (i14, t) => {
    lt(i14, t);
    let e = "";
    for (let r = 0; r < t; r++) e += String.fromCharCode(i14.bytes[i14.bufferPos++]);
    return e;
  };
  var Qo = (i14, t, e) => ge.decode(U(i14, t)).split(`
`).map((a) => a.trim()).filter((a) => a.length > 0 && !e?.ignore?.(a));
  var Ot = 8;
  var br = 16;
  var Lr = (i14) => {
    let t = B(i14), e = ae(i14, 4), r = 8;
    t === 1 && (t = qe(i14), r = 16);
    let a = t - r;
    return a < 0 ? null : { name: e, totalSize: t, headerSize: r, contentSize: a };
  };
  var ki = (i14) => Hr(i14) / 65536;
  var so = (i14) => Hr(i14) / 1073741824;
  var xu = (i14) => {
    let t = 0;
    for (let e = 0; e < 4; e++) {
      t <<= 7;
      let r = H(i14);
      if (t |= r & 127, (r & 128) === 0) break;
    }
    return t;
  };
  var po = (i14) => {
    if (H(i14) !== 3) throw new Error("Invalid esds: expected ES_Descriptor.");
    xu(i14), i14.skip(2);
    let e = H(i14), r = (e & 128) !== 0, n = (e & 64) !== 0, a = (e & 32) !== 0;
    if (r && i14.skip(2), n) {
      let d = H(i14);
      i14.skip(d);
    }
    if (a && i14.skip(2), H(i14) !== 4) throw new Error("Invalid esds: expected DecoderConfigDescriptor.");
    let o = xu(i14), c = i14.filePos, l = H(i14);
    i14.skip(12);
    let u = null;
    if (o > i14.filePos - c) {
      if (H(i14) !== 5) throw new Error("Invalid esds: expected DecoderSpecificInfo.");
      let m = xu(i14);
      u = U(i14, m);
    }
    return { objectTypeIndication: l, decoderSpecificInfo: u };
  };
  var St = (i14) => {
    let t = me(i14);
    return i14.skip(2), t = Math.min(t, i14.remainingLength), ge.decode(U(i14, t));
  };
  var Zm = (i14) => {
    let t = Lr(i14);
    if (!t || t.name !== "data" || t.contentSize < 8 || i14.remainingLength < 8) return null;
    let e = B(i14);
    i14.skip(4);
    let r = U(i14, t.contentSize - 8);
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
  var vu = (i14, t) => {
    if (i14.metadata.hasOnlyKeyPackets && t.type !== "key") throw new Error("Cannot add non-key packets to a hasOnlyKeyPackets video track.");
  };
  var Ei = class extends Yr {
    constructor(t) {
      super(t);
    }
    add(t, e) {
      if (!(t instanceof ee)) throw new TypeError("packet must be an EncodedPacket.");
      if (t.isMetadataOnly) throw new TypeError("Metadata-only packets cannot be added.");
      if (e !== void 0 && (!e || typeof e != "object")) throw new TypeError("meta, when provided, must be an object.");
      return this._ensureValidAdd(), vu(this._connectedTrack, t), this._connectedTrack.output._muxer.addEncodedVideoPacket(this._connectedTrack, t, e);
    }
  };
  var Ka = class {
    constructor(t, e) {
      this.source = t;
      this.encodingConfig = e;
      this.ensureEncoderPromise = null;
      this.encoderInitialized = false;
      this.encoder = null;
      this.encoderConfig = null;
      this.encodersReclaimed = false;
      this.muxer = null;
      this.lastMultipleOfKeyFrameInterval = null;
      this.emittedEncoderPackets = 0;
      this.chunkTimestampsAreShiftedByDuration = false;
      this.codedWidth = null;
      this.codedHeight = null;
      this.outputWidth = null;
      this.outputHeight = null;
      this.addMutex = new Pe();
      this.frameRateLastSample = null;
      this.frameRateLastTimestamp = null;
      this.frameRateLastEndTimestamp = null;
      this.preciseTimings = [];
      this.customEncoder = null;
      this.customEncoderCallSerializer = new ei();
      this.customEncoderQueueSize = 0;
      this.defaultEncodeOptions = {};
      this.alphaEncoder = null;
      this.splitter = null;
      this.splitterCreationFailed = false;
      this.alphaFrameQueue = [];
      this.error = null;
      this.errorSet = false;
      this.lastMuxerPromise = Promise.resolve();
      this.closed = false;
    }
    setError(t) {
      this.errorSet || (this.error = t, this.errorSet = true);
    }
    async add(t, e, r) {
      let n = t, a = null;
      try {
        if (this.checkForEncoderError(), a = await this.addMutex.acquire(), this.closed) return;
        let s = this.encodingConfig, o = s.sizeChangeBehavior ?? "deny", c = false;
        if (this.codedWidth !== null && this.codedHeight !== null) {
          if ((t.codedWidth !== this.codedWidth || t.codedHeight !== this.codedHeight) && (c = true, o === "deny")) throw new Error(`Video sample size must remain constant. Expected ${this.codedWidth}x${this.codedHeight}, got ${t.codedWidth}x${t.codedHeight}. To allow the sample size to change over time, set \`sizeChangeBehavior\` to a value other than 'deny' in the encoding options.`);
        } else this.codedWidth = t.codedWidth, this.codedHeight = t.codedHeight;
        if (s.transform?.width !== void 0 || s.transform?.height !== void 0 || s.transform?.rotate !== void 0 || s.transform?.flip !== void 0 || s.transform?.crop !== void 0 || s.transform?.alpha === "discard" || s.transform?.force === true || c && o !== "passThrough") {
          let m = s.transform?.width, f = s.transform?.height, p = s.transform?.fit ?? "fill";
          o !== "deny" && o !== "passThrough" && (p = o), c && o !== "passThrough" && (b(this.outputWidth), b(this.outputHeight), m = this.outputWidth, f = this.outputHeight);
          let g = await t.transform({ width: m, height: f, roundDimensionsTo: 2, crop: s.transform?.crop, rotate: s.transform?.rotate, flip: s.transform?.flip, fit: p, alpha: s.transform?.alpha });
          (this.outputWidth === null || this.outputHeight === null) && (this.outputWidth = g.displayWidth, this.outputHeight = g.displayHeight), e && t.close(), t = g, e = true;
        } else (this.outputWidth === null || this.outputHeight === null) && (this.outputWidth = t.codedWidth, this.outputHeight = t.codedHeight);
        let d = s.transform?.frameRate;
        if (d !== void 0) {
          let m = t.timestamp + t.duration, f = Yc(t.timestamp, d);
          if (this.frameRateLastSample !== null) if (f <= this.frameRateLastTimestamp) {
            this.frameRateLastSample.close(), this.frameRateLastSample = t.clone(), this.frameRateLastEndTimestamp = m;
            return;
          } else await this.padFrameRate(f, r);
          if (t === n) {
            let p = t.clone();
            e && t.close(), t = p, e = true;
          }
          t.setTimestamp(f), t.setDuration(1 / d), this.frameRateLastSample?.close(), this.frameRateLastSample = t.clone(), this.frameRateLastTimestamp = f, this.frameRateLastEndTimestamp = m;
        }
        await this.processAndEncode(t, r);
      } finally {
        a?.(), e && t.close();
      }
    }
    async processAndEncode(t, e) {
      let r = this.encodingConfig, n;
      if (r.transform?.process) {
        let a = r.transform.process(t);
        if (R(a) && (a = await a), a === null) return;
        Array.isArray(a) || (a = [a]);
        let s = [];
        try {
          for (let o of a) o instanceof et ? s.push(o) : typeof VideoFrame < "u" && o instanceof VideoFrame ? s.push(new et(o)) : s.push(new et(o, { timestamp: t.timestamp, duration: t.duration }));
        } catch (o) {
          for (let c of s) c !== t && c.close();
          for (let c of a) (c instanceof et && c !== t || typeof VideoFrame < "u" && c instanceof VideoFrame) && c.close();
          throw o;
        }
        n = s;
      } else n = [t];
      try {
        for (let a of n) {
          if (this.encoderInitialized || (this.ensureEncoderPromise || this.ensureEncoder(a), this.encoderInitialized || await this.ensureEncoderPromise), b(this.encoderInitialized), this.closed) break;
          this.encodersReclaimed && this.recreateWebCodecsEncoders();
          let s = this.encodingConfig.keyFrameInterval ?? 2, o = Math.floor(a.timestamp / s), c = { ...this.defaultEncodeOptions, ...a.encodeOptions, ...e }, l = { ...c, keyFrame: c.keyFrame !== void 0 ? c.keyFrame : s === 0 || o !== this.lastMultipleOfKeyFrameInterval };
          if (this.lastMultipleOfKeyFrameInterval = o, this.encodingConfig.onEncodedSample?.(a), this.customEncoder) {
            this.customEncoderQueueSize++;
            let u = a.clone(), d = this.customEncoderCallSerializer.call(() => this.customEncoder.encode(u, l)).catch((m) => this.setError(m)).finally(() => {
              this.customEncoderQueueSize--, u.close();
            });
            this.customEncoderQueueSize >= 4 && await d;
          } else {
            b(this.encoder);
            let u = a.toVideoFrame(), d = j(this.preciseTimings, u.timestamp, (f) => f.microsecondTimestamp), m = d !== -1 ? this.preciseTimings[d] : null;
            if (m && m.microsecondTimestamp === u.timestamp ? (m.timestamp !== a.timestamp && (m.timestampIsValid = false), m.duration !== a.duration && (m.durationIsValid = false)) : (this.preciseTimings.splice(d + 1, 0, { microsecondTimestamp: u.timestamp, timestamp: a.timestamp, duration: a.duration, timestampIsValid: true, durationIsValid: true }), this.preciseTimings.length > 128 && this.preciseTimings.shift()), this.alphaEncoder) if (!!u.format && !u.format.includes("A") || this.splitterCreationFailed) {
              this.alphaFrameQueue.push(null);
              try {
                this.encoder.encode(u, l);
              } finally {
                u.close();
              }
            } else {
              this.splitter || (this.splitter = new _u());
              let { colorFrame: p, alphaFrame: g } = await this.splitter.split(u);
              this.alphaFrameQueue.push(g);
              try {
                this.encoder.encode(p, l);
              } finally {
                p.close();
              }
            }
            else try {
              this.encoder.encode(u, l);
            } finally {
              u.close();
            }
            this.encoder.encodeQueueSize >= 4 && await new Promise((f) => this.encoder.addEventListener("dequeue", f, { once: true }));
          }
          await this.lastMuxerPromise;
        }
      } finally {
        for (let a of n) a !== t && a.close();
      }
    }
    async padFrameRate(t, e) {
      let r = this.encodingConfig.transform.frameRate;
      b(this.frameRateLastSample);
      let n = Math.round((t - this.frameRateLastTimestamp) * r);
      for (let l = 1; l < n; l++) {
        var a = [];
        try {
          let u = pt(a, this.frameRateLastSample.clone());
          u.setTimestamp(this.frameRateLastTimestamp + l / r);
          u.setDuration(1 / r);
          await this.processAndEncode(u, e);
        } catch (s) {
          var o = s, c = true;
        } finally {
          ht(a, o, c);
        }
      }
    }
    ensureEncoder(t) {
      this.ensureEncoderPromise = (async () => {
        let e = yi(this.encodingConfig.quality, this.encodingConfig.bitrate);
        b(e !== void 0);
        let r = hl({ ...this.encodingConfig, quality: e, width: t.codedWidth, height: t.codedHeight, squarePixelWidth: t.squarePixelWidth, squarePixelHeight: t.squarePixelHeight, framerate: this.source._connectedTrack?.metadata.frameRate }), n = null, a;
        for (let o of r) {
          let c = o.config;
          if (this.encodingConfig.onEncoderConfig?.(c), a = Sn.find((u) => u.supports(this.encodingConfig.codec, c)), a) {
            n = o;
            break;
          }
          if (typeof VideoEncoder > "u") continue;
          if (c.alpha = "discard", this.encodingConfig.alpha === "keep" && (c.latencyMode = "quality"), (c.width % 2 === 1 || c.height % 2 === 1) && (this.encodingConfig.codec === "avc" || this.encodingConfig.codec === "hevc")) throw new Error(`The dimensions ${c.width}x${c.height} are not supported for codec '${this.encodingConfig.codec}'; both width and height must be even numbers. Make sure to round your dimensions to the nearest even number.`);
          try {
            if ((await VideoEncoder.isConfigSupported(c)).supported) {
              n = o;
              break;
            }
          } catch {
          }
        }
        if (!n) {
          if (typeof VideoEncoder > "u") throw new Error(mn("VideoEncoder"));
          let o = r[0].config, c = r.map(({ config: l, quantizer: u }) => u !== null ? `quantizer ${u}` : `${l.bitrate} bps`);
          throw new Error(`This specific encoder configuration (${o.codec}, ${c.join(" / ")}, ${o.width}x${o.height}, hardware acceleration: ${o.hardwareAcceleration ?? "no-preference"}) is not supported in this environment. Consider using another codec or changing your video parameters.`);
        }
        let s = n.config;
        n.quantizer !== null ? this.defaultEncodeOptions = bl(this.encodingConfig.codec, n.quantizer) : this.source._nominalBitrate = s.bitrate ?? null, a ? (this.customEncoder = new a(), this.customEncoder.codec = this.encodingConfig.codec, this.customEncoder.config = s, this.customEncoder.onPacket = (o, c) => {
          if (!(o instanceof ee)) throw new TypeError("The first argument passed to onPacket must be an EncodedPacket.");
          if (c !== void 0 && (!c || typeof c != "object")) throw new TypeError("The second argument passed to onPacket must be an object or undefined.");
          vu(this.source._connectedTrack, o), this.encodingConfig.onEncodedPacket?.(o, c), this.lastMuxerPromise = this.muxer.addEncodedVideoPacket(this.source._connectedTrack, o, c).catch((l) => {
            this.setError(l);
          });
        }, this.customEncoder.onError = (o) => {
          this.setError(o);
        }, await this.customEncoder.init()) : (this.encoderConfig = s, this.encodingConfig.codec === "avc" && Wt() && (this.chunkTimestampsAreShiftedByDuration = await Eg()), this.createWebCodecsEncoders()), b(this.source._connectedTrack), this.muxer = this.source._connectedTrack.output._muxer, this.encoderInitialized = true;
      })(), this.ensureEncoderPromise.catch((e) => this.setError(e));
    }
    createWebCodecsEncoders() {
      let t = this.encoderConfig;
      b(t);
      let e = [], r = [], n = 0, a = 0, s = (c, l) => {
        if (Ed(c)) {
          this.encodersReclaimed = true;
          return;
        }
        c.stack = l, this.setError(c);
      }, o = new Error("Encoding error").stack;
      if (this.encoder = new VideoEncoder({ output: (c, l) => {
        try {
          if (!this.alphaEncoder) {
            this.addPacket(c, null, l);
            return;
          }
          let u = this.alphaFrameQueue.shift();
          b(u !== void 0), u ? (this.alphaEncoder.encode(u, { ...this.defaultEncodeOptions, keyFrame: c.type === "key" }), a++, u.close(), e.push({ chunk: c, meta: l })) : a === 0 ? this.addPacket(c, null, l) : (r.push(n + a), e.push({ chunk: c, meta: l }));
        } catch (u) {
          this.setError(u);
        }
      }, error: (c) => s(c, o) }), this.encoder.configure(t), this.encodingConfig.alpha === "keep") {
        let c = new Error("Encoding error").stack;
        this.alphaEncoder = new VideoEncoder({ output: (l, u) => {
          try {
            a--;
            let d = e.shift();
            for (b(d !== void 0), this.addPacket(d.chunk, l, d.meta), n++; r.length > 0 && r[0] === n; ) {
              r.shift();
              let m = e.shift();
              b(m !== void 0), this.addPacket(m.chunk, null, m.meta);
            }
          } catch (d) {
            this.setError(d);
          }
        }, error: (l) => s(l, c) }), this.alphaEncoder.configure(t);
      }
    }
    addPacket(t, e, r) {
      let n = {};
      if (e) {
        let d = new Uint8Array(e.byteLength);
        e.copyTo(d), n.alpha = d;
      }
      let a = ee.fromEncodedChunk(t, n), s = this.encoderConfig;
      if (b(s), r?.decoderConfig && (r.decoderConfig.codec = Ti({ width: s.width, height: s.height, codec: this.encodingConfig.codec, codecDescription: r.decoderConfig.description ? G(r.decoderConfig.description) : null, colorSpace: r.decoderConfig.colorSpace ?? null, avcType: s.codec.includes("avc1.") ? 1 : s.codec.includes("avc3.") ? 3 : null, avcCodecInfo: this.encodingConfig.codec === "avc" && !r.decoderConfig.description ? mr(a.data) : null, hevcType: s.codec.includes("hev1.") ? "hev1" : s.codec.includes("hvc1.") ? "hvc1" : null, hevcCodecInfo: this.encodingConfig.codec === "hevc" && !r.decoderConfig.description ? pr(a.data) : null, vp9CodecInfo: this.encodingConfig.codec === "vp9" ? bn(a.data) : null, av1CodecInfo: this.encodingConfig.codec === "av1" ? mi(a.data) : null, proresFormat: null }), this.encodingConfig.codec === "avc" && r.decoderConfig.description && Wt())) {
        let d = fr(G(r.decoderConfig.description)), m = d?.sequenceParameterSets[0];
        if (m && m[0] === m[1]) {
          b(d), m = m.subarray(1);
          let f = d.pictureParameterSets[0];
          f && (f = f.subarray(1));
          let p = hn({ ...d, sequenceParameterSets: [m], pictureParameterSets: f ? [f] : [] });
          r.decoderConfig.description = p;
        }
      }
      let o = t.timestamp;
      this.chunkTimestampsAreShiftedByDuration && (o -= t.duration ?? 0, a = a.clone({ timestamp: o / 1e6 }));
      let c = j(this.preciseTimings, o, (d) => d.microsecondTimestamp), l = c !== -1 ? this.preciseTimings[c] : null, u = null;
      this.emittedEncoderPackets === 0 && a.type === "delta" && r?.decoderConfig && (u = fi(this.encodingConfig.codec, r.decoderConfig, a.data)), (l && l.microsecondTimestamp === o || u !== null) && (a = a.clone({ timestamp: l?.timestampIsValid ? l.timestamp : void 0, duration: l?.durationIsValid ? l.duration : void 0, type: u ?? void 0 })), vu(this.source._connectedTrack, a), this.encodingConfig.onEncodedPacket?.(a, r), this.lastMuxerPromise = this.muxer.addEncodedVideoPacket(this.source._connectedTrack, a, r).catch((d) => {
        this.setError(d);
      }), this.emittedEncoderPackets++;
    }
    recreateWebCodecsEncoders() {
      b(this.encoder), this.encoder.state !== "closed" && this.encoder.close(), this.alphaEncoder && this.alphaEncoder.state !== "closed" && this.alphaEncoder.close(), this.alphaFrameQueue.forEach((t) => t?.close()), this.alphaFrameQueue.length = 0, this.encodersReclaimed = false, this.lastMultipleOfKeyFrameInterval = null, this.createWebCodecsEncoders();
    }
    async flushAndClose(t) {
      await this.ensureEncoderPromise?.catch(() => {
      });
      try {
        if (!t) {
          this.checkForEncoderError();
          let e = await this.addMutex.acquire();
          try {
            if (this.frameRateLastSample) {
              let r = this.encodingConfig.transform.frameRate, n = Yc(this.frameRateLastEndTimestamp, r);
              await this.padFrameRate(n);
            }
          } finally {
            e();
          }
        }
        this.closed = true, t || (this.customEncoder ? this.customEncoderCallSerializer.call(() => this.customEncoder.flush()).catch((e) => this.setError(e)) : this.encoder && !this.encodersReclaimed && (await this.encoder.flush(), await this.alphaEncoder?.flush(), await Or(25)));
      } finally {
        this.closed = true, this.frameRateLastSample?.close(), this.frameRateLastSample = null, this.customEncoder ? await this.customEncoderCallSerializer.call(() => this.customEncoder.close()).catch((e) => this.setError(e)) : this.encoder && (this.encoder.state !== "closed" && this.encoder.close(), this.alphaEncoder && this.alphaEncoder.state !== "closed" && this.alphaEncoder.close(), this.alphaFrameQueue.forEach((e) => e?.close()), this.alphaFrameQueue.length = 0, this.splitter?.close());
      }
      t || (await this.lastMuxerPromise, this.checkForEncoderError());
    }
    getQueueSize() {
      return this.customEncoder ? this.addMutex.pending + this.customEncoderQueueSize : this.addMutex.pending + (this.encoder?.encodeQueueSize ?? 0);
    }
    checkForEncoderError() {
      if (this.errorSet) throw this.error;
    }
  };
  var Kf = null;
  var Eg = () => Kf ??= (async () => {
    let i14 = null, t = new VideoEncoder({ output: (e) => {
      i14 ??= e.timestamp;
    }, error: () => {
    } });
    try {
      t.configure({ codec: "avc1.64001f", width: 1280, height: 720 });
      let e = new VideoFrame(new Uint8Array(1280 * 720 * 1.5), { format: "I420", codedWidth: 1280, codedHeight: 720, timestamp: 0, duration: 500 });
      t.encode(e, { keyFrame: true }), e.close(), await t.flush();
    } catch {
      return Kf = null, false;
    } finally {
      t.state !== "closed" && t.close();
    }
    return i14 === 500;
  })();
  var Cu = null;
  var _u = class {
    constructor() {
      this.worker = null;
      this.pendingRequests = /* @__PURE__ */ new Map();
      this.nextRequestId = 0;
    }
    split(t) {
      if (!this.worker) {
        if (!Cu) {
          let n = new Blob([`(${Ig.toString()})()`], { type: "application/javascript" });
          Cu = URL.createObjectURL(n);
        }
        this.worker = new Worker(Cu), this.worker.addEventListener("message", (n) => {
          let a = n.data, s = this.pendingRequests.get(a.id);
          s && (this.pendingRequests.delete(a.id), "error" in a ? s.reject(new Error(a.error)) : s.resolve({ colorFrame: a.colorFrame, alphaFrame: a.alphaFrame }));
        }), this.worker.addEventListener("error", (n) => {
          let a = new Error(n.message || "Color/alpha splitter worker error.");
          for (let s of this.pendingRequests.values()) s.reject(a);
          this.pendingRequests.clear();
        });
      }
      let e = this.nextRequestId++, r = te();
      return this.pendingRequests.set(e, r), this.worker.postMessage({ id: e, sourceFrame: t }, { transfer: [t] }), r.promise;
    }
    close() {
      this.worker?.terminate(), this.worker = null;
      let t = new Error("Color/alpha splitter closed.");
      for (let e of this.pendingRequests.values()) e.reject(t);
      this.pendingRequests.clear();
    }
  };
  var Ig = () => {
    let i14 = null, t = Promise.resolve();
    self.addEventListener("message", (a) => {
      let { id: s, sourceFrame: o } = a.data;
      t = t.then(async () => {
        try {
          let { colorFrame: c, alphaFrame: l } = await e(o);
          self.postMessage({ id: s, colorFrame: c, alphaFrame: l }, { transfer: [c, l] });
        } catch (c) {
          self.postMessage({ id: s, error: c.message });
        } finally {
          o.close();
        }
      });
    });
    let e = async (a) => {
      let s = a.format;
      if (!s) throw new Error("CPU color/alpha splitting requires a known VideoFrame format.");
      let o = a.allocationSize();
      if ((!i14 || i14.byteLength !== o) && (i14 = new Uint8Array(o)), await a.copyTo(i14), s === "RGBA" || s === "BGRA") return r(i14, s, a);
      if (s === "I420A" || s === "I420AP10" || s === "I420AP12" || s === "I422A" || s === "I422AP10" || s === "I422AP12" || s === "I444A" || s === "I444AP10" || s === "I444AP12") return n(i14, s, a);
      throw new Error(`CPU color/alpha splitting does not support format '${s}'.`);
    }, r = (a, s, o) => {
      let c = o.visibleRect?.width ?? o.codedWidth, l = o.visibleRect?.height ?? o.codedHeight, u = c * l, d = Math.ceil(c / 2), m = Math.ceil(l / 2), f = u + d * m * 2, p = new Uint8Array(f);
      for (let k = 0, T = 3; k < u; k++, T += 4) p[k] = a[T];
      p.fill(128, u);
      let g = new VideoFrame(a, { format: s === "RGBA" ? "RGBX" : "BGRX", codedWidth: c, codedHeight: l, timestamp: o.timestamp, duration: o.duration ?? void 0 }), h = { format: "I420", codedWidth: c, codedHeight: l, timestamp: o.timestamp, duration: o.duration ?? void 0, colorSpace: { fullRange: true, matrix: "bt709", primaries: "bt709", transfer: "bt709" }, transfer: [p.buffer] }, y = new VideoFrame(p, h);
      return { colorFrame: g, alphaFrame: y };
    }, n = (a, s, o) => {
      let c = o.visibleRect?.width ?? o.codedWidth, l = o.visibleRect?.height ?? o.codedHeight, u = s.includes("P10"), d = s.includes("P12"), m = u || d ? 2 : 1, f, p;
      s.startsWith("I420") ? (f = Math.ceil(c / 2), p = Math.ceil(l / 2)) : s.startsWith("I422") ? (f = Math.ceil(c / 2), p = l) : (f = c, p = l);
      let g = c * l, h = f * p, y = g * m, k = h * m, T = g * m, S = y + k * 2, w = s.replace("A", ""), A = Math.ceil(c / 2), C = Math.ceil(l / 2), E = A * C, I = E * m, x = T + 2 * I, P = new Uint8Array(x), v = S;
      P.set(a.subarray(v, v + T), 0);
      let _ = T, F = u ? 512 : d ? 2048 : 128;
      m === 1 ? P.fill(F, _) : new Uint16Array(P.buffer, _, 2 * E).fill(F);
      let D = u ? "I420P10" : d ? "I420P12" : "I420", L = new VideoFrame(a.subarray(0, S), { format: w, codedWidth: c, codedHeight: l, timestamp: o.timestamp, duration: o.duration ?? void 0, colorSpace: o.colorSpace }), z = { format: D, codedWidth: c, codedHeight: l, timestamp: o.timestamp, duration: o.duration ?? void 0, colorSpace: { fullRange: true, matrix: "bt709", primaries: "bt709", transfer: "bt709" }, transfer: [P.buffer] }, $ = new VideoFrame(P, z);
      return { colorFrame: L, alphaFrame: $ };
    };
  };
  var Kn = class extends Yr {
    constructor(t) {
      qs(t), super(t.codec), this._encoder = new Ka(this, t);
    }
    add(t, e) {
      if (!(t instanceof et)) throw new TypeError("videoSample must be a VideoSample.");
      return this._ensureValidAdd(), this._encoder.add(t, false, e);
    }
    _flushAndClose(t) {
      return this._encoder.flushAndClose(t);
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
  var qa = 2048;
  var Ga = class {
    constructor(t, e) {
      this.source = t;
      this.encodingConfig = e;
      this.ensureEncoderPromise = null;
      this.encoderInitialized = false;
      this.encoder = null;
      this.muxer = null;
      this.lastNumberOfChannels = null;
      this.lastSampleRate = null;
      this.addMutex = new Pe();
      this.isPcmEncoder = false;
      this.outputSampleSize = null;
      this.writeOutputValue = null;
      this.pcmMeta = null;
      this.pcmStartTimestamp = 0;
      this.pcmEmittedFrames = 0;
      this.pcmReadBuffer = new ArrayBuffer(0);
      this.pcmScratchView = null;
      this.pcmScratchFrames = 0;
      this.customEncoder = null;
      this.customEncoderCallSerializer = new ei();
      this.customEncoderQueueSize = 0;
      this.lastEndSampleIndex = null;
      this.resampler = null;
      this.error = null;
      this.errorSet = false;
      this.lastMuxerPromise = Promise.resolve();
      this.closed = false;
    }
    setError(t) {
      this.errorSet || (this.error = t, this.errorSet = true);
    }
    async add(t, e) {
      let r = null;
      try {
        if (this.checkForEncoderError(), r = await this.addMutex.acquire(), this.closed) return;
        if (this.lastNumberOfChannels !== null && this.lastSampleRate !== null) {
          if (t.numberOfChannels !== this.lastNumberOfChannels || t.sampleRate !== this.lastSampleRate) throw new Error(`Audio parameters must remain constant. Expected ${this.lastNumberOfChannels} channels at ${this.lastSampleRate} Hz, got ${t.numberOfChannels} channels at ${t.sampleRate} Hz.`);
        } else this.lastNumberOfChannels = t.numberOfChannels, this.lastSampleRate = t.sampleRate;
        let n = this.encodingConfig;
        n.transform?.numberOfChannels !== void 0 || n.transform?.sampleRate !== void 0 ? (this.resampler || (this.resampler = new eo({ targetNumberOfChannels: n.transform.numberOfChannels ?? t.numberOfChannels, targetSampleRate: n.transform.sampleRate ?? t.sampleRate, onSample: async (s) => {
          await this.processAndEncode(s, true);
        } })), await this.resampler.add(t)) : await this.processAndEncode(t, e);
      } finally {
        r?.(), e && t.close();
      }
    }
    async processAndEncode(t, e) {
      let r = this.encodingConfig;
      if (r.transform?.sampleFormat !== void 0 && Em(t.format) !== r.transform.sampleFormat) {
        let n = Im(t, r.transform.sampleFormat);
        e && t.close(), t = n, e = true;
      }
      if (r.transform?.process) try {
        let n = r.transform.process(t);
        if (R(n) && (n = await n), n === null) return;
        Array.isArray(n) || (n = [n]);
        try {
          for (let a of n) if (!(a instanceof ve)) throw new TypeError("The audio process function must return an AudioSample, null, or an array of AudioSamples.");
          for (let a of n) await this.encodeSample(a, a !== t);
        } finally {
          for (let a of n) a instanceof ve && a !== t && a.close();
        }
      } finally {
        e && t.close();
      }
      else await this.encodeSample(t, e);
    }
    async encodeSample(t, e) {
      try {
        if (t.numberOfFrames === 0 || (this.encoderInitialized || (this.ensureEncoderPromise || this.ensureEncoder(t), this.encoderInitialized || await this.ensureEncoderPromise), b(this.encoderInitialized), this.closed)) return;
        {
          let r = Math.round(t.timestamp * t.sampleRate), n = Math.round((t.timestamp + t.duration) * t.sampleRate);
          if (this.lastEndSampleIndex === null) this.lastEndSampleIndex = n;
          else {
            let a = r - this.lastEndSampleIndex;
            if (a >= 64) {
              let s = wt(t.format) * t.numberOfChannels, o = new Uint8Array(s * Math.min(a, t.sampleRate));
              (t.format === "u8" || t.format === "u8-planar") && o.fill(2 ** 7);
              let c = a;
              for (; c > 0; ) {
                let l = Math.min(c, t.sampleRate), u = new ve({ data: o.subarray(0, s * l), _doNotCopy: true, format: t.format, sampleRate: t.sampleRate, numberOfChannels: t.numberOfChannels, numberOfFrames: l, timestamp: this.lastEndSampleIndex / t.sampleRate });
                await this.encodeSample(u, true), c -= l;
              }
            }
            this.lastEndSampleIndex += t.numberOfFrames;
          }
        }
        if (this.encodingConfig.onEncodedSample?.(t), this.customEncoder) {
          this.customEncoderQueueSize++;
          let r = t.clone(), n = this.customEncoderCallSerializer.call(() => this.customEncoder.encode(r)).catch((a) => this.setError(a)).finally(() => {
            this.customEncoderQueueSize--, r.close();
          });
          this.customEncoderQueueSize >= 4 && await n, await this.lastMuxerPromise;
        } else if (this.isPcmEncoder) await this.doPcmEncoding(t, e);
        else {
          b(this.encoder), this.checkForEncoderError();
          let r = t.toAudioData();
          try {
            this.encoder.encode(r);
          } finally {
            r.close();
          }
          e && t.close(), this.encoder.encodeQueueSize >= 4 && await new Promise((n) => this.encoder.addEventListener("dequeue", n, { once: true })), await this.lastMuxerPromise;
        }
      } finally {
        e && t.close();
      }
    }
    async doPcmEncoding(t, e) {
      b(this.outputSampleSize), b(this.writeOutputValue);
      let { numberOfChannels: r, numberOfFrames: n, sampleRate: a, timestamp: s } = t;
      this.pcmMeta || (this.pcmMeta = { decoderConfig: { codec: this.encodingConfig.codec, numberOfChannels: r, sampleRate: a } }, this.pcmStartTimestamp = s);
      let o = t.format === "s32" || t.format === "s32-planar", c = o ? "s32" : "f32", l = o ? 1 / 2147483648 : 1, u = t.allocationSize({ planeIndex: 0, format: c });
      this.pcmReadBuffer.byteLength < u && (this.pcmReadBuffer = new ArrayBuffer(u));
      let d = o ? new Int32Array(this.pcmReadBuffer, 0, u / 4) : new Float32Array(this.pcmReadBuffer, 0, u / 4);
      t.copyTo(d, { planeIndex: 0, format: c }), e && t.close();
      let m = 0;
      for (; m < n; ) {
        this.pcmScratchView ??= new DataView(new ArrayBuffer(qa * r * this.outputSampleSize));
        let f = Math.min(qa - this.pcmScratchFrames, n - m), p = this.pcmScratchFrames * r, g = m * r;
        for (let h = 0; h < f * r; h++) this.writeOutputValue(this.pcmScratchView, (p + h) * this.outputSampleSize, d[g + h] * l);
        this.pcmScratchFrames += f, m += f, this.pcmScratchFrames === qa && await this.emitPcmScratchPacket();
      }
    }
    async emitPcmScratchPacket() {
      b(this.outputSampleSize), b(this.pcmScratchView), b(this.pcmMeta?.decoderConfig);
      let { numberOfChannels: t, sampleRate: e } = this.pcmMeta.decoderConfig, r = this.pcmScratchFrames * t * this.outputSampleSize, n = new ee(new Uint8Array(this.pcmScratchView.buffer, 0, r), "key", this.pcmStartTimestamp + this.pcmEmittedFrames / e, this.pcmScratchFrames / e);
      this.pcmEmittedFrames += this.pcmScratchFrames, this.pcmScratchView = null, this.pcmScratchFrames = 0, this.encodingConfig.onEncodedPacket?.(n, this.pcmMeta), await this.muxer.addEncodedAudioPacket(this.source._connectedTrack, n, this.pcmMeta);
    }
    ensureEncoder(t) {
      this.ensureEncoderPromise = (async () => {
        let { format: e, numberOfChannels: r, sampleRate: n, timestamp: a } = t, s = yi(this.encodingConfig.quality, this.encodingConfig.bitrate), o = gl({ numberOfChannels: r, sampleRate: n, ...this.encodingConfig, quality: s });
        this.encodingConfig.onEncoderConfig?.(o), this.source._nominalBitrate = o.bitrate ?? null;
        let c = An.find((l) => l.supports(this.encodingConfig.codec, o));
        if (c) this.customEncoder = new c(), this.customEncoder.codec = this.encodingConfig.codec, this.customEncoder.config = o, this.customEncoder.onPacket = (l, u) => {
          if (!(l instanceof ee)) throw new TypeError("The first argument passed to onPacket must be an EncodedPacket.");
          if (u !== void 0 && (!u || typeof u != "object")) throw new TypeError("The second argument passed to onPacket must be an object or undefined.");
          this.encodingConfig.onEncodedPacket?.(l, u), this.lastMuxerPromise = this.muxer.addEncodedAudioPacket(this.source._connectedTrack, l, u).catch((d) => {
            this.setError(d);
          });
        }, this.customEncoder.onError = (l) => {
          this.setError(l);
        }, await this.customEncoder.init();
        else if (oe.includes(this.encodingConfig.codec)) this.initPcmEncoder();
        else {
          if (typeof AudioEncoder > "u") throw new Error(mn("AudioEncoder"));
          let l;
          try {
            l = (await AudioEncoder.isConfigSupported(o)).supported ?? false;
          } catch {
            l = false;
          }
          if (!l) throw new Error(`This specific encoder configuration (${o.codec}, ${o.bitrate} bps, ${o.numberOfChannels} channels, ${o.sampleRate} Hz) is not supported in this environment. Consider using another codec or changing your audio parameters.`);
          let d = await vg(this.encodingConfig.codec, o.codec) / o.sampleRate, m = 0, f = new Error("Encoding error").stack;
          this.encoder = new AudioEncoder({ output: (p, g) => {
            try {
              if (g?.decoderConfig && (Qf(this.encodingConfig.codec, o, g.decoderConfig), this.encodingConfig.codec === "opus" && g.decoderConfig.description)) {
                let y = G(g.decoderConfig.description);
                m = hr(y).preSkip / tt;
              }
              let h = ee.fromEncodedChunk(p);
              h = h.clone({ timestamp: Mt(h.timestamp - d - m, o.sampleRate), duration: p.duration != null ? Mt(h.duration, o.sampleRate) : void 0 }), Wt() && (m = 0), this.encodingConfig.onEncodedPacket?.(h, g), this.lastMuxerPromise = this.muxer.addEncodedAudioPacket(this.source._connectedTrack, h, g).catch((y) => {
                this.setError(y);
              });
            } catch (h) {
              this.setError(h);
            }
          }, error: (p) => {
            p.stack = f, this.setError(p);
          } }), this.encoder.configure(o), this.encodingConfig.codec === "aac" && Je() && Gf(this.encoder, e, r, n, a);
        }
        b(this.source._connectedTrack), this.muxer = this.source._connectedTrack.output._muxer, this.encoderInitialized = true;
      })(), this.ensureEncoderPromise.catch((e) => this.setError(e));
    }
    initPcmEncoder() {
      this.isPcmEncoder = true;
      let t = this.encodingConfig.codec, { dataType: e, sampleSize: r, littleEndian: n } = Fe(t);
      switch (this.outputSampleSize = r, r) {
        case 1:
          e === "unsigned" ? this.writeOutputValue = (a, s, o) => a.setUint8(s, ne(Math.round(o * 128) + 128, 0, 255)) : e === "signed" ? this.writeOutputValue = (a, s, o) => {
            a.setInt8(s, ne(Math.round(o * 128), -128, 127));
          } : e === "ulaw" ? this.writeOutputValue = (a, s, o) => {
            let c = ne(Math.round(o * 32768), -32768, 32767);
            a.setUint8(s, um(c));
          } : e === "alaw" ? this.writeOutputValue = (a, s, o) => {
            let c = ne(Math.round(o * 32768), -32768, 32767);
            a.setUint8(s, mm(c));
          } : b(false);
          break;
        case 2:
          e === "unsigned" ? this.writeOutputValue = (a, s, o) => a.setUint16(s, ne(Math.round(o * 32768) + 32768, 0, 65535), n) : e === "signed" ? this.writeOutputValue = (a, s, o) => a.setInt16(s, ne(Math.round(o * 32768), -32768, 32767), n) : b(false);
          break;
        case 3:
          e === "unsigned" ? this.writeOutputValue = (a, s, o) => Mi(a, s, ne(Math.round(o * 8388608) + 8388608, 0, 16777215), n) : e === "signed" ? this.writeOutputValue = (a, s, o) => Td(a, s, ne(Math.round(o * 8388608), -8388608, 8388607), n) : b(false);
          break;
        case 4:
          e === "unsigned" ? this.writeOutputValue = (a, s, o) => a.setUint32(s, ne(Math.round(o * 2147483648) + 2147483648, 0, 4294967295), n) : e === "signed" ? this.writeOutputValue = (a, s, o) => a.setInt32(s, ne(Math.round(o * 2147483648), -2147483648, 2147483647), n) : e === "float" ? this.writeOutputValue = (a, s, o) => a.setFloat32(s, o, n) : b(false);
          break;
        case 8:
          e === "float" ? this.writeOutputValue = (a, s, o) => a.setFloat64(s, o, n) : b(false);
          break;
        default:
          Z(r), b(false);
      }
    }
    async flushAndClose(t) {
      await this.ensureEncoderPromise?.catch(() => {
      });
      try {
        if (!t) {
          this.checkForEncoderError();
          let e = await this.addMutex.acquire();
          try {
            this.resampler && await this.resampler.finalize(), this.pcmScratchFrames > 0 && await this.emitPcmScratchPacket();
          } finally {
            e();
          }
        }
        this.closed = true, t || (this.customEncoder ? this.customEncoderCallSerializer.call(() => this.customEncoder.flush()).catch((e) => this.setError(e)) : this.encoder && await this.encoder.flush());
      } finally {
        this.closed = true, this.resampler = null, this.customEncoder ? await this.customEncoderCallSerializer.call(() => this.customEncoder.close()).catch((e) => this.setError(e)) : this.encoder && this.encoder.state !== "closed" && this.encoder.close();
      }
      t || (await this.lastMuxerPromise, this.checkForEncoderError());
    }
    getQueueSize() {
      return this.customEncoder ? this.addMutex.pending + this.customEncoderQueueSize : this.isPcmEncoder ? this.addMutex.pending : this.addMutex.pending + (this.encoder?.encodeQueueSize ?? 0);
    }
    checkForEncoderError() {
      if (this.errorSet) throw this.error;
    }
  };
  var Pu = /* @__PURE__ */ new Map();
  var vg = (i14, t) => {
    let e = Pu.get(t);
    return e || (e = (async () => {
      let a = { codec: t, numberOfChannels: 1, sampleRate: 48e3, ...Xs(i14) }, s = 4096, o = 2 * s, c = "f32-planar", l = [], u = null, d = null, m = -1 / 0, f = 0, p = null, g = new AudioEncoder({ output: (k, T) => {
        T?.decoderConfig && (u ??= T.decoderConfig), l.push(k);
      }, error: (k) => {
        p ??= k;
      } }), h = new AudioDecoder({ output: (k) => {
        let T = new Float32Array(k.numberOfFrames);
        k.copyTo(T, { planeIndex: 0, format: c }), k.close();
        for (let S = 0; S < T.length; S++) T[S] > m && (m = T[S], d = f + S);
        f += T.length;
      }, error: (k) => {
        p ??= k;
      } });
      try {
        g.configure(a), i14 === "aac" && Je() && Gf(g, c, 1, 48e3, 0);
        let k = new Float32Array(1 * o);
        k[s] = 1;
        let T = new AudioData({ data: k, format: c, numberOfChannels: 1, numberOfFrames: o, sampleRate: 48e3, timestamp: 0 });
        g.encode(T), T.close(), await g.flush(), b(u), Qf(i14, a, u), h.configure(u);
        for (let S of l) h.decode(S);
        await h.flush();
      } catch (k) {
        throw p ?? k;
      } finally {
        g.state !== "closed" && g.close(), h.state !== "closed" && h.close();
      }
      b(d !== null);
      let y = Math.round(l[0].timestamp / 1e6 * 48e3);
      return d - s + y;
    })(), Pu.set(t, e), e.catch(() => Pu.delete(t)), e);
  };
  var Gf = (i14, t, e, r, n) => {
    let s = wt(t), o = new Uint8Array(s * 1024 * e);
    (t === "u8" || t === "u8-planar") && o.fill(2 ** 7);
    let c = new AudioData({ data: o, format: t, numberOfChannels: e, numberOfFrames: 1024, sampleRate: r, timestamp: Math.round(1e6 * (n - 1024 / r)) });
    i14.encode(c), c.close();
  };
  var Qf = (i14, t, e) => {
    if (i14 === "aac") {
      if (e.description && e.description.byteLength > 0 && G(e.description)[0] === 3) {
        let { decoderSpecificInfo: n } = po(xe.tempFromBytes(G(e.description)));
        e.description = n ?? void 0;
      }
      let r = false;
      if (!e.description || e.description.byteLength < 2 ? r = true : r = Tt(G(e.description)).objectType === 0, r) {
        let n = Number(J(t.codec.split(".")));
        e.description = oi({ objectType: n, outputNumberOfChannels: e.numberOfChannels, outputSampleRate: e.sampleRate, programConfigElement: null });
      }
    }
  };
  var Qa = class extends Zr {
    constructor(t) {
      Ks(t), super(t.codec), this._encoder = new Ga(this, t);
    }
    add(t) {
      if (!(t instanceof ve)) throw new TypeError("audioSample must be an AudioSample.");
      return this._ensureValidAdd(), this._encoder.add(t, false);
    }
    _flushAndClose(t) {
      return this._encoder.flushAndClose(t);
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
  var jf = [{ maxPictureSize: 36864, maxBitrate: 128e3, tier: "L", level: 30 }, { maxPictureSize: 122880, maxBitrate: 15e5, tier: "L", level: 60 }, { maxPictureSize: 245760, maxBitrate: 3e6, tier: "L", level: 63 }, { maxPictureSize: 552960, maxBitrate: 6e6, tier: "L", level: 90 }, { maxPictureSize: 983040, maxBitrate: 1e7, tier: "L", level: 93 }, { maxPictureSize: 2228224, maxBitrate: 12e6, tier: "L", level: 120 }, { maxPictureSize: 2228224, maxBitrate: 3e7, tier: "H", level: 120 }, { maxPictureSize: 2228224, maxBitrate: 2e7, tier: "L", level: 123 }, { maxPictureSize: 2228224, maxBitrate: 5e7, tier: "H", level: 123 }, { maxPictureSize: 8912896, maxBitrate: 25e6, tier: "L", level: 150 }, { maxPictureSize: 8912896, maxBitrate: 1e8, tier: "H", level: 150 }, { maxPictureSize: 8912896, maxBitrate: 4e7, tier: "L", level: 153 }, { maxPictureSize: 8912896, maxBitrate: 16e7, tier: "H", level: 153 }, { maxPictureSize: 8912896, maxBitrate: 6e7, tier: "L", level: 156 }, { maxPictureSize: 8912896, maxBitrate: 24e7, tier: "H", level: 156 }, { maxPictureSize: 35651584, maxBitrate: 6e7, tier: "L", level: 180 }, { maxPictureSize: 35651584, maxBitrate: 24e7, tier: "H", level: 180 }, { maxPictureSize: 35651584, maxBitrate: 12e7, tier: "L", level: 183 }, { maxPictureSize: 35651584, maxBitrate: 48e7, tier: "H", level: 183 }, { maxPictureSize: 35651584, maxBitrate: 24e7, tier: "L", level: 186 }, { maxPictureSize: 35651584, maxBitrate: 8e8, tier: "H", level: 186 }];
  var zi = [{ maxPictureSize: 36864, maxBitrate: 2e5, level: 10 }, { maxPictureSize: 73728, maxBitrate: 8e5, level: 11 }, { maxPictureSize: 122880, maxBitrate: 18e5, level: 20 }, { maxPictureSize: 245760, maxBitrate: 36e5, level: 21 }, { maxPictureSize: 552960, maxBitrate: 72e5, level: 30 }, { maxPictureSize: 983040, maxBitrate: 12e6, level: 31 }, { maxPictureSize: 2228224, maxBitrate: 18e6, level: 40 }, { maxPictureSize: 2228224, maxBitrate: 3e7, level: 41 }, { maxPictureSize: 8912896, maxBitrate: 6e7, level: 50 }, { maxPictureSize: 8912896, maxBitrate: 12e7, level: 51 }, { maxPictureSize: 8912896, maxBitrate: 18e7, level: 52 }, { maxPictureSize: 35651584, maxBitrate: 18e7, level: 60 }, { maxPictureSize: 35651584, maxBitrate: 24e7, level: 61 }, { maxPictureSize: 35651584, maxBitrate: 48e7, level: 62 }];
  var dc = [{ maxPictureSize: 147456, maxHSize: 2048, maxVSize: 1152, maxBitrate: 15e5, tier: "M", level: 0 }, { maxPictureSize: 278784, maxHSize: 2816, maxVSize: 1584, maxBitrate: 3e6, tier: "M", level: 1 }, { maxPictureSize: 665856, maxHSize: 4352, maxVSize: 2448, maxBitrate: 6e6, tier: "M", level: 4 }, { maxPictureSize: 1065024, maxHSize: 5504, maxVSize: 3096, maxBitrate: 1e7, tier: "M", level: 5 }, { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 12e6, tier: "M", level: 8 }, { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 3e7, tier: "H", level: 8 }, { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 2e7, tier: "M", level: 9 }, { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 5e7, tier: "H", level: 9 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 3e7, tier: "M", level: 12 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 1e8, tier: "H", level: 12 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 4e7, tier: "M", level: 13 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 16e7, tier: "H", level: 13 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 6e7, tier: "M", level: 14 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 24e7, tier: "H", level: 14 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 6e7, tier: "M", level: 15 }, { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 24e7, tier: "H", level: 15 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 6e7, tier: "M", level: 16 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 24e7, tier: "H", level: 16 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 1e8, tier: "M", level: 17 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 48e7, tier: "H", level: 17 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 16e7, tier: "M", level: 18 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 8e8, tier: "H", level: 18 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 16e7, tier: "M", level: 19 }, { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 8e8, tier: "H", level: 19 }];
  var Xf = ".01.01.01.01.00";
  var $f = ".0.110.01.01.01.0";
  var Wr = ["ap4x", "ap4h", "apch", "apcn", "apcs", "apco"];
  var xa = ["dtsc", "dtsh", "dtsl", "dtse"];
  var Bg = [{ fourCc: "apco", bitrate: 45e6, alpha: false }, { fourCc: "apcs", bitrate: 102e6, alpha: false }, { fourCc: "apcn", bitrate: 147e6, alpha: false }, { fourCc: "apch", bitrate: 22e7, alpha: false }, { fourCc: "ap4h", bitrate: 33e7, alpha: true }, { fourCc: "ap4x", bitrate: 5e8, alpha: true }];
  var Us = (i14, t, e, r, n) => {
    if (i14 === "avc") {
      let a = Je(), s = a ? 66 : 100, o = Math.ceil(t / 16) * Math.ceil(e / 16), c = aa.find((f) => o <= f.maxMacroblocks && r <= f.maxBitrate) ?? J(aa), l = c ? c.level : 0, u = s.toString(16).padStart(2, "0"), d = a ? "40" : "00", m = l.toString(16).padStart(2, "0");
      return `avc1.${u}${d}${m}`;
    } else if (i14 === "hevc") {
      let a = "", o = "6", c = t * e, l = jf.find((d) => c <= d.maxPictureSize && r <= d.maxBitrate) ?? J(jf);
      return `hvc1.${a}1.${o}.${l.tier}${l.level}.B0`;
    } else {
      if (i14 === "vp8") return "vp8";
      if (i14 === "vp9") {
        let a = "00", s = t * e, o = zi.find((l) => s <= l.maxPictureSize && r <= l.maxBitrate) ?? J(zi);
        return `vp09.${a}.${o.level.toString().padStart(2, "0")}.08`;
      } else if (i14 === "av1") {
        let s = t * e, o = dc.find((u) => s <= u.maxPictureSize && t <= u.maxHSize && e <= u.maxVSize && r <= u.maxBitrate) ?? J(dc);
        return `av01.0.${o.level.toString().padStart(2, "0")}${o.tier}.08`;
      } else if (i14 === "prores") {
        let s = Math.pow(t * e / 2073600, 0.95), o = Bg.filter((u) => u.alpha === n), c = o[0].fourCc, l = 1 / 0;
        for (let { fourCc: u, bitrate: d } of o) {
          let m = Math.abs(d * s - r);
          m < l && (l = m, c = u);
        }
        return c;
      } else Z(i14);
    }
    throw new TypeError(`Unhandled codec '${String(i14)}'.`);
  };
  var mc = (i14) => {
    let t = i14.split("."), n = (1 << 7) + 1, a = Number(t[1]), s = t[2], o = Number(s.slice(0, -1)), c = (a << 5) + o, l = s.slice(-1) === "H" ? 1 : 0, u = Number(t[3]), d = u === 8 ? 0 : 1, m = u === 12 ? 1 : 0, f = t[4] ? Number(t[4]) : 0, p = t[5] ? Number(t[5][0]) : 1, g = t[5] ? Number(t[5][1]) : 1, h = t[5] ? Number(t[5][2]) : 0, y = (l << 7) + (d << 6) + (m << 5) + (f << 4) + (p << 3) + (g << 2) + h;
    return [n, c, y, 0];
  };
  var Ti = (i14) => {
    let { codec: t, codecDescription: e, colorSpace: r, avcCodecInfo: n, hevcCodecInfo: a, vp9CodecInfo: s, av1CodecInfo: o, proresFormat: c } = i14;
    if (t === "avc") {
      if (b(i14.avcType !== null), n) {
        let l = new Uint8Array([n.avcProfileIndication, n.profileCompatibility, n.avcLevelIndication]);
        return `avc${i14.avcType}.${ni(l)}`;
      }
      if (!e || e.byteLength < 4) throw new TypeError("AVC decoder description is not provided or is not at least 4 bytes long.");
      return `avc${i14.avcType}.${ni(e.subarray(1, 4))}`;
    } else if (t === "hevc") {
      b(i14.hevcType !== null);
      let l, u, d, m, f, p;
      if (a) l = a.generalProfileSpace, u = a.generalProfileIdc, d = Qc(a.generalProfileCompatibilityFlags), m = a.generalTierFlag, f = a.generalLevelIdc, p = [...a.generalConstraintIndicatorFlags];
      else {
        if (!e || e.byteLength < 23) throw new TypeError("HEVC decoder description is not provided or is not at least 23 bytes long.");
        let h = N(e), y = h.getUint8(1);
        l = y >> 6 & 3, u = y & 31, d = Qc(h.getUint32(2)), m = y >> 5 & 1, f = h.getUint8(12), p = [];
        for (let k = 0; k < 6; k++) p.push(h.getUint8(6 + k));
      }
      let g = `${i14.hevcType}.`;
      for (g += ["", "A", "B", "C"][l] + u, g += ".", g += d.toString(16).toUpperCase(), g += ".", g += m === 0 ? "L" : "H", g += f; p.length > 0 && p[p.length - 1] === 0; ) p.pop();
      return p.length > 0 && (g += ".", g += p.map((h) => h.toString(16).toUpperCase()).join(".")), g;
    } else {
      if (t === "vp8") return "vp8";
      if (t === "vp9") {
        let l = i14.width * i14.height, u = J(zi).level;
        for (let S of zi) if (l <= S.maxPictureSize) {
          u = S.level;
          break;
        }
        if (!s) return `vp09.00.${u.toString().padStart(2, "0")}.08`;
        let d = s.profile.toString().padStart(2, "0"), m = (s.level === 0 ? u : s.level).toString().padStart(2, "0"), f = s.bitDepth.toString().padStart(2, "0"), p = s.chromaSubsampling.toString().padStart(2, "0"), g = s.colourPrimaries.toString().padStart(2, "0"), h = s.transferCharacteristics.toString().padStart(2, "0"), y = s.matrixCoefficients.toString().padStart(2, "0"), k = s.videoFullRangeFlag.toString().padStart(2, "0"), T = `vp09.${d}.${m}.${f}.${p}`;
        return T += `.${g}.${h}.${y}.${k}`, T.endsWith(Xf) && (T = T.slice(0, -Xf.length)), T;
      } else if (t === "av1") {
        if (!o) {
          let S = i14.width * i14.height, w = J(dc).level;
          for (let A of dc) if (S <= A.maxPictureSize && i14.width <= A.maxHSize && i14.height <= A.maxVSize) {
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
  var ho = (i14) => {
    switch (i14.codec) {
      case "avc":
        {
          let t = i14.avcCodecInfo?.sequenceParameterSets[0];
          if (!t && i14.codecDescription && (t = fr(i14.codecDescription)?.sequenceParameterSets[0]), t) {
            let e = Gt(t);
            if (e) return { primaries: bt[e.colourPrimaries], transfer: yt[e.transferCharacteristics], matrix: kt[e.matrixCoefficients], fullRange: !!e.fullRangeFlag };
          }
        }
        break;
      case "hevc":
        {
          let t = i14.hevcCodecInfo?.arrays.find((e) => e.nalUnitType === 33)?.nalUnits[0];
          if (!t && i14.codecDescription && (t = gn(i14.codecDescription)?.arrays.find((e) => e.nalUnitType === 33)?.nalUnits[0]), t) {
            let e = Ni(t);
            if (e) return { primaries: bt[e.colourPrimaries], transfer: yt[e.transferCharacteristics], matrix: kt[e.matrixCoefficients], fullRange: !!e.fullRangeFlag };
          }
        }
        break;
      case "vp8":
        break;
      case "vp9":
        if (i14.vp9CodecInfo) return { primaries: bt[i14.vp9CodecInfo.colourPrimaries], transfer: yt[i14.vp9CodecInfo.transferCharacteristics], matrix: kt[i14.vp9CodecInfo.matrixCoefficients], fullRange: !!i14.vp9CodecInfo.videoFullRangeFlag };
        break;
      case "av1":
        if (i14.av1CodecInfo) return { primaries: bt[i14.av1CodecInfo.colourPrimaries], transfer: yt[i14.av1CodecInfo.transferCharacteristics], matrix: kt[i14.av1CodecInfo.matrixCoefficients], fullRange: !!i14.av1CodecInfo.videoFullRangeFlag };
        break;
      case "prores":
        if (i14.proresCodecInfo) return { primaries: bt[i14.proresCodecInfo.colourPrimaries], transfer: yt[i14.proresCodecInfo.transferCharacteristics], matrix: i14.proresCodecInfo.matrixCoefficients === 0 ? void 0 : kt[i14.proresCodecInfo.matrixCoefficients], fullRange: i14.proresCodecInfo.fullRange };
        break;
    }
    return { primaries: void 0, transfer: void 0, matrix: void 0, fullRange: void 0 };
  };
  var zs = (i14) => {
    if (i14 === "aac") return "mp4a.40.2";
    if (i14 === "mp3") return "mp3";
    if (i14 === "opus") return "opus";
    if (i14 === "vorbis") return "vorbis";
    if (i14 === "flac") return "flac";
    if (i14 === "ac3") return "ac-3";
    if (i14 === "eac3") return "ec-3";
    if (i14 === "dts") return "dtsc";
    if (i14 === "truehd") return "mlpa";
    if (oe.includes(i14)) return i14;
    throw new TypeError(`Unhandled codec '${i14}'.`);
  };
  var In = (i14) => {
    let { codec: t, codecDescription: e, aacCodecInfo: r, dtsFormat: n } = i14;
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
  var uc = (i14, t) => {
    switch (i14) {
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
        Z(i14), b(false);
    }
  };
  var Zf = (i14, t) => {
    switch (i14) {
      case "aac":
        return 1024;
      case "opus":
        return 0.02 * t;
      case "mp3":
        return 576;
      case "vorbis":
        return 256;
      case "flac":
        return 1152;
      case "ac3":
        return 1536;
      case "eac3":
        return 256;
      case "dts":
        return 512;
      case "truehd":
        return 40;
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
        return qa;
      default:
        Z(i14), b(false);
    }
  };
  var tt = 48e3;
  var Du = 0.4;
  var Jf = /^pcm-([usf])(\d+)(be)?$/;
  var Fe = (i14) => {
    if (b(oe.includes(i14)), i14 === "ulaw") return { dataType: "ulaw", sampleSize: 1, littleEndian: true, silentValue: 255 };
    if (i14 === "alaw") return { dataType: "alaw", sampleSize: 1, littleEndian: true, silentValue: 213 };
    let t = Jf.exec(i14);
    b(t);
    let e;
    t[1] === "u" ? e = "unsigned" : t[1] === "s" ? e = "signed" : e = "float";
    let r = Number(t[2]) / 8, n = t[3] !== "be", a = i14 === "pcm-u8" ? 2 ** 7 : 0;
    return { dataType: e, sampleSize: r, littleEndian: n, silentValue: a };
  };
  var at = (i14) => i14.startsWith("avc1") || i14.startsWith("avc3") ? "avc" : i14.startsWith("hev1") || i14.startsWith("hvc1") ? "hevc" : i14 === "vp8" ? "vp8" : i14.startsWith("vp09") ? "vp9" : i14.startsWith("av01") ? "av1" : Wr.includes(i14) ? "prores" : i14 === "mp3" || i14 === "mp4a.69" || i14 === "mp4a.6B" || i14 === "mp4a.6b" || i14 === "mp4a.40.34" ? "mp3" : i14.startsWith("mp4a.40.") || i14 === "mp4a.67" ? "aac" : i14 === "opus" || i14 === "Opus" ? "opus" : i14 === "vorbis" ? "vorbis" : i14 === "flac" || i14 === "fLaC" ? "flac" : i14 === "ac-3" || i14 === "ac3" ? "ac3" : i14 === "ec-3" || i14 === "eac3" ? "eac3" : xa.includes(i14) ? "dts" : i14 === "mlpa" ? "truehd" : i14 === "ulaw" ? "ulaw" : i14 === "alaw" ? "alaw" : Jf.test(i14) ? i14 : i14 === "webvtt" ? "webvtt" : null;
  var Om = (i14) => i14 === "avc" ? { avc: { format: "avc" } } : i14 === "hevc" ? { hevc: { format: "hevc" } } : {};
  var Xs = (i14) => i14 === "aac" ? { aac: { format: "aac" } } : i14 === "opus" ? { opus: { format: "opus" } } : {};
  var Og = ["avc1", "avc3", "hev1", "hvc1", "vp8", "vp09", "av01", ...Wr];
  var Dg = /^(avc1|avc3)\.[0-9a-fA-F]{6}$/;
  var Vg = /^(hev1|hvc1)\.(?:[ABC]?\d+)\.[0-9a-fA-F]{1,8}\.[LH]\d+(?:\.[0-9a-fA-F]{1,2}){0,6}$/;
  var Ug = /^vp09(?:\.\d{2}){3}(?:(?:\.\d{2}){5})?$/;
  var zg = /^av01\.\d\.\d{2}[MH]\.\d{2}(?:\.\d\.\d{3}\.\d{2}\.\d{2}\.\d{2}\.\d)?$/;
  var Cr = (i14, t) => {
    if (!i14) throw new TypeError("Video chunk metadata must be provided.");
    if (typeof i14 != "object") throw new TypeError("Video chunk metadata must be an object.");
    if (!i14.decoderConfig) throw new TypeError("Video chunk metadata must include a decoder configuration.");
    if (typeof i14.decoderConfig != "object") throw new TypeError("Video chunk metadata decoder configuration must be an object.");
    if (typeof i14.decoderConfig.codec != "string") throw new TypeError("Video chunk metadata decoder configuration must specify a codec string.");
    if (!Og.some((e) => i14.decoderConfig.codec.startsWith(e))) throw new TypeError("Video chunk metadata decoder configuration codec string must be a valid video codec string as specified in the Mediabunny Codec Registry.");
    if (!Number.isInteger(i14.decoderConfig.codedWidth) || i14.decoderConfig.codedWidth <= 0) throw new TypeError("Video chunk metadata decoder configuration must specify a valid codedWidth (positive integer).");
    if (!Number.isInteger(i14.decoderConfig.codedHeight) || i14.decoderConfig.codedHeight <= 0) throw new TypeError("Video chunk metadata decoder configuration must specify a valid codedHeight (positive integer).");
    if (i14.decoderConfig.displayAspectWidth !== void 0 && (!Number.isInteger(i14.decoderConfig.displayAspectWidth) || i14.decoderConfig.displayAspectWidth <= 0)) throw new TypeError("Video chunk metadata decoder configuration displayAspectWidth, when defined, must be a positive integer.");
    if (i14.decoderConfig.displayAspectHeight !== void 0 && (!Number.isInteger(i14.decoderConfig.displayAspectHeight) || i14.decoderConfig.displayAspectHeight <= 0)) throw new TypeError("Video chunk metadata decoder configuration displayAspectHeight, when defined, must be a positive integer.");
    if (i14.decoderConfig.displayAspectWidth !== void 0 != (i14.decoderConfig.displayAspectHeight !== void 0)) throw new TypeError("Video chunk metadata decoder configuration must specify both displayAspectWidth and displayAspectHeight, or neither.");
    if (i14.decoderConfig.description !== void 0 && !Rr(i14.decoderConfig.description)) throw new TypeError("Video chunk metadata decoder configuration description, when defined, must be an ArrayBuffer or an ArrayBuffer view.");
    if (i14.decoderConfig.colorSpace !== void 0) {
      let { colorSpace: e } = i14.decoderConfig;
      if (typeof e != "object") throw new TypeError("Video chunk metadata decoder configuration colorSpace, when provided, must be an object.");
      let r = Object.keys(vt);
      if (e.primaries != null && !r.includes(e.primaries)) throw new TypeError(`Video chunk metadata decoder configuration colorSpace primaries, when defined, must be one of ${r.join(", ")}.`);
      let n = Object.keys(_t);
      if (e.transfer != null && !n.includes(e.transfer)) throw new TypeError(`Video chunk metadata decoder configuration colorSpace transfer, when defined, must be one of ${n.join(", ")}.`);
      let a = Object.keys(Rt);
      if (e.matrix != null && !a.includes(e.matrix)) throw new TypeError(`Video chunk metadata decoder configuration colorSpace matrix, when defined, must be one of ${a.join(", ")}.`);
      if (e.fullRange != null && typeof e.fullRange != "boolean") throw new TypeError("Video chunk metadata decoder configuration colorSpace fullRange, when defined, must be a boolean.");
    }
    if (i14.decoderConfig.codec.startsWith("avc1") || i14.decoderConfig.codec.startsWith("avc3")) {
      if (!Dg.test(i14.decoderConfig.codec)) throw new TypeError("Video chunk metadata decoder configuration codec string for AVC must be a valid AVC codec string as specified in Section 3.4 of RFC 6381.");
    } else if (i14.decoderConfig.codec.startsWith("hev1") || i14.decoderConfig.codec.startsWith("hvc1")) {
      if (!Vg.test(i14.decoderConfig.codec)) throw new TypeError("Video chunk metadata decoder configuration codec string for HEVC must be a valid HEVC codec string as specified in Section E.3 of ISO 14496-15.");
    } else if (i14.decoderConfig.codec.startsWith("vp8")) {
      if (i14.decoderConfig.codec !== "vp8") throw new TypeError('Video chunk metadata decoder configuration codec string for VP8 must be "vp8".');
    } else if (i14.decoderConfig.codec.startsWith("vp09")) {
      if (!Ug.test(i14.decoderConfig.codec)) throw new TypeError('Video chunk metadata decoder configuration codec string for VP9 must be a valid VP9 codec string as specified in Section "Codecs Parameter String" of https://www.webmproject.org/vp9/mp4/.');
    } else if (i14.decoderConfig.codec.startsWith("av01")) {
      if (!zg.test(i14.decoderConfig.codec)) throw new TypeError('Video chunk metadata decoder configuration codec string for AV1 must be a valid AV1 codec string as specified in Section "Codecs Parameter String" of https://aomediacodec.github.io/av1-isobmff/.');
    } else if (Wr.some((e) => i14.decoderConfig.codec.startsWith(e)) && !Wr.some((e) => i14.decoderConfig.codec === e)) throw new TypeError(`Video chunk metadata decoder configuration codec string for ProRes must be one of the valid ProRes four-character codes: ${Wr.join(", ")}.`);
    if (t !== null && at(i14.decoderConfig.codec) !== t) throw new TypeError(`Video chunk metadata decoder configuration codec string '${i14.decoderConfig.codec}' does not fit to the track codec '${t}'.`);
  };
  var Ng = ["mp4a", "mp3", "opus", "vorbis", "flac", "ulaw", "alaw", "pcm", "ac-3", "ec-3", "dts", "mlpa"];
  var Re = (i14, t) => {
    if (!i14) throw new TypeError("Audio chunk metadata must be provided.");
    if (typeof i14 != "object") throw new TypeError("Audio chunk metadata must be an object.");
    if (!i14.decoderConfig) throw new TypeError("Audio chunk metadata must include a decoder configuration.");
    if (typeof i14.decoderConfig != "object") throw new TypeError("Audio chunk metadata decoder configuration must be an object.");
    if (typeof i14.decoderConfig.codec != "string") throw new TypeError("Audio chunk metadata decoder configuration must specify a codec string.");
    if (!Ng.some((e) => i14.decoderConfig.codec.startsWith(e))) throw new TypeError("Audio chunk metadata decoder configuration codec string must be a valid audio codec string as specified in the Mediabunny Codec Registry.");
    if (!Number.isInteger(i14.decoderConfig.sampleRate) || i14.decoderConfig.sampleRate <= 0) throw new TypeError("Audio chunk metadata decoder configuration must specify a valid sampleRate (positive integer).");
    if (!Number.isInteger(i14.decoderConfig.numberOfChannels) || i14.decoderConfig.numberOfChannels <= 0) throw new TypeError("Audio chunk metadata decoder configuration must specify a valid numberOfChannels (positive integer).");
    if (i14.decoderConfig.description !== void 0 && !Rr(i14.decoderConfig.description)) throw new TypeError("Audio chunk metadata decoder configuration description, when defined, must be an ArrayBuffer or an ArrayBuffer view.");
    if (i14.decoderConfig.codec.startsWith("mp4a") && i14.decoderConfig.codec !== "mp4a.69" && i14.decoderConfig.codec !== "mp4a.6B" && i14.decoderConfig.codec !== "mp4a.6b") {
      if (!["mp4a.40.2", "mp4a.40.02", "mp4a.40.5", "mp4a.40.05", "mp4a.40.29", "mp4a.40.42", "mp4a.67"].includes(i14.decoderConfig.codec)) throw new TypeError("Audio chunk metadata decoder configuration codec string for AAC must be a valid AAC codec string as specified in https://www.w3.org/TR/webcodecs-aac-codec-registration/.");
    } else if (i14.decoderConfig.codec.startsWith("mp3") || i14.decoderConfig.codec.startsWith("mp4a")) {
      if (i14.decoderConfig.codec !== "mp3" && i14.decoderConfig.codec !== "mp4a.69" && i14.decoderConfig.codec !== "mp4a.6B" && i14.decoderConfig.codec !== "mp4a.6b") throw new TypeError('Audio chunk metadata decoder configuration codec string for MP3 must be "mp3", "mp4a.69" or "mp4a.6B".');
    } else if (i14.decoderConfig.codec.startsWith("opus")) {
      if (i14.decoderConfig.codec !== "opus") throw new TypeError('Audio chunk metadata decoder configuration codec string for Opus must be "opus".');
      if (i14.decoderConfig.description && i14.decoderConfig.description.byteLength < 18) throw new TypeError("Audio chunk metadata decoder configuration description, when specified, is expected to be an Identification Header as specified in Section 5.1 of RFC 7845.");
    } else if (i14.decoderConfig.codec.startsWith("vorbis")) {
      if (i14.decoderConfig.codec !== "vorbis") throw new TypeError('Audio chunk metadata decoder configuration codec string for Vorbis must be "vorbis".');
      if (!i14.decoderConfig.description) throw new TypeError("Audio chunk metadata decoder configuration for Vorbis must include a description, which is expected to adhere to the format described in https://www.w3.org/TR/webcodecs-vorbis-codec-registration/.");
    } else if (i14.decoderConfig.codec.startsWith("flac")) {
      if (i14.decoderConfig.codec !== "flac") throw new TypeError('Audio chunk metadata decoder configuration codec string for FLAC must be "flac".');
      if (!i14.decoderConfig.description || i14.decoderConfig.description.byteLength < 42) throw new TypeError("Audio chunk metadata decoder configuration for FLAC must include a description, which is expected to adhere to the format described in https://www.w3.org/TR/webcodecs-flac-codec-registration/.");
    } else if (i14.decoderConfig.codec.startsWith("ac-3") || i14.decoderConfig.codec.startsWith("ac3")) {
      if (i14.decoderConfig.codec !== "ac-3") throw new TypeError('Audio chunk metadata decoder configuration codec string for AC-3 must be "ac-3".');
    } else if (i14.decoderConfig.codec.startsWith("ec-3") || i14.decoderConfig.codec.startsWith("eac3")) {
      if (i14.decoderConfig.codec !== "ec-3") throw new TypeError('Audio chunk metadata decoder configuration codec string for EC-3 must be "ec-3".');
    } else if (i14.decoderConfig.codec.startsWith("dts")) {
      if (!xa.includes(i14.decoderConfig.codec)) throw new TypeError(`Audio chunk metadata decoder configuration codec string for DTS must be one of the following four-character codes: ${xa.join(", ")}.`);
    } else if (i14.decoderConfig.codec.startsWith("mlpa")) {
      if (i14.decoderConfig.codec !== "mlpa") throw new TypeError('Audio chunk metadata decoder configuration codec string for TrueHD must be "mlpa".');
    } else if ((i14.decoderConfig.codec.startsWith("pcm") || i14.decoderConfig.codec.startsWith("ulaw") || i14.decoderConfig.codec.startsWith("alaw")) && !oe.includes(i14.decoderConfig.codec)) throw new TypeError(`Audio chunk metadata decoder configuration codec string for PCM must be one of the supported PCM codecs (${oe.join(", ")}).`);
    if (t !== null && at(i14.decoderConfig.codec) !== t) throw new TypeError(`Audio chunk metadata decoder configuration codec string '${i14.decoderConfig.codec}' does not fit to the track codec '${t}'.`);
  };
  var fc = (i14) => {
    if (!i14) throw new TypeError("Subtitle metadata must be provided.");
    if (typeof i14 != "object") throw new TypeError("Subtitle metadata must be an object.");
    if (!i14.config) throw new TypeError("Subtitle metadata must include a config object.");
    if (typeof i14.config != "object") throw new TypeError("Subtitle metadata config must be an object.");
    if (typeof i14.config.description != "string") throw new TypeError("Subtitle metadata config description must be a string.");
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
  var pc = class extends Ce {
    async start() {
    }
    async getMimeType() {
      return "application/x-black-hole";
    }
    async addEncodedVideoPacket() {
    }
    async addEncodedAudioPacket() {
    }
    async addSubtitleCue() {
    }
    async finalize() {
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
  var Te = (i14) => [(i14 % 256 + 256) % 256];
  var W = (i14) => (Pt.setUint16(0, i14, false), [Q[0], Q[1]]);
  var ja = (i14) => (Pt.setInt16(0, i14, false), [Q[0], Q[1]]);
  var np = (i14) => (Pt.setUint32(0, i14, false), [Q[1], Q[2], Q[3]]);
  var M = (i14) => (Pt.setUint32(0, i14, false), [Q[0], Q[1], Q[2], Q[3]]);
  var Jt = (i14) => (Pt.setInt32(0, i14, false), [Q[0], Q[1], Q[2], Q[3]]);
  var er = (i14) => (Pt.setUint32(0, Math.floor(i14 / 2 ** 32), false), Pt.setUint32(4, i14, false), [Q[0], Q[1], Q[2], Q[3], Q[4], Q[5], Q[6], Q[7]]);
  var tp = (i14) => (Pt.setInt32(0, Math.floor(i14 / 2 ** 32), false), Pt.setUint32(4, i14, false), [Q[0], Q[1], Q[2], Q[3], Q[4], Q[5], Q[6], Q[7]]);
  var Wg = (i14) => (Pt.setFloat64(0, i14, false), [Q[0], Q[1], Q[2], Q[3], Q[4], Q[5], Q[6], Q[7]]);
  var ap = (i14) => (Pt.setInt16(0, 2 ** 8 * i14, false), [Q[0], Q[1]]);
  var Lt = (i14) => (Pt.setInt32(0, 2 ** 16 * i14, false), [Q[0], Q[1], Q[2], Q[3]]);
  var Vu = (i14) => (Pt.setInt32(0, 2 ** 30 * i14, false), [Q[0], Q[1], Q[2], Q[3]]);
  var Uu = (i14, t) => {
    let e = [], r = i14;
    do {
      let n = r & 127;
      r >>= 7, e.length > 0 && (n |= 128), e.push(n), t !== void 0 && t--;
    } while (r > 0 || t);
    return e.reverse();
  };
  var se = (i14, t = false) => {
    let e = Array(i14.length).fill(null).map((r, n) => i14.charCodeAt(n));
    return t && e.push(0), e;
  };
  var sp = (i14) => [Lt(i14[0]), Lt(i14[1]), Vu(i14[2]), Lt(i14[3]), Lt(i14[4]), Vu(i14[5]), Lt(i14[6]), Lt(i14[7]), Vu(i14[8])];
  var q = (i14, t, e) => ({ type: i14, contents: t && new Uint8Array(t.flat(10)), children: e });
  var re = (i14, t, e, r, n) => q(i14, [Te(t), np(e), r ?? []], n);
  var op = (i14) => i14.isQuickTime ? q("ftyp", [se("qt  "), M(512), se("qt  ")]) : i14.fragmented ? i14.cmaf ? q("ftyp", [se("iso5"), M(512), se("iso5"), se("iso6"), se("mp41"), se("cmfc"), se("dash")]) : q("ftyp", [se("iso5"), M(512), se("iso5"), se("iso6"), se("mp41")]) : q("ftyp", [se("isom"), M(512), se("isom"), i14.holdsAvc ? se("avc1") : [], se("mp41")]);
  var Nu = () => q("styp", [se("iso5"), M(0), se("iso5"), se("iso6"), se("mp41"), se("cmfc"), se("dash")]);
  var Lu = (i14, t) => {
    b(t < 2 ** 31);
    let e = Math.max(0, i14.minWrittenTimestamp), r = Math.max(0, i14.maxWrittenEndTimestamp - e);
    Number.isFinite(r) || (r = 0);
    let n = le(r, ut);
    if (n >= 2 ** 32) throw new Error("CMAF segments must be shorter than 20.712612 hours.");
    return re("sidx", 1, 0, [M(1), M(ut), er(le(e, ut)), er(0), W(0), W(1), M(t), M(n), M(0)]);
  };
  var Xa = (i14) => ({ type: "mdat", largeSize: i14 });
  var cp = (i14) => ({ type: "free", size: i14 });
  var jn = (i14) => q("moov", void 0, [qg(i14.creationTime, i14.trackDatas), ...i14.trackDatas.map((t) => Kg(t, i14.creationTime)), i14.isFragmented ? Rb(i14.trackDatas) : null, Nb(i14)]);
  var qg = (i14, t) => {
    let e = Math.max(0, ...t.map((s) => Math.max(0, le(tn(s), ut) + le(s.startTimestampOffset ?? 0, ut)))), r = Math.max(0, ...t.map((s) => s.track.id)) + 1, n = !nr(i14) || !nr(e), a = n ? er : M;
    return re("mvhd", +n, 0, [a(i14), a(i14), M(ut), a(e), Lt(1), ap(1), Array(10).fill(0), sp(ri), Array(24).fill(0), M(r)]);
  };
  var Kg = (i14, t) => {
    let e = Tp(i14), r = i14.startTimestampOffset !== null && i14.startTimestampOffset !== 0;
    return q("trak", void 0, [Gg(i14, t), r ? Qg(i14) : null, jg(i14, t), e.name !== void 0 ? q("udta", void 0, [q("name", [...Y.encode(e.name)])]) : null]);
  };
  var Gg = (i14, t) => {
    let e = Math.max(0, le(tn(i14), ut) + le(i14.startTimestampOffset ?? 0, ut)), r = !nr(t) || !nr(e), n = r ? er : M, a;
    if (i14.type === "video" && i14.track.metadata.transformationMatrix) a = i14.track.metadata.transformationMatrix;
    else if (i14.type === "video") {
      let { rotation: c, flip: l } = i14.track.metadata, u = ir(cn(c ?? 0), rs(l ? -1 : 1, 1));
      a = ts(u, i14.info.width, i14.info.height);
    } else a = ri;
    let s = 2;
    i14.track.metadata.disposition?.default !== false && (s |= 1);
    let o = i14.type === "video" ? 0 : i14.type === "audio" ? 1 : i14.type === "subtitle" ? 2 : Z(i14);
    return re("tkhd", +r, s, [n(t), n(t), M(i14.track.id), M(0), n(e), Array(8).fill(0), W(0), W(o), ap(i14.type === "audio" ? 1 : 0), W(0), sp(a), Lt(i14.type === "video" ? i14.info.width : 0), Lt(i14.type === "video" ? i14.info.height : 0)]);
  };
  var Qg = (i14) => {
    let t = i14.startTimestampOffset;
    if (b(t !== null), t > 0) {
      let e = le(t, ut), r = le(tn(i14), ut), n = !nr(e) || !nr(r), a = n ? er : M, s = n ? tp : Jt;
      return q("edts", void 0, [re("elst", n ? 1 : 0, 0, [M(2), a(e), s(-1), Lt(1), a(r), s(0), Lt(1)])]);
    } else {
      let e = le(-t, i14.timescale), r = Math.max(0, le(tn(i14), ut) + le(t, ut)), n = !Kc(e) || !nr(r), a = n ? er : M, s = n ? tp : Jt;
      return q("edts", void 0, [re("elst", n ? 1 : 0, 0, [M(1), a(r), s(e), Lt(1)])]);
    }
  };
  var jg = (i14, t) => q("mdia", void 0, [Xg(i14, t), Hu(true, $g[i14.type], Yg[i14.type], void 0, i14.muxer.isQuickTime), Zg(i14)]);
  var Xg = (i14, t) => {
    let e = le(tn(i14), i14.timescale), r = !nr(t) || !nr(e), n = r ? er : M;
    return re("mdhd", +r, 0, [n(t), n(t), M(i14.timescale), n(e), W(kp(i14.track.metadata.languageCode ?? ce)), W(0)]);
  };
  var $g = { video: "vide", audio: "soun", subtitle: "text" };
  var Yg = { video: "MediabunnyVideoHandler", audio: "MediabunnySoundHandler", subtitle: "MediabunnyTextHandler" };
  var Hu = (i14, t, e, r = "\0\0\0\0", n = false) => re("hdlr", 0, 0, [i14 ? se("mhlr") : M(0), se(t), se(r), M(0), M(0), n ? [Te(e.length), se(e)] : se(e, true)]);
  var Zg = (i14) => q("minf", void 0, [rb[i14.type](), ib(), sb(i14)]);
  var Jg = () => re("vmhd", 0, 1, [W(0), W(0), W(0), W(0)]);
  var eb = () => re("smhd", 0, 0, [W(0), W(0)]);
  var tb = () => re("nmhd", 0, 0);
  var rb = { video: Jg, audio: eb, subtitle: tb };
  var ib = () => q("dinf", void 0, [nb()]);
  var nb = () => re("dref", 0, 0, [M(1)], [ab()]);
  var ab = () => re("url ", 0, 1);
  var sb = (i14) => {
    let t = i14.compositionTimeOffsetTable.length > 1 || i14.compositionTimeOffsetTable.some((e) => e.sampleCompositionTimeOffset !== 0);
    return q("stbl", void 0, [ob(i14), xb(i14), t ? vb(i14) : null, t ? _b(i14) : null, Pb(i14), Eb(i14), Ib(i14), Cb(i14), ...dp(i14.samples, false)]);
  };
  var ob = (i14) => {
    let t;
    if (i14.type === "video") t = cb(Kb(i14.track.source._codec, i14.info.decoderConfig.codec), i14);
    else if (i14.type === "audio") {
      let e = yp(i14.track.source._codec, i14.info.decoderConfig.codec, i14.muxer.isQuickTime);
      b(e), t = pb(e, i14);
    } else i14.type === "subtitle" && (t = Sb(jb[i14.track.source._codec], i14));
    return b(t), re("stsd", 0, 0, [M(1)], [t]);
  };
  var cb = (i14, t) => q(i14, [Array(6).fill(0), W(1), W(0), W(0), Array(12).fill(0), W(t.info.width), W(t.info.height), M(4718592), M(4718592), M(0), W(1), Te(zr.length), se(zr), Array(31 - zr.length).fill(0), W(t.info.hasAlphaChannel ? 32 : 24), ja(65535)], [Gb[t.track.source._codec]?.(t) ?? null, lb(t), ns(t.info.decoderConfig.colorSpace) ? null : ub(t), Wu(t)]);
  var Wu = (i14) => i14.avgBitrate === 0 && i14.maxBitrate === 0 ? null : q("btrt", [M(0), M(i14.maxBitrate), M(i14.avgBitrate)]);
  var lb = (i14) => i14.info.pixelAspectRatio.num === i14.info.pixelAspectRatio.den ? null : q("pasp", [M(i14.info.pixelAspectRatio.num), M(i14.info.pixelAspectRatio.den)]);
  var ub = (i14) => {
    let t = i14.info.decoderConfig.colorSpace;
    return q("colr", [se(i14.muxer.isQuickTime ? "nclc" : "nclx"), W(t?.primaries != null ? vt[t.primaries] : 2), W(t?.transfer != null ? _t[t.transfer] : 2), W(t?.matrix != null ? Rt[t.matrix] : 2), i14.muxer.isQuickTime ? [] : Te((t?.fullRange ? 1 : 0) << 7)]);
  };
  var db = (i14) => i14.info.decoderConfig && q("avcC", [...G(i14.info.decoderConfig.description)]);
  var mb = (i14) => i14.info.decoderConfig && q("hvcC", [...G(i14.info.decoderConfig.description)]);
  var rp = (i14) => {
    if (!i14.info.decoderConfig) return null;
    let t = i14.info.decoderConfig, e = t.codec.split("."), r = Number(e[1]), n = Number(e[2]), a = e[3] ? Number(e[3]) : 8, s = e[4] ? Number(e[4]) : 1, o = e[8] ? Number(e[8]) : Number(t.colorSpace?.fullRange ?? 0), c = (a << 4) + (s << 1) + o, l = e[5] ? Number(e[5]) : t.colorSpace?.primaries ? vt[t.colorSpace.primaries] : 1, u = e[6] ? Number(e[6]) : t.colorSpace?.transfer ? _t[t.colorSpace.transfer] : 1, d = e[7] ? Number(e[7]) : t.colorSpace?.matrix ? Rt[t.colorSpace.matrix] : 1;
    return re("vpcC", 1, 0, [Te(r), Te(n), Te(c), Te(l), Te(u), Te(d), W(0)]);
  };
  var fb = (i14) => q("av1C", mc(i14.info.decoderConfig.codec));
  var pb = (i14, t) => {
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
        l !== "ulaw" && l !== "alaw" && (i14 = "lpcm", s = null, c = (l === "float" ? 1 : 0) | (u ? 0 : 2) | (l === "signed" ? 4 : 0) | 8);
      }
      r = [Array(6).fill(0), W(1), W(e), W(0), M(0), W(3), W(16), ja(-2), W(0), M(65536), M(72), Wg(t.info.sampleRate), M(t.info.numberOfChannels), M(2130706432), o ? [M(n), M(c), M(t.info.numberOfChannels * n / 8), M(1)] : [M(0), M(0), M(0), M(0)]];
    } else Z(e), b(false);
    return q(i14, r, [(i14 === "ipcm" || i14 === "fpcm") && t.info.sampleRate >= 2 ** 16 ? hb(t) : null, s, Wu(t)]);
  };
  var hb = (i14) => re("srat", 0, 0, [M(i14.info.sampleRate)]);
  var zu = (i14) => {
    let t;
    switch (i14.track.source._codec) {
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
        throw new Error(`Unhandled audio codec: ${i14.track.source._codec}`);
    }
    let e = [...Te(t), ...Te(21), ...np(0), ...M(i14.maxBitrate), ...M(i14.avgBitrate)];
    if (i14.info.decoderConfig.description) {
      let r = G(i14.info.decoderConfig.description);
      e = [...e, ...Te(5), ...Uu(r.byteLength), ...r];
    }
    return e = [...W(1), ...Te(0), ...Te(4), ...Uu(e.length), ...e, ...Te(6), ...Te(1), ...Te(2)], e = [...Te(3), ...Uu(e.length), ...e], re("esds", 0, 0, e);
  };
  var Pr = (i14) => q("wave", void 0, [gb(i14), i14.track.source._codec === "ac3" ? lp(i14) : i14.track.source._codec === "eac3" ? up(i14) : bb(i14), q("\0\0\0\0")]);
  var gb = (i14) => q("frma", [se(yp(i14.track.source._codec, i14.info.decoderConfig.codec, i14.muxer.isQuickTime))]);
  var bb = (i14) => {
    let { littleEndian: t } = Fe(i14.track.source._codec);
    return q("enda", [W(+t)]);
  };
  var yb = (i14) => {
    let t = i14.info.numberOfChannels, e = 312, r = i14.info.sampleRate, n = 0, a = 0, s = new Uint8Array(0), o = i14.info.decoderConfig?.description;
    if (o) {
      b(o.byteLength >= 18);
      let c = G(o), l = hr(c);
      t = l.outputChannelCount, e = l.preSkip, r = l.inputSampleRate, n = l.outputGain, a = l.channelMappingFamily, l.channelMappingTable && (s = l.channelMappingTable);
    }
    return q("dOps", [Te(0), Te(t), W(e), M(r), ja(n), Te(a), ...s]);
  };
  var kb = (i14) => {
    let t = i14.info.decoderConfig?.description;
    b(t);
    let e = G(t);
    return re("dfLa", 0, 0, [...e.subarray(4)]);
  };
  var Er = (i14) => {
    let { littleEndian: t, sampleSize: e } = Fe(i14.track.source._codec), r = +t;
    return re("pcmC", 0, 0, [Te(r), Te(8 * e)]);
  };
  var lp = (i14) => {
    b(i14.info.primingPacket);
    let t = xs(i14.info.primingPacket.data);
    if (!t) throw new Error("Couldn't extract AC-3 frame info from the audio packet. Ensure the packets contain valid AC-3 sync frames (as specified in ETSI TS 102 366).");
    let e = new Uint8Array(3), r = new K(e);
    return r.writeBits(2, t.fscod), r.writeBits(5, t.bsid), r.writeBits(3, t.bsmod), r.writeBits(3, t.acmod), r.writeBits(1, t.lfeon), r.writeBits(5, t.bitRateCode), r.writeBits(5, 0), q("dac3", [...e]);
  };
  var up = (i14) => {
    b(i14.info.primingPacket);
    let t = Ps(i14.info.primingPacket.data);
    if (!t) throw new Error("Couldn't extract E-AC-3 frame info from the audio packet. Ensure the packets contain valid E-AC-3 sync frames (as specified in ETSI TS 102 366).");
    let e = 16;
    for (let s of t.substreams) e += 23, s.numDepSub > 0 ? e += 9 : e += 1;
    let r = Math.ceil(e / 8), n = new Uint8Array(r), a = new K(n);
    a.writeBits(13, t.dataRate), a.writeBits(3, t.substreams.length - 1);
    for (let s of t.substreams) a.writeBits(2, s.fscod), a.writeBits(5, s.bsid), a.writeBits(1, 0), a.writeBits(1, 0), a.writeBits(3, s.bsmod), a.writeBits(3, s.acmod), a.writeBits(1, s.lfeon), a.writeBits(3, 0), a.writeBits(4, s.numDepSub), s.numDepSub > 0 ? a.writeBits(9, s.chanLoc) : a.writeBits(1, 0);
    return q("dec3", [...n]);
  };
  var Tb = (i14) => {
    b(i14.info.primingPacket);
    let t = fa(i14.info.primingPacket.data);
    if (!t) throw new Error("Couldn't extract DTS frame info from the audio packet. Ensure the packets contain valid DTS frames as specified in ETSI TS 102 114.");
    return q("ddts", [...lm(t)]);
  };
  var wb = (i14) => {
    b(i14.info.primingPacket);
    let t = i14.info.primingPacket.data;
    if (yn("truehd", t) !== "key") throw new Error("Couldn't extract TrueHD stream info from the audio packet. Ensure the first packet is an access unit carrying a major sync.");
    let e = N(t), r = e.getUint32(8), n = e.getUint16(18) & 32767;
    return q("dmlp", [M(r), W(n << 1), M(0)]);
  };
  var Sb = (i14, t) => q(i14, [Array(6).fill(0), W(1)], [Xb[t.track.source._codec](t), Wu(t)]);
  var Ab = (i14) => q("vttC", [...Y.encode(i14.info.config.description)]);
  var xb = (i14) => re("stts", 0, 0, [M(i14.timeToSampleTable.length), i14.timeToSampleTable.map((t) => [M(t.sampleCount), M(t.sampleDelta)])]);
  var Cb = (i14) => {
    if (i14.samples.every((e) => e.type === "key")) return null;
    let t = [...i14.samples.entries()].filter(([, e]) => e.type === "key");
    return re("stss", 0, 0, [M(t.length), t.map(([e]) => M(e + 1))]);
  };
  var Pb = (i14) => re("stsc", 0, 0, [M(i14.compactlyCodedChunkTable.length), i14.compactlyCodedChunkTable.map((t) => [M(t.firstChunk), M(t.samplesPerChunk), M(1)])]);
  var Eb = (i14) => {
    if (i14.type === "audio" && i14.info.requiresPcmTransformation) {
      let { sampleSize: t } = Fe(i14.track.source._codec);
      return re("stsz", 0, 0, [M(t * i14.info.numberOfChannels), M(i14.samples.reduce((e, r) => e + le(r.duration, i14.timescale), 0))]);
    }
    return re("stsz", 0, 0, [M(0), M(i14.samples.length), i14.samples.map((t) => M(t.size))]);
  };
  var Ib = (i14) => i14.finalizedChunks.length > 0 && J(i14.finalizedChunks).offset >= 2 ** 32 ? re("co64", 0, 0, [M(i14.finalizedChunks.length), i14.finalizedChunks.map((t) => er(t.offset))]) : re("stco", 0, 0, [M(i14.finalizedChunks.length), i14.finalizedChunks.map((t) => M(t.offset))]);
  var vb = (i14) => re("ctts", 1, 0, [M(i14.compositionTimeOffsetTable.length), i14.compositionTimeOffsetTable.map((t) => [M(t.sampleCount), Jt(t.sampleCompositionTimeOffset)])]);
  var _b = (i14) => {
    if (b(i14.compositionTimeOffsetTable.length > 0), i14.samples.length === 0) return null;
    let t = 1 / 0, e = -1 / 0, r = 1 / 0, n = -1 / 0;
    for (let s = 0; s < i14.compositionTimeOffsetTable.length; s++) {
      let o = i14.compositionTimeOffsetTable[s];
      t = Math.min(t, o.sampleCompositionTimeOffset), e = Math.max(e, o.sampleCompositionTimeOffset);
    }
    for (let s = 0; s < i14.samples.length; s++) {
      let o = i14.samples[s];
      r = Math.min(r, le(o.timestamp, i14.timescale)), n = Math.max(n, le(o.timestamp + o.duration, i14.timescale));
    }
    let a = Math.max(-t, 0);
    return n >= 2 ** 31 ? null : re("cslg", 0, 0, [Jt(a), Jt(t), Jt(e), Jt(r), Jt(n)]);
  };
  var dp = (i14, t) => {
    let e = [];
    for (let a of i14) if (e.length === 0) e.push({ sampleCount: 1, prerollSamples: a.prerollSamples });
    else {
      let s = e[e.length - 1];
      s.prerollSamples === a.prerollSamples ? s.sampleCount++ : e.push({ sampleCount: 1, prerollSamples: a.prerollSamples });
    }
    let r = e.filter((a) => a.prerollSamples !== 0);
    if (r.length === 0) return [];
    let n = t ? 65537 : 1;
    return [re("sgpd", 1, 0, [se("roll"), M(2), M(r.length), ...r.map((a) => ja(a.prerollSamples))]), re("sbgp", 0, 0, [se("roll"), M(e.length), ...e.map((a) => [M(a.sampleCount), M(a.prerollSamples !== 0 ? n++ : 0)])])];
  };
  var Rb = (i14) => q("mvex", void 0, i14.map(Mb));
  var Mb = (i14) => re("trex", 0, 0, [M(i14.track.id), M(1), M(0), M(0), M(0)]);
  var qu = (i14, t) => q("moof", void 0, [Fb(i14), ...t.map(Bb)]);
  var Fb = (i14) => re("mfhd", 0, 0, [M(i14)]);
  var mp = (i14) => {
    let t = 0, e = 0, r = 0, n = 0, a = i14.type === "delta";
    return e |= +a, a ? t |= 1 : t |= 2, t << 24 | e << 16 | r << 8 | n;
  };
  var Bb = (i14) => q("traf", void 0, [Ob(i14), Db(i14), Vb(i14), ...dp(i14.currentChunk.samples, true)]);
  var Ob = (i14) => {
    b(i14.currentChunk);
    let t = 0;
    t |= 8, t |= 16, t |= 32, t |= 131072;
    let e = i14.currentChunk.samples[1] ?? i14.currentChunk.samples[0], r = { duration: e.timescaleUnitsToNextSample, size: e.size, flags: mp(e) };
    return re("tfhd", 0, t, [M(i14.track.id), M(r.duration), M(r.size), M(r.flags)]);
  };
  var Db = (i14) => (b(i14.currentChunk), re("tfdt", 1, 0, [er(le(i14.currentChunk.startTimestamp, i14.timescale))]));
  var Vb = (i14) => {
    b(i14.currentChunk);
    let t = i14.currentChunk.offset - i14.currentChunk.moofOffset || 0;
    b(Kc(t));
    let e = i14.currentChunk.samples.map((h) => h.timescaleUnitsToNextSample), r = i14.currentChunk.samples.map((h) => h.size), n = i14.currentChunk.samples.map(mp), a = i14.currentChunk.samples.map((h) => le(h.timestamp - h.decodeTimestamp, i14.timescale)), s = new Set(e), o = new Set(r), c = new Set(n), l = new Set(a), u = c.size === 2 && n.lastIndexOf(n[0]) === 0, d = s.size > 1, m = o.size > 1, f = !u && c.size > 1, p = l.size > 1 || [...l].some((h) => h !== 0), g = 0;
    return g |= 1, g |= 4 * +u, g |= 256 * +d, g |= 512 * +m, g |= 1024 * +f, g |= 2048 * +p, re("trun", 1, g, [M(i14.currentChunk.samples.length), Jt(t), u ? M(n[0]) : [], i14.currentChunk.samples.map((h, y) => [d ? M(e[y]) : [], m ? M(r[y]) : [], f ? M(n[y]) : [], p ? Jt(a[y]) : []])]);
  };
  var fp = (i14) => q("mfra", void 0, [...i14.map(Ub), zb()]);
  var Ub = (i14) => {
    let e = [];
    for (let r of i14.finalizedChunks) {
      let n = r.samples.findIndex((s) => s.type === "key");
      if (n === -1) continue;
      let a = r.samples[n];
      e.push([er(le(a.timestamp, i14.timescale)), er(r.moofOffset), M(r.trafIndex + 1), M(1), M(n + 1)]);
    }
    return re("tfra", 1, 0, [M(i14.track.id), M(63), M(e.length), e]);
  };
  var zb = () => re("mfro", 0, 0, [M(0)]);
  var pp = () => q("vtte");
  var hp = (i14, t, e, r, n) => q("vttc", void 0, [n !== null ? q("vsid", [Jt(n)]) : null, e !== null ? q("iden", [...Y.encode(e)]) : null, t !== null ? q("ctim", [...Y.encode(Os(t))]) : null, r !== null ? q("sttg", [...Y.encode(r)]) : null, q("payl", [...Y.encode(i14)])]);
  var gp = (i14) => q("vtta", [...Y.encode(i14)]);
  var Nb = (i14) => {
    let t = [], e = i14.format._options.metadataFormat ?? "auto", r = i14.output._metadataTags;
    if (e === "mdir" || e === "auto" && !i14.isQuickTime) {
      let n = Wb(r);
      n && t.push(n);
    } else if (e === "mdta") {
      let n = qb(r);
      n && t.push(n);
    } else (e === "udta" || e === "auto" && i14.isQuickTime) && Lb(t, i14.output._metadataTags);
    return t.length === 0 ? null : q("udta", void 0, t);
  };
  var Lb = (i14, t) => {
    for (let { key: e, value: r } of qt(t)) switch (e) {
      case "title":
        i14.push(Ir("\xA9nam", r));
        break;
      case "description":
        i14.push(Ir("\xA9des", r));
        break;
      case "artist":
        i14.push(Ir("\xA9ART", r));
        break;
      case "album":
        i14.push(Ir("\xA9alb", r));
        break;
      case "albumArtist":
        i14.push(Ir("albr", r));
        break;
      case "genre":
        i14.push(Ir("\xA9gen", r));
        break;
      case "date":
        i14.push(Ir("\xA9day", r.toISOString().slice(0, 10)));
        break;
      case "comment":
        i14.push(Ir("\xA9cmt", r));
        break;
      case "lyrics":
        i14.push(Ir("\xA9lyr", r));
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
      r == null || e.length !== 4 || i14.some((n) => n.type === e) || (typeof r == "string" ? i14.push(Ir(e, r)) : r instanceof Uint8Array && i14.push(q(e, Array.from(r))));
    }
  };
  var Ir = (i14, t) => {
    let e = Y.encode(t);
    return q(i14, [W(e.length), W(kp("und")), Array.from(e)]);
  };
  var ip = { "image/jpeg": 13, "image/png": 14, "image/bmp": 27 };
  var Hb = /* @__PURE__ */ new Set(["HMMT", "loci", "chpl"]);
  var bp = (i14, t) => {
    let e = [];
    for (let { key: r, value: n } of qt(i14)) switch (r) {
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
          let a = i14.tracksTotal !== void 0 ? `${n}/${i14.tracksTotal}` : n.toString();
          e.push({ key: "track", value: Zt(a) });
        } else e.push({ key: "trkn", value: q("data", [M(0), M(0), W(0), W(n), W(i14.tracksTotal ?? 0), W(0)]) });
        break;
      case "discNumber":
        t || e.push({ key: "disk", value: q("data", [M(0), M(0), W(0), W(n), W(i14.discsTotal ?? 0), W(0)]) });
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
    if (i14.raw) for (let r in i14.raw) {
      let n = i14.raw[r];
      n == null || !t && (r.length !== 4 || Hb.has(r)) || e.some((a) => a.key === r) || (typeof n == "string" ? e.push({ key: r, value: Zt(n) }) : n instanceof Uint8Array ? e.push({ key: r, value: q("data", [M(0), M(0), Array.from(n)]) }) : n instanceof Bt && e.push({ key: r, value: q("data", [M(ip[n.mimeType] ?? 0), M(0), Array.from(n.data)]) }));
    }
    return e;
  };
  var Wb = (i14) => {
    let t = bp(i14, false);
    return t.length === 0 ? null : re("meta", 0, 0, void 0, [Hu(false, "mdir", "", "appl"), q("ilst", void 0, t.map((e) => q(e.key, void 0, [e.value])))]);
  };
  var qb = (i14) => {
    let t = bp(i14, true);
    return t.length === 0 ? null : q("meta", void 0, [Hu(false, "mdta", ""), re("keys", 0, 0, [M(t.length)], t.map((e) => q("mdta", [...Y.encode(e.key)]))), q("ilst", void 0, t.map((e, r) => {
      let n = String.fromCharCode(...M(r + 1));
      return q(n, void 0, [e.value]);
    }))]);
  };
  var Zt = (i14) => q("data", [M(1), M(0), ...Y.encode(i14)]);
  var Kb = (i14, t) => {
    switch (i14) {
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
  var yp = (i14, t, e) => {
    switch (i14) {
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
    if (e) switch (i14) {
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
    else switch (i14) {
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
  var Qb = (i14, t) => {
    switch (i14) {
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
    if (t) switch (i14) {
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
    else switch (i14) {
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
  var kp = (i14) => {
    b(i14.length === 3);
    let t = 0;
    for (let e = 0; e < 3; e++) t <<= 5, t += i14.charCodeAt(e) - 96;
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
  var nn = class extends ze {
    _start() {
    }
    _write(t, e) {
      this._dispatchWrite(e, e + t.byteLength);
    }
    async _flush() {
    }
    async _finalize() {
      this._emit("finalized");
    }
    async _release() {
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
  var Tp = (i14) => {
    let t = {}, e = i14.track;
    return e.metadata.name !== void 0 && (t.name = e.metadata.name), t;
  };
  var le = (i14, t, e = true) => {
    let r = i14 * t;
    return e ? Math.round(r) : r;
  };
  var tn = (i14) => {
    if (i14.samples.length === 0) return 0;
    let t = 1 / 0, e = -1 / 0;
    for (let r = 0; r < i14.samples.length; r++) {
      let n = i14.samples[r];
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
  var Ep = 4096;
  var ay = 79764919;
  var Ip = new Uint32Array(256);
  for (let i14 = 0; i14 < 256; i14++) {
    let t = i14 << 24;
    for (let e = 0; e < 8; e++) t = t & 2147483648 ? t << 1 ^ ay : t << 1;
    Ip[i14] = t >>> 0 & 4294967295;
  }
  var vp = (i14) => {
    let t = 4294967295;
    for (let e = 0; e < i14.length; e++) {
      let r = i14[e];
      t = (t << 8 ^ Ip[t >>> 24 ^ r]) >>> 0;
    }
    return t;
  };
  var an = new Uint8Array(16);
  {
    let i14 = N(an);
    an[0] = 0, i14.setUint16(1, 45069, false), i14.setUint16(3, 1, false), an[5] = 193, an[6] = 0, an[7] = 0, i14.setUint16(8, 1, false), i14.setUint16(10, 57344 | Ep & 8191, false), i14.setUint32(12, vp(an.subarray(0, 12)), false);
  }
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
  var _c = class extends Ke {
    _createMuxer(t) {
      return new pc(t);
    }
    get _name() {
      return "Null";
    }
    getSupportedTrackCounts() {
      return { video: { min: 0, max: 1 / 0 }, audio: { min: 0, max: 1 / 0 }, subtitle: { min: 0, max: 1 / 0 }, total: { min: 0, max: 1 / 0 } };
    }
    get fileExtension() {
      return "";
    }
    get mimeType() {
      return "application/x-black-hole";
    }
    getSupportedCodecs() {
      return [...ue, ...he, ...je];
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
  };
  var id = ["video", "audio", "subtitle"];
  var Zn = class i11 {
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
      if (!(t instanceof i11)) throw new TypeError("other must be an OutputTrack.");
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
  var It = class i12 {
    constructor() {
      this._pairedGroups = /* @__PURE__ */ new Set();
    }
    pairWith(t) {
      if (!(t instanceof i12)) throw new TypeError("other must be an OutputTrackGroup.");
      if (this === t) throw new TypeError("Cannot pair a group with itself.");
      this._pairedGroups.add(t), t._pairedGroups.add(this);
    }
  };
  var rd = (i14) => {
    if (!i14 || typeof i14 != "object") throw new TypeError("metadata must be an object.");
    if (i14.languageCode !== void 0 && !Fr(i14.languageCode)) throw new TypeError("metadata.languageCode, when provided, must be a three-letter, ISO 639-2/T language code.");
    if (i14.name !== void 0 && typeof i14.name != "string") throw new TypeError("metadata.name, when provided, must be a string.");
    if (i14.disposition !== void 0 && Ud(i14.disposition), i14.maximumPacketCount !== void 0 && (!Number.isInteger(i14.maximumPacketCount) || i14.maximumPacketCount < 0)) throw new TypeError("metadata.maximumPacketCount, when provided, must be a non-negative integer.");
    if (i14.bitrate !== void 0 && (!Number.isFinite(i14.bitrate) || i14.bitrate < 0)) throw new TypeError("metadata.bitrate, when provided, must be a non-negative number.");
    if (i14.averageBitrate !== void 0 && (!Number.isFinite(i14.averageBitrate) || i14.averageBitrate < 0)) throw new TypeError("metadata.averageBitrate, when provided, must be a non-negative number.");
    if (i14.group !== void 0 && !(i14.group instanceof It) && (!Array.isArray(i14.group) || i14.group.some((t) => !(t instanceof It)))) throw new TypeError("metadata.group, when provided, must be an OutputTrackGroup instance or an array of OutputTrackGroup instances.");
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
  var Bc = (i14) => {
    if (!i14 || typeof i14 != "object") throw new TypeError("options.video, when provided, must be an object.");
    if (i14?.discard !== void 0 && typeof i14.discard != "boolean") throw new TypeError("options.video.discard, when provided, must be a boolean.");
    if (i14?.forceTranscode !== void 0 && typeof i14.forceTranscode != "boolean") throw new TypeError("options.video.forceTranscode, when provided, must be a boolean.");
    if (i14?.codec !== void 0 && !ue.includes(i14.codec)) throw new TypeError(`options.video.codec, when provided, must be one of: ${ue.join(", ")}.`);
    let t = i14?.bitrate;
    if (i14?.quality !== void 0 && !(i14.quality instanceof de)) throw new TypeError("options.video.quality, when provided, must be a Quality.");
    if (i14?.quality !== void 0 && t !== void 0) throw new TypeError("options.video.quality and options.video.bitrate cannot both be provided.");
    if (t !== void 0 && !(t instanceof de) && (!Number.isInteger(t) || t <= 0)) throw new TypeError("options.video.bitrate, when provided, must be a positive integer or a quality.");
    if (i14?.width !== void 0 && (!Number.isInteger(i14.width) || i14.width <= 0)) throw new TypeError("options.video.width, when provided, must be a positive integer.");
    if (i14?.height !== void 0 && (!Number.isInteger(i14.height) || i14.height <= 0)) throw new TypeError("options.video.height, when provided, must be a positive integer.");
    if (i14?.fit !== void 0 && !["fill", "contain", "cover"].includes(i14.fit)) throw new TypeError("options.video.fit, when provided, must be one of 'fill', 'contain', or 'cover'.");
    if (i14?.width !== void 0 && i14.height !== void 0 && i14.fit === void 0) throw new TypeError("When both options.video.width and options.video.height are provided, options.video.fit must also be provided.");
    if (i14?.rotate !== void 0 && ![0, 90, 180, 270].includes(i14.rotate)) throw new TypeError("options.video.rotate, when provided, must be 0, 90, 180 or 270.");
    if (i14?.flip !== void 0 && typeof i14.flip != "boolean") throw new TypeError("options.video.flip, when provided, must be a boolean.");
    if (i14?.allowTransformationMetadata !== void 0 && typeof i14.allowTransformationMetadata != "boolean") throw new TypeError("options.video.allowTransformationMetadata, when provided, must be a boolean.");
    if (i14?.allowRotationMetadata !== void 0 && typeof i14.allowRotationMetadata != "boolean") throw new TypeError("options.video.allowRotationMetadata, when provided, must be a boolean.");
    if (i14?.crop !== void 0 && bi(i14.crop, "options.video."), i14?.frameRate !== void 0 && (!Number.isFinite(i14.frameRate) || i14.frameRate <= 0)) throw new TypeError("options.video.frameRate, when provided, must be a finite positive number.");
    if (i14?.alpha !== void 0 && !["discard", "keep"].includes(i14.alpha)) throw new TypeError("options.video.alpha, when provided, must be either 'discard' or 'keep'.");
    if (i14?.keyFrameInterval !== void 0 && (!Number.isFinite(i14.keyFrameInterval) || i14.keyFrameInterval < 0)) throw new TypeError("options.video.keyFrameInterval, when provided, must be a non-negative number.");
    if (i14?.process !== void 0 && typeof i14.process != "function") throw new TypeError("options.video.process, when provided, must be a function.");
    if (i14?.processedWidth !== void 0 && (!Number.isInteger(i14.processedWidth) || i14.processedWidth <= 0)) throw new TypeError("options.video.processedWidth, when provided, must be a positive integer.");
    if (i14?.processedHeight !== void 0 && (!Number.isInteger(i14.processedHeight) || i14.processedHeight <= 0)) throw new TypeError("options.video.processedHeight, when provided, must be a positive integer.");
    if (i14?.hardwareAcceleration !== void 0 && !["no-preference", "prefer-hardware", "prefer-software"].includes(i14.hardwareAcceleration)) throw new TypeError("options.video.hardwareAcceleration, when provided, must be 'no-preference', 'prefer-hardware' or 'prefer-software'.");
    if (i14?.group !== void 0 && !(i14.group instanceof It || Array.isArray(i14.group) && i14.group.every((e) => e instanceof It))) throw new TypeError("options.video.group, when provided, must be an OutputTrackGroup or an array of OutputTrackGroups.");
    if (i14?.maximumPacketCount !== void 0 && (!Number.isInteger(i14.maximumPacketCount) || i14.maximumPacketCount < 0)) throw new TypeError("options.video.maximumPacketCount, when provided, must be a non-negative integer.");
  };
  var Oc = (i14) => {
    if (!i14 || typeof i14 != "object") throw new TypeError("options.audio, when provided, must be an object.");
    if (i14?.discard !== void 0 && typeof i14.discard != "boolean") throw new TypeError("options.audio.discard, when provided, must be a boolean.");
    if (i14?.forceTranscode !== void 0 && typeof i14.forceTranscode != "boolean") throw new TypeError("options.audio.forceTranscode, when provided, must be a boolean.");
    if (i14?.codec !== void 0 && !he.includes(i14.codec)) throw new TypeError(`options.audio.codec, when provided, must be one of: ${he.join(", ")}.`);
    let t = i14?.bitrate;
    if (i14?.quality !== void 0 && !(i14.quality instanceof de)) throw new TypeError("options.audio.quality, when provided, must be a Quality.");
    if (i14?.quality !== void 0 && t !== void 0) throw new TypeError("options.audio.quality and options.audio.bitrate cannot both be provided.");
    if (t !== void 0 && !(t instanceof de) && (!Number.isInteger(t) || t <= 0)) throw new TypeError("options.audio.bitrate, when provided, must be a positive integer or a quality.");
    if (i14?.numberOfChannels !== void 0 && (!Number.isInteger(i14.numberOfChannels) || i14.numberOfChannels <= 0)) throw new TypeError("options.audio.numberOfChannels, when provided, must be a positive integer.");
    if (i14?.sampleRate !== void 0 && (!Number.isInteger(i14.sampleRate) || i14.sampleRate <= 0)) throw new TypeError("options.audio.sampleRate, when provided, must be a positive integer.");
    if (i14?.sampleFormat !== void 0 && !["u8", "s16", "s32", "f32"].includes(i14.sampleFormat)) throw new TypeError("options.audio.sampleFormat, when provided, must be one of: u8, s16, s32, f32.");
    if (i14?.process !== void 0 && typeof i14.process != "function") throw new TypeError("options.audio.process, when provided, must be a function.");
    if (i14?.processedNumberOfChannels !== void 0 && (!Number.isInteger(i14.processedNumberOfChannels) || i14.processedNumberOfChannels <= 0)) throw new TypeError("options.audio.processedNumberOfChannels, when provided, must be a positive integer.");
    if (i14?.processedSampleRate !== void 0 && (!Number.isInteger(i14.processedSampleRate) || i14.processedSampleRate <= 0)) throw new TypeError("options.audio.processedSampleRate, when provided, must be a positive integer.");
    if (i14?.group !== void 0 && !(i14.group instanceof It || Array.isArray(i14.group) && i14.group.every((e) => e instanceof It))) throw new TypeError("options.audio.group, when provided, must be an OutputTrackGroup or an array of OutputTrackGroups.");
    if (i14?.maximumPacketCount !== void 0 && (!Number.isInteger(i14.maximumPacketCount) || i14.maximumPacketCount < 0)) throw new TypeError("options.audio.maximumPacketCount, when provided, must be a non-negative integer.");
  };
  var nd = 2;
  var ad = 48e3;
  var ly = 256;
  var sd = class i13 {
    constructor(t) {
      this._state = "idle";
      this._timestampOffset = 0;
      this._timestampOffsetAdjusted = false;
      this._copyTimestampPossible = /* @__PURE__ */ new Map();
      this._copyStartPackets = /* @__PURE__ */ new Map();
      this._trackDurations = /* @__PURE__ */ new Map();
      this._nextOutputTrackId = 0;
      this._outputTrackIds = [];
      this._outputOwnTrackGroups = [];
      this._trackPumps = [];
      this._composable = false;
      this._executed = false;
      this._executionUntil = 1 / 0;
      this._pauseRequested = false;
      this._synchronizer = new od(this);
      this._totalDuration = null;
      this._maxTimestamps = /* @__PURE__ */ new Map();
      this.onProgress = void 0;
      this._computeProgress = false;
      this._lastProgress = 0;
      this._lastProcessedTime = 0;
      this.isValid = false;
      this.utilizedTracks = [];
      this.discardedTracks = [];
      if (!t || typeof t != "object") throw new TypeError("options must be an object.");
      if (!(t.input instanceof Xi)) throw new TypeError("options.input must be an Input.");
      if (!(t.output instanceof Jr)) throw new TypeError("options.output must be an Output.");
      if (t.tracks !== void 0 && t.tracks !== "all" && t.tracks !== "primary") throw new TypeError("options.tracks, when provided, must be either 'all' or 'primary'.");
      if (t.composable !== void 0 && typeof t.composable != "boolean") throw new TypeError("options.composable, when provided, must be a boolean.");
      if (t.copy !== void 0 && t.copy !== false) {
        if (!t.copy || typeof t.copy != "object") throw new TypeError("options.copy, when provided, must be an object or false.");
        if (t.copy.mode !== void 0 && !["forced", "preferred"].includes(t.copy.mode)) throw new TypeError("options.copy.mode, when provided, must be 'forced' or 'preferred'.");
        if (t.copy.shiftTolerance !== void 0 && (!Ee(t.copy.shiftTolerance) || t.copy.shiftTolerance < 0)) throw new TypeError("options.copy.shiftTolerance, when provided, must be a non-negative number.");
        if (t.copy.boundaryPolicy !== void 0 && !["expand", "shrink"].includes(t.copy.boundaryPolicy)) throw new TypeError("options.copy.boundaryPolicy, when provided, must be 'expand' or 'shrink'.");
        if (t.copy.boundaryTolerance !== void 0 && (!Ee(t.copy.boundaryTolerance) || t.copy.boundaryTolerance < 0)) throw new TypeError("options.copy.boundaryTolerance, when provided, must be a non-negative number.");
      }
      let e = t.composable ?? false;
      if (e) {
        if (t.tags !== void 0) throw new TypeError("options.tags cannot be set by a composable conversion; set metadata directly on the output instead.");
        if (t.output.state !== "pending") throw new TypeError("options.output must not have been started yet.");
      } else if (t.output.tracks.length > 0 || Object.keys(t.output._metadataTags).length > 0 || t.output.state !== "pending") throw new TypeError("options.output must be fresh: no tracks or metadata tags added and not started.");
      if (t.video !== void 0 && typeof t.video != "function") if (Array.isArray(t.video)) for (let r of t.video) Bc(r);
      else Bc(t.video);
      if (t.audio !== void 0 && typeof t.audio != "function") if (Array.isArray(t.audio)) for (let r of t.audio) Oc(r);
      else Oc(t.audio);
      if (t.trim !== void 0 && (!t.trim || typeof t.trim != "object")) throw new TypeError("options.trim, when provided, must be an object.");
      if (t.trim?.start !== void 0 && !Number.isFinite(t.trim.start)) throw new TypeError("options.trim.start, when provided, must be a finite number.");
      if (t.trim?.end !== void 0 && !Ee(t.trim.end)) throw new TypeError("options.trim.end, when provided, must be a number.");
      if (t.trim?.start !== void 0 && t.trim.end !== void 0 && t.trim.start >= t.trim.end) throw new TypeError("options.trim.start must be less than options.trim.end.");
      if (t.tags !== void 0 && (typeof t.tags != "object" || !t.tags) && typeof t.tags != "function") throw new TypeError("options.tags, when provided, must be an object or a function.");
      if (typeof t.tags == "object" && ra(t.tags), t.showWarnings !== void 0 && typeof t.showWarnings != "boolean") throw new TypeError("options.showWarnings, when provided, must be a boolean.");
      this._options = t, this._copyMode = t.copy === false ? false : t.copy?.mode ?? "preferred", this._copyTimestampShiftTolerance = t.copy === false ? 0 : t.copy?.shiftTolerance ?? 0, this._copyBoundaryPolicy = t.copy === false ? "expand" : t.copy?.boundaryPolicy ?? "expand", this._copyBoundaryTolerance = t.copy === false ? 1 / 0 : t.copy?.boundaryTolerance ?? 1 / 0, this._composable = e, this.input = t.input, this.output = t.output;
    }
    get state() {
      return this._state;
    }
    static async init(t) {
      let e = new i13(t);
      return await e._init(), e;
    }
    async _init() {
      let t = await this.input.getFormat(), e, r = this._options.tracks;
      if (r === void 0 && (r = t.name.includes("(HLS)") ? "primary" : "all"), r === "all") e = await this.input.getTracks();
      else if (r === "primary") {
        let o = await this.input.getPrimaryVideoTrack(), c = await this.input.getPrimaryAudioTrack();
        e = [o, c].filter((l) => l !== null);
      } else Z(r), b(false);
      let n = this.output.format.getSupportedTrackCounts(), a = [], s = [];
      for (let o of e) {
        let c;
        if (o.isVideoTrack()) if (this._options.video) if (typeof this._options.video == "function") {
          let d = await this._options.video(o, o.number) ?? {};
          if (Array.isArray(d)) for (let m of d) Bc(m);
          else Bc(d);
          c = Array.isArray(d) ? d : [d];
        } else c = Array.isArray(this._options.video) ? this._options.video : [this._options.video];
        else c = [{}];
        else if (o.isAudioTrack()) if (this._options.audio) if (typeof this._options.audio == "function") {
          let d = await this._options.audio(o, o.number) ?? {};
          if (Array.isArray(d)) for (let m of d) Oc(m);
          else Oc(d);
          c = Array.isArray(d) ? d : [d];
        } else c = Array.isArray(this._options.audio) ? this._options.audio : [this._options.audio];
        else c = [{}];
        else b(false);
        let l = c.filter((d) => d.discard);
        for (let d of l) this.discardedTracks.push({ track: o, reason: "discarded_by_user", trackOptions: d });
        if (c.length === l.length) {
          c.length === 0 && this.discardedTracks.push({ track: o, reason: "discarded_by_user", trackOptions: {} });
          continue;
        }
        let u = c.filter((d) => !d.discard);
        a.push(o), s.push(u);
      }
      this._options.trim?.start !== void 0 ? this._startTimestamp = this._options.trim.start : this._startTimestamp = Math.max(await this.input.getFirstTimestamp(a), 0), this._endTimestamp = Math.max(this._options.trim?.end ?? 1 / 0, this._startTimestamp), this._timestampOffset = -this._startTimestamp;
      for (let o = 0; o < a.length; o++) {
        let c = a[o], l = s[o];
        for (let u of l) {
          if (this.output.tracks.length === n.total.max) {
            this.discardedTracks.push({ track: c, reason: "max_track_count_reached", trackOptions: u });
            continue;
          }
          if (this.output.tracks.reduce((f, p) => f + (p.type === c.type ? 1 : 0), 0) === n[c.type].max) {
            this.discardedTracks.push({ track: c, reason: "max_track_count_of_type_reached", trackOptions: u });
            continue;
          }
          let m = this._nextOutputTrackId++;
          c.isVideoTrack() ? await this._processVideoTrack(c, u, m) : c.isAudioTrack() ? await this._processAudioTrack(c, u, m) : b(false);
        }
      }
      for (let o = 0; o < this.utilizedTracks.length - 1; o++) for (let c = o + 1; c < this.utilizedTracks.length; c++) {
        let l = this.utilizedTracks[o], u = this.utilizedTracks[c], d = this._outputOwnTrackGroups[o], m = this._outputOwnTrackGroups[c];
        b(d !== void 0), b(m !== void 0), d && m && l.canBePairedWith(u) && d.pairWith(m);
      }
      if (!this._composable) {
        let o = { ...await this.input.getMetadataTags() };
        delete o.creationTime;
        let c;
        if (this._options.tags) {
          let d = typeof this._options.tags == "function" ? await this._options.tags(o) : this._options.tags;
          ra(d), c = d;
        } else c = o;
        let l = t.mimeType === this.output.format.mimeType;
        o.raw === c.raw && !l && delete c.raw, this.output.setMetadataTags(c);
      }
      if (this._composable ? this.isValid = true : this.isValid = this.output.hasEnoughTracks() && this.output.tracks.length > 0, this._options.showWarnings ?? true) {
        let o = [], c = this.discardedTracks.filter((l) => l.reason !== "discarded_by_user");
        c.length > 0 && o.push("Some tracks had to be discarded from the conversion:", c), this.isValid || (o.length > 0 && o.push(`

`), o.push(this._getInvalidityExplanation().join(""))), o.length > 0 && O._warn(...o);
      }
    }
    _getInvalidityExplanation() {
      let t = [];
      if (this.discardedTracks.length === 0) t.push("Due to missing tracks, this conversion cannot be executed.");
      else {
        let e = this.discardedTracks.every((r) => r.reason === "discarded_by_user" || r.reason === "no_encodable_target_codec") && this.discardedTracks.some((r) => r.reason === "no_encodable_target_codec");
        if (t.push("Due to discarded tracks, this conversion cannot be executed."), e) {
          let r = [], n = [];
          for (let o of this.discardedTracks) {
            if (o.reason === "discarded_by_user") continue;
            let c;
            o.track.type === "video" ? c = this.output.format.getSupportedVideoCodecs() : o.track.type === "audio" ? c = this.output.format.getSupportedAudioCodecs() : c = this.output.format.getSupportedSubtitleCodecs();
            let l = o.trackOptions.codec;
            l && !c.includes(l) ? n.push(l) : r.push(...c.filter((u) => !l || u === l));
          }
          let a = [...new Set(r)], s = [...new Set(n)];
          s.length > 0 && t.push(`
Tracks were discarded because the output format cannot contain the requested codecs ${s.map((o) => `'${o}'`).join(", ")}.`), a.length === 1 ? t.push(`
Tracks were discarded because your environment is not able to encode '${a[0]}' with the provided parameters.`) : a.length > 1 && t.push(`
Tracks were discarded because your environment is not able to encode any of the codecs ${a.map((o) => `'${o}'`).join(", ")} with the provided parameters.`), a.includes("mp3") && t.push(`
The @mediabunny/mp3-encoder extension package provides support for encoding MP3.`), a.includes("aac") && t.push(`
The @mediabunny/aac-encoder extension package provides support for encoding AAC.`), (a.includes("ac3") || a.includes("eac3")) && t.push(`
The @mediabunny/ac3 extension package provides support for encoding and decoding AC-3/E-AC-3.`), a.includes("flac") && t.push(`
The @mediabunny/flac-encoder extension package provides support for encoding FLAC.`), a.includes("dts") && t.push(`
The @mediabunny/dts extension package provides support for encoding and decoding DTS.`), a.includes("truehd") && t.push(`
The @mediabunny/truehd extension package provides support for encoding and decoding TrueHD.`), a.length > 0 && typeof VideoEncoder > "u" && t.push(`
In server-side environments, the @mediabunny/server extension package provides support for encoding and decoding all common codecs.`);
        } else t.push(`
Check the discardedTracks field for more info.`);
      }
      return t;
    }
    async execute(t = {}) {
      if (!t || typeof t != "object") throw new TypeError("options must be an object.");
      if (t.until !== void 0 && (typeof t.until != "number" || Number.isNaN(t.until))) throw new TypeError("options.until, when provided, must be a number.");
      if (t.pauseSignal !== void 0 && !(t.pauseSignal instanceof AbortSignal)) throw new TypeError("options.pauseSignal, when provided, must be an AbortSignal.");
      if (!this.isValid) throw new Error(`Cannot execute this conversion because its output configuration is invalid. Make sure to always check the isValid field before executing a conversion.
` + this._getInvalidityExplanation().join(""));
      if (this._state === "executing") throw new Error("Cannot call execute() while a previous call to execute() is still running.");
      if (this._state === "canceled") throw new Jn();
      if (this._state === "done") return;
      if (this._composable && this.output.state === "pending") throw new Error("A composable conversion requires the output to be started. Call start() on the output before executing the conversion.");
      this._state = "executing", this._executionUntil = t.until ?? 1 / 0, this._pauseRequested = t.pauseSignal?.aborted ?? false;
      let e = () => {
        this._state === "executing" && (this._pauseRequested = true, this._synchronizer.resolveAll());
      };
      t.pauseSignal?.addEventListener("abort", e);
      for (let n of this._trackPumps) n.done || (n.resolvers = te());
      try {
        if (this._executed) for (let n of this._trackPumps) n.wake?.();
        else {
          this._executed = true;
          for (let n of this._outputTrackIds) this._synchronizer.declareTrack(n);
          if (this.onProgress) {
            let a = [...new Set(this.utilizedTracks)].map((o) => this._getTrackDuration(o)), s = Math.max(0, ...await Promise.all(a));
            this._computeProgress = true, this._totalDuration = Math.min(s - this._startTimestamp, this._endTimestamp - this._startTimestamp);
            for (let o of this._outputTrackIds) this._maxTimestamps.set(o, 0);
            this.onProgress?.(0, 0);
          }
          this._composable || await this.output.start();
          for (let n of this._trackPumps) n.start();
        }
        await Promise.all(this._trackPumps.map((n) => n.resolvers.promise));
      } catch (n) {
        if (this._state !== "canceled") throw this.cancel().catch(() => {
        }), n;
      } finally {
        t.pauseSignal?.removeEventListener("abort", e);
      }
      if (this._state === "canceled") throw new Jn();
      if (!this._trackPumps.every((n) => n.done)) {
        this._state = "idle";
        return;
      }
      if (!this._composable) {
        try {
          await this.output.finalize();
        } catch (n) {
          throw this._state = "canceled", n;
        }
        if (this._state === "canceled") throw new Jn();
      }
      this._state = "done", this._computeProgress && this.onProgress?.(1, this._lastProcessedTime);
    }
    async cancel() {
      if (this._state !== "done") {
        if (this._state === "canceled") {
          O._warn("Conversion already canceled.");
          return;
        }
        this._state = "canceled";
        for (let t of this._trackPumps) t.wake?.();
        this._synchronizer.resolveAll(), this._composable || await this.output.cancel();
      }
    }
    async _processVideoTrack(t, e, r) {
      let n = await t.getCodec();
      if (!n) {
        this.discardedTracks.push({ track: t, reason: "unknown_source_codec", trackOptions: e });
        return;
      }
      if (this.output.format.requiresMaximumPacketCount && e.maximumPacketCount === void 0 && this._endTimestamp === 1 / 0 && await t.isLive()) {
        this.discardedTracks.push({ track: t, reason: "unknown_maximum_packet_count", trackOptions: e });
        return;
      }
      let a, s = await t.getRotation(), o = await t.getFlip(), { rotation: c, flip: l } = is(s, o, e.rotate ?? 0, e.flip ?? false), u = c, d = l, m = e.rotate || e.flip ? null : await t.getTransformationMatrix(), f = this.output.format.supportsVideoTransformationMetadata && (e.allowTransformationMetadata ?? e.allowRotationMetadata ?? true), p = await t.getSquarePixelWidth(), g = await t.getSquarePixelHeight(), [h, y] = c % 180 === 0 ? [p, g] : [g, p], k = e.crop;
      k && (k = wn(k, h, y));
      let [T, S] = k ? [k.width, k.height] : [h, y], w = T, A = S, C = w / A;
      e.width !== void 0 && e.height === void 0 ? (w = Vi(e.width), A = Vi(Math.round(w / C))) : e.width === void 0 && e.height !== void 0 ? (A = Vi(e.height), w = Vi(Math.round(A * C))) : e.width !== void 0 && e.height !== void 0 && (w = Vi(e.width), A = Vi(e.height));
      let E = this.output.format.getSupportedVideoCodecs(), I = e.alpha ?? "discard", x = !this._copyMode || !!e.forceTranscode || !!e.frameRate || e.keyFrameInterval !== void 0 || e.process !== void 0 || e.quality !== void 0 || e.bitrate !== void 0 || !E.includes(n) || e.codec && e.codec !== n || w !== T || A !== S || c !== 0 && !f || l && !f || !!k, P = null;
      if (!x) {
        let Ne = new Ct(t), Le = await Ne.getKeyPacket(this._startTimestamp, { verifyKeyPackets: true }) ?? await Ne.getFirstKeyPacket({ verifyKeyPackets: true });
        if (Le && Le.timestamp < this._startTimestamp && Le.timestamp + Le.duration <= this._startTimestamp && this._copyBoundaryPolicy === "shrink" && (Le = await Ne.getNextKeyPacket(Le, { verifyKeyPackets: true })), P = Le, Le) {
          let Ge = this._copyBoundaryPolicy === "shrink" ? Math.max(Le.timestamp, this._startTimestamp) : Le.timestamp;
          if ((this._copyBoundaryPolicy === "shrink" ? Ge - this._startTimestamp : Math.max(this._startTimestamp - Ge, 0)) > this._copyBoundaryTolerance) x = true;
          else if (this.output.format.supportsTimestampedMediaData) {
            if (this.output.format.negativeTimestampSupport !== "full" && Ge < this._startTimestamp) {
              let He = Math.min(this._startTimestamp - Ge, this._copyTimestampShiftTolerance);
              Ge + He >= this._startTimestamp || this.output.format.negativeTimestampSupport === "prefer-non-negative" && this._copyMode === "forced" ? this._timestampOffset = Math.max(this._timestampOffset, -this._startTimestamp + He) : x = true;
            }
          } else if (this._timestampOffsetAdjusted) Ge + this._timestampOffset === 0 || (x = true);
          else {
            let He = ne(this._startTimestamp - Ge, -this._copyTimestampShiftTolerance, this._copyTimestampShiftTolerance);
            Ge + He === this._startTimestamp ? (this._timestampOffset = -this._startTimestamp + He, this._timestampOffsetAdjusted = true) : x = true;
          }
        }
      }
      if (x && this._copyMode === "forced") {
        this.discardedTracks.push({ track: t, reason: "cannot_copy", trackOptions: e });
        return;
      }
      if (x) {
        if (!await t.canDecode()) {
          this.discardedTracks.push({ track: t, reason: "undecodable_source_codec", trackOptions: e });
          return;
        }
        e.codec && (E = E.filter((pe) => pe === e.codec));
        let Le = yi(e.quality, e.bitrate) ?? new de("high"), Ge = await yl(E, { width: e.process && e.processedWidth ? e.processedWidth : w, height: e.process && e.processedHeight ? e.processedHeight : A, quality: Le });
        if (!Ge) {
          this.discardedTracks.push({ track: t, reason: "no_encodable_target_codec", trackOptions: e });
          return;
        }
        let ie = { codec: Ge, quality: Le, keyFrameInterval: e.keyFrameInterval, sizeChangeBehavior: e.fit ?? "passThrough", alpha: I, hardwareAcceleration: e.hardwareAcceleration, transform: {} };
        b(ie.transform);
        let He = w !== T || A !== S || c !== 0 && (!f || e.process !== void 0) || l && (!f || e.process !== void 0) || !!k || p !== await t.getCodedWidth() || g !== await t.getCodedHeight();
        if (!He) {
          var ye = [];
          try {
            let pe = new Jr({ format: new _c(), target: new nn() });
            let Se = new Kn(ie);
            pe.addVideoTrack(Se);
            await pe.start();
            let mt = new Yi(t, { hardwareAcceleration: e.hardwareAcceleration });
            let Oe = pt(ye, await mt.getSample(await t.getFirstTimestamp()));
            if (Oe) try {
              await Se.add(Oe), Oe.close(), await pe.finalize();
            } catch (tr) {
              O._warn("An error occurred when probing encoder support. Falling back to rerender path.", tr), pe.cancel(), He = true, ie.transform.force = true;
            }
            else await pe.cancel();
          } catch (we) {
            var Ye = we, it = true;
          } finally {
            ht(ye, Ye, it);
          }
        }
        e.frameRate && (ie.transform.frameRate = e.frameRate), e.process && (ie.transform.process = e.process), He && (u = 0, d = false, m = null, ie.transform.width = w, ie.transform.height = A, ie.transform.fit = e.fit ?? "fill", ie.transform.rotate = e.rotate, ie.transform.flip = e.flip, ie.transform.crop = k, ie.transform.alpha = I);
        let Ze = null;
        ie.onEncodedSample = (pe) => {
          Ze = pe.timestamp;
        };
        let dt = new Kn(ie);
        a = dt, this._registerTrackPump(async (pe) => {
          let Se = new Yi(t, { hardwareAcceleration: e.hardwareAcceleration });
          for await (var mt of Se.samples(this._startTimestamp, this._endTimestamp)) {
            var Oe = [];
            try {
              let ft = pt(Oe, mt);
              if (this._state === "canceled") break;
              let sn = Math.max(this._startTimestamp, ft.timestamp), on = Math.min(this._endTimestamp, ft.timestamp + ft.duration);
              sn > on || sn === on && ft.duration > 0 || (ft.setTimestamp(sn + this._timestampOffset), ft.setDuration(on - sn), this._updateProgress(r, ft.timestamp + ft.duration), await dt.add(ft), ft.close(), Ze !== null && (this._synchronizer.shouldWait(r, Ze) && await this._synchronizer.wait(Ze), await this._checkpoint(pe, Ze)));
            } catch (tr) {
              var rr = tr, Za = true;
            } finally {
              ht(Oe, rr, Za);
            }
          }
          dt.close(), this._closeTrack(r);
        });
      } else {
        let Ne = new Ei(n);
        a = Ne, this._registerTrackPump(async (Le) => {
          let Ge = new Ct(t), He = { decoderConfig: await t.getDecoderConfig() ?? void 0 }, Ze = new Qn(), dt = false, pe = false;
          if (P) for await (let Se of Ge.packets(P, void 0, { verifyKeyPackets: true })) {
            if (this._state === "canceled") break;
            if (Se.timestamp >= this._endTimestamp) {
              if (this._copyBoundaryPolicy === "shrink") break;
              {
                let Za = Se, ft = false, sn = 6;
                for (let on = 0; on < sn; on++) {
                  let Dc = await Ge.getNextPacket(Za, { metadataOnly: true });
                  if (!Dc) break;
                  if (Dc.timestamp < this._endTimestamp) {
                    ft = true;
                    break;
                  }
                  Za = Dc;
                }
                if (!ft) break;
              }
            }
            let mt = Se.timestamp, Oe = Se.timestamp + Se.duration;
            if (this._copyBoundaryPolicy === "shrink" && (mt = Math.max(mt, this._startTimestamp), Oe = Math.min(Oe, this._endTimestamp), Oe = Math.max(Oe, mt)), mt += this._timestampOffset, Oe += this._timestampOffset, Se.type === "key" && (dt = false), dt) continue;
            let tr = Se.type;
            if (tr === "key" && !Ze.check(mt, "key") && (tr = "delta"), !Ze.digest(mt, tr)) {
              dt = Se.type === "key", pe || (O._warn("Some video packets had to be dropped in order to produce correct output timestamps."), pe = true);
              continue;
            }
            let rr = Se.clone({ timestamp: mt, duration: Oe - mt, sideData: I === "discard" ? {} : Se.sideData, type: tr });
            this._updateProgress(r, rr.timestamp + rr.duration), await Ne.add(rr, He), this._synchronizer.shouldWait(r, rr.timestamp) && await this._synchronizer.wait(rr.timestamp), await this._checkpoint(Le, rr.timestamp);
          }
          Ne.close(), this._closeTrack(r);
        });
      }
      let v = null;
      !e.group && !this._composable && (v = new It());
      let _ = await t.getLanguageCode(), F = await t.getName(), D = await t.getDisposition(), L = x ? null : await t.getBitrate(), z = x ? null : await t.getAverageBitrate(), $ = I === "keep" && await t.canBeTransparent(), fe = e.maximumPacketCount;
      if (this.output.format.requiresMaximumPacketCount && fe === void 0) {
        let Ne = x ? this._startTimestamp : P?.timestamp ?? this._startTimestamp;
        fe = await this._estimateMaximumPacketCount(t, Ne, e.frameRate ?? null);
      }
      this.output.addVideoTrack(a, { frameRate: e.frameRate, languageCode: Fr(_) ? _ : void 0, name: F ?? void 0, disposition: D, rotation: u, flip: d, transformationMatrix: m ?? void 0, canBeTransparent: $, group: v ?? e.group, bitrate: L ?? void 0, averageBitrate: z ?? void 0, maximumPacketCount: fe }), this.utilizedTracks.push(t), this._outputTrackIds.push(r), this._outputOwnTrackGroups.push(v);
    }
    async _processAudioTrack(t, e, r) {
      let n = await t.getCodec();
      if (!n) {
        this.discardedTracks.push({ track: t, reason: "unknown_source_codec", trackOptions: e });
        return;
      }
      if (this.output.format.requiresMaximumPacketCount && e.maximumPacketCount === void 0 && this._endTimestamp === 1 / 0 && await t.isLive()) {
        this.discardedTracks.push({ track: t, reason: "unknown_maximum_packet_count", trackOptions: e });
        return;
      }
      let a, s = await t.getNumberOfChannels(), o = await t.getSampleRate(), c = e.numberOfChannels ?? s, l = e.sampleRate ?? o, u = null, d = this.output.format.getSupportedAudioCodecs(), m = !this._copyMode || !!e.forceTranscode || !!e.quality || !!e.bitrate || c !== s || l !== o || !d.includes(n) || !!e.codec && e.codec !== n || e.process !== void 0 || e.sampleFormat !== void 0, f = null;
      if (!m) {
        let w = new Ct(t), A = await w.getKeyPacket(this._startTimestamp, { verifyKeyPackets: true }) ?? await w.getFirstKeyPacket({ verifyKeyPackets: true });
        A && (this._copyBoundaryPolicy === "shrink" && A.timestamp < this._startTimestamp || this._copyBoundaryPolicy === "expand" && A.timestamp + A.duration <= this._startTimestamp && await t.hasOnlyKeyPackets()) && (A = await w.getNextKeyPacket(A, { verifyKeyPackets: true }));
        let C = await t.getPreRollDuration();
        if (b(C !== null), A && this._copyBoundaryPolicy === "expand" && C > 0 && (A = await w.getKeyPacket(A.timestamp - C, { verifyKeyPackets: true }) ?? await w.getFirstKeyPacket({ verifyKeyPackets: true })), f = A, A) if ((this._copyBoundaryPolicy === "shrink" ? Math.max(A.timestamp - this._startTimestamp, 0) : Math.max(this._startTimestamp - A.timestamp, 0)) > this._copyBoundaryTolerance) m = true;
        else if (this.output.format.supportsTimestampedMediaData) {
          if (this.output.format.negativeTimestampSupport !== "full" && A.timestamp < this._startTimestamp) {
            let I = Math.min(this._startTimestamp - A.timestamp, this._copyTimestampShiftTolerance);
            A.timestamp + I >= this._startTimestamp || this.output.format.negativeTimestampSupport === "prefer-non-negative" && this._copyMode === "forced" ? this._timestampOffset = Math.max(this._timestampOffset, -this._startTimestamp + I) : m = true;
          }
        } else if (this._timestampOffsetAdjusted) A.timestamp + this._timestampOffset === 0 || (m = true);
        else {
          let I = ne(this._startTimestamp - A.timestamp, -this._copyTimestampShiftTolerance, this._copyTimestampShiftTolerance);
          A.timestamp + I === this._startTimestamp ? (this._timestampOffset = -this._startTimestamp + I, this._timestampOffsetAdjusted = true) : m = true;
        }
      }
      if (m && this._copyMode === "forced") {
        this.discardedTracks.push({ track: t, reason: "cannot_copy", trackOptions: e });
        return;
      }
      if (m) {
        if (!await t.canDecode()) {
          this.discardedTracks.push({ track: t, reason: "undecodable_source_codec", trackOptions: e });
          return;
        }
        e.codec && (d = d.filter((P) => P === e.codec));
        let A = yi(e.quality, e.bitrate) ?? new de("high"), C = await wa(d, { numberOfChannels: e.process && e.processedNumberOfChannels ? e.processedNumberOfChannels : c, sampleRate: e.process && e.processedSampleRate ? e.processedSampleRate : l, quality: A });
        if (!C.some((P) => xr.includes(P)) && d.some((P) => xr.includes(P)) && (c !== nd || l !== ad)) {
          let v = (await wa(d, { numberOfChannels: nd, sampleRate: ad, quality: A })).find((_) => xr.includes(_));
          v ? (u = v, c = nd, l = ad) : u = C[0] ?? null;
        } else u = C[0] ?? null;
        if (u === null) {
          this.discardedTracks.push({ track: t, reason: "no_encodable_target_codec", trackOptions: e });
          return;
        }
        let E = { codec: u, quality: A, transform: { sampleFormat: e.sampleFormat, process: e.process } };
        b(E.transform), c !== s && (E.transform.numberOfChannels = c), l !== o && (E.transform.sampleRate = l);
        let I = null;
        E.onEncodedSample = (P) => {
          I = P.timestamp;
        };
        let x = new Qa(E);
        a = x, this._registerTrackPump(async (P) => {
          let v = null, _ = new Hn(t);
          for await (var Ye of _.samples(this._startTimestamp, this._endTimestamp)) {
            var it = [];
            try {
              let ie = pt(it, Ye);
              var $ = [];
              try {
                if (this._state === "canceled") break;
                let He = 0;
                let Ze = ie.numberOfFrames;
                ie.timestamp < this._startTimestamp && (He = Math.round((this._startTimestamp - ie.timestamp) * ie.sampleRate));
                ie.timestamp + ie.duration > this._endTimestamp && (Ze = Math.round((this._endTimestamp - ie.timestamp) * ie.sampleRate));
                if (He >= Ze) {
                  ie.close();
                  continue;
                }
                let dt;
                if (He > 0 || Ze < ie.numberOfFrames) {
                  let Se = ie.trim(He, Ze);
                  if (ie.close(), dt = Se, Se.numberOfFrames === 0) {
                    Se.close();
                    continue;
                  }
                } else dt = ie;
                let pe = pt($, dt);
                pe.setTimestamp(pe.timestamp + this._timestampOffset);
                v === null && (v = this.output.format.supportsTimestampedMediaData ? 0 : Math.round(pe.timestamp * pe.sampleRate));
                if (v > 0) {
                  let Se = wt(ie.format) * pe.numberOfChannels, mt = new Uint8Array(Se * Math.min(v, pe.sampleRate));
                  (ie.format === "u8" || ie.format === "u8-planar") && mt.fill(2 ** 7);
                  for (let Oe = 0; Oe < v; Oe += pe.sampleRate) {
                    var F = [];
                    try {
                      let tr = Math.min(v - Oe, pe.sampleRate);
                      let rr = pt(F, new ve({ data: mt.subarray(0, Se * tr), _doNotCopy: true, format: ie.format, numberOfChannels: pe.numberOfChannels, sampleRate: pe.sampleRate, timestamp: Oe / pe.sampleRate }));
                      await this._registerAudioSample(P, rr, x, r, () => I);
                    } catch (D) {
                      var L = D, z = true;
                    } finally {
                      ht(F, L, z);
                    }
                  }
                  v = 0;
                }
                await this._registerAudioSample(P, pe, x, r, () => I);
              } catch (fe) {
                var ye = fe, we = true;
              } finally {
                ht($, ye, we);
              }
            } catch (Ne) {
              var Le = Ne, Ge = true;
            } finally {
              ht(it, Le, Ge);
            }
          }
          x.close(), this._closeTrack(r);
        });
      } else {
        let w = new Ii(n);
        a = w, this._registerTrackPump(async (A) => {
          let C = new Ct(t), I = { decoderConfig: await t.getDecoderConfig() ?? void 0 }, x = new Qn(), P = false, v = false;
          if (f) for await (let _ of C.packets(f)) {
            if (this._state === "canceled" || _.timestamp >= this._endTimestamp || this._copyBoundaryPolicy === "shrink" && _.timestamp + _.duration > this._endTimestamp) break;
            let F = _.timestamp + this._timestampOffset;
            if (_.type === "key" && (P = false), P) continue;
            if (!x.digest(F, _.type)) {
              P = _.type === "key", v || (O._warn("Some audio packets had to be dropped in order to produce correct output timestamps."), v = true);
              continue;
            }
            let D = _.clone({ timestamp: F, duration: _.duration });
            this._updateProgress(r, D.timestamp + D.duration), await w.add(D, I), this._synchronizer.shouldWait(r, D.timestamp) && await this._synchronizer.wait(D.timestamp), await this._checkpoint(A, D.timestamp);
          }
          w.close(), this._closeTrack(r);
        });
      }
      let p = null;
      !e.group && !this._composable && (p = new It());
      let g = await t.getLanguageCode(), h = await t.getName(), y = await t.getDisposition(), k = m ? null : await t.getBitrate(), T = m ? null : await t.getAverageBitrate(), S = e.maximumPacketCount;
      if (this.output.format.requiresMaximumPacketCount && S === void 0) {
        let w = null;
        m && (b(u), w = l / Zf(u, l));
        let A = m ? this._startTimestamp : f?.timestamp ?? this._startTimestamp;
        S = await this._estimateMaximumPacketCount(t, A, w);
      }
      this.output.addAudioTrack(a, { languageCode: Fr(g) ? g : void 0, name: h ?? void 0, disposition: y, group: p ?? e.group, bitrate: k ?? void 0, averageBitrate: T ?? void 0, maximumPacketCount: S }), this.utilizedTracks.push(t), this._outputTrackIds.push(r), this._outputOwnTrackGroups.push(p);
    }
    async _estimateMaximumPacketCount(t, e, r) {
      if (r === null) {
        let s = await t.computePacketStats(ly);
        if (s.averagePacketRate === 1 / 0) return s.packetCount;
        r = s.averagePacketRate;
      }
      let n = Math.min(await this._getTrackDuration(t), this._endTimestamp), a = Math.max(n - e, 0);
      return Math.ceil(1.5 * r * a) + 64;
    }
    _getTrackDuration(t) {
      let e = this._trackDurations.get(t);
      return e || (e = (async () => await t.isLive() ? 1 / 0 : await t.getDurationFromMetadata() ?? await t.computeDuration())(), this._trackDurations.set(t, e)), e;
    }
    async _registerAudioSample(t, e, r, n, a) {
      this._updateProgress(n, e.timestamp + e.duration), await r.add(e), e.close();
      let s = a();
      s !== null && (this._synchronizer.shouldWait(n, s) && await this._synchronizer.wait(s), await this._checkpoint(t, s));
    }
    _registerTrackPump(t) {
      let e = { done: false, resolvers: te(), wake: null, start: () => {
        t(e).then(() => {
          e.done = true, e.resolvers.resolve();
        }, (r) => {
          e.resolvers.reject(r);
        });
      } };
      this._trackPumps.push(e);
    }
    async _checkpoint(t, e) {
      for (; this._state !== "canceled" && (e >= this._executionUntil || this._pauseRequested); ) {
        t.resolvers.resolve();
        let { promise: r, resolve: n } = te();
        t.wake = n, await r;
      }
    }
    _closeTrack(t) {
      this._synchronizer.closeTrack(t), this._maxTimestamps.delete(t), this._reportProgress();
    }
    _updateProgress(t, e) {
      this._computeProgress && (this._maxTimestamps.set(t, Math.max(e, this._maxTimestamps.get(t))), this._reportProgress());
    }
    _reportProgress() {
      if (!this._computeProgress || this._maxTimestamps.size === 0) return;
      b(this._totalDuration !== null);
      let t = Math.min(...this._maxTimestamps.values()), e = this._totalDuration > 0 ? ne(t / this._totalDuration, 0, 1) : 0;
      this._lastProcessedTime = t, e !== this._lastProgress && (this._lastProgress = e, this.onProgress?.(e, t));
    }
  };
  var Jn = class extends Error {
    constructor(t = "Conversion has been canceled.") {
      super(t), this.name = "ConversionCanceledError";
    }
  };
  var Mp = 1;
  var od = class {
    constructor(t) {
      this.maxTimestamps = /* @__PURE__ */ new Map();
      this.resolvers = [];
      this.conversion = t;
    }
    declareTrack(t) {
      this.maxTimestamps.set(t, -1 / 0);
    }
    shouldWait(t, e) {
      let r = this.maxTimestamps.get(t);
      b(r !== void 0), this.maxTimestamps.set(t, Math.max(e, r));
      let n = this.computeMinAndMaybeResolve();
      return this.conversion._state === "canceled" || this.conversion._pauseRequested || e >= this.conversion._executionUntil ? false : e - n > Mp;
    }
    wait(t) {
      let { promise: e, resolve: r } = te();
      return this.resolvers.push({ timestamp: t, resolve: r }), e;
    }
    closeTrack(t) {
      this.maxTimestamps.delete(t), this.computeMinAndMaybeResolve();
    }
    resolveAll() {
      for (let t of this.resolvers) t.resolve();
      this.resolvers.length = 0;
    }
    computeMinAndMaybeResolve() {
      let t = 1 / 0;
      for (let [, e] of this.maxTimestamps) t = Math.min(t, e);
      for (let e = 0; e < this.resolvers.length; e++) {
        let r = this.resolvers[e];
        r.timestamp - t < Mp && (r.resolve(), this.resolvers.splice(e, 1), e--);
      }
      return t;
    }
  };
  var Fp = Symbol.for("mediabunny loaded");
  globalThis[Fp] && O._error(`[WARNING]
Mediabunny was loaded twice. This will likely cause Mediabunny not to work correctly. Check if multiple dependencies are importing different versions of Mediabunny, or if something is being bundled incorrectly.`);
  globalThis[Fp] = true;

  // apps/videoedit/fast-trim.mjs?v=fd4a1ee4
  var EPSILON = 1e-7;
  var metadataOnly = { metadataOnly: true };
  var verified = { verifyKeyPackets: true };
  function bytesOf(value) {
    return ArrayBuffer.isView(value) ? new Uint8Array(value.buffer, value.byteOffset, value.byteLength) : value instanceof ArrayBuffer ? new Uint8Array(value) : null;
  }
  function isIdr(packet, config) {
    const description = bytesOf(config?.description);
    if (!description || description.length < 7 || description[0] !== 1) return false;
    const lengthBytes = (description[4] & 3) + 1, data = packet.data;
    let idr = false;
    for (let offset = 0; offset < data.length; ) {
      if (offset + lengthBytes > data.length) return false;
      let length = 0;
      for (let i14 = 0; i14 < lengthBytes; i14++) length = length * 256 + data[offset++];
      if (!length || offset + length > data.length) return false;
      const type = data[offset] & 31;
      if (type >= 1 && type <= 4) return false;
      if (type === 5) idr = true;
      offset += length;
    }
    return idr;
  }
  async function planFastTrim(video, info, edit, checkAbort, onProgress = () => {
  }) {
    if (info.rotation !== 0 || edit.crop.width !== info.width || edit.crop.height !== info.height || await video.getSquarePixelWidth() !== await video.getCodedWidth() || await video.getSquarePixelHeight() !== await video.getCodedHeight()) return null;
    checkAbort();
    const config = await video.getDecoderConfig(), sink = new Ct(video);
    const first = await sink.getKeyPacket(edit.start, verified);
    if (!first || Math.abs(first.timestamp - edit.start) > EPSILON || !isIdr(first, config)) return null;
    let stop = await sink.getKeyPacket(edit.end, verified);
    while (stop && (stop.timestamp < edit.end - EPSILON || !isIdr(stop, config))) {
      checkAbort();
      stop = await sink.getNextKeyPacket(stop, verified);
    }
    let packetCount = 0, packetBytes = 0, maxEnd = edit.start, previous = -Infinity;
    let excluded = false, reordered = false;
    for await (const packet of sink.packets(first, stop ?? void 0, metadataOnly)) {
      checkAbort();
      if (!Number.isFinite(packet.timestamp) || !Number.isFinite(packet.duration) || packet.duration <= 0 || !Number.isSafeInteger(packet.byteLength) || packet.byteLength <= 0) return null;
      if (packet.timestamp < edit.start - EPSILON) return null;
      if (packet.timestamp >= edit.end - EPSILON) {
        excluded = true;
        continue;
      }
      if (excluded) return null;
      if (packet.timestamp < previous - EPSILON) reordered = true;
      previous = packet.timestamp;
      maxEnd = Math.max(maxEnd, packet.timestamp + packet.duration);
      packetBytes += packet.byteLength;
      packetCount++;
      onProgress(Math.min(1, (maxEnd - edit.start) / edit.duration));
    }
    const roundedFileEnd = !stop && !excluded && Math.abs(edit.end - info.duration) <= EPSILON && maxEnd < edit.end && edit.end - maxEnd <= 1e-3 + EPSILON;
    if (!packetCount || !roundedFileEnd && (maxEnd < edit.end - EPSILON || reordered && Math.abs(maxEnd - edit.end) > EPSILON)) return null;
    return {
      sink,
      first,
      stop,
      config,
      packetCount,
      packetBytes,
      // Allow for all per-sample MP4 tables and AAC re-encoding. ByteStore also enforces the hard limit.
      estimatedBytes: packetBytes + packetCount * 64 + 1048576 + (info.audioCount ? Math.ceil(128e3 * edit.duration / 8 * 1.25) + 1048576 : 0)
    };
  }
  async function* videoPackets(plan, edit, checkAbort) {
    let count = 0;
    for await (const packet of plan.sink.packets(plan.first, plan.stop ?? void 0, verified)) {
      if (count === plan.packetCount) break;
      checkAbort();
      count++;
      yield packet.clone({
        type: packet.type === "key" && !isIdr(packet, plan.config) ? "delta" : packet.type,
        timestamp: Math.max(0, packet.timestamp - edit.start),
        duration: Math.min(packet.duration, edit.end - packet.timestamp),
        sideData: {}
      });
    }
    if (count !== plan.packetCount) throw new Error("\u6620\u50CF\u306E\u5207\u308A\u51FA\u3057\u7BC4\u56F2\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u5225\u306E\u52D5\u753B\u3067\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002");
  }
  async function* trimmedAudio(sink, edit, checkAbort) {
    for await (let sample of sink.samples(edit.start, edit.end)) {
      try {
        checkAbort();
        const from = Math.max(0, Math.min(sample.numberOfFrames, Math.round((edit.start - sample.timestamp) * sample.sampleRate)));
        const to2 = Math.max(from, Math.min(sample.numberOfFrames, Math.round((edit.end - sample.timestamp) * sample.sampleRate)));
        if (from !== 0 || to2 !== sample.numberOfFrames) {
          const trimmed = sample.trim(from, to2);
          sample.close();
          sample = trimmed;
        }
        if (!sample.numberOfFrames) continue;
        sample.setTimestamp(Math.max(0, sample.timestamp - edit.start));
        yield sample;
      } finally {
        sample.close();
      }
    }
  }
  async function executeFastTrim(output, plan, audio, info, edit, checkAbort, onProgress, dependencies = {}) {
    const videoSource = new Ei("avc");
    output.addVideoTrack(videoSource, { rotation: 0 });
    const tracks = [{
      source: videoSource,
      iterator: videoPackets(plan, edit, checkAbort),
      meta: { decoderConfig: plan.config },
      position: 0,
      count: 0
    }];
    if (audio) {
      const source = (dependencies.createAudioSource || ((options) => new Qa(options)))({
        codec: "aac",
        bitrate: 128e3,
        transform: { sampleRate: 48e3, numberOfChannels: info.channels }
      });
      output.addAudioTrack(source);
      const sink = (dependencies.audioSinkFor || ((track) => new Hn(track)))(audio);
      tracks.push({ source, iterator: trimmedAudio(sink, edit, checkAbort), position: 0, count: 0 });
    }
    return executeTracks(output, tracks, edit, checkAbort, onProgress);
  }
  async function executeTracks(output, tracks, edit, checkAbort, onProgress) {
    let processingMs, finalizeMs;
    const started = performance.now();
    try {
      await output.start();
      for (const track of tracks) track.next = await track.iterator.next();
      while (tracks.some((track) => !track.next.done)) {
        checkAbort();
        const track = tracks.filter((track2) => !track2.next.done).reduce((a, b2) => a.next.value.timestamp <= b2.next.value.timestamp ? a : b2);
        const sample = track.next.value;
        await track.source.add(sample, track.meta);
        track.count++;
        track.position = Math.max(track.position, sample.timestamp + sample.duration);
        onProgress(Math.min(...tracks.map((t) => t.next.done ? edit.duration : t.position)) / edit.duration);
        track.next = await track.iterator.next();
      }
      if (tracks.some((track) => !track.count)) throw new Error("\u6620\u50CF\u307E\u305F\u306F\u97F3\u58F0\u3092\u4FDD\u6301\u3057\u3066\u5909\u63DB\u3067\u304D\u307E\u305B\u3093\u3002\u5BFE\u5FDC\u3059\u308BMP4\u304B\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
      for (const track of tracks) track.source.close();
      processingMs = performance.now() - started;
      checkAbort();
      const finalizeStarted = performance.now();
      await output.finalize();
      finalizeMs = performance.now() - finalizeStarted;
      return { processingMs, finalizeMs };
    } finally {
      await Promise.allSettled(tracks.map((track) => track.iterator.return?.()));
    }
  }

  // apps/videoedit/media-engine.mjs?v=c522e9f3
  var import_video_core = __toESM(require_video_core(), 1);

  // apps/videoedit/audio-mix.mjs?v=60713ac6
  var import_audio_settings = __toESM(require_audio_settings(), 1);

  // apps/videoedit/audio-filter.mjs?v=8b0f68d3
  var OUTPUT_RATE = 48e3;
  var PHASES = 512;
  var FILTER_CONTEXT = 34 / OUTPUT_RATE;
  var DownsampleFilter = class {
    constructor(rate) {
      this.rate = rate;
      this.half = Math.ceil(32 * rate / OUTPUT_RATE);
      const cutoff = 0.45 * OUTPUT_RATE / rate;
      this.phases = Array.from({ length: PHASES + 1 }, (_, phase) => {
        const weights = new Float32Array(2 * this.half + 1), fraction = phase / PHASES;
        let sum = 0;
        for (let tap = -this.half; tap <= this.half; tap++) {
          const distance = tap - fraction, x = distance / this.half;
          if (Math.abs(x) >= 1) continue;
          const sinc = distance === 0 ? 2 * cutoff : Math.sin(2 * Math.PI * cutoff * distance) / (Math.PI * distance);
          const weight = sinc * (0.42 + 0.5 * Math.cos(Math.PI * x) + 0.08 * Math.cos(2 * Math.PI * x));
          weights[tap + this.half] = weight;
          sum += weight;
        }
        for (let i14 = 0; i14 < weights.length; i14++) weights[i14] /= sum;
        return weights;
      });
    }
    add(data, outputIndex, blocks, sample, position, gain) {
      const index = Math.floor(position), weights = this.phases[Math.round((position - index) * PHASES)];
      let left = 0, right = 0, covered = -this.half - 1;
      for (const block of blocks) {
        if (block.rate !== this.rate) continue;
        const relative = Math.round((block.timestamp - sample.timestamp) * this.rate) - index;
        const first = Math.max(-this.half, relative, covered + 1), last = Math.min(this.half, relative + block.frames - 1);
        const l = block.planes[0], r = block.planes[1] || l;
        for (let tap = first; tap <= last; tap++) {
          const weight = weights[tap + this.half], frame = tap - relative;
          left += l[frame] * weight;
          right += r[frame] * weight;
        }
        covered = Math.max(covered, last);
      }
      data[outputIndex] += Math.max(-1, Math.min(1, left)) * gain;
      data[outputIndex + 1] += Math.max(-1, Math.min(1, right)) * gain;
    }
  };

  // apps/videoedit/audio-mix.mjs?v=60713ac6
  var settings = globalThis.VideoAudioSettings;
  var pcm = /* @__PURE__ */ new Set(["pcm-u8", "pcm-s16", "pcm-s24", "pcm-s32", "pcm-f32"]);
  function audioInputFor(file) {
    settings.checkFile(file);
    return new Xi({ formats: [du, lu, Vf], source: new tu(file, { maxCacheSize: 4 * 1024 ** 2 }) });
  }
  async function inspectAudioInput(input, checkAbort = () => {
  }, onProgress = () => {
  }) {
    let tracks, videos, format, track, codec, sampleRate, channels, duration;
    try {
      [tracks, videos, format] = await Promise.all([input.getAudioTracks(), input.getVideoTracks(), input.getFormat()]);
      if (tracks.length !== 1 || videos.length) throw new Error("\u97F3\u58F01\u672C\u306EMP3\u30FBM4A\u30FBWAV\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002\u6620\u50CF\u3084\u8907\u6570\u306E\u97F3\u58F0\u306B\u306F\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u305B\u3093\u3002");
      track = tracks[0];
      [codec, sampleRate, channels] = await Promise.all([track.getCodec(), track.getSampleRate(), track.getNumberOfChannels()]);
    } catch (error) {
      if (error.message.startsWith("\u97F3\u58F01\u672C")) throw error;
      throw new Error("\u97F3\u58F0\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002MP3\u30FBAAC\u306EM4A\u30FB\u975E\u5727\u7E2EPCM\u306EWAV\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
    }
    checkAbort();
    const kind = format === du && codec === "mp3" ? "MP3" : format === lu && codec === "aac" ? "M4A" : format === Vf && pcm.has(codec) ? "WAV" : null;
    if (!kind || !Number.isInteger(sampleRate) || sampleRate < 8e3 || sampleRate > 192e3 || ![1, 2].includes(channels))
      throw new Error("8\u301C192kHz\u30FB\u30E2\u30CE\u30E9\u30EB\uFF0F\u30B9\u30C6\u30EC\u30AA\u306EMP3\u3001AAC\u306EM4A\u3001PCM WAV\u306B\u5BFE\u5FDC\u3057\u307E\u3059\u3002");
    if (kind === "MP3") {
      duration = 0;
      let count = 0;
      for await (const packet of new Ct(track).packets(void 0, void 0, { metadataOnly: true })) {
        checkAbort();
        duration = Math.max(duration, packet.timestamp + packet.duration);
        if (!Number.isFinite(duration) || duration > 14400 + 1e-6) throw new Error("\u8FFD\u52A0\u3059\u308B\u97F3\u58F0\u306F4\u6642\u9593\u4EE5\u5185\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
        if (++count % 4096 === 0) onProgress(Math.min(0.99, duration / 14400));
      }
    } else duration = await track.computeDuration();
    checkAbort();
    if (!Number.isFinite(duration) || duration <= 0 || duration > 14400 + 1e-6 || Math.abs(await track.getFirstTimestamp()) > 1)
      throw new Error("4\u6642\u9593\u4EE5\u5185\u3067\u3001\u6642\u523B\u60C5\u5831\u3092\u8AAD\u307F\u53D6\u308C\u308B\u97F3\u58F0\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
    return { track, info: { kind, codec, sampleRate, channels, duration } };
  }
  async function inspectAddedAudio(file, onProgress = () => {
  }) {
    const input = audioInputFor(file);
    try {
      return (await inspectAudioInput(input, () => {
      }, onProgress)).info;
    } finally {
      input.dispose();
    }
  }
  var PcmCursor = class {
    constructor(sink, start, end, checkAbort, rate) {
      const padding = rate > settings.RATE ? FILTER_CONTEXT : 0;
      this.iterator = sink.samples(Math.max(0, start - padding), end + padding);
      this.checkAbort = checkAbort;
      this.blocks = [];
      this.filter = null;
      this.lastEnd = -Infinity;
      this.finished = false;
      this.used = false;
    }
    async read() {
      this.checkAbort();
      const item = await this.iterator.next();
      if (item.done) {
        this.finished = true;
        return null;
      }
      const sample = item.value;
      try {
        const { timestamp, sampleRate: rate, numberOfFrames: frames, numberOfChannels: channels } = sample;
        if (!Number.isFinite(timestamp) || !Number.isInteger(rate) || rate < 8e3 || rate > 192e3 || ![1, 2].includes(channels) || !Number.isInteger(frames) || frames <= 0 || frames > rate * 2 || timestamp < this.lastEnd - 2 / rate)
          throw new Error("\u97F3\u58F0\u306E\u6642\u523B\u60C5\u5831\u307E\u305F\u306F\u97F3\u58F0\u30C7\u30FC\u30BF\u3092\u51E6\u7406\u3067\u304D\u307E\u305B\u3093\u3002\u5225\u306E\u97F3\u58F0\u3067\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002");
        const planes = Array.from({ length: channels }, (_, planeIndex) => {
          const data = new Float32Array(frames);
          sample.copyTo(data, { planeIndex, format: "f32-planar" });
          for (let i14 = 0; i14 < frames; i14++) {
            if (!Number.isFinite(data[i14])) throw new Error("\u97F3\u58F0\u306B\u51E6\u7406\u3067\u304D\u306A\u3044\u5024\u304C\u542B\u307E\u308C\u3066\u3044\u307E\u3059\u3002");
            data[i14] = Math.max(-1, Math.min(1, data[i14]));
          }
          return data;
        });
        this.lastEnd = timestamp + frames / rate;
        return { timestamp, end: this.lastEnd, rate, frames, planes };
      } finally {
        sample.close();
      }
    }
    async fill(data, frame, count, sourceStart, offset, sourceEnd, gain) {
      if (!gain) return;
      for (let i14 = 0; i14 < count; i14++) {
        const elapsed = (frame + i14) / settings.RATE - offset;
        const time = sourceStart + elapsed;
        if (elapsed < -1e-9 || time >= sourceEnd - 1e-9) continue;
        while (this.blocks[0]?.end <= time - FILTER_CONTEXT) this.blocks.shift();
        while (!this.finished && (!this.blocks.length || this.blocks.at(-1).end <= time + FILTER_CONTEXT)) {
          const block = await this.read();
          if (!block) break;
          this.blocks.push(block);
          while (this.blocks[0]?.end <= time - FILTER_CONTEXT) this.blocks.shift();
          if (this.blocks.length > 1024) throw new Error("\u97F3\u58F0\u306E\u6642\u523B\u60C5\u5831\u3092\u51E6\u7406\u3067\u304D\u307E\u305B\u3093\u3002");
        }
        const blockIndex = this.blocks.findIndex((block) => time >= block.timestamp - 1e-9 && time < block.end - 1e-9);
        if (blockIndex < 0) continue;
        const sample = this.blocks[blockIndex];
        this.used = true;
        const position = Math.max(0, (time - sample.timestamp) * sample.rate);
        if (sample.rate > settings.RATE) {
          if (this.filter?.rate !== sample.rate) this.filter = new DownsampleFilter(sample.rate);
          this.filter.add(data, 2 * i14, this.blocks, sample, position, gain);
          continue;
        }
        const index = Math.min(sample.frames - 1, Math.floor(position)), fraction = position - index;
        const next = this.blocks[blockIndex + 1];
        for (let channel = 0; channel < 2; channel++) {
          const plane = sample.planes[Math.min(channel, sample.planes.length - 1)];
          const a = plane[index];
          const adjacent = next && Math.abs(next.timestamp - sample.end) < 2 / sample.rate;
          const b2 = index + 1 < sample.frames ? plane[index + 1] : adjacent ? next.planes[Math.min(channel, next.planes.length - 1)][0] : a;
          data[2 * i14 + channel] += (a + (b2 - a) * fraction) * gain;
        }
      }
    }
    async close() {
      this.blocks = [];
      this.filter = null;
      await this.iterator.return?.();
    }
  };
  async function* mixedAudio(original, added, edit, mix, checkAbort, dependencies = {}) {
    const sinkFor = dependencies.audioSinkFor || ((track) => new Hn(track));
    const cursors = [];
    try {
      if (original && mix.originalGain) cursors.push({
        cursor: new PcmCursor(sinkFor(original), edit.start, edit.end, checkAbort, await original.getSampleRate()),
        start: edit.start,
        end: edit.end,
        offset: 0,
        gain: mix.originalGain
      });
      if (mix.addedGain) cursors.push({
        cursor: new PcmCursor(sinkFor(added), mix.start, mix.end, checkAbort, await added.getSampleRate()),
        start: mix.start,
        end: mix.end,
        offset: mix.offset,
        gain: mix.addedGain,
        required: true
      });
      for (let frame = 0; frame < mix.frames; frame += settings.BLOCK) {
        checkAbort();
        const count = Math.min(settings.BLOCK, mix.frames - frame), data = new Float32Array(count * 2);
        for (const source of cursors) await source.cursor.fill(data, frame, count, source.start, source.offset, source.end, source.gain);
        const sample = new ve({ data, format: "f32", sampleRate: settings.RATE, numberOfChannels: 2, timestamp: frame / settings.RATE });
        try {
          yield sample;
        } finally {
          sample.close();
        }
      }
      if (cursors.some((source) => source.required && !source.cursor.used)) throw new Error("\u6307\u5B9A\u7BC4\u56F2\u306E\u97F3\u58F0\u3092\u8AAD\u307F\u53D6\u308C\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u97F3\u58F0\u306E\u4F7F\u7528\u7BC4\u56F2\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    } finally {
      await Promise.allSettled(cursors.map((source) => source.cursor.close()));
    }
  }
  async function* trimmedVideo(sink, edit, checkAbort) {
    for await (const sample of sink.samples(edit.start, edit.end)) {
      try {
        checkAbort();
        const start = Math.max(edit.start, sample.timestamp), end = Math.min(edit.end, sample.timestamp + sample.duration);
        if (end <= start) continue;
        sample.setTimestamp(start - edit.start);
        sample.setDuration(end - start);
        yield sample;
      } finally {
        sample.close();
      }
    }
  }
  function overlayVideoOptions(edit) {
    return {
      codec: "avc",
      bitrate: edit.bitrate,
      sizeChangeBehavior: "passThrough",
      transform: { width: edit.crop.width, height: edit.crop.height, crop: edit.crop, rotate: 0, fit: "fill", force: true }
    };
  }
  async function executeAudioEdit(output, video, plan, original, added, edit, mix, checkAbort, onProgress, dependencies = {}) {
    const tracks = [];
    if (video) {
      const source2 = plan ? new Ei("avc") : (dependencies.createVideoSource || ((options) => new Kn(options)))(overlayVideoOptions(edit));
      const iterator = plan ? videoPackets(plan, edit, checkAbort) : trimmedVideo((dependencies.videoSinkFor || ((track) => new Yi(track)))(video), edit, checkAbort);
      output.addVideoTrack(source2, { rotation: 0 });
      tracks.push({ source: source2, iterator, meta: plan ? { decoderConfig: plan.config } : void 0, position: 0, count: 0 });
    }
    const source = (dependencies.createAudioSource || ((options) => new Qa(options)))({ codec: "aac", bitrate: 128e3 });
    output.addAudioTrack(source);
    tracks.push({ source, iterator: mixedAudio(original, added, edit, mix, checkAbort, dependencies), position: 0, count: 0 });
    return executeTracks(output, tracks, edit, checkAbort, onProgress);
  }

  // apps/videoedit/media-engine.mjs?v=c522e9f3
  var core = globalThis.VideoEditCore;
  var audioSettings = globalThis.VideoAudioSettings;
  function inputFor(file) {
    core.checkFile(file);
    return new Xi({ formats: [lu], source: new tu(file, { maxCacheSize: 4 * 1024 ** 2 }) });
  }
  async function inspectInput(input) {
    let info, video, audio;
    try {
      const [primaryVideo, primaryAudio, videos, audios] = await Promise.all([
        input.getPrimaryVideoTrack(),
        input.getPrimaryAudioTrack(),
        input.getVideoTracks(),
        input.getAudioTracks()
      ]);
      video = primaryVideo;
      audio = primaryAudio;
      if (video) info = {
        width: await video.getDisplayWidth(),
        height: await video.getDisplayHeight(),
        duration: await input.computeDuration(),
        videoCodec: await video.getCodec(),
        audioCodec: audio ? await audio.getCodec() : null,
        channels: audio ? await audio.getNumberOfChannels() : 0,
        videoCount: videos.length,
        audioCount: audios.length,
        rotation: await video.getRotation()
      };
    } catch (_) {
      throw new Error("\u5BFE\u5FDC\u3059\u308BMP4\u3068\u3057\u3066\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002H.264\u6620\u50CF\u30FBAAC\u97F3\u58F0\u306EMP4\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
    }
    if (!video) throw new Error("\u6620\u50CF\u3092\u542B\u3080MP4\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
    core.checkMedia(info);
    return { info, video, audio };
  }
  async function inspectVideo(file) {
    const input = inputFor(file);
    try {
      return (await inspectInput(input)).info;
    } finally {
      input.dispose();
    }
  }
  function conversionOptions(input, output, info, edit) {
    const fullFrame = edit.crop.left === 0 && edit.crop.top === 0 && edit.crop.width === info.width && edit.crop.height === info.height;
    return {
      input,
      output,
      tracks: "primary",
      trim: { start: edit.start, end: edit.end },
      tags: {},
      showWarnings: false,
      video: {
        codec: "avc",
        bitrate: edit.bitrate,
        forceTranscode: true,
        allowRotationMetadata: false,
        ...fullFrame ? {} : { crop: edit.crop },
        width: edit.crop.width,
        height: edit.crop.height,
        fit: "fill"
      },
      audio: info.audioCount ? { codec: "aac", bitrate: 128e3, sampleRate: 48e3, numberOfChannels: info.channels, forceTranscode: true } : { discard: true }
    };
  }
  async function exportVideo(file, values, onProgress, signal, dependencies = {}) {
    const input = (dependencies.inputFor || inputFor)(file), store = new core.ByteStore();
    const started = performance.now();
    let output, conversion, addedInput;
    const checkAbort = () => {
      if (signal.aborted) throw new DOMException("\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002", "AbortError");
    };
    let reportedProgress = 0;
    const report = (progress) => {
      checkAbort();
      const next = Math.max(0, Math.min(0.99, progress));
      if (Math.floor(next * 1e3) <= Math.floor(reportedProgress * 1e3)) return;
      reportedProgress = next;
      onProgress(next);
    };
    try {
      const { info, video, audio } = await inspectInput(input);
      let added, mix;
      const edit = core.selection(info, values);
      if (values.audio) {
        addedInput = (dependencies.audioInputFor || audioInputFor)(values.audio.file);
        added = await inspectAudioInput(addedInput, checkAbort);
        mix = audioSettings.selection(edit.duration, added.info, values.audio, !!audio);
        if (!info.audioCount) edit.estimatedBytes += Math.ceil(128e3 * edit.duration / 8 * 1.25) + 1048576;
      }
      const outputInfo = mix ? { ...info, audioCount: 1, channels: 2 } : info;
      checkAbort();
      let plan = values.cropEnabled ? null : await (dependencies.planFastTrim || planFastTrim)(
        video,
        outputInfo,
        edit,
        checkAbort,
        (progress) => report(Math.max(0, Math.min(0.1, progress * 0.1)))
      );
      if (plan?.estimatedBytes > core.LIMITS.outputBytes) plan = null;
      if (!plan && edit.estimatedBytes > core.LIMITS.outputBytes) throw new Error("\u51FA\u529B\u304C\u5927\u304D\u304F\u306A\u308B\u898B\u8FBC\u307F\u3067\u3059\u3002128MB\u4EE5\u5185\u3068\u306A\u308B\u77ED\u3044\u6642\u9593\u7BC4\u56F2\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
      checkAbort();
      if (!plan && !await video.canDecode()) throw new Error("\u3053\u306E\u7AEF\u672B\u3067\u306F\u5143\u52D5\u753B\u306EH.264\u6620\u50CF\u3092\u8AAD\u307F\u53D6\u308C\u307E\u305B\u3093\u3002\u5225\u306E\u5BFE\u5FDC\u7AEF\u672B\u3067\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002");
      if (audio && (!mix || mix.originalGain) && !await audio.canDecode()) throw new Error("\u3053\u306E\u7AEF\u672B\u3067\u306F\u5143\u52D5\u753B\u306EAAC\u97F3\u58F0\u3092\u8AAD\u307F\u53D6\u308C\u307E\u305B\u3093\u3002\u5225\u306E\u5BFE\u5FDC\u7AEF\u672B\u3067\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002");
      if (added && mix.addedGain && !await added.track.canDecode()) throw new Error("\u3053\u306E\u7AEF\u672B\u3067\u306F\u8FFD\u52A0\u3057\u305F\u97F3\u58F0\u3092\u8AAD\u307F\u53D6\u308C\u307E\u305B\u3093\u3002\u5225\u306E\u5F62\u5F0F\u306E\u97F3\u58F0\u3067\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002");
      const encodableVideo = !!plan || await (dependencies.canEncodeVideo || Gs)("avc", { width: edit.crop.width, height: edit.crop.height, bitrate: edit.bitrate });
      if (!encodableVideo) throw new Error("\u73FE\u5728\u306E\u51FA\u529B\u5BF8\u6CD5\uFF08" + edit.crop.width + " \xD7 " + edit.crop.height + " px\uFF09\u3067\u306FH.264\u3092\u66F8\u304D\u51FA\u305B\u307E\u305B\u3093\u3002\u5207\u308A\u629C\u304F\u7BC4\u56F2\u3092\u5E83\u3052\u308B\u304B\u3001\u5225\u306E\u5BFE\u5FDC\u7AEF\u672B\u3067\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002");
      const encodableAudio = !audio && !mix || await (dependencies.canEncodeAudio || Qs)("aac", { sampleRate: 48e3, numberOfChannels: outputInfo.channels, bitrate: 128e3 });
      if (!encodableAudio) throw new Error("\u3053\u306E\u7AEF\u672B\u3067\u306FAAC\u97F3\u58F0\u3092\u66F8\u304D\u51FA\u305B\u307E\u305B\u3093\u3002\u5225\u306E\u5BFE\u5FDC\u7AEF\u672B\u3067\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002");
      checkAbort();
      const target = new $a(new WritableStream({ write: (chunk) => {
        checkAbort();
        store.write(chunk);
      } }), { chunked: true, chunkSize: 1048576 });
      output = (dependencies.createOutput || ((options) => new Jr(options)))({ format: new vc({ fastStart: false }), target });
      const analysisMs = performance.now() - started;
      let phases;
      if (mix) {
        phases = await executeAudioEdit(
          output,
          video,
          plan,
          audio,
          added.track,
          edit,
          mix,
          checkAbort,
          (progress) => report(0.1 + progress * 0.89),
          dependencies
        );
      } else if (plan) {
        phases = await executeFastTrim(
          output,
          plan,
          audio,
          info,
          edit,
          checkAbort,
          (progress) => report(0.1 + progress * 0.89),
          dependencies
        );
      } else {
        const processingStarted = performance.now();
        conversion = await (dependencies.initConversion || sd.init)(conversionOptions(input, output, info, edit));
        checkAbort();
        if (!conversion.isValid || conversion.discardedTracks.some((t) => t.reason !== "discarded_by_user"))
          throw new Error("\u6620\u50CF\u307E\u305F\u306F\u97F3\u58F0\u3092\u4FDD\u6301\u3057\u3066\u5909\u63DB\u3067\u304D\u307E\u305B\u3093\u3002\u5BFE\u5FDC\u3059\u308BMP4\u304B\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
        conversion.onProgress = report;
        await conversion.execute();
        phases = { processingMs: performance.now() - processingStarted };
      }
      checkAbort();
      return {
        blob: store.blob(),
        width: edit.crop.width,
        height: edit.crop.height,
        selectedDuration: edit.duration,
        exportMode: plan ? "video-copy" : "transcode",
        timings: { analysisMs, ...phases }
      };
    } finally {
      if (conversion && conversion.output?.state !== "finalized") await conversion.cancel().catch(() => {
      });
      else if (output && output.state !== "finalized") await output.cancel().catch(() => {
      });
      addedInput?.dispose();
      input.dispose();
      store.clear();
    }
  }
  async function previewAudio(file, values, onProgress, signal, dependencies = {}) {
    const input = (dependencies.inputFor || inputFor)(file), store = new core.ByteStore();
    let addedInput, output;
    const checkAbort = () => {
      if (signal.aborted) throw new DOMException("\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002", "AbortError");
    };
    try {
      const { info, audio } = await inspectInput(input), edit = core.selection(info, { ...values, cropEnabled: false });
      if (!values.audio) throw new Error("\u8FFD\u52A0\u3059\u308B\u97F3\u58F0\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
      addedInput = (dependencies.audioInputFor || audioInputFor)(values.audio.file);
      const added = await inspectAudioInput(addedInput, checkAbort);
      const mix = audioSettings.selection(edit.duration, added.info, values.audio, !!audio);
      if (Math.ceil(128e3 * edit.duration / 8 * 1.25) + 1048576 > core.LIMITS.outputBytes)
        throw new Error("\u8A66\u8074\u7528\u306E\u97F3\u58F0\u304C\u5927\u304D\u304F\u306A\u308A\u307E\u3059\u3002\u52D5\u753B\u306E\u6642\u9593\u7BC4\u56F2\u3092\u77ED\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
      if (audio && mix.originalGain && !await audio.canDecode() || mix.addedGain && !await added.track.canDecode())
        throw new Error("\u3053\u306E\u7AEF\u672B\u3067\u306F\u97F3\u58F0\u3092\u8AAD\u307F\u53D6\u308C\u307E\u305B\u3093\u3002\u5225\u306E\u5F62\u5F0F\u306E\u97F3\u58F0\u3067\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002");
      if (!await (dependencies.canEncodeAudio || Qs)("aac", { sampleRate: 48e3, numberOfChannels: 2, bitrate: 128e3 }))
        throw new Error("\u3053\u306E\u7AEF\u672B\u3067\u306FAAC\u97F3\u58F0\u3092\u66F8\u304D\u51FA\u305B\u307E\u305B\u3093\u3002\u5225\u306E\u5BFE\u5FDC\u7AEF\u672B\u3067\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002");
      checkAbort();
      const target = new $a(new WritableStream({ write: (chunk) => {
        checkAbort();
        store.write(chunk);
      } }), { chunked: true, chunkSize: 1048576 });
      output = (dependencies.createOutput || ((options) => new Jr(options)))({ format: new vc({ fastStart: false }), target });
      await executeAudioEdit(output, null, null, audio, added.track, edit, mix, checkAbort, onProgress, dependencies);
      checkAbort();
      return { blob: store.blob().slice(0, store.size, "audio/mp4"), selectedDuration: edit.duration };
    } finally {
      if (output && output.state !== "finalized") await output.cancel().catch(() => {
      });
      addedInput?.dispose();
      input.dispose();
      store.clear();
    }
  }

  // apps/videoedit/video-worker.js
  var occupied = false;
  self.onmessage = async ({ data }) => {
    if (occupied || !data || !["inspect", "inspect-audio", "preview-audio", "export"].includes(data.type)) return;
    occupied = true;
    const started = performance.now();
    try {
      const progress = (progress2) => self.postMessage({ type: "progress", progress: progress2 });
      const signal = new AbortController().signal;
      const result = data.type === "inspect" ? await inspectVideo(data.file) : data.type === "inspect-audio" ? await inspectAddedAudio(data.file, progress) : data.type === "preview-audio" ? await previewAudio(data.file, data.values, progress, signal) : await exportVideo(data.file, data.values, progress, signal);
      self.postMessage({ type: "done", result, elapsedMs: performance.now() - started });
    } catch (error) {
      self.postMessage({ type: "error", message: error instanceof Error ? error.message : "\u52D5\u753B\u3092\u51E6\u7406\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002" });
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
