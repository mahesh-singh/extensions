export const dateHelpers = {
  // 2018-06-20T21:01:03Z
  format(date, format) {
    return new Date(date).toLocaleDateString();
  },

  formatDate(date, options) {
    options = options || {
      year: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    };

    let language = navigator.languages && navigator.languages[0] || // Chrome / Firefox
      navigator.language ||   // All browsers
      navigator.userLanguage; // IE <= 10

    let d;
    if (options.showInLocalTime) {
      d = new Date(date);
    } else {
      d = new Date(dateHelpers.parseDate(date));
    }

    return new Date(d).toLocaleDateString(language, options);
  },

  formatTime(date) {
    let language = navigator.languages && navigator.languages[0] || // Chrome / Firefox
      navigator.language ||   // All browsers
      navigator.userLanguage; // IE <= 10

    return new Date(dateHelpers.parseDate(date)).toLocaleTimeString(language);
  },

  parseDate(dateString) {
    // Trim trailing Z from the date. All our dates are in UTC. If they are parsed (via new Date) below,
    // with a 'Z' at the end of the date string, then javascript will convert the date to the local user's
    // timezone. To prevent this, simply strip the 'Z' suffix.
    if (dateString && dateString[dateString.length-1] === 'Z') {
      dateString = dateString.substring(0, dateString.length-1);
    }

    return new Date(dateString);
  },

  isAfterOrEqual(first, second) {
    return new Date(first) >= new Date(second);
  },

  isBeforeOrEqual(first, second) {
    return new Date(first) <= new Date(second);
  },

  isValid(date) {
    return !isNaN(Date.parse(date));
  },

  subtract(source, unit, count) {
    const date = new Date(source);
    let method;
    switch (unit) {
      case 'years':
        method = 'FullYear';
        break;
      case 'months':
        method = 'Month';
        break;
      case 'days':
        method = 'Date';
        break;
      case 'hours':
        method = 'Hours';
        break;
    }
    date[`set${method}`].call(date, date[`get${method}`]() - count);
    return date;
  },

  dateStringToVaadinDatePickerFormat(date) {
    let d = new Date(dateHelpers.parseDate(date));
    let month = d.getMonth() + 1;
    if (month < 10) {
      month = '0' + month;
    }

    let day = d.getDate();
    if (day < 10) {
      day = '0' + day;
    }

    return d.getFullYear() + '-' + month + '-' + day;
  },

  dateStringToVaadinTimePickerFormat(date) {
    let d = new Date(dateHelpers.parseDate(date));
    let hours = d.getHours();
    if (hours < 10) {
      hours = '0' + hours;
    }

    let minutes = d.getMinutes();
    if (minutes < 10) {
      minutes = '0' + minutes;
    }

    return hours + ':' + minutes;
  }
};
