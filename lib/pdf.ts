// Server-side PDF text extractor.
// Uses pdf-parse — a Node.js-only package with no browser worker, no DOM,
// and no configuration required. Works on any Node runtime including Vercel.
//
// NOTE: We intentionally import `pdf-parse/lib/pdf-parse.js` (the internal
// implementation) instead of the package root. The root `index.js` ships with
// a debug block that runs at module-load time and tries to read a test
// fixture (`./test/data/05-versions-space.pdf`) that is not included in the
// published package. That block crashes with ENOENT under Next.js/Vercel
// because dynamic `import()` leaves `module.parent` undefined, which the
// author's debug guard misinterprets as "being run directly". Importing the
// real parser file skips the broken wrapper entirely.

/**
 * Extracts all text from a PDF ArrayBuffer.
 * Runs exclusively on the server (called only from Route Handlers).
 */
export async function extractPdfText(buffer: ArrayBuffer): Promise<string> {
  // pdf-parse must be dynamically imported to prevent Next.js from
  // attempting to bundle it for the client-side.
  const pdfParse = (await import('pdf-parse/lib/pdf-parse.js')).default;

  const data = await pdfParse(Buffer.from(buffer));

  // data.text contains all pages concatenated with newlines
  return data.text.replace(/[ \t]+/g, ' ').trim();
}
