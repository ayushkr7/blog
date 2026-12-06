/**
 * House style for Excalidraw diagrams in src/diagrams/. The build fails if a scene breaks it, so a
 * diagram edited at excalidraw.com can't drift from it unnoticed.
 *
 * - Sloppiness: Architect (roughness 0).
 * - Font: Normal (Nunito, family 6).
 * - Colours: from Excalidraw's palette, with contrast rules that hold in both themes. Dark mode
 *   inverts the drawing (see .excalidraw-canvas in prose.css), so dark ink becomes light ink and pale
 *   fills become dark fills: text and lines must be dark shades and fills pale ones, or they lose
 *   contrast in one of the two themes.
 */

export const ROUGHNESS = 0;
export const FONT_FAMILY = 6;

export const INK = '#1e1e1e';
export const WHITE = '#ffffff';
export const TRANSPARENT = 'transparent';

/** Open Color shades 0–9 (Excalidraw's palette is built from these), plus Excalidraw's bronze. */
export const HUES: Record<string, string[]> = {
  gray: ['#f8f9fa', '#f1f3f5', '#e9ecef', '#dee2e6', '#ced4da', '#adb5bd', '#868e96', '#495057', '#343a40', '#212529'],
  red: ['#fff5f5', '#ffe3e3', '#ffc9c9', '#ffa8a8', '#ff8787', '#ff6b6b', '#fa5252', '#f03e3e', '#e03131', '#c92a2a'],
  pink: ['#fff0f6', '#ffdeeb', '#fcc2d7', '#faa2c1', '#f783ac', '#f06595', '#e64980', '#d6336c', '#c2255c', '#a61e4d'],
  grape: ['#f8f0fc', '#f3d9fa', '#eebefa', '#e599f7', '#da77f2', '#cc5de8', '#be4bdb', '#ae3ec9', '#9c36b5', '#862e9c'],
  violet: [
    '#f3f0ff',
    '#e5dbff',
    '#d0bfff',
    '#b197fc',
    '#9775fa',
    '#845ef7',
    '#7950f2',
    '#7048e8',
    '#6741d9',
    '#5f3dc4',
  ],
  indigo: [
    '#edf2ff',
    '#dbe4ff',
    '#bac8ff',
    '#91a7ff',
    '#748ffc',
    '#5c7cfa',
    '#4c6ef5',
    '#4263eb',
    '#3b5bdb',
    '#364fc7',
  ],
  blue: ['#e7f5ff', '#d0ebff', '#a5d8ff', '#74c0fc', '#4dabf7', '#339af0', '#228be6', '#1c7ed6', '#1971c2', '#1864ab'],
  cyan: ['#e3fafc', '#c5f6fa', '#99e9f2', '#66d9e8', '#3bc9db', '#22b8cf', '#15aabf', '#1098ad', '#0c8599', '#0b7285'],
  teal: ['#e6fcf5', '#c3fae8', '#96f2d7', '#63e6be', '#38d9a9', '#20c997', '#12b886', '#0ca678', '#099268', '#087f5b'],
  green: ['#ebfbee', '#d3f9d8', '#b2f2bb', '#8ce99a', '#69db7c', '#51cf66', '#40c057', '#37b24d', '#2f9e44', '#2b8a3e'],
  lime: ['#f4fce3', '#e9fac8', '#d8f5a2', '#c0eb75', '#a9e34b', '#94d82d', '#82c91e', '#74b816', '#66a80f', '#5c940d'],
  yellow: [
    '#fff9db',
    '#fff3bf',
    '#ffec99',
    '#ffe066',
    '#ffd43b',
    '#fcc419',
    '#fab005',
    '#f59f00',
    '#f08c00',
    '#e67700',
  ],
  orange: [
    '#fff4e6',
    '#ffe8cc',
    '#ffd8a8',
    '#ffc078',
    '#ffa94d',
    '#ff922b',
    '#fd7e14',
    '#f76707',
    '#e8590c',
    '#d9480f',
  ],
  bronze: [
    '#f8f1ee',
    '#f8f1ee',
    '#eaddd7',
    '#eaddd7',
    '#d2bab0',
    '#d2bab0',
    '#a18072',
    '#a18072',
    '#846358',
    '#846358',
  ],
};

/** Allowed colours for each role. Gray reaches readable contrast a shade earlier than the hues. */
const shades = (from: number, to: number, grayFrom = from) =>
  Object.entries(HUES).flatMap(([hue, list]) => list.slice(hue === 'gray' ? grayFrom : from, to + 1));

export const ALLOWED = {
  /** Text: dark enough to read on a white card, and (inverted) on a dark one. */
  text: new Set([INK, ...shades(8, 9, 7)]),
  /** Outlines, arrows and lines. */
  stroke: new Set([INK, TRANSPARENT, ...shades(6, 9, 5)]),
  /** Fills: pale tints, which turn into deep tints in dark mode so ink stays legible on them (or solid ink, e.g. a start dot). */
  background: new Set([TRANSPARENT, WHITE, INK, ...shades(0, 2)]),
};

interface Element {
  id: string;
  type: string;
  isDeleted?: boolean;
  roughness?: number;
  fontFamily?: number;
  strokeColor?: string;
  backgroundColor?: string;
}

/** Problems with a scene's elements, as readable messages (empty if it follows the house style). */
export function styleProblems(elements: readonly Element[]): string[] {
  const problems: string[] = [];
  for (const el of elements) {
    if (el.isDeleted) continue;
    const at = `${el.type} ${el.id}`;
    const stroke = el.strokeColor?.toLowerCase();
    const background = el.backgroundColor?.toLowerCase();

    if (el.roughness !== undefined && el.roughness !== ROUGHNESS) {
      problems.push(`${at}: sloppiness must be Architect (roughness ${ROUGHNESS}), got ${el.roughness}`);
    }
    if (el.type === 'text') {
      if (el.fontFamily !== FONT_FAMILY) {
        problems.push(`${at}: font must be Normal (fontFamily ${FONT_FAMILY}), got ${el.fontFamily}`);
      }
      if (stroke && !ALLOWED.text.has(stroke)) problems.push(`${at}: text colour ${stroke} is too light`);
    } else if (stroke && !ALLOWED.stroke.has(stroke)) {
      problems.push(`${at}: stroke colour ${stroke} is not a dark palette shade`);
    }
    if (background && !ALLOWED.background.has(background)) {
      problems.push(`${at}: background ${background} is not a pale palette tint`);
    }
  }
  return problems;
}

/** What new elements drawn in the editor default to, saved into each scene's appState. */
export const EDITOR_DEFAULTS = {
  currentItemRoughness: ROUGHNESS,
  currentItemFontFamily: FONT_FAMILY,
  currentItemStrokeColor: INK,
  currentItemBackgroundColor: TRANSPARENT,
};
