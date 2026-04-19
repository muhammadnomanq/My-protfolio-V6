// Type shim for the internal pdf-parse entry point.
//
// `@types/pdf-parse` only declares types for `pdf-parse` (the root), but we
// import `pdf-parse/lib/pdf-parse.js` directly to avoid a bug in the package's
// `index.js` (see lib/pdf.ts for details). This declaration re-exports the
// existing types against the internal path so TypeScript stays happy.

declare module 'pdf-parse/lib/pdf-parse.js' {
  import pdf from 'pdf-parse';
  export default pdf;
}
