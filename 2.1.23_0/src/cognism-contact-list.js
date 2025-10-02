import { html, css, LitElement } from 'lit';

import '@vaadin/button';
import '@vaadin/checkbox';
import '@vaadin/checkbox-group';
import '@vaadin/context-menu';
import '@vaadin/details';
import '@vaadin/dialog';
import { dialogRenderer } from '@vaadin/dialog/lit.js';
import '@vaadin/grid';
import '@vaadin/grid/vaadin-grid-selection-column.js';
import '@vaadin/horizontal-layout';
import '@vaadin/progress-bar';
import '@vaadin/text-field';

import './cognism-person-action-button.js';
import './icons.js';
import { sharedStyles } from './utils/shared-styles';
import './cursor-pagination-list';
import { numberHelpers } from './utils/number-helpers';
import { APIFetcherMixin } from './utils/api-fetcher-mixin';
import { BaseElement } from './utils/base-mixin.js';
import { StateMixin } from './utils/state-mixin';
import { columnBodyRenderer } from '@vaadin/grid/lit.js';
import { debounce } from './utils/debouncer';
import { openInNewTab } from './utils/url-helpers';

export class CognismContactList extends APIFetcherMixin(StateMixin(BaseElement)) {
  static get is() {
    return 'cognism-contact-list';
  }

  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          width: 100%;
          display: block;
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
      ${this.enabledIntegrations['cognism'] ? html`
        ${this.showHeader ? html`
          <div>
            <div style="flex: 1;" class="c80">Cognism Contacts</div>
            <div class="lumo-subscript">
              A contact represents a person in Cognism's database.
            </div>
          </div>
        ` : null}

        ${this._hasError(this.error) ? html`
          <p class="red mt0">${this.error}</p>
        ` : html`
          <div class="loading flex col aic mb05 ${this.showHeader ? "pt05" : ""}" loading="${this.loading}">
            <vaadin-progress-bar indeterminate></vaadin-progress-bar>
          </div>

          <div class="flex row jcsb mt05">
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

            <vaadin-checkbox-group
              label="Email Quality"
              .value="${Object.keys(this.emailQualityFilter)}"
              @value-changed="${e => {
                // Debounce.
                let oldValues = Object.keys(this.emailQualityFilter).sort();
                let newValues = e.detail.value.sort();
                if (JSON.stringify(oldValues) === JSON.stringify(newValues)) {
                  return;
                }

                let filter = {};
                newValues.forEach(s => filter[s] = true);
                this.emailQualityFilter = filter;
              }}">
              ${this.availableEmailQualityFilters.map(filter => html`
                <vaadin-checkbox
                  value="${filter.value}"
                  label="${filter.label}">
                </vaadin-checkbox>
              `)}
            </vaadin-checkbox-group>
          </div>

          ${this._hasContacts(this.availableCognismContacts) ? html`
            <div class="flex row jcsb aie responsive mb4p">
              <div></div>

              <div class="flex row responsive">
                ${this.showContactMultiSelectActions ? html`
                  ${this.showCreateLeads(this.integrationName, this.integrations) ? html`
                    <vaadin-button @click="${this._showBulkCreateIntegrationLeads}" theme="small" class="mr05" ?disabled="${this.loading}">Create ${this.integrationName} Leads</vaadin-button>
                  ` : null}

                  ${this.showCreateContacts(this.integrationName, this.integrations, this.companyExists) ? html`
                    <vaadin-button @click="${this._showBulkCreateIntegrationContacts}" theme="small" class="mr05" ?disabled="${this.loading}">Create ${this.integrationName} Contacts</vaadin-button>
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

                    this._saveCognismAccountColumnsToDisplay(this.columnMenuItems);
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
              .items="${this.availableCognismContacts}"
              all-rows-visible
              @selected-items-changed="${(e) => {
                this.showContactMultiSelectActions = (e.detail.value.length > 0);
              }}"
              theme="compact wrap-cell-content">
              <vaadin-grid-selection-column></vaadin-grid-selection-column>

              ${this.columnMenuItems.map(menuItem => html`
                <vaadin-grid-column
                  width="${this.columnWidth(menuItem)}"
                  flex-grow="1"
                  resizable
                  header="${menuItem.text}"
                  ${columnBodyRenderer((contact) => {
                    if (menuItem.key.startsWith('has')) {
                      if (contact[menuItem.key]) {
                        return html`<vaadin-icon icon="lumo:checkmark"></vaadin-icon>`;
                      }
                    } else {
                      return contact[menuItem.key];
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
                    <cognism-person-action-button
                      .person="${person}"
                      .integrationName="${this.integrationName}"
                      @open-in-cognism="${this._openPersonInCognism}"
                      .showCreateLead="${this.showCreateLeads(this.integrationName, this.integrations)}"
                      @create-lead="${this._createCognismLeadInCRM}"
                      .showCreateContact="${this.showCreateContacts(this.integrationName, this.integrations, this.companyExists)}"
                      @create-contact="${this._createCognismContactInCRM}"
                    ></cognism-person-action-button>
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
                    preview profiles
                  </div>
                ` : null}

                <div>
                  ${numberHelpers.formatNumberWithCommas(this.endpointMinuteRequestsLeft)} / ${numberHelpers.formatNumberWithCommas(this.rateLimitEndpointMinute)} API reqs/min
                </div>
              </div>
            ` : null}

            <div class="flex row jcc">
              <cursor-pagination-list
                @cursor-change="${this._onCursorChange}"
                .disabled="${this.loading}"
                .showFirstPage="${this.cursorStack.length > 0}"
                .previousCursor="${this.cursorStack.length ? this.cursorStack[this.cursorStack.length-1] : null}"
                .nextCursor="${this.lastReturnedKey}">
              </cursor-pagination-list>
            </div>
          ` : html`
            ${!this.loading ? html`
              <p class="c80 tac">
                ${this.hasCognismSearchFilter ? html`
                  <p>
                    Cognism has no contact data for ${this._activeDomainName(this.domain, this.host)}  matching the provided filters.
                  </p>

                  <vaadin-button @click="${this._clearCognismFilters}" ?disabled="${this.loading}">
                    Clear Filters
                  </vaadin-button>
                ` : html`
                  Cognism has no contact data for ${this._activeDomainName(this.domain, this.host)}.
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
                    ${this.bulkCreateStatusByPerson[person.id] === 'success' ? html`
                      <vaadin-icon icon="lumo:checkmark" style="color:green;"></vaadin-icon>
                    ` : this.bulkCreateStatusByPerson[person.id] === 'errored' ? html`
                      <vaadin-icon icon="lumo:error" style="color:red;"></vaadin-icon>
                    ` : null}
                  </div>

                  <div>
                    <vaadin-horizontal-layout style="align-items: center;" theme="spacing">
                      <vaadin-vertical-layout style="line-height: var(--lumo-line-height-s);">
                        <div>${person.fullName}</div>

                        <div class="lumo-subscript">
                          ${person.jobTitle}
                        </div>
                      </vaadin-vertical-layout>
                    </vaadin-horizontal-layout>

                    ${this.bulkCreateErrorsByPerson[person.id] ? html`
                      <div class="red mt025">
                        ${this.bulkCreateErrorsByPerson[person.id]}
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
                  <vaadin-button @click="${this._onBulkCreateIntegrationLeadsConfirmation}" theme="primary" ?disabled="${this.loading}">Bulk Create ${this.selectedPeople.length} ${this.integrationName} Leads</vaadin-button>
                ` : null}
              </div>
            </div>
          `, [this.loading, this.crmBulkCreationComplete, this.bulkCreateStatusByPerson, this.bulkCreateErrorsByPerson])}>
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
                    ${this.bulkCreateStatusByPerson[person.id] === 'success' ? html`
                      <vaadin-icon icon="lumo:checkmark" style="color:green;"></vaadin-icon>
                    ` : this.bulkCreateStatusByPerson[person.id] === 'errored' ? html`
                      <vaadin-icon icon="lumo:error" style="color:red;"></vaadin-icon>
                    ` : null}
                  </div>

                  <div>
                    <vaadin-horizontal-layout style="align-items: center;" theme="spacing">
                      <vaadin-vertical-layout style="line-height: var(--lumo-line-height-s);">
                        <div>${person.fullName}</div>

                        <div class="lumo-subscript">
                          ${person.jobTitle}
                        </div>
                      </vaadin-vertical-layout>
                    </vaadin-horizontal-layout>

                    ${this.bulkCreateErrorsByPerson[person.id] ? html`
                      <div class="red mt025">
                        ${this.bulkCreateErrorsByPerson[person.id]}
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
                  <vaadin-button @click="${this._onBulkCreateIntegrationContactsConfirmation}" theme="primary" ?disabled="${this.loading}">Bulk Create ${this.selectedPeople.length} ${this.integrationName} Contacts</vaadin-button>
                ` : null}
              </div>
            </div>
          `, [this.loading, this.crmBulkCreationComplete, this.bulkCreateStatusByPerson, this.bulkCreateErrorsByPerson])}>
        </vaadin-dialog>
      ` : null}
    `;
  }

  static get properties() {
    return {
      account: { type: Object },
      availableCognismContacts: { type: Array },
      bulkCreateErrorsByPerson: { type: Object },
      bulkCreateStatusByPerson: { type: Object },
      columnMenuItems: { type: Array },
      crmBulkCreationComplete: { type: Boolean },
      cursor: { type: String },
      cursorStack: { type: Array },
      domain: { type: Object },
      emailQualityFilter: { type: Object },
      enabledIntegrations: { type: Object },
      error: { type: String },
      features: { type: Object },
      hasCognismSearchFilter: { type: Boolean },
      host: { type: String },
      integrationMeta: { type: Object },
      integrationName: { type: String },
      integrations: { type: Array },
      isOpen: { type: Boolean },
      jobTitleFilter: { type: String },
      loading: { type: Boolean },
      page: { value: 0 },
      pageSize: { type: Number },
      selectedPeople: { type: Array },
      showHeader: { type: Boolean },
      showContactMultiSelectActions: { type: Boolean },
      total: { type: Number },
      tld1: { type: String },
    };
  }

  constructor() {
    super();

    /** @type {object} */
    this.account = {};
    /** @type {array} */
    this.availableCognismContacts = [];
    /** @type {array} */
    this.availableEmailQualityFilters = [
      {
        label: "Medium",
        value: "medium",
      },
      {
        label: "High",
        value: "high",
      },
      {
        label: "High Plus",
        value: "highPlus",
      },
    ];
    /** @type {array} */
    this.columnMenuItems = [
      { text: 'Name', checked: true, key: 'fullName' },
      { text: 'Title', checked: true, key: 'jobTitle' },

      { text: 'Has City', checked: false, key: 'hasCity' },
      { text: 'Has Crunchbase URL', checked: false, key: 'hasCrunchbaseUrl' },
      { text: 'Has Country', checked: false, key: 'hasCountry' },
      { text: 'Has Direct Phone Numbers', checked: false, key: 'hasDirectPhoneNumbers' },
      { text: 'Has Email', checked: false, key: 'hasEmail' },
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
    ];
    /** @type {string} */
    this.cursor = '';
    /** @type {array} */
    this.cursorStack = [];
    /** @type {object} */
    this.domain = {};
    /** @type {object} */
    this.emailQualityFilter = {
      // Do not show "medium" quality emails by default.
      high: true,
      highPlus: true,
    };
    /** @type {object} */
    this.enabledIntegrations = {};
    /** @type {object} */
    this.features = {};
    /** @type {boolean} */
    this.hasCognismSearchFilter = false;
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
    this.isOpen = false;
    /** @type {boolean} */
    this.showContactMultiSelectActions = false;
    /** @type {array} */
    this.selectedPeople = [];
    /** @type {string} */
    this.host = '';
    /** @type {string} */
    this.tld1 = '';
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
        case 'cursor':
        case 'jobTitleFilter':
        case 'emailQualityFilter':
          this._searchForContacts();
          break;
        case 'integrations':
          let meta = {};
          let baseUrl = 'https://app.cognism.com';

          if (this.integrations) {
            for (let i=0; i<this.integrations.length; i++) {
              if (this.integrations[i].name === 'cognism') {
                meta = JSON.parse(this.integrations[i].meta)

                if (this.integrations[i].url && this.integrations[i].url.length) {
                  baseUrl = this.integrations[i].url.replace(/\/+$/, '');
                }

                break;
              }
            }
          }

          this.integrationMeta = meta;
          this.cognismBaseURL = baseUrl;
      }
    });
  }

  _accountChanged(account) {
    // Restore list of columns to display from account meta.
    if (account && account.cactd && account.cactd.length) {
      // This code updates this.columnMenuItems before the list of contacts is fetched from Cognism (which takes multiple seconds).
      // As a result, the change is applied before the list of contacts is rendered (and doesn't need to be assigned back to this.columnMenuItems)
      this.columnMenuItems.map((item) => item.checked = account.cactd.includes(item.key));
    }
  }

  _domainChanged(domain) {
    // Clear previous values.
    this.availableCognismContacts = [];
    this.error = '';
    this.cursor = '';
    this.cursorStack = [];

    if (domain && domain.name && domain.name.length) {
      this._searchForContacts();
    }
  }

  _hasError(error) {
    return error && error.length;
  }

  _searchForContacts() {
    if (this.isOpen && this.enabledIntegrations['cognism']) {
      this._jobTitleFilterChangedHandler ||= debounce((_) => {
        let domainName = this._activeDomainName(this.domain, this.host);
        if (domainName) {
          this.error = '';
          let hasFilter = false;

          let p = {
            account: {
              domains: [domainName],
            },
            // Fetch only 10 contacts at a time to reduce "preview profile" usage.
            indexSize: 10,
          };

          if (this.cursor && this.cursor.length) {
            p.lastReturnedKey = this.cursor;
          }

          if (this.jobTitleFilter.trim().length) {
            p.jobTitles = this.jobTitleFilter.trim().split(',');
            hasFilter = true;
          }

          if (this.emailQualityFilter && Object.keys(this.emailQualityFilter).length) {
            p.emailQuality = this.emailQualityFilter;
            hasFilter = true;
          }

          this.hasCognismSearchFilter = hasFilter;
          this.dispatch('updateLoading', true);
          this.apiChromeCognismSearchForContacts(p).then(data => {
            this.dispatch('updateLoading', false);
            if (data) {
              if (data.error && data.error.length) {
                let error = data.error;
                this.error = error;
                this.availableCognismContacts = [];
                throw new Error(error);
              } else if (data.result) {
                if (data.result.results && data.result.results.length) {
                  this.total = data.result.totalResults;
                  this.availableCognismContacts = data.result.results;
                } else {
                  this.availableCognismContacts = [];
                }

                this.lastReturnedKey = data.result.lastReturnedKey;
                this.endpointMinuteRequestsLeft = data.result.endpoint_minute_requests_left || 0;
                this.rateLimitEndpointMinute = data.result.rate_limit_endpoint_minute || 0;

                this.previewProfileLimit = data.result.result_limit || 0;
                this.previewProfilesRemaining = data.result.result_limit_remaining || 0;
              }
            }
          });
        }
      }, 250);

      this._jobTitleFilterChangedHandler();
    }
  }

  _clearCognismFilters() {
    this.jobTitleFilter = '';

    // Enable all "Email Quality" checkboxes.
    let emailQualityFilter = {};
    this.availableEmailQualityFilters.forEach(f => emailQualityFilter[f.value] = true);
    this.emailQualityFilter = emailQualityFilter;
  }

  _hasContacts(availableCognismContacts) {
    return availableCognismContacts && availableCognismContacts.length;
  }

  _createCognismLeadInCRM(e) {
    if (e && e.detail && e.detail.person) {
      this.dispatchEvent(new CustomEvent('create-cognism-lead', {
        composed: true,
        bubbles: true,
        detail: {
          lead: e.detail.person,
        },
      }));
    }
  }

  _createCognismContactInCRM(e) {
    if (e && e.detail && e.detail.person) {
      this.dispatchEvent(new CustomEvent('create-cognism-contact', {
        composed: true,
        bubbles: true,
        detail: {
          contact: e.detail.person,
        },
      }));
    }
  }

  _onCursorChange(e) {
    if (e && e.detail) {
      // Check to see if the cursor is already on the stack.
      // If it isn't, then add it.  If it is, then remove it.
      let cursor = e.detail.cursor;
      if (cursor === '') {
        this.cursorStack = [];
      } else {
        let index = this.cursorStack.indexOf(cursor);
        if (index === -1) {
          this.cursorStack.push(cursor);
        } else {
          this.cursorStack.splice(index, 1);
          cursor = this.cursorStack.length ? this.cursorStack[this.cursorStack.length -1]: '';
        }
      }

      this.cursor = cursor;
    }
  }

  _saveCognismAccountColumnsToDisplay(columnMenuItems) {
    let filteredKeys = columnMenuItems.filter(item => item.checked).map(item => item.key);

    this.apiSaveCognismAccountColumnsToDisplay(filteredKeys);
  }

  columnWidth(menuItem) {
    switch (menuItem.key) {
      case 'fullName':
        return '12em';
      case 'jobTitle':
        return '20em';
      default:
        return '5em';
    }
  }

  // https://app-staging.cognism.com/search/prospects/persons/d3e2ef3b-12ca-3d23-acc0-a1dbc639b8dd
  _openPersonInCognism(e) {
    if (e && e.detail && e.detail.person) {
      let person = e.detail.person;
      openInNewTab(`${this.cognismBaseURL}/search/prospects/persons/${person.id}`);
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

    this.dispatch('updateLoading', false);
    this.crmBulkCreationComplete = true;
  }

  async _onBulkCreateIntegrationLeadsConfirmation(e) {
    let newTokenMap = {}

    // Disable buttons
    this.dispatch('updateLoading', true);

    let domainName = this._activeDomainName(this.domain, this.host);
    for (const person of this.selectedPeople) {
      await this.apiCreateSalesforceLeadFromCognism(domainName, person).then((data) => {
        if (data && data.error && data.error.length) {
          this.bulkCreateErrorsByPerson[person.id] = data.error;
          this.bulkCreateErrorsByPerson = Object.assign({}, this.bulkCreateErrorsByPerson);
          this.bulkCreateStatusByPerson[person.id] = 'errored';
        }

        if (data && data.new_salesforce_identifier_token_map) {
          this.bulkCreateStatusByPerson[person.id] = 'success';

          for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
            newTokenMap[key] = value;
          }
        }

        this.bulkCreateStatusByPerson = Object.assign({}, this.bulkCreateStatusByPerson);
      });
    }

    this.dispatch('updateLoading', false);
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

    this.dispatch('updateLoading', false);
    this.crmBulkCreationComplete = true;
  }

  async _onBulkCreateIntegrationContactsConfirmation(e) {
    let newTokenMap = {}

    // Disable buttons
    this.dispatch('updateLoading', true);

    let domainName = this._activeDomainName(this.domain, this.host);
    for (const person of this.selectedPeople) {
      await this.apiCreateSalesforceContactFromCognism(domainName, person).then((data) => {
        if (data && data.error && data.error.length) {
          this.bulkCreateErrorsByPerson[person.id] = data.error;
          this.bulkCreateErrorsByPerson = Object.assign({}, this.bulkCreateErrorsByPerson);
          this.bulkCreateStatusByPerson[person.id] = 'errored';
        }

        if (data && data.new_salesforce_identifier_token_map) {
          this.bulkCreateStatusByPerson[person.id] = 'success';

          for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
            newTokenMap[key] = value;
          }
        }

        this.bulkCreateStatusByPerson = Object.assign({}, this.bulkCreateStatusByPerson);
      });
    }

    this.dispatch('updateLoading', false);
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
}

customElements.define(CognismContactList.is, CognismContactList);