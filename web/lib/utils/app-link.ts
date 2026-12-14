import { SITE } from '@/lib/data/site';

export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

export function isAppDeepLink(href: string): boolean {
  return href.startsWith(`https://${SITE.domain}/app`) || href.startsWith('peerssports://');
}

export function getDesktopStoreUrl(): string {
  if (typeof navigator !== 'undefined' && /Mac/i.test(navigator.userAgent)) {
    return SITE.stores.appStore !== '#' ? SITE.stores.appStore : '/download';
  }
  return SITE.stores.googlePlay !== '#' ? SITE.stores.googlePlay : '/download';
}

export function getSmartAppUrl(fallback = '/download'): string {
  return isMobileDevice() ? fallback : getDesktopStoreUrl();
}

export function handleSmartAppDownload(e?: React.MouseEvent): void {
  if (!isMobileDevice() && typeof window !== 'undefined') {
    e?.preventDefault();
    window.location.href = getDesktopStoreUrl();
  }
}
