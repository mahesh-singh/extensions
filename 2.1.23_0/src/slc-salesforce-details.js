import { LitElement, html, css } from 'lit';
import { sharedStyles } from './utils/shared-styles';

import { gray200, gray300, gray800 } from './utils/colors.js';
import { BaseElement } from './utils/base-mixin.js';
import { APIFetcherMixin } from './utils/api-fetcher-mixin.js';
import { StateMixin } from './utils/state-mixin.js';

import './apollo-contact-list';
import './cognism-contact-list';
import './contactout-contact-list';
import './store-leads-contact-list';
import './icons';

import '@vaadin/button';
import '@vaadin/checkbox';
import '@vaadin/details';
import '@vaadin/grid';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/select';
import '@vaadin/text-field';
import '@vaadin/text-area';
import { columnBodyRenderer } from '@vaadin/grid/lit.js';
import { formHelpers } from './utils/form-helpers';

const storageKeySalesforceAccountFieldsToShow = 'sfafts';
const storageKeySalesforceAccountFieldsToShowOnCreate = 'sfaftsoc';
const storageKeySalesforceContactFieldsToShow = 'sfcfts';
const storageKeySalesforceLeadFieldsToShow = 'sflfts';
const storageKeySalesforceShowContacts = 'sfsc';
const storageKeySalesforceShowLeads = 'sfsl';

let accountParentField = {
  name: 'Parent Name',
  full_name: 'Account.Parent.Name',
  label: 'Parent Name',
};

export class StoreLeadsChromeSalesforceDetails extends StateMixin(APIFetcherMixin(BaseElement)) {
  static get is() {
    return 'slc-salesforce-details';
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

        .rgrid2 {
          display: grid;
          grid-auto-flow: row;
          grid-template-columns: repeat(2, 1fr);
        }

        .rgrid2 .cell {
          overflow-wrap: anywhere;
        }

        @media (max-width: 420px) {
          .rgrid2 {
            grid-template-columns: repeat(1, 1fr);
          }
        }

        .shaded {
          padding: 0 1em;
          background-color: ${gray200};
          border-radius: 5px;
        }

        .contact:not(:last-of-type), .lead:not(:last-of-type) {
          border-bottom: 1px solid ${gray300};
          margin-bottom: 1em;
          padding-bottom: 1em;
        }

        sl-details::part(header) {
          background-color: ${gray200};
        }

        form .grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          grid-column-gap: 1em;
        }

        sl-details:not(:first-of-type) {
          margin-top: 0.5em;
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
              Connected to Salesforce org id ${this.salesforceConnectedID}

              ${this.salesforceAccountDescription && this.salesforceAccountDescription.length ? html`
                as ${this.salesforceAccountDescription}
              ` : null}
            </div>
          </div>

          ${this.showCompanySettings ? html`
            <div class="settings">
              <div class="row jcsb w100p pb1">
                <div class="header">Account Settings</div>

                <vaadin-button theme="icon small" @click="${(e) => this.showCompanySettings = false}">
                  <vaadin-icon icon="vaadin:close-small" slot="prefix"></vaadin-icon>
                </vaadin-button>
              </div>

              <sl-details summary="Account Fields on Display" open>
                ${this.salesforceAccountFields && this.salesforceAccountFields.length ? html`
                  <p class="mb05">Select fields to show when looking at an existing Salesforce Account.</p>

                  <div class="rgrid2 mt05">
                    ${this.salesforceAccountFields.map(field => html`
                      ${field.name === 'ParentId' ? html`
                        <div class="cell">
                          <sl-checkbox ?checked="${this._showSalesforceAccountField(accountParentField)}" @sl-change="${(e) => { this._onShowAccountFieldChange(e, accountParentField) }}">${accountParentField.label}</sl-checkbox>
                        </div>
                      ` : null}

                      <div class="cell">
                        <sl-checkbox ?checked="${this._showSalesforceAccountField(field)}" @sl-change="${(e) => { this._onShowAccountFieldChange(e, field) }}">${field.label}</sl-checkbox>
                      </div>
                    `)}
                  </div>
                ` : html`
                  <p>No Salesforce account fields.</p>
                `}
              </sl-details>

              <sl-details summary="Account Fields on Create" open>
                ${this.salesforceAccountFields && this.salesforceAccountFields.length ? html`
                  <p class="mb05">Select fields to show when creating a new Salesforce Account.</p>

                  <div class="rgrid2 mt05">
                    ${this.salesforceAccountFields.map(field => html`
                      <div class="cell">
                        <sl-checkbox ?checked="${this._showSalesforceAccountFieldOnCreate(field)}" @sl-change="${(e) => { this._onShowAccountFieldOnCreateChange(e, field) }}">${field.label}</sl-checkbox>
                      </div>
                    `)}
                  </div>
                ` : html`
                  <p>No Salesforce account fields.</p>
                `}
              </sl-details>
            ` : this.showContactSettings ? html`
              <div class="settings">
                <div class="row jcsb w100p pb1">
                  <div class="header">Contact Settings</div>

                  <vaadin-button theme="icon small" @click="${(e) => this.showContactSettings = false}">
                    <vaadin-icon icon="vaadin:close-small" slot="prefix"></vaadin-icon>
                  </vaadin-button>
                </div>

                <sl-details summary="Contact Fields on Display" open>
                  ${this.salesforceContactFields && this.salesforceContactFields.length ? html`
                    <p class="mb05">Select fields to show when looking at an existing Salesforce Contact.</p>

                    <div class="rgrid2 mt05">
                      ${this.salesforceContactFields.map(field => html`
                        <div class="cell">
                          <sl-checkbox ?checked="${this._showSalesforceContactField(field)}" @sl-change="${(e) => { this._onShowContactFieldChange(e, field) }}">${field.label}</sl-checkbox>
                        </div>
                      `)}
                    </div>
                  ` : html`
                    <p>No Salesforce contact fields.</p>
                  `}
                </sl-details>
              </div>
            ` : this.showLeadSettings ? html`
              <div class="settings">
                <div class="row jcsb w100p pb1">
                  <div class="header">Lead Settings</div>

                  <vaadin-button theme="icon small" @click="${(e) => this.showLeadSettings = false}">
                    <vaadin-icon icon="vaadin:close-small" slot="prefix"></vaadin-icon>
                  </vaadin-button>
                </div>

                <sl-details summary="Lead Fields on Display" open>
                  ${this.salesforceLeadFields && this.salesforceLeadFields.length ? html`
                    <p class="mb05">Select fields to show when looking at an existing Salesforce Lead.</p>

                    <div class="rgrid2 mt05">
                      ${this.salesforceLeadFields.map(field => html`
                        <div class="cell">
                          <sl-checkbox ?checked="${this._showSalesforceLeadField(field)}" @sl-change="${(e) => { this._onShowLeadFieldChange(e, field) }}">${field.label}</sl-checkbox>
                        </div>
                      `)}
                    </div>
                  ` : html`
                    <p>No Salesforce lead fields.</p>
                  `}
                </sl-details>

                <sl-details summary="Lead Fields on Create" open>
                  ${this.salesforceLeadFields && this.salesforceLeadFields.length ? html`
                    <p class="mb05">Select fields to show when creating a new Salesforce Lead.</p>

                    <div class="rgrid2 mt05">
                      ${this.salesforceLeadFields.map(field => html`
                        <div class="cell">
                          <sl-checkbox ?checked="${this._showSalesforceLeadFieldOnCreate(field)}" @sl-change="${(e) => { this._onShowLeadFieldOnCreateChange(e, field) }}">${field.label}</sl-checkbox>
                        </div>
                      `)}
                    </div>
                  ` : html`
                    <p>No Salesforce lead fields.</p>
                  `}
                </sl-details>
                </div>
            </div>
          ` : this.salesforceAccount && Object.keys(this.salesforceAccount).length ? html`
            <sl-details open>
              <div slot="summary" class="w100p">
                <div class="row jcsb">
                  <div>Account</div>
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

              <vaadin-grid .items="${Object.keys(this.salesforceAccountFieldsToShow)}" all-rows-visible theme="compact no-border no-row-borders">
                <vaadin-grid-column
                  header="Field"
                  flex-grow="1"
                  resizable
                  ${columnBodyRenderer((key) => {
                      // Retrieve the field definition.
                      let fieldDef = this.salesforceAccountFieldsToShow[key];
                      let trimmedFieldName = key.replace("Account.", "");
                      let label;

                      // Determine the label to show for the field (complex since it needs to support legacy object attribute names
                      // that may be stored in chrome storage).
                      if (fieldDef.label && fieldDef.label.length) {
                        label = fieldDef.label;
                      } else if (this.accountFieldLabels[trimmedFieldName] && this.accountFieldLabels[trimmedFieldName]) {
                        label = this.accountFieldLabels[trimmedFieldName];
                      } else {
                        label = fieldDef.name;
                      }

                      return html`${label}`;
                    }, [])}
                ></vaadin-grid-column>

                <vaadin-grid-column
                  header="Value"
                  flex-grow="2"
                  resizable
                  ${columnBodyRenderer((key) => {
                    let fieldDef = this.salesforceAccountFieldsToShow[key];
                    return html`${fieldDef.full_name === 'Account.Parent.Name' ? html`
                      ${this.salesforceAccount && this.salesforceAccount['Account.Parent'] ? this.salesforceAccount['Account.Parent'][fieldDef.full_name.replace('Account.Parent.', '')]: null}
                    ` : fieldDef.full_name === 'Account.Name' ? html`
                      <a href="${this.salesforceAccountURL}" target="_blank">${this.salesforceAccount[fieldDef.full_name]}</a>
                    ` : fieldDef.full_name === 'Account.Id' ? html`
                      <a href="${this.salesforceAccountURL}" target="_blank">${this.salesforceAccount[fieldDef.full_name]}</a>
                    ` : html`
                      ${this.salesforceAccount[fieldDef.full_name]}
                    `}`;
                  }, [])}
                ></vaadin-grid-column>
              </vaadin-grid>
            </sl-details>

            ${!this.hideSalesforceContacts ? html`
              <sl-details .open="${this.showContacts}" class="mt05" @sl-hide="${this._onHideContacts}" @sl-show="${this._onShowContacts}">
                <div slot="summary" class="w100p">
                  <div class="row jcsb">
                    <div>
                      Contacts
                      ${this.salesforceContacts.length ? html`
                        (${this.salesforceContacts.length})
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

                ${this.salesforceContacts && this.salesforceContacts.length ? html`
                  <vaadin-grid .items="${this.salesforceContacts}" all-rows-visible column-reordering-allowed theme="compact no-border no-row-borders">
                    ${Object.entries(this.salesforceContactFieldsToShow).map(entry => {
                      let key = entry[0];
                      let fieldDef = entry[1];
                      let trimmedFieldName = key.replace("Contact.", "");
                      let label;

                      // Determine the label to show for the field (complex since it needs to support legacy object attribute names
                      // that may be stored in chrome storage).
                      if (fieldDef.label && fieldDef.label.length) {
                        label = fieldDef.label;
                      } else if (this.contactFieldLabels[trimmedFieldName] && this.contactFieldLabels[trimmedFieldName]) {
                        label = this.contactFieldLabels[trimmedFieldName];
                      } else {
                        label = fieldDef.name;
                      }

                      return html`
                      <vaadin-grid-column
                        header="${label}"
                        flex-grow="1"
                        resizable
                        ${columnBodyRenderer((contact) => html`${fieldDef.full_name === 'Contact.Name' ? html`
                            <a href="${contact['Contact.salesforce_contact_url']}" target="_blank">${contact[fieldDef.full_name]}</a>
                          ` : fieldDef.full_name === 'Contact.Email' ? html`
                            <a href="${contact['Contact.salesforce_contact_url']}" target="_blank">${contact[fieldDef.full_name]}</a>
                          ` : fieldDef.full_name === 'Contact.Id' ? html`
                            <a href="${contact['Contact.salesforce_contact_url']}" target="_blank">${contact[fieldDef.full_name]}</a>
                          ` : html`
                            ${contact[fieldDef.full_name]}
                          `}
                        `, [])}
                      ></vaadin-grid-column>
                    `})}
                  </vaadin-grid>
                ` : html`<p class="mb0">No contacts</p>`}
              </sl-details>
            ` : null}

            ${!this.hideSalesforceLeads ? html`
              <sl-details .open="${this.showLeads}" class="mt05" @sl-hide="${this._onHideLeads}" @sl-show="${this._onShowLeads}">
                <div slot="summary" class="w100p">
                  <div class="row jcsb">
                    <div>
                      Leads
                      ${this.salesforceLeads.length ? html`
                        (${this.salesforceLeads.length})
                      ` : null}
                    </div>

                    <div class="mr1">
                      <vaadin-button theme="icon small" @click="${(e) => {
                          e.stopImmediatePropagation();
                          this.showLeadSettings = true;
                        }}" class="mt0 mb0 p0">
                        <vaadin-icon icon="dashboard:view-column" slot="prefix"></vaadin-icon>
                      </vaadin-button>
                    </div>
                  </div>
                </div>

                ${this.salesforceLeads && this.salesforceLeads.length ? html`
                  <vaadin-grid .items="${this.salesforceLeads}" all-rows-visible column-reordering-allowed theme="compact no-border no-row-borders">
                    ${Object.entries(this.salesforceLeadFieldsToShow).map(entry => {
                      let key = entry[0];
                      let fieldDef = entry[1];

                      let trimmedFieldName = key.replace("Lead.", "");
                      let label;

                      // Determine the label to show for the field (complex since it needs to support legacy object attribute names
                      // that may be stored in chrome storage).
                      if (fieldDef.label && fieldDef.label.length) {
                        label = fieldDef.label;
                      } else if (this.leadFieldLabels[trimmedFieldName] && this.leadFieldLabels[trimmedFieldName]) {
                        label = this.leadFieldLabels[trimmedFieldName];
                      } else {
                        label = fieldDef.name;
                      }

                      return html`
                      <vaadin-grid-column
                        header="${label}"
                        flex-grow="1"
                        resizable
                        ${columnBodyRenderer((lead) => html`${fieldDef.full_name === 'Lead.Name' ? html`
                            <a href="${lead['Lead.salesforce_lead_url']}" target="_blank">${lead[fieldDef.full_name]}</a>
                          ` : fieldDef.full_name === 'Lead.Email' ? html`
                            <a href="${lead['Lead.salesforce_lead_url']}" target="_blank">${lead[fieldDef.full_name]}</a>
                          ` : fieldDef.full_name === 'Lead.Id' ? html`
                            <a href="${lead['Lead.salesforce_lead_url']}" target="_blank">${lead[fieldDef.full_name]}</a>
                          ` : html`
                            ${lead[fieldDef.full_name]}
                          `}
                        `, [])}
                      ></vaadin-grid-column>
                    `})}
                  </vaadin-grid>
                ` : html`<p class="mb0">No leads</p>`
                }
              </sl-details>
            ` : null}

            ${this.host && this.enabledIntegrations['apollo'] ? html`
              <div class="shaded mt05">
                <apollo-contact-list
                  .companyExists="${!!this.salesforceAccount}"
                  .integrationName="${this.integrationName}"
                  @create-apollo-lead="${this._createApolloLeadInCRM}"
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
                    .companyExists="${!!this.salesforceAccount}"
                    .integrationName="${this.integrationName}"
                    .showHeader="${false}"
                    .isOpen="${this.isContactOutListOpened}"
                    @create-contactout-lead="${this._createContactOutLeadInCRM}"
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
                    .companyExists="${!!this.salesforceAccount}"
                    .integrationName="${this.integrationName}"
                    .showHeader="${false}"
                    .isOpen="${this.isCognismListOpened}"
                    .crmActionInProgress="${this.crmActionInProgress}"
                    @create-cognism-lead="${this._createCognismLeadInCRM}"
                    @create-cognism-contact="${this._createCognismContactInCRM}">
                  </cognism-contact-list>
                </vaadin-details>
              </div>
            ` : null}

            <div class="shaded mt05">
              <store-leads-contact-list
                .companyExists="${!!this.salesforceAccount}"
                .integrationName="${this.integrationName}"
                .availableEmailIdentifiers="${this.availableEmailIdentifiers}"
                @create-store-leads-lead="${this._createIdentifierAsLeadInCRM}"
                @create-store-leads-contact="${this._createIdentifierAsContactInCRM}">
              </store-leads-contact-list>
            </div>
          ` : html`
            <div class="flex row jcsb fw">
              <div>This store does not exist in your Salesforce instance.</div>

              <div>
                <vaadin-button theme="icon small" @click="${(e) => this.showCompanySettings = true}" class="mt0 mb0 p0">
                  <vaadin-icon icon="dashboard:view-column" slot="prefix"></vaadin-icon>
                </vaadin-button>
              </div>
            </div>

            ${!this.hasManualAccountCreationEnabled('salesforce', this.integrations) ? html`
              <p class="mt1">
                Manual creation of Salesforce accounts has been disabled by your Store Leads administrator.
              </p>
            ` : this.newAccountFields.length ? html`
              <form>
                <div class="grid">
                  ${this.newAccountFields.map(field => {
                    let value = '';

                    switch (field.type) {
                      case 'url':
                        value = field.name === 'Website' ? this.host : '';

                        return html`<vaadin-text-field
                          name="${field.name}"
                          type="text"
                          label="${field.label}"
                          value="${value}"
                          ?required="${!field.nillable}">
                        </vaadin-text-field>`
                      case 'textarea':
                        if (field.name === 'Description') {
                          if (this.domain && this.domain.description && this.domain.description.length) {
                            value = this.domain.description;
                          }
                        }

                        return html`<vaadin-text-area
                          name="${field.name}"
                          type="text"
                          label="${field.label}"
                          value="${value}"
                          ?required="${!field.nillable}">
                        </vaadin-text-area>`
                      case 'picklist':
                        let activeValues = this.activeValuesForPicklistField(field);
                        let defaultValue = activeValues.find(f => f.defaultValue);
                        if (defaultValue) {
                          value = defaultValue ? defaultValue.value : '';
                        }

                        return activeValues.length ? html`<vaadin-select
                          label="${field.label}"
                          name="${field.name}"
                          value="${value}"
                          .items="${activeValues}"
                          @change="${(e) => {
                            // If this is a controlling field, then update the possible values in the dependent fields.
                            if (this.controllerFieldValues.hasOwnProperty(field.name)) {
                              let el = this.shadowRoot.querySelector(`vaadin-select[name=${field.name}]`);
                              if (el?.value) {
                                let o = {};
                                o[field.name] = el.value;
                                this.selectedControlFieldValues = Object.assign(this.selectedControlFieldValues, o);
                                // Re-render the form so that the updated value on the controller changes the list of activeValues for the dependent fields;
                                this.requestUpdate();
                              }
                            }
                          }}"
                          ?required="${!field.nillable}">
                        </vaadin-select>` : html``;
                      default:
                        if (field.name === 'Name') {
                          value = this.host;
                          if (this.domain && this.domain.merchant_name && this.domain.merchant_name.length) {
                            value = this.domain.merchant_name;
                          }
                        }

                        return html`<vaadin-text-field
                          name="${field.name}"
                          type="text"
                          label="${field.label}"
                          value="${value}"
                          ?required="${!field.nillable}">
                        </vaadin-text-field>`
                    }
                  })}
                </div>

                <vaadin-button class="mt1" theme="primary" @click="${this._createSalesforceAccountManual}">Create Account in Salesforce</vaadin-button>
              </form>
            ` : html`
              <vaadin-button theme="primary" @click="${this._createSalesforceAccount}">Create Account in Salesforce</vaadin-button>
            `}

            ${!this.hideSalesforceLeads && this.salesforceLeads?.length ? html`
              <sl-details .open="${this.showLeads}" class="mt05" @sl-hide="${this._onHideLeads}" @sl-show="${this._onShowLeads}">
                <div slot="summary" class="w100p">
                  <div class="row jcsb">
                    <div>Leads</div>
                    <div class="mr1">${this.salesforceLeads.length}</div>
                  </div>
                </div>

                ${this.salesforceLeads.map(lead => html`
                  <div class="lead">
                    ${Object.keys(this.salesforceLeadFieldsToShow).map(key => {
                      let fieldDef = this.salesforceLeadFieldsToShow[key];
                      return html`
                        <div class="row">
                          <div class="name">${fieldDef.name}</div>
                          <div class="value">
                            ${lead[fieldDef.full_name]}
                          </div>
                        </div>`
                    })}
                  </div>`
                )}
              </sl-details>
            ` : null}
          `}
        </div>
      ` : this.loading ? `` : html`
        <p>This account is not connected to Salesforce.</p>
      `}
    `;
  }

  static get properties() {
    return {
      account: { type: Object },
      availableEmailIdentifiers: { type: Array },
      crmActionInProgress: { type: Boolean },
      controllerFieldValues : { type: Object },
      companyContactTokenMap: { type: Object },
      domain: { type: Object },
      enabledIntegrations: { type: Object },
      host: { type: String },
      hideSalesforceContacts : { type: Boolean },
      hideSalesforceLeads : { type: Boolean },
      integration: { type: Object },
      integrationName: { type: String },
      integrations: { type: Array },
      integrationMeta: { type: Object },
      isCognismListOpened: { type: Boolean },
      hasIntegration: { type: Boolean },
      loading: { type: Boolean },
      newAccountFields: { type: Array },
      newLeadFields: { type: Array },
      salesforceAccountFields: { type: Array },
      salesforceAccountFieldsToShow: { type: Object },
      salesforceAccountFieldsToShowOnCreate: { type: Object },
      salesforceContacts: { type: Array },
      salesforceContactFields: { type: Array },
      salesforceContactFieldsToShow: { type: Object },
      salesforceLeads: { type: Array },
      salesforceLeadFields: { type: Array },
      salesforceLeadFieldsToShow: { type: Object },
      salesforceLeadFieldsToShowOnCreate: { type: Object },
      selectedControlFieldValues: { type: Object },
      showContacts: { type: Boolean },
      showLeads: { type: Boolean },
      showCompanySettings: { type: Boolean },
      showContactSettings: { type: Boolean },
      showLeadSettings: { type: Boolean },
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
    this.controllerFieldValues = {};
    /** @type {object} */
    this.selectedControlFieldValues = {};
    /** @type {object} */
    this.companyContactTokenMap = {};
    /** @type {boolean} */
    this.crmActionInProgress = false;
    /** @type {object} */
    this.domain = {};
    /** @type {object} */
    this.enabledIntegrations = {};
    /** @type {boolean} */
    this.hideSalesforceContacts = false;
    /** @type {boolean} */
    this.hideSalesforceLeads = false;
    /** @type {string} */
    this.integrationName = 'Salesforce';
    /** @type {array} */
    this.integrations = [];
    /** @type {boolean} */
    this.isCognismListOpened = false;
    /** @type {object} */
    this.enabledIntegrations = {};
    /** @type {string} */
    this.host = '';
    /** @type {string} */
    this.tld1 = '';
    /** @type {boolean} */
    this.hasIntegration = false;
    /** @type {object} */
    this.integration = {};
    /** @type {object} */
    this.integrationMeta = {};
    /** @type {boolean} */
    this.loading = true;
    /** @type {array} */
    this.salesforceAccountFields = [];
    /** @type {object} */
    this.salesforceAccountFieldsToShow = {
      'Account.Name': {
        name: 'Name',
        full_name: 'Account.Name',
      },
      'Account.Website': {
        name: 'Website',
        full_name: 'Account.Website',
      },
    };
    /** @type {object} */
    this.salesforceAccountFieldsToShowOnCreate = {
      'Account.Name': {
        name: 'Name',
        full_name: 'Account.Name',
      },
      'Account.Website': {
        name: 'Website',
        full_name: 'Account.Website',
      },
      'Account.Type': {
        name: 'Type',
        full_name: 'Account.Type',
      },
    };
    /** @type {array} */
    this.salesforceContacts = [];
    /** @type {array} */
    this.salesforceContactFields = [];
    /** @type {object} */
    this.salesforceContactFieldsToShow = {
      'Contact.Name': {
        name: 'Name',
        full_name: 'Contact.Name',
      },
      'Contact.Email': {
        name: 'Email',
        full_name: 'Contact.Email',
      },
    };
    /** @type {array} */
    this.salesforceLeads = [];
    /** @type {array} */
    this.salesforceLeadFields = [];
    /** @type {object} */
    this.salesforceLeadFieldsToShow = {
      'Lead.Name': {
        name: 'Name',
        full_name: 'Lead.Name',
      },
      'Lead.Email': {
        name: 'Email',
        full_name: 'Lead.Email',
      },
    };
    /** @type {object} */
    this.salesforceLeadFieldsToShowOnCreate = {};
    /** @type {boolean} */
    this.showContacts = false;
    /** @type {boolean} */
    this.showLeads = false;

    /** @type {object} */
    this.accountFieldLabels = {};
    /** @type {object} */
    this.contactFieldLabels = {};
    /** @type {object} */
    this.leadFieldLabels = {};

    /** @type {array} */
    this.newAccountFields = [];
    /** @type {array} */
    this.newLeadFields = [];

    /** @type {string} */
    this.singularContact = 'Contact';
    /** @type {string} */
    this.singularLead = 'Lead';
  }

  // https://lit-element.polymer-project.org/guide/lifecycle#firstupdated
  // Called after the element’s DOM has been updated the first time, immediately before updated is called.
  firstUpdated() {
    // Restore the list of salesforce fields to show (accounts, contacts and leads).
    chrome.storage.sync.get(storageKeySalesforceAccountFieldsToShow, (result) => {
      let fieldMap = result[storageKeySalesforceAccountFieldsToShow];
      if (fieldMap && Object.keys(fieldMap).length) {
        this.salesforceAccountFieldsToShow = fieldMap;
      }

      chrome.storage.sync.get(storageKeySalesforceAccountFieldsToShowOnCreate, (result) => {
        let fieldMap = result[storageKeySalesforceAccountFieldsToShowOnCreate];
        if (fieldMap && Object.keys(fieldMap).length) {
          this.salesforceAccountFieldsToShowOnCreate = fieldMap;
        }

        chrome.storage.sync.get(storageKeySalesforceContactFieldsToShow, (result) => {
          let fieldMap = result[storageKeySalesforceContactFieldsToShow];
          if (fieldMap && Object.keys(fieldMap).length) {
            this.salesforceContactFieldsToShow = fieldMap;
          }

          chrome.storage.sync.get(storageKeySalesforceLeadFieldsToShow, (result) => {
            let fieldMap = result[storageKeySalesforceLeadFieldsToShow];
            if (fieldMap && Object.keys(fieldMap).length) {
              this.salesforceLeadFieldsToShow = fieldMap;
            }

            requestIdleCallback(() => {
              this._fetchSalesforceDomain();
            }, { timeout: 2000 });
          });
        });
      });
    });

    // Restore show/hide leads/contacts state.
    chrome.storage.sync.get(storageKeySalesforceShowContacts, (result) => {
      this.showContacts = !!result[storageKeySalesforceShowContacts];
    });

    chrome.storage.sync.get(storageKeySalesforceShowLeads, (result) => {
      this.showLeads = !!result[storageKeySalesforceShowLeads];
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
        case 'showContactSettings':
        case 'showLeadSettings':
          if (this.showCompanySettings || this.showContactSettings || this.showLeadSettings) {
            this.maybeFetchSalesforceDescribes();
          }
          break;
        case 'account':
          if (this.account) {
            if (this.account.sfdcfts) {
              this.salesforceAccountFieldsToShow = this.account.sfdcfts;
              this.writeToChromeSyncStorage(storageKeySalesforceAccountFieldsToShow, this.salesforceAccountFieldsToShow);
            }

            if (this.account.sfdcfoc) {
              this.salesforceAccountFieldsToShowOnCreate = this.account.sfdcfoc;
              this.writeToChromeSyncStorage(storageKeySalesforceAccountFieldsToShowOnCreate, this.salesforceAccountFieldsToShowOnCreate);
            }

            if (this.account.sfdccfts) {
              this.salesforceContactFieldsToShow = this.account.sfdccfts;
              this.writeToChromeSyncStorage(storageKeySalesforceContactFieldsToShow, this.salesforceContactFieldsToShow);
            }

            if (this.account.sfdclfts) {
              this.salesforceLeadFieldsToShow = this.account.sfdclfts;
              this.writeToChromeSyncStorage(storageKeySalesforceLeadFieldsToShow, this.salesforceLeadFieldsToShow);
            }

            if (this.account.sfdlfoc) {
              this.salesforceLeadFieldsToShowOnCreate = this.account.sfdlfoc;
            }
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

  async maybeFetchSalesforceDescribes() {
    let promises = [];

    if (this.salesforceAccountFields.length === 0) {
      promises.push(this.apiSalesforceDescribe('accounts').then((data) => {
        let fields = data.describe?.fields || [];
        fields.forEach(f => { f.full_name = 'Account.' + f.name });
        fields.push({ name: 'Owner Name', label: 'Owner Name', full_name: 'Owner.Name' });

        // Sort list of account fields by label.
        fields.sort((a, b) => (a.label > b.label) ? 1 : -1)

        this.salesforceAccountFields = fields;
      }));
    }

    if (!this.hideSalesforceContacts && this.salesforceContactFields.length === 0) {
      promises.push(this.apiSalesforceDescribe('contacts').then((data) => {
        let fields = data.describe?.fields || [];
        fields.forEach(f => { f.full_name = 'Contact.' + f.name });
        fields.push({ name: 'Owner Name', label: 'Owner Name', full_name: 'Owner.Name' });

        // Sort list of contact fields by label.
        fields.sort((a, b) => (a.label > b.label) ? 1 : -1)

        this.salesforceContactFields = fields;
      }));
    }

    if (!this.hideSalesforceLeads && this.salesforceLeadFields.length === 0) {
      promises.push(this.apiSalesforceDescribe('leads').then((data) => {
        let fields = data.describe?.fields || [];
        fields.forEach(f => { f.full_name = 'Lead.' + f.name });
        fields.push({ name: 'Owner Name', label: 'Owner Name', full_name: 'Owner.Name' });

        // Sort list of lead fields by label.
        fields.sort((a, b) => (a.label > b.label) ? 1 : -1)

        this.salesforceLeadFields = fields;
      }));
    }

    return Promise.all(promises);
  }

  _fetchSalesforceDomain() {
    if (this.host && this.host.length) {
      let params = {
        account_fields: Object.keys(this.salesforceAccountFieldsToShow) || [],
        contact_fields: Object.keys(this.salesforceContactFieldsToShow) || [],
        lead_fields: Object.keys(this.salesforceLeadFieldsToShow) || [],
      };

      let host = this._activeDomainName(this.domain, this.host);
      this.apiFetchSalesforceAccount(host, params).then((data) => {
        this.integration = data.integration;
        this.integrationMeta = JSON.parse(this.integration.meta || '{}');

        this.accountFieldLabels = this.integrationMeta.sfaflab || {};
        this.contactFieldLabels = this.integrationMeta.sfcflab || {};
        this.leadFieldLabels = this.integrationMeta.sflflab || {};

        this.salesforceConnectedID = this.integrationMeta.sforgid;
        this.salesforceAccountDescription = this.integrationMeta.cad;

        // Use per-user salesforce connection info (if available), otherwise use the
        // connected info from the integration.
        if (this.integrationMeta.puad && this.integrationMeta.puad.length) {
          this.salesforceAccountDescription = this.integrationMeta.puad;
        }

        this.salesforceAccountURL = data.salesforce_account_url;
        this.hideSalesforceContacts = !!data.hide_salesforce_contacts;
        this.hideSalesforceLeads = !!data.hide_salesforce_leads;

        if (data.salesforce_account) {
          for (const [k, v] of Object.entries(data.salesforce_account)) {
            switch (k) {
              case 'attributes':
                continue;
              case 'Owner':
                if (typeof v === 'object') {
                  for (const [k2, v2] of Object.entries(v)) {
                    if (k2 !== 'Id') {
                      data.salesforce_account['Owner.' + k2] = v2;
                    }
                  }
                }

                break;
              default:
                data.salesforce_account['Account.' + k] = v;
                delete data.salesforce_account[k];
                break;
            }
          };

          this.salesforceAccount = data.salesforce_account;
        } else {
          this.salesforceAccount = {};
        }
        this._updateNewAccountFieldsForCreationForm();

        if (data.salesforce_contacts && data.salesforce_contacts.records && data.salesforce_contacts.records.length) {
          data.salesforce_contacts.records.forEach(contact => {
            for (const [k, v] of Object.entries(contact)) {
              switch (k) {
                case 'attributes':
                  continue;
                case 'Owner':
                  if (typeof v === 'object') {
                    for (const [k2, v2] of Object.entries(v)) {
                      if (k2 !== 'Id') {
                        contact['Owner.' + k2] = v2;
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

          this.salesforceContacts = data.salesforce_contacts.records;
        } else {
          this.salesforceContacts = [];
        }

        if (data.salesforce_leads && data.salesforce_leads.records && data.salesforce_leads.records.length) {
          data.salesforce_leads.records.forEach(lead => {
            for (const [k, v] of Object.entries(lead)) {
              switch (k) {
                case 'attributes':
                  continue;
                case 'Owner':
                  if (typeof v === 'object') {
                    for (const [k2, v2] of Object.entries(v)) {
                      if (k2 !== 'Id') {
                        lead['Owner.' + k2] = v2;
                      }
                    }
                  }

                  break;
                default:
                  lead['Lead.' + k] = v;
                  delete lead[k];
                  break;
              }
            }
          });

          this.salesforceLeads = data.salesforce_leads.records;
        } else {
          this.salesforceLeads = [];
        }

        this._updateNewLeadFieldsForCreationForm();
      });
    }
  }

  _updateNewAccountFieldsForCreationForm() {
    return this.maybeFetchSalesforceDescribes().then(() => {
      let requiredFields = this.integrationMeta.dcfoc || [];

      this.selectedControlFieldValues = {};

      // Determine if there are any field dependencies.
      let dependentFields = {};
      let controllerNames = {};
      let fieldNameToFieldMap = {};
      this.salesforceAccountFields.map(field => {
        fieldNameToFieldMap[field.name] = field;
  
        if (field.dependentPicklist && field.controllerName?.length) {
          dependentFields[field.name] = {
            controllerName: field.controllerName,
            values: field.picklistValues,
          };
          controllerNames[field.controllerName] = true;
        }
      });
      this.dependentFields = dependentFields;
  
      // Now generate a map of possible values for the controllers of those dependent fields.
      let controllerFieldValues = {};
      Object.keys(controllerNames).forEach(name => {
        let field = fieldNameToFieldMap[name];
        if (field) {
          let values = field.picklistValues;
          if (values.length) {
            controllerFieldValues[name] = values;
          }
        }
      });
      this.controllerFieldValues = controllerFieldValues;

      this.newAccountFields = this.salesforceAccountFields.filter(field => {
        return this.salesforceAccountFieldsToShowOnCreate['Account.' + field.name] || (requiredFields.indexOf(field.name) >= 0);
      }).sort((a, b) => (a.label > b.label) ? 1 : -1);
    });
  }

  // For converting depending field validFor (which is a Base64 string)
  // https://salesforce.stackexchange.com/questions/223625/decode-dependent-picklist-validfor-mapping-in-javascript
  testBit(bitmap, index) {
    // Given an 8-bit binary string, get the index / 8 character,
    // And convert the index % 8 bit to true or false
    return !!(bitmap.charCodeAt(index >> 3) & (128 >> (index % 8)));
  }

  getValidPicklistValues(controlValue, dependentListValues, controllingValues) {
    // Figure out the index of the controlValue
    var index = controllingValues.indexOf(controllingValues.find(item => {
      return controlValue === item.value;
    }));

    // Return a list of matching options given the control value
    return dependentListValues.filter(item => {
      // atob is base64-decoding.
      return this.testBit(atob(item.validFor), index);
    });
  }

  activeValuesForPicklistField(field) {
    let activeValues;
    if (field.dependentPicklist) {
      // Find the current value of the controller name.
      let dependentFieldValues = (this.dependentFields[field.name]?.values || []);
      activeValues = this.getValidPicklistValues(this.selectedControlFieldValues[field.controllerName] || '', dependentFieldValues, this.controllerFieldValues[field.controllerName]);
    } else {
      activeValues = (field.picklistValues || []).filter(v => v.active);
    }

    return activeValues;
  }

  _updateNewLeadFieldsForCreationForm() {
    return this.maybeFetchSalesforceDescribes().then(() => {
      let requiredFields = this.integrationMeta.dlfoc || [];

      this.newLeadFields = this.salesforceLeadFields.filter(field => {
        return this.salesforceLeadFieldsToShowOnCreate['Lead.' + field.name] || (requiredFields.indexOf(field.name) >= 0);
      }).sort((a, b) => (a.label > b.label) ? 1 : -1);
    });
  }

  _createSalesforceAccount() {
    this.apiCreateSalesforceAccount(this.domain.name).then((data) => {
      if (data && data.error) {
        let message = data.error;
        let showErrorDialog = true;
        if (message.includes('Required fields are missing')) {
          message += '. This normally means that Salesforce expects a value for a field to be set and the corresponding field is not mapped on the Salesforce Integration page. Please update the configuring of your Salesforce integration in Store Leads.';
          showErrorDialog = false;
        } else if (message.includes('SFSSDupeCatcher')) {
          message = "The Salesforce DupeCatcher plugin thinks this may be a duplicate. You'll need to create the Account manually through the Salesforce website.";
          showErrorDialog = false;
        }

        if (showErrorDialog) {
          throw new Error(message);
        }

        this.showGenericToast({
          type: 'error',
          header: 'Error: ' + message,
          duration: 10000,
        });
      } else if (data.salesforce_account_url && data.salesforce_account_url.length) {
        this._fetchSalesforceDomain();

        this.showGenericToast({
          type: 'success',
          header: 'Salesforce account created.',
        });
      } else {
        throw new Error("_createSalesforceAccount returned unknown value: " + JSON.stringify(data));
      }
    });
  }

  _createSalesforceAccountManual(e) {
    let form = e.target.parentElement;
    const formData = formHelpers.serialize(form);

    var account = {};
    for (const [key, value] of Object.entries(formData)) {
      account[key] = value;
    }

    this.apiCreateSalesforceAccountManual(this.domain ? this.domain.name : this.host, account).then((data) => {
      if (data && data.error) {
        let message = data.error;
        let showErrorDialog = true;
        if (message.includes('Required fields are missing')) {
          message += '. This normally means that Salesforce expects a value for a field to be set and the corresponding field is not mapped on the Salesforce Integration page. Please update the configuring of your Salesforce integration in Store Leads.';
          showErrorDialog = false;
        } else if (message.includes('/apex/SFSSDupeCatcher')) {
          message = "The Salesforce DupeCatcher plugin thinks this may be a duplicate. You'll need to create the Account manually through the Salesforce website.";
          showErrorDialog = false;
        }

        if (showErrorDialog) {
          throw new Error(message);
        }

        this.showGenericToast({
          type: 'error',
          header: 'Error: ' + message,
          duration: 10000,
        });
      } else if (data.salesforce_account_url && data.salesforce_account_url.length) {
        this._fetchSalesforceDomain();

        this.showGenericToast({
          type: 'success',
          header: 'Salesforce account created.',
        });
      } else {
        throw new Error("_createSalesforceAccountManual returned unknown value: " + JSON.stringify(data));
      }
    });
  }

  _onShowAccountFieldChange(e, field) {
    let shouldFetch = false;
    if (e.composedPath()[0].checked) {
      this.salesforceAccountFieldsToShow[field.full_name] = {
        name: field.name,
        full_name: field.full_name,
      };

      shouldFetch = true;
    } else {
      delete this.salesforceAccountFieldsToShow[field.full_name];
    }

    // Due to prior bug, filter out fields that do not have an Account. prefix.
    Object.keys(this.salesforceAccountFieldsToShow).forEach(key => {
      if (!key.startsWith('Account.')) {
        delete(this.salesforceAccountFieldsToShow[key]);
      }
    });

    // Store the list of selected fields to show in chrome.storage.sync.
    this.writeToChromeSyncStorage(storageKeySalesforceAccountFieldsToShow, this.salesforceAccountFieldsToShow);

    // Persist list of fields to show.
    this.apiUpdateCRMFieldsToShow({
      sfdcfts: this.salesforceAccountFieldsToShow,
    });

    // Refetch the current domain so that we can show the full list of checked fields.
    if (shouldFetch) {
      this._fetchSalesforceDomain();
    }
  }

  _showSalesforceAccountField(field) {
    let fieldDef = this.salesforceAccountFieldsToShow[field.full_name]
    return fieldDef && Object.keys(fieldDef).length > 0;
  }

  _onShowAccountFieldOnCreateChange(e, field) {
    if (e.composedPath()[0].checked) {
      this.salesforceAccountFieldsToShowOnCreate[field.full_name] = {
        name: field.name,
        full_name: field.full_name,
      };
    } else {
      delete this.salesforceAccountFieldsToShowOnCreate[field.full_name];
    }

    // Due to prior bug, filter out fields that do not have an Account. prefix.
    Object.keys(this.salesforceAccountFieldsToShowOnCreate).forEach(key => {
      if (!key.startsWith('Account.')) {
        delete(this.salesforceAccountFieldsToShowOnCreate[key]);
      }
    });

    // Store the list of selected fields to show in chrome.storage.sync.
    this.writeToChromeSyncStorage(storageKeySalesforceAccountFieldsToShowOnCreate, this.salesforceAccountFieldsToShowOnCreate);

    // Persist list of fields to show.
    this.apiUpdateCRMFieldsToShow({
      sfdcfoc: this.salesforceAccountFieldsToShowOnCreate,
    });

    this._updateNewAccountFieldsForCreationForm();
  }

  _showSalesforceAccountFieldOnCreate(field) {
    let fieldDef = this.salesforceAccountFieldsToShowOnCreate[field.full_name]
    return fieldDef && Object.keys(fieldDef).length > 0;
  }

  _onShowContactFieldChange(e, field) {
    let shouldFetch = false;
    if (e.composedPath()[0].checked) {
      this.salesforceContactFieldsToShow[field.full_name] = {
        name: field.name,
        full_name: field.full_name,
      };

      shouldFetch = true;
    } else {
      delete this.salesforceContactFieldsToShow[field.full_name];
    }

    // Due to prior bug, filter out fields that do not have a Contact. prefix.
    Object.keys(this.salesforceContactFieldsToShow).forEach(key => {
      if (!key.startsWith('Contact.')) {
        delete(this.salesforceContactFieldsToShow[key]);
      }
    });

    // Store the list of selected fields to show in chrome.storage.sync.
    this.writeToChromeSyncStorage(storageKeySalesforceContactFieldsToShow, this.salesforceContactFieldsToShow);

    // Persist list of fields to show.
    this.apiUpdateCRMFieldsToShow({
      sfdccfts: this.salesforceContactFieldsToShow,
    });

    // Refetch the current domain so that we can show the full list of checked fields.
    if (shouldFetch) {
      this._fetchSalesforceDomain();
    }
  }

  _showSalesforceContactField(field) {
    let fieldDef = this.salesforceContactFieldsToShow[field.full_name]
    return fieldDef && Object.keys(fieldDef).length > 0;
  }

  _onShowLeadFieldChange(e, field) {
    let shouldFetch = false;
    if (e.composedPath()[0].checked) {
      this.salesforceLeadFieldsToShow[field.full_name] = {
        name: field.name,
        full_name: field.full_name,
      };

      shouldFetch = true;
    } else {
      delete this.salesforceLeadFieldsToShow[field.full_name];
    }

    // Due to prior bug, filter out fields that do not have a Lead. prefix.
    Object.keys(this.salesforceLeadFieldsToShow).forEach(key => {
      if (!key.startsWith('Lead.')) {
        delete(this.salesforceLeadFieldsToShow[key]);
      }
    });

    // Store the list of selected fields to show in chrome.storage.sync.
    this.writeToChromeSyncStorage(storageKeySalesforceLeadFieldsToShow, this.salesforceLeadFieldsToShow);

    // Persist list of fields to show.
    this.apiUpdateCRMFieldsToShow({
      sfdclfts: this.salesforceLeadFieldsToShow,
    });

    // Refetch the current domain so that we can show the full list of checked fields.
    if (shouldFetch) {
      this._fetchSalesforceDomain();
    }
  }

  _onShowLeadFieldOnCreateChange(e, field) {
    if (e.composedPath()[0].checked) {
      this.salesforceLeadFieldsToShowOnCreate[field.full_name] = {
        name: field.name,
        full_name: field.full_name,
      };
    } else {
      delete this.salesforceLeadFieldsToShowOnCreate[field.full_name];
    }

    // Due to prior bug, filter out fields that do not have a Lead. prefix.
    Object.keys(this.salesforceLeadFieldsToShowOnCreate).forEach(key => {
      if (!key.startsWith('Lead.')) {
        delete(this.salesforceLeadFieldsToShowOnCreate[key]);
      }
    });

    // Persist list of fields to show.
    this.apiUpdateCRMFieldsToShow({
      sfdlfoc: this.salesforceLeadFieldsToShowOnCreate,
    });

    this._updateNewLeadFieldsForCreationForm();
  }

  _showSalesforceLeadFieldOnCreate(field) {
    let fieldDef = this.salesforceLeadFieldsToShowOnCreate[field.full_name]
    return fieldDef && Object.keys(fieldDef).length > 0;
  }

  _showSalesforceLeadField(field) {
    let fieldDef = this.salesforceLeadFieldsToShow[field.full_name]
    return fieldDef && Object.keys(fieldDef).length > 0;
  }

  _onHideContacts() {
    this.writeToChromeSyncStorage(storageKeySalesforceShowContacts, false);
    this.showContacts = false;
  }

  _onShowContacts() {
    this.writeToChromeSyncStorage(storageKeySalesforceShowContacts, true);
    this.showContacts = true;
  }

  _onHideLeads() {
    this.writeToChromeSyncStorage(storageKeySalesforceShowLeads, false);
    this.showLeads = false;
  }

  _onShowLeads() {
    this.writeToChromeSyncStorage(storageKeySalesforceShowLeads, true);
    this.showLeads = true;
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

  _createApolloContactInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e?.detail?.contact?.id?.length && domainName) {
      let contact = e.detail.contact;

      this.apiCreateSalesforceContactFromApollo(domainName, contact).then((data) => {
        if (data?.error?.length) {
          throw new Error(data.error);
        }

        if (data && data.new_salesforce_identifier_token_map) {
          let tokenMap = this.companyContactTokenMap || {};
          for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
            tokenMap[key] = value;
          }

          this.companyContactTokenMap = tokenMap;

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        this.showGenericToast({
          type: 'success',
          header: this.integrationName + ' ' + this.singularContact + ' created.',
          duration: 5000,
        });

        // Refetch the company (and contacts) so that full list of contacts is displayed.
        // New records are not available through the API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchSalesforceDomain();
        }, 1500);
      });
    }
  }

  _createContactOutContactInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e?.detail?.contact?.full_name?.length && domainName) {
      let contact = e.detail.contact;

      this.apiCreateSalesforceContactFromContactOut(domainName, contact).then((data) => {
        if (data?.error?.length) {
          throw new Error(data.error);
        }

        if (data && data.new_salesforce_identifier_token_map) {
          let tokenMap = this.companyContactTokenMap || {};
          for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
            tokenMap[key] = value;
          }

          this.companyContactTokenMap = tokenMap;

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        this.showGenericToast({
          type: 'success',
          header: this.integrationName + ' ' + this.singularContact + ' created.',
          duration: 5000,
        });

        // Refetch the company (and contacts) so that full list of contacts is displayed.
        // New records are not available through the API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchSalesforceDomain();
        }, 1500);
      });
    }
  }

  _createApolloLeadInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e?.detail?.lead?.id?.length && domainName) {
      let lead = e.detail.lead;

      this.apiCreateSalesforceLeadFromApollo(domainName, lead).then((data) => {
        if (data?.error?.length) {
          throw new Error(data.error);
        }

        if (data && data.new_salesforce_identifier_token_map) {
          let tokenMap = this.companyContactTokenMap;
          for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
            tokenMap[key] = value;
          }

          this.companyContactTokenMap = tokenMap;

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        this.showGenericToast({
          type: 'success',
          header: this.integrationName + ' ' + this.singularLead + ' created.',
          duration: 5000,
        });

        // Refetch the company (and leads) so that full list of leads is displayed.
        // New records are not available through the API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchSalesforceDomain();
        }, 1500);
      });
    }
  }

  _createContactOutLeadInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e?.detail?.lead?.full_name?.length && domainName) {
      let lead = e.detail.lead;

      this.apiCreateSalesforceLeadFromContactOut(domainName, lead).then((data) => {
        if (data?.error?.length) {
          throw new Error(data.error);
        }

        if (data && data.new_salesforce_identifier_token_map) {
          let tokenMap = this.companyContactTokenMap;
          for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
            tokenMap[key] = value;
          }

          this.companyContactTokenMap = tokenMap;

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        this.showGenericToast({
          type: 'success',
          header: this.integrationName + ' ' + this.singularLead + ' created.',
          duration: 5000,
        });

        // Refetch the company (and leads) so that full list of leads is displayed.
        // New records are not available through the API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchSalesforceDomain();
        }, 1500);
      });
    }
  }

  _createIdentifierAsLeadInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e && e.detail && e.detail.lead && domainName) {
      let identifier = e.detail.lead;
      this.apiCreateSalesforceLead(domainName, identifier.value).then((data) => {
        if (data && data.new_salesforce_identifier_token_map) {
          let tokenMap = this.companyContactTokenMap || {};
          for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
            tokenMap[key] = value;
          }

          this.companyContactTokenMap = tokenMap;

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        this.showGenericToast({
          type: 'success',
          header: this.integrationName + ' ' + this.singularLead + ' created.',
          duration: 5000,
        });

        // Refetch the company (and leads) so that full list of leads is displayed.
        // New records are not available through the API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchSalesforceDomain();
        }, 1500);
      });
    }
  }

  _createIdentifierAsContactInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e && e.detail && e.detail.contact && domainName) {
      let identifier = e.detail.contact;
      this.apiCreateSalesforceContact(domainName, identifier.value).then((data) => {
        if (data && data.new_salesforce_identifier_token_map) {
          let tokenMap = this.companyContactTokenMap || {};
          for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
            tokenMap[key] = value;
          }

          this.companyContactTokenMap = tokenMap;

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        this.showGenericToast({
          type: 'success',
          header: this.integrationName + ' ' + this.singularContact + ' created.',
          duration: 5000,
        });``

        // Refetch the company (and contacts) so that full list of contacts is displayed.
        // New records are not available through the API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchSalesforceDomain();
        }, 1500);
      });
    }
  }

  _createCognismContactInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e && e.detail && e.detail.contact && e.detail.contact.id && e.detail.contact.id.length && domainName) {
      let cognismContact = e.detail.contact;
      this.crmActionInProgress = true;
      this.apiCreateSalesforceContactFromCognism(domainName, cognismContact).then((data) => {
        this.crmActionInProgress = false;

        if (data && data.error && data.error.length) {
          throw new Error(data.error);
        }

        if (data && data.new_salesforce_identifier_token_map) {
          let tokenMap = this.companyContactTokenMap || {};
          for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
            tokenMap[key] = value;
          }

          this.companyContactTokenMap = tokenMap;

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        this.showGenericToast({
          type: 'success',
          header: this.integrationName + ' ' + this.singularContact + ' created.',
          duration: 5000,
        });

        // Refetch the company (and contacts) so that full list of contacts is displayed.
        // New records are not available through the API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchSalesforceDomain();
        }, 5000);
      });
    }
  }

  _createCognismLeadInCRM(e) {
    let domainName = this._activeDomainName(this.domain, this.host);

    if (e && e.detail && e.detail.lead && e.detail.lead.id && e.detail.lead.id.length && domainName) {
      let cognismLead = e.detail.lead;
      this.crmActionInProgress = true;
      this.apiCreateSalesforceLeadFromCognism(domainName, cognismLead).then((data) => {
        this.crmActionInProgress = false;

        if (data && data.error && data.error.length) {
          throw new Error(data.error);
        }

        if (data && data.new_salesforce_identifier_token_map) {
          let tokenMap = this.companyContactTokenMap || {};
          for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
            tokenMap[key] = value;
          }

          this.companyContactTokenMap = tokenMap;

          // Remove identifier from list of emails available for creation.
          this._companyContactTokenMapChanged();
        }

        this.showGenericToast({
          type: 'success',
          header: this.integrationName + ' ' + this.singularLead + ' created.',
          duration: 5000,
        });

        // Refetch the company (and leads) so that full list of leads is displayed.
        // New records are not available through the API immediately, so a delay is required.
        setTimeout(() => {
          this._fetchSalesforceDomain();
        }, 3000);
      });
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
        this._fetchSalesforceDomain();
      }, 5000);
    }
  }
}

customElements.define(StoreLeadsChromeSalesforceDetails.is, StoreLeadsChromeSalesforceDetails);
