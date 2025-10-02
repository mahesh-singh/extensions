// @ts-nocheck
import { LitElement, html, css } from 'lit';
import { dateHelpers } from './utils/date-helpers.js';
import { sharedStyles } from './utils/shared-styles.js';
import { openInNewTab } from './utils/url-helpers';

import '@vaadin/button';
import { columnBodyRenderer, gridRowDetailsRenderer } from '@vaadin/grid/lit.js';
import '@vaadin/grid/vaadin-grid-sort-column.js';
import { badge } from '@vaadin/vaadin-lumo-styles/badge.js';

import { APIFetcherMixin } from './utils/api-fetcher-mixin.js';
import { BaseElement } from './utils/base-mixin.js';
import { defaultServerDomain, writeToChromeSyncStorage } from './utils/state-mixin.js';
import { primary, gray400, gray700, gray800, gray900 } from './utils/colors.js';

export class StoreLeadsChromeAppDetails extends APIFetcherMixin(BaseElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
          color: ${gray800};
        }

        a {
          text-decoration: none !important;
          color: ${primary};
        }

        p:first-of-type {
          margin-top: 0;
        }

        .subscript {
          color: ${gray700};
          font-size: 0.9em;
        }
      `,
    ];
  }

  render() {
    return this.hasAccount ? html`
      ${this.hasDomain ? html`
        ${this._appsOrTechCount(this.domainWithData) ? html`
          ${this.domain.name !== this.host ? html`
            ${!this.liveScanComplete ? html`
              <p class="lh15">The following apps and/or technologies were found on <strong>${this.domain.name}</strong>.</p>

              ${this.account?.is_paid_account ? html`
                <div class="flex row fw jcsb mb05">
                  <span>
                    Click to the right to run a live scan for apps and technologies on ${this.host}.
                  </span>

                  <vaadin-button theme="primary small" style="min-width: 110px;" @click="${this.scanForTechnologies}">
                    Live Scan
                  </vaadin-button>
                </div>
              ` : null}
            ` : null}
          ` : null}

          ${this.liveScanComplete ? html`
            ${this.liveScanApps?.length || this.liveScanTechnologies?.length ? html`
              <slc-layout-selector .layout="${this.layout}" .domain="${this.domain}" .headless="${this.headless}" .cms="${this.cms}"></slc-layout-selector>

              <p class="lh15">The following apps and/or technologies were found on <strong>${this.host}</strong> through a live scan.</p>

              ${this.liveScanApps?.length ? html`
                <slc-app-list .apiDomain="${this.apiDomain}" .apps="${this.liveScanApps}" .layout="${this.layout}" .platform="${this.domain.platform}"></slc-app-list>
              ` : null}

              ${this.liveScanTechnologies?.length ? html`
                <slc-tech-list .apiDomain="${this.apiDomain}" .technologies="${this.liveScanTechnologies}" .layout="${this.layout}"></slc-tech-list>
              ` : null}

              ${this.liveScanShippingCarriers?.length ? html`
                <slc-sc-list .apiDomain="${this.apiDomain}" .shippingCarriers="${this.liveScanShippingCarriers}" .layout="${this.layout}" ></slc-sc-list>
              ` : null}
            ` : html`
              <p class="lh15">We've done a live scan of ${this.host} but were unable to find any apps or technologies installed.</p>
            `}
          ` : html`
            ${this.account?.is_paid_account ? html`
              <div class="flex row fw jcsb">
                <span>
                  <p>This website has the following apps and/or tech installed.</p>
                  <p>Since we update our data weekly, our data may be slightly out of date. Click to the right to run a live scan for apps and technologies on ${this.host}.</p>
                </span>

                <vaadin-button theme="primary" style="min-width: 110px;" @click="${this.scanForTechnologies}" ?disabled="${this.loading}">
                  Live Scan
                </vaadin-button>
              </div>
            ` : null}

            <slc-layout-selector .layout="${this.layout}" .domain="${this.domain}" .headless="${this.headless}" .cms="${this.cms}"></slc-layout-selector>

            ${this._appsCount(this.domainWithData) ? html`
              <slc-app-list .apps="${this.domainWithData.apps}" .layout="${this.layout}" .platform="${this.domain.platform}"></slc-app-list>
            ` : null}

            ${this._techCount(this.domainWithData) ? html`
              <slc-tech-list .apiDomain="${this.apiDomain}" .technologies="${this.domainWithData.technologies}" .layout="${this.layout}"></slc-tech-list>
            ` : null}

            ${this.domain?.shipping_carriers?.length ? html`
              <slc-sc-list .shippingCarriers="${this.domain.shipping_carriers}" .layout="${this.layout}" ></slc-sc-list>
            ` : null}
          `}
        ` : html`
          ${this.loading ? html`
            <!-- Apps and technologies are loading and the loading indicator at the top of the page is active -->
          ` : !this.liveScanComplete ? html`
            ${this.account?.is_paid_account ? html`
              <p>This website has no apps or tech installed though, since we update our data weekly, our data may be slightly out of date.</p>

              <div class="flex row fw jcsb">
                <span>
                  Click to the right to run a live scan for apps and technologies on ${this.host}.
                </span>

                <vaadin-button theme="primary" style="min-width: 110px;" @click="${this.scanForTechnologies}" ?disabled="${this.loading}">
                  Live Scan
                </vaadin-button>
              </div>
            ` : html`
              <p>This website has no apps or tech installed.</p>
            `}
          ` : html`
            ${this.liveScanApps?.length || this.liveScanTechnologies?.length ? html`
              <slc-layout-selector .layout="${this.layout}" .headless="${this.headless}" .cms="${this.cms}"></slc-layout-selector>
              <p class="lh15">The following apps and/or technologies were found on <strong>${this.host}</strong> through a live scan.</p>

              ${this.liveScanApps?.length ? html`
                <slc-app-list .apiDomain="${this.apiDomain}" .apps="${this.liveScanApps}" .layout="${this.layout}"></slc-app-list>
              ` : null}

              ${this.liveScanTechnologies?.length ? html`
                <slc-tech-list .apiDomain="${this.apiDomain}" .technologies="${this.liveScanTechnologies}" .layout="${this.layout}></slc-tech-list>
              ` : null}

              ${this.liveScanShippingCarriers?.length ? html`
                <slc-sc-list .apiDomain="${this.apiDomain}" .shippingCarriers="${this.liveScanShippingCarriers}" .layout="${this.layout}" ></slc-sc-list>
              ` : null}
            ` : html`
              <p class="lh15">We've done a live scan of ${this.host} but were unable to find any apps or technologies installed.</p>
            `}
          `}
        `}
      ` : html`
        <p>This website is not in the Store Leads database.</p>

        ${this.liveScanComplete ? html`
          ${this.liveScanFoundSomething ? html`
            <p class="lh15">We've done a live scan of the website and found the following apps and technologies installed.</p>
            <slc-layout-selector .layout="${this.layout}" .domain="${this.liveScanDomain}" .headless="${this.headless}" .cms="${this.cms}"></slc-layout-selector>
          ` : html`
            <p class="lh15">We've done a live scan of the website but were unable to find any apps or technologies installed.</p>
          `}

          ${this.liveScanApps?.length ? html`
              <slc-app-list .apiDomain="${this.apiDomain}" .apps="${this.liveScanApps}" .layout="${this.layout}"></slc-app-list>
          ` : null}

          ${this.liveScanTechnologies?.length ? html`
            <slc-tech-list .apiDomain="${this.apiDomain}" .technologies="${this.liveScanTechnologies}" .layout="${this.layout}"></slc-tech-list>
          ` : null}

          ${this.liveScanShippingCarriers?.length ? html`
            <slc-sc-list .apiDomain="${this.apiDomain}" .shippingCarriers="${this.liveScanShippingCarriers}" .layout="${this.layout}" ></slc-sc-list>
          ` : null}
        ` : html`
          ${this.account?.is_paid_account ? html`
            <p>Please wait while we do a live scan of this website...</p>
          ` : html`
            <p>Accounts on paid plans can do a live scan of technologies on websites that are not in the database.</p>
          `}
        `}
      `}
    ` : html`
      <div class="limitedfeatures">
        <p>
          You must be logged into a Store Leads account to see the technologies used on a domain.
          It's <strong>free to create an account</strong> to get a limited preview on storeleads.app.
        </p>

        <p>
          See <a href="https://${this.apiDomain}/help/features/chrome_extension" target="_blank">our documentation</a> for a full list of features available in the Chrome Extension.
        </p>

        ${!this.hasAccount ? html`
          <vaadin-button theme="primary" @click="${e => openInNewTab(`https://${this.apiDomain}/login`)}">Login</vaadin-button>
        ` : html`
          <vaadin-button theme="primary" @click="${e => openInNewTab(`https://${this.apiDomain}/dashboard/account`)}">Upgrade</vaadin-button>
        `}
      </div>
    `;
  }

  static get properties() {
    return {
      account: { type: Object },
      apiDomain: { type: String },
      cms: { type: Boolean },
      domain: { type: Object },
      domainWithData: { type: Object },
      hasAccount: { type: Boolean },
      hasDomain: { type: Boolean },
      headless: { type: Boolean },
      host: { type: String },
      layout: { type: String },
      liveScanDomain: { type: Object },
      liveScanApps: { type: Array },
      liveScanComplete: { type: Boolean },
      liveScanFoundSomething: { type: Boolean },
      liveScanTechnologies: { type: Array },
      liveScanShippingCarriers: { type: Array },
      loading: { type: Boolean },
    }
  }

  constructor() {
    super();

    /** @type {object} */
    this.account = {};
    /** @type {string} */
    this.apiDomain = defaultServerDomain;
    /** @type {boolean} */
    this.cms = false;
    /** @type {object} */
    this.domain = {};
    /** @type {object} */
    this.domainWithData = {};
    /** @type {boolean} */
    this.headless = false;
    /** @type {boolean} */
    this.hasAccount = false;
    /** @type {boolean} */
    this.hasDomain = false;
    /** @type {string} */
    this.host = '';
    /** @type {string} */
    this.layout = 'row';
    /** @type {object} */
    this.liveScanDomain = {};
    /** @type {array} */
    this.liveScanApps = [];
    /** @type {boolean} */
    this.liveScanComplete = false;
    /** @type {boolean} */
    this.liveScanFoundSomething = false;
    /** @type {array} */
    this.liveScanTechnologies = [];
    /** @type {array} */
    this.liveScanShippingCarriers = [];
    /** @type {boolean} */
    this.loading = false;
  }

  stateChanged(state) {
    if (this.account !== state.account) {
      this.account = state.account;
    }

    if (this.apiDomain !== state.apiDomain) {
      this.apiDomain = state.apiDomain;
    }

    if (this.domain !== state.domain) {
      this.domain = state.domain;
    }

    if (this.loading !== state.loading) {
      this.loading = state.loading;
    }

    if (this.host !== state.host) {
      this.host = state.host;
    }
  }

  updated(changedProperties) {
    changedProperties.forEach((oldValue, propName) => {
      switch (propName) {
        case 'account':
          this.hasAccount = this.account && Object.keys(this.account).length !== 0;

          if (this.hasAccount && this.domain && Object.keys(this.domain).length === 0) {
            // Website has no associated domain, do a live scan of apps and technologies on this website.
            setTimeout(() => this.scanForTechnologies(), 100);
          }
          break;
        case 'domain':
          this.cms = !!this.domain?.has_cms;
          this.headless = !!this.domain?.headless;
          this.hasDomain = this.domain && Object.keys(this.domain).length !== 0;

          if (this.hasDomain) {
            // While this is fetching, suppress other messaging until load is complete.
            this.dispatch('updateLoading', true);
            this.apiFetchDomainData(this.domain.name, {
              fields: 'apps,technologies',
            }).then((data) => {
              this.domainWithData = data.domain;
              this.dispatch('updateLoading', false);
            });
          } else if (this.hasAccount) {
            // Website has no associated domain, do a live scan of apps and technologies on this website.
            setTimeout(() => this.scanForTechnologies(), 100);
          }

          break;
      }
    });
  }

  firstUpdated() {
    this.addEventListener("layout-change", (e) => {
      if (e?.detail?.layout?.length && e.detail.layout !== this.layout) {
        this.layout = e.detail.layout;
      }
    });
  }

  _appsOrTechCount(domain) {
    return this._appsCount(domain) + this._techCount(domain);
  }

  _appsCount(domain) {
    if (domain && domain.apps && domain.apps.length) {
      return domain.apps.length;
    }

    return 0;
  }

  _techCount(domain) {
    if (domain && domain.technologies && domain.technologies.length) {
      return domain.technologies;
    }

    return 0;
  }

  _formatDate(date) {
    if (date) {
      return dateHelpers.formatDate(date, {
        day: 'numeric',
        year: 'numeric',
        month: 'long',
      });
    }
  }

  scanForTechnologies() {
    if (!this.account?.is_paid_account) {
      return;
    }

    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs && tabs.length) {
        let tab = tabs[0];
        chrome.tabs.sendMessage(tab.id, {
          msg: '__GET_BODIES',
        }, (data) => {
          if (data?.bodies?.length) {
            this.apiScanForTechnology(this.host, data.bodies).then(data => {
              this.liveScanComplete = true;
              this.liveScanDomain = {
                name: data.domain,
                platform: data.provider_name,
              };
              this.headless = false; // TODO: find a way to detect headless technologies when domain is not in the database
              this.liveScanApps = data.apps || [];
              this.liveScanTechnologies = data.technologies || [];
              this.cms = this.liveScanTechnologies.some(t => t.categories?.includes('CMS'))
              this.liveScanShippingCarriers = data.shipping_carriers;
              this.liveScanFoundSomething = !!(this.liveScanApps?.length || this.liveScanTechnologies?.length);
            });
          }
        });
      }
    });
  }

  sortByName(a, b) {
    return (a.name.toLowerCase() > b.name.toLowerCase()) ? 1 : (b.name.toLowerCase() > a.name.toLowerCase()) ? -1 : 0;
  }
}

customElements.define('slc-app-details', StoreLeadsChromeAppDetails);

function _formatDate(date) {
  if (date) {
    return dateHelpers.formatDate(date, {
      day: 'numeric',
      year: 'numeric',
      month: 'long',
    });
  }
}

function sortByName(a, b) {
  return (a.name.toLowerCase() > b.name.toLowerCase()) ? 1 : (b.name.toLowerCase() > a.name.toLowerCase()) ? -1 : 0;
}


class StoreLeadsChromeAppList extends LitElement {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
          color: ${gray800};
        }

        a {
          text-decoration: none !important;
          color: ${primary};
        }

        .appgrid {
          display: grid;
          grid-template-columns: repeat(1, 1fr);
          grid-row-gap: 1em;
          grid-column-gap: 1em;
        }

        .appdesc {
          margin-top: 0.5em;
        }

        .appdesc .text {
          margin-top: -5px;
          line-height: 1.5em;
        }

        .subscript {
          color: ${gray700};
          font-size: 0.9em;
        }
      `,
    ];
  }

  render() {
    return html`
      <div class="appgrid">
        ${this.layout === 'grid' ? html`
          <h4 class="mt0 mb0">Installed ${this.platform} apps</h4>

          ${this.apps.sort(sortByName).map(app => html`
            <div class="row ais jcsb appdesc">
              ${app.icon_url ? html`
                <div><img src="${app.icon_url}" class="i32" draggable="false" /></div>
              ` : html`
                <div class="i32"></div>
              `}

              <div class="text w100p">
                <div>
                  ${app.app_store_url ? html`
                    <a href="${app.app_store_url}" target="_blank">${app.name}</a>
                  ` : html`
                    <span class="pc">${app.name}</span>
                  `}
                </div>

                <div class="desc">${app.description}</div>

                ${app.iat ? html`
                  <div class="subscript">Installed
                    ${app.iate ? html`
                      on or before
                    ` : null}

                    ${_formatDate(app.iat)}
                  </div>
                ` : null}
              </div>
            </div>
          `)}
          ` : html`
          <vaadin-grid
            .items="${this.apps.sort(sortByName)}"
            all-rows-visible
            theme="compact"
            class="mt05"
            .detailsOpenedItems="${this.detailsOpenedItems}"
            @active-item-changed="${e => this.detailsOpenedItems = [e.detail.value]}"
            ${gridRowDetailsRenderer(app => html`
              <div class="desc lumo-subscript">${app.description}</div>
            `)}
          >
            <vaadin-grid-sort-column
              auto-width
              resizable
              header="${this.platform} App"
              path="name"
              ${columnBodyRenderer((app) => html`
                ${app.app_store_url ? html`
                  <a href="${app.app_store_url}" target="_blank">${app.name}</a>
                ` : html`
                  <span class="pc">${app.name}</span>
                `}
              `)}>
            </vaadin-grid-sort-column>

            <vaadin-grid-sort-column
              auto-width
              resizable
              path="iat"
              ${columnBodyRenderer((app) => html`
                ${app.iat ? html`
                  <div class="subscript">
                    ${app.iate ? html`
                      on or before
                    ` : null}

                    ${_formatDate(app.iat)}
                  </div>
                ` : html`Unknown`}
              `)}
              header="Installed"
              frozen-to-end
              text-align="end">
            </vaadin-grid-sort-column>
          </vaadin-grid>
        `}
      </div>
    `;
  }

  static get properties() {
    return {
      apiDomain: { type: String },
      apps: { type: Array },
      detailsOpenedItems: { type: Array },
      layout: { type: String },
      platform: { type: String },
    }
  }

  constructor() {
    super();

    /** @type {string} */
    this.apiDomain = defaultServerDomain;
    /** @type {array} */
    this.apps = [];
    /** @type {array} */
    this.detailsOpenedItems = [];
    /** @type {string} */
    this.layout = '';
    /** @type {string} */
    this.platform = '';
  }
}

customElements.define('slc-app-list', StoreLeadsChromeAppList);

class StoreLeadsChromeTechList extends LitElement {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
          color: ${gray800};
        }

        a {
          text-decoration: none !important;
          color: ${primary};
        }

        .appgrid {
          display: grid;
          grid-template-columns: repeat(1, 1fr);
          grid-row-gap: 1em;
          grid-column-gap: 1em;
        }

        .appdesc {
          margin-top: 0.5em;
        }

        .appdesc .text {
          margin-top: -5px;
          line-height: 1.5em;
        }

        .subscript {
          color: ${gray700};
          font-size: 0.9em;
        }
      `,
    ];
  }

  render() {
    return html`
      <div class="appgrid">
        ${this.layout === 'grid' ? html`
          <h4 class="mt0 mb0">Installed technologies</h4>

          ${this.technologies.sort(sortByName).map(tech => html`
            <div class="row ais jcsb appdesc">
              ${tech.icon_url ? html`
                <div><img src="https://${this.apiDomain}${tech.icon_url}" class="i32" draggable="false" /></div>
              ` : html`
                <div class="i32"></div>
              `}

              <div class="text w100p">
                <div>
                  ${tech.url ? html`
                    <a href="${tech.url}" target="_blank">${tech.name}</a>
                  ` : html`
                    <span class="pc">${tech.name}</span>
                  `}
                </div>

                <div class="desc">${tech.description}</div>

                ${tech.iat ? html`
                  <div class="subscript">Installed
                    ${tech.iate ? html`
                      on or before
                    ` : null}

                    ${_formatDate(tech.iat)}
                  </div>
                ` : html`Unknown`}
              </div>
            </div>
          `)}
        ` : html`
          <vaadin-grid
            .items="${this.technologies.sort(sortByName)}"
            all-rows-visible
            theme="compact"
            class="mt05"
            .detailsOpenedItems="${this.detailsOpenedItems}"
            @active-item-changed="${e => this.detailsOpenedItems = [e.detail.value]}"
            ${gridRowDetailsRenderer(tech => html`
              <div class="desc lumo-subscript">${tech.description}</div>
            `)}
          >
            <vaadin-grid-sort-column
              auto-width
              resizable
              header="Technology"
              path="name"
              ${columnBodyRenderer((tech) => html`
                ${tech.url ? html`
                  <a href="${tech.url}" target="_blank">${tech.name}</a>
                ` : html`
                  <span class="pc">${tech.name}</span>
                `}
              `)}>
            </vaadin-grid-sort-column>

            <vaadin-grid-sort-column
              auto-width
              resizable
              header="Type"
              path="categories"
              ${columnBodyRenderer((tech) => html`<span class="fs09">${(tech.categories || []).join(', ')}</span>`)}>
            </vaadin-grid-sort-column>

            <vaadin-grid-sort-column
              auto-width
              resizable
              path="iat"
              ${columnBodyRenderer((tech) => html`
                ${tech.iat ? html`
                  <div class="subscript">
                    ${tech.iate ? html`
                      on or before
                    ` : null}

                    ${_formatDate(tech.iat)}
                  </div>
                ` : null}
              `)}
              header="Installed"
              frozen-to-end
              text-align="end">
            </vaadin-grid-sort-column>
          </vaadin-grid>
        `}
      </div>
    `;
  }

  static get properties() {
    return {
      apiDomain: { type: String },
      detailsOpenedItems: { type: Array },
      layout: { type: String },
      technologies: { type: Array },
    }
  }

  constructor() {
    super();

    /** @type {string} */
    this.apiDomain = defaultServerDomain;
    /** @type {array} */
    this.detailsOpenedItems = [];
    /** @type {string} */
    this.layout = '';
    /** @type {array} */
    this.technologies = [];
  }
}

customElements.define('slc-tech-list', StoreLeadsChromeTechList);

class StoreLeadsChromeShippingCarrierList extends LitElement {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
          color: ${gray800};
        }

        a {
          text-decoration: none !important;
          color: ${primary};
        }

        .appgrid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          grid-row-gap: 1em;
          grid-column-gap: 1em;
        }

        .appdesc {
          margin-top: 0.5em;
        }

        .appdesc .text {
          margin-top: -5px;
          line-height: 1.5em;
        }

        .subscript {
          color: ${gray700};
          font-size: 0.9em;
        }
      `,
    ];
  }

  render() {
    return html`
      ${this.layout === 'grid' ? html`
        <h4 class="mt1 mb0">Shipping Carriers</h4>
        <div class="appgrid">
          ${this.shippingCarriers.sort().map(sc => html`
            <div style="padding: 1em;">${sc}<div>
          `)}
        </div>
      ` : html`
        <vaadin-grid
          .items="${this.shippingCarriers.sort()}"
          all-rows-visible
          theme="compact"
          class="mt05"
        >
          <vaadin-grid-column
            auto-width
            resizable
            header="Shipping Carrier"
            ${columnBodyRenderer((sc) => html`
              ${sc}
            `)}>
          </vaadin-grid-column>
        </vaadin-grid>
      `}
    `;
  }

  static get properties() {
    return {
      apiDomain: { type: String },
      layout: { type: String },
      shippingCarriers: { type: Array },
    }
  }

  constructor() {
    super();

    /** @type {string} */
    this.apiDomain = defaultServerDomain;
    /** @type {string} */
    this.layout = '';
    /** @type {array} */
    this.shippingCarriers = [];
  }
}

customElements.define('slc-sc-list', StoreLeadsChromeShippingCarrierList);

const storageLayoutKey = 'sl_app_layout';

class StoreLeadsLayoutSelector extends LitElement {
  static get styles() {
    return [
      sharedStyles,
      badge,
      css`
        :host {
          display:block;
        }

        vaadin-button.selected {
          background-color: ${gray400} !important;
        }
      `,
    ];
  }

  render() {
    return html`
      <div class="flex row fw jcsb aic">
        <div>
          Platform: ${this.domain?.platform?.length ? this.domain.platform : this.domain?.provider_name?.length ? this.domain.provider_name  : 'Unknown'}

          ${this.domain?.plan?.length ? html`
            (${this.domain.plan})
          ` : this.domain?.platform_version?.length ? html`
            (${this.domain.platform_version})
          ` : null}
        </div>

        ${this.headless ? html`
          <span theme="badge contrast">Headless</span>
        ` : null}

        ${this.cms ? html`
          <span theme="badge contrast">CMS</span>
        ` : null}

        <div class="flex row aic">
          <vaadin-button theme="icon small contrast" class="mr05 ${this.layout === 'row' ? 'selected' : ''}" @click="${e => this.layout = 'row'}">
            <vaadin-icon icon="dashboard:icon-tabler-layout-rows"></vaadin-icon>
          </vaadin-button>

          <vaadin-button theme="icon small contrast" class="${this.layout === 'grid' ? 'selected' : ''}" @click="${e => this.layout = 'grid'}">
            <vaadin-icon icon="dashboard:icon-tabler-layout-grid"></vaadin-icon>
          </vaadin-button>
        </div>
      </div>
    `;
  }

  static get properties() {
    return {
      cms: { type: Boolean },
      domain: { type: Object },
      headless: { type: Boolean },
      layout: { type: String },
    }
  }

  constructor() {
    super();

    /** @type {object} */
    this.domain = {};
    /** @type {string} */
    this.layout = 'row';
    /** @type {boolean} */
    this.headless = false;
    /** @type {boolean} */
    this.cms = false;
  }

  stateChanged(state) {
    if (this.loading !== state.loading) {
      this.loading = state.loading;
    }
  }

  updated(changedProperties) {
    changedProperties.forEach((oldValue, propName) => {
      switch (propName) {
        case 'layout':
          this.dispatchEvent(new CustomEvent('layout-change', {
            composed: true,
            bubbles: true,
            detail: {
              layout: this.layout,
            },
          }));

          writeToChromeSyncStorage(storageLayoutKey, this.layout);
          break;
      }
    });
  }

  firstUpdated() {
    chrome.storage.sync.get([
      storageLayoutKey,
     ], (result) => {
      // Restore storageKeySendDataToStoreLeads
      let val = result[storageLayoutKey];
      if (typeof(val) === 'string') {
        if (this.layout !== val) {
          this.layout = val;
        }
      }
    });
  }
}

customElements.define('slc-layout-selector', StoreLeadsLayoutSelector);