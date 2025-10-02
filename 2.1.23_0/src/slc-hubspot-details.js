// @ts-nocheck
import { LitElement, html, css } from 'lit';
import { sharedStyles } from './utils/shared-styles.js';

import { gray200, gray300, gray600, gray800 } from './utils/colors.js';
import { BaseElement } from './utils/base-mixin.js';
import { APIFetcherMixin } from './utils/api-fetcher-mixin.js';
import { StateMixin } from './utils/state-mixin.js';

import './apollo-contact-list';
import './cognism-contact-list';
import './contactout-contact-list';
import './store-leads-contact-list';

import '@vaadin/button';
import '@vaadin/icon';
import '@vaadin/grid';
import { columnBodyRenderer } from '@vaadin/grid/lit.js';

const storageKeyHubSpotCompanyFieldsToShow = 'hscfts';
const storageKeyHubSpotContactFieldsToShow = 'hsconfts';
const storageKeyHubSpotShowContacts = 'hssc';

export class StoreLeadsChromeHubSpotDetails extends StateMixin(APIFetcherMixin(BaseElement)) {
  static get is() {
    return 'slc-hubspot-details';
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

        .header {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
        }

        .header .text {
          font-size: 0.9em;
        }

        .header sl-icon {
          font-size: 18px;
        }

        sl-details .row:not(:first-of-type) {
          margin-top: 0.5em;
        }

        .settings .header {
          font-weight: 800;
        }

        .settings .checkboxes {
          display: grid;
          grid-template-columns: repeat(1, 1fr);
          grid-row-gap: 0.25em;
          grid-column-gap: 0.25em;
        }

        .contact:not(:last-of-type) {
          border-bottom: 1px solid ${gray300};
          margin-bottom: 1em;
          padding-bottom: 1em;
        }

        sl-details::part(header) {
          background-color: ${gray200};
        }

        .gray600 {
          color: ${gray600};
        }

        .shaded {
          padding: 0 1em;
          background-color: ${gray200};
          border-radius: 5px;
        }

        vaadin-grid {
          font-size: 0.9em;
        }
      `,
    ];
  }

  render() {
    return html`
      ${this.hasIntegration ? html`
        <div class="integration">
          <div class="header mb1">
            <div class="text">
              Connected to HubSpot instance ${this.hubSpotConnectedDomain} (HubID ${this.hubSpotConnectedID})

              ${this.hubSpotAccountDescription && this.hubSpotAccountDescription.length ? html`
                as ${this.hubSpotAccountDescription}
              ` : null}
            </div>
          </div>

          ${this.showCompanySettings ? html`
            <div class="settings">
              <div class="row jcsb w100p">
                <div class="header">Company Settings</div>

                <vaadin-button theme="icon small" @click="${(e) => this.showCompanySettings = false}">
                  <vaadin-icon icon="vaadin:close-small" slot="prefix"></vaadin-icon>
                </vaadin-button>
              </div>

              ${this.hubSpotCompanyFields && this.hubSpotCompanyFields.length ? html`
                  <p class="mb05">Select company fields to display.</p>

                  <div class="checkboxes">
                    ${this.hubSpotCompanyFields.map(field =>
                      html`
                        <sl-checkbox ?checked="${this._showHubSpotCompanyField(field)}" @sl-change="${(e) => { this._onShowCompanyFieldChange(e, field) }}">${field.label} <span class="gray600">(${field.name})</span></sl-checkbox>
                      `
                    )}
                  </div>
              ` : html`
                <p>No HubSpot company fields to display.</p>
              `}
            </div>
          ` : this.showContactSettings ? html`
            <div class="settings">
              <div class="row jcsb w100p">
                <div class="header">Contact Settings</div>

                <vaadin-button theme="icon small" @click="${(e) => this.showContactSettings = false}">
                  <vaadin-icon icon="vaadin:close-small" slot="prefix"></vaadin-icon>
                </vaadin-button>
              </div>

              ${this.hubSpotContactFields && this.hubSpotContactFields.length ? html`
                <p class="mb05">Select contact fields to display.</p>

                <div class="checkboxes">
                  ${this.hubSpotContactFields.map(field =>
                    html`
                      <sl-checkbox ?checked="${this._showHubSpotContactField(field)}" @sl-change="${(e) => { this._onShowContactFieldChange(e, field) }}">${field.label} <span class="gray600">(${field.name})</span></sl-checkbox>
                    `
                  )}
                </div>
              ` : html`
                <p>No HubSpot contact fields to display.</p>
              `}
            </div>
          ` : this.hubSpotCompany && Object.keys(this.hubSpotCompany).length ? html`
            <sl-details open>
              <div slot="summary" class="w100p">
                <div class="row jcsb">
                  <div>Company</div>
                  <div class="mr1">
                    <vaadin-button theme="icon small" @click="${(e) => {
                        e.stopImmediatePropagation();
                        this.showCompanySettings = true;
                      }}" class="mt0 mb0 p0">
                      <vaadin-icon icon="dashboard:view-column" slot="prefix"></vaadin-icon>
                    </vaadin-button>
                  </div>
                </div>
              </div>

              <vaadin-grid .items="${Object.keys(this.hubSpotCompanyFieldsToShow)}" all-rows-visible theme="compact no-border no-row-borders">
                <vaadin-grid-column
                  header="Field"
                  flex-grow="1"
                  resizable
                  ${columnBodyRenderer((key) => {
                    // Retrieve the field definition.
                    let fieldDef = this.hubSpotCompanyFieldsToShow[key];
                    return html`${fieldDef.label}`;
                  }, [])}
                ></vaadin-grid-column>

                <vaadin-grid-column
                  header="Value"
                  flex-grow="2"
                  resizable
                  ${columnBodyRenderer((key) => {
                    let fieldDef = this.hubSpotCompanyFieldsToShow[key];
                    return html`
                      ${fieldDef.full_name === 'Company.name' ? html`
                        <a href="${this.hubSpotCompanyURL}" target="_blank">${this.hubSpotCompany[fieldDef.full_name]}</a>
                      ` : html`
                        ${this.hubSpotCompany[fieldDef.full_name]}
                      `}
                    `;
                  }, [])}
                ></vaadin-grid-column>
              </vaadin-grid>
            </sl-details>

            <sl-details .open="${this.showContacts}" class="mt1" @sl-hide="${this._onHideContacts}" @sl-show="${this._onShowContacts}">
              <div slot="summary" class="w100p">
                <div class="row jcsb">
                  <div>
                    Contacts
                    ${this.hubSpotContacts.length ? html`
                      (${this.hubSpotContacts.length})
                    ` : null}
                  </div>

                  <div class="mr1">
                    <vaadin-button theme="icon small" @click="${(e) => {
                        e.stopImmediatePropagation();
                        this.showContactSettings = true;
                      }}" class="mt0 mb0 p0">
                      <vaadin-icon icon="dashboard:view-column" slot="prefix"></vaadin-icon>
                    </vaadin-button>
                  </div>
                </div>
              </div>

              ${this.hubSpotContacts && this.hubSpotContacts.length ? html`
                <vaadin-grid .items="${this.hubSpotContacts}" all-rows-visible column-reordering-allowed theme="compact no-border no-row-borders">
                  ${Object.values(this.hubSpotContactFieldsToShow).map(fieldDef => html`
                    <vaadin-grid-column
                      header="${fieldDef.label}"
                      flex-grow="1"
                      resizable
                      ${columnBodyRenderer((contact) => html`
                        ${fieldDef.full_name === 'Contact.email' ? html`
                          <a href="${contact['Contact.hsurl']}" target="_blank">${contact[fieldDef.full_name]}</a>
                        ` : html`
                          ${contact[fieldDef.full_name]}
                        `}
                      `, [])}
                    ></vaadin-grid-column>
                  `)}
                </vaadin-grid>
              ` : html`
                <p class="mb0">No contacts</p>`
              }
            </sl-details>

            ${this.host && this.enabledIntegrations['apollo'] ? html`
              <div class="shaded mt1">
                <apollo-contact-list
                  .companyExists="${!!this.hubSpotCompany}"
                  .integrationName="${this.integrationName}"
                  @create-apollo-contact="${this._createApolloContactInCRM}">
                </apollo-contact-list>
              </div>
            ` : null}

            ${this.host && this.enabledIntegrations['contactout'] ? html`
              <div class="shaded">
                <vaadin-details
                  ?opened="${this.isContactOutListOpened}"
                  @opened-changed="${(e) => {
                    if (e.detail.value !== this.isContactOutListOpened) {
                      this.isContactOutListOpened = e.detail.value;
                      this.apiSaveContactOutPeopleOpened(this.isContactOutListOpened);
                    }
                  }}"
                  class="mt05">
                  <div slot="summary">
                    <div>ContactOut Contacts</div>
                    <div class="lumo-subscript mt05">
                      A contact represents a person in ContactOut's database.
                    </div>
                  </div>

                  <contactout-contact-list
                    .companyExists="${!!this.hubSpotCompany}"
                    .integrationName="${this.integrationName}"
                    .showHeader="${false}"
                    .isOpen="${this.isContactOutListOpened}"
                    @create-contactout-contact="${this._createContactOutContactInCRM}">
                  </contactout-contact-list>
                </vaadin-details>
              </div>
            ` : null}

            ${this.host && this.enabledIntegrations['cognism'] ? html`
              <div class="shaded">
                <vaadin-details
                  id="cognism"
                  ?opened="${this.isCognismListOpened}"
                  @opened-changed="${(e) => {
                    if (e.detail.value !== this.isCognismListOpened) {
                      this.isCognismListOpened = e.detail.value;
                      this.apiSaveCognismPeopleOpened(this.isCognismListOpened);
                    }
                  }}"
                  class="mt05">
                  <div slot="summary">
                    <div>Cognism Contacts</div>
                    <div class="lumo-subscript mt05">
                      A contact represents a person in Cognism's database.
                    </div>
                  </div>

                  <cognism-contact-list
                    .companyExists="${!!this.hubSpotCompany}"
                    .integrationName="${this.integrationName}"
                    .showHeader="${false}"
                    .isOpen="${this.isCognismListOpened}"
                    @create-cognism-contact="${this._createCognismContactInCRM}">
                  </cognism-contact-list>
                </vaadin-details>
              </div>
            ` : null}

            <div class="shaded mt1">
              <store-leads-contact-list
                .companyExists="${!!this.hubSpotCompany}"
                .integrationName="${this.integrationName}"
                .availableEmailIdentifiers="${this.availableEmailIdentifiers}"
                @create-store-leads-contact="${this._createIdentifierAsContactInCRM}">
              </store-leads-contact-list>
            </div>
          ` : html`
            ${this.domain && this.domain.name && this.domain.name.length ? html`
                <p>This store does not exist in your HubSpot instance.</p>
                <vaadin-button theme="primary" @click="${this._createHubSpotCompany}">Create Company in HubSpot</vaadin-button>
            ` : html`
              <p>This domain does not exist in your HubSpot instance.</p>
            `}
          `}
        </div>
      ` : this.loading ? `` : html`
        <p>This account is not connected to HubSpot.</p>
      `}
    `;
  }

  static get properties() {
    return {
      account: { type: Object },
      availableEmailIdentifiers: { type: Array },
      domain: { type: Object },
      companyContactTokenMap: { type: Object },
      enabledIntegrations: { type: Object },
      host: { type: String },
      integration: { type: Object },
      integrationName: { type: String },
      integrationMeta: { type: Object },
      integrations: { type: Array },
      isCognismListOpened: { type: Boolean },
      isContactOutListOpened: { type: Boolean },
      hasIntegration: { type: Boolean },
      loading: { type: Boolean },
      hubSpotCompanyFields: { type: Array },
      hubSpotCompanyFieldsToShow: { type: Object },
      hubSpotContacts: { type: Array },
      hubSpotContactFields: { type: Array },
      hubSpotContactFieldsToShow: { type: Object },
      showContacts: { type: Boolean },
      showCompanySettings: { type: Boolean },
      showContactSettings: { type: Boolean },
      tld1: { type: String },
    }
  }

  constructor() {
    super();

    /** @type {object} */
    this.account = {};
    /** @type {array} */
    this.availableEmailIdentifiers = [];
    /** @type {object} */
    this.companyContactTokenMap = {};
    /** @type {object} */
    this.domain = {};
    /** @type {object} */
    this.enabledIntegrations = {};
    /** @type {string} */
    this.host = '';
    /** @type {boolean} */
    this.hasIntegration = false;
    /** @type {object} */
    this.integration = {};
    /** @type {array} */
    this.integrations = [];
    /** @type {string} */
    this.integrationName = 'HubSpot';
    /** @type {object} */
    this.integrationMeta = {};
    /** @type {boolean} */
    this.isCognismListOpened = false;
    /** @type {boolean} */
    this.isContactOutListOpened = false;
    /** @type {boolean} */
    this.loading = true;
    /** @type {array} */
    this.hubSpotCompanyFields = [];
    /** @type {string} */
    this.tld1 = '';
    /** @type {object} */
    this.hubSpotCompanyFieldsToShow = {
      'Company.name': {
        label: 'Name',
        full_name: 'Company.name',
      },
      'Company.city': {
        label: 'City',
        full_name: 'Company.city',
      },
      'Company.state': {
        label: 'State',
        full_name: 'Company.state',
      },
    };
    /** @type {array} */
    this.hubSpotContacts = [];
    /** @type {array} */
    this.hubSpotContactFields = [];
    /** @type {object} */
    this.hubSpotContactFieldsToShow = {
      'Contact.firstname': {
        label: 'First Name',
        full_name: 'Contact.firstname',
      },
      'Contact.lastname': {
        label: 'Last Name',
        full_name: 'Contact.lastname',
      },
      'Contact.email': {
        label: 'Email',
        full_name: 'Contact.email',
      },
    };
    /** @type {boolean} */
    this.showContacts = false;
    /** @type {boolean} */
    this.showCompanySettings = false;
    /** @type {boolean} */
    this.showContactSettings = false;
    /** @type {string} */
    this.singularContact = 'Contact';
    /** @type {string} */
    this.pluralContact = 'Contacts';
  }

  // https://lit-element.polymer-project.org/guide/lifecycle#firstupdated
  // Called after the element’s DOM has been updated the first time, immediately before updated is called.
  firstUpdated() {
    // Restore the list of hubSpot fields to show (companies and contacts).
    chrome.storage.sync.get(storageKeyHubSpotCompanyFieldsToShow, (result) => {
      let fieldMap = result[storageKeyHubSpotCompanyFieldsToShow];
      if (fieldMap && Object.keys(fieldMap).length) {
        this.hubSpotCompanyFieldsToShow = fieldMap;
      }

      chrome.storage.sync.get(storageKeyHubSpotContactFieldsToShow, (result) => {
        let fieldMap = result[storageKeyHubSpotContactFieldsToShow];
        if (fieldMap && Object.keys(fieldMap).length) {
          this.hubSpotContactFieldsToShow = fieldMap;
        }

        requestIdleCallback(() => {
          this._fetchHubSpotDomain();
        }, { timeout: 2000 });
      });
    });

    // Restore show/hide contacts state.
    chrome.storage.sync.get(storageKeyHubSpotShowContacts, (result) => {
      this.showContacts = !!result[storageKeyHubSpotShowContacts];
    });

    this.addEventListener('updated-contact-token-map', this._onContactTokenMapEvent);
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

    if (this.enabledIntegrations !== state.enabledIntegrations) {
      this.enabledIntegrations = state.enabledIntegrations;
    }

    if (this.host !== state.host) {
      this.host = state.host;
    }

    if (this.integrations !== state.integrations) {
      this.integrations = state.integrations;
    }

    if (this.loading !== state.loading) {
      this.loading = state.loading;
    }

    if (this.tld1 !== state.tld1) {
      this.tld1 = state.tld1;
    }
  }

  updated(changedProperties) {
    changedProperties.forEach((oldValue, propName) => {
      switch (propName) {
        case 'account':
          this._accountChanged(this.account);
          break;
        case 'domain':
          this._companyContactTokenMapChanged();
          break;
        case 'integration':
          this.hasIntegration = this.integration && Object.keys(this.integration).length !== 0;
          break;
        case 'showCompanySettings':
          if (this.showCompanySettings) {
            this.apiHubSpotDescribe('companies').then((data) => {
              let fields = data.describe || [];
              fields.forEach(f => { f.full_name = 'Company.' + f.name });

              // Sort list of company fields by label.
              fields.sort((a, b) => (a.label > b.label) ? 1 : -1)

              this.hubSpotCompanyFields = fields;
            });
          }
          break;
        case 'showContactSettings':
          if (this.showContactSettings) {
            this.apiHubSpotDescribe('contacts').then((data) => {
              let fields = data.describe || [];
              fields.forEach(f => { f.full_name = 'Contact.' + f.name });

              // Sort list of contact fields by label.
              fields.sort((a, b) => (a.label > b.label) ? 1 : -1)

              this.hubSpotContactFields = fields;
            });
          }
          break;
      }
    });
  }

  _accountChanged(account) {
    if (account) {
      this.isCognismListOpened = !!!this.account.cogpc;
      this.isContactOutListOpened = !!!this.account.coutpc;
    }
  }

  _fetchHubSpotDomain() {
    if (this.host && this.host.length) {
      let params = {
        company_fields: Object.keys(this.hubSpotCompanyFieldsToShow) || [],
        contact_fields: Object.keys(this.hubSpotContactFieldsToShow) || [],
      };

      for (let i = 0; i < params.company_fields.length; i++) {
        params.company_fields[i] = params.company_fields[i].replace(/^Company./, '')
      }

      for (let i = 0; i < params.contact_fields.length; i++) {
        params.contact_fields[i] = params.contact_fields[i].replace(/^Contact./, '')
      }

      let host = this._activeDomainName(this.domain, this.host);
      this.apiFetchHubSpotCompany(host, params).then((data) => {
        this.integration = data.integration;
        this.integrationMeta = JSON.parse(this.integration.meta || '{}');
        this.hubSpotConnectedDomain = this.integrationMeta.hsdomain;
        this.hubSpotConnectedID = this.integrationMeta.hshubid;
        this.hubSpotAccountDescription = this.integrationMeta.cad;

        // Use per-user HubSpot connection info (if available), otherwise use the
        // connected info from the integration.
        if (this.integrationMeta.puad && this.integrationMeta.puad.length) {
          this.hubSpotConnectedName = this.integrationMeta.puad;
        } else {
          this.hubSpotConnectedName = this.integrationMeta.cad;
        }

        this.hubSpotCompanyURL = data.hubspot_company_url;

        if (data.hubspot_company) {
          for (const [k, v] of Object.entries(data.hubspot_company)) {
            switch (k) {
              case 'properties':
                if (typeof v === 'object') {
                  for (const [k2, v2] of Object.entries(v)) {
                    if (k2 !== 'id') {
                      data.hubspot_company['Company.' + k2] = v2;
                    }
                  }
                }

                break;
              default:
                data.hubspot_company['Company.' + k] = v;
                delete data.hubspot_company[k];
                break;
            }
          };

          this.hubSpotCompany = data.hubspot_company;
        } else {
          this.hubSpotCompany = {};
        }

        if (data.hubspot_contacts && data.hubspot_contacts.length) {
          data.hubspot_contacts.forEach(contact => {
            for (const [k, v] of Object.entries(contact)) {
              switch (k) {
                case 'properties':
                  if (typeof v === 'object') {
                    for (const [k2, v2] of Object.entries(v)) {
                      if (k2 !== 'id') {
                        contact['Contact.' + k2] = v2;
                      }
                    }
                  }
  
                  break;
                default:
                  contact['Contact.' + k] = v;
                  delete contact[k];
                  break;
              }
            }
          });

          this.hubSpotContacts = data.hubspot_contacts;
        } else {
          this.hubSpotContacts = [];
        }
      });
    }
  }

  _createHubSpotCompany() {
    this.apiCreateHubSpotCompany(this.domain.name).then((data) => {
      if (data && data.error) {
        throw new Error(data.error);
      } else if (data.hubspot_company_url && data.hubspot_company_url.length) {
        this._fetchHubSpotDomain();

        this.showGenericToast({
          type: 'success',
          header: 'HubSpot company created.',
        });
      } else {
        throw new Error("_createHubSpotCompany returned unknown value: " + JSON.stringify(data));
      }
    });
  }

  _onShowCompanyFieldChange(e, field) {
    let shouldFetch = false;
    if (e.composedPath()[0].checked) {
      this.hubSpotCompanyFieldsToShow[field.full_name] = {
        label: field.label,
        full_name: field.full_name,
      };

      shouldFetch = true;
    } else {
      delete this.hubSpotCompanyFieldsToShow[field.full_name];
    }

    // Store the list of selected fields to show in chrome.storage.sync.
    this.writeToChromeSyncStorage(storageKeyHubSpotCompanyFieldsToShow, this.hubSpotCompanyFieldsToShow);

    // Refetch the current domain so that we can show the full list of checked fields.
    if (shouldFetch) {
      this._fetchHubSpotDomain();
    }
  }

  _showHubSpotCompanyField(field) {
    let fieldDef = this.hubSpotCompanyFieldsToShow[field.full_name]
    return fieldDef && Object.keys(fieldDef).length > 0;
  }

  _onShowContactFieldChange(e, field) {
    let shouldFetch = false;
    if (e.composedPath()[0].checked) {
      this.hubSpotContactFieldsToShow[field.full_name] = {
        label: field.label,
        full_name: field.full_name,
      };

      shouldFetch = true;
    } else {
      delete this.hubSpotContactFieldsToShow[field.full_name];
    }

    // Store the list of selected fields to show in chrome.storage.sync.
    this.writeToChromeSyncStorage(storageKeyHubSpotContactFieldsToShow, this.hubSpotContactFieldsToShow);

    // Refetch the current domain so that we can show the full list of checked fields.
    if (shouldFetch) {
      this._fetchHubSpotDomain();
    }
  }

  _showHubSpotContactField(field) {
    let fieldDef = this.hubSpotContactFieldsToShow[field.full_name]
    return fieldDef && Object.keys(fieldDef).length > 0;
  }

  _onHideContacts() {
    this.writeToChromeSyncStorage(storageKeyHubSpotShowContacts, false);
    this.showContacts = false;
  }

  _onShowContacts() {
    this.writeToChromeSyncStorage(storageKeyHubSpotShowContacts, true);
    this.showContacts = true;
  }

  _createApolloContactInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e?.detail?.contact?.id?.length && domainName) {
      let contact = e.detail.contact;
      this.apiCreateHubSpotContactFromApollo(domainName, contact).then((data) => {
        if (data?.error?.length) {
          throw new Error(data.error);
        }

        if (data?.new_hubspot_company_contact_token_map) {
          let tokenMap = this.companyContactTokenMap || {};
          for (const [key, value] of Object.entries(data.new_hubspot_company_contact_token_map)) {
            tokenMap[key] = value;
          }

          this.companyContactTokenMap = tokenMap;

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        let message = `${this.integrationName} ${this.singularContact} created. New ${this.pluralContact.toLowerCase()} are not available through the ${this.integrationName} API for a few seconds. The contact section will update automatically shortly.`;
        this.showGenericToast({
          type: 'success',
          header: message,
          duration: 5000,
        });

        // Refetch the company (and contacts) so that full list of contacts is displayed.
        // Contacts are not available through the hubspot API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchHubSpotDomain();
        }, 10000);
      });
    }
  }

  _createContactOutContactInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e?.detail?.contact?.full_name?.length && domainName) {
      let contact = e.detail.contact;
      this.apiCreateHubSpotContactFromContactOut(domainName, contact).then((data) => {
        if (data?.error?.length) {
          throw new Error(data.error);
        }

        if (data?.new_hubspot_company_contact_token_map) {
          let tokenMap = this.companyContactTokenMap || {};
          for (const [key, value] of Object.entries(data.new_hubspot_company_contact_token_map)) {
            tokenMap[key] = value;
          }

          this.companyContactTokenMap = tokenMap;

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        let message = `${this.integrationName} ${this.singularContact} created. New ${this.pluralContact.toLowerCase()} are not available through the ${this.integrationName} API for a few seconds. The contact section will update automatically shortly.`;
        this.showGenericToast({
          type: 'success',
          header: message,
          duration: 5000,
        });

        // Refetch the company (and contacts) so that full list of contacts is displayed.
        // Contacts are not available through the hubspot API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchHubSpotDomain();
        }, 10000);
      });
    }
  }

  _createCognismContactInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e && e.detail && e.detail.contact && e.detail.contact.id && e.detail.contact.id.length && domainName) {
      let contact = e.detail.contact;
      this.apiCreateHubSpotContactFromCognism(domainName, contact).then((data) => {
        if (data?.error?.length) {
          throw new Error(data.error);
        }

        if (data?.new_hubspot_company_contact_token_map) {
          let tokenMap = this.companyContactTokenMap || {};
          for (const [key, value] of Object.entries(data.new_hubspot_company_contact_token_map)) {
            tokenMap[key] = value;
          }

          this.companyContactTokenMap = tokenMap;

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        let message = `${this.integrationName} ${this.singularContact} created. New ${this.pluralContact.toLowerCase()} are not available through the ${this.integrationName} API for a few seconds. The contact section will update automatically shortly.`;
        this.showGenericToast({
          type: 'success',
          header: message,
          duration: 5000,
        });

        // Refetch the company (and contacts) so that full list of contacts is displayed.
        // Contacts are not available through the hubspot API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchHubSpotDomain();
        }, 10000);
      });
    }
  }

  _emailIdentifiers(domain) {
    if (domain && domain.identifiers && domain.identifiers.length) {
      return domain.identifiers.filter(i => i.type === 4);
    }

    return [];
  }

  _companyContactTokenMapChanged() {
    if (this.domain) {
      // Determine which email identifiers exist in our database that do not already exist as contacts.
      let emailIdentifiers = this._emailIdentifiers(this.domain);
      let available = emailIdentifiers.filter(i => !this.companyContactTokenMap[i.hash]);
      this.availableEmailIdentifiers = available;
    } else {
      this.availableEmailIdentifiers = [];
    }
  }

  _onContactTokenMapEvent(e) {
    e.stopImmediatePropagation();

    if (e && e.detail && e.detail.new_tokens) {
      for (const [key, value] of Object.entries(e.detail.new_tokens)) {
        this.companyContactTokenMap[key] = value;
      }

      // Remove identifier from list of emails available for creation.
      this._companyContactTokenMapChanged();

      // Refetch the company (and contacts) so that full list of contacts is displayed.
      // New records are not available through the API immediately, so a delay is required.
      setTimeout(() => {
        this._fetchHubSpotDomain();
      }, 10000);
    }
  }

  _createIdentifierAsContactInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e && e.detail && e.detail.contact && domainName) {
      let identifier = e.detail.contact;
      this.apiCreateHubSpotContact(domainName, { email: identifier.value }).then((data) => {
        if (data && data.new_hubspot_company_contact_token_map) {
          let tokenMap = this.companyContactTokenMap;
          for (const [key, value] of Object.entries(data.new_hubspot_company_contact_token_map)) {
            tokenMap[key] = value;
          }

          let message = `${this.integrationName} ${this.singularContact} created. New ${this.pluralContact.toLowerCase()} are not available through the ${this.integrationName} API for a few seconds. The contact section will update automatically shortly.`;
          this.showGenericToast({
            type: 'success',
            header: message,
            duration: 5000,
          });

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        // Refetch the company (and contacts) so that full list of contacts is displayed.
        // Contacts are not available through the hubspot API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchHubSpotDomain();
        }, 10000);
      });
    }
  }
}

customElements.define(StoreLeadsChromeHubSpotDetails.is, StoreLeadsChromeHubSpotDetails);