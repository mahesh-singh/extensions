import { html, css, LitElement } from 'lit';
import { sharedStyles } from './utils/shared-styles.js';

import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/menu-bar';

export class ContactOutPersonActionButton extends LitElement {
  static get is() {
    return 'contactout-person-action-button';
  }

  static get styles() {
    return [
      sharedStyles,
      css`
        vaadin-menu-bar {
          --lumo-clickable-cursor: pointer;
          cursor: var(--lumo-clickable-cursor);
        }
      `,
    ] ;
  }

  render() {
    return html`
      <vaadin-menu-bar
        theme="icon small"
        @item-selected="${this.itemSelected}"
        .items="${this.items}">
      </vaadin-menu-bar>
    `;
  }

  static get properties() {
    return {
      integrationName: {
        type: String,
        value: 'CRM',
      },

      person: {
        type: Object,
      },

      showCreateContact: {
        type: Boolean,
        value: false,
      },

      showCreateLead: {
        type: Boolean,
        value: false,
      },

      showSaveAsContact: {
        type: Boolean,
        value: false,
      },

      showChangeContactStage: {
        type: Boolean,
        value: false,
      },

      showChangeContactLabels: {
        type: Boolean,
        value: false,
      },

      showAddContactToSequence: {
        type: Boolean,
        value: false,
      },

      showRemoveContactFromSequence: {
        type: Boolean,
        value: false,
      },
    };
  }

  get items() {
    let children = [];

    if (this.person?.url?.length || this.person?.li_vanity?.length) {
      children.push({ text: 'Open in LinkedIn' });
    }

    // CRM actions
    if (this.showCreateContact || this.showCreateLead) {
      children.push({ component: 'hr' },);
    }

    if (this.showCreateContact) {
      children.push({ text: 'Create ' + this.integrationName + ' Contact' });
    }

    if (this.showCreateLead) {
      children.push({ text: 'Create ' + this.integrationName + ' Lead' });
    }

    return [
      {
        component: this.createItem('ellipsis-dots-v', 'Actions'),
        children: children,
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

  itemSelected(e) {
    let selectedItem = e.detail.value;
    let actionName = selectedItem.text;

    switch (actionName) {
      case 'Open in LinkedIn':
        this.dispatchEvent(new CustomEvent('open-in-linkedin', {
          bubbles: true,
          composed: true,
          detail: {
            person: this.person,
          },
        }));

        break;
      default:
        if (actionName.startsWith('Create ') && actionName.endsWith('Contact'))  {
          this.dispatchEvent(new CustomEvent('create-contact', {
            bubbles: true,
            composed: true,
            detail: {
              person: this.person,
            },
          }));
        } else if (actionName.startsWith('Create ') && actionName.endsWith('Lead'))  {
          this.dispatchEvent(new CustomEvent('create-lead', {
            bubbles: true,
            composed: true,
            detail: {
              person: this.person,
            },
          }));
        }
    }
  }
}

customElements.define(ContactOutPersonActionButton.is, ContactOutPersonActionButton);