export function openInNewTab(href) {
  Object.assign(document.createElement('a'), {
    target: '_blank',
    href,
  }).click();
}

export const urlHelpers = {
  encodeGetParams: (p) => {
    return Object.keys(p).sort().map((k) => {
      return [k, p[k]].map(encodeURIComponent).join('=')
    }).join('&');
  },

  decodeGetParams: (s) => {
    let vars = {};
    let parts = s.replace(/[?&]+([^=&]+)=([^&]*)/gi, function(m,key,value) {
      vars[decodeURIComponent(key)] = decodeURIComponent(value);
    });
    return vars;
  },

  decodeGetParamsFromQueryString: (s) => {
    let vars = {};
    let parts = s.replace(/([^=&]+)=([^&]*)/gi, function(m,key,value) {
      vars[decodeURIComponent(key)] = decodeURIComponent(value);
    });
    return vars;
  },
};
