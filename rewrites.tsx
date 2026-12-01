/* Global rewrite rules to handle third-party integrations. */

const params = new URLSearchParams(window.location.search);

if (params.has("idc")) {
  /*
    NCI Imaging Data Commons
    * Expects studyUid and seriesUid params to contain the UID strings for the study and series to view.
    * Loads images via the dicomWeb proxy the IDC team provides for public image viewers.
  */
  const study = params.get("studyUid");
  const series = params.get("seriesUid");
  const idcBaseUrl =
    "https://proxy.imaging.datacommons.cancer.gov/current/viewer-only-no-downloads-see-tinyurl-dot-com-slash-3j3d9jyp/dicomWeb";
  const dicomwebUrl = `${idcBaseUrl}/studies/${study}/series/${series}/`;
  const baseUrl = window.location.origin + window.location.pathname;
  const url = `${baseUrl}?src=${dicomwebUrl}`;
  window.location.replace(url);
}
