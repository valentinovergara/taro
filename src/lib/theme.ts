/** Colores que cada persona puede elegir; tiñen la interfaz y el fondo de su avatar. */
export const ACCENTS: [string, string][] = [
  ['#B58CE7', 'Lavanda'], ['#69CDA6', 'Menta'], ['#F5A9CE', 'Rosa'],
  ['#94BFF2', 'Cielo'], ['#F7AC87', 'Durazno'], ['#F3D375', 'Sol'],
];
export const DEFAULT_ACCENT = ACCENTS[0][0];

/** Cambia el color secundario de toda la interfaz. El tono oscuro y el suave se derivan en CSS. */
export function applyAccent(c?: string | null) {
  document.documentElement.style.setProperty('--acc', c || DEFAULT_ACCENT);
}
