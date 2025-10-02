import { html, css, LitElement } from 'lit';
import { sharedStyles } from './utils/shared-styles.js';

import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/menu-bar';

export class ApolloPersonActionButton extends LitElement {
  static get is() {
    return 'apollo-person-action-button';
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
    let children = [
      { text: 'Open in Apollo' },
      { text: 'Open in LinkedIn' },
    ];

    // Apollo.io actions
    let apolloActions = [];
    if (this.showSaveAsContact) {
      apolloActions.push({ text: 'Save as Apollo.io Contact' });
    }

    if (this.showChangeContactStage) {
      apolloActions.push({ text: 'Change Stage' });
    }

    if (this.showChangeContactLabels) {
      apolloActions.push({ text: 'Change Lists' });
    }

    if (this.showAddContactToSequence) {
      apolloActions.push({ text: 'Add to Sequence' });
    }

    if (this.showRemoveContactFromSequence) {
      apolloActions.push({ text: 'Remove from Sequence' });
    }

    if (apolloActions.length) {
      children.push({ component: 'hr' },);
      apolloActions.forEach(a => children.push(a));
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
      case 'Open in Apollo':
        this.dispatchEvent(new CustomEvent('open-in-apollo', {
          bubbles: true,
          composed: true,
          detail: {
            person: this.person,
          },
        }));

        break;
      case 'Open in LinkedIn':
        this.dispatchEvent(new CustomEvent('open-in-linkedin', {
          bubbles: true,
          composed: true,
          detail: {
            person: this.person,
          },
        }));

        break;
      case 'Save as Apollo.io Contact':
        this.dispatchEvent(new CustomEvent('save-as-apollo-contact', {
          bubbles: true,
          composed: true,
          detail: {
            person: this.person,
          },
        }));

        break;
      case 'Change Stage':
        this.dispatchEvent(new CustomEvent('change-contact-stage', {
          bubbles: true,
          composed: true,
          detail: {
            person: this.person,
          },
        }));

        break;
      case 'Change Lists':
        this.dispatchEvent(new CustomEvent('change-contact-labels', {
          bubbles: true,
          composed: true,
          detail: {
            person: this.person,
          },
        }));

        break;
      case 'Add to Sequence':
        this.dispatchEvent(new CustomEvent('add-contact-to-sequence', {
          bubbles: true,
          composed: true,
          detail: {
            person: this.person,
          },
        }));

        break;
      case 'Remove from Sequence':
        this.dispatchEvent(new CustomEvent('remove-contact-from-sequence', {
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

customElements.define(ApolloPersonActionButton.is, ApolloPersonActionButton);