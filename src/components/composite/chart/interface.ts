export interface ChartDataPoint {
  y: number;
  z: number;
  name: string;
  color?: string;
  visible?: boolean;
  showInLegend?: boolean;
  dataLabels?: {
    enabled: boolean;
  };
}

export type ScaleCountsObject = Record<string, number>;

export interface ChartProps {
  size?: string;
  className?: string;
  innerSize?: string;
  showLegend?: boolean;
  data?: ChartDataPoint[];
  errorMessage?: string | null;
  checkedScales?: Record<string, boolean>;
  checkedSubDeeds?: Record<string, boolean>;
  onToggleScale?: (scaleName: string, isChecked: boolean) => void;
}

export interface LineChartProps {
  className?: string;
  errorMessage?: string | null;
  seriesData?: LineChartSeries[];
  checkedSubDeeds?: Record<string, boolean>;
}

export interface LineChartSeries {
  id: string;
  name: string;
  color?: string;
  visible?: boolean;
  data: [number, number][];
}