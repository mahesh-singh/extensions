// @ts-nocheck
import { LitElement, html, css } from 'lit';
import { numberHelpers } from './utils/number-helpers.js';
import { sharedStyles } from './utils/shared-styles.js';

import { openInNewTab } from './utils/url-helpers';

import '@vaadin/button';

import { defaultServerDomain } from './utils/state-mixin.js';
import { primary, gray200, gray700, gray800 } from './utils/colors.js';
import { constants, getIdentifierTypeByValue } from './utils/constants.js';
import { APIFetcherMixin } from './utils/api-fetcher-mixin.js';
import { BaseElement } from './utils/base-mixin.js';

const identifierTypeSortOrder = {
  1: 2,   // twitter
  2: 1,   // facebook
  3: 0,   // instagram
  4: 7,   // email
  5: 6,   // snapchat
  6: 3,   // pinterest
  7: 8,   // phone
  8: 4,   // youtube
  10: 5,  // tiktok
  11: 11, // facebook group
  12: 12, // yelp
  13: 13, // whatsapp
  14: 14, // discord
  15: 15, // soundcloud
  16: 16, // applemusic
};

export class StoreLeadsChromeContactDetails extends APIFetcherMixin(BaseElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
          color: ${gray800};
        }
        
        p:first-of-type {
          margin-top: 0;
        }
      `,
    ];
  }

  render() {
    return this.hasAccount ? html`
      ${this.hasDomain ? html`
        ${this.domain.name !== this.host ? html`
          ${!this.liveScanComplete ? html`
            <p class="lh15">The following contact information was found on <strong>${this.domain.name}</strong>.</p>

            ${this.account?.is_paid_account ? html`
              <div class="flex row fw jcsb mb1">
                <span>
                  Click to the right to run a live scan for contact information on ${this.host}.
                </span>

                <vaadin-button theme="primary small" style="min-width: 110px;" @click="${this.scanForIdentifiers}">
                  Live Scan
                </vaadin-button>
              </div>
            ` : null}
          ` : null}
        ` : null}

        ${this.liveScanComplete ? html`
          ${this.liveScanIdentifiers?.length ? html`
            <p class="lh15">The following contact information was found on <strong>${this.host}</strong>.</p>

            <slc-identifier-list
              .identifiers="${this.liveScanIdentifiers}">
            </slc-identifier-list>
          ` : html`
            <p class="lh15">We've done a live scan of ${this.host} but were unable to find any contact information.</p>
          `}
        ` : this._hasCompanyIdentifiers(this.domain) ? html`
          <slc-identifier-list
            .identifiers="${this._companyIdentifiers(this.domain)}">
          </slc-identifier-list>
        ` : html`
          <p>We were unable to find any contact information on this website.</p>
        `}
      ` : html`
        <p>This website is not in the Store Leads database.</p>

        ${this.liveScanComplete ? html`
          ${this.liveScanFoundSomething ? html`
            <p class="lh15">We've done a live scan of the website and found the following contact details.</p>
          ` : html`
            <p class="lh15">We've done a live scan of the website but were unable to find any contact details.</p>
          `}

          ${this.liveScanIdentifiers?.length ? html`
            <slc-identifier-list
              .identifiers="${this.liveScanIdentifiers}">
            </slc-identifier-list>
          ` : null}
        ` : html`
          ${this.account?.is_paid_account ? html`
            <p>Please wait while we do a live scan of this website...</p>
          ` : html`
            <p>Accounts on paid plans can do a live scan for contact details on websites that are not in the database.</p>
          `}
        `}
      `}
    ` : html`
      <div class="limitedfeatures">
        <p>
          You must be logged into a Store Leads account to see contact information and social media accounts for a domain.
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
      domain: { type: Object },
      hasAccount: { type: Boolean },
      hasDomain: { type: Boolean },
      host: { type: String },
      liveScanComplete: { type: Boolean },
      liveScanFoundSomething: { type: Boolean },
      liveScanIdentifiers: { type: Array },
    }
  }

  constructor() {
    super();

    /** @type {object} */
    this.account = {};
    /** @type {string} */
    this.apiDomain = defaultServerDomain;
    /** @type {object} */
    this.domain = {};
    /** @type {boolean} */
    this.hasAccount = false;
    /** @type {boolean} */
    this.hasDomain = false;
    /** @type {string} */
    this.host = '';
    /** @type {boolean} */
    this.liveScanComplete = false;
    /** @type {boolean} */
    this.liveScanFoundSomething = false;
    /** @type {array} */
    this.liveScanIdentifiers = [];
  }

  stateChanged(state) {
    if (this.account !== state.account) {
      this.account = state.account;
    }

    if (this.domain !== state.domain) {
      this.domain = state.domain;
    }

    if (this.host !== state.host) {
      this.host = state.host;
    }

    if (this.apiDomain !== state.apiDomain) {
      this.apiDomain = state.apiDomain;
    }
  }

  updated(changedProperties) {
    changedProperties.forEach((oldValue, propName) => {
      switch (propName) {
        case 'account':
          this.hasAccount = this.account && Object.keys(this.account).length !== 0;
          if (this.hasAccount && (!this.domain || Object.keys(this.domain).length === 0)) {
            // Website has no associated domain, do a live scan of identifiers on this website.
            setTimeout(() => this.scanForIdentifiers(), 100);
          }

          break;
        case 'domain':
          this.hasDomain = this.domain && Object.keys(this.domain).length !== 0;
          if (!this.hasDomain && this.hasAccount) {
            // Website has no associated domain, do a live scan of identifiers on this website.
            setTimeout(() => this.scanForIdentifiers(), 100);
          }
          break;
      }
    });
  }

  scanForIdentifiers() {
    if (!this.account?.is_paid_account) {
      return;
    }

    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs && tabs.length) {
        let tab = tabs[0];
        chrome.tabs.sendMessage(tab.id, {
          msg: '__GET_BODY',
        }, (data) => {
          if (data?.body?.length) {
            this.apiScanForIdentifiers(this.host, [data.body]).then(data => {
              console
              this.liveScanComplete = true;
              this.liveScanIdentifiers = data.identifiers;
              this.liveScanFoundSomething = !!this.liveScanIdentifiers?.length;
            });
          }
        });
      }
    });
  }

  _identifiers(domain) {
    return domain && domain.identifiers;
  }

  _hasCompanyIdentifiers(domain) {
    let identifiers = this._companyIdentifiers(domain);
    return identifiers && identifiers.length;
  }

  _companyIdentifiers(domain) {
    return domain && domain.identifiers && domain.identifiers.filter((identifier) => {
      return identifier.type !== 4 || identifier.b;
    }).sort(this._sortIdentifiersByIdentifierType);
  }

  _sortIdentifiersByIdentifierType(a, b) {
    let aType = identifierTypeSortOrder[a.type];
    let bType = identifierTypeSortOrder[b.type];
    return (aType > bType) ? 1 : ((bType > aType) ? -1 : 0);
  }

  _hasPersonalIdentifiers(domain) {
    let identifiers = this._personalIdentifiers(domain);
    return identifiers && identifiers.length;
  }

  _personalIdentifiers(domain) {
    return domain && domain.identifiers && domain.identifiers.filter((identifier) => {
      return identifier.type === 4 && !identifier.b;
    }).sort(this._sortIdentifiersByIdentifierType);
  }

  _identifierType(identifier) {
    return getIdentifierTypeByValue(identifier.type).label;
  }
}

customElements.define('slc-contact-details', StoreLeadsChromeContactDetails);

class StoreLeadsIdentifierList extends BaseElement {
  static get styles() {
    return [
      sharedStyles,
      css`
        .identifiers {
          display: grid;
          grid-template-columns: repeat(1, 1fr);
          grid-row-gap: 1em;
          grid-column-gap: 1em;
        }

        .identifiers .red {
          color: #ef5350;
        }

        .identifiers .green {
          color: #4caf50;
        }

        .identifiers a {
          color: ${primary};
          text-decoration: none;
        }

        .identifiers .item {
          border-bottom: 1px solid ${gray200};
          padding-bottom: 1em;
        }

        .identifiers .item .link {
          height: 22px;
          width: 22px;
          margin-left: 0.5em;
        }

        .fc {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          color: ${gray700};
          font-size: 0.9em;
          margin-top: 0.5em;
          text-align: center;
          line-height: 1.6em;
        }
      `,
    ];
  }

  render() {
    return html`
    <div class="identifiers">
        ${this.identifiers.map(identifier => html`
          <div class="item">
            <div class="row identifier">
              <div class="row">
                <img src="https://${this.apiDomain}${this._identifierIcon(identifier)}" class="i24 mt5p" />
                ${this._identifierTypeWithLabel(identifier)}
              </div>

              <div class="value row ml1">
                <a href="${this._identifierLinkValue(identifier)}" target="_blank" class="tdn">${this._identifierDisplayValue(identifier)}</a>

                ${identifier.url && identifier.url.length ? html`
                  <a href="${this._identifierSourceURL(this.domain, identifier)}" target="_blank" class="mt5p" title="Source page"><img src="https://${this.apiDomain}/img/link.png" class="link"/></a>
                ` : null}
              </div>
            </div>

            ${identifier.fc ? html`
              <div class="fc">
                <div>
                  ${numberHelpers.formatNumberWithCommas(identifier.fc)} followers
                </div>

                ${this._has30DayOr90DayDeltas(identifier) ? html`
                  ${identifier.fc30d ? html`
                    <div>
                      Last 30: ${numberHelpers.formatNumberWithCommas(identifier.fc30d)}
                      (<span class="${this._percentClass(identifier.fc30d)}">${this._percent(identifier.fc30d, identifier.fc)}%</span>)
                    </div>
                  ` : null}

                  ${identifier.fc90d ? html`
                    <div>
                      Last 90: ${numberHelpers.formatNumberWithCommas(identifier.fc90d)}
                      (<span class="${this._percentClass(identifier.fc90d)}">${this._percent(identifier.fc90d, identifier.fc)}%</span>)
                    </div>
                  ` : null}
                ` : null}
              </div>
            ` : null}
          </div>
        `)}
      </div>
    `;
  }

  static get properties() {
    return {
      apiDomain: { type: String },
      domain: { type: Object },
      identifiers: { type: Array },
    }
  }

  constructor() {
    super();

    /** @type {string} */
    this.apiDomain = defaultServerDomain;
    /** @type {object} */
    this.domain = {};
    /** @type {array} */
    this.identifiers = [];
  }

  stateChanged(state) {
    if (this.domain !== state.domain) {
      this.domain = state.domain;
    }

    if (this.apiDomain !== state.apiDomain) {
      this.apiDomain = state.apiDomain;
    }
  }

  _identifierTypeWithLabel(identifier) {
    let it = getIdentifierTypeByValue(identifier.type);
    let identifierTypeName = it.label;

    let result = identifierTypeName;
    if (identifier.label) {
      result += ' (' + identifier.label + ')';
    }
    return result;
  }

  _identifierLinkValue(identifier) {
    switch (String(identifier.type)) {
      case constants.identifierTypesEnum.email:
        return 'mailto:' + identifier.full_value;
      case constants.identifierTypesEnum.phone:
        return 'tel:' + identifier.full_value;
      default:
        return identifier.full_value;
    }
  }

  _identifierSourceURL(domain, identifier) {
    return 'https://' + domain.name + identifier.url;
  }

  _percent(a, b) {
    return (a*100/b).toFixed(1);
  }

  _percentClass(fc30d) {
    return (fc30d < 0) ? 'red' : 'green';
  }

  _has30DayOr90DayDeltas(domain) {
    return domain && (domain.fc30d || domain.fc90d);
  }

  _identifierDisplayValue(identifier) {
    let parts;

    switch (String(identifier.type)) {
      case constants.identifierTypesEnum.phone:
      case constants.identifierTypesEnum.whatsapp:
          return identifier.value;
      case constants.identifierTypesEnum.email:
        return identifier.full_value;
      case constants.identifierTypesEnum.youtube:
        if (identifier.full_value.includes('/channel')) {
          return 'channel';
        }

        parts = identifier.full_value.split('/');
        return decodeURIComponent(parts[parts.length - 1]);
      default:
        parts = identifier.full_value.split('/');
        return decodeURIComponent(parts[parts.length - 1]);
    }
  }

  _identifierIcon(identifier) {
    switch (String(identifier.type)) {
      case constants.identifierTypesEnum.facebook:
      case constants.identifierTypesEnum.facebookgroup:
        return '/img/facebook.png';
      case constants.identifierTypesEnum.email:
        return '/img/email.png';
      case constants.identifierTypesEnum.instagram:
        return '/img/instagram.png';
      case constants.identifierTypesEnum.twitter:
        return '/img/twitter.png';
      case constants.identifierTypesEnum.pinterest:
        return '/img/pinterest.png';
      case constants.identifierTypesEnum.youtube:
        return '/img/youtube.png';
      case constants.identifierTypesEnum.phone:
        return '/img/phone.png';
      case constants.identifierTypesEnum.snapchat:
        return '/img/snapchat.png';
      case constants.identifierTypesEnum.linkedin:
        return '/img/linkedin.png';
      case constants.identifierTypesEnum.tiktok:
        return '/img/tiktok.png';
      case constants.identifierTypesEnum.whatsapp:
        return '/img/whatsapp.png';
      case constants.identifierTypesEnum.discord:
        return '/img/discord.png';
      case constants.identifierTypesEnum.soundcloud:
        return '/img/soundcloud.png';
      case constants.identifierTypesEnum.applemusic:
        return '/img/apple.png';
    }
  }
}

customElements.define('slc-identifier-list', StoreLeadsIdentifierList);