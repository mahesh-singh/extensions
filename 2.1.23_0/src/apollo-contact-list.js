import { html, css, LitElement } from 'lit';

import '@vaadin/avatar';
import '@vaadin/button';
import '@vaadin/checkbox';
import '@vaadin/details';
import '@vaadin/dialog';
import { dialogRenderer } from '@vaadin/dialog/lit.js';
import '@vaadin/form-layout';
import '@vaadin/grid';
import '@vaadin/grid/vaadin-grid-selection-column.js';
import { columnBodyRenderer } from '@vaadin/grid/lit.js';
import '@vaadin/horizontal-layout';
import '@vaadin/icon';
import '@vaadin/multi-select-combo-box';
import '@vaadin/select';
import '@vaadin/text-field';
import '@vaadin/vertical-layout';

import './apollo-person-action-button.js';
import './icons.js';
import { sharedStyles } from './utils/shared-styles.js';
import { immutableHelpers } from './utils/immutable-helpers';
import { badge } from '@vaadin/vaadin-lumo-styles/badge';
import './pagination-list';
import { APIFetcherMixin } from './utils/api-fetcher-mixin';
import { BaseElement } from './utils/base-mixin.js';
import { StateMixin } from './utils/state-mixin';
import { numberHelpers } from './utils/number-helpers';
import { debounce } from './utils/debouncer';
import { openInNewTab } from './utils/url-helpers';

export class ApolloContactList extends APIFetcherMixin(StateMixin(BaseElement)) {
  static get is() {
    return 'apollo-contact-list';
  }

  static get styles() {
    return [
      sharedStyles,
      badge,
      css`
        :host {
          width: 100%;
        }

        .filter {
          width: 300px;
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

        .apolloerror {
          color: white;
          background-color: #ef5350;
          padding: 0.5em;
          border-radius: 3px;
          text-align: center;
        }
      `,
    ] ;
  }

  render() {
    return html`
      ${this.enabledIntegrations['apollo'] ? html`
        <div class="loading flex col aic mb0 mt05" loading="${this.loading}">
          <vaadin-progress-bar indeterminate></vaadin-progress-bar>
        </div>

        <vaadin-details
          id="people"
          ?opened="${this.peopleOpened}"
          @opened-changed="${(e) => {
            if (e.detail.value !== this.peopleOpened ) {
              this.peopleOpened = e.detail.value;
              if (typeof(this.accountPeopleOpened) !== 'undefined') {
                this.apiSaveApolloPeopleOpened(e.detail.value);
              }
            }
          }}"
          class="mt0 pt0">
          <div slot="summary">
            <div>Apollo.io People</div>
            <div class="lumo-subscript mt05">
              A person represents a person in Apollo's database.
            </div>
          </div>

          <div>
            ${this._hasError(this.error) ? html`
              <p class="apolloerror mt0">${this.error}</p>
            ` : html`
              <div class="flex row jcsb aie col responsive mb4p">
                <div>
                  <vaadin-text-field
                    class="filter"
                    placeholder="Filter people on job titles"
                    helper-text="Separate multiple job titles by commas."
                    value="${this.peopleJobTitleFilter}"
                    clear-button-visible
                    @value-changed="${(e) => (this.peopleJobTitleFilter = e.detail.value)}">
                    <vaadin-icon slot="prefix" icon="vaadin:search"></vaadin-icon>
                  </vaadin-text-field>
                </div>

                <div class="flex responsive ${this.showPeopleMultiSelectActions ? "col aie" : "row"}">
                  ${this.showPeopleMultiSelectActions ? html`
                    ${this.showCreateLeads(this.integrationName, this.integrations) ? html`
                      <vaadin-button @click="${this._showBulkCreateIntegrationLeads}" theme="small" ?disabled="${this.loading}">Create Leads</vaadin-button>
                    ` : null}

                    ${this.showCreateContacts(this.integrationName, this.integrations, this.companyExists) ? html`
                      <vaadin-button @click="${this._showBulkCreateIntegrationContacts}" theme="small" ?disabled="${this.loading}">Create Contacts</vaadin-button>
                    ` : null}

                    <vaadin-button @click="${this._showBulkSaveAsApolloContacts}" theme="small" ?disabled="${this.loading}">Create Apollo.io Contacts</vaadin-button>
                  ` : null}

                  <vaadin-context-menu
                    open-on="click"
                    .items="${this.peopleColumnMenuItems}"
                    @item-selected="${(e) => {
                      const value = e.detail.value;
                      this.peopleColumnMenuItems = this.peopleColumnMenuItems.map((item) =>
                        item.key === value.key ? { ...item, checked: !value.checked } : item
                      );

                      this._saveApolloPeopleColumnsToDisplay(this.peopleColumnMenuItems);
                    }}"
                  >
                    <vaadin-button theme="icon small">
                      <vaadin-icon icon="dashboard:view-column" slot="prefix"></vaadin-icon>
                    </vaadin-button>
                  </vaadin-context-menu>
                </div>
              </div>

              ${this._hasPeople(this.availableApolloPeople) ? html`
                <vaadin-grid
                  id="peopleGrid"
                  .items="${this.availableApolloPeople}"
                  all-rows-visible
                  theme="compact"
                  @selected-items-changed="${(e) => {
                    this.showPeopleMultiSelectActions = (e.detail.value.length > 0);
                  }}"
                >
                  <vaadin-grid-selection-column></vaadin-grid-selection-column>

                  ${this.peopleColumnMenuItems.map(menuItem => html`
                    ${menuItem.key === 'email' ? html`
                      <vaadin-grid-column
                        auto-width
                        resizable
                        header="${menuItem.text}"
                        ${columnBodyRenderer(this.generateColumnBodyRenderer(menuItem))}
                        .hidden="${!menuItem.checked}">
                      </vaadin-grid-column>
                    ` : html`
                      <vaadin-grid-column
                        width="${this.columnWidth(menuItem)}"
                        flex-grow="1"
                        resizable
                        header="${menuItem.text}"
                        ${columnBodyRenderer(this.generateColumnBodyRenderer(menuItem))}
                        .hidden="${!menuItem.checked}">
                      </vaadin-grid-column>
                    `}
                  `)};

                  <vaadin-grid-column
                    header="Action"
                    width="4em"
                    resizable
                    ${columnBodyRenderer((person) => html`
                      <div style="display: flex; justify-content: flex-end">
                        <apollo-person-action-button
                          .person="${person}"
                          .integrationName="${this.integrationName}"
                          @open-in-apollo="${this._openPersonInApollo}"
                          @open-in-linkedin="${this._openPersonInLinkedIn}"
                          @save-as-apollo-contact="${this._saveAsApolloContact}"
                          showSaveAsContact
                          .showCreateLead="${this.showCreateLeads(this.integrationName, this.integrations)}"
                          @create-lead="${this._createApolloLeadInCRM}"
                          .showCreateContact="${this.showCreateContacts(this.integrationName, this.integrations, this.companyExists)}"
                          @create-contact="${this._createApolloContactInCRM}"
                        ></apollo-person-action-button>
                      </div>
                    `, [])}
                    frozen-to-end
                    text-align="end">
                  </vaadin-grid-column>
                </vaadin-grid>

                <div class="ratelimit flex row jcsb">
                  ${this.total ? html`
                    <div>
                      ${numberHelpers.formatNumberWithCommas(this.total)} people
                    </div>
                  ` : null}

                  <div>
                    Apollo.io API rate limits:
                    &nbsp;
                    ${this.rateLimitMinute ? html`
                      minutely requests: ${this.minuteRequestsLeft} of ${this.rateLimitMinute} remaining
                      &nbsp;
                    ` : null}
                  </div>
                </div>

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
                    ${this._hasFilter(this.peopleJobTitleFilter) ? html`
                      <div class="flex col aic">
                        <p>
                          Apollo.io has no people for ${this._activeDomainName(this.domain, this.host)} matching the provided filters.
                        </p>

                        <vaadin-button @click="${e => this.peopleJobTitleFilter = ''}">Clear Filters</vaadin-button>
                      </div>
                    ` : html`
                      Apollo.io has no people for ${this._activeDomainName(this.domain, this.host)}.
                    `}
                  </p>
                ` : null}
              `}
            `}
          </div>
        </vaadin-details>

        <vaadin-details
          id="contacts"
          @opened-changed="${(e) => {
            if (e.detail.value !== this.contactsOpened) {
              this.contactsOpened = e.detail.value;
              if (typeof(this.accountContactsOpened) !== 'undefined') {
                this.apiSaveApolloContactsOpened(e.detail.value);
              }
            }
          }}"
          ?opened="${this.contactsOpened}">
          <div slot="summary">
            <div>Apollo.io Contacts</div>
            <div class="lumo-subscript mt05">
              A Contact is a person your team has explicitly added to your Apollo database. It can be from prospected from Apollo, manually added by your team, or created by the API.
              Retrieving contacts requires extra API calls, so keep this section closed to preserve Apollo API calls.
            </div>
          </div>

          <div>
            ${this._hasError(this.error) ? html`
              <p class="red mt0">${this.error}</p>
            ` : html`
              ${this._hasContacts(this.availableApolloContacts) ? html`
                ${this.integrationMeta.acsi || this.integrationMeta.ali || this.integrationMeta.asi || this.integrationMeta.aeai || this.integrationMeta.aiu ? html`
                  <div class="apiwarning">
                    Your Apollo.io API key is unable to access the following:

                    <ul>
                      ${this.integrationMeta.acsi ? html`<li>Contact Stages</li>` : null}
                      ${this.integrationMeta.ali ? html`<li>Lists</li>` : null}
                      ${this.integrationMeta.asi ? html`<li>Sequences</li>` : null}
                      ${this.integrationMeta.aeai ? html`<li>Email Accounts</li>` : null}
                      ${this.integrationMeta.aiu ? html`<li>Users</li>` : null}
                    </ul>

                    Please have your admin visit <a class="cpoint" href="https://storeleads.app/dashboard/integrations" target="_blank">the Integrations page</a> and click on Apollo.io for more information.
                  </div>
                ` : null}

                <div class="flex row jcsb aie">
                  <div>
                  </div>

                  <div class="flex row">
                    ${this.showContactMultiSelectActions ? html`
                      <vaadin-button @click="${this._showBulkAddToSequence}" theme="small" class="mr05" ?disabled="${this.loading}">Add to Sequence</vaadin-button>
                    ` : null}

                    <vaadin-context-menu
                      open-on="click"
                      .items="${this.contactColumnMenuItems}"
                      @item-selected="${(e) => {
                        const value = e.detail.value;
                        this.contactColumnMenuItems = this.contactColumnMenuItems.map((item) =>
                          item.key === value.key ? { ...item, checked: !value.checked } : item
                        );

                        this._saveApolloContactColumnsToDisplay(this.contactColumnMenuItems);
                      }}"
                    >
                      <vaadin-button theme="icon small">
                        <vaadin-icon icon="dashboard:view-column" slot="prefix"></vaadin-icon>
                      </vaadin-button>
                    </vaadin-context-menu>
                  </div>
                </div>

                <vaadin-grid
                  id="contactsGrid"
                  .items="${this.availableApolloContacts}"
                  all-rows-visible
                  @selected-items-changed="${(e) => {
                    this.showContactMultiSelectActions = (e.detail.value.length > 0);
                  }}"
                  theme="compact wrap-cell-content">
                  <vaadin-grid-selection-column></vaadin-grid-selection-column>

                  ${this.contactColumnMenuItems.map(menuItem => html`
                    <vaadin-grid-column
                      width="${this.columnWidth(menuItem)}"
                      flex-grow="1"
                      resizable
                      header="${menuItem.text}"
                      ${columnBodyRenderer(this.generateColumnBodyRenderer(menuItem))}
                      .hidden="${!menuItem.checked}">
                    </vaadin-grid-column>
                  `)};

                  <vaadin-grid-column
                    header="Action"
                    width="4em"
                    resizable
                    ${columnBodyRenderer((contact) => html`
                      <div style="display: flex; justify-content: flex-end">
                        <apollo-person-action-button
                          .person="${contact}"
                          @open-in-apollo="${this._openContactInApollo}"
                          @open-in-linkedin="${this._openPersonInLinkedIn}"
                          showChangeContactStage
                          @change-contact-stage="${this._showChangeContactStage}"
                          showChangeContactLabels
                          @change-contact-labels="${this._showChangeContactLabels}"
                          ?showAddContactToSequence="${this._integrationHasSequences(this.integrationMeta)}"
                          @add-contact-to-sequence="${this._showAddContactToSequenceDialog}"
                          ?showRemoveContactFromSequence="${this._contactHasSequences(contact)}"
                          @remove-contact-from-sequence="${this._showRemoveContactFromSequenceDialog}"
                        ></apollo-person-action-button>
                      </div>
                    `)}
                    frozen-to-end
                    text-align="end">
                  </vaadin-grid-column>
                </vaadin-grid>

                <div class="ratelimit flex row jcsb">
                  ${this.contactsTotal ? html`
                    <div>
                      ${numberHelpers.formatNumberWithCommas(this.contactsTotal)} contacts
                    </div>
                  ` : null}

                  <div>
                    Apollo.io API rate limits
                    &nbsp;
                    ${this.rateLimitMinute ? html`
                      minutely requests: ${this.minuteRequestsLeft} of ${this.rateLimitMinute} remaining
                      &nbsp;
                    ` : null}
                  </div>
                </div>

                <div class="flex row jcc">
                  <pagination-list
                    @page-change="${this._onContactsPageChange}"
                    .disabled="${this.loading}"
                    .page="${this.contactsPage}"
                    .pageSize="${this.contactsPageSize}"
                    .total="${this.contactsTotal}"></pagination-list>
                </div>
              ` : html`
                ${!this.loading ? html`
                  <p class="c80 tac">
                    There are no Apollo.io contacts for ${this._activeDomainName(this.domain, this.host)}.
                  </p>
                ` : null}
              `}
            `}
          </div>
        </vaadin-details>

        <vaadin-dialog
          id="createContactDialog"
          ${dialogRenderer(() => html`
            <div class="mw600">
              <h3>Save Apollo.io Contact</h3>
              <p class="mt0 lumo-subscript">
                Save person as a contact within Apollo.io. This will use an Apollo.io credit if the email address is retrieved from Apollo.io (see Email section below).
              </p>

              <p class="mb05 lumo-subscript">
                Note: Apollo does not run any deduplication when creating contacts. If your record contains the same email or name+company as an existing contact, Apollo will create a new contact instead of updating the existing contact.
              </p>

              <vaadin-form-layout .responsiveSteps="${this.createContactResponsiveSteps}">
                <vaadin-text-field
                  label="First Name"
                  .value="${this.newContactFirstName}"
                  @value-changed="${(e) => (this.newContactFirstName = e.detail.value)}">
                </vaadin-text-field>

                <vaadin-text-field
                  label="Last Name"
                  .value="${this.newContactLastName}"
                  @value-changed="${(e) => (this.newContactLastName = e.detail.value)}">
                </vaadin-text-field>

                <vaadin-text-field
                  label="Company Name"
                  .value="${this.newContactOrganizationName}"
                  @value-changed="${(e) => (this.newContactOrganizationName = e.detail.value)}">
                </vaadin-text-field>

                <vaadin-text-field
                  label="Title"
                  .value="${this.newContactTitle}"
                  @value-changed="${(e) => (this.newContactTitle = e.detail.value)}">
                </vaadin-text-field>

                <vaadin-text-field
                  label="Website URL"
                  .value="${this.newContactWebsiteURL}"
                  @value-changed="${(e) => (this.newContactWebsiteURL = e.detail.value)}">
                </vaadin-text-field>

                <vaadin-text-field
                  label="Email"
                  .value="${this.newContactEmail}"
                  @value-changed="${(e) => (this.newContactEmail = e.detail.value)}">
                  <div slot="helper">
                    If blank, email will be fetched from Apollo.
                    ${this.newContactEmail === '' ? html`
                      <div class="red mt05">
                        If this field is blank, an Apollo.io credit will be used to retrieve the email address for this person when the
                        contact is created.
                      </div>
                    ` : this.isEmailDomainMismatch(this.tld1, this.newContactEmail) ? html`
                      <div class="red mt05">
                        Warning: the email address for this contact does not end in ${this.tld1}. After the contact
                        is created, Apollo will not return it in searches for this domain but you'll still be able
                        to find the contact by searching within the Apollo.io UI.
                      </div>
                    ` : null}
                  </div>
                </vaadin-text-field>

                <vaadin-select
                  label="Contact Stage"
                  .items="${this.contactStagesForSelect}"
                  .value="${this.newContactStage}"
                  @value-changed="${(e) => (this.newContactStage = e.detail.value)}">
                >
                  ${this.integrationMeta.acsi ? html`
                    <div slot="helper">
                      <span style="color:red">Your Apollo.io API key cannot access lists. Please have your administrator visit <a class="cpoint" href="https://storeleads.app/dashboard/integrations" target="_blank">the Integrations page</a> and click on Apollo.io for more information.</span>
                    </div>
                  ` : null}
                </vaadin-select>

                <vaadin-multi-select-combo-box
                  autocomplete="off"
                  label="List"
                  .items="${this.contactLabelsForSelect}"
                  .selectedItems="${this.newContactLabels || []}"
                  @selected-items-changed="${(e) => (this.newContactLabels = e.detail.value)}"
                  item-label-path="label"
                  item-id-path="value">
                  <div slot="helper">
                    ${this.integrationMeta.ali ? html`
                      <span style="color:red">Your Apollo.io API key cannot access lists. Please have your administrator visit <a class="cpoint" href="https://storeleads.app/dashboard/integrations" target="_blank">the Integrations page</a> and click on Apollo.io for more information.</span>
                    ` : html`
                      New lists can be added after the contact is created.
                    `}
                  </div>
                </vaadin-multi-select-combo-box>
              </vaadin-form-layout>

              <div class="buttons jcsb mt1">
                <vaadin-button @click="${this._hideCreateContactDialog}">Cancel</vaadin-button>
                <vaadin-button @click="${this._onCreateContactConfirmation}" theme="primary">Create</vaadin-button>
              </div>
            </div>
          `, [this.newContactEmail])}>
        </vaadin-dialog>

        <vaadin-dialog
          id="bulkCreateContactDialog"
          ${dialogRenderer((dialog) => html`
            <div class="mw600">
              <h3>Bulk Save Apollo.io Contacts</h3>

              <p class="mt0 lumo-subscript-medium">
                Are you sure that you want to create ${this.selectedPeople.length} contacts in Apollo.io?
              </p>

              <p class="mb0 lumo-subscript">
                Note: Apollo does not run any deduplication when creating contacts. If your records contains the same email or name+company as an existing contact, Apollo will create a new contact instead of updating the existing contact.
              </p>

              ${this.isAnyEmailDomainMismatch(this.tld1, this.selectedPeople) ? html`
                <div class="red mt05">
                  Warning: the email address for at least one contact does not end in ${this.tld1}. After the contact
                  is created, Apollo will not return it in searches for this domain but you'll still be able
                  to find the contact by searching within the Apollo.io UI.
                </div>
              ` : null}

              <vaadin-form-layout .responsiveSteps="${this.createContactResponsiveSteps}">
                <vaadin-select
                  label="Contact Stage"
                  .items="${this.contactStagesForSelect}"
                  value="${this.newContactStage}"
                  @value-changed="${(e) => (this.newContactStage = e.detail.value)}">
                  ${this.integrationMeta.acsi ? html`
                    <div slot="helper">
                      <span style="color:red">Your Apollo.io API key cannot access lists. Please have your administrator visit <a class="cpoint" href="https://storeleads.app/dashboard/integrations" target="_blank">the Integrations page</a> and click on Apollo.io for more information.</span>
                    </div>
                  ` : null}
                </vaadin-select>

                <vaadin-multi-select-combo-box
                  autocomplete="off"
                  label="List"
                  .items="${this.contactLabelsForSelect}"
                  .selectedItems="${this.newContactLabels || []}"
                  @selected-items-changed="${(e) => (this.newContactLabels = e.detail.value)}">
                  item-label-path="label"
                  item-id-path="value">
                  <div slot="helper">
                    ${this.integrationMeta.ali ? html`
                      <span style="color:red">Your Apollo.io API key cannot access lists. Please have your administrator visit <a class="cpoint" href="https://storeleads.app/dashboard/integrations" target="_blank">the Integrations page</a> and click on Apollo.io for more information.</span>
                    ` : html`
                      New lists can be added after the contact is created.
                    `}
                  </div>
                </vaadin-multi-select-combo-box>
              </vaadin-form-layout>

              <div class="buttons jcsb mt1">
                <vaadin-button @click="${this._hideBulkCreateContactDialog}" ?disabled="${this.loading}">Cancel</vaadin-button>
                <vaadin-button @click="${this._onBulkCreateContactConfirmation}" theme="primary" ?disabled="${this.loading}">Bulk Create ${this.selectedPeople.length} Contacts</vaadin-button>
              </div>
            </div>
          `, [this.loading])}>
        </vaadin-dialog>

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
                    ${this.personColumnBodyRenderer(person)}
                    ${this.bulkCreateErrorsByPerson[person.id] ? html`
                      <div class="red mt025">
                        ${this.bulkCreateErrorsByPerson[person.id]}
                      </div>
                    ` : null}
                  </div>
                </vaadin-horizontal-layout>
              `)}

              <div class="buttons jcsb mt1">
                <vaadin-button @click="${this._hideBulkCreateIntegrationLeads}" ?disabled="${this.loading}" theme="contrast bordered">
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
                    ${this.bulkCreateStatusByPerson[person.id] === 'success' ? html`
                      <vaadin-icon icon="lumo:checkmark" style="color:green;"></vaadin-icon>
                    ` : this.bulkCreateStatusByPerson[person.id] === 'errored' ? html`
                      <vaadin-icon icon="lumo:error" style="color:red;"></vaadin-icon>
                    ` : null}
                  </div>

                  <div>
                    ${this.personColumnBodyRenderer(person)}
                    ${this.bulkCreateErrorsByPerson[person.id] ? html`
                      <div class="red mt025">
                        ${this.bulkCreateErrorsByPerson[person.id]}
                      </div>
                    ` : null}
                  </div>
                </vaadin-horizontal-layout>
              `)}

              <div class="buttons jcsb mt1">
                <vaadin-button @click="${this._hideBulkCreateIntegrationContacts}" ?disabled="${this.loading}" theme="contrast bordered">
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

        <vaadin-dialog
          id="bulkAddToSequenceDialog"
          ${dialogRenderer((dialog) => html`
            <div class="mw600">
              <h3>Bulk Add to Sequence</h3>

              <p class="mt0 lumo-subscript-medium">
                Choose the sequence(s) to add to the ${this.selectedContacts.length} selected contacts.
              </p>

              <vaadin-list-box
                label="Sequences"
                multiple
                .selectedValues="${this.newContactSequenceOffsets || []}"
                @selected-values-changed="${(e) => (this.newContactSequenceOffsets = e.detail.value)}"
                class="mt1">
                ${this.sequencesForSelect.map(sequence => html`
                  <vaadin-item value="${sequence.value}">${sequence.label}</vaadin-item>
                `)}
              </vaadin-list-box>

              <vaadin-select
                label="Send Email From"
                .items="${this.emailAccountsForSelect}"
                value="${this.newContactSequenceEmailAccount}"
                @value-changed="${(e) => (this.newContactSequenceEmailAccount = e.detail.value)}">
              </vaadin-select>

              <div class="lumo-subscript mt1">Options</div>

              <vaadin-checkbox
                ?checked="${this.newContactSequenceSequenceNoEmail}"
                @checked-changed="${(e) => (this.newContactSequenceSequenceNoEmail = e.detail.value)}">
                <label slot="label">Sequence the contact even if they do not have an email.</label>
              </vaadin-checkbox>

              <vaadin-checkbox
                ?checked="${this.newContactSequenceSequenceActiveInOtherCampaigns}"
                @checked-changed="${(e) => (this.newContactSequenceSequenceActiveInOtherCampaigns = e.detail.value)}">
                <label slot="label">Sequence the contact even if they are active or paused in another sequence.</label>
              </vaadin-checkbox>

              <vaadin-checkbox
                ?checked="${this.newContactSequenceSequenceFinishedInOtherCampaigns}"
                @checked-changed="${(e) => (this.newContactSequenceSequenceFinishedInOtherCampaigns = e.detail.value)}">
                <label slot="label">Sequence the contact even if they already finished another sequence.</label>
              </vaadin-checkbox>

              <div class="buttons jcsb mt1">
                <vaadin-button @click="${this._hideBulkAddToSequenceDialog}" ?disabled="${this.loading}">Cancel</vaadin-button>
                <vaadin-button @click="${this._onBulkAddToSequenceConfirmation}" theme="primary" ?disabled="${this.loading || this.newContactSequenceOffsets.length === 0}">Add ${this.selectedContacts.length} Contacts to Sequence(s)</vaadin-button>
              </div>
            </div>
          `, [this.loading, this.newContactSequenceOffsets])}>
        </vaadin-dialog>

        <vaadin-dialog
          id="changeContactStageDialog"
          ${dialogRenderer(() => html`
            <div class="mw600">
              ${this.personToChangeContactStage ? html`
                <h3>Change Contact Stage</h3>

                ${this.integrationMeta.acsi ? html`
                  <p class="apiwarning">
                    Your Apollo.io API key is unable to access contact stages.

                    Please have your admin visit <a class="cpoint" href="https://storeleads.app/dashboard/integrations" target="_blank">the Integrations page</a> and click on Apollo.io for more information.
                  </p>

                  <div class="buttons jcsb mt1">
                    <vaadin-button theme="contrast bordered" @click="${this._hideChangeContactStage}">Close</vaadin-button>
                  </div>
                ` : html`
                  <p class="mt0 mb0 lumo-subscript-medium">
                    Select a new contact stage for ${this.personToChangeContactStage.name}.
                  </p>

                  <vaadin-list-box
                    .selected="${this.newContactStage}"
                    @selected-changed="${(e) => (this.newContactStage = e.detail.value)}"
                    class="mt1">
                    ${this.contactStagesForSelect.map(stage => html`
                      <vaadin-item value="${stage.value}">${stage.label}</vaadin-item>
                    `)}
                  </vaadin-list-box>

                  <div class="buttons jcsb mt1">
                    <vaadin-button @click="${this._hideChangeContactStage}">Cancel</vaadin-button>
                    <vaadin-button @click="${this._onChangeContactStageConfirmation}" theme="primary">Update Contact Stage</vaadin-button>
                  </div>
                `}
                ` : null}
            </div>
          `, [])}>
        </vaadin-dialog>

        <vaadin-dialog
          id="changeContactLabelsDialog"
          ${dialogRenderer(() => html`
            <div class="mw600">
              ${this.personToChangeContactLabels ? html`
                <h3>Change Contact Lists</h3>

                ${this.integrationMeta.ali ? html`
                  <p class="apiwarning">
                    Your Apollo.io API key is unable to access lists.

                    Please have your admin visit <a class="cpoint" href="https://storeleads.app/dashboard/integrations" target="_blank">the Integrations page</a> and click on Apollo.io for more information.
                  </p>

                  <div class="buttons jcsb mt1">
                    <vaadin-button theme="contrast bordered" @click="${this._hideChangeContactLabels}">Close</vaadin-button>
                  </div>
              ` : html`
                  <p class="mt0 mb0 lumo-subscript-medium">
                    Select new lists for ${this.personToChangeContactLabels.name}.
                    <br/>
                    Pick from the list of existing lists below.
                  </p>

                  <vaadin-list-box
                    multiple
                    .selectedValues="${this.newContactLabelOffsets}"
                    @selected-values-changed="${(e) => (this.newContactLabelOffsets = e.detail.value)}"
                    class="mt1">
                    ${this.contactLabelsForSelect.map(stage => html`
                      <vaadin-item value="${stage.value}">${stage.label}</vaadin-item>
                    `)}
                  </vaadin-list-box>

                  <p class="lumo-subscript-medium mb0">
                    Or create a new list:
                  </p>

                  <vaadin-text-field
                    label="New list"
                    class="fw"
                    value="${this.newContactLabel}"
                    @value-changed="${(e) => (this.newContactLabel = e.detail.value)}">
                  </vaadin-text-field>

                  <div class="buttons jcsb mt1">
                    <vaadin-button @click="${this._hideChangeContactLabels}">Cancel</vaadin-button>
                    <vaadin-button @click="${this._onChangeContactLabelsConfirmation}" theme="primary">Update Contact Lists</vaadin-button>
                  </div>
                `}
              ` : null}
            </div>
          `, [])}>
        </vaadin-dialog>

        <vaadin-dialog
          id="addContactToSequenceDialog"
          ${dialogRenderer(() => html`
            <div class="mw600">
              ${this.personToChangeContactSequences ? html`
                <h3>Add ${this.personToChangeContactSequences.name} to Sequence</h3>

                ${!this._integrationHasEmailAccounts(this.integrationMeta) ? html`
                  <p class="mt0 mb0">
                    You must <a href="https://app.apollo.io/#/engagement/settings/mailboxes" class="pc" target="_blank">configure an Email Account in the Apollo Dashboard</a> before a contact can be assigned to a sequence.
                  </p>

                  <p>
                    If you have recently created an email account in Apollo and you're still seeing this message, then click the
                    <strong>Refresh Email Accounts</strong> button.
                  </p>

                  <div class="buttons jcsb mt1">
                    <vaadin-button @click="${this._hideAddContactToSequenceDialog}">Cancel</vaadin-button>
                    <vaadin-button @click="${this._onRefreshEmailAccounts}" theme="primary" ?disabled="${this.refreshButtonIsDisabled}">Refresh Email Accounts</vaadin-button>
                  </div>
                ` : html`
                  <vaadin-form-layout>
                    <vaadin-select
                      label="Sequence"
                      .items="${this.sequencesForSelect}"
                      value="${this.newContactSequence}"
                      @value-changed="${(e) => (this.newContactSequence = e.detail.value)}">
                    </vaadin-select>

                    <vaadin-select
                      label="Send Email From"
                      .items="${this.emailAccountsForSelect}"
                      value="${this.newContactSequenceEmailAccount}"
                      @value-changed="${(e) => (this.newContactSequenceEmailAccount = e.detail.value)}">
                    </vaadin-select>
                  </vaadin-form-layout>

                  <vaadin-form-layout>
                    <div class="lumo-subscript mt1">Options</div>

                    <vaadin-checkbox
                      ?checked="${this.newContactSequenceSequenceNoEmail}"
                      @checked-changed="${(e) => (this.newContactSequenceSequenceNoEmail = e.detail.value)}">
                      <label slot="label">Sequence the contact even if they do not have an email.</label>
                    </vaadin-checkbox>

                    <vaadin-checkbox
                      ?checked="${this.newContactSequenceSequenceActiveInOtherCampaigns}"
                      @checked-changed="${(e) => (this.newContactSequenceSequenceActiveInOtherCampaigns = e.detail.value)}">
                      <label slot="label">Sequence the contact even if they are active or paused in another sequence.</label>
                    </vaadin-checkbox>

                    <vaadin-checkbox
                      ?checked="${this.newContactSequenceSequenceFinishedInOtherCampaigns}"
                      @checked-changed="${(e) => (this.newContactSequenceSequenceFinishedInOtherCampaigns = e.detail.value)}">
                      <label slot="label">Sequence the contact even if they already finished another sequence.</label>
                    </vaadin-checkbox>
                  </vaadin-form-layout>

                  <div class="buttons jcsb mt1">
                    <vaadin-button @click="${this._hideAddContactToSequenceDialog}">Cancel</vaadin-button>
                    <vaadin-button @click="${this._onAddContactToSequenceConfirmation}" theme="primary">Add to Sequence</vaadin-button>
                  </div>
                `}
              ` : null}
            </div>
          `, [])}>
        </vaadin-dialog>

        <vaadin-dialog
          id="removeContactFromSequenceDialog"
          ${dialogRenderer(() => html`
            <div class="mw500">
              ${this.personToChangeContactSequences ? html`
                <h3>Remove ${this.personToChangeContactSequences.name} from Sequence(s)</h3>

                <p class="mt0 mb0 lumo-subscript-medium">
                  Uncheck the sequence(s) to remove.
                </p>

                <vaadin-list-box
                  multiple
                  .selectedValues="${this.newContactSequenceOffsets}"
                  @selected-values-changed="${(e) => (this.newContactSequenceOffsets = e.detail.value)}"
                  class="mt1">
                  ${this.sequencesForSelectForContact(this.sequencesForSelect, this.personToChangeContactSequences).map(sequence => html`
                    <vaadin-item value="${sequence.value}">${sequence.label}</vaadin-item>
                  `)}
                </vaadin-list-box>

                <vaadin-select
                  label="Removal Mode"
                  .items="${this.sequenceRemovalModes}"
                  value="${this.sequenceRemovalMode}"
                  @value-changed="${(e) => (this.sequenceRemovalMode = e.detail.value)}">
                </vaadin-select>
              ` : null}

              <div class="buttons jcsb mt1">
                <vaadin-button @click="${this._hideRemoveContactFromSequenceDialog}">Cancel</vaadin-button>
                <vaadin-button @click="${this._onRemoveContactFromSequencesConfirmation}" theme="primary">Remove from Sequence(s)</vaadin-button>
              </div>
            </div>
          `, [])}>
        </vaadin-dialog>
      ` : null}
    `;
  }

  static get properties() {
    return {
      account: { type: Object },
      availableApolloPeople: { type: Array },
      availableApolloContacts: { type: Array },
      crmActionInProgress: { type: Boolean },
      crmBulkCreationComplete: { type: Boolean },
      domain: { type: Object },
      companyExists: { type: Boolean },
      contactColumnMenuItems: { type: Array },
      contactsOpened: { type: Boolean },
      contactsPage: { type: Number },
      contactsPageSize: { type: Number },
      contactsTotal: { type: Number },
      createContactResponsiveSteps: { type: Array },
      error: { type: String },
      enabledIntegrations: { type: Object },
      host: { type: String },
      integrations: { type: Array },
      integrationMeta: { type: Object },
      integrationName: { type: String },
      loading: { type: Boolean },
      newContactEmail: { type: String },
      newContactSequenceSequenceNoEmail: { type: Boolean },
      newContactSequenceSequenceActiveInOtherCampaigns: { type: Boolean },
      newContactSequenceSequenceFinishedInOtherCampaigns: { type: Boolean },
      newContactSequenceOffsets: { type: Array },
      peopleColumnMenuItems: { type: Array },
      peopleOpened: { type: Boolean },
      peopleJobTitleFilter: { type: String },
      page: { type: Number },
      pageSize: { type: Number },
      refreshButtonIsDisabled: { type: Boolean },
      selectedContacts: { type: Array },
      selectedPeople: { type: Array },
      sequenceRemovalMode: { type: String },
      sequenceRemovalModes: { type: Array },
      showPeopleMultiSelectActions: { type: Boolean },
      showContactMultiSelectActions: { type: Boolean },
      tld1: { type: String },
      total: { type: Number },
      bulkCreateErrorsByPerson: { type: Object },
      bulkCreateStatusByPerson: { type: Object },
    };
  }

  constructor() {
    super();

    /** @type {object} */
    this.account = {};
    /** @type {array} */
    this.availableApolloPeople = [];
    /** @type {array} */
    this.availableApolloContacts = [];
    /** @type {boolean} */
    this.companyExists = false;
    /** @type {object} */
    this.domain = {};
    /** @type {object} */
    this.enabledIntegrations = {};
    /** @type {string} */
    this.integrationName = '';
    /** @type {string} */
    this.peopleJobTitleFilter = '';
    /** @type {number} */
    this.page = 0;
    /** @type {number} */
    this.pageSize = 10;
    /** @type {number} */
    this.total = 0;
    /** @type {boolean} */
    this.loading = false;
    /** @type {boolean} */
    this.peopleOpened = false;
    /** @type {boolean} */
    this.contactsOpened = false;
    /** @type {number} */
    this.contactsPage = 0;
    /** @type {number} */
    this.contactsPageSize = 25; // max is 25
    /** @type {number} */
    this.contactsTotal = 0;
    /** @type {string} */
    this.error = '';
    /** @type {array} */
    this.createContactResponsiveSteps = [
      { minWidth: 0, columns: 1, labelsPosition: 'top' },
      { minWidth: '10em', columns: 1 },
      { minWidth: '20em', columns: 2 },
    ];
    /** @type {string} */
    this.sequenceRemovalMode = 'remove';
    /** @type {array} */
    this.sequenceRemovalModes = [
      { label: 'Remove', value: 'remove' },
      { label: 'Mark as Finished', value: 'mark_as_finished' },
      { label: 'Stop', value: 'stop' },
    ];
    /** @type {boolean} */
    this.refreshButtonIsDisabled = false;
    /** @type {array} */
    this.integrations = [];
    /** @type {object} */
    this.integrationMeta = {};
    /** @type {boolean} */
    this.newContactSequenceSequenceNoEmail = false;
    /** @type {boolean} */
    this.newContactSequenceSequenceActiveInOtherCampaigns = false;
    /** @type {boolean} */
    this.newContactSequenceSequenceFinishedInOtherCampaigns = false;
    /** @type {array} */
    this.peopleColumnMenuItems = [
      { text: 'Person', checked: true, key: 'person' },

      { text: 'First Name', checked: false, key: 'first_name' },
      { text: 'Last Name', checked: false, key: 'last_name' },
      { text: 'Title', checked: false, key: 'title' },
      { text: 'Headline', checked: false, key: 'headline' },
      { text: 'Email', checked: true, key: 'email' },
      { text: 'Email Status', checked: true, key: 'email_status' },
      { text: 'City', checked: true, key: 'city' },
      { text: 'State', checked: true, key: 'state' },
      { text: 'Country', checked: false, key: 'country' },

      { text: 'Organization AngelList URL', checked: false, key: 'org_angellist_url' },
      { text: 'Organization Facebook URL', checked: false, key: 'org_facebook_url' },
      { text: 'Organization Founded Year', checked: false, key: 'org_founded_year' },
      { text: 'Organization LinkedIn URL', checked: false, key: 'org_linkedin_url' },
      { text: 'Organization Name', checked: false, key: 'org_name' },
      { text: 'Organization Phone', checked: false, key: 'org_phone' },
      { text: 'Organization Domain', checked: false, key: 'org_primary_domain' },
      { text: 'Organization Twitter URL', checked: false, key: 'org_twitter_url' },
      { text: 'Organization Website', checked: false, key: 'org_website_url' },

      { text: 'Store Leads Job Functions', checked: false, key: 'sl_job_functions' },
      { text: 'Store Leads Management Level', checked: false, key: 'sl_management_level' },
      { text: 'Store Leads Personas', checked: false, key: 'sl_personas' },
    ];
    /** @type {array} */
    this.contactColumnMenuItems = [
      { text: 'Person', checked: true, key: 'person' },
      { text: 'Email', checked: true, key: 'email' },
      { text: 'Stage', checked: true, key: 'stage' },
      { text: 'Lists', checked: true, key: 'lists' },
      { text: 'Sequences', checked: true, key: 'sequences' },
      { text: 'Owner', checked: true, key: 'owner' },

      { text: 'First Name', checked: false, key: 'first_name' },
      { text: 'Last Name', checked: false, key: 'last_name' },
      { text: 'Title', checked: false, key: 'title' },
      { text: 'Headline', checked: false, key: 'headline' },
      { text: 'Email Status', checked: false, key: 'email_status' },
      { text: 'City', checked: false, key: 'city' },
      { text: 'State', checked: false, key: 'state' },
      { text: 'Country', checked: false, key: 'country' },

      { text: 'Organization AngelList URL', checked: false, key: 'org_angellist_url' },
      { text: 'Organization Facebook URL', checked: false, key: 'org_facebook_url' },
      { text: 'Organization Founded Year', checked: false, key: 'org_founded_year' },
      { text: 'Organization LinkedIn URL', checked: false, key: 'org_linkedin_url' },
      { text: 'Organization Name', checked: false, key: 'org_name' },
      { text: 'Organization Phone', checked: false, key: 'org_phone' },
      { text: 'Organization Domain', checked: false, key: 'org_primary_domain' },
      { text: 'Organization Twitter URL', checked: false, key: 'org_twitter_url' },
      { text: 'Organization Website', checked: false, key: 'org_website_url' },

      { text: 'Store Leads Job Functions', checked: false, key: 'sl_job_functions' },
      { text: 'Store Leads Management Level', checked: false, key: 'sl_management_level' },
      { text: 'Store Leads Personas', checked: false, key: 'sl_personas' },
    ];
    /** @type {boolean} */
    this.showPeopleMultiSelectActions = false;
    /** @type {boolean} */
    this.showContactMultiSelectActions = false;
    /** @type {array} */
    this.selectedContacts = [];
    /** @type {array} */
    this.selectedPeople = [];
    /** @type {string} */
    this.newContactEmail = '';
    /** @type {array} */
    this.newContactSequenceOffsets = [];
    /** @type {object} */
    this.bulkCreateErrorsByPerson = {};
    /** @type {object} */
    this.bulkCreateStatusByPerson = {};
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
        case 'account':
          // Restore list of columns to display from account meta.
          if (this.account) {
            let newValue =  !!!this.account.apc;
            this.accountPeopleOpened = newValue;
            if (this.peopleOpened !== newValue) {
              this.peopleOpened = newValue;
            }

            newValue =  !!!this.account.acc;
            this.accountContactsOpened = newValue;
            if (this.contactsOpened !== newValue) {
              this.contactsOpened = newValue;
            }

            if (this.account.apctd && this.account.apctd.length) {
              this.peopleColumnMenuItems.map((item) => item.checked = this.account.apctd.includes(item.key));
            }

            if (this.account.acctd && this.account.acctd.length) {
              this.contactColumnMenuItems.map((item) => item.checked = this.account.acctd.includes(item.key));
            }
          }

          break;
        case 'peopleOpened':
          if (this.peopleOpened) {
            this.availableApolloPeople = [];
            this._searchForPeople();
          }

          break;
        case 'contactsOpened':
          if (this.contactsOpened) {
            this.availableApolloContacts = [];
            this._searchForContacts();
          }

          break;
        case 'domain':
          this._hideAllDialogs();

          if (this.enabledIntegrations['apollo']) {
            if (this.peopleOpened) {
              this.availableApolloPeople = [];
              this._searchForPeople();
            }

            if (this.contactsOpened) {
              this.availableApolloContacts = [];
              this._searchForContacts();
            }
          }
          break;
        case 'integrations':
          this._integrationsChanged();
          break;
        case 'peopleJobTitleFilter':
          this._searchForPeople();
          break;
      }
    });
  }

  _hideAllDialogs() {
    this._hideAddContactToSequenceDialog();
    this._hideBulkCreateContactDialog();
    this._hideChangeContactLabels();
    this._hideChangeContactStage();
    this._hideCreateContactDialog();
    this._hideRemoveContactFromSequenceDialog();
  }

  _integrationsChanged() {
    let apolloMeta = {};

    if (this.integrations) {
      for (let i=0; i<this.integrations.length; i++) {
        if (this.integrations[i].name === 'apollo') {
          apolloMeta = JSON.parse(this.integrations[i].meta)
          break;
        }
      }
    }

    this.integrationMeta = apolloMeta;
    this.contactStagesForSelect = (apolloMeta.acs || []).map(v => {
      return {
        label: v.display_name,
        value: v.id,
      };
    }).sort(this._sortByLabelLowercase);

    let contactLabels = (apolloMeta.al || []).filter(v => v.modality === 'contacts');
    this.contactLabelsForSelect = contactLabels.map(v => {
      return {
        label: v.name,
        value: v.id,
      };
    }).sort(this._sortByLabelLowercase);

    let activeSequences = (apolloMeta.as || []).filter(s => !s.archived);
    this.sequencesForSelect = activeSequences.map(v => {
      return {
        label: v.name,
        value: v.id,
      };
    }).sort(this._sortByLabelLowercase);

    let activeEmailAccounts = (apolloMeta.aea || []).filter(ea => ea.active);
    this.emailAccountsForSelect = activeEmailAccounts.map(v => {
      return {
        // Note: some accounts have emails
        // {id: '6285006147ab4400c0f5d250', user_id: '6283e16e7fca8b008d714f2a', email: 'xxx@stamped.io', type: 'gmail', provider_display_name: 'Gmail', …}
        // and some do not:
        // {id: '62b4d70baf485e010b38f927', type: 'sendgrid', provider_display_name: 'Sendgrid', active: true}
        label: v.email || v.provider_display_name || v.type || 'email name missing',
        value: v.id,
      };
    }).sort(this._sortByLabelLowercase);

    this.apolloUsers = (apolloMeta.au || []);
    let userLookup = {}
    this.apolloUsers.forEach(user => userLookup[user.id] = user);
    this.apolloUsersByID = userLookup;
  }

  _sortByLabelLowercase(a,b) {
    let aLabel = a.label.toLowerCase();
    let bLabel = b.label.toLowerCase();

    if (aLabel > bLabel) { return 1; }
    if (bLabel > aLabel) { return -1; }
    return 0;
  }

  _searchForPeople() {
    this._searchForPeopleDebounced ||= debounce((_) => {
      this.error = '';

      let domainName = this._activeDomainName(this.domain, this.host);
      if (this.peopleOpened && domainName && domainName.length) {
        let p = { per_page: this.pageSize };
        if (this.peopleJobTitleFilter && this.peopleJobTitleFilter.trim().length) {
          p.person_titles = this.peopleJobTitleFilter.trim().split(',');
        }

        if (this.page) {
          // Apollo pages are 1-offset
          p.page = this.page + 1;
        }

        this.dispatch('updateLoading', true);
        this.apiChromeApolloSearchForPeople(domainName, p).then(data => {
          this.dispatch('updateLoading', false);
          if (data) {
            if (data.error && data.error.length) {
              let error = data.error;

              if (error.includes('Unknown Error')) {
                error += '. This sometimes happens when your Apollo.io account is on a free trial. Please upgrade your Apollo.io account to a paid plan or contact Apollo.io support for assistance.';
              }

              this.error = error;
              this.availableApolloPeople = [];
              throw new Error(error);
            } else if (data.result) {
              this.rateLimitMinute = data.result.rate_limit_minute;
              this.rateLimitHourly = data.result.rate_limit_hourly;
              this.rateLimitDaily = data.result.rate_limit_daily;

              this.minuteRequestsLeft = data.result.minute_requests_left;
              this.hourlyRequestsLeft = data.result.hourly_requests_left;
              this.dailyRequestsLeft = data.result.daily_requests_left;

              if (data.result && data.result.people && data.result.people.length) {
                this.availableApolloPeople = data.result.people || [];

                if (data.result.pagination) {
                  // Apollo pages are 1-offset
                  this.page = data.result.pagination.page - 1;
                  this.pageSize = data.result.pagination.per_page;
                  this.total = data.result.pagination.total_entries;
                }
              } else {
                this.availableApolloPeople = [];
              }
            }
          }
        });
      }
    }, 150);

    this._searchForPeopleDebounced();
  }

  _searchForContacts() {
    this._searchForContactsDebounced ||= debounce((_) => {
      let domainName = this._activeDomainName(this.domain, this.host);
      if (this.contactsOpened && domainName && domainName.length) {
        let p = { per_page: this.contactsPageSize };
        if (this.contactsPage) {
          // Apollo pages are 1-offset
          p.page = this.contactsPage + 1;
        }

        this.dispatch('updateLoading', true);
        this.apiChromeApolloSearchForContacts(domainName, p).then(data => {
          this.dispatch('updateLoading', false);
          if (data) {
            if (data.error && data.error.length) {
              let error = data.error;
              this.error = error;
              this.availableApolloContacts = [];
              throw new Error(error);
            } else if (data.result) {
              this.rateLimitMinute = data.result.rate_limit_minute;
              this.rateLimitHourly = data.result.rate_limit_hourly;
              this.rateLimitDaily = data.result.rate_limit_daily;

              this.minuteRequestsLeft = data.result.minute_requests_left;
              this.hourlyRequestsLeft = data.result.hourly_requests_left;
              this.dailyRequestsLeft = data.result.daily_requests_left;

              if (data.result && data.result.contacts && data.result.contacts.length) {
                this.availableApolloContacts = data.result.contacts || [];

                if (data.result.pagination) {
                  // Apollo pages are 1-offset
                  this.contactsPage = data.result.pagination.page - 1;
                  this.contactsPageSize = data.result.pagination.per_page;
                  this.contactsTotal = data.result.pagination.total_entries;
                }
              } else {
                this.availableApolloContacts = [];
              }
            }
          }
        });
      }
    }, 150);

    this._searchForContactsDebounced();
  }

  _hasError(error) {
    return error && error.length;
  }

  _hasFilter(peopleJobTitleFilter) {
    return peopleJobTitleFilter && peopleJobTitleFilter.trim().length;
  }

  _hasPeople(availableApolloPeople) {
    return availableApolloPeople && availableApolloPeople.length;
  }

  _hasContacts(availableApolloContacts) {
    return availableApolloContacts && availableApolloContacts.length;
  }

  // https://app.apollo.io/#/people/6304180c5dde7d00019d4d25
  _openPersonInApollo(e) {
    if (e && e.detail && e.detail.person) {
      let person = e.detail.person;
      openInNewTab("https://app.apollo.io/#/people/" + person.id);
    }
  }

  // https://app.apollo.io/#/contacts/631f9b81d6fb0e00a36a56b6
  _openContactInApollo(e) {
    if (e && e.detail && e.detail.person) {
      let person = e.detail.person;
      openInNewTab("https://app.apollo.io/#/contacts/" + person.id);
    }
  }

  // Works with both people and contacts.
  _openPersonInLinkedIn(e) {
    if (e && e.detail && e.detail.person) {
      let person = e.detail.person;
      openInNewTab(person.linkedin_url);
    }
  }

  _createApolloLeadInCRM(e) {
    if (e && e.detail && e.detail.person) {
      this.dispatchEvent(new CustomEvent('create-apollo-lead', {
        composed: true,
        bubbles: true,
        detail: {
          lead: e.detail.person,
        },
      }));
    }
  }

  _createApolloContactInCRM(e) {
    if (e && e.detail && e.detail.person) {
      this.dispatchEvent(new CustomEvent('create-apollo-contact', {
        composed: true,
        bubbles: true,
        detail: {
          contact: e.detail.person,
        },
      }));
    }
  }

  _saveAsApolloContact(e) {
    if (e && e.detail && e.detail.person) {
      // Show dialog that collects additional information to creating the contact.
      let person = e.detail.person;
      this.personToCreate = person;
      this.newContactFirstName = person.first_name;
      this.newContactLastName = person.last_name;
      this.newContactTitle = person.title;
      if (person.email !== 'email_not_unlocked@domain.com') {
        this.newContactEmail = person.email;
      } else {
        this.newContactEmail = '';
      }

      if (person.organization) {
        this.newContactOrganizationName = person.organization_name || person.organization.name;
        this.newContactWebsiteURL = person.website_url || person.organization.website_url;
      } else {
        this.newContactOrganizationName = person.organization_name;
        this.newContactWebsiteURL = person.website_url;
      }

      let el = this.shadowRoot.querySelector('#createContactDialog');
      if (el) {
        el.opened = true;
      }
    }
  }

  _hideCreateContactDialog(e) {
    let el = this.shadowRoot.querySelector('#createContactDialog');
    if (el) {
      el.opened = false;
    }
  }

  _onCreateContactConfirmation(e) {
    let labels = (this.newContactLabels || []).map(v => v.label);

    let contact = {
      id: this.personToCreate.id,
      first_name: this.newContactFirstName,
      last_name: this.newContactLastName,
      organization_name: this.newContactOrganizationName,
      title: this.newContactTitle,
      website_url: this.newContactWebsiteURL,
      email: this.newContactEmail,
      contact_stage_id: this.newContactStage,
      label_names: labels,
    };

    this.apiChromeApolloCreateContact(contact).then(data => {
      this.showGenericToast({
        type: 'success',
        header: 'New Apollo.io contact created.',
        duration: 5000,
      });

      this._hideCreateContactDialog();
      if (data && data.result && data.result.contact) {
        this.availableApolloContacts = immutableHelpers.arrayPush(this.availableApolloContacts, data.result.contact);
        this.contactsTotal += 1;
      }
    });
  }

  _showBulkSaveAsApolloContacts(e) {
    let grid = this.shadowRoot.querySelector('#peopleGrid');
    if (grid && grid.selectedItems && grid.selectedItems.length) {
      this.selectedPeople = (grid.selectedItems || []).map(person => {
        if (person.email === 'email_not_unlocked@domain.com') {
          person.email = '';
        }

        return person;
      });
      let el = this.shadowRoot.querySelector('#bulkCreateContactDialog');
      if (el) {
        el.opened = true;
      }
    } else {
      this.selectedPeople = [];
    }
  }

  _hideBulkCreateContactDialog(e) {
    let el = this.shadowRoot.querySelector('#bulkCreateContactDialog');
    if (el) {
      el.opened = false;
    }

    this.selectedPeople = [];
    let grid = this.shadowRoot.querySelector('#peopleGrid');
    if (grid) {
      grid.selectedItems = [];
    }
  }

  _onBulkCreateContactConfirmation(e) {
    let grid = this.shadowRoot.querySelector('#peopleGrid');
    let ids = grid.selectedItems.map(person => person.id);
    if (ids.length) {
      this.dispatch('updateLoading', true);

      // Save
      let labels = (this.newContactLabels || []).map(v => v.label);
      this.apiChromeApolloBulkCreateContact({
        ids: ids,
        label_names: labels,
        contact_stage_id: this.newContactStage,
      }).then(data => {
        this.dispatch('updateLoading', false);
        this._hideBulkCreateContactDialog();

        // Clear grid selection
        if (grid) {
          grid.selectedItems = [];
        }

        // Show success generic toast
        this.showGenericToast({
          type: 'success',
          header: 'Contacts created.',
          duration: 5000,
        });

        if (this.contactsOpened) {
          // A small delay appears to be required before the new contacts are returned by Apollo.
          setTimeout(() => {
            this._searchForContacts();
          }, 500);
        }
      });
    }
  }

  _showBulkCreateIntegrationLeads(e) {
    this.bulkCreateErrorsByPerson = {};
    this.bulkCreateStatusByPerson = {};
    this.crmBulkCreationComplete = false;

    let grid = this.shadowRoot.querySelector('#peopleGrid');
    if (grid && grid.selectedItems && grid.selectedItems.length) {
      this.selectedPeople = (grid.selectedItems || []).map(person => {
        if (person.email === 'email_not_unlocked@domain.com') {
          person.email = '';
        }

        return person;
      });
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
    let grid = this.shadowRoot.querySelector('#peopleGrid');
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
        p = this.apiCreateSalesforceLeadFromApollo.bind(this);
        break;
      default:
        throw new Error('_onBulkCreateIntegrationLeadsConfirmation not implemented for integration=' + this.integrationName);
    }

    for (const person of this.selectedPeople) {
      let domainName = this._activeDomainName(this.domain, this.host);
      await p(domainName, person).then((data) => {
        if (data?.error?.length) {
          this.bulkCreateErrorsByPerson[person.id] = data.error;
          this.bulkCreateErrorsByPerson = Object.assign({}, this.bulkCreateErrorsByPerson);
          this.bulkCreateStatusByPerson[person.id] = 'errored';
        } else {
          this.bulkCreateStatusByPerson[person.id] = 'success';

          if (data?.new_salesforce_identifier_token_map) {
            for (const [key, value] of Object.entries(data.new_salesforce_identifier_token_map)) {
              newTokenMap[key] = value;
            }
          } else if (data?.new_hubspot_company_contact_token_map) {
            for (const [key, value] of Object.entries(data.new_hubspot_company_contact_token_map)) {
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

    let grid = this.shadowRoot.querySelector('#peopleGrid');
    if (grid && grid.selectedItems && grid.selectedItems.length) {
      this.selectedPeople = (grid.selectedItems || []).map(person => {
        if (person.email === 'email_not_unlocked@domain.com') {
          person.email = '';
        }

        return person;
      });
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
  }

  async _onBulkCreateIntegrationContactsConfirmation(e) {
    let newTokenMap = {}

    // Disable buttons
    this.crmActionInProgress = true;

    let p;
    switch (this.integrationName) {
      case 'HubSpot':
        p = this.apiCreateHubSpotContactFromApollo.bind(this);
        break;
      case 'Salesforce':
        p = this.apiCreateSalesforceContactFromApollo.bind(this);
        break;
      default:
        throw new Error('_onBulkCreateIntegrationContactsConfirmation not implemented for integration=' + this.integrationName);
    }

    for (const person of this.selectedPeople) {
      let domainName = this._activeDomainName(this.domain, this.host);

      await p(domainName, person).then((data) => {
        if (data?.error?.length) {
          this.bulkCreateErrorsByPerson[person.id] = data.error;
          this.bulkCreateErrorsByPerson = Object.assign({}, this.bulkCreateErrorsByPerson);
          this.bulkCreateStatusByPerson[person.id] = 'errored';
        } else {
          this.bulkCreateStatusByPerson[person.id] = 'success';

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

  _onPageChange(e) {
    if (e && e.detail) {
      this.page = e.detail.page;
      this._searchForPeople();
    }
  }

  _onContactsPageChange(e) {
    if (e && e.detail) {
      this.contactsPage = e.detail.page;
      this._searchForContacts();
    }
  }

  _eq(a, b) {
    return a === b;
  }

  _emailStatusTheme(status) {
    switch (status) {
      case 'verified':
        return 'badge success';
      case 'extrapolated':
        return 'badge';
      case 'unknown':
        return 'badge error';
      default:
        return 'badge contrast';
    }
  }

  contactStageFor(contact) {
    if (this.integrationMeta && this.integrationMeta.acs && this.integrationMeta.acs.length && contact.contact_stage_id && contact.contact_stage_id.length) {
      for (let i=0; i<this.integrationMeta.acs.length; i++) {
        if (contact.contact_stage_id === this.integrationMeta.acs[i].id) {
          return this.integrationMeta.acs[i].display_name;
        }
      }
    }

    return '';
  }

  _contactStageTheme(contact) {
    let stage = this.contactStageFor(contact);
    switch (stage.toLowerCase()) {
      case 'interested':
        return 'badge success';
      case 'cold':
      case 'approaching':
      case 'replied':
        return 'badge';
      case 'not interested':
      case 'unresponsive':
      case 'do not contact':
        return 'badge error';
      default:
        return 'badge contrast';
    }
  }

  labelsFor(contact) {
    if (this.integrationMeta && this.integrationMeta.al && this.integrationMeta.al.length && contact.label_ids && contact.label_ids.length) {
      return contact.label_ids.map(label_id => {
        for (let i=0; i<this.integrationMeta.al.length; i++) {
          if (label_id === this.integrationMeta.al[i].id) {
            return this.integrationMeta.al[i].name;
          }
        }

        return 'Unknown';
      });
    }

    return [];
  }

  _contactStageOffsetForContact(contact) {
    if (this.contactStagesForSelect && this.contactStagesForSelect.length && contact.contact_stage_id && contact.contact_stage_id.length) {
      for (let i=0; i<this.contactStagesForSelect.length; i++) {
        if (contact.contact_stage_id === this.contactStagesForSelect[i].value) {
          return i;
        }
      }
    }

    return 0;
  }

  _showChangeContactStage(e) {
    let contact;
    if (e && e.model && e.model.item) {
      contact = e.model.item;
    } else if (e && e.detail && e.detail.person) {
      contact = e.detail.person;
    }

    if (contact) {
      this.personToChangeContactStage = contact;
      this.newContactStage = this._contactStageOffsetForContact(contact);
      let el = this.shadowRoot.querySelector('#changeContactStageDialog');
      if (el) {
        el.opened = true;
      }
    }
  }

  _hideChangeContactStage(e) {
    let el = this.shadowRoot.querySelector('#changeContactStageDialog');
    if (el) {
      el.opened = false;
    }
  }

  _onChangeContactStageConfirmation(e) {
    let stage = this.contactStagesForSelect[this.newContactStage].value;

    this.apiChromeApolloUpdateContactStage({
      contact_stage_id: stage,
      contact_ids: [this.personToChangeContactStage.id],
    }).then(data => {
      this.showGenericToast({
        type: 'success',
        header: 'Contact stage updated for ' + this.personToChangeContactStage.name + '.',
        duration: 5000,
      });

      this._hideChangeContactStage();

      // Update the stage displayed in the UI by searching for contacts again. There might be a more efficient way
      // to do this to save an API call.
      this._searchForContacts();
    });
  }

  _contactLabelOffsetsForContact(contact) {
    if (contact && contact.label_ids && contact.label_ids.length) {
      return contact.label_ids.map(labelID => this.contactLabelsForSelect.findIndex(label => label.value == labelID)) || 0;
    }

    return [];
  }

  _showChangeContactLabels(e) {
    let contact;
    if (e && e.model && e.model.label && e.model.parentModel && e.model.parentModel.item) {
      contact = e.model.parentModel.item;
    } else if (e && e.detail && e.detail.person) {
      contact = e.detail.person;
    }

    if (contact) {
      this.personToChangeContactLabels = contact;
      this.newContactLabelOffsets = this._contactLabelOffsetsForContact(contact);
      let el = this.shadowRoot.querySelector('#changeContactLabelsDialog');
      if (el) {
        el.opened = true;
      }
    }
  }

  _hideChangeContactLabels(e) {
    let el = this.shadowRoot.querySelector('#changeContactLabelsDialog');
    if (el) {
      el.opened = false;
    }
  }

  _onChangeContactLabelsConfirmation(e) {
    let labels = (this.newContactLabelOffsets || []).map(offset => this.contactLabelsForSelect[offset]).filter(l => l);
    let labelNames = labels.map(l => l.label);

    if (this.newContactLabel && this.newContactLabel.length) {
      labelNames.push(this.newContactLabel);
    }

    this.apiChromeApolloUpdateContact({
      id: this.personToChangeContactLabels.id,
      label_names: labelNames,
    }).then(data => {
      this.showGenericToast({
        type: 'success',
        header: 'Contact labels updated for ' + this.personToChangeContactLabels.name + '.',
        duration: 5000,
      });

      this._hideChangeContactLabels();
      this.newContactLabel = '';

      if (data && data.labels && data.labels.length) {
        // Fetch integrations since the labels for the apollo integration have changed.
        this.reloadDomain();

        setTimeout(() => {
          // Update the stage displayed in the UI by searching for contacts again. There might be a more efficient way
          // to do this to save an API call.
          this._searchForContacts();
        }, 750);
      } else {
        // Update the stage displayed in the UI by searching for contacts again. There might be a more efficient way
        // to do this to save an API call.
        this._searchForContacts();
      }
    });
  }

  _showAddContactToSequenceDialog(e) {
    let contact;
    if (e && e.model && e.model.label && e.model.parentModel && e.model.parentModel.item) {
      contact = e.model.parentModel.item;
    } else if (e && e.detail && e.detail.person) {
      contact = e.detail.person;
    }

    if (contact) {
      this.personToChangeContactSequences = contact;
      if (this.sequencesForSelect && this.sequencesForSelect.length > 0) {
        this.newContactSequence = this.sequencesForSelect[0].value;
      }

      if (this.emailAccountsForSelect && this.emailAccountsForSelect.length > 0) {
        this.newContactSequenceEmailAccount = this.emailAccountsForSelect[0].value;
      }

      let el = this.shadowRoot.querySelector('#addContactToSequenceDialog');
      if (el) {
        el.opened = true;
      }
    }
  }

  _hideAddContactToSequenceDialog(e) {
    let el = this.shadowRoot.querySelector('#addContactToSequenceDialog');
    if (el) {
      el.opened = false;
    }
  }

  _integrationHasEmailAccounts(integrationMeta) {
    return integrationMeta.aea && integrationMeta.aea.length > 0;
  }

  _integrationHasSequences(integrationMeta) {
    return integrationMeta.as && integrationMeta.as.length > 0;
  }

  _contactHasSequences(contact) {
    return contact.emailer_campaign_ids && contact.emailer_campaign_ids.length > 0;
  }

  _onAddContactToSequenceConfirmation(e) {
    this.apiChromeApolloAddContactsToSequence({
      contact_ids: [this.personToChangeContactSequences.id],
      emailer_campaign_id: this.newContactSequence,
      send_email_from_email_account_id: this.newContactSequenceEmailAccount,
      sequence_active_in_other_campaigns: !!this.newContactSequenceSequenceActiveInOtherCampaigns,
      sequence_no_email: !!this.newContactSequenceSequenceNoEmail,
      sequence_finished_in_other_campaigns: !!this.newContactSequenceSequenceFinishedInOtherCampaigns,
    }).then(data => {
      this.showGenericToast({
        type: 'success',
        header: this.personToChangeContactSequences.name + ' added to sequence.',
        duration: 5000,
      });

      this._hideAddContactToSequenceDialog();

      // Update the stage displayed in the UI by searching for contacts again. There might be a more efficient way
      // to do this to save an API call.
      this._searchForContacts();
    });
  }

  sequencesFor(contact) {
    if (this.sequencesForSelect && this.sequencesForSelect.length && contact.emailer_campaign_ids && contact.emailer_campaign_ids.length) {
      return contact.emailer_campaign_ids.map(sequence_id => {
        for (let i=0; i<this.sequencesForSelect.length; i++) {
          if (sequence_id === this.sequencesForSelect[i].value) {
            return this.sequencesForSelect[i];
          }
        }

        // Filter sequences that no longer exist. We're sometimes seeing cases where a contact refers to a sequence
        // that does not exist in the sequence list (not even flagged as an archived sequence). This happened on a contact
        // that had finished a sequence. Perhaps Apollo.io allows you to delete a sequence instead of archiving it.
        return null;
      }).filter(sequence => sequence);
    }

    return [];
  }

  _showRemoveContactFromSequenceDialog(e) {
    let contact;
    if (e && e.model && e.model.sequence && e.model.parentModel && e.model.parentModel.item) {
      contact = e.model.parentModel.item;
    } else if (e && e.detail && e.detail.person) {
      contact = e.detail.person;
    }

    if (contact) {
      this.personToChangeContactSequences = contact;
      this.newContactSequenceOffsets = this._contactSequenceOffsetsForContact(contact);

      let el = this.shadowRoot.querySelector('#removeContactFromSequenceDialog');
      if (el) {
        el.opened = true;
      }
    }
  }

  _contactSequenceOffsetsForContact(contact) {
    let sequences = this.sequencesForSelectForContact(this.sequencesForSelect, contact);
    return (contact.emailer_campaign_ids || []).map(id => sequences.findIndex(s => s.value == id));
  }

  _hideRemoveContactFromSequenceDialog(e) {
    let el = this.shadowRoot.querySelector('#removeContactFromSequenceDialog');
    if (el) {
      el.opened = false;
    }
  }

  _onRemoveContactFromSequencesConfirmation(e) {
    let contactSequences = this.sequencesForSelectForContact(this.sequencesForSelect, this.personToChangeContactSequences) || [];
    let sequenceIDsToKeep = this.newContactSequenceOffsets.map(offset => contactSequences[offset]).map(s => s.value);
    let sequenceIDsToRemove = this.personToChangeContactSequences.emailer_campaign_ids.filter(id => !sequenceIDsToKeep.includes(id));

    if (sequenceIDsToRemove.length) {
      this.apiChromeApolloRemoveContactsFromSequence({
        contact_ids: [this.personToChangeContactSequences.id],
        emailer_campaign_ids: sequenceIDsToRemove,
        mode: this.sequenceRemovalMode,
      }).then(data => {
        this.showGenericToast({
          type: 'success',
          header: this.personToChangeContactSequences.name + ' removed from sequence(s).',
          duration: 5000,
        });

        this._hideRemoveContactFromSequenceDialog();

        // Update the stage displayed in the UI by searching for contacts again. There might be a more efficient way
        // to do this to save an API call.
        this._searchForContacts();
      });
    } else {
      this._hideRemoveContactFromSequenceDialog();
    }
  }

  sequencesForSelectForContact(sequencesForSelect, contact) {
    return sequencesForSelect.filter(s => (contact.emailer_campaign_ids || []).some(id => id === s.value));
  }

  _onRefreshEmailAccounts(e) {
    this.refreshButtonIsDisabled = true;

    this.apiChromeApolloRefreshData().then(() => {
      this.reloadDomain();
      setTimeout(() => {
        this.refreshButtonIsDisabled = false;
      }, 250);
    });
  }

  columnWidth(menuItem) {
    switch (menuItem.key) {
      case 'person':
        return '16em';
      case 'stage':
      case 'lists':
      case 'sequences':
        return '10em';
      case 'owner':
        return '10em';
      case 'email':
        return '16em';
      case 'title':
      case 'headline':
        return '14em';
      default:
        if (menuItem.key.startsWith('org_')) {
          return '12em';
        } else if (menuItem.key.startsWith('sl_')) {
          return '14em';
        }

        return '8em';
    }
  }

  generateColumnBodyRenderer(menuItem) {
    switch (menuItem.key) {
      case 'person':
        return this.personColumnBodyRenderer;
      case 'email_status':
        return (person) => html`<span theme="${this._emailStatusTheme(person.email_status)}">${person.email_status}</span>`;
      case 'sl_management_level':
        return this.columnBodyRendererGenerator(menuItem.key.slice(3));
      case 'sl_job_functions':
        return (person) => html`${(person.job_functions || []).join(' ')}`;
      case 'sl_personas':
        return (person) => html`${(person.persona_names || []).join(' ')}`;
      case 'stage':
        return (person) => this.contactStageFor(person) ? html`
          <div theme="${this._contactStageTheme(person)}"
            @click="${(e) => this._showChangeContactStage({
              detail: {
                person: person
              },
            })}"
            class="cpoint">${this.contactStageFor(person)}</div>
        ` : null;
      case 'lists':
        return (person) => this.labelsFor(person).map(label => html`
          <div theme="badge"
            @click="${(e) => this._showChangeContactLabels({
              detail: {
                person: person
              },
            })}"
            class="cpoint">${label}</div>
        `);
      case 'sequences':
        return (person) => this.sequencesFor(person).map(sequence => html`
          <div theme="badge"
            @click="${(e) => this._showRemoveContactFromSequenceDialog({
              detail: {
                person: person
              },
            })}"
            class="cpoint">${sequence.label}</div>
        `);
      case 'owner':
        return (person) => person.owner_id && this.apolloUsersByID && this.apolloUsersByID[person.owner_id] ? html`
          ${this.apolloUsersByID[person.owner_id].name}
        ` : null;
      case 'email':
        return (person) => html`
          <div>
            <div>${person.email}</div>

            ${person.email === 'email_not_unlocked@domain.com' ? html`
              <div class="lumo-subscript tac">
                <a class="pc cpoint" @click=${e => this._saveAsApolloContact({
                  detail: {
                    person: person,
                  }
                })}>Save as Apollo.io Contact</a> to reveal
              </div>
            ` : null}
          </div>
        `;
      default:
        return this.columnBodyRendererGenerator(menuItem.key);
    }
  }

  columnBodyRendererGenerator(field) {
    return (person, _) => {
      let value;
      if (field.startsWith('org_')) {
        value = person.organization ? person.organization[field.slice(4)] : '';
      } else {
        value = person[field];
      }

      return html`${value}`;
    }
  }

  personColumnBodyRenderer(person, _) {
    return html`
      <vaadin-horizontal-layout style="align-items: center;" theme="spacing">
        <vaadin-avatar
          img="${person.photo_url}"
          name="${person.first_name} ${person.last_name}"
          alt="User photo"
        ></vaadin-avatar>

        <vaadin-vertical-layout style="line-height: var(--lumo-line-height-s);">
          ${person.linkedin_url ? html`
            <a href="${person.linkedin_url}" target="_blank" class="tdn pc">${person.first_name} ${person.last_name}</a>
          ` : html `
            <div>${person.first_name} ${person.last_name}</div>
          `}

          <div class="lumo-subscript">
            ${person.title}
          </div>
        </vaadin-vertical-layout>
      </vaadin-horizontal-layout>
    `;
  }

  _saveApolloPeopleColumnsToDisplay(columnMenuItems) {
    let filteredKeys = columnMenuItems.filter(item => item.checked).map(item => item.key);

    this.apiSaveApolloPeopleColumnsToDisplay(filteredKeys);
  }

  _saveApolloContactColumnsToDisplay(columnMenuItems) {
    let filteredKeys = columnMenuItems.filter(item => item.checked).map(item => item.key);

    this.apiSaveApolloContactColumnsToDisplay(filteredKeys);
  }

  isEmailDomainMismatch(tld1, email) {
    return !email.endsWith(tld1);
  }

  isAnyEmailDomainMismatch(tld1, selectedPeople) {
    return (selectedPeople || []).some(person => person.email?.length && this.isEmailDomainMismatch(tld1, person.email));
  }

  _showBulkAddToSequence(e) {
    let grid = this.shadowRoot.querySelector('#contactsGrid');
    if (grid && grid.selectedItems && grid.selectedItems.length) {
      this.selectedContacts = grid.selectedItems;
      this.newContactSequenceOffsets = [];
      if (this.emailAccountsForSelect && this.emailAccountsForSelect.length > 0) {
        this.newContactSequenceEmailAccount = this.emailAccountsForSelect[0].value;
      }

      let el = this.shadowRoot.querySelector('#bulkAddToSequenceDialog');
      if (el) {
        el.opened = true;
      }
    } else {
      this.selectedContacts = [];
    }
  }

  _hideBulkAddToSequenceDialog(e) {
    let el = this.shadowRoot.querySelector('#bulkAddToSequenceDialog');
    if (el) {
      el.opened = false;
    }
  }

  _onBulkAddToSequenceConfirmation(e) {
    let grid = this.shadowRoot.querySelector('#contactsGrid');
    let ids = grid.selectedItems.map(contact => contact.id);
    if (ids.length) {
      this.dispatch('updateLoading', true);

      let sequenceIDs = this.newContactSequenceOffsets.map(offset => this.sequencesForSelect[offset]).map(s => s.value);

      let promises = sequenceIDs.map(sequenceID => {
        return this.apiChromeApolloAddContactsToSequence({
          contact_ids: ids,
          emailer_campaign_id: sequenceID,
          send_email_from_email_account_id: this.newContactSequenceEmailAccount,
          sequence_active_in_other_campaigns: !!this.newContactSequenceSequenceActiveInOtherCampaigns,
          sequence_no_email: !!this.newContactSequenceSequenceNoEmail,
          sequence_finished_in_other_campaigns: !!this.newContactSequenceSequenceFinishedInOtherCampaigns,
        }).then(data => {
        });
      });

      Promise.all(promises).then(() => {
        this.dispatch('updateLoading', false);
        this._hideBulkAddToSequenceDialog();

        this.showGenericToast({
          type: 'success',
          header: 'Contacts added to sequence(s).',
          duration: 5000,
        });

        // Update the stage displayed in the UI by searching for contacts again. There might be a more efficient way
        // to do this to save an API call.
        this._searchForContacts();
      });
    }
  }
}

customElements.define(ApolloContactList.is, ApolloContactList);