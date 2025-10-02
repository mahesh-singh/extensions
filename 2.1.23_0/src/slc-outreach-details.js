// @ts-nocheck
import { LitElement, html, css } from 'lit';
import { sharedStyles } from './utils/shared-styles.js';

import "@vaadin/button";

import { gray200, gray300, gray600, gray800 } from './utils/colors.js';
import { APIFetcherMixin } from './utils/api-fetcher-mixin.js';
import { BaseElement } from './utils/base-mixin.js';
import { StateMixin } from './utils/state-mixin.js';

const storageKeyOutreachAccountFieldsToShow = 'outafts';
const storageKeyOutreachContactFieldsToShow = 'outconfts';
const storageKeyOutreachShowContacts = 'outsc';

export class StoreLeadsChromeOutreachDetails extends StateMixin(APIFetcherMixin(BaseElement)) {
  static get properties() {
    return {
      account: { type: Object },
      domain: { type: Object },
      host: { type: String },
      integration: { type: Object },
      integrationMeta: { type: Object },
      hasIntegration: { type: Boolean },
      loading: { type: Boolean },
      outreachAccountFields: { type: Array },
      outreachAccountFieldsToShow: { type: Object },
      //outreachContacts: { type: Array },
      //outreachContactFields: { type: Array },
      //outreachContactFieldsToShow: { type: Object },
      //showContacts: { type: Boolean },
      showSettings: { type: Boolean },
    }
  }

  constructor() {
    super();

    /** @type {object} */
    this.account = {};
    /** @type {object} */
    this.domain = {};
    /** @type {string} */
    this.host = '';
    /** @type {boolean} */
    this.hasIntegration = false;
    /** @type {object} */
    this.integration = {};
    /** @type {object} */
    this.integrationMeta = {};
    /** @type {boolean} */
    this.loading = true;
    /** @type {array} */
    this.outreachAccountFields = [
      { value: "description" },
      { value: "domain" },
      { value: "externalSource" },
      { value: "followers" },
      { value: "industry" },
      { value: "linkedInEmployees" },
      { value: "linkedInUrl" },
      { value: "locality" },
      { value: "name" },
      { value: "naturalName" },
      { value: "numberOfEmployees" },
      { value: "tags" },
      { value: "websiteUrl" },

      { value: "custom1" },
      { value: "custom2" },
      { value: "custom3" },
      { value: "custom4" },
      { value: "custom5" },
      { value: "custom7" },
      { value: "custom8" },
      { value: "custom9" },
      { value: "custom10" },
      { value: "custom11" },
      { value: "custom12" },
      { value: "custom13" },
      { value: "custom14" },
      { value: "custom15" },
      { value: "custom17" },
      { value: "custom18" },
      { value: "custom19" },
      { value: "custom20" },
      { value: "custom21" },
      { value: "custom22" },
      { value: "custom23" },
      { value: "custom24" },
      { value: "custom25" },
      { value: "custom27" },
      { value: "custom28" },
      { value: "custom29" },
      { value: "custom30" },
      { value: "custom31" },
      { value: "custom32" },
      { value: "custom33" },
      { value: "custom34" },
      { value: "custom35" },
      { value: "custom37" },
      { value: "custom38" },
      { value: "custom39" },
      { value: "custom40" },
      { value: "custom41" },
      { value: "custom42" },
      { value: "custom43" },
      { value: "custom44" },
      { value: "custom45" },
      { value: "custom47" },
      { value: "custom48" },
      { value: "custom49" },
    ];
    /** @type {object} */
    this.outreachAccountFieldsToShow = {
      'Account.name': {
        label: 'Name',
        full_name: 'Account.name',
      },
      'Account.domain': {
        label: 'Domain',
        full_name: 'Account.domain',
      },
    };
    /** @type {array} */
    //this.outreachContacts = [];
    /** @type {array} */
    //this.outreachContactFields = [];
    /** @type {object} */
    /*
    this.outreachContactFieldsToShow = {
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
    */
    /** @type {boolean} */
    //this.showContacts = false;
    /** @type {boolean} */
    this.showSettings = false;
  }

  // https://lit-element.polymer-project.org/guide/lifecycle#firstupdated
  // Called after the element’s DOM has been updated the first time, immediately before updated is called.
  firstUpdated() {
    // Restore the list of Outreach fields to show (accounts and contacts).
    chrome.storage.sync.get(storageKeyOutreachAccountFieldsToShow, (result) => {
      let fieldMap = result[storageKeyOutreachAccountFieldsToShow];
      if (fieldMap && Object.keys(fieldMap).length) {
        this.outreachAccountFieldsToShow = fieldMap;
      }

      /*
      chrome.storage.sync.get(storageKeyOutreachContactFieldsToShow, (result) => {
        let fieldMap = result[storageKeyOutreachContactFieldsToShow];
        if (fieldMap && Object.keys(fieldMap).length) {
          this.outreachContactFieldsToShow = fieldMap;
        }

        requestIdleCallback(() => {
          this._fetchOutreachDomain();
        }, { timeout: 2000 });
      });
      */

      requestIdleCallback(() => {
        this._fetchOutreachDomain();
      }, { timeout: 2000 });
    });

    // Restore show/hide contacts state.
    /*
    chrome.storage.sync.get(storageKeyOutreachShowContacts, (result) => {
      this.showContacts = !!result[storageKeyOutreachShowContacts];
    });
    */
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

    if (this.integrations !== state.integrations) {
      this.integrations = state.integrations;
    }

    if (this.loading !== state.loading) {
      this.loading = state.loading;
    }
  }

  updated(changedProperties) {
    changedProperties.forEach((oldValue, propName) => {
      switch (propName) {
        case 'integration':
          this.hasIntegration = this.integration && Object.keys(this.integration).length !== 0;
          break;
      }
    });
  }

  render() {
    return html`
      ${this.hasIntegration ?
        html`
          <div class="integration">
            <div class="header">
              <div class="text">
                Connected to Outreach instance "${this.outreachConnectedInstance}"

                ${this.outreachAccountDescription && this.outreachAccountDescription.length ? html`
                  as ${this.outreachAccountDescription}
                ` : null}
              </div>

              <div>
                <sl-icon name="gear" class="cpoint" @click="${this._toggleSettings}"></sl-icon>
              </div>
            </div>

            ${this.showSettings ?
              html`
                <div class="settings">
                  <div class="header">Outreach Settings</div>
                    ${this.outreachAccountFields && this.outreachAccountFields.length ?
                      html`
                        <p class="mb05">Select account fields to display.</p>

                        <div class="checkboxes">
                          ${this.outreachAccountFields.map(field =>
                            html`
                              <sl-checkbox ?checked="${this._showOutreachAccountField(field)}" @sl-change="${(e) => { this._onShowAccountFieldChange(e, field) }}">${field.label}</sl-checkbox>
                            `
                          )}
                        </div>
                      ` : html`
                        <p>No Outreach account fields to display.</p>
                      `
                    }
                  </div>
                </div>
              `
              : this.outreachAccount && Object.keys(this.outreachAccount).length ?
                html`
                  <sl-details summary="Account" open>
                    <table>
                      ${Object.keys(this.outreachAccountFieldsToShow).map(key => {
                        let fieldDef = this.outreachAccountFieldsToShow[key];
                        return html`
                          <tr>
                            <td class="name">${fieldDef.label}</td>
                            <td class="value">
                              ${fieldDef.full_name === 'Account.name' ? html`
                                <a href="${this.outreachAccountURL}" target="_blank">${this.outreachAccount[fieldDef.full_name]}</a>
                              ` : html`
                                ${this.outreachAccount[fieldDef.full_name]}
                              `}
                            </td>
                          </tr>`
                      })}
                    </table>
                  </sl-details>
                ` : html`
                  ${this.domain && this.domain.name && this.domain.name.length ?
                    html`
                      <p>This store does not exist in your Outreach instance.</p>
                      <vaadin-button theme="primary" @click="${this._createOutreachAccount}">Create Account in Outreach</vaadin-button>
                      `
                    : html`
                      <p>This domain does not exist in your Outreach instance.</p>
                    `
                  }
                `
            }
          </div>
        ` : this.loading ? `` : html`
          <p>This account is not connected to Outreach.</p>
        `
      }
    `;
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
          margin-bottom: 1em;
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

        table .name {
          text-align: right;
        }

        table .value {
          padding-left: 0.75em;
          text-align: left;
        }

        table tr:not(:last-of-type) td {
          padding-bottom: 0.5em;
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

        sl-details::part(header) {
          background-color: ${gray200};
        }

        .gray600 {
          color: ${gray600};
        }
      `,
    ];
  }

  _fetchOutreachDomain() {
    if (this.host && this.host.length) {
      let params = {
        account_fields: Object.keys(this.outreachAccountFieldsToShow) || [],
      };

      for (let i = 0; i < params.account_fields.length; i++) {
        params.account_fields[i] = params.account_fields[i].replace(/^Account./, '')
      }

      let host = this.domain && this.domain.name && this.domain.name.length ? this.domain.name : this.host;
      this.apiFetchOutreachAccount(host, params).then((data) => {
        this.integration = data.integration;
        this.integrationMeta = JSON.parse(this.integration.meta || '{}');
        this.outreachConnectedInstance = this.integrationMeta.oname;
        this.outreachConnectedID = this.integrationMeta.oid;
        this.outreachAccountDescription = this.integrationMeta.cad;

        // Use per-user Outreach connection info (if available), otherwise use the
        // connected info from the integration.
        if (this.integrationMeta.puad && this.integrationMeta.puad.length) {
          this.outreachConnectedName = this.integrationMeta.puad;
        } else {
          this.outreachConnectedName = this.integrationMeta.cad;
        }

        if (this.integrationMeta.olabels && Object.keys(this.integrationMeta.olabels).length) {
          for (const [key, value] of Object.entries(this.integrationMeta.olabels)) {
            let k = 'custom' + key.replace(/^account/, '')
            this.outreachAccountFields.forEach(f => {
              if (f.value === k) {
                f.label = value;
              }
            })
          }
        }

        // Set label on all account fields to show.
        this.outreachAccountFields.forEach(f => {
          if (!f.label || !f.label.length) {
            f.label = f.value;
          }
        });

        this.outreachAccountURL = data.outreach_account_url;

        if (data.outreach_account) {
          for (const [k, v] of Object.entries(data.outreach_account)) {
            switch (k) {
              case 'properties':
                if (typeof v === 'object') {
                  for (const [k2, v2] of Object.entries(v)) {
                    if (k2 !== 'id') {
                      data.outreach_account['Account.' + k2] = v2;
                    }
                  }
                }

                break;
              default:
                data.outreach_account['Account.' + k] = v;
                delete data.outreach_account[k];
                break;
            }
          };

          this.outreachAccount = data.outreach_account;
        } else {
          this.outreachAccount = {};
        }

        /*
        if (data.outreach_contacts && data.outreach_contacts.length) {
          data.outreach_contacts.forEach(contact => {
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

          this.outreachContacts = data.outreach_contacts;
        } else {
          this.outreachContacts = [];
        }
        */
      });
    }
  }

  _toggleSettings() {
    this.showSettings = !this.showSettings;
  }

  _createOutreachAccount() {
    this.apiCreateOutreachAccount(this.domain.name).then((data) => {
      if (data && data.error) {
        throw new Error(data.error);
      } else if (data.outreach_account_url && data.outreach_account_url.length) {
        this._fetchOutreachDomain();

        this.showGenericToast({
          type: 'success',
          header: 'Outreach account created.',
        });
      } else {
        throw new Error("_createOutreachAccount returned unknown value: " + JSON.stringify(data));
      }
    });
  }

  _onShowAccountFieldChange(e, field) {
    let shouldFetch = false;
    let key = 'Account.' + field.value;
    if (e.composedPath()[0].checked) {
      this.outreachAccountFieldsToShow[key] = {
        label: field.label,
        full_name: 'Account.' + field.value,
      };

      shouldFetch = true;
    } else {
      delete this.outreachAccountFieldsToShow[key];
    }

    // Store the list of selected fields to show in chrome.storage.sync.
    this.writeToChromeSyncStorage(storageKeyOutreachAccountFieldsToShow, this.outreachAccountFieldsToShow);

    // Refetch the current domain so that we can show the full list of checked fields.
    if (shouldFetch) {
      this._fetchOutreachDomain();
    }
  }

  _showOutreachAccountField(field) {
    let key = 'Account.' + field.value;
    let fieldDef = this.outreachAccountFieldsToShow[key];
    return fieldDef && Object.keys(fieldDef).length > 0;
  }

  _onShowContactFieldChange(e, field) {
    let shouldFetch = false;
    if (e.composedPath()[0].checked) {
      this.outreachContactFieldsToShow[field.full_name] = {
        label: field.label,
        full_name: field.full_name,
      };

      shouldFetch = true;
    } else {
      delete this.outreachContactFieldsToShow[field.full_name];
    }

    // Store the list of selected fields to show in chrome.storage.sync.
    this.writeToChromeSyncStorage(storageKeyOutreachContactFieldsToShow, this.outreachContactFieldsToShow);

    // Refetch the current domain so that we can show the full list of checked fields.
    if (shouldFetch) {
      this._fetchOutreachDomain();
    }
  }

  _showOutreachContactField(field) {
    let key = 'Contact.' + field.value;
    let fieldDef = this.outreachContactFieldsToShow[key];
    return fieldDef && Object.keys(fieldDef).length > 0;
  }

  _onHideContacts() {
    this.writeToChromeSyncStorage(storageKeyOutreachShowContacts, false);
    this.showContacts = false;
  }

  _onShowContacts() {
    this.writeToChromeSyncStorage(storageKeyOutreachShowContacts, true);
    this.showContacts = true;
  }
}

customElements.define('slc-outreach-details', StoreLeadsChromeOutreachDetails);
