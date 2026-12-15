/**
 * `Worker` that also starts scripts from another origin, as when the story
 * bundle is served from a CDN. Browsers refuse cross-origin worker URLs, so a
 * same-origin blob loads the real script (`import` for module workers,
 * `importScripts` for classic ones). A classic script also sees its own URL as
 * `self.location`, so files it finds beside itself (wasm) load from there.
 */
export class SameOriginWorker extends Worker {
  constructor(scriptURL: string | URL, options?: WorkerOptions) {
    const url = new URL(scriptURL, location.href);
    if (url.origin === location.origin || url.protocol === "data:") {
      super(url, options);
      return;
    }
    // Revoke from inside the worker. Revoking here races WebKit's blob fetch.
    const revoke = "URL.revokeObjectURL(self.location.href);";
    const href = JSON.stringify(url.href);
    const source =
      options?.type === "module"
        ? `${revoke}import ${href};`
        : `${revoke}Object.defineProperty(self,"location",{value:new URL(${href})});importScripts(${href});`;
    const blob = URL.createObjectURL(
      new Blob([source], { type: "text/javascript" }),
    );
    try {
      super(blob, options);
    } catch (e) {
      URL.revokeObjectURL(blob);
      throw e;
    }
  }
}

/**
 * dicom-microscopy-viewer starts its decode worker as a module, but the worker
 * is a classic script and only finds its wasm when loaded as one.
 */
export class ClassicSameOriginWorker extends SameOriginWorker {
  constructor(scriptURL: string | URL, options?: WorkerOptions) {
    super(scriptURL, { ...options, type: "classic" });
  }
}
