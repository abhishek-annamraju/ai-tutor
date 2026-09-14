/** Shared numeric helpers for the interactive visualizations. */

export function scaleToPx(value: number, domainMin: number, domainMax: number, pxMin: number, pxMax: number) {
  return pxMin + ((value - domainMin) / (domainMax - domainMin)) * (pxMax - pxMin);
}

export function pxToScale(px: number, domainMin: number, domainMax: number, pxMin: number, pxMax: number) {
  return domainMin + ((px - pxMin) / (pxMax - pxMin)) * (domainMax - domainMin);
}

export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/** Evenly-spaced node centers for a multi-layer network diagram. */
export function layoutLayers(layerSizes: number[], width: number, height: number) {
  const paddingX = 40;
  const paddingY = 30;
  const usableW = width - paddingX * 2;
  return layerSizes.map((size, layerIdx) => {
    const x = layerSizes.length === 1 ? width / 2 : paddingX + (usableW * layerIdx) / (layerSizes.length - 1);
    const usableH = height - paddingY * 2;
    return Array.from({ length: size }, (_, nodeIdx) => {
      const y = size === 1 ? height / 2 : paddingY + (usableH * nodeIdx) / (size - 1);
      return { x, y };
    });
  });
}

/** Solve a small linear system Ax = b via Gaussian elimination with partial pivoting. */
function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) pivot = row;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    if (Math.abs(M[col][col]) < 1e-10) continue;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = M[row][col] / M[col][col];
      for (let k = col; k <= n; k++) M[row][k] -= factor * M[col][k];
    }
  }

  return M.map((row, i) => (Math.abs(row[i]) < 1e-10 ? 0 : row[n] / row[i]));
}

/** Least-squares polynomial fit: returns coefficients [c0, c1, ..., cDegree] for c0 + c1*x + ... */
export function polyfit(xs: number[], ys: number[], degree: number): number[] {
  const n = degree + 1;
  const XtX: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const Xty: number[] = Array(n).fill(0);

  for (let i = 0; i < xs.length; i++) {
    const powers = Array.from({ length: n }, (_, p) => xs[i] ** p);
    for (let r = 0; r < n; r++) {
      Xty[r] += powers[r] * ys[i];
      for (let c = 0; c < n; c++) XtX[r][c] += powers[r] * powers[c];
    }
  }

  return solveLinearSystem(XtX, Xty);
}

export function evalPoly(coeffs: number[], x: number): number {
  return coeffs.reduce((sum, c, p) => sum + c * x ** p, 0);
}

export function meanSquaredError(xs: number[], ys: number[], coeffs: number[]): number {
  const errs = xs.map((x, i) => (evalPoly(coeffs, x) - ys[i]) ** 2);
  return errs.reduce((a, b) => a + b, 0) / xs.length;
}
