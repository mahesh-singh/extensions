import { html, css, LitElement } from 'lit';

import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/menu-bar';
import { sharedStyles } from './utils/shared-styles';

export class CognismPersonActionButton extends LitElement {
  static get is() {
    return 'cognism-person-action-button';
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
    };
  }

  get items() {
    let children = [
      { text: 'Open in Cognism' },
    ];

    // Cognism actions
    let cognismActions = [];
    if (this.showSaveAsContact) {
      cognismActions.push({ text: 'Save as Cognism Contact' });
    }

    if (cognismActions.length) {
      children.push({ component: 'hr' },);
      cognismActions.forEach(a => children.push(a));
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
      case 'Open in Cognism':
        this.dispatchEvent(new CustomEvent('open-in-cognism', {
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

customElements.define(CognismPersonActionButton.is, CognismPersonActionButton);