/**
 * 构建期从 GitHub Releases 读取最新版本信息；网络失败时回退到静态兜底，
 * 保证 `npm run build` 永远可以离线完成（与项目本身的“失败降级”约定一致）。
 */

export interface ReleaseAsset {
  name: string;
  /** 字节数；回退数据里未知时为 null */
  size: number | null;
  url: string;
}

export interface ReleaseInfo {
  version: string;
  publishedAt: string | null;
  assets: ReleaseAsset[];
  source: 'github' | 'fallback';
}

const REPO = 'BUGJI/IzukiJS';
const DOWNLOAD_BASE = `https://github.com/${REPO}/releases/latest/download`;

export const ASSET_ORDER = [
  'izukijs-universal-release.apk',
  'izukijs-arm64-v8a-release.apk',
  'izukijs-armeabi-v7a-release.apk',
  'izukijs-x86_64-release.apk',
] as const;

const FALLBACK: ReleaseInfo = {
  version: '1.2.7',
  publishedAt: null,
  source: 'fallback',
  assets: ASSET_ORDER.map((name) => ({
    name,
    size: null,
    url: `${DOWNLOAD_BASE}/${name}`,
  })),
};

export function formatSize(bytes: number | null | undefined): string | null {
  if (!bytes || bytes <= 0) return null;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export async function getRelease(): Promise<ReleaseInfo> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'izukijs-pages-build',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`GitHub API responded ${res.status}`);

    const data = (await res.json()) as {
      tag_name?: string;
      published_at?: string;
      assets?: Array<{ name: string; size: number; browser_download_url: string }>;
    };
    const version = (data.tag_name ?? '').replace(/^v/i, '');
    if (!version) throw new Error('Missing tag_name in latest release');

    const remote = new Map((data.assets ?? []).map((a) => [a.name, a]));
    const assets: ReleaseAsset[] = ASSET_ORDER.map((name) => {
      const hit = remote.get(name);
      return hit
        ? { name, size: hit.size, url: hit.browser_download_url }
        : { name, size: null, url: `${DOWNLOAD_BASE}/${name}` };
    });

    return {
      version,
      publishedAt: data.published_at ?? null,
      assets,
      source: 'github',
    };
  } catch (err) {
    console.warn(`[release] GitHub API unavailable, falling back to ${FALLBACK.version}:`, err);
    return FALLBACK;
  }
}
