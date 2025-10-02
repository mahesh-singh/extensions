// @ts-nocheck
import { LitElement, html, css } from 'lit';
import { numberHelpers } from './utils/number-helpers.js';
import { dateHelpers } from './utils/date-helpers.js';
import { openInNewTab } from './utils/url-helpers';

import '@vaadin/button';
import '@vaadin/checkbox';
import '@vaadin/dialog';
import { dialogRenderer } from '@vaadin/dialog/lit.js';
import '@vaadin/horizontal-layout';
import '@vaadin/icon';
import '@vaadin/multi-select-combo-box';

import { categories } from './categories';
import { eventHelpers } from './utils/event-helpers';
import { primary, gray300, gray800 } from './utils/colors.js';
import { sharedStyles } from './utils/shared-styles.js';

import {
  StateMixin,
  storageKeyDomainFields,
} from './utils/state-mixin.js';
import { APIFetcherMixin } from './utils/api-fetcher-mixin.js';
import { BaseElement } from './utils/base-mixin.js';
import { defaultServerDomain } from './utils/state-mixin.js';

let socialNetworkDomains = [
	'fb.com',
	'fb.me',
	'facebook.com',
	'instagram.com',
	'snapchat.com',
	'twitter.com',
	'youtube.com',
	'linkedin.com',
	'yelp.com',
	'x.com',
];

let socialNetworkDomainsWithCCTLDs = [
	'pinterest.', // note: pinterest uses ccTLDs
	'tiktok.', // note: pinterest uses ccTLDs
];

export class StoreLeadsChromeDomainDetails extends StateMixin(APIFetcherMixin(BaseElement)) {
  static get is() {
    return 'slc-domain-details';
  }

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

        .detailgrid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          grid-row-gap: 1em;
          grid-column-gap: 1em;
        }

        .detailgrid.onecolumn {
          grid-template-columns: repeat(1, 1fr);
        }

        .detailgrid.twocolumn {
          grid-template-columns: repeat(2, 1fr);
        }

        .detailgrid .field .label {
          text-transform: uppercase;
          font-size: 0.8em;
        }

        .detailgrid .field .value {
          margin-top: 2px;
          color: ${primary};
        }

        .settings .checkboxes {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
        }

        .field.red .value {
          color: red;
        }

        .field.orange .value {
          color: orange;
        }
      `,
    ];
  }

  render() {
    return html`
      ${this.hasDomain ?
        html`
          ${this.showSettings ? html`
            <div class="flex row jcsb ais">
              <div class="settings">
                Select the fields to display on this tab.

                ${!this.hasAccount ? html`
                  <p class="lumo-subscript mt05">
                    Some of these fields are only displayed if you are logged into a Store Leads account.
                  </p>` : null
                }

                <div class="checkboxes">
                  ${this.sortedDomainFields(this.domainFieldData).map(field => html`
                    <vaadin-checkbox
                      ?checked="${this._showDomainField(field)}"
                      @click="${(e) => this._onShowDomainFieldChange(e, field)}">
                      <label slot="label">
                        ${this.domainFieldLabel(field)}
                      </label>
                    </vaadin-checkbox>
                  `)}
                </div>
              </div>

              <vaadin-button theme="icon small" @click="${(e) => this.showSettings = false}" class="mt0 mb0 p0">
                <vaadin-icon icon="vaadin:close-small" slot="prefix"></vaadin-icon>
              </vaadin-button>
            </div>
          ` : html`
            ${this._showDomainNotInDatabase(this.domain, this.host) ? html`
              <div class="flex col aic mb1" style="background-color: ${gray300}; border-radius: 5px; padding: 0.5em;">
                <p class="lh15 mb05 lumo-subscript">
                  ${this.host} is not in the Store Leads database but we found data for a store on a separate subdomain (${this.domain.name}).
                </p>

                ${this.account ? html`
                  <div>
                    ${this.account.is_domain_management_approver ? html`
                      <vaadin-button theme="primary small" @click="${this.requestReviewForMissingDomain}">
                        Add ${this.host} to Database
                      </vaadin-button>
                    ` : this.account.is_paid_account ? html`
                      <vaadin-button theme="primary" @click="${this.requestReviewForMissingDomain}">
                        Request Review for ${this.host}
                      </vaadin-button>
                    ` : null}
                  </div>
                ` : null}
              </div>
            ` : null}

            <div class="flex row jcsb ais">
              <div>
                <div class="detailgrid fw">
                  ${this.domainFieldsSummariesToShow(this.domainFields, this.domainFieldData).map(field => {
                    let value = this.domainFieldValue(this.domain, field);

                    return value && value.length ? html`
                      <div class="field ${this.domainFieldClass(this.domain, field)}">
                        <div class="label">${this.domainFieldLabel(field, true)}</div>
                        <div class="value">${value}</div>
                        ${field === 'product_count' && this.domain.pce ? html`
                          <div class="lumo-subscript-xxs mt025">
                            Estimated
                          </div>
                        ` : null}

                        ${(field === 'estimated_sales' || field === 'estimated_sales_yearly') && this.domain.ers === 1 && this.domain.tick?.length ? html`
                          <div class="lumo-subscript">
                            Source: ${this.domain.tick}
                            ${this.domain.exch?.length ? html`
                              (${this.domain.exch})
                            ` : null}
                          </div>
                        ` : null}
                      </div>
                    ` : null;
                  })}
                </div>


                ${!this.hasAccount ? html`
                  <div class="limitedfeatures">
                    <p class="mb0">
                      You are not logged into a Store Leads account and can only see a subset of our data.
                      It's <strong>free to create an account</strong> to get a limited preview on storeleads.app.

                      See <a href="https://${this.apiDomain}/help/features/chrome_extension" target="_blank">our documentation</a> for a full list of features available in the Chrome Extension.
                    </p>

                    <vaadin-button theme="primary" @click="${e => openInNewTab(`https://${this.apiDomain}/login`)}" class="mt05">Login</vaadin-button>
                  </div>
              ` : !this.account.is_paid_account? html`
                  <div class="limitedfeatures">
                    <p class="mb0">
                      Upgrade to a paid Store Leads account to access the following features:

                      <ul class="mt05">
                        <li>see information from your CRM (e.g., Salesforce and HubSpot)</li>
                        <li>update information in your CRM (e.g., Salesforce and HubSpot)</li>
                        <li>see information from personal data integrations (e.g., Apollo.io and Cognism)</li>
                      </ul>

                      See <a href="https://${this.apiDomain}/help/features/chrome_extension" target="_blank">our documentation</a> for a full list of features available in the Chrome Extension.
                    </p>

                    <vaadin-button theme="primary" @click="${e => openInNewTab(`https://${this.apiDomain}/dashboard/account`)}" class="mt05">Upgrade</vaadin-button>
                  </div>
                ` : null}

                <div class="detailgrid onecolumn fw mt1">
                  ${this.domainFieldsFullLinesToShow(this.domainFields, this.domainFieldData).map(field => {
                    let value = this.domainFieldValue(this.domain, field);
                    // Show data for this field only if there's a value to show - or
                    // if this is the category field (so that we can offer users the option
                    // to suggest a category if the domain doesn't have one already).
                    let showData = value?.length;
                    if (!showData && field === 'cat') {
                      showData = true;
                      value = 'none';
                    }

                    return showData ? html`
                      <div class="field">
                        <div class="label">${this.domainFieldLabel(field, true)}</div>
                        <div class="value">${value}</div>

                        ${this.hasAccount && this.account.is_paid_account ? html`
                          ${field === 'cat' ? html`
                            <div class="lumo-subscript-xxs mt025">
                              <a class="cpoint lumo-secondary-text-color" @click="${e => {
                                this.manualCategories = [];
                                this.suggestChangeToCategoryDialogOpened = true;
                              }}">
                                ${this.account.is_domain_management_approver ? html`
                                  Change
                                ` : html`
                                  Suggest change
                                `}
                              </a>
                            </div>
                          ` : field === 'cd' && this.domain?.cd?.length > 1 ? html`
                            <div class="lumo-subscript-xxs mt025">
                              <a class="cpoint lumo-secondary-text-color" @click="${e => {
                                this.manualClusterDomains = this.domain.cd || [];
                                this.suggestChangeToClusterDomainsOpened = true;
                              }}">
                                ${this.account.is_domain_management_approver ? html`
                                  Change
                                ` : html`
                                  Suggest change
                                `}
                              </a>
                            </div>
                          ` : null}
                        ` : null}
                      </div>
                    ` : null;
                  })}
                </div>
              </div>

              <div>
                <vaadin-button theme="icon small" @click="${(e) => this.showSettings = true}" class="mt0 mb0 p0">
                  <vaadin-icon icon="dashboard:view-column" slot="prefix"></vaadin-icon>
                </vaadin-button>
              </div>
            </div>
          `}
        ` : html`
          <p>This website is not in the Store Leads database.</p>

          ${this.account ? html`
            ${this.account.is_domain_management_approver ? html`
              <p class="lh15 mb0">
                Click the button below if this is an ecommerce website and should be included in our database.
              </p>

              <div class="flex row jcc fw mb1">
                <vaadin-button theme="primary" @click="${this.requestReviewForMissingDomain}">
                  Add Domain to Database
                </vaadin-button>
              </div>
            ` : this.account.is_paid_account ? html`
              <p class="lh15 mb05">
                Store Leads only includes information for ecommerce websites. Sometimes our algorithms can't tell if a website has website
                functionality, especially if it is using a custom or headless implementation. Click the button below if you think this domain should
                be included in the Store Leads database. We'll review the website and include it in the next weekly update if it is suitable.
              </p>

              <div class="flex row jcc fw mb1">
                <vaadin-button theme="primary" @click="${this.requestReviewForMissingDomain}">
                  Request Review for Website
                </vaadin-button>
              </div>
            ` : null}
          ` : null}
        `
      }

      <vaadin-dialog
        .opened="${this.suggestChangeToCategoryDialogOpened}"
        @opened-changed="${(e) => this.suggestChangeToCategoryDialogOpened = e.detail.value}"
        ${dialogRenderer(() => html`
          <div style="min-width: 400px; max-width: 600px;">
            <h4>Suggest New Category for ${this.domain?.name}</h4>

            <vaadin-horizontal-layout theme="spacing">
              <vaadin-multi-select-combo-box
                label="Categories"
                .items="${categories.map(cat => {
                  return {
                    id: cat,
                  };
                })}"
                item-label-path="id"
                item-id-path="id"
                .selectedItems="${this.manualCategories}"
                @selected-items-changed="${e => {
                  this.manualCategories = e.detail.value;
                }}"
              ></vaadin-multi-select-combo-box>

              <div>
                <div class="lumo-subscript">Selected</div>
                ${this.manualCategories.map(cat => html`
                  ${cat.id}<br/>
                `)}
              </div>
            </vaadin-horizontal-layout>

            <div class="flex row jcsb mt1">
              <vaadin-button theme="contrast bordered" @click="${e => this.suggestChangeToCategoryDialogOpened = false}">Close</vaadin-button>
              <vaadin-button theme="primary" @click="${this._saveSuggestedCategory}" ?disabled="${this.manualCategories.length === 0}">Submit</vaadin-button>
            </div>
          </div>
        `, [this.manualCategories])}>
      </vaadin-dialog>

      <vaadin-dialog
        .opened="${this.suggestChangeToClusterDomainsOpened}"
        @opened-changed="${(e) => this.suggestChangeToClusterDomainsOpened = e.detail.value}"
        ${dialogRenderer(() => html`
          <div style="min-width: 400px; max-width: 600px;">
            <h4>Suggest New Cluster Domains for ${this.domain?.name}</h4>

            <p class="lumo-subscript mt0 mb0">
              Uncheck the domains that should not be part of the cluster.
            </p>

            <vaadin-checkbox-group
              label="Cluster Domains"
              .value="${this.manualClusterDomains}"
              @value-changed="${e => {
                this.manualClusterDomains = e.detail.value;
              }}"
            >
              ${(this.domain.cd || []).map(cd => html`
                <vaadin-checkbox value="${cd}" label="${cd}" ?disabled="${cd === this.domain?.name}"></vaadin-checkbox>
              `)}
            </vaadin-checkbox-group>

            <div class="flex row jcsb mt1">
              <vaadin-button theme="contrast bordered" @click="${e => this.suggestChangeToClusterDomainsOpened = false}">Close</vaadin-button>
              <vaadin-button theme="primary" @click="${this._saveSuggestedClusterDomains}">Submit</vaadin-button>
            </div>
          </div>
        `, [this.manualClusterDomains])}>
      </vaadin-dialog>
    `;
  }

  static get properties() {
    return {
      account: { type: Object },
      apiDomain: { type: String },
      domain: { type: Object },
      domainFields: { type: Array },
      domainFieldData: { type: Object },
      hasAccount: { type: Boolean },
      hasDomain: { type: Boolean },
      host: { type: String },
      manualCategories: { type: Array },
      manualClusterDomains: { type: Array },
      showSettings: { type: Boolean },
      suggestChangeToCategoryDialogOpened: { type: Boolean },
      suggestChangeToClusterDomainsOpened: { type: Boolean },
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
    /** @type {array} */
    this.domainFields = [];
    /** @type {boolean} */
    this.hasAccount = false;
    /** @type {boolean} */
    this.hasDomain = false;
    /** @type {array} */
    this.manualCategories = [];
    /** @type {array} */
    this.manualClusterDomains = [];
    /** @type {boolean} */
    this.showSettings = false;
    /** @type {boolean} */
    this.suggestChangeToCategoryDialogOpened = false;
    /** @type {boolean} */
    this.suggestChangeToClusterDomainsOpened = false;
    /** @type {Object} */
    this.domainFieldData = {
      platform: { label: 'Platform', default: true },
      platform_version: { label: 'Platform Version' },
      rank: { label: 'Rank', default: true },
      rankp: { label: 'Rank Percentile' },
      platform_rank: { label: 'Platform Rank', default: true },
      prankp: { label: 'Platform Rank Percentile' },
      last_platform: { label: 'Last Platform' },
      last_platform_change_at: { label: 'Last Platform Change At' },
      plan: { label: 'Plan', default: true },
      last_plan: { label: 'Last Plan' },
      last_plan_change_at: { label: 'Last Plan Change At' },
      estimated_page_views: { label: 'Estimated Page Views (monthly)', shortLabel: 'Estimated Page Views', default: true },
      estimated_sales: { label: 'Estimated Sales (monthly)', shortLabel: 'Estimated Sales', default: true },
      estimated_sales_yearly: { label: 'Estimated Sales (yearly)', shortLabel: 'Estimated Sales', default: true },
      estimated_visits: { label: 'Estimated Visits (monthly)', shortLabel: 'Estimated Visits', default: true },
      employee_count: { label: 'Employee Count', default: true },
      product_count: { label: 'Products Sold', default: true },
      average_price: { label: 'Average Product Price', shortLabel: 'Average Price', default: true },
      minimum_price: { label: 'Minimum Product Price', shortLabel: 'Minimum Price' },
      maximum_price: { label: 'Maximum Product Price', shortLabel: 'Maximum Price' },
      average_grams: { label: 'Average Product Weight' },
      minimum_grams: { label: 'Minimum Product Weight' },
      maximum_grams: { label: 'Maximum Product Weight' },
      vendor_count: { label: 'Vendor Count' },
      state: { label: 'Status', default: true },
      country: { label: 'Country', default: true },
      currency_code: { label: 'Currency Code', default: true },
      language_code: { label: 'Language Code' },
      created_at: { label: 'Created At' },

      // Full line fields (displayed at bottom)
      cat: { label: 'Categories', default: true, full: true },
      cd: { label: 'Cluster Domains', full: true },
      location: { label: 'Location', default: true, full: true },
      description: { label: 'Meta Description', default: true, full: true },
      keywords: { label: 'Meta Keywords', full: true },
      tags: { label: 'Tags', full: true },
      features: { label: 'Features', full: true },
      shipping_carriers: { label: 'Shipping Carriers', full: true },
      ships_to_countries: { label: 'Ships to Countries', full: true },
    };
    /** @type {string} */
    this.host = '';
  }

    // https://lit-element.polymer-project.org/guide/lifecycle#firstupdated
  // Called after the element’s DOM has been updated the first time, immediately before updated is called.
  firstUpdated() {
    chrome.storage.sync.get([
      storageKeyDomainFields,
    ], (result) => {
      // Restore domain fields.
      let val = result[storageKeyDomainFields];
      if (Array.isArray(val)) {
        this.domainFields = val;
      }
    });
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

    if (this.host !== state.host) {
      this.host = state.host;
    }
  }

  updated(changedProperties) {
    changedProperties.forEach((oldValue, propName) => {
      switch (propName) {
        case 'account':
          this.hasAccount = this.account && Object.keys(this.account).length !== 0;
          break;
        case 'domain':
          this.hasDomain = this.domain && Object.keys(this.domain).length !== 0;
          break;
      }
    });
  }

  domainFieldLabel(field, preferShortLabel=false) {
    let data = this.domainFieldData[field];
    if (data) {
      if (preferShortLabel && data.shortLabel && data.shortLabel.length) {
        return data.shortLabel;
      }

      if (data.label && data.label.length) {
        return data.label;
      }
    }

    throw new Error('unsupported label for field=' + field);
  }

  domainFieldValue(domain, field) {
    switch (field) {
      // Deprecated fields
      case 'alexa_rank':
        return null;
      case 'estimated_sales':
        if (domain[field]) {
          return domain[field] + '/month';
        }

        return null;
      case 'estimated_sales_yearly':
        if (domain[field]) {
          return domain[field] + '/year';
        }

        return null;
      case 'prankp':
      case 'rankp':
        return (domain[field] || 0).toFixed(3) + '%';
      case 'estimated_page_views':
      case 'estimated_visits':
        if (domain[field]) {
          return numberHelpers.formatNumberWithCommas(domain[field]) + '/month';
        }

        return null;
      case 'employee_count':
      case 'platform_rank':
      case 'product_count':
      case 'rank':
      case 'vendor_count':
        if (domain[field]) {
          return numberHelpers.formatNumberWithCommas(domain[field]);
        }

        return null;
      case 'country':
      case 'currency_code':
      case 'description':
      case 'keywords':
      case 'language_code':
      case 'location':
      case 'last_plan':
      case 'last_platform':
      case 'plan':
      case 'platform':
      case 'platform_version':
      case 'average_price':
      case 'minimum_price':
      case 'maximum_price':
      case 'state':
        return domain[field];
      case 'average_grams':
      case 'minimum_grams':
      case 'maximum_grams':
        if (domain[field]) {
          return numberHelpers.formatNumberWithCommas(domain[field]) + ' grams';
        }

        return null;
      case 'created_at':
      case 'last_platform_change_at':
      case 'last_plan_change_at':
        return this._formatDateShort(domain[field]);
      case 'cd':
        return (domain[field] || []).map(s => html`<div><a href="https://${s}" target="_blank">${s}</a></div>`);
      case 'cat':
      case 'features':
      case 'shipping_carriers':
      case 'ships_to_countries':
      case 'tags':
        return (domain[field] || []).map(s => html`<div>${s}</div>`);
    }

    throw new Error('domainFieldValue unsupported field=' + field);
  }

  domainFieldClass(domain, field) {
    switch (field) {
      case 'state':
        switch (domain[field]) {
          case 'Inactive':
            return 'red';
          case 'Password Protected':
            return 'orange';
        }
    }

    return '';
  }

  _showDomainField(field) {
    if (this.domainFields.length > 0) {
      return this.domainFields.includes(field);
    }

    let data = this.domainFieldData[field];
    return !!(data && data.default);
  }

  domainFieldsSummariesToShow(domainFields, domainFieldData) {
    return this.domainFieldsToShow(domainFields, domainFieldData).filter(field => {
      let data = domainFieldData[field];
      return data && !data.full;
    });
  }

  domainFieldsFullLinesToShow(domainFields, domainFieldData) {
    return this.domainFieldsToShow(domainFields, domainFieldData).filter(field => {
      let data = domainFieldData[field];
      return data && data.full;
    });
  }

  domainFieldsToShow(domainFields, domainFieldData) {
    if (domainFields.length) {
      return domainFields;
    }

    let fields = [];
    for (const [key, field] of Object.entries(domainFieldData)) {
      if (field.default) {
        fields.push(key)
      }
    }

    return fields;
  }

  sortedDomainFields(domainFieldData) {
    let sorted = [];

    for (const [key, field] of Object.entries(domainFieldData)) {
      sorted.push(Object.assign({key: key}, field))
    }

    sorted.sort((a,b) => a.label < b.label ? -1 : 1);

    return sorted.map(field => field.key);
  }

  _formatDateShort(date) {
    if (date) {
      return dateHelpers.formatDate(date, {
        day: 'numeric',
        year: 'numeric',
        month: 'short',
      });
    }
  }

  _onShowDomainFieldChange(e, field) {
    let path = eventHelpers.path(e);
    let cb = path.find(el => el.nodeName === 'VAADIN-CHECKBOX');

    // The @click event is sent after the checkbox checked property is updated, so we need to manually
    // updated the checked value and then prevent the default action (otherwise the checkbox seems
    // to uncheck itself when the label is clicked.)
    cb.checked = !cb.checked;
    e.preventDefault();

    // Now change the list of domain fields displayed.
    let currentFields = this.domainFieldsToShow(this.domainFields, this.domainFieldData);

    if (cb.checked) {
      // Add to list in the correct order.
      currentFields.push(field);

      let keys = Object.keys(this.domainFieldData);
      currentFields.sort((a,b) => keys.indexOf(a) - keys.indexOf(b));
    } else {
      // Remove from list
      let index = currentFields.indexOf(field);
      if (index > -1) {
        currentFields.splice(index, 1);
      }
    }

    this.domainFields = currentFields;
    this.writeToChromeSyncStorage(storageKeyDomainFields, this.domainFields);
  }

  requestReviewForMissingDomain(e) {
    this.apiRequestReviewForMissingDomain(this.host).then(data => {
      if (this.account?.is_domain_management_approver) {
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
          if (tabs && tabs.length) {
            let tab = tabs[0];
            chrome.tabs.sendMessage(tab.id, {
              msg: '__GET_BODY',
            }, (data) => {
              if (data?.body?.length) {
                this.apiCaptureStaticWebsite(this.host, data.body).then(data => {
                  this.showGenericToast({
                    type: 'success',
                    header: 'Domain added to database and static website captured.',
                    duration: 5000,
                  });
                });
              }
            });
          }
        });
      } else {
        this.showGenericToast({
          type: 'success',
          header: 'Thank you. This website will be reviewed shortly.',
          duration: 5000,
        });
      }
    });
  }

  _saveSuggestedCategory(e) {
    let categories = this.manualCategories.map(cat => cat.id);

    if (this.domain?.name?.length) {
      this.apiSuggestCategoriesForDomain(this.domain.name, categories).then(data => {
        this.suggestChangeToCategoryDialogOpened = false;
        this.showGenericToast({
          type: 'success',
          header: 'Thank you. This suggestion will be reviewed shortly.',
          duration: 5000,
        });
      });
    }
  }

  _saveSuggestedClusterDomains(e) {
    if (this.domain?.name?.length) {
      this.apiSuggestClusterDomainsForDomain(this.domain.name, this.manualClusterDomains).then(data => {
        this.suggestChangeToClusterDomainsOpened = false;
        this.showGenericToast({
          type: 'success',
          header: 'Thank you. This suggestion will be reviewed shortly.',
          duration: 5000,
        });
      });
    }
  }

  _showDomainNotInDatabase(domain, host) {
    if (domain?.name !== host && !this.isSocialNetworkDomain(host)) {
      // Do not show the message if the host is merchant.com and we have data for www.merchant.com
      if (host === domain.tld1 && domain.name === 'www.' + domain.tld1) {
        return false;
      }

      // Do not show the message if the host is www.merchant.com and we have data for merchant.com
      if (host === 'www.' + domain.tld1 && domain.name === domain.tld1) {
        return false;
      }

      return true;
    }

    return false;
  }

  isSocialNetworkDomain(host) {
    return !!(socialNetworkDomains.find(s => host.endsWith(s)) || socialNetworkDomainsWithCCTLDs.find(s => host.includes(s)));
  }
}

customElements.define(StoreLeadsChromeDomainDetails.is, StoreLeadsChromeDomainDetails);
