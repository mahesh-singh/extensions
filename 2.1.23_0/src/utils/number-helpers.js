export const numberHelpers = {
  formatNumberWithCommas: (n) => {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  },

  formatNumberWithUnit: (n) => {
    const sign = Math.sign(Number(n));
    // Nine Zeroes for Billions
    return Math.abs(Number(n)) >= 1.0e9
      ? sign * (Math.abs(Number(n)) / 1.0e9) + "B"
      : // Six Zeroes for Millions
      Math.abs(Number(n)) >= 1.0e6
      ? sign * (Math.abs(Number(n)) / 1.0e6) + "M"
      : // Three Zeroes for Thousands
      Math.abs(Number(n)) >= 1.0e3
      ? sign * (Math.abs(Number(n)) / 1.0e3) + "K"
      : Math.abs(Number(n));
  },

  formatRatioAsPercent(n,precision=1) {
    if (isNaN(n)) {
      return '';
    }

    return String((n * 100.0).toFixed(precision)) + '%';
  },
};
