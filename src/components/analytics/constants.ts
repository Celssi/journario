/** Petrol-led chart palette (matches --color-brand-primary #0f7487) with warm accents. */
export const ANALYTICS_CHART_COLORS = ['#0f7487', '#3aaebe', '#f59e0b', '#e8735a', '#7c9a3d'];

/** One distinct colour per mood; readable on both light and dark surfaces. */
export const ANALYTICS_MOOD_COLORS: Record<string, string> = {
  happy: '#14a3a8',
  excited: '#f59e0b',
  grateful: '#0f7487',
  calm: '#5cc8d6',
  neutral: '#94a3b8',
  tired: '#64748b',
  anxious: '#e8735a',
  sad: '#3b6e9e',
  angry: '#d9435e',
};

export function moodChartColor(mood: string, index = 0): string {
  return (
    ANALYTICS_MOOD_COLORS[mood.toLowerCase()] ??
    ANALYTICS_CHART_COLORS[index % ANALYTICS_CHART_COLORS.length]
  );
}
