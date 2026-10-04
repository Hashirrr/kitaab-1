import { Mode } from '@/constants/enums';
import type * as Highcharts from 'highcharts';
import type { ChartDataPoint } from './interface';
import { formatChartDataFromObject, getChartColors } from './utils';

export const getDefaultChartOptions = (mode: Mode = Mode.light, data: ChartDataPoint[] = formatChartDataFromObject(), isMobile?: boolean, isTablet?: boolean, onToggleScale?: (scaleName: string, isChecked: boolean) => void, innerSize?: string, size?: string): Highcharts.Options => {
  const isDark = mode === Mode.dark;
  const borderRadius = isMobile ? 5 : 10;
  const textColor = 'var(--foreground-1)';
  const labelColor = 'var(--foreground-2)';
  const defaultDataLabelsEnabled = !isTablet;
  const defaultSize = size || (isTablet ? '100%' : '80%');
  const colors = getChartColors(mode, data.length);
  const borderColor = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)';

  return {
    chart: {
      type: 'variablepie',
      backgroundColor: 'transparent',
      animation: {
        duration: 1000
      }
    },
    title: {
      text: ''
    },
    credits: {
      enabled: false
    },
    exporting: {
      enabled: false
    },
    legend: {
      enabled: false
    },
    colors,
    tooltip: {
      headerFormat: '',
      pointFormatter: function (this: Highcharts.Point) {
        const pct = typeof this.percentage === 'number' ? this.percentage % 1 === 0 ? this.percentage.toFixed(0) : this.percentage.toFixed(1) : '0';
        return (
          `<span style="color:${this.color}">\u25CF</span> <b>${this.name}</b><br/>` +
          `Value: <b>${Math.round(this.y || 0)}</b><br/>` +
          `Percentage: <b>${pct}%</b><br/>`
        );
      },
      borderColor: 'var(--background-2)',
      backgroundColor: 'var(--background-3)',
      style: {
        color: textColor
      }
    },
    plotOptions: {
      variablepie: {
        borderColor,
        borderRadius,
        borderWidth: 1,
        size: defaultSize,
        innerSize: '30%',
        animation: {
          duration: 1000
        },
        point: {
          events: {
            legendItemClick: function () {
              const chart = this.series.chart;
              onToggleScale?.(this.name, !this.visible);
              setTimeout(() => {
                chart.pointer?.reset?.();
              }, 0);
            }
          }
        },
        dataLabels: {
          padding: 4,
          borderWidth: 1,
          borderRadius: 4,
          format: '{point.name}',
          filter: {
            property: 'y',
            operator: '>',
            value: 0
          },
          borderColor: 'var(--background-1)',
          backgroundColor: 'var(--background-3)',
          style: {
            color: labelColor,
            fontWeight: '600',
            fontSize: '12px',
            textOutline: 'none'
          },
          enabled: defaultDataLabelsEnabled
        }
      }
    },
    series: [
      {
        data,
        zMin: 0,
        borderColor,
        borderRadius,
        name: 'scales',
        borderWidth: 1,
        minPointSize: 10,
        innerSize: '30%',
        size: defaultSize,
        showInLegend: true,
        type: 'variablepie',
        animation: {
          duration: 1000
        }
      }
    ],
    responsive: {
      rules: [
        {
          condition: {
            maxWidth: 320
          },
          chartOptions: {
            legend: {
              enabled: false
            },
            plotOptions: {
              variablepie: {
                size: '100%',
                borderRadius: 5,
                dataLabels: {
                  enabled: false,
                }
              }
            }
          }
        }
      ]
    }
  };
};