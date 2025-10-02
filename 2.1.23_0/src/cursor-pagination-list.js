import { html, css, LitElement } from 'lit';
import '@vaadin/button';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/vaadin-lumo-styles/vaadin-iconset.js';

import { sharedStyles } from './utils/shared-styles.js';

export class CursorPaginationListElement extends LitElement {
  static get is() {
    return 'cursor-pagination-list';
  }

  static get styles() {
    return [
      sharedStyles,
      css`
        #pagesWrapper {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
        }

        #pagesWrapper .left {
          min-width: 40px;
        }

        #pagesWrapper .right {
          margin-right: 1em;
        }

        #pages {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          margin: 10px;
        }

        #pages > vaadin-button {
          margin: 0 5px;
          font-size: 0.9em;
        }

        @media (max-width: 420px) {
          #pages {
            font-size: 0.9em;
          }

          #pages > vaadin-button {
            padding: 0;
          }

          #pagesWrapper .right {
            margin-right: 0.5em;
          }
        }
      `,
    ] ;
  }

  render() {
    return html`
      <div id="pagesWrapper">
        <div id="pages">
          ${this.showFirstPage ? html`
            <vaadin-button theme="icon" @click="${this._firstPage}" title="First page" .disabled="${this.disabled}">
              <vaadin-icon icon="vaadin:angle-double-left" slot="prefix"></vaadin-icon>
              First Page
            </vaadin-button>
          ` : null}

          ${this.previousCursor && this.previousCursor.length ? html`
            <vaadin-button theme="icon" @click="${this._prev}" title="Previous page" .disabled="${this.disabled}">
              <vaadin-icon icon="vaadin:angle-left" slot="prefix"></vaadin-icon>
              Previous Page
            </vaadin-button>
          ` : null}

          ${this.nextCursor && this.nextCursor.length ? html`
            <vaadin-button theme="icon secondary" @click="${this._next}" title="Next page" .disabled="${this.disabled}">
              <vaadin-icon icon="vaadin:angle-right" slot="suffix"></vaadin-icon>
              Next Page
            </vaadin-button>
          ` : null}
        </div>
      </div>
    `;
  }

  static get properties() {
    return {
      disabled: { type: Boolean },
      nextCursor: { type: String }, 
      previousCursor: { type: String }, 
      showFirstPage: { type: Boolean },
    };
  }

  constructor() {
    super();

    /** @type {boolean} */
    this.disabled = false;
    /** @type {string} */
    this.nextCursor = '';
    /** @type {string} */
    this.previousCursor = '';
    /** @type {boolean} */
    this.showFirstPage = false;
  }

  _goToCursor(cursor) {
    this.dispatchEvent(new CustomEvent('cursor-change', {
      composed: true,
      bubbles: true,
      detail: {
        cursor: cursor,
      },
    }));
  }

  _firstPage() {
    this._goToCursor('');
  }

  _next() {
    this._goToCursor(this.nextCursor);
  }

  _prev() {
    this._goToCursor(this.previousCursor);
  }
}

customElements.define(CursorPaginationListElement.is, CursorPaginationListElement);