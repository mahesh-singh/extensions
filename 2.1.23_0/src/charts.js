// eslint-disable-next-line no-unused-vars
import { numberHelpers } from './utils/number-helpers.js';
import Chart from 'chart.js/auto';

// https://www.materialpalette.com/colors
const colorsByProvider = {
  'Shopify': '#7986cb', // indigo 300
  'BigCommerce': '#4db6ac', // teal 300
  'Square Online': '#ba68c8', // purple 300
  'bluegrey': '#90a4ae', // bluegrey 300
  'blue': '#64b5f6', // blue 300
  'cyan': '#4dd0e1', // cyan 300
  'green': '#81c784', // green 300
  'red': '#e57373', // red 300
  'orange': '#ffb74d', // orange 300
  'grey': '#bdbdbd', // grey 400
};

export const colors = [
  '#7986cb', // indigo 300
  '#4db6ac', // teal 300
  '#ba68c8', // purple 300
  '#90a4ae', // bluegrey 300
  '#64b5f6', // blue 300
  '#4dd0e1', // cyan 300
  '#81c784', // green 300
  '#fff176', // yellow 300
  '#e57373', // red 300
  '#ffb74d', // orange 300
  '#bdbdbd', // grey 400
  '#f06292', // pink 300
  '#9575cd', // deep purple 300
  '#7986cb', // indigo 300
  '#4fc3f7', // light blue 300
  '#4db6ac', // teal 300
  '#aed581', // light green 300
  '#dce775', // lime 300
  '#ffd54f', // amber 300
  '#ff8a65', // deep orange 300
];

export const colorsA700 = [
  '#2962ff', // blue
  '#d50000', // red
  '#00c853', // green
  '#aa00ff', // purple
  '#00b8d4', // cyan
  '#dd2c00', // deep orange
  '#3e2723', // brown
  '#c51162', // pink
  '#6200ea', // deep purple
  '#304ffe', // indigo
  '#0091ea', // light blue
  '#00bfa5', // teal
  '#64dd17', // light green
  '#aeea00', // lime
  '#ffd600', // yellow
  '#ffab00', // amber
  '#ff6d00', // orange
  '#616161', // grey
  '#455a64', // blue grey
];

export class Charts {
  static colorsByProviderName(name) {
    return colorsByProvider[name];
  }

  static transparentize(color, opacity) {
    var alpha = opacity === undefined ? 0.5 : 1 - opacity;
    return Color(color).alpha(alpha).rgbString();
  }

  static lineChart(element, data, options = {}) {
    Charts.barOrLineChart('line', element, data, options);
  }

  static barChart(element, data, options = {}) {
    Charts.barOrLineChart('bar', element, data, options);
  }

  static barOrLineChart(chartType, element, data, options = {}) {
    // Guard against case where chart.js has not yet been loaded.
    if (!Chart) { return }

    // Create canvas
    let canvas = document.createElement("CANVAS");
    canvas.classList.add('chart');
    element.appendChild(canvas);
		let ctx = canvas.getContext('2d');
		ctx.canvas.width = element.offsetWidth;
    ctx.canvas.height = element.offsetHeight;

    let counts = data.map(d => d.count);
    let min = options.min || 0;
    if (options.minYValueToShowScale) {
      min = Math.min(...counts);
      if (min > 0) {
        min = Math.floor(min * options.minYValueToShowScale);
      }
    }

    let color = Charts.colorsByProviderName('blue');

    let config = {
      type: chartType,
      data: {
        labels: data.map(d => d.label),
        datasets: [{
          backgroundColor: (chartType === 'line') ? Charts.transparentize(color) : color,
          borderColor: color,
          data: counts,
          fill: options.fill || false,
        }]
      },
      options: {
        responsive: true,
        animation: false,
        plugins: {
          legend: {
            display: false,
          },
          tooltips: {
            mode: 'index',
            intersect: false,
          },
          hover: {
            mode: 'nearest',
            intersect: true
          },
        },
        scales: {
          x: {
            display: true,
            grid: {
              drawOnChartArea: false,
            },
            ticks: {
              autoSkip: true,
              maxTicksLimit: 15
            },
          },
          y: {
            display: true,
            grid: {
              drawOnChartArea: false,
            },
            ticks: {
              suggestedMin: min,
              maxTicksLimit: options.maxTicksLimit || 5,
              callback: (v) => (v % 1 === 0) ? v : null, // forces y-axis values to be integers
              reverse: options.reverse || false,
            },
          }
        }
      }
    };

    if (options.title) {
      config.options ||= {};
      config.options.plugins ||= {};
      config.options.plugins.title = {
        display: true,
        text: options.title,
      }
    }

    if (options.yAxesTickCallback) {
      config.options.scales.y.ticks.callback = options.yAxesTickCallback;
    }

    if (options.toolTipLabelCallback) {
      if (!config.options.plugins.tooltips.callbacks) {
        config.options.plugins.tooltips.callbacks = {};
      }
      config.options.plugins.tooltips.callbacks.label = options.toolTipLabelCallback;
    }

		new Chart(ctx, config);
  }

  static cleanup(el) {
    // Clear SVG from all existing app installs chart bars
    el.querySelectorAll('.chart svg').forEach((el) => {
      el.parentNode.removeChild(el);
    })

    // Clear SVG from all existing app installs chart bars
    el.querySelectorAll('canvas.chart').forEach((el) => {
      el.parentNode.removeChild(el);
    })
  }
}