/**
 * Renders a `.excalidraw` scene from src/diagrams/ to SVG markup at build time, so the page ships a
 * static SVG with no client JavaScript. Fonts are subset to the glyphs used and inlined into the SVG.
 *
 * Scenes must follow the house style in ./excalidraw-style.ts (the build fails otherwise).
 * Edit a diagram by opening its file at https://excalidraw.com (Open → pick the file), then save it back.
 */
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { styleProblems } from './excalidraw-style';

// Resolved from the project root: after bundling, import.meta.url points into dist/.
const DIAGRAMS_DIR = path.resolve('src/diagrams');

type Excalidraw = typeof import('@excalidraw/utils');
let excalidrawPromise: Promise<Excalidraw> | undefined;

function loadExcalidraw() {
  return (excalidrawPromise ??= (async () => {
    // The ESM build locates its font-subsetting WASM via `__dirname`; without it, whole fonts get inlined.
    const g = globalThis as { __dirname?: string };
    g.__dirname ??= path.dirname(createRequire(import.meta.url).resolve('@excalidraw/utils'));
    return import('@excalidraw/utils');
  })());
}

const cache = new Map<string, Promise<string>>();

export function renderExcalidraw(name: string): Promise<string> {
  let svg = cache.get(name);
  if (!svg) {
    svg = render(name);
    cache.set(name, svg);
  }
  return svg;
}

async function render(name: string): Promise<string> {
  const file = path.join(DIAGRAMS_DIR, `${name}.excalidraw`);
  const scene = JSON.parse(await readFile(file, 'utf8'));
  const problems = styleProblems(scene.elements);
  if (problems.length) {
    const list = problems.slice(0, 10).map((problem) => `  - ${problem}`);
    if (problems.length > 10) list.push(`  - …and ${problems.length - 10} more`);
    const where = path.relative(process.cwd(), file);
    throw new Error(`${where} breaks the diagram house style (src/lib/excalidraw-style.ts):\n${list.join('\n')}`);
  }
  const [{ exportScene }, { parseHTML }] = await Promise.all([loadExcalidraw(), import('linkedom')]);
  const { document } = parseHTML('<!doctype html><html><body></body></html>');

  const svg = await exportScene({
    type: 'svg',
    data: { elements: scene.elements, appState: scene.appState, files: scene.files ?? null },
    config: {
      // Transparent, so the figure's own background shows through in both themes.
      canvasBackgroundColor: false,
      padding: 16,
      environment: { document: document as unknown as Document, loadFonts: async () => {} },
    },
  });

  // Size comes from CSS; the viewBox keeps the aspect ratio.
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  // HTML serialisation writes &nbsp;, which is fine inline in HTML.
  return svg.outerHTML;
}
