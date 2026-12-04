/** How a series' bars are filled: the page's ink, its secondary accent, a quiet grey or the hot pink. */
export type BarTone = 'ink' | 'accent' | 'muted' | 'hot';

export interface BarSeries {
  /** Shown in the legend and the screen-reader table. */
  name: string;
  /** One value per category, in the same order as `categories`. */
  values: number[];
  /** Fill of the bars (default: 'ink' for the first series, 'accent' for the second, 'muted' after). */
  tone?: BarTone;
}

/** A target range drawn behind a category's bars (e.g. a balance band of 22-42 %). */
export interface BarBand {
  min: number;
  max: number;
}

export interface BarChartProps {
  /** The chart's name: the header bar and the accessible title. */
  title: string;
  /** X-axis categories, e.g. ['N1', 'N2', ...]. */
  categories: string[];
  /** One series is a plain bar chart; two or more are grouped bars. */
  series: BarSeries[];
  /** Suffix for every value, e.g. '%'. */
  unit?: string;
  /** Decimals shown on value labels (default 0). */
  decimals?: number;
  /** Top of the y axis (default: a round number above the largest value or band). */
  max?: number;
  /** Axis titles. */
  xLabel?: string;
  yLabel?: string;
  /** Optional target range per category (null or missing = none). */
  bands?: (BarBand | null)[];
  /** Legend text for the bands (default 'Target band'). */
  bandLabel?: string;
  /** Category indexes whose bars are drawn in the hot tone (single-series charts). */
  highlight?: number[];
  /** Print each bar's value above it (default true). */
  showValues?: boolean;
  /** Plot height in px (default 260). */
  height?: number;
  /** What the chart shows, for screen readers (default: a summary built from the data). */
  description?: string;
  /** Optional caption under the chart. */
  caption?: string;
  className?: string;
}
