import { storageKeySendDataToStoreLeads } from '../utils/state-mixin';
import { PlatformScanner } from '../utils/platform-scanner';
import { ShopifyAppStore } from '../utils/shopify-app-store';
import { IdentifierExtractorPinterest } from '../utils/identifier_extractor_pinterest';
import { IdentifierExtractorTiktok } from '../utils/identifier_extractor_tiktok';
import { IdentifierExtractorTwitter } from '../utils/identifier_extractor_twitter';
import { IdentifierExtractorYouTube } from '../utils/identifier_extractor_youtube';

/*
  Notes:
  - console.logs are visible through main dev console for the tab.
  - API calls within the content script are subject to CSP headers of the content page (and can be blocked)
*/

// https://developer.chrome.com/docs/extensions/mv2/messaging/
/*
  Since content scripts run in the context of a web page and not the
  extension, they often need some way of communicating with the rest of
  the extension.

  Communication between extensions and their content scripts
  works by using message passing. Either side can listen for messages sent
  from the other end, and respond on the same channel.

  If you only need to send a single message to another part of your
  extension (and optionally get a response back), you should use the
  simplified runtime.sendMessage or tabs.sendMessage . This lets you send
  a one-time JSON-serializable message from a content script to extension,
  or vice versa, respectively . An optional callback parameter allows
  you handle the response from the other side, if there is one.
*/

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  let appStore, body, url, el;

  // console.log('content script received request', request);

  // Respond to requests from the extension.
  switch (request.msg) {
    case '__IS_ECOMMERCE_DOMAIN':
      // Verify setting that determines whether to send information on missing domains
      // to Store Leads. Already verified by message sender, but doesn't hurt to check again.
      chrome.storage.sync.get(storageKeySendDataToStoreLeads, (result) => {
        let val = result[storageKeySendDataToStoreLeads];
        let sendDataToStoreLeads = (typeof(val) === 'boolean') ? val : true;

        if (sendDataToStoreLeads) {
          // Wait a while for content to be loaded on the page.
          setTimeout(() => {
            let scanner = new PlatformScanner();
            scanner.scanForTechnology(window.location.host, 0, sendResponse);
          }, 2000);
        }
      });
      break;
    case '__ADD_CONTENT_ON_SHOPIFY_APP_STORE_APP_DETAIL_PAGE':
      appStore = new ShopifyAppStore();
      appStore.addContentOnAppDetailPage(window.location, sendResponse);
      break;
    case '__ADD_SHOPIFY_APP_SUMMARY_CARD_DATA':
      appStore = new ShopifyAppStore();
      appStore.addAppSummaryData(request);
      break;
    case '__FIND_SHOPIFY_APP_STORE_APP_SUMMARY_CARDS':
      // Search pages render the content dynamically and need to be delayed a bit.
      body = document.querySelector('body');
      let timeout = (body.id === 'SearchShow') ? 2500 : 10;

      appStore = new ShopifyAppStore();
      setTimeout(() => {
        let summaryCards = appStore.findAppSummaryCards();
        if (summaryCards && summaryCards.length) {
          sendResponse({
            cards: summaryCards,
          });
        }
      }, timeout);

      break;
    case '__ADD_SHOPIFY_APP_DATA':
      appStore = new ShopifyAppStore();
      appStore.addAppData(request);
      break;
    case '__ADD_REVIEW_DATA':
      appStore = new ShopifyAppStore();
      appStore.addReviewData(request);
      break;
    case '__GET_BODY':
      body = document.querySelector('html').outerHTML;
      sendResponse({
        body: body,
      });
      break;
    case '__IS_SOCIAL_MEDIA_PROFILE':
      // Verify setting that determines whether to send information on missing domains
      // to Store Leads. Already verified by message sender, but doesn't hurt to check again.
      chrome.storage.sync.get(storageKeySendDataToStoreLeads, (result) => {
        let val = result[storageKeySendDataToStoreLeads];
        let sendDataToStoreLeads = (typeof(val) === 'boolean') ? val : true;

        if (sendDataToStoreLeads) {
          // Wait a while for content to be loaded on the page.
          requestIdleCallback(() => {
            pollForSocialMediaData(window.location.host, sendResponse);
          }, { timeout: 250 });
        }
      });
      break;
    case '__SM_CRAWL':
      switch (request.data?.type) {
        case 'tiktok':
          url = request.data.url;
          fetch(url, {
            method: 'GET',
            credentials: 'include',
            headers: {
              "Referer": window.location.href,
              "User-Agent": window.navigator.userAgent,
            },
          }).then(response => response.text()).then(body => {
            let data = {
              handle: request.data.value,
              href: url,
            };

            let match = Array.from(body.matchAll(/"followerCount":(\d+)/g), m => m[1]);
            if (match && match.length) {
              data.snfo = parseInt(match[0]);
            }

            match = Array.from(body.matchAll(/"followingCount":(\d+)/g), m => m[1]);
            if (match && match.length) {
              data.snfi = parseInt(match[0]);
            }

            let parser = new DOMParser();
            let doc = parser.parseFromString(body, "text/html");
            el = doc.querySelector('[data-e2e="user-subtitle"]');
            if (el && el.textContent && el.textContent.trim().length) {
              data.snan = el.textContent.trim();
            }

            if (data.snfo) {
              chrome.runtime.sendMessage({
                msg: "__SM_CRAWL_RESULT",
                data: data,
              });
            }
          }).catch(e => console.log(e));
          break;
        case 'twitter':
          // DISABLED: See platform notes in identifierTypesSupportingSupplementalCrawl in chrome_api_social_media.go
          if (false) {
            url = request.data.url;
            fetch(url, {
              method: 'GET',
              credentials: 'include',
              headers: {
                "Referer": window.location.href,
                "User-Agent": window.navigator.userAgent,
              },
            }).then(response => response.text()).then(body => {
              let data = {
                handle: request.data.value,
                href: url,
              };

              let match = Array.from(body.matchAll(/"followers_count":(\d+)/g), m => m[1]);
              if (match && match.length) {
                data.snfo = parseInt(match[0]);
              }

              if (data.snfo) {
                chrome.runtime.sendMessage({
                  msg: "__SM_CRAWL_RESULT",
                  data: data,
                });
              }
            }).catch(e => console.log(e));
          }
          break;
      }
      break;
    case '__GET_BODIES':
      // TODO: implement code to fetch the bodies for all JS assets on the page.
      // Includes bodies from JS assets on:
      // - same domain
      // - tag manager domains and shopify CDN
      body = document.documentElement.outerHTML;
      let bodies = [body];

      let scripts = Array.from(document.body.querySelectorAll('script'));
      if (scripts.length === 0) {
        sendResponse({
          bodies: bodies,
        });
        break;
      }

      // Find all script tags on the page and filter out script tags without a src (or an invalid source)
      let urls = scripts.filter(script => {
        let url = script.getAttribute('src');
        if (!url?.length) {
          return false;
        }

        try {
          let u = new URL(url);
          return includeInBodiesForTechnologyScan(u.hostname);
        } catch(e) {
          return false;
        }
      }).map(script => {
        return script.getAttribute('src');
      }).slice(0,10); // only include up to 10 urls, no need for more.

      // Find Google Tag Manager scripts that are injected into the page.
      for (let i = 0; i < googleTagManagerExtracts.length; i++) {
        let match = body.match(googleTagManagerExtracts[i]);
        if (match?.length >= 2) {
          urls.push(`https://www.googletagmanager.com/gtm.js?id=${match[1]}`);
          break;
        }
      }

      let promises = urls.map(url => {
        return fetch(url, {
          method: 'GET',
        }).then(response => {
          return response.text();
        }).then(text => {
          bodies.push(text.slice(0, 10485760)); // only keep up to 10MB (1024 * 1024 * 10) from each body
        }).catch(e => { console.log(e) });
      });

      Promise.all(promises).then(() => {
        sendResponse({
          bodies: bodies,
        });
      });

      break;
  }

  // We are calling sendResponse asynchronously so we must return true.
  return true;
});

let allowedDomainsForTechnologyScan = {
  "cdn.yottaa.com": true,
  "assets.adobedtm.com": true,
  "cdn.js.customerlabs.co": true,
  "www.googletagmanager.com": true,
  "googletagmanager.com": true,
  "cdn.shopify.com": true,
  "tags.tiqcdn.com": true,
};

let googleTagManagerExtracts = [
  /window,document,['"]script['"],['"]dataLayer['"],['"](GTM-.{1,10})'/,
  /googletagmanager.com\/ns\.html\?id=(GTM-[\w\d]{1,10})/,
];

function includeInBodiesForTechnologyScan(domain) {
  return domain === window.location.hostname || allowedDomainsForTechnologyScan[domain];
}

// It can take a while for the content to show up within the page, but we don't want to wait too long or
// the browser may navigate away from the page. So the first check is scheduled quickly (via call to
// requestIdleCallback above). If the content is not within the page, then try again every 250ms via setTimeout.
function pollForSocialMediaData(host, sendResponse, retryCount=0) {
  // If we retried a number of times and still couldn't find content within the page, then give up.
  let maxRetries = 25;
  if (retryCount > maxRetries) {
    return;
  }

  let result = scanForSocialMediaData(host, sendResponse, retryCount === maxRetries);
  if (result.retry) {
    setTimeout(() => {
      pollForSocialMediaData(window.location.host, sendResponse, retryCount+1);
    }, 250);
  }
}

// Flush social media stats periodically. To avoid duplicate delivery, use an interval to periodically flush
// queued data to the server.
let socialMediaStats = {};

setInterval(function () {
  for (const [key, value] of Object.entries(socialMediaStats)) {
    let sendResponse = value.sendResponse;
    delete(value.sendResponse);
    sendResponse(value);

    delete(socialMediaStats[key]);
  }
}, 1000);

// Extract data from social media account pages.
function scanForSocialMediaData(host, sendResponse, isFinalRetry) {
  let extractor;

  switch (host) {
    case 'x.com':
    case 'twitter.com':
    case 'www.twitter.com':
        extractor = new IdentifierExtractorTwitter(host, sendResponse);
      break;
    default:
      if (host.includes('tiktok.')) {
        extractor = new IdentifierExtractorTiktok(host, sendResponse);
      } else if (host.includes('pinterest.')) {
        extractor = new IdentifierExtractorPinterest(host, sendResponse);
      } else if (host.includes('youtube.')) {
        extractor = new IdentifierExtractorYouTube(host, sendResponse);
      }
      break;
  }

  if (extractor) {
    let result = extractor.extract(isFinalRetry);
    if (!result) {
      return {
        retry: true,
      }
    }

    if (result.ok) {
      socialMediaStats[host + '.' + result.handle] = result.data;
    }

    // Retry if this is a social media site that supports extraction and we didn't find a follower count yet (due to content still loading)
    return {
      retry: !!(result.data && (result.data.snfo == 0)),
    }
  }

  // Do not retry if we didn't find an extractor (ie. this is not a social media site that supports extraction)
  return {
    retry: false,
  }
}