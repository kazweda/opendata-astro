import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

import OpenDataHeatmap from '../src/OpenDataHeatmap.astro';

const dataSet = {
  labels: ['20～24歳', '<b>'],
  series: [
    { name: '東京都', values: [45.6, -10] },
    { name: '秋田県', values: [-30.6, 0] },
  ],
};

async function renderToString(props: Record<string, unknown>) {
  const container = await AstroContainer.create();
  return container.renderToString(OpenDataHeatmap, { props });
}

describe('OpenDataHeatmap.astro', () => {
  it('renders an accessible table with column and row headers', async () => {
    const html = await renderToString({ dataSet, title: '純移動率' });

    expect(html).toMatch(/<caption[^>]*>純移動率<\/caption>/);
    expect(html).toMatch(/<th scope="col"[^>]*>20～24歳<\/th>/);
    expect(html).toMatch(/<th scope="row"[^>]*>東京都<\/th>/);
    expect(html).toMatch(/aria-label="純移動率"/);
  });

  it('colors cells by sign and strength', async () => {
    const html = await renderToString({ dataSet, max: 50, unit: '%' });

    expect(html).toMatch(/class="odh-positive"[^>]*style="--odh-s: 59%"[^>]*>\s*\+45\.6\s*</);
    expect(html).toMatch(/class="odh-negative"[^>]*>\s*−30\.6\s*</);
    expect(html).toMatch(/class="odh-zero"[^>]*>\s*0\.0\s*</);
    expect(html).toContain('+50.0%');
  });

  it('passes custom colors as CSS variables', async () => {
    const html = await renderToString({ dataSet, positiveColor: 'blue', negativeColor: 'orange' });

    expect(html).toContain('--odh-positive: blue; --odh-negative: orange');
  });

  it('escapes labels', async () => {
    const html = await renderToString({ dataSet });

    expect(html).not.toContain('<b>');
    expect(html).toContain('&lt;b&gt;');
  });
});
