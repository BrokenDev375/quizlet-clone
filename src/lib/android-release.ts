import { readFile } from 'node:fs/promises'
import path from 'node:path'

export interface AndroidRelease {
  schemaVersion: 1
  channel: 'release'
  available: true
  applicationId: string
  versionCode: number
  versionName: string
  minSupportedVersion: number
  minSdk: number
  apkUrl: string
  sha256: string
  sizeBytes: number
  notes: string[]
}

export type AndroidReleaseState =
  | { status: 'available'; release: AndroidRelease }
  | { status: 'unavailable'; reason: 'disabled' | 'invalid' | 'missing' }

const SHA256_RE = /^[a-fA-F0-9]{64}$/

const ANDROID_VERSION_BY_SDK: Record<number, string> = {
  21: '5.0',
  22: '5.1',
  23: '6.0',
  24: '7.0',
  25: '7.1',
  26: '8.0',
  27: '8.1',
  28: '9',
  29: '10',
  30: '11',
  31: '12',
  32: '12L',
  33: '13',
  34: '14',
  35: '15',
  36: '16',
}

export function androidVersionLabel(minSdk: number): string {
  const version = ANDROID_VERSION_BY_SDK[minSdk]
  return version ? `Android ${version} trở lên (API ${minSdk})` : `Android API ${minSdk} trở lên`
}

export function formatApkSize(sizeBytes: number): { compact: string; exactBytes: string } {
  const mb = sizeBytes / 1_000_000
  const compact =
    mb >= 1
      ? `${mb.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MB`
      : `${(sizeBytes / 1_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} KB`
  const exactBytes = `${sizeBytes.toLocaleString('vi-VN')} byte`
  return { compact, exactBytes }
}

export function parseReleaseNotes(notes: unknown): string[] {
  if (typeof notes !== 'string') return []
  return notes
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^[-*•]\s+/, '').trim())
    .filter((line) => line.length > 0)
}

function isValidApkUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password &&
      !parsed.hash && parsed.pathname.toLowerCase().endsWith('.apk')
  } catch {
    return false
  }
}

export function parseAndroidRelease(raw: unknown): AndroidReleaseState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { status: 'unavailable', reason: 'invalid' }
  }
  const obj = raw as Record<string, unknown>

  if (obj.schemaVersion !== 1 || obj.channel !== 'release') {
    return { status: 'unavailable', reason: 'invalid' }
  }

  if (obj.available === false) {
    return { status: 'unavailable', reason: 'disabled' }
  }
  if (obj.available !== true) {
    return { status: 'unavailable', reason: 'invalid' }
  }

  const applicationId = typeof obj.applicationId === 'string' ? obj.applicationId.trim() : ''
  const versionName = typeof obj.versionName === 'string' ? obj.versionName.trim() : ''
  const versionCode = obj.versionCode
  const minSdk = obj.minSdk
  const minSupportedVersion = obj.minSupportedVersion ?? 0
  const sizeBytes = obj.sizeBytes
  const sha256 = typeof obj.sha256 === 'string' ? obj.sha256.trim() : ''

  if (
    applicationId !== 'com.yuban.selflingo' ||
    !versionName || versionName.length > 80 ||
    typeof versionCode !== 'number' ||
    !Number.isSafeInteger(versionCode) ||
    versionCode <= 0 ||
    typeof minSdk !== 'number' ||
    !Number.isInteger(minSdk) ||
    minSdk < 26 ||
    typeof minSupportedVersion !== 'number' ||
    !Number.isSafeInteger(minSupportedVersion) ||
    minSupportedVersion < 0 ||
    minSupportedVersion > versionCode ||
    typeof sizeBytes !== 'number' ||
    !Number.isSafeInteger(sizeBytes) ||
    sizeBytes <= 0 ||
    sizeBytes > 200 * 1024 * 1024 ||
    (obj.notes !== undefined && (typeof obj.notes !== 'string' || obj.notes.length > 8000)) ||
    !isValidApkUrl(obj.apkUrl) ||
    !SHA256_RE.test(sha256)
  ) {
    return { status: 'unavailable', reason: 'invalid' }
  }

  return {
    status: 'available',
    release: {
      schemaVersion: 1,
      channel: 'release',
      available: true,
      applicationId,
      versionCode,
      versionName,
      minSupportedVersion,
      minSdk,
      apkUrl: obj.apkUrl,
      sha256: sha256.toLowerCase(),
      sizeBytes,
      notes: parseReleaseNotes(obj.notes),
    },
  }
}

const DEFAULT_ANDROID_RELEASE_PATH = path.join(
  process.cwd(),
  'public',
  'android',
  'updates',
  'release.json'
)

export function resolveAndroidReleasePath(overridePath?: string): string {
  const configured = overridePath ?? process.env.ZHENDA_ANDROID_RELEASE_FILE
  if (configured && configured.trim()) {
    return path.isAbsolute(configured)
      ? configured
      : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured)
  }
  return DEFAULT_ANDROID_RELEASE_PATH
}

export async function readAndroidRelease(overridePath?: string): Promise<AndroidReleaseState> {
  const configured = overridePath ?? process.env.ZHENDA_ANDROID_RELEASE_FILE
  let rawText: string
  try {
    if (configured && configured.trim()) {
      const customPath = path.isAbsolute(configured)
        ? configured
        : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured)
      rawText = await readFile(/*turbopackIgnore: true*/ customPath, 'utf8')
    } else {
      rawText = await readFile(DEFAULT_ANDROID_RELEASE_PATH, 'utf8')
    }
  } catch {
    return { status: 'unavailable', reason: 'missing' }
  }

  try {
    const parsed: unknown = JSON.parse(rawText)
    return parseAndroidRelease(parsed)
  } catch {
    return { status: 'unavailable', reason: 'invalid' }
  }
}
