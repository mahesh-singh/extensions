// @ts-nocheck
import { html, css } from 'lit';

import '@vaadin/button';
import '@vaadin/dialog';
import { dialogRenderer } from '@vaadin/dialog/lit.js';
import '@vaadin/menu-bar';
import '@vaadin/radio-group';

import { primary, gray800, gray900, gray100 } from './utils/colors.js';
import { defaultServerDomain } from './utils/state-mixin.js';
import { sharedStyles } from './utils/shared-styles';
import { APIFetcherMixin } from './utils/api-fetcher-mixin.js';
import { StateMixin } from './utils/state-mixin.js';
import { BaseElement } from './utils/base-mixin.js';

const chromeExtensionVersion = 'STORE_LEADS_CHROME_EXTENSION_VERSION';
const listNamesThatCannotBeAdded = [
  'Notes',
];

export class StoreLeadsChromeTabContent extends StateMixin(APIFetcherMixin(BaseElement)) {
  static get is() {
    return 'slc-tab-content';
  }

  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
          color: ${gray800};
        }

        .header {
          color: ${gray900};
          padding: 1.2em 1.5em 0 1.5em;
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
        }

        .header h1 {
          font-family: 'Red Hat Display', 'Inter', 'Roboto', sans-serif;
          letter-spacing: 0.1em;
          font-size: 1.5em;
          margin-top: 2px;
          color: ${primary};
        }

        .header h2 {
          margin-top: 2px;
          margin-bottom: 0;
          color: ${primary};
        }

        .header .name {
          font-size: 1.75em;
        }

        .header .name a {
          text-decoration: none;
          color:inherit;
        }

        .content {
          padding: 0 1em 1em 1em;
          font-size: 16px;
        }

        .content ::slotted(p:first-of-type) {
          margin-top: 0;
        }

        .content .pagedata {
          margin-top: 0.5em;
          padding: 0.5em;
          border: 1px solid grey;
          border-radius: 5px;
          font-size: 0.9em;
          background-color: ${gray100};
        }

        .content .pagedata .title {
          margin-bottom: 0.25em;
        }

        .content .pagedata .data {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
        }
      `,
    ];
  }

  render() {
    return html`
      <sl-progress-bar ?indeterminate="${this.loading}" style="--height: 2px; --track-color=inherit"></sl-progress-bar>

      ${this.host && this.host.length ? html`
        <div class="header">
          <div>
            <div class="name">
              ${this.domain && this.domain.name && this.domain.name.length ? html`
                <a href="https://${this.apiDomain}/dashboard/domains#domain=${this.domain.name}" target="_blank">${this.domain.name}</a>`
              : this.host }
            </div>

            ${this.domain && this.domain.merchant_name && this.domain.merchant_name.length ? html`<h2>${this.domain.merchant_name}</h2>` : null}
          </div>

          <div class="flex col aic">
            <h1 class="mb0">Store Leads</h1>
            <div class="lumo-subscript">Version ${chromeExtensionVersion}</div>
          </div>

          ${this.tabMenuItems(this.account, this.domain).length ? html`
            <vaadin-menu-bar
              theme="icon small"
              class="cpoint"
              @item-selected="${this.tabMenuItemSelected}"
              .items="${this.tabMenuItems(this.account, this.domain)}">
            </vaadin-menu-bar>
          ` : null}
        </div>

        <div class="content">
          <slot></slot>

          ${this.pageData && Object.keys(this.pageData).length ? html`
            <div class="pagedata">
              <div class="title">Page Attributes</div>
              <div class="data">
                ${Object.keys(this.pageData).map(key => {
                  return html`
                    <div>
                      ${key}: ${this.pageData[key]}
                    </div>
                  `;
                })}
              </div>
            </div>
          ` : null}
        </div>
      ` : html`
        <div class="header">
          <h1>Store Leads</h1>

          <div class="name">
            No domain
          </div>
        </div>

        ${this.alwaysShowContent ?
          html`
            <div class="content">
              <slot></slot>
            </div>
          ` : html`
            <div class="content">
              Please reload the page or navigate to a new page to see data.
            </div>
          `
        }`
      }

      <vaadin-dialog
        .opened="${this.addToListOpened}"
        @opened-changed="${(e) => this.addToListOpened = e.detail.value}"
        ${dialogRenderer((dialog) => html`
          ${this.addToListOpened ? html`
            <div style="min-width: 400px; max-width: 600px;">
              <h4>Add To List</h4>

              <div class="flex row">
                <vaadin-radio-group
                  theme="vertical"
                  @value-changed="${e => this._addToListType = e.detail.value}"
                  .value="${this._addToListType}">
                  <vaadin-radio-button value="existing" label="Add to Existing List" focused></vaadin-radio-button>

                  <vaadin-radio-button value="new" label="Add to New List" class="mt1"></vaadin-radio-button>
                </vaadin-radio-group>

                <div class="flex col">
                  <vaadin-select
                    id="existingList"
                    .items="${this._listsThatCanBeAdded(this.lists).map(item => {
                      return {
                        label: item.name,
                        value: item.name,
                      };
                    })}"
                    @value-changed="${(e) => this._addToListSelectedListName = e.detail.value}"
                    .value="${this._addToListSelectedListName}">
                  </vaadin-select>

                  <vaadin-text-field
                    id="newList"
                    placeholder="New list name"
                    @value-changed="${(e) => this._addToListName = e.detail.value}"
                    .value="${this._addToListName}"></vaadin-text-field>
                </div>
              </div>

              <div class="buttons jcsb mt1">
                <vaadin-button @click="${e => this.addToListOpened = false}" theme="contrast bordered">
                  <vaadin-icon icon="vaadin:close-small" slot="prefix"></vaadin-icon>
                  Cancel
                </vaadin-button>

                <vaadin-button @click="${this._addToListConfirmation}" theme="primary" ?disabled="${this._addToListAddButtonDisabled(this._addToListType, this._addToListName)}">
                  <vaadin-icon icon="lumo:plus" slot="prefix"></vaadin-icon>
                  Add
                </vaadin-button>
              </div>
            </div>
        ` : null}
        `, [this.domain, this.lists, this._addToListType, this._addToListName])}>
      </vaadin-dialog>

      <vaadin-dialog
        .opened="${this.removeFromListOpened}"
        @opened-changed="${(e) => this.removeFromListOpened = e.detail.value}"
        ${dialogRenderer((dialog) => html`
          ${this.removeFromListOpened ? html`
            <div style="min-width: 300px; max-width: 400px;">
              <h4>Remove From List</h4>
              ${this.domain?.lists?.length ? html`
                ${this.domain.lists.map(list => html`
                  <div class="flex row jcsb fw">
                    <div>
                      ${list.name}
                    </div>

                    ${this._canRemoveFromList(list.name) ? html`
                      <vaadin-button @click="${e => this._removeDomainFromList(e, list)}" theme="icon small">
                        <vaadin-icon icon="dashboard:delete"></vaadin-icon>
                      </vaadin-button>
                    ` : null}
                  </div>
                `)}
              ` : html`
                <p>This domain does not belong to any lists.
              `}

              <div class="mt1">
                <vaadin-button @click="${e => this.removeFromListOpened = false}" theme="contrast bordered">
                  <vaadin-icon icon="vaadin:close-small" slot="prefix"></vaadin-icon>
                  Close
                </vaadin-button>
              </div>
            </div>
          ` : null}
        `, [this.domain])}>
      </vaadin-dialog>

      <vaadin-dialog
        .opened="${this.suppressCityDialogOpened}"
        @opened-changed="${(e) => this.suppressCityDialogOpened = e.detail.value}"
        ${dialogRenderer(() => html`
          <div style="min-width: 400px; max-width: 500px;">
            <h4>Suppress City for ${this.domain?.name || this.host}</h4>

            <p>
              Are you sure that you want to suppress the city for <strong>${this.domain?.name || this.host}</strong>? This will remove the city from
              the location for the domain.
            </p>

            <div class="flex row jcsb mt1">
              <vaadin-button theme="contrast bordered" @click="${e => this.suppressCityDialogOpened = false}">Close</vaadin-button>
              <vaadin-button theme="delete" @click="${this._suppressCity}">Suppress City</vaadin-button>
            </div>
          </div>
        `, [this.domain])}>
      </vaadin-dialog>


      <vaadin-dialog
        .opened="${this.suppressEmailsDialogOpened}"
        @opened-changed="${(e) => this.suppressEmailsDialogOpened = e.detail.value}"
        ${dialogRenderer(() => html`
          <div style="min-width: 400px; max-width: 500px;">
            <h4>Suppress Emails for ${this.domain?.name || this.host}</h4>

            <p>
              Are you sure that you want to suppress emails for <strong>${this.domain?.name || this.host}</strong>? This will remove generic emails (e.g., info@) 
              for this domain from the database in the next weekly update.
            </p>

            <div class="flex row jcsb mt1">
              <vaadin-button theme="contrast bordered" @click="${e => this.suppressEmailsDialogOpened = false}">Close</vaadin-button>
              <vaadin-button theme="delete" @click="${this._suppressEmails}">Suppress Emails</vaadin-button>
            </div>
          </div>
        `, [this.domain])}>
      </vaadin-dialog>

      <vaadin-dialog
        .opened="${this.addToDatabaseOpened}"
        @opened-changed="${(e) => this.addToDatabaseOpened = e.detail.value}"
        ${dialogRenderer(() => html`
          <div style="min-width: 400px; max-width: 500px;">
            <h4>Add ${this.domain?.name || this.host} to Database?</h4>

            <p>
              Are you sure that you want to add <strong>${this.domain?.name || this.host}</strong> to the database? This should only be done
              for sites with ecommerce functionality or brand sites.
            </p>

            <div class="flex row jcsb mt1">
              <vaadin-button theme="contrast bordered" @click="${e => this.addToDatabaseOpened = false}">Close</vaadin-button>
              <vaadin-button theme="primary" @click="${this.requestReviewForMissingDomain}">Add to Database</vaadin-button>
            </div>
          </div>
        `, [this.domain, this.addToDatabaseOpened])}>
      </vaadin-dialog>

      <vaadin-dialog
        .opened="${this.removeFromDatabaseOpened}"
        @opened-changed="${(e) => this.removeFromDatabaseOpened = e.detail.value}"
        ${dialogRenderer(() => html`
          <div style="min-width: 400px; max-width: 500px;">
            <h4>Remove ${this.domain?.name || this.host} from Database?</h4>

            <p>
              Are you sure that you want to remove <strong>${this.domain?.name || this.host}</strong> from the database? This should only be done
              for sites that do not have ecommerce functionality.
            </p>

            <div class="flex row jcsb mt1">
              <vaadin-button theme="contrast bordered" @click="${e => this.removeFromDatabaseOpened = false}">Close</vaadin-button>
              <vaadin-button theme="delete" @click="${this.requestReviewForDomainRemoval}">Remove from Database</vaadin-button>
            </div>
          </div>
        `, [this.domain, this.removeFromDatabaseOpened])}>
      </vaadin-dialog>
    `;
  }

  static get properties() {
    return {
      _addToListName: { type: String },
      _addToListSelectedListName: { type: String },
      _addToListType: { type: String },
      account: { type: Object },
      addToDatabaseOpened: { type: Boolean },
      addToListOpened: { type: Boolean },
      alwaysShowContent: { type: Boolean },
      apiDomain: { type: String },
      domain: { type: Object },
      host: { type: String },
      lists: { type: Array },
      listsLoaded: { type: Boolean },
      loading: { type: Boolean },
      pageData: { type: Object },
      removeFromDatabaseOpened: { type: Boolean },
      removeFromListOpened: { type: Boolean },
      suppressCityDialogOpened: { type: Boolean },
      suppressEmailsDialogOpened: { type: Boolean },
    }
  }

  constructor() {
    super();

    /** @type {object} */
    this.account = {};
    /** @type {string} */
    this._addToListName = '';
    /** @type {string} */
    this._addToListSelectedListName = '';
    /** @type {string} */
    this._addToListType = 'existing';
    /** @type {boolean} */
    this.addToListOpened = false;
    /** @type {boolean} */
    this.alwaysShowContent = false;
    /** @type {string} */
    this.apiDomain = defaultServerDomain;
    /** @type {object} */
    this.domain = {};
    /** @type {string} */
    this.host = '';
    /** @type {array} */
    this.lists = [];
    /** @type {boolean} */
    this.listsLoaded = false;
    /** @type {boolean} */
    this.loading = false;
    /** @type {object} */
    this.pageData = {};
    /** @type {boolean} */
    this.removeFromListOpened = false;
    /** @type {boolean} */
    this.suppressCityDialogOpened = false;
    /** @type {boolean} */
    this.suppressEmailsDialogOpened = false;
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

    if (this.loading !== state.loading) {
      this.loading = state.loading;
    }

    if (this.pageData !== state.pageData) {
      this.pageData = state.pageData;
    }
  }

  updated(changedProperties) {
    changedProperties.forEach((oldValue, propName) => {
      switch (propName) {
        case '_addToListType':
          this._addToListTypeChanged(this._addToListType);
          break;
        case '_addToListSelectedListName':
          this._addToListSelectedListNameChanged(this._addToListSelectedListName);
          break;
        case '_addToListName':
          this._addToListNameChanged(this._addToListName);
          break;
        case 'lists':
          this._listsChanged(this.lists);
          break;
      }
    });
  }

  _captureStaticWebsite(e) {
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
                header: 'Static website captured.',
                duration: 5000,
              });
            });
          }
        });
      }
    });
  }

  tabMenuItems(account, domain) {
    let menuEntries = [];

    if (account?.is_domain_management_approver) {
      if (this.domain?.name === this.host) {
        if (account?.is_admin_super_user) {
          menuEntries.push('Remove from Database');
        }
      } else {
        menuEntries.push('Add to Database');
      }
    }

    if (domain?.name?.length) {
      menuEntries.push('Add to List');
    }

    if (domain?.lists?.length) {
      menuEntries.push('Remove from List');
    }

    if (account?.is_admin_with_static_website_management) {
      menuEntries.push('Capture Static');
    }

    if (account?.is_domain_management_approver) {
      if (domain?.platform === 'Shopify') {
        menuEntries.push('Suppress City');
      }

      menuEntries.push('Suppress Emails');
    }

    return [
      {
        component: this.createItem('ellipsis-dots-v', 'Actions'),
        children: menuEntries.sort().map(text => {
          return {
            text: text,
          };
        }),
      }
    ];
  }

  createItem(iconName, ariaLabel) {
    const item = document.createElement('vaadin-context-menu-item');
    const icon = document.createElement('vaadin-icon');
    item.setAttribute('aria-label', ariaLabel);
    icon.setAttribute('icon', `vaadin:${iconName}`);
    item.appendChild(icon);
    return item;
  }

  tabMenuItemSelected(e) {
    let selectedItem = e.detail.value;
    let actionName = selectedItem.text;

    switch (actionName) {
      case 'Suppress City':
        if (this.account?.is_domain_management_approver) {
          this.suppressCityDialogOpened = true;
        }
        break;
      case 'Suppress Emails':
        if (this.account?.is_domain_management_approver) {
          this.suppressEmailsDialogOpened = true;
        }
        break;
      case 'Capture Static':
        if (this.account?.is_admin_with_static_website_management) {
          this._captureStaticWebsite();
        }
        break;
      case 'Add to Database':
        this.addToDatabaseOpened = true;
        break;
      case 'Remove from Database':
        this.removeFromDatabaseOpened = true;
        break;
      case 'Add to List':
        if (!this.listsLoaded) {
          this.apiGetAllListsForAccount().then((data) => {
            this.lists = data.lists || [];
            this.listsLoaded = true;
            this.addToListOpened = true;
          });
        } else {
          this.addToListOpened = true;
        }
        break;
      case 'Remove from List':
        this.removeFromListOpened = true;
        break;
      default:
        throw new Error(`unsupported menu item ${actionName}`);
    }
  }

  _suppressCity(e) {
    if (this.account?.is_domain_management_approver) {
      let host = this.domain?.name || this.host;
      this.apiSuppressCity(host).then(data => {
        this.suppressCityDialogOpened = false;
        this.showGenericToast({
          type: 'success',
          header: 'City suppressed for domain=' + host,
          duration: 5000,
        });
      });
    }
  }

  _suppressEmails(e) {
    if (this.account?.is_domain_management_approver) {
      let host = this.domain?.name || this.host;
      this.apiSuppressEmails(host).then(data => {
        this.suppressEmailsDialogOpened = false;
        this.showGenericToast({
          type: 'success',
          header: 'Emails suppressed for domain=' + host,
          duration: 5000,
        });
      });
    }
  }

  _canRemoveFromList(listName) {
    return !listNamesThatCannotBeAdded.includes(listName);
  }

  _listsThatCanBeAdded(lists) {
    return (lists || []).filter(l => {
      // Filter out special list (Notes) and also lists that are defined by saved searches.
      return !listNamesThatCannotBeAdded.includes(l.name) && l.type === 'manual' && l.object === 'domain';
    });
  }

  _addToListAddButtonDisabled(_addToListType, _addToListName) {
    return !(_addToListType === 'existing' || _addToListName && _addToListName.length);
  }

  _addToListNameChanged(addToListName) {
    if (addToListName?.length) {
      this._addToListType = 'new';
    }
  }

  _addToListSelectedListNameChanged(addToListSelectedListName) {
    if (addToListSelectedListName?.length) {
      this._addToListType = 'existing';
    }
  }

  // vaadin-radio-group takes the focus after a click, so we need to focus the associated
  // form field after the next render.
  async _addToListTypeChanged(addToListType) {
    if (this.addToListDialogOpened) {
      let id = addToListType === 'new' ? 'newList' : 'existingList';
      let el = document.body.querySelector('#' + id);
      if (el) {
          await this.updateComplete;
          el.focus();
      }
    }
  }

  _listsChanged(lists) {
    if (lists && lists.length) {
      this._addToListSelectedListName = this._defaultListName(lists);
    }
  }

  _removeDomainFromList(e, list) {
    return this.apiRemoveDomainFromList(this.domain, list.name).then((data) => {
      this.removeFromListOpened = false;

      this.domain.lists = this.domain.lists.filter(l => l.name !== list.name);

      this.showGenericToast({
        type: 'success',
        header: `Domain removed from "${list.name}" list.`,
        duration: 5000,
      });
    });
  }

  _defaultListName(lists) {
    let candidates = this._listsThatCanBeAdded(lists);
    if (candidates && candidates.length) {
      if (candidates.length === 1) {
        return candidates[0].name;
      }

      return candidates.find(l => l.name !== 'Favorites').name;
    }
  }

  _addToListConfirmation() {
    let listName = this._addToListType === 'existing' ? this._addToListSelectedListName : this._addToListName;
    return this._addToList(this.domain, listName).then(() => {
      this.addToListOpened = false;

      this.showGenericToast({
        type: 'success',
        header: `Domain added to "${listName}" list.`,
        duration: 5000,
      });

      // Clear the list name since we don't want the "new list" dialog to default to the value of an existing list.
      this._addToListName = '';

      // Reload all lists from the server if this is a new list.
      this._conditionallyLoadListsIfListNameDoesNotExist(listName);
    });
  }

  _addToList(domain, listName) {
    return this.apiAddDomainToList(domain, listName).then((data) => {
      if (data && data.list) {
        this.apiGetListsForDomain(domain).then(data => {
          this.domain.lists = data.lists || [];
        });
      }
    });
  }

  _conditionallyLoadListsIfListNameDoesNotExist(listName) {
    if (!(this.lists && this.lists.length)) {
      this.apiGetAllListsForAccount().then((data) => {
        this.lists = data.lists || [];
        this.listsLoaded = true;
      });
    } else {
      let found = false;
      for (var i = 0; i < this.lists.length; i++) {
        if (this.lists[i].name === listName) {
          found = true;
          break;
        }
      }

      if (!found) {
        this.apiGetAllListsForAccount().then((data) => {
          this.lists = data.lists || [];
          this.listsLoaded = true;
        });
      }
    }
  }

  requestReviewForMissingDomain(e) {
    this.apiRequestReviewForMissingDomain(this.domain?.name || this.host).then(data => {
      this.addToDatabaseOpened = false;
      this.showGenericToast({
        type: 'success',
        header: 'Thank you. This website will be reviewed shortly.',
        duration: 5000,
      });
    });
  }

  requestReviewForDomainRemoval(e) {
    this.apiRequestReviewForDomainRemoval(this.domain?.name).then(data => {
      this.removeFromDatabaseOpened = false;
      this.showGenericToast({
        type: 'success',
        header: 'Thank you. This website will be reviewed shortly.',
        duration: 5000,
      });
    });
  }
}

customElements.define('slc-tab-content', StoreLeadsChromeTabContent);
