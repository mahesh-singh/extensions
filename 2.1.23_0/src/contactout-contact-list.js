import { html, css, LitElement } from 'lit';

import '@vaadin/button';
import '@vaadin/context-menu';
import '@vaadin/details';
import '@vaadin/dialog';
import { dialogRenderer } from '@vaadin/dialog/lit.js';
import '@vaadin/grid';
import '@vaadin/grid/vaadin-grid-selection-column.js';
import { columnBodyRenderer } from '@vaadin/grid/lit.js';
import '@vaadin/horizontal-layout';
import '@vaadin/progress-bar';
import '@vaadin/text-field';

import './contactout-person-action-button.js';
import './icons.js';
import { sharedStyles } from './utils/shared-styles.js';
import './pagination-list';
import { numberHelpers } from './utils/number-helpers';
import { APIFetcherMixin } from './utils/api-fetcher-mixin';
import { BaseElement } from './utils/base-mixin.js';
import { StateMixin } from './utils/state-mixin';
import { debounce } from './utils/debouncer';
import { openInNewTab } from './utils/url-helpers';

export class ContactOutContactList extends APIFetcherMixin(StateMixin(BaseElement)) {
  static get is() {
    return 'contactout-contact-list';
  }

  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          width: 100%;
        }

        .filter {
          width: 300px;
          padding-top: 0.5em;
        }

        vaadin-grid {
          font-size: 0.9em;
        }

        .ratelimit {
          margin-top: 0.25em;
          font-size: 0.8em;
        }

        .ratelimit > * {
          padding: 0 0.5em;
        }

        .loading vaadin-progress-bar {
          margin: 0;
        }

        .loading[loading=false] {
          visibility: hidden;
        }
      `,
    ] ;
  }

  render() {
    return html`
      ${this.enabledIntegrations['contactout'] ? html`
        ${this.showHeader ? html`
          <vaadin-details-summary slot="summary">
            <div>ContactOut Contacts</div>
            <div class="lumo-subscript mt05">
              A contact represents a person in the ContactOut database.
            </div>
          </vaadin-details-summary>
        ` : null}

        ${this._hasError(this.error) ? html`
          <p class="red mt0">${this.error}</p>
        ` : html`
          <div class="loading flex col aic mb05" loading="${this.loading}">
            <vaadin-progress-bar indeterminate></vaadin-progress-bar>
          </div>

          <div class="flex row jcsb">
            <vaadin-text-field
              label="Job Title"
              class="filter"
              placeholder="Filter people on job titles"
              helper-text="Separate multiple job titles by commas."
              clear-button-visible
              value="${this.jobTitleFilter}"
              @value-changed="${(e) => {
                this.jobTitleFilter = e.detail.value.trim();
              }}">
              <vaadin-icon slot="prefix" icon="vaadin:search"></vaadin-icon>
            </vaadin-text-field>
          </div>

          ${this._hasContacts(this.availableContacts) ? html`
            <div class="flex row jcsb aie responsive mb4p" style="margin-top:-2em;">
              <div></div>

              <div class="flex row responsive">
                ${this.showContactMultiSelectActions ? html`
                  ${this.showCreateLeads(this.integrationName, this.integrations) ? html`
                    <vaadin-button @click="${this._showBulkCreateIntegrationLeads}" theme="small" class="mr05" ?disabled="${this.loading}">Create Leads</vaadin-button>
                  ` : null}

                  ${this.showCreateContacts(this.integrationName, this.integrations, this.companyExists) ? html`
                    <vaadin-button @click="${this._showBulkCreateIntegrationContacts}" theme="small" class="mr05" ?disabled="${this.loading}">Create Contacts</vaadin-button>
                  ` : null}
                ` : null}

                <vaadin-context-menu
                  open-on="click"
                  .items="${this.columnMenuItems}"
                  @item-selected="${(e) => {
                    const value = e.detail.value;
                    this.columnMenuItems = this.columnMenuItems.map((item) =>
                      item.key === value.key ? { ...item, checked: !value.checked } : item
                    );

                    this._saveContactOutAccountColumnsToDisplay(this.columnMenuItems);
                  }}"
                >
                  <vaadin-button theme="icon small">
                    <vaadin-icon icon="dashboard:view-column" slot="prefix"></vaadin-icon>
                  </vaadin-button>
                </vaadin-context-menu>
              </div>
            </div>

            <vaadin-grid
              id="contactGrid"
              .items="${this.availableContacts}"
              all-rows-visible
              theme="compact"
              @selected-items-changed="${(e) => {
                this.showContactMultiSelectActions = (e.detail.value.length > 0);
              }}">
              <vaadin-grid-selection-column></vaadin-grid-selection-column>

              ${this.columnMenuItems.map(menuItem => html`
                <vaadin-grid-column
                  auto-width
                  resizable
                  header="${menuItem.text}"
                  ${columnBodyRenderer((person) => {
                    if (menuItem.key.startsWith('has')) {
                      if (menuItem.key === 'has_work_email' && person.contact_availability?.work_email) {
                        return html`<vaadin-icon icon="lumo:checkmark"></vaadin-icon>`;
                      } else if (menuItem.key === 'has_personal_email' && person.contact_availability?.personal_email) {
                        return html`<vaadin-icon icon="lumo:checkmark"></vaadin-icon>`;
                      }
                    } else if (menuItem.key === 'full_name') {
                      let url = this._linkedInURL(person);

                      if (url.length) {
                        return html`
                          <a href="${url}" target="_blank" rel="nofollow norefferer noopener">${person[menuItem.key]}</a>
                        `;
                      } else {
                        return person[menuItem.key];
                      }
                    } else {
                      return person[menuItem.key];
                    }
                  }, [])}
                  .hidden="${!menuItem.checked}">
                </vaadin-grid-column>
              `)};

              <vaadin-grid-column
                header="Action"
                width="4em"
                resizable
                ${columnBodyRenderer((person) => html`
                  <div style="display: flex; justify-content: flex-end">
                    <contactout-person-action-button
                      .person="${person}"
                      .integrationName="${this.integrationName}"
                      @open-in-linkedin="${this._openPersonInLinkedIn}"
                      .showCreateLead="${this.showCreateLeads(this.integrationName, this.integrations)}"
                      @create-lead="${this._createContactOutLeadInCRM}"
                      .showCreateContact="${this.showCreateContacts(this.integrationName, this.integrations, this.companyExists)}"
                      @create-contact="${this._createContactOutContactInCRM}"
                    ></contactout-person-action-button>
                  </div>
                `, [])}
                frozen-to-end
                text-align="end">
              </vaadin-grid-column>
            </vaadin-grid>

            ${this.rateLimitEndpointMinute ? html`
              <div class="ratelimit flex row jcsb lumo-subscript">
                <div>
                  ${numberHelpers.formatNumberWithCommas(this.total)} contacts
                </div>

                ${this.previewProfileLimit ? html`
                  <div>
                    ${numberHelpers.formatNumberWithCommas(this.previewProfilesRemaining)} / ${numberHelpers.formatNumberWithCommas(this.previewProfileLimit)}
                    preview profiles remaining
                  </div>
                ` : null}

                <div>
                  ${numberHelpers.formatNumberWithCommas(this.endpointMinuteRequestsLeft)} / ${numberHelpers.formatNumberWithCommas(this.rateLimitEndpointMinute)} minutely API requests remaining
                </div>
              </div>
            ` : null}

            <div class="flex row jcc">
              <pagination-list
                @page-change="${this._onPageChange}"
                .disabled="${this.loading}"
                .page="${this.page}"
                .pageSize="${this.pageSize}"
                .total="${this.total}"></pagination-list>
            </div>
          ` : html`
            ${!this.loading ? html`
              <p class="c80 tac">
                ${this.hasSearchFilter ? html`
                  <p>
                    ContactOut has no contact data for ${this.domain.name} matching the provided filters.
                  </p>

                  <vaadin-button @click="${this._clearFilters}" ?disabled="${this.loading}">
                    Clear Filters
                  </vaadin-button>
                ` : html`
                  ContactOut has no contact data for ${this.domain.name}.
                `}
              </p>
            ` : null}
          `}
        `}

        <vaadin-dialog
          id="bulkCreateIntegrationLeadsDialog"
          ${dialogRenderer((dialog) => html`
            <div class="mw600">
              <h3>Bulk Create ${this.integrationName} Leads</h3>

              <p class="mt0 lumo-subscript-medium">
                Are you sure that you want to create ${this.selectedPeople.length} leads in ${this.integrationName}?
              </p>

              ${this.selectedPeople.map(person => html`
                <vaadin-horizontal-layout theme="spacing" class="mb05 aic">
                  <div style="mr1">
                    ${this.bulkCreateStatusByPerson[person.li_vanity] === 'success' ? html`
                      <vaadin-icon icon="lumo:checkmark" style="color:green;"></vaadin-icon>
                    ` : this.bulkCreateStatusByPerson[person.li_vanity] === 'errored' ? html`
                      <vaadin-icon icon="lumo:error" style="color:red;"></vaadin-icon>
                    ` : null}
                  </div>

                  <div>
                    <vaadin-horizontal-layout style="align-items: center;" theme="spacing">
                      <vaadin-vertical-layout style="line-height: var(--lumo-line-height-s);">
                        <div>${person.full_name}</div>

                        <div class="lumo-subscript">
                          ${person.title}
                        </div>
                      </vaadin-vertical-layout>
                    </vaadin-horizontal-layout>

                    ${this.bulkCreateErrorsByPerson[person.li_vanity] ? html`
                      <div class="red mt025">
                        ${this.bulkCreateErrorsByPerson[person.li_vanity]}
                      </div>
                    ` : null}
                  </div>
                </vaadin-horizontal-layout>
              `)}

              <div class="buttons jcsb mt1">
                <vaadin-button @click="${this._hideBulkCreateIntegrationLeads}" ?disabled="${this.loading}">
                  <vaadin-icon icon="vaadin:close-small" slot="prefix"></vaadin-icon>
                  Close
                </vaadin-button>

                ${!this.crmBulkCreationComplete ? html`
                  <vaadin-button @click="${this._onBulkCreateIntegrationLeadsConfirmation}" theme="primary" ?disabled="${this.loading || this.crmActionInProgress}">Bulk Create ${this.selectedPeople.length} ${this.integrationName} Leads</vaadin-button>
                ` : null}
              </div>
            </div>
          `, [this.loading, this.crmBulkCreationComplete, this.bulkCreateStatusByPerson, this.bulkCreateErrorsByPerson, this.crmActionInProgress])}>
        </vaadin-dialog>

        <vaadin-dialog
          id="bulkCreateIntegrationContactsDialog"
          ${dialogRenderer((dialog) => html`
            <div class="mw600">
              <h3>Bulk Create ${this.integrationName} Contacts</h3>

              <p class="mt0 lumo-subscript-medium">
                Are you sure that you want to create ${this.selectedPeople.length} contacts in ${this.integrationName}?
              </p>

              ${this.selectedPeople.map(person => html`
                <vaadin-horizontal-layout theme="spacing" class="mb05 aic">
                  <div style="mr1">
                    ${this.bulkCreateStatusByPerson[person.li_vanity] === 'success' ? html`
                      <vaadin-icon icon="lumo:checkmark" style="color:green;"></vaadin-icon>
                    ` : this.bulkCreateStatusByPerson[person.li_vanity] === 'errored' ? html`
                      <vaadin-icon icon="lumo:error" style="color:red;"></vaadin-icon>
                    ` : null}
                  </div>

                  <div>
                    <vaadin-horizontal-layout style="align-items: center;" theme="spacing">
                      <vaadin-vertical-layout style="line-height: var(--lumo-line-height-s);">
                        <div>${person.full_name}</div>

                        <div class="lumo-subscript">
                          ${person.title}
                        </div>
                      </vaadin-vertical-layout>
                    </vaadin-horizontal-layout>

                    ${this.bulkCreateErrorsByPerson[person.li_vanity] ? html`
                      <div class="red mt025">
                        ${this.bulkCreateErrorsByPerson[person.li_vanity]}
                      </div>
                    ` : null}
                  </div>
                </vaadin-horizontal-layout>
              `)}

              <div class="buttons jcsb mt1">
                <vaadin-button @click="${this._hideBulkCreateIntegrationContacts}" ?disabled="${this.loading}">
                  <vaadin-icon icon="vaadin:close-small" slot="prefix"></vaadin-icon>
                  Close
                </vaadin-button>

                ${!this.crmBulkCreationComplete ? html`
                  <vaadin-button @click="${this._onBulkCreateIntegrationContactsConfirmation}" theme="primary" ?disabled="${this.loading || this.crmActionInProgress}">Bulk Create ${this.selectedPeople.length} ${this.integrationName} Contacts</vaadin-button>
                ` : null}
              </div>
            </div>
          `, [this.loading, this.crmBulkCreationComplete, this.bulkCreateStatusByPerson, this.bulkCreateErrorsByPerson, this.crmActionInProgress])}>
        </vaadin-dialog>
      ` : null}
    `;
  }

  static get properties() {
    return {
      account: { type: Object },
      availableContacts: { type: Array },
      columnMenuItems: { type: Array },
      companyExists: { type: Boolean },
      page: { type: Number },
      pageSize: { type: Number },
      domain: { type: Object },
      enabledIntegrations: { type: Object },
      features: { type: Object },
      hasSearchFilter: { type: Boolean },
      integrationMeta: { type: Object },
      integrationName: { type: String },
      integrations: { type: Array },
      jobTitleFilter: { type: String },
      loading: { type: Boolean },
      crmActionInProgress: { type: Boolean },
      total: { type: Number },
      error: { type: String },
      showHeader: { type: Boolean },
      isOpen: { type: Boolean },
      showContactMultiSelectActions: { type: Boolean },
      crmBulkCreationComplete: { type: Boolean },
      bulkCreateErrorsByPerson: { type: Object },
      bulkCreateStatusByPerson: { type: Object },
      selectedPeople: { type: Array },
    };
  }

  constructor() {
    super();

    /** @type {object} */
    this.account = {};
    /** @type {array} */
    this.availableContacts = [];
    /** @type {array} */
    this.columnMenuItems = [
      { text: 'Name', checked: true, key: 'full_name' },
      { text: 'Title', checked: true, key: 'title' },
      { text: 'Location', checked: true, key: 'location' },
      { text: 'Country', checked: true, key: 'country' },
      { text: 'Has Work Email', checked: true, key: 'has_work_email' },
      { text: 'Has Personal Email', checked: true, key: 'has_personal_email' },

      /*
      { text: 'Has City', checked: false, key: 'hasCity' },
      { text: 'Has Crunchbase URL', checked: false, key: 'hasCrunchbaseUrl' },
      { text: 'Has Country', checked: false, key: 'hasCountry' },
      { text: 'Has Direct Phone Numbers', checked: false, key: 'hasDirectPhoneNumbers' },
      { text: 'Has Job Function', checked: false, key: 'hasJobFunction' },
      { text: 'Has LinkedIn URL', checked: false, key: 'hasLinkedinUrl' },
      { text: 'Has Management Level', checked: false, key: 'hasManagementLevel' },
      { text: 'Has Mobile Phone Numbers', checked: false, key: 'hasMobilePhoneNumbers' },
      { text: 'Has Region', checked: false, key: 'hasRegion' },
      { text: 'Has Skills', checked: false, key: 'hasSkills' },
      { text: 'Has State', checked: false, key: 'hasState' },
      { text: 'Has Street', checked: false, key: 'hasStreet' },
      { text: 'Has Seniority', checked: false, key: 'hasSeniority' },
      { text: 'Has Year of Birth', checked: false, key: 'hasYearofBirth' },
      { text: 'Has ZIP', checked: false, key: 'hasZip' },
      */
    ];
    /** @type {boolean} */
    this.companyExists = false;
    /** @type {number} */
    this.page = 0;
    /** @type {number} */
    this.pageSize = 10;
    /** @type {object} */
    this.domain = {};
    /** @type {object} */
    this.enabledIntegrations = {};
    /** @type {object} */
    this.features = {};
    /** @type {boolean} */
    this.hasSearchFilter = false;
    /** @type {object} */
    this.integrationMeta = {};
    /** @type {string} */
    this.integrationName = '';
    /** @type {array} */
    this.integrations = [];
    /** @type {string} */
    this.jobTitleFilter = '';
    /** @type {boolean} */
    this.loading = false;
    /** @type {number} */
    this.page = 0;
    /** @type {number} */
    this.pageSize = 10;
    /** @type {number} */
    this.total = 0;
    /** @type {string} */
    this.error = '';
    /** @type {boolean} */
    this.showHeader = true;
    /** @type {boolean} */
    this.isOpen = true;
    /** @type {boolean} */
    this.crmActionInProgress = false;
    /** @type {boolean} */
    this.showContactMultiSelectActions = false;
    /** @type {array} */
    this.selectedPeople = [];
  }

  stateChanged(state) {
    if (this.account !== state.account) {
      this.account = state.account;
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
        case 'crmActionInProgress':
          this.dispatch('updateLoading', this.crmActionInProgress);
        case 'isOpen':
          if (this.isOpen) {
            this._searchForContacts();
          }
        case 'account':
          this._accountChanged(this.account);
          break;
        case 'domain':
          this._domainChanged(this.domain);
          break;
        case 'jobTitleFilter':
          this._searchForContacts();
          break;
        case 'integrations':
          let meta = {};

          if (this.integrations) {
            for (let i=0; i<this.integrations.length; i++) {
              if (this.integrations[i].name === 'contactout') {
                meta = JSON.parse(this.integrations[i].meta)
                break;
              }
            }
          }

          this.integrationMeta = meta;
      }
    });
  }

  _accountChanged(account) {
    // Restore list of columns to display from account meta.
    if (account?.coutactd?.length) {
      // This code updates this.columnMenuItems before the list of contacts is fetched from ContactOut (which takes multiple seconds).
      // As a result, the change is applied before the list of contacts is rendered (and doesn't need to be assigned back to this.columnMenuItems)
      this.columnMenuItems.map((item) => item.checked = (account.coutactd || []).includes(item.key));
    }
  }

  _domainChanged(domain) {
    // Clear previous values.
    this.availableContacts = [];
    this.error = '';
    this.page = 0;

    if (domain?.name?.length) {
      this._searchForContacts();
    }
  }

  _hasError(error) {
    return error && error.length;
  }

  _onPageChange(e) {
    if (e && e.detail) {
      this.page = e.detail.page;
      this._searchForContacts();
    }
  }

  _searchForContacts() {
    if (this.isOpen && this.enabledIntegrations['contactout']) {
      this._jobTitleFilterChangedHandler ||= debounce((_) => {
        if (this.domain) {
          this.error = '';
          let hasFilter = false;

          let p = {
            domain: [this.domain.name],
            // Fetch only 10 contacts at a time to reduce "preview profile" usage.
            page: this.page + 1, // contactout pages are 1-offset
          };

          if (this.jobTitleFilter.trim().length) {
            p.job_title = this.jobTitleFilter.trim().split(',');
            hasFilter = true;
          }

          this.hasSearchFilter = hasFilter;

          this.dispatch('updateLoading', true);
          this.apiChromeContactOutSearchForContacts(p).then(data => {
            if (data) {
              if (data.error && data.error.length) {
                let error = data.error;
                this.showGenericToast({
                  type: 'error',
                  header: error,
                  duration: 5000,
                });
                this.error = error;
                this.availableContacts = [];
              } else if (data.result) {
                if (data.result.profiles && Object.keys(data.result.profiles).length) {
                  this.total = data.result.metadata?.total_results || 0;
                  let contacts = [];
                  for (const [linkedInURL, profile] of Object.entries(data.result.profiles)) {
                    contacts.push(profile);
                  }
                  this.availableContacts = contacts;
                } else {
                  this.availableContacts = [];
                }
              }
            }

            this.dispatch('updateLoading', false);
          });
        }
      }, 250);

      this._jobTitleFilterChangedHandler();
    }
  }

  _clearFilters() {
    this.jobTitleFilter = '';
  }

  _hasContacts(availableContacts) {
    return availableContacts && availableContacts.length;
  }

  _createContactOutLeadInCRM(e) {
    if (e && e.detail && e.detail.person) {
      this.dispatchEvent(new CustomEvent('create-contactout-lead', {
        composed: true,
        bubbles: true,
        detail: {
          lead: e.detail.person,
        },
      }));
    }
  }

  _createContactOutContactInCRM(e) {
    if (e && e.detail && e.detail.person) {
      this.dispatchEvent(new CustomEvent('create-contactout-contact', {
        composed: true,
        bubbles: true,
        detail: {
          contact: e.detail.person,
        },
      }));
    }
  }

  _saveContactOutAccountColumnsToDisplay(columnMenuItems) {
    let filteredKeys = columnMenuItems.filter(item => item.checked).map(item => item.key);

    this.apiSaveContactOutPeopleColumnsToDisplay(filteredKeys);
  }

  // https://app-staging.cognism.com/search/prospects/persons/d3e2ef3b-12ca-3d23-acc0-a1dbc639b8dd
  _openPersonInContactOut(e) {
    if (e && e.detail && e.detail.person) {
      let person = e.detail.person;
      throw new Error('not yet implemented');
      openInNewTab(`${this.cognismBaseURL}/search/prospects/persons/${person.li_vanity}`);
    }
  }

  _showBulkCreateIntegrationLeads(e) {
    this.bulkCreateErrorsByPerson = {};
    this.bulkCreateStatusByPerson = {};
    this.crmBulkCreationComplete = false;

    let grid = this.shadowRoot.querySelector('#contactGrid');
    if (grid && grid.selectedItems && grid.selectedItems.length) {
      this.selectedPeople = grid.selectedItems;
      let el = this.shadowRoot.querySelector('#bulkCreateIntegrationLeadsDialog');
      if (el) {
        el.opened = true;
      }
    } else {
      this.selectedPeople = [];
    }
  }

  _hideBulkCreateIntegrationLeads(e) {
    let el = this.shadowRoot.querySelector('#bulkCreateIntegrationLeadsDialog');
    if (el) {
      el.opened = false;
    }

    this.crmActionInProgress = false;
    this.crmBulkCreationComplete = true;

    this.selectedPeople = [];
    let grid = this.shadowRoot.querySelector('#contactGrid');
    if (grid) {
      grid.selectedItems = [];
    }
  }

  async _onBulkCreateIntegrationLeadsConfirmation(e) {
    let newTokenMap = {}

    // Disable buttons
    this.crmActionInProgress = true;

    let p;
    switch (this.integrationName) {
      //case 'HubSpot':
        // HubSpot does not support leads.
        // p = this.apiCreateHubSpotLeadFromApollo.bind(this);
        //break;
      case 'Salesforce':
        p = this.apiCreateSalesforceLeadFromContactOut.bind(this);
        break;
      default:
        throw new Error('_onBulkCreateIntegrationContactsConfirmation not implemented for integration=' + this.integrationName);
    }

    let domainName = this._activeDomainName(this.domain, this.host);
    for (const person of this.selectedPeople) {
      await p(domainName, person).then((data) => {
        if (data?.error?.length) {
          this.bulkCreateErrorsByPerson[person.li_vanity] = data.error;
          this.bulkCreateErrorsByPerson = Object.assign({}, this.bulkCreateErrorsByPerson);
          this.bulkCreateStatusByPerson[person.li_vanity] = 'errored';
        } else {
          this.bulkCreateStatusByPerson[person.li_vanity] = 'success';

          if (data?.new_salesforce_identifier_token_map) {
            for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
              newTokenMap[key] = value;
            }
          } else {
            throw new Error('response missing information on newly created lead');
          }
        }

        this.bulkCreateStatusByPerson = Object.assign({}, this.bulkCreateStatusByPerson);
      });
    }

    this.dispatch('updateLoading', false);
    this.crmActionInProgress = false;
    this.crmBulkCreationComplete = true;

    // Now notify about new companyContactTokenMap entries (if any)
    if (Object.keys(newTokenMap).length) {
      this.dispatchEvent(new CustomEvent('updated-contact-token-map', {
        composed: true,
        bubbles: true,
        detail: {
          new_tokens: newTokenMap,
        },
      }));
    }
  }

  _showBulkCreateIntegrationContacts(e) {
    this.bulkCreateErrorsByPerson = {};
    this.bulkCreateStatusByPerson = {};
    this.crmBulkCreationComplete = false;

    let grid = this.shadowRoot.querySelector('#contactGrid');
    if (grid && grid.selectedItems && grid.selectedItems.length) {
      this.selectedPeople = grid.selectedItems;
      let el = this.shadowRoot.querySelector('#bulkCreateIntegrationContactsDialog');
      if (el) {
        el.opened = true;
      }
    } else {
      this.selectedPeople = [];
    }
  }

  _hideBulkCreateIntegrationContacts(e) {
    let el = this.shadowRoot.querySelector('#bulkCreateIntegrationContactsDialog');
    if (el) {
      el.opened = false;
    }

    this.crmActionInProgress = false;
    this.crmBulkCreationComplete = true;
    this.selectedPeople = [];
    let grid = this.shadowRoot.querySelector('#contactGrid');
    if (grid) {
      grid.selectedItems = [];
    }
  }

  async _onBulkCreateIntegrationContactsConfirmation(e) {
    let newTokenMap = {}

    // Disable buttons
    this.crmActionInProgress = true;

    let p;
    switch (this.integrationName) {
      case 'HubSpot':
        p = this.apiCreateHubSpotContactFromContactOut.bind(this);
        break;
      case 'Salesforce':
        p = this.apiCreateSalesforceContactFromContactOut.bind(this);
        break;
      default:
        throw new Error('_onBulkCreateIntegrationContactsConfirmation not implemented for integration=' + this.integrationName);
    }

    let domainName = this._activeDomainName(this.domain, this.host);
    for (const person of this.selectedPeople) {
      await p(domainName, person).then((data) => {
        if (data?.error?.length) {
          this.bulkCreateErrorsByPerson[person.li_vanity] = data.error;
          this.bulkCreateErrorsByPerson = Object.assign({}, this.bulkCreateErrorsByPerson);
          this.bulkCreateStatusByPerson[person.li_vanity] = 'errored';
        } else {
          this.bulkCreateStatusByPerson[person.li_vanity] = 'success';

          if (data?.new_salesforce_identifier_token_map) {
            for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
              newTokenMap[key] = value;
            }
          } else if (data?.new_hubspot_company_contact_token_map) {
            for (const [key, value] of Object.entries(data.new_hubspot_company_contact_token_map)) {
              newTokenMap[key] = value;
            }
          } else {
            throw new Error('response missing information on newly created contact');
          }
        }

        this.bulkCreateStatusByPerson = Object.assign({}, this.bulkCreateStatusByPerson);
      });
    }

    this.dispatch('updateLoading', false);
    this.crmActionInProgress = false;
    this.crmBulkCreationComplete = true;

    // Now notify about new companyContactTokenMap entries (if any)
    if (Object.keys(newTokenMap).length) {
      this.dispatchEvent(new CustomEvent('updated-contact-token-map', {
        composed: true,
        bubbles: true,
        detail: {
          new_tokens: newTokenMap,
        },
      }));
    }
  }

  _openPersonInLinkedIn(e) {
    if (e && e.detail && e.detail.person) {
      let person = e.detail.person;
      let url = this._linkedInURL(person);
      if (url.length) {
        openInNewTab(url);
      }
    }
  }

  _linkedInURL(person) {
    if (person.url?.length) {
      return person.url;
    } else if (person.li_vanity?.length) {
      return 'https://www.linkedin.com/in/' + person.li_vanity;
    }

    return '';
  }
}

customElements.define(ContactOutContactList.is, ContactOutContactList);