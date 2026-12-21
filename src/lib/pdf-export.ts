import { toast } from 'sonner';

export interface PdfExportOptions {
  title?: string;
  filename?: string;
}

/**
 * Prepares a PDF on the server and opens the preview tab via a temporary anchor click
 * instead of window.open() so browser popup rules and iframe restrictions are respected.
 */
export async function triggerDirectPdfExport(
  htmlDocument: string,
  options?: PdfExportOptions
) {
  const title = options?.title || 'Document';
  const filename = options?.filename || 'document.pdf';

  const exportId = `export-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  const endpointUrl = `/api/export-pdf/${exportId}`;
  const toastId = toast.loading('Preparing PDF preview...');

  try {
    const response = await fetch('/api/export-pdf/prepare', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: exportId,
        html: htmlDocument,
        title,
        filename,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}: ${response.statusText}`);
    }

    const link = document.createElement('a');
    link.href = endpointUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();

    toast.dismiss(toastId);
    toast.success('PDF preview opened in new tab');
  } catch (err) {
    console.error('PDF export error:', err);
    toast.dismiss(toastId);
    toast.error('Failed to prepare PDF preview. Please check your connection.');
  }
}
