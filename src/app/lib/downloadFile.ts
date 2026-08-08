// Browser file-save mechanics live here, at the app layer — media-core stays
// DOM-free and media-ui-react stays unaware this is even a "download button"
// (it just renders a <button onClick>). This is purely "how do we get bytes
// onto disk", not SDK business logic.

/**
 * Fetch `url` and prompt the browser to save it as `filename`. Falls back to
 * opening the URL in a new tab (letting the user save it manually) if the
 * fetch is blocked — e.g. by CORS on a resource that doesn't allow it.
 */
export async function downloadFile(url: string, filename: string): Promise<void> {
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) throw new Error(`download fetch failed with status ${res.status}`);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();

    // Give the browser a tick to start the save before revoking.
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  } catch (err) {
    console.warn('[app] direct download failed, opening the file in a new tab instead:', err);
    window.open(url, '_blank', 'noopener');
  }
}
