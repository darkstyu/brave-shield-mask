// c:\Users\darks\extension\stealth.js

(() => {
  const FLAG_KEY = "__bsm_enabled";

  function isEnabled() {
    try {
      return window.localStorage.getItem(FLAG_KEY) !== "0";
    } catch {
      return true;
    }
  }

  if (!isEnabled()) return;

  const nativeToString = Function.prototype.toString;
  const maskedFns = new WeakMap();

  function maskAsNative(fn, name) {
    try {
      maskedFns.set(fn, `function ${name}() { [native code] }`);
    } catch {
      // Ignore non-extensible edge cases.
    }
    return fn;
  }

  try {
    const patchedToString = function toString() {
      if (maskedFns.has(this)) {
        return maskedFns.get(this);
      }
      return nativeToString.call(this);
    };
    maskedFns.set(patchedToString, "function toString() { [native code] }");
    Object.defineProperty(Function.prototype, "toString", {
      value: patchedToString,
      writable: true,
      configurable: true
    });
  } catch {
    // Keep site running if Function.prototype.toString is locked.
  }

  // 1. Hide navigator.brave and 'brave' in navigator.
  try {
    const protoDesc = Object.getOwnPropertyDescriptor(Navigator.prototype, "brave");
    if (protoDesc && protoDesc.configurable) {
      delete Navigator.prototype.brave;
    } else if (protoDesc) {
      const undefGetter = maskAsNative(function brave() {
        return undefined;
      }, "get brave");
      Object.defineProperty(Navigator.prototype, "brave", {
        get: undefGetter,
        configurable: true
      });
    }

    const instDesc = Object.getOwnPropertyDescriptor(window.navigator, "brave");
    if (instDesc && instDesc.configurable) {
      delete window.navigator.brave;
    } else if (instDesc) {
      const undefGetter = maskAsNative(function brave() {
        return undefined;
      }, "get brave");
      Object.defineProperty(window.navigator, "brave", {
        get: undefGetter,
        configurable: true
      });
    }
  } catch {
    // Never crash page if navigator.brave is non-configurable.
  }

  // 2. Normalize navigator.userAgentData brands (replace "Brave" with "Google Chrome").
  try {
    const uad = window.navigator.userAgentData;
    if (uad) {
      const normalizeBrands = (list) => {
        if (!Array.isArray(list)) return list;
        return list.map((item) =>
          item && item.brand === "Brave"
            ? { brand: "Google Chrome", version: item.version }
            : item
        );
      };

      const cleanBrands = Object.freeze(normalizeBrands(uad.brands));
      const uadProto = Object.getPrototypeOf(uad);

      if (uadProto) {
        const brandsDesc = Object.getOwnPropertyDescriptor(uadProto, "brands");
        if (!brandsDesc || brandsDesc.configurable) {
          Object.defineProperty(uadProto, "brands", {
            get: maskAsNative(function brands() {
              return cleanBrands;
            }, "get brands"),
            configurable: true
          });
        }

        if (typeof uadProto.getHighEntropyValues === "function") {
          const origGetHEV = uadProto.getHighEntropyValues;
          const wrappedHEV = maskAsNative(function getHighEntropyValues(hints) {
            return origGetHEV.call(this, hints).then((res) => {
              if (!res || typeof res !== "object") return res;
              const copy = { ...res };
              if (Array.isArray(copy.brands)) {
                copy.brands = normalizeBrands(copy.brands);
              }
              if (Array.isArray(copy.fullVersionList)) {
                copy.fullVersionList = normalizeBrands(copy.fullVersionList);
              }
              return copy;
            });
          }, "getHighEntropyValues");

          Object.defineProperty(uadProto, "getHighEntropyValues", {
            value: wrappedHEV,
            writable: true,
            configurable: true
          });
        }

        if (typeof uadProto.toJSON === "function") {
          const origToJSON = uadProto.toJSON;
          const wrappedToJSON = maskAsNative(function toJSON() {
            const res = origToJSON.call(this);
            if (!res || typeof res !== "object") return res;
            return {
              ...res,
              brands: normalizeBrands(res.brands)
            };
          }, "toJSON");

          Object.defineProperty(uadProto, "toJSON", {
            value: wrappedToJSON,
            writable: true,
            configurable: true
          });
        }
      }
    }
  } catch {
    // Keep site running if userAgentData is locked.
  }
})();
