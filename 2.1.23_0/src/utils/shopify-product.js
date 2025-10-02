// @ts-nocheck
import { getAPIDomain } from './api-fetcher-mixin.js';
import {
	writeToChromeLocalStorage,
} from '../utils/state-mixin.js';

const productSitemapRE = /<loc>(https:.+?sitemap_products_\d+.xml.*?)<\/loc>/g;
const productURLRE = /<loc>(https:.+?\/products\/.*?)<\/loc>/g;
const productURLLastFetchAtKey = 'pulfat';
const productCrawlDelay = 2000;
const shopifyProductDomainsKey = 'spddup';
let shopifyProductDomains = {};

export class ShopifyProduct {
  constructor(domain, delay=null) {
    this.domain = domain;
    this.delay = delay || productCrawlDelay;
    this.sitemapQueue = [];
    this.urlQueue = [];
    this.urlCount = 0;
    this.urlsDownloaded = 0;

    this.sitemapInterval = setInterval(this.handleSitemapQueue.bind(this), this.delay);
    this.urlInterval = setInterval(this.handleURLQueue.bind(this), this.delay);
    this.debug = false;

    // Automatically enable debug if pointed at dev/staging servers.
    getAPIDomain().then(domain => {
      if (domain === 'dev.storeleads.app' || domain === 'staging.storeleads.app') {
        this.debug = true;
      }
    })
  }

  crawl() {
    // Do not crawl the same domain within 3 hours.
    chrome.storage.local.get(shopifyProductDomainsKey, (result) => {
      let dups = result[shopifyProductDomainsKey] || {};
      let now = new Date();
      let lastCrawlTS = dups[this.domain];
      if (lastCrawlTS) {
        let ts = new Date(lastCrawlTS);
        let delta = now - ts;

        if (delta < (3 * 60 * 60 * 1000)) {
          if (this.debug) {
            console.log(`ShopifyProduct.crawl() skipping ${this.domain} - crawled recently`)
          }

          return;
        }
      }
      dups[this.domain] = now.getTime();
      writeToChromeLocalStorage(shopifyProductDomainsKey, dups);

      if (this.debug) {
        console.log('ShopifyProduct.crawl() started')
      }

      this.fetchTopLevelSitemap().then(response => {
        if (!response.text?.length) {
          return;
        }

        const matches = Array.from(response.text.matchAll(productSitemapRE), m => m[1]);
        for (const u of matches) {
          if (u.startsWith('https://')) {
            this.sitemapQueue.push(u);
          }
        }
      });
    });
  }

  fetchTopLevelSitemap() {
    return this._fetchText('https://' + this.domain + '/sitemap.xml');
  }

  _fetchText(u) {
    if (this.debug) {
      console.log('fetching', u);
    }

    return fetch(u, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
    }).then((response) => {
      // Even if the response returns an irregular HTTP status code (e.g. 402 Payment Required), the
      // response body can contain useful information that should be dispatched to redux.
      return this.parseResponseText(response);
    }).catch((e) => {
      console.log(e);
      throw e;
    });
  }

  parseResponseText(response) {
    return new Promise((resolve) => response.text()
      .then((text) => resolve({
        response: response,
        text,
      })));
  }

  parseResponseJSON(response) {
    return new Promise((resolve) => response.json()
      .then((json) => resolve({
        response: response,
        json,
      })));
  }

  handleSitemapQueue() {
    // Rate limit across different tabs in the same browser, otherwise can lead from 430 rate limiting.
    chrome.storage.local.get(productURLLastFetchAtKey, (result) => {
      // If we've already crawled within the last productCrawlDelay interval, then do not issue another request.
      let ts = result[productURLLastFetchAtKey];
      if (ts) {
        let d = new Date(ts);
        let now = new Date();
        if ((now - d) < productCrawlDelay) {
          return;
        }
      }

      ts = (new Date()).getTime();
      writeToChromeLocalStorage(productURLLastFetchAtKey, ts);

      let u = this.sitemapQueue.shift();
      if (!u) {
        return;
      }

      this._fetchText(u).then(response => {
        if (response.text?.length) {
          const matches = Array.from(response.text.matchAll(productURLRE), m => m[1]);
          for (const u of matches) {
            if (u.startsWith('https://')) {
              this.urlCount++;
              this.urlQueue.push(u);
            }
          }
        }
      });
    });
  }

  handleURLQueue() {
    // Rate limit across different tabs in the same browser, otherwise can lead from 430 rate limiting.
    chrome.storage.local.get(productURLLastFetchAtKey, (result) => {
      // If we've already crawled within the last productCrawlDelay interval, then do not issue another request.
      let ts = result[productURLLastFetchAtKey];
      if (ts) {
        let d = new Date(ts);
        let now = new Date();
        if ((now - d) < productCrawlDelay) {
          return;
        }
      }

      ts = (new Date()).getTime();
      writeToChromeLocalStorage(productURLLastFetchAtKey, ts);

      let u = this.urlQueue.shift();
      if (!u) {
        return;
      }

      this._fetchText(u + '.json').then(response => {
        if (response.text && response.text.includes('"product"')) {
          // console.log('resp', response);
          chrome.runtime.sendMessage({
            msg: '__SEND_PRODUCT_DETAILS',
            u: u,
            body: response.text,
          });
        }
      });
    });
  }
}