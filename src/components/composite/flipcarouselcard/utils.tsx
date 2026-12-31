import dayjs from 'dayjs';
import { FlipCarouselSlide } from './interface';
import styles from './flipcarouselcard.module.css';
import Chart from '@/components/composite/chart/Chart';
import DailySurahsTable from './DailySurahsTable';
import LineChart from '@/components/composite/chart/LineChart';
import { ChartDataPoint, LineChartSeries } from '@/components/composite/chart/interface';

export const NAMAAZ_CHART_DATA: ChartDataPoint[] = [
  { name: 'Late', y: 11, z: 1 },
  { name: 'Missed', y: 14, z: 1 },
  { name: 'On Time', y: 21, z: 1 },
  { name: 'In Mosque', y: 28, z: 1 }
];

export const generateDaroodShareefPoints = (count: number = 29, peak: number = 500, base: number = 25, sigma: number = 5.5): [number, number][] => {
  const today = dayjs().startOf('day');
  const mean = (count - 1) / 2;
  const tail = Math.exp(-Math.pow(mean, 2) / (2 * Math.pow(sigma, 2)));

  return Array.from({ length: count }, (_, i) => {
    const d = today.subtract(count - 1 - i, 'day');
    const raw = Math.exp(-Math.pow(i - mean, 2) / (2 * Math.pow(sigma, 2)));
    const normalized = base + (peak - base) * ((raw - tail) / (1 - tail));
    return [Date.UTC(d.year(), d.month(), d.date()), Math.round(normalized)];
  });
};

export const DAROOD_SHAREEF_SERIES: LineChartSeries[] = [
  {
    id: 'darood-shareef',
    name: 'Darood Shareef',
    data: generateDaroodShareefPoints()
  }
];

export const DEFAULT_CAROUSEL_SLIDES: FlipCarouselSlide[] = [
  {
    id: 1,
    content: (
      <>
        <div className={styles.card__header}>
          <h3 className={styles.card__title}>Visualize Your Progress</h3>
        </div>

        <div className={styles.chart__body}>
          <Chart
            data={NAMAAZ_CHART_DATA}
            showLegend={false}
            innerSize="50%"
            size="90%"
          />
        </div>

        <div className={styles.card__footer}>
          <span className={styles.card__badge}>Namaaz</span>
        </div>
      </>
    )
  },
  {
    id: 2,
    content: (
      <>
        <div className={styles.card__header}>
          <h3 className={styles.card__title}>Explore Graphs & Trends</h3>
        </div>

        <div className={styles.chart__body}>
          <LineChart seriesData={DAROOD_SHAREEF_SERIES} />
        </div>

        <div className={styles.card__footer}>
          <span className={styles.card__badge}>Darood Shareef</span>
        </div>
      </>
    )
  },
  {
    id: 3,
    content: (
      <>
        <div className={styles.card__header}>
          <h3 className={styles.card__title}>Record Your Daily Deeds</h3>
        </div>

        <div className={styles.table__body}>
          <DailySurahsTable />
        </div>

        <div className={styles.card__footer}>
          <span className={styles.card__badge}>Daily Surahs</span>
        </div>
      </>
    )
  }
];
