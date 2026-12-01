import { describe, expect, it } from 'vitest';
import { buildHeatmap, formatValue, MAX_STRENGTH } from '../src/heatmap';

const dataSet = {
  labels: ['20～24歳', '25～29歳'],
  series: [
    { name: '東京都', values: [45.6, 22.2] },
    { name: '秋田県', values: [-30.6, 0.04] },
  ],
};

describe('formatValue', () => {
  it('adds a plus sign to positives and a minus sign to negatives', () => {
    expect(formatValue(1.25, 1)).toBe('+1.3');
    expect(formatValue(-3, 1)).toBe('−3.0');
    expect(formatValue(7, 0)).toBe('+7');
  });

  it('shows values that round to zero without a sign', () => {
    expect(formatValue(0.04, 1)).toBe('0.0');
    expect(formatValue(-0.04, 1)).toBe('0.0');
  });
});

describe('buildHeatmap', () => {
  it('uses labels as columns and series as rows', () => {
    const model = buildHeatmap({ dataSet });

    expect(model.columns).toEqual(['20～24歳', '25～29歳']);
    expect(model.rows.map((r) => r.name)).toEqual(['東京都', '秋田県']);
  });

  it('scales color strength by the largest absolute value', () => {
    const model = buildHeatmap({ dataSet });
    const [tokyo, akita] = model.rows;

    expect(model.max).toBe(45.6);
    expect(tokyo!.cells[0]).toEqual({ value: 45.6, text: '+45.6', sign: 'positive', strength: MAX_STRENGTH });
    expect(akita!.cells[0]!.sign).toBe('negative');
    expect(akita!.cells[0]!.strength).toBe(Math.round((30.6 / 45.6) * MAX_STRENGTH));
    expect(akita!.cells[1]).toMatchObject({ text: '0.0', sign: 'zero', strength: 0 });
  });

  it('clamps values beyond max to full strength', () => {
    const model = buildHeatmap({ dataSet, max: 20 });

    expect(model.maxText).toBe('20.0');
    expect(model.rows[0]!.cells[0]!.strength).toBe(MAX_STRENGTH);
    expect(model.rows[1]!.cells[0]!.strength).toBe(MAX_STRENGTH);
  });

  it('handles all-zero data without dividing by zero', () => {
    const model = buildHeatmap({ dataSet: { labels: ['a'], series: [{ name: 'x', values: [0] }] } });

    expect(model.rows[0]!.cells[0]!.strength).toBe(0);
  });
});
