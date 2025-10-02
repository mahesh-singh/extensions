// @ts-nocheck
import { LitElement, html, css } from 'lit';
import { sharedStyles } from './utils/shared-styles.js';
import { openInNewTab } from './utils/url-helpers';

import "@vaadin/button";
import "@vaadin/select";

import { BaseElement } from './utils/base-mixin.js';
import { StateMixin, storageKeyServerDomain, storageKeySuppressIconStateChange, storageKeySendDataToStoreLeads, defaultServerDomain } from './utils/state-mixin.js';
import { gray800 } from './utils/colors.js';

export class StoreLeadsChromeAccountDetails extends StateMixin(BaseElement) {
  static get properties() {
    return {
      account: { type: Object },
      hasAccount: { type: Boolean },
      isAdmin: { type: Boolean },
      sendDataToStoreLeads: { type: Boolean },
      serverDomain: { type: String },
    }
  }

  constructor() {
    super();

    /** @type {object} */
    this.account = {};
    /** @type {boolean} */
    this.hasAccount = false;
    /** @type {boolean} */
    this.isAdmin = false;
    /** @type {boolean} */
    this.setIconState = true;
    /** @type {boolean} */
    this.sendDataToStoreLeads = true;
    /** @type {string} */
    this.serverDomain = defaultServerDomain;
  }

  firstUpdated() {
    chrome.storage.sync.get([
      storageKeySendDataToStoreLeads,
     ], (result) => {
      // Restore storageKeySendDataToStoreLeads
      let val = result[storageKeySendDataToStoreLeads];
      if (typeof(val) === 'boolean') {
        this.sendDataToStoreLeads = val;
      }
    });

    chrome.storage.local.get([
      storageKeyServerDomain,
      storageKeySuppressIconStateChange,
     ], (result) => {
      // Restore icon state.
      let val = result[storageKeySuppressIconStateChange];
      if (typeof(val) === 'boolean') {
        this.setIconState = !val;
      }

      this.serverDomain = result[storageKeyServerDomain] || defaultServerDomain;
    });
  }

  stateChanged(state) {
    if (this.account !== state.account) {
      this.account = state.account;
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
          this.isAdmin = !!(this.account && this.account.is_admin);
          break;
      }
    });
  }

  render() {
    return html`
      ${this.account?.email?.length ? html`
        <p>You are logged into Store Leads as ${this.account.email}</p>

        <vaadin-button theme="contrast bordered" href="https://${this.serverDomain}/logout target="_blank" @click="${this._onLogoutClick}">Logout</vaadin-button>

        <h4>Settings</h4>

        <sl-switch .checked="${this.setIconState}" @sl-change="${this._onSetIconStateChange}">
          Update Chrome Extension icon when visiting a domain that exists in your CRM.
        </sl-switch>

        <p class="indent lh15">
          When enabled, this superimposes a short abbreviation of the name of the CRM that has a record for the domain being visited in your browser.
        </p>

        <sl-switch .checked="${this.sendDataToStoreLeads}" @sl-change="${this._onSendDataToStoreLeadsChange}">
          Automatically update missing information in Store Leads.
        </sl-switch>

        <p class="indent lh15">
          When enabled, if the website you're visiting includes information that is not in the Store Leads database,
          the Chrome Extension will share this information with our servers so that it can be included in the next weekly update.
          <strong>No personal information is collected.</strong>
        </p>


        ${this.isAdmin ? html`
          <vaadin-select
            label="Server"
            value="${this.serverDomain}"
            class="mt0 pt0 fw"
            @value-changed="${this._onChangeServerDomain}"
            .items="${[
              {
                label: "Production",
                value: defaultServerDomain,
              },
              {
                label: "Staging",
                value: "staging.storeleads.app"
              },
              {
                label: "Development",
                value: "dev.storeleads.app"
              },
            ]}">
          </vaadin-select>
        ` : null}
      ` : html`
        <p>You are not logged into Store Leads.</p>

        <vaadin-button theme="primary" @click="${e => openInNewTab(`https://${this.serverDomain}/login`)}">Login</vaadin-button>

        <p>After you have logged in, come back and re-open the Store Leads Chrome extension.</p>
      `}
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

        h4 {
          margin-top: 1.5em;
        }

        .indent {
          margin-top: 0.75em;
          margin-bottom: 1.5em;
          margin-left: 2.5em;
        }
      `,
    ];
  }

  _onLogoutClick(e) {
    return fetch(`https://${this.serverDomain}/logout`).then(() => {
      this.logout();
    });
  }

  _onChangeServerDomain(e) {
    let value = e.detail.value;
    this.serverDomain = value;
    this.writeToChromeLocalStorage(storageKeyServerDomain, value);
    this.switchToServer(value);
  }

  _onSetIconStateChange(e) {
    let checked = !e.composedPath()[0].checked;
    this.writeToChromeLocalStorage(storageKeySuppressIconStateChange, checked);
  }

  _onSendDataToStoreLeadsChange(e) {
    let checked = e.composedPath()[0].checked;
    this.sendDataToStoreLeads = checked;
    this.writeToChromeSyncStorage(storageKeySendDataToStoreLeads, checked);
  }
}

customElements.define('slc-account-details', StoreLeadsChromeAccountDetails);
