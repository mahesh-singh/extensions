// @ts-nocheck
import { LitElement, html, css } from 'lit';

import '@vaadin/dialog';
import { dialogRenderer } from '@vaadin/dialog/lit.js';
import '@vaadin/notification';

import './apollo-contact-list';
import './cognism-contact-list';
import './contactout-contact-list';
import { gray200 } from './utils/colors';

import * as StackTrace from 'stacktrace-js'
import './slc-account-details';
import './slc-app-details';
import './slc-contact-details';
import './slc-domain-details';
import './slc-hubspot-details';
import './slc-outreach-details';
import './slc-salesforce-details';
import './slc-tab-content';
import { APIFetcherMixin, getAPIDomain, getAPIRoot } from './utils/api-fetcher-mixin.js';
import {
  defaultServerDomain,
  storageKeyChromeExtensionDataCollectorKey
} from './utils/state-mixin.js';
import {
  StateMixin,
  MessageLogout,
  MessageShowGenericToast,
  MessageUseServerDomain,
  MessageReloadDomain,
 } from './utils/state-mixin.js';

import { sharedStyles } from './utils/shared-styles.js';
import '@shoelace-style/shoelace/dist/themes/light.css';
import {
  setBasePath,
  SlCheckbox,
  SlDetails,
  SlIcon,
  SlMenu,
  SlMenuItem,
  SlProgressBar,
  SlSwitch,
  SlTab,
  SlTabGroup,
  SlTabPanel,
  SlTooltip,
} from '@shoelace-style/shoelace';

import { BaseElement } from './utils/base-mixin';

// Set the asset path (for icons) to the url of the installed chrome extension.
// e.g. chrome-extension://gbhioapafflpihpoigfbnacjlmehlki/dist/
setBasePath(window.location.origin + '/dist/');

function defineCustomElements(tagName, klass) {
  customElements.get(tagName) || customElements.define(tagName, klass);
}

defineCustomElements('sl-checkbox', SlCheckbox);
defineCustomElements('sl-details', SlDetails);
defineCustomElements('sl-icon', SlIcon);
defineCustomElements('sl-menu', SlMenu);
defineCustomElements('sl-menu-item', SlMenuItem);
defineCustomElements('sl-progress-bar', SlProgressBar);
defineCustomElements('sl-switch', SlSwitch);
defineCustomElements('sl-tab', SlTab);
defineCustomElements('sl-tab-group', SlTabGroup);
defineCustomElements('sl-tab-panel', SlTabPanel);
defineCustomElements('sl-tooltip', SlTooltip);

const metaAssets = '../meta_assets';
const storageKeyActiveTab = 'at';

let errorSubstringsThatAreNotReported = [
  // Network issues.
  "Failed to fetch",

  // Random apollo.io errors
  "Apollo.io API timed out",
  "apollo.io outage",
];

// Notes:
// - console.logs are written to the dev console of the extension UI.

class StoreLeadsChromeExtension extends APIFetcherMixin(StateMixin(BaseElement)) {
  static get is() {
    return 'store-leads-chrome-extension';
  }

  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          font-family: 'Inter', 'Roboto', sans-serif;
          display: block;
          padding: 0;
          min-width: 785px;
          font-size: 1em;
        }

        .drawer img {
          width: 40px;
        }

        sl-tab-panel::part(base) {
          padding: 0;
          border: 0;
        }
      `,
    ] ;
  }

  render() {
    return html`
      <sl-tab-group placement="start" class="drawer" @sl-tab-show="${this._handleTabShow}">
        <sl-tab slot="nav" panel="home">
          <sl-tooltip content="Domain details" placement="right">
            <img src="https://${this.apiDomain}/img/logo_48.png" draggable="false" />
          </sl-tooltip>
        </sl-tab>

        <sl-tab slot="nav" panel="contact">
          <sl-tooltip content="Contact Info" placement="right">
            <img src="${metaAssets}/contact_info.png" draggable="false" />
          </sl-tooltip>
        </sl-tab>

        <sl-tab slot="nav" panel="apps">
          <sl-tooltip content="Apps and Technology" placement="right">
            <img src="${metaAssets}/apps.png" draggable="false" />
          </sl-tooltip>
        </sl-tab>

        ${this.enabledIntegrations['salesforce'] ? html`
          <sl-tab slot="nav" panel="salesforce">
            <sl-tooltip content="Salesforce" placement="right">
              <img src="${metaAssets}/salesforce.png" draggable="false" />
            </sl-tooltip>
          </sl-tab>
        ` : null}

        ${this.enabledIntegrations['hubspot'] ? html`
          <sl-tab slot="nav" panel="hubspot">
            <sl-tooltip content="HubSpot" placement="right">
              <img src="${metaAssets}/hubspot.png" draggable="false" />
            </sl-tooltip>
          </sl-tab>
        ` : null}

        ${this.enabledIntegrations['apollo'] ? html`
          <sl-tab slot="nav" panel="apollo">
            <sl-tooltip content="Apollo.io" placement="right">
              <img src="${metaAssets}/apollo.png" draggable="false" />
            </sl-tooltip>
          </sl-tab>
        ` : null}

        ${this.enabledIntegrations['cognism'] ? html`
          <sl-tab slot="nav" panel="cognism">
            <sl-tooltip content="Cognism" placement="right">
              <img src="${metaAssets}/cognism.png" draggable="false" />
            </sl-tooltip>
          </sl-tab>
        ` : null}

        ${this.enabledIntegrations['contactout'] ? html`
          <sl-tab slot="nav" panel="contactout">
            <sl-tooltip content="ContactOut" placement="right">
              <img src="${metaAssets}/contactout.png" draggable="false" />
            </sl-tooltip>
          </sl-tab>
        ` : null}

        ${this.enabledIntegrations['outreach'] ? html`
          <sl-tab slot="nav" panel="outreach">
            <sl-tooltip content="Outreach" placement="right">
              <img src="${metaAssets}/outreach.png" draggable="false" />
            </sl-tooltip>
          </sl-tab>
        ` : null}

        <sl-tab slot="nav" panel="account">
          <sl-tooltip content="Account" placement="right">
            <img src="${this.account && this.account.aurl && this.account.aurl.length ? this.account.aurl : `https://${this.apiDomain}/img/blank_avatar.png`}" draggable="false" />
          </sl-tooltip>
        </sl-tab>

        <sl-tab-panel name="home">
          <slc-tab-content>
            <slc-domain-details class="mt1"></slc-domain-details>
          </slc-tab-content>
        </sl-tab-panel>

        <sl-tab-panel name="contact">
          <slc-tab-content>
            <slc-contact-details class="mt1"></slc-contact-details>
          </slc-tab-content>
        </sl-tab-panel>

        <sl-tab-panel name="apps">
          <slc-tab-content>
            ${this.activeTabName === 'apps' ? html`
              <slc-app-details class="mt1"></slc-app-details>
            ` : null}
          </slc-tab-content>
        </sl-tab-panel>

        <sl-tab-panel name="apollo">
          <slc-tab-content>
            ${this.activeTabName === 'apollo' ? html`
              <apollo-contact-list></apollo-contact-list>
            ` : null}
          </slc-tab-content>
        </sl-tab-panel>

        <sl-tab-panel name="cognism">
          <slc-tab-content>
            ${this.activeTabName === 'cognism' ? html`
              <cognism-contact-list class="mt1" .isOpen="${true}"></cognism-contact-list>
            ` : null}
          </slc-tab-content>
        </sl-tab-panel>

        <sl-tab-panel name="contactout">
          <slc-tab-content>
            ${this.activeTabName === 'contactout' ? html`
              <contactout-contact-list .isOpen="${true}"></contactout-contact-list>
            ` : null}
          </slc-tab-content>
        </sl-tab-panel>

        <sl-tab-panel name="salesforce">
          <slc-tab-content>
            ${this.activeTabName === 'salesforce' ? html`
              <slc-salesforce-details class="mt1" </slc-salesforce-details>
            ` : null}
          </slc-tab-content>
        </sl-tab-panel>

        <sl-tab-panel name="hubspot">
          <slc-tab-content>
            ${this.activeTabName === 'hubspot' ? html`
              <slc-hubspot-details class="mt1"></slc-hubspot-details>
            ` : null}
          </slc-tab-content>
        </sl-tab-panel>

        <sl-tab-panel name="outreach">
          <slc-tab-content>
            ${this.activeTabName === 'outreach' ? html`
              <slc-outreach-details class="mt1"></slc-outreach-details>
            ` : null}
          </slc-tab-content>
        </sl-tab-panel>

        <sl-tab-panel name="account">
          <slc-tab-content alwaysshowcontent>
            <slc-account-details class="mt1"></slc-account-details>
          </slc-tab-content>
        </sl-tab-panel>
      </sl-tab-group>

      <vaadin-dialog
        id="reloadModal"
        ${dialogRenderer(() => html`
          <div class="mw400">
            <h4 class="mt0 mb0">
              Something has gone wrong.
            </h4>

            ${this.reloadModalMessage ? html`
              <div class="mt1" style="max-height:100px; background-color: ${gray200}; padding: 0.5em; overflow: auto;">
                ${this.reloadModalMessage}
              </div>

              ${this.reloadModalMessage.includes('Failed to fetch') ? html`
                <p>
                  We were unable to retrieve data from our servers. This is sometimes due to using an unreliable
                  Internet connection or a VPN.
                </p>
              ` : (this.reloadModalMessage.includes('is not accessible with this api_key') && this.enabledIntegrations['apollo']) ? html`
                <p>
                  This happens when your Apollo.io API key is not configured to have access to a required endpoint.
                </p>

                <p>
                  Please visit the <a href="https://developer.apollo.io/keys/" target="_blank">Apollo.io Developer page</a> to resolve the issue.
                  Your Apollo.io API key should be configured as a "Master Key" in order to access all functionality.
                </p>
              ` : this.reloadModalMessage.includes('Apollo.io error: Invalid access credentials.') && this.enabledIntegrations['apollo'] ? html`
                <p>
                  This happens when your Apollo.io API key is not valid.
                </p>

                <p>
                  Please visit the <a href="https://developer.apollo.io/keys/" target="_blank">Apollo.io Developer page</a> to view your
                  existing Apollo.io API keys and then configure a valid key on <a href="https://storeleads.app/dashboard/integrations" target="_blank">the Store Leads Integrations page</a>.
                </p>
              ` : html`
                <p>
                  Closing this window and retrying may fix the problem. If the problem persists, please
                  <a href="https://storeleads.app/contact" target="_blank">let us know</a> what you were doing when it happened.
                  That might help us fix it sooner.
                </p>
              `}
            ` : html`
              <p>
                Closing this window and retrying may fix the problem. If the problem persists, please
                <a href="https://storeleads.app/contact" target="_blank">let us know</a> what you were doing when it happened.
                That might help us fix it sooner.
              </p>
            `}

            <div class="buttons">
              <vaadin-button @click="${this._hideReloadModal}" theme="contrast bordered">
                <vaadin-icon icon="vaadin:close-small" slot="prefix"></vaadin-icon>
                Close
              </vaadin-button>
            </div>
          </div>
        `, [this.reloadModalMessage])}>
      </vaadin-dialog>

      <vaadin-notification
        id="genericToast"
        position="bottom-stretch"
        @opened-changed="${this._onGenericToastOpenChanged}"
        duration="10000"
        ${dialogRenderer(() => html`
          ${this.genericToastMessage}

          ${this.showContactUsInGenericToast ? html`
            <vaadin-button @click="${this._openContactUs}">Contact Us</vaadin-button>
          ` : null}
        `, [this.genericToastMessage, this.showContactUsInGenericToast])}>
      </vaadin-notification>
    `;
  }

  static get properties() {
    return {
      account: { type: Object },
      activeTabName: { type: String },
      apiDomain: { type: String },
      domain: { type: Object },
      enabledIntegrations: { type: Object },
      genericToastMessage: { type: String },
      genericToastMessageLevel: { type: Number },
      host: { type: String, reflect: true },
      href: { type: String },
      integrations: { type: Array },
      isPaidAccount: { type: Boolean },
      pageData: { type: Object },
      reloadModalMessage: { type: String },
      showContactUsInGenericToast: { type: Boolean },
      tld1: { type: String },
    }
  }

  constructor() {
    super();

    /** @type {object} */
    this.account = {};
    /** @type {string} */
    this.activeTabName = '';
    /** @type {string} */
    this.apiDomain = defaultServerDomain;
    /** @type {object} */
    this.domain = {};
    /** @type {object} */
    this.enabledIntegrations = {};
    /** @type {string} */
    this.host = '';
    /** @type {string} */
    this.href = '';
    /** @type {array} */
    this.integrations = [];
    /** @type {boolean} */
    this.isPaidAccount = false;
    /** @type {object} */
    this.pageData = {};
    /** @type {string} */
    this.reloadModalMessage = '';
    /** @type {boolean} */
    this.showContactUsInGenericToast = false;
    /** @type {string} */
    this.tld1 = '';
  }

  stateChanged(state) {
    if (this.pageData !== state.pageData) {
      this.pageData = state.pageData;
    }
  }

  // https://lit-element.polymer-project.org/guide/lifecycle#firstupdated
  // Called after the element’s DOM has been updated the first time, immediately before updated is called.
  firstUpdated() {
    this.dispatch('updateAPIDomain', this.apiDomain);

    // Report all unhandled exceptions to the server and show the reload modal.
    window.addEventListener('error', (e) => {
      this._handleError(e, e.message);
    })

    // Report all unhandled promise rejections to the server and show the reload modal.
    window.addEventListener("unhandledrejection", (e, promise) => {
      if (e && e.reason) {
        // Do not show message on AbortError.
        if (e.reason.name === 'AbortError' || e.reason.toString().includes('AbortError') || e.reason.toString().includes('aborted')) {
          return;
        }

        this._handleError(e.reason, 'unhandled promise rejection');
      }
    });

    // Handle keyboard shortcuts.
    document.body.addEventListener('keypress', e => this._onKeyPress(e));

    // Send a message to the background script to retrieve page details.
    chrome.runtime.sendMessage({
      msg: '__GET_PAGE_DETAILS',
    }, (details) => {
      if (details) {
        this.host = details.host;
        this.href = details.href;
        this.dispatch('updateHostAndHREF', this.host, this.href);

        if (details.data) {
          if (details.data.error && details.data.error.length) {
            this.showGenericToast({
              type: 'error',
              header: details.data.error,
              duration: 5000,
            });
          } else {
            this.tld1 = details.data.tld1;
            this.dispatch('updateTLD1', this.tld1);
            this.account = details.data.account;
            this.dispatch('updateAccount', this.account);

            this.isPaidAccount = !!(this.account && this.account.is_paid_account);
            this.domain = details.data.domain;
            this.dispatch('updateDomain', this.domain);
            let enabledIntegrations = {};
            (details.data.enabled_integrations || []).forEach(n => {
              enabledIntegrations[n] = true;
            })
            this.enabledIntegrations = enabledIntegrations;
            this.dispatch('updateEnabledIntegrations', this.enabledIntegrations);
            this.integrations = details.data.integrations || [];
            this.dispatch('updateIntegrations', this.integrations);

            this.writeToChromeLocalStorage(storageKeyChromeExtensionDataCollectorKey, !!this.account?.is_cedc);
          }
        }
      }

      // Restore the last selected tab (if any) from local storage. Do this after the next UI update occurs
      // (otherwise the list of available tabs may change).
      chrome.storage.local.get(storageKeyActiveTab, (result) => {
        let index = result[storageKeyActiveTab];
        if (index) {
          requestIdleCallback(() => {
            this._setActiveTab(index);
          }, { timeout: 2000 });
        }
      });
    });

    // Listen to messages from the background script.
    /*
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      const { msg } = request;

      // console.log('store-leads-chrome-extension.js script chrome.runtime.onMessage', msg, request);

      switch (msg) {
        case '__CLEAR_PAGE_DATA':
          this.dispatch('clearPageData');
          break;
        case '__ADD_PAGE_DATA':
          this.dispatch('addPageData', request.key, request.value);
          break;
      }

      return true;
    });
    */

    // Listen for messages that trigger state updates.
    document.addEventListener('__SL_EVENT', (e) => {
      let request = e.detail;

      switch (request.msg) {
        case MessageLogout:
          this.account = {};
          this.isPaidAccount = false;
          break;
        case MessageShowGenericToast:
          this.genericToastMessage = request.header;
          this.genericToastMessageLevel = request.type || 'success';

          if (this.genericToastMessage && this.genericToastMessage.length) {
            this.genericToast().setAttribute('duration', request.duration || 5000);

            switch (this.genericToastMessageLevel) {
              case 'error':
              case 'success':
              case 'contrast':
                this.showContactUsInGenericToast = false;
                this.genericToast().setAttribute('theme', this.genericToastMessageLevel);
                break;
              case 'contactus':
                this.showContactUsInGenericToast = true;
                this.genericToast().setAttribute('theme', 'contrast');
                break;
              default:
                this.showContactUsInGenericToast = false;
                this.genericToast().setAttribute('theme', 'success');
            }

            this.genericToast().open();
          }
        case MessageUseServerDomain:
          getAPIDomain().then(apiDomain => {
            this.apiDomain = apiDomain;
            this.dispatch('updateAPIDomain', this.apiDomain);
          });
          break;
        case MessageReloadDomain:
          if (this.host && this.host.length) {
            getAPIRoot().then(apiRoot => {
              let fetchURL = `${apiRoot}/domain/${this.host}`;

              return fetch(fetchURL, {
                method: 'GET',
                headers: {
                  'Content-Type': 'application/json'
                },
                credentials: 'include',
              }).then((response) => {
                if (response.status >= 400) {
                  // TODO: show broken icon state.
                  return {};
                }

                return response.json();
              }).then((data) => {
                this.domain = data.domain || {};
                this.dispatch('updateDomain', this.domain);
                this.integrations = data.integrations || [];
                this.dispatch('updateIntegrations', this.domain);
              });
            });
          }

          break;
      }
    });

    getAPIDomain().then(apiDomain => {
      this.apiDomain = apiDomain;
      this.dispatch('updateAPIDomain', this.apiDomain);
    });
  }

  genericToast() {
    return this.shadowRoot.querySelector('#genericToast');
  }

  _onGenericToastOpenChanged(e) {
    if (e && e.detail && !e.detail.value) {
      this.genericToastMessage = '';
    }
  }

  _openContactUs() {
    this.openInNewTab('https://storeleads.app/contact');
  }

  // Always escape HTML for text arguments!
  escapeHTML(html) {
    const div = document.createElement('div');
    div.textContent = html;
    return div.innerHTML;
  }

  // Sets the active tab to the given index.
  _setActiveTab(index) {
    let tabGroup = this.shadowRoot.querySelector('sl-tab-group.drawer');
    let tabs = tabGroup.getAllTabs();

    if (index <= tabs.length - 1) {
      tabGroup.setActiveTab(tabs[index]);
    }
  }

  // Handles the sl-tab-show event (which is triggered when the selected tab
  // is changed, both through keyboard shortcuts and mouse clicks).
  // Stores the index of the active tab in chrome.storage.local so that it
  // can be restored when extension is restarted (in firstUpdated).
  _handleTabShow(e) {
    let tabGroup = this.shadowRoot.querySelector('sl-tab-group.drawer');
    let tabs = tabGroup.getAllTabs();
    let index, i=0;

    tabs.forEach(tab => {
      if (tab.active) {
        index = i;
      }

      i++;
    });

    // Store the index of current tab so that we can go back to the current tab the next time
    // the extension is opened.
    let o = {};
    o[storageKeyActiveTab] = index;
    chrome.storage.local.set(o);

    this.activeTabName = tabGroup.getActiveTab().panel;
  }

  _onKeyPress(e) {
    // Ignore keypresses on input and textarea (so that we don't interfere with searches, notes, etc.)
    if (e) {
      let path = e.path || (e.composedPath && e.composedPath());
      if (path && path.length) {
        let el = path[0]
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          return;
        }
      }
    } else {
      return;
    }

    switch (e.key) {
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
      case '6':
      case '7':
      case '8':
      case '9':
        this._setActiveTab(parseInt(e.key)-1);
        break;
      case 'c':
      case 'C':
        if (this.account?.is_admin_with_static_website_management) {
          let el = this.shadowRoot.querySelector('slc-tab-content');
          el._captureStaticWebsite();
        }
        break;
      case 'o':
        if (this.domain && this.domain.name && this.domain.name.length) {
          window.open(`https://${this.apiDomain}/dashboard/domains#domain=${this.domain.name}`, '_blank');
        }
        break;
    }
  }

  _handleError(error, description) {
    let message = error?.message?.length ? error.message : error.toString();
    this._showReloadModal(message);

    // If a promise is rejected without providing a reason, then error will be undefined here which, in turn,
    // causes StackTrace.fromError to return an error, preventing the issue from being reported (so I have no
    // idea that it is happening). Provide a dummy value for error here so that we know there's an issue that
    // needs to be investigated.
    if (!error) {
      error = new Error('undefined error passed to _reportErrorToAPI');
    }

    // Conditionally skip over errors that should not be reported.
    let skip = errorSubstringsThatAreNotReported.some(s => message.includes(s));
    if (skip) {
      return;
    }

    StackTrace.fromError(error).then((stack) => {
      // Report error to server for notification.
      return fetch(`https://${this.apiDomain}/json/auth/report-error/chrome-extension`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          // The description that is manually set in code.
          // e.g., "Catalog instantiation error"
          'description': description,

          // The error class and message combined.
          // e.g., "ReferenceError: asdflkjasdf is not defined"
          'message': message,

          // Error stack as an array of objects.;
          // e.g., [{
          //   columnNumber: 7,
          //   fileName: "http://localhost:8081/src/catalog",
          //   functionName: "new Catalog",
          //   lineNumber: 214,
          //   source: "    at new Catalog (http://localhost:8081/src/catalog:214:7)"
          // }]
          'stack': stack,
        }),
      }).catch((e) => {
        console.warn('unable to log error to server:', e);
      });
    }).catch((e) => {
      console.warn(e);
      console.warn(error);
      console.warn(description);
    });
  }

  _triggerError() {
    let e = new Error('test error');
    this._handleError(e);
  }

  reloadModal() {
    return this.shadowRoot.querySelector('#reloadModal');
  }

  _showReloadModal(message) {
    this.reloadModalMessage = message;
    this.reloadModal().opened = true;
  }

  _hideReloadModal() {
    this.reloadModal().opened = false;
  }
}

customElements.define(StoreLeadsChromeExtension.is, StoreLeadsChromeExtension);
