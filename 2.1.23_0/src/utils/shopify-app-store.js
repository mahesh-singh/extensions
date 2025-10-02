import { writeToChromeSyncStorage } from '../utils/state-mixin';
import { dateHelpers } from '../utils/date-helpers';
import { numberHelpers } from '../utils/number-helpers';
import { Charts } from '../charts';
import { encodeGetParams } from '../utils/api-fetcher-mixin';
import { html, render } from 'lit-html';
import { eventHelpers } from './event-helpers';
import tippy from 'tippy.js/dist/tippy.esm.js';

import '@vaadin/details';
import '@vaadin/grid';

let reviewListingSelector = '[data-merchant-review]';
const storageKeyShopifyAppDetailsSectionOpened = 'shopifyappdetailsopened';

export class ShopifyAppStore {
  // Reviews

  // Adds content (historical graphs, links and data on merchants that leave reviews, etc.)
  addContentOnAppDetailPage(location, sendResponse) {
    // Determine page type
    let body = document.querySelector('body');
  
    // This code is invoked for all pages on apps.shopify.com so we need to restrict it to only run on
    // app detail pages or app review pages.
    let reviewData = [];
    let appIdentifier;
    if (body.id === 'AppDetailsShow' || body.id === 'ReviewsIndex') {
      // Extract app identifier from path
      let pathParts = window.location.pathname.split('/');
      appIdentifier = this.extractAppIdentifierFromURL();
  
      reviewData = this.findAllReviews();
      if (reviewData.length) {
        this.maybeAddStoreLeadsStylesheet();
      }
    }
  
    sendResponse({
      appIdentifier: appIdentifier,
      reviewData: reviewData,
    });
  }

  extractAppIdentifierFromURL() {
    // Extract app identifier from path
    let pathParts = window.location.pathname.split('/');
    return pathParts[1];
  }

  // Add content to each review on the Shopify app page.
  addReviewData(request) {
    let reviews = Array.from(document.body.querySelectorAll(reviewListingSelector));
    reviews.forEach(review => {
      let merchantSiteName = this.getMerchantNameFromReviewElement(review);
      if (!merchantSiteName || merchantSiteName !== request.siteName) {
        return;
      }

      // Find storeleads element.
      let wrapper = review.parentElement.querySelector('.storeleads');
      if (!wrapper) {
        return;
      }

      let content = wrapper.querySelector('.content');
      if (!content) {
        return;
      }

      let pathParts = window.location.pathname.split('/');
      let appToken = pathParts[1];

      let domainTemplateFunc = (domain) => {
        let gridData = [];

        // Add merchant category, location and description.
        if (domain.location && domain.location.length) {
          gridData.push({ name: 'Location', value: domain.location});
        }

        if (domain.title && domain.title.length) {
          gridData.push({ name: 'Title', value: domain.title});
        }

        if (domain.description && domain.description.length) {
          gridData.push({ name: 'Description', value: domain.description});
        }

        if (domain.cat && domain.cat.length) {
          gridData.push({ name: 'Category', value: (domain.cat || []).join(', ')});
        }

        if (domain.platform_rank) {
          gridData.push({ name: 'Platform Rank', value: numberHelpers.formatNumberWithCommas(domain.platform_rank)});
        }

        // Add list of other apps running on the domain.
        if (domain.apps && domain.apps.length) {
          // Sort apps by name.
          domain.apps.sort((a,b) => {
            let aLower = a.name.toLowerCase();
            let bLower = b.name.toLowerCase();
            return (aLower > bLower) ? 1 : ((bLower > aLower) ? -1 : 0)
          });
        }

        // Remove the current review from the list of reviews.
        if (domain.reviews && domain.reviews.length) {
          domain.reviews = domain.reviews.filter(review => {
            if (review.app) {
              review.app.vendor_name = review.app.vendor_name.replace(/^Built by /, '');

              review.date = dateHelpers.formatDate(review.updated_at, {
                day: 'numeric',
                year: 'numeric',
                month: 'short',
                timeZone: 'UTC',
              });

              if (review.app.app_store_url && review.app.app_store_url.endsWith(appToken)) {
                return false;
              }
            }

            return true;
          });
        }

        return html`
          <div style="display: flex; margin-bottom: 0.5em;">
            <a href="https://${domain.name}" target="_blank" class="fw500">
              Open ${domain.name}
            </a>

            &nbsp; | &nbsp;

            <a href="https://storeleads.app/dashboard/domains#domain=${domain.name}" target="_blank" class="fw500">
              Open in Store Leads
            </a>
          </div>

          ${gridData && gridData.length ? html`
            <vaadin-grid
              .items="${gridData}"
              all-rows-visible
              theme="compact wrap-cell-content">
              <vaadin-grid-column
                width="8em"
                flex-grow="0"
                .header="${null}"
                path="name">
              </vaadin-grid-column>

              <vaadin-grid-column
                width="6em"
                flex-grow="1"
                .header="${null}"
                path="value">
              </vaadin-grid-column>
            </vaadin-grid>

            ${domain.apps && domain.apps.length ? html`
              <div style="margin-top: 1em; margin-bottom: 0.5em;">
                <span style="font-weight: 500;">Apps Installed on store</span>
              </div>

              <div class="applist">
                ${(domain.apps || []).map(app => html`
                  <div>
                    <a href="${app.app_store_url}" style="font-weight: ${app.token === appToken ? '600' : 'initial'}">${app.name}</a>
                  </div>
                `)}
              </div>
            ` : null}

            ${domain.reviews && domain.reviews.length ? html`
              <div style="margin-top: 1em; margin-bottom: 0.5em;">
                <span style="font-weight: 500;">Other Reviews from this store</span>
              </div>

              <table>
                ${domain.reviews.map(review => html`
                  <tr>
                    <td style="padding-right: 0.5em; padding-bottom: 0.5em; vertical-align: top;">
                      <a href="${review.app.app_store_url}" style="text-decoration: underline;">${review.app.name}</a>
                      <br/>
                      by ${review.app.vendor_name}
                    </td>

                    <td style="padding-right: 0.5em; padding-bottom: 0.5em; vertical-align: top; min-width: 100px;">
                      ${review.date}
                    </td>

                    <td style="padding-right: 0.5em; padding-bottom: 0.5em; vertical-align: top; min-width: 75px;">
                      ${review.rating} stars
                    </td>

                    <td style="padding-right: 0.5em; padding-bottom: 0.5em; vertical-align: top;">
                      ${review.body}
                    </td>
                  </tr>
                `)}
              </table>
            ` : null}

            ${!domain.is_paid_account ? html`
              <p class="mt1">
                With a paid account on Store Leads, you'll also see:
              </p>

              <ul style="list-style: initial; margin: 0.5em 1em; padding: 0 1em;">
                <li>Other apps installed on this store.</li>
                <li>Full store details for every merchant website that you visit in your browser.</li>
              </ul>
            ` : null}
          ` : null}
        `;
      }

      if (request && request.data) {
        if (request.data.domains && request.data.domains.length) {
          let innerWrapper = document.createElement('div');
          content.prepend(innerWrapper);

          // Multiple domains can match on a single sitename, show them all.
          // e.g., www.swedishlinens.se and www.swedishlinens.com both have sitename set to "Swedish Linens AB".
          request.data.domains.forEach(domain => {
            // Add links the top of the content section.
            let domainDiv = document.createElement('div');
            domainDiv.classList.add('store');
            innerWrapper.append(domainDiv);

            render(domainTemplateFunc(domain), domainDiv);
          });
        } else {
          let notInDatabase = document.createElement('div');
          notInDatabase.innerHTML = '<strong>' + request.siteName + '</strong> was not found. It may have been created since our last weekly update or the store may not longer be active.';

          content.prepend(notInDatabase);
        }
      }
    });
  }

  createLinkToStoreLeadsIcon() {
    let a = document.createElement('a');
    a.classList.add('linkto');
    a.setAttribute('href', 'https://storeleads.app');
    a.setAttribute('target', '_blank');
    let icon = document.createElement('img');
    icon.setAttribute('src', 'https://storeleads.app/img/logo_48.png');
    a.appendChild(icon);
  
    return a;
  }

  getMerchantNameFromReviewElement(review) {
    let nameEl = review.querySelector("div.tw-text-fg-primary");
    let name = nameEl?.innerText?.trim();

    if (name && name.length) {
      return name;
    }

    return null;
  }

  findAllReviews() {
    // Find all reviews on app pages.
    let reviews = Array.from(document.body.querySelectorAll(reviewListingSelector));
    if (reviews.length === 0) {
      return [];
    }
  
    // Accumulate review information in an array since we can only call sendResponse once.
    let reviewData = [];
    reviews.forEach(review => {
      let merchantSiteName = this.getMerchantNameFromReviewElement(review);
      if (merchantSiteName) {
        // Verify that we haven't already added content (otherwise we'll add the same content to the page when switching back to the tab)
        let existing = review.parentElement.querySelector('.storeleads');
        if (existing) {
          return;
        }
  
        let wrapper = document.createElement('div');
        wrapper.classList.add('storeleads', 'review');
  
        let a = this.createLinkToStoreLeadsIcon();
        wrapper.appendChild(a);
  
        let content = document.createElement('div');
        content.classList.add('content');
        content.style.marginLeft = '1em';
        content.style.width = '100%';

        let searchGoogle = document.createElement('a');
        let params = { q: merchantSiteName };
        searchGoogle.setAttribute('href', 'https://www.google.com/search?' + encodeGetParams(params));
        searchGoogle.setAttribute('target', '_blank');
        searchGoogle.style.marginTop = '0.5em';
        searchGoogle.style.fontWeight = '500';

        searchGoogle.innerHTML = 'Search Google for "' + merchantSiteName + '"';
        content.appendChild(searchGoogle);
  
        wrapper.appendChild(content);
  
        review.parentElement.append(wrapper);
  
        reviewData.push({
          reviewElement: review,
          siteName: merchantSiteName,
        });
      }
    });
  
    return reviewData;
  }

  // Conditionally add our own stylesheet (if it doesn't already exist within the page).
  maybeAddStoreLeadsStylesheet() {
    let head = document.head;
    let el = head.querySelector('style.storeleads');
    if (!el) {
      let style = document.createElement('style');
      style.classList.add('storeleads');
      style.type = 'text/css';
      style.appendChild(document.createTextNode(`
        .storeleads {
          font-weight: 400;
        }

        .storeleads vaadin-grid {
          font-size: 1em;
        }

        .storeleads a {
          font-weight: 400;
        }

        .storeleads .subscript {
          font-size: 0.875rem;
          color: hsla(214, 42%, 18%, 0.72);
        }

        .storeleads .tac {
          text-align: center;
        }

        .storeleads.review {
          padding: 1em 1em 0.5em 1em;
          margin-top: 1em;
          display: flex;
          flex-direction: row;
          background-color: #e3f2fd;
          border: 1px solid #cbd5e0;
          border-radius: 3px;
          font-size: 1em;
        }

        .storeleads .applist {
          display: grid;
          grid-auto-flow: row;
          grid-template-columns: repeat(2, 1fr);
        }

        .storeleads.bg {
          background-color: #e3f2fd;
          border: 1px solid #cbd5e0;
          border-radius: 3px;
        }

        .storeleads.fw, .storeleads .fw {
          width: 100%;
        }

        .storeleads img {
          margin-right: 1em;
          height: 22px;
          width: 22px;
          opacity: 0.75;
        }

        .storeleads.imgmr0 img {
          margin-right: 0 !important;
        }

        .storeleads .content {
          display: flex;
          flex-direction: column;
          margin-top: -5px;
          font-size: 0.9em;
        }

        .storeleads.small, .storeleads .small {
          font-size: 0.875em;
        }

        .storeleads.small img {
          height: 18px;
          width: 18px;
        }

        .storeleads.m1, .storeleads .m1 {
          margin: 1em;
        }

        .storeleads.mt1, .storeleads .mt1 {
          margin-top: 1em;
        }

        .storeleads.mb1, .storeleads .mb1 {
          margin-bottom: 1em;
        }

        .storeleads.mr1, .storeleads .mr1 {
          margin-right: 1em;
        }

        .storeleads.ml1, .storeleads .ml1 {
          margin-left: 1em;
        }

        .storeleads-app-container {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          height: 100%;
        }

        .storeleads .fw500 {
          font-weight: 500 !important;
        }

        .storeleads .mw400 {
          max-width: 400px;
        }

        .storeleads .mw500 {
          max-width: 500px;
        }

        .storeleads .minw250 {
          min-width: 250px;
        }

        .storeleads .store:not(:first-of-type) {
          margin-top: 0.5em;
          padding-top: 0.5em;
          border-top: 1px solid gray;
        }

        .tippy-box[data-animation=fade][data-state=hidden]{opacity:0}[data-tippy-root]{max-width:calc(100vw - 10px)}.tippy-box{position:relative;background-color:#333;color:#fff !important;border-radius:4px;font-size:14px;line-height:1.4;white-space:normal;outline:0;transition-property:transform,visibility,opacity}.tippy-box[data-placement^=top]>.tippy-arrow{bottom:0}.tippy-box[data-placement^=top]>.tippy-arrow:before{bottom:-7px;left:0;border-width:8px 8px 0;border-top-color:initial;transform-origin:center top}.tippy-box[data-placement^=bottom]>.tippy-arrow{top:0}.tippy-box[data-placement^=bottom]>.tippy-arrow:before{top:-7px;left:0;border-width:0 8px 8px;border-bottom-color:initial;transform-origin:center bottom}.tippy-box[data-placement^=left]>.tippy-arrow{right:0}.tippy-box[data-placement^=left]>.tippy-arrow:before{border-width:8px 0 8px 8px;border-left-color:initial;right:-7px;transform-origin:center left}.tippy-box[data-placement^=right]>.tippy-arrow{left:0}.tippy-box[data-placement^=right]>.tippy-arrow:before{left:-7px;border-width:8px 8px 8px 0;border-right-color:initial;transform-origin:center right}.tippy-box[data-inertia][data-state=visible]{transition-timing-function:cubic-bezier(.54,1.5,.38,1.11)}.tippy-arrow{width:16px;height:16px;color:#333}.tippy-arrow:before{content:"";position:absolute;border-color:transparent;border-style:solid}.tippy-content{position:relative;padding:5px 9px;z-index:1}
        .tippy-box p {color: white !important; font-size: 1.1em; margin: 0; padding: 0.5em;}
      `));

      head.appendChild(style);
    }
  }

  // Add a time series of review counts for the Shopify app.
  addAppData(request) {
    chrome.storage.sync.get(storageKeyShopifyAppDetailsSectionOpened, (result) => {
      let val = result[storageKeyShopifyAppDetailsSectionOpened];
      let appDetailsOpened = (typeof(val) === 'boolean') ? val : true;

      let installTimeSeries = [];
      if (request && request.data && request.data.app && request.data.app.installs_time_series) {
        installTimeSeries = request.data.app.installs_time_series;
      }

      let reviewTimeSeries = [];
      if (request && request.data && request.data.app && request.data.app.reviews_time_series) {
        reviewTimeSeries = request.data.app.reviews_time_series;
      }

      let bannerSection = document.body.querySelector('#adp-admin-banner');
      if (!bannerSection) {
        return;
      }

      // Check to see if it already exists.
      let exists = bannerSection.querySelector('.storeleads');
      if (exists) {
        return;
      }

      this.maybeAddStoreLeadsStylesheet();

      // Create a div to host the template.
      let content = document.createElement('div');
      content.style.backgroundColor = 'white';
      bannerSection.appendChild(content);

      let templateFunc = (app, appIdentifier, appDetailsOpened, installTimeSeries, reviewTimeSeries) => {
        let gridData = [];
        if (app.installs) {
          gridData.push({name: 'Installs', value: numberHelpers.formatNumberWithCommas(app.installs)});
        }

        if (app.installs_30d) {
          gridData.push({name: 'Installs (last 30 days)', value: numberHelpers.formatNumberWithCommas(app.installs_30d)});
        }

        if (app.installs_90d) {
          gridData.push({name: 'Installs (last 90 days)', value: numberHelpers.formatNumberWithCommas(app.installs_90d)});
        }

        if (app.instp) {
          gridData.push({name: 'Penetration', value: numberHelpers.formatRatioAsPercent(app.instp, 3)});
        }

        if (app.review_count) {
          gridData.push({name: 'Reviews', value: numberHelpers.formatNumberWithCommas(app.review_count)});
        }

        if (app.reviews_30d) {
          gridData.push({name: 'Reviews (last 30 days)', value: numberHelpers.formatNumberWithCommas(app.reviews_30d)});
        }

        if (app.reviews_90d) {
          gridData.push({name: 'Reviews (last 90 days)', value: numberHelpers.formatNumberWithCommas(app.reviews_90d)});
        }

        let showReviewDecreaseNote = false;
        let lastValue = 0;
        for (let i = 0; i < reviewTimeSeries.length; i++) {
          let point = reviewTimeSeries[i];
          if (point.v < lastValue) {
            showReviewDecreaseNote = true;
            break;
          }

          lastValue = point.v;
        };
        
        return html`
          <style>
            .storeleads .header {
              text-align: center;
              font-size: 1.1em;
            }

            .storeleads .rowsection {
              display: flex;
              justify-content: space-between;
              gap: 1em;
            }

            .storeleads .chart {
              height: 200px;
              max-width: 360px;
            }

            .storeleads .centerednote {
              margin: 0 auto;
              margin-top: 1em;
              text-align: center;
              max-width: 300px;
            }
          </style>

          <div class="storeleads bg imgmr0 mt1" style="margin: 0 4em; padding: 0 1em; margin-top: 1em;">
            <vaadin-details
              ?opened="${appDetailsOpened}"
              @opened-changed="${(e) => {
                let opened = e.detail.value;
                writeToChromeSyncStorage(storageKeyShopifyAppDetailsSectionOpened, opened);
              }}"
              class="fw">
              <div slot="summary">
                <div>Store Leads Data for ${app.name}</div>
              </div>

              <div class="rowsection fw" style="font-size: 0.9em;">
                ${gridData && gridData.length ? html`
                  <div class="fw mw400">
                    <div class="header" style="margin-bottom: 1em;">Summary</div>

                    <vaadin-grid
                      .items="${gridData}"
                      all-rows-visible
                      style="font-size: 0.95em;"
                      theme="compact">
                      <vaadin-grid-column
                        width="7em"
                        flex-grow="1"
                        .header="${null}"
                        path="name">
                      </vaadin-grid-column>

                      <vaadin-grid-column
                        width="6em"
                        flex-grow="1"
                        .header="${null}"
                        path="value"
                        text-align="end">
                      </vaadin-grid-column>
                    </vaadin-grid>
                  </div>
                ` : html`
                  <p class="minw250 mw400 m1 tac">
                    No summary data available for this app.
                  </p>
                `}

                ${installTimeSeries.length > 1 ? html`
                  <div class="ts">
                    <div class="header" style="margin-bottom: 1em;">Installs over Time</div>
                    <div id="apps-installs-ts-bar" class="chart"></div>
                  </div>
                ` : app.installs && installTimeSeries.length == 0 ? html`
                  <p class="mw400 m1">
                    We recently recorded the first install(s) for this app. Starting next week, we will show a history
                    of install counts for the app.
                  </p>
                ` : !app.installs ? html`
                  <div class="mw500 m1">
                    <p>
                      We are not tracking installs for this app. This could be due to a few reasons:
                    </p>

                    <ul style="list-style: initial; margin: 0.5em 1em; padding: 0 1em;">
                      <li>
                        The app must change the merchant's website in order to track installs. Many apps are backend integrations that
                        do not offer customer-facing functionality and cannot be tracked.
                      </li>

                      <li>
                        The app is new and does not have installs yet.
                      </li>

                      <li>
                        If the app does change the merchant's website (or if you are unsure), please <a href="https://storeleads.app/contact" target="_blank" style="text-decoration: underline;">contact us</a> to request support for this app.
                      </li>
                    </ul>
                  </div>
                ` : null}

                ${reviewTimeSeries.length > 1 ? html`
                  <div class="ts">
                    <div class="header" style="margin-bottom: 1em;">Reviews over Time</div>
                    <div id="apps-reviews-ts-bar" class="chart"></div>

                    ${showReviewDecreaseNote ? html`
                      <p class="centerednote subscript">Note: The number of reviews can go down when Shopify removes old or fake reviews.</p>
                    ` : null}
                  </div>
                ` : app.review_count && reviewTimeSeries.length == 0 ? html`
                  <p class="mw400 m1">
                    We recently recorded the first review(s) for this app. Starting next week, we will show a history
                    of review counts for the app.
                  </p>
                ` : !app.review_count ? html`
                  <p class="minw250 mw400 m1 tac">This app has no reviews.</p>
                ` : null}
              </div>

              <div class="mt1 fw subscript" style="text-align: center;">
                <a href="https://storeleads.app/dashboard/apps#app=1.${appIdentifier}" target="_blank">Open ${app.name} in Store Leads</a>

                ${app.is_admin_with_app_management ? html`
                  |
                  <a href="https://storeleads.app/admin?page=apps#app=1.${appIdentifier}" target="_blank">Open in Store Leads Admin</a>
                ` : null}
              </div>
            </vaadin-details>
          </div>
        `;
      };

      render(templateFunc(request.data.app, this.extractAppIdentifierFromURL(), appDetailsOpened, installTimeSeries, reviewTimeSeries), content);

      // Generate a chart for the installs time series.
      if (installTimeSeries && installTimeSeries.length > 1) {
        let chart = document.querySelector('#apps-installs-ts-bar');
        let data = installTimeSeries.map((e) => {
          let label = dateHelpers.formatDate(e.ts, {
            day: 'numeric',
            year: 'numeric',
            month: 'short',
            timeZone: 'UTC',
          });
          return {
            term: label,
            label: label,
            value: label,
            count: e.v,
          };
        })

        Charts.barChart(chart, data, {
          minYValueToShowScale: 0.9,
          yAxesTickCallback: (value) => {
            // Force y-axis values to be integers
            if (value % 1 !== 0) {
              return null;
            }

            return numberHelpers.formatNumberWithUnit(value);
          },
          toolTipLabelCallback: (tooltipItem) => {
            return numberHelpers.formatNumberWithCommas(tooltipItem.value);
          },
        });
      }

      // Generate a chart for the reviews time series.
      if (reviewTimeSeries && reviewTimeSeries.length > 1) {
        let chart = document.querySelector('#apps-reviews-ts-bar');
        let data = reviewTimeSeries.map((e) => {
          let label = dateHelpers.formatDate(e.ts, {
            day: 'numeric',
            year: 'numeric',
            month: 'short',
            timeZone: 'UTC',
          });
          return {
            term: label,
            label: label,
            value: label,
            count: e.v,
          };
        })

        Charts.barChart(chart, data, {
          minYValueToShowScale: 0.9,
          yAxesTickCallback: (value) => {
            // Force y-axis values to be integers
            if (value % 1 !== 0) {
              return null;
            }

            return numberHelpers.formatNumberWithUnit(value);
          },
          toolTipLabelCallback: (tooltipItem) => {
            return numberHelpers.formatNumberWithCommas(tooltipItem.value);
          },
        });
      }
    });
  }

  // App Summary Cards

  // Find all app summary cards on the current page.
  findAppSummaryCards() {
    let summaryCards = Array.from(document.querySelectorAll('[data-app-card-target]'));

    if (summaryCards && summaryCards.length) {
      return summaryCards.map(card => {
        let appIdentifier = this._extractAppIdentifierFromCard(card);
        return appIdentifier ? {
          element: card,
          appIdentifier: appIdentifier,
        } : null;
      }).filter(x => x);
    }

    return [];
  }

  _extractAppIdentifierFromCard(card) {
    let a = card.querySelector('a');

    if (a) {
      let href = a.getAttribute('href');
      if (href && href.length) {
        let u = new URL(href);
        let pathParts = u.pathname.split('/');
        if (pathParts && pathParts.length == 2) {
          return pathParts[1];
        }
      }
    }

    return null;
  }

  _wrapElement(el, wrapper) {
    // insert wrapper before el in the DOM tree
    el.parentNode.insertBefore(wrapper, el);
    // move el into wrapper
    wrapper.appendChild(el);
  }

  addAppSummaryData(data) {
    if (data && data.card && data.card.appIdentifier) {
      let appIdentifier = data.card.appIdentifier;
      let app = data?.data?.app;

      let cards = this.findAppSummaryCards();
      for (let i = 0; i < cards.length; i++) {
        let card = cards[i];
        let id = this._extractAppIdentifierFromCard(card.element);
        if (id === appIdentifier) {
          this.maybeAddStoreLeadsStylesheet();

          // Elements on the home page need to adjustment the style of the parent container to avoid layout issues.
          let parent = card.element.parentElement;
          let body = document.querySelector('body');
          if (body.classList.contains('page--home-show')) {
            parent.style.flexDirection = 'column';
          }

          // Check to see if this content has already been inserted.
          if (!parent.classList.contains('storeleads-app-container')) {
            let templateFunc = (app) => {
              return html`
                <div class="storeleads bg small mb1" style="display: flex; justify-content: space-between; align-items: center; padding: 0.5em; height: 50px; font-size: 0.85em;" @mouseover="${e => this._onSummaryHover(e, app, appIdentifier)}" @mouseout="${this._onSummaryUnhover}">
                  <div>
                    <img style="margin-left: 0.75em;" src="https://storeleads.app/img/logo_48.png" />
                  </div>

                  <div style="display: flex; flex-direction: column; text-align: right;">
                    ${app && (app.installs || app.installs_30d || app.reviews_30d) ? html`
                      ${(app.installs || app.installs_30d) ? html`
                        <div>
                          ${numberHelpers.formatNumberWithCommas(app.installs || 0)} installs
                          ${app.installs_30d ? html`
                            (${app.installs_30d > 0 ? html`+` : null}${numberHelpers.formatNumberWithCommas(app.installs_30d)} last 30)
                          ` : null}
                        </div>
                      ` : null}

                      ${(app.review_count || app.reviews_30d) ? html`
                        <div>
                          ${numberHelpers.formatNumberWithCommas(app.review_count || 0)} reviews
                          ${app.reviews_30d ? html`
                            (${app.reviews_30d > 0 ? html`+` : null}${numberHelpers.formatNumberWithCommas(app.reviews_30d)} last 30)
                          ` : null}
                        </div>
                      ` : null}
                    </div>
                  ` : html`
                    <div>
                      <div>No data</div>
                    </div>
                  `}
                </div>
              `;
            };

            let wrapper = document.createElement('div');
            wrapper.classList.add('storeleads-app-container');
            this._wrapElement(card.element, wrapper);
            let content = document.createElement('div');
            content.style.marginTop = '0.5em';
            wrapper.appendChild(content);

            render(templateFunc(app), content);
          }
        }
      }
    }
  }

  _onSummaryHover(e, app, appIdentifier) {
    if (e) {
      let path = eventHelpers.path(e);

      if (path && path.length) {
        for (let i = 0; i < path.length; i++) {
          let el = path[i];

          // Fetch install/reviews history by sending a message to the background script (cannot fetch from the content
          // script due to CORS).

          /*
          getAPIRoot().then(apiRoot => {
            let url = apiRoot + '/app/' + appIdentifier;
            return fetch(url, {
              method: 'GET',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
            }).then(response => response.json())
            .then(data => {
              console.log('data', data);

            }).catch((e) => console.log(e));
          });


          let content = 'foo';
          if (content && content.length) {
            this._tippyInstance = tippy(el, {
              content: content,
              allowHTML: true,
              placement: 'bottom',
            });

          }
          */

          break;
        };
      }
    }
  }

  _onSummaryUnhover(e) {
    if (this._tippyInstance) {
      this._tippyInstance.destroy();
      this._tippyInstance = null;
    }
  }
}