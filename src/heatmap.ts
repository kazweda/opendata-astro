import type { DataSet } from './fetchers/types';

export interface OpenDataHeatmapProps {
  /** labels を列、series を行として表にする */
  dataSet: DataSet;
  /** 表の見出し（caption） */
  title?: string;
  /** 値に添える単位（凡例に表示） */
  unit?: string;
  /** 色の濃さが最大になる値の絶対値。省略時はデータの絶対値の最大 */
  max?: number;
  /** 表示する小数点以下の桁数 */
  decimals?: number;
  /** 正の値の色（CSS の色）。省略時はテーマに合わせた青緑 */
  positiveColor?: string;
  /** 負の値の色（CSS の色）。省略時はテーマに合わせた赤 */
  negativeColor?: string;
}

export interface HeatmapCell {
  value: number;
  /** 表示用の文字列（正の値には + を付ける） */
  text: string;
  sign: 'positive' | 'negative' | 'zero';
  /** 色の濃さ（0〜MAX_STRENGTH の %） */
  strength: number;
}

export interface HeatmapModel {
  columns: string[];
  rows: { name: string; cells: HeatmapCell[] }[];
  max: number;
  maxText: string;
}

/** 文字が読めるよう、いちばん濃いセルでも色は 65% までにとどめる */
export const MAX_STRENGTH = 65;

export function formatValue(value: number, decimals: number): string {
  const rounded = Number(value.toFixed(decimals));
  if (rounded === 0) return (0).toFixed(decimals);
  const text = Math.abs(rounded).toFixed(decimals);
  return rounded > 0 ? `+${text}` : `−${text}`;
}

export function buildHeatmap({ dataSet, max, decimals = 1 }: OpenDataHeatmapProps): HeatmapModel {
  const all = dataSet.series.flatMap((s) => s.values).filter((v) => Number.isFinite(v));
  const scaleMax = max ?? Math.max(0, ...all.map((v) => Math.abs(v)));

  const rows = dataSet.series.map((s) => ({
    name: s.name,
    cells: dataSet.labels.map((_, i) => {
      const value = s.values[i] ?? 0;
      const text = formatValue(value, decimals);
      const ratio = scaleMax > 0 ? Math.min(Math.abs(value) / scaleMax, 1) : 0;
      const sign: HeatmapCell['sign'] = text.startsWith('+') ? 'positive' : text.startsWith('−') ? 'negative' : 'zero';
      return { value, text, sign, strength: sign === 'zero' ? 0 : Math.round(ratio * MAX_STRENGTH) };
    }),
  }));

  return { columns: dataSet.labels, rows, max: scaleMax, maxText: formatValue(scaleMax, decimals).replace('+', '') };
}
