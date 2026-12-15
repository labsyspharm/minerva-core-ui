/** DICOMweb URL helpers. */

/** IDC's public DICOMweb proxy, for viewing only (no downloads). */
const IDC_PROXY_HOST = "proxy.imaging.datacommons.cancer.gov";

export function isIdcViewerProxyUrl(url: string): boolean {
  try {
    return new URL(url).hostname === IDC_PROXY_HOST;
  } catch {
    return false;
  }
}
