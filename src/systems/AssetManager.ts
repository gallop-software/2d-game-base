import { Assets, type AssetsManifest, type UnresolvedAsset } from 'pixi.js';

/**
 * Wrapper around PixiJS's official Assets API.
 *
 * Pixi handles caching, format detection (WebP/AVIF/PNG), and bundle loading
 * out of the box — we just expose a small surface for the typical game flow:
 *
 *   await assets.loadBundle({ player: 'sprites/player.png' });
 *   const tex = assets.get('player');
 *
 * For larger projects, switch to manifest-based bundles
 *   (assets.initManifest(manifest)) so background-load-by-bundle becomes
 *   one call.
 */
export class AssetManager {
  /** Initialize with a Pixi assets manifest (multi-bundle projects). */
  async initManifest(manifest: AssetsManifest): Promise<void> {
    await Assets.init({ manifest });
  }

  async load<T = unknown>(
    src: string | UnresolvedAsset,
    onProgress?: (progress: number) => void,
  ): Promise<T> {
    return Assets.load<T>(src, onProgress);
  }

  async loadBundle(
    bundleId: string | string[],
    onProgress?: (progress: number) => void,
  ): Promise<void> {
    await Assets.loadBundle(bundleId, onProgress);
  }

  /**
   * One-shot load of a record of {alias: src}. Pixi caches each by alias.
   * Useful for ad-hoc loading without a manifest.
   */
  async loadMap(
    map: Record<string, string>,
    onProgress?: (progress: number) => void,
  ): Promise<void> {
    const entries = Object.entries(map);
    let loaded = 0;
    await Promise.all(
      entries.map(async ([alias, src]) => {
        await Assets.load({ alias, src });
        loaded += 1;
        onProgress?.(loaded / entries.length);
      }),
    );
  }

  get<T = unknown>(alias: string): T {
    return Assets.get(alias);
  }

  unload(alias: string): Promise<void> {
    return Assets.unload(alias);
  }
}
