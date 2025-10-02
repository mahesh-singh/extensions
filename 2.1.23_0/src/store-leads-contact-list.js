import { LitElement, html, css } from 'lit';

import '@vaadin/button';
import '@vaadin/details';
import '@vaadin/grid';
import { columnBodyRenderer } from '@vaadin/grid/lit.js';
import '@vaadin/text-field';

import './icons.js';
import { sharedStyles } from './utils/shared-styles';
import { StateMixin } from './utils/state-mixin';
import './pagination-list';
import { APIFetcherMixin } from './utils/api-fetcher-mixin.js';
import { BaseElement } from './utils/base-mixin';

export class StoreLeadsContactList extends StateMixin(APIFetcherMixin(BaseElement)) {
  static get is() {
    return 'store-leads-contact-list';
  }

  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          width: 100%;
        }

        vaadin-grid {
          font-size: 0.9em;
        }

        vaadin-button:not(:first-of-type) {
          margin-left: 1em;
        }
      `,
    ]
  }

  render() {
    return html`
      ${this._showCreateIdentifiers(this.integrations, this.availableEmailIdentifiers) ? html`
        <vaadin-details opened class="mt05">
          <div slot="summary">Generic Email Addresses</div>

          <div class="fw">
            ${this.availableEmailIdentifiers && this.availableEmailIdentifiers.length ? html`
              <vaadin-grid .items="${this.availableEmailIdentifiers}" all-rows-visible>
                <vaadin-grid-column
                  width="12em"
                  header="Email"
                  path="value"
                  flex-grow="2"
                  resizable
                  frozen>
                </vaadin-grid-column>

                <vaadin-grid-column
                  width="24em"
                  headjer="Action"
                  flex-grow="0"
                  resizable
                  ${columnBodyRenderer((identifier) => html`
                    ${this._showCreateLeads(this.companyExists, this.integrationName) ? html`
                      <vaadin-button theme="small" @click="${e => this._createIdentifierAsLeadInCRM(e, identifier)}">Create Lead</vaadin-button>
                    ` : null}

                    ${this._showCreateContacts(this.companyExists, this.integrationName) ? html`
                      <vaadin-button theme="small" @click="${e => this._createIdentifierAsContactInCRM(e, identifier)}">Create Contact</vaadin-button>
                    ` : null}
                  `, [])}
                  text-align="end">
                </vaadin-grid-column>
              </vaadin-grid>
            ` : html`
              <p class="mt0">
                There are no generic emails available for ${this.domain.name}.
              </p>
            `}
          </div>
        </vaadin-details>
      ` : null}
    `;
  }

  static get properties() {
    return {
      availableEmailIdentifiers: { type: Array },
      // True if the domain exists as a company (AKA account) in the CRM.
      companyExists: { type: Boolean },
      domain: { type: Object },
      integrationName: { type: String },
      integrations: { type: Array },
    };
  }

  constructor() {
    super();

    /** @type {array} */
    this.availableEmailIdentifiers = [];
    /** @type {boolean} */
    this.companyExists = false;
    /** @type {string} */
    this.integrationName = '';
    /** @type {object} */
    this.domain = {};
    /** @type {array} */
    this.integrations = [];
  }

  stateChanged(state) {
    if (this.domain !== state.domain) {
      this.domain = state.domain;
    }

    if (this.integrations !== state.integrations) {
      this.integrations = state.integrations;
    }
  }

  _showCreateIdentifiers(integrations, availableEmailIdentifiers) {
    return this._arrayLength(availableEmailIdentifiers) && (this.hasManualContactCreationEnabled(this.integrationName.toLowerCase(), integrations) || this.hasManualLeadCreationEnabled(this.integrationName.toLowerCase(), integrations));
  }

  _createIdentifierAsLeadInCRM(e, identifier) {
    if (identifier) {
      this.dispatchEvent(new CustomEvent('create-store-leads-lead', {
        composed: true,
        bubbles: true,
        detail: {
          lead: identifier,
        },
      }));
    }
  }

  _createIdentifierAsContactInCRM(e, identifier) {
    if (identifier) {
      this.dispatchEvent(new CustomEvent('create-store-leads-contact', {
        composed: true,
        bubbles: true,
        detail: {
          contact: identifier,
        },
      }));
    }
  }

  _arrayLength (arr) {
    return arr ? arr.length : 0;
  }

  _eq(a, b) {
    return a === b;
  }

  _showCreateContacts(companyExists, integrationName) {
    switch (integrationName.toLowerCase()) {
      case 'salesforce':
        return companyExists && this.hasManualContactCreationEnabled(integrationName.toLowerCase(), this.integrations);
      default:
        return this.hasManualContactCreationEnabled(integrationName.toLowerCase(), this.integrations);
    }
  }

  _showCreateLeads(companyExists, integrationName) {
    return this.hasManualLeadCreationEnabled(integrationName.toLowerCase(), this.integrations);
  }
}

customElements.define(StoreLeadsContactList.is, StoreLeadsContactList);