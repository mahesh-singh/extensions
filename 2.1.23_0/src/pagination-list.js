import { html, css, LitElement } from 'lit';

import '@vaadin/button';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/vaadin-lumo-styles/vaadin-iconset.js';
import { sharedStyles } from './utils/shared-styles.js';

export class PaginationListElement extends LitElement {
  static get is() {
    return 'pagination-list';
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
          user-select: none;
          padding: 5px;
          margin: 0 5px;
          border-radius: 10%;
          border: 0;
          background: transparent;
          font: inherit;
          outline: none;
          cursor: pointer;
        }

        #pages > vaadin-button:hover,
        #pages > vaadin-button:focus {
          color: #ccc;
          background-color: #eee;
        }

        #pages > vaadin-button[selected] {
          font-weight: bold;
          color: white;
          background-color: #ccc;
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
          ${this.hasPrevPage(this.page) ? html`
            <vaadin-button theme="icon" @click="${this._prev}" icon="lumo:arrow-left">
              <vaadin-icon icon="lumo:arrow-left" slot="prefix"></vaadin-icon>
            </vaadin-button>
          ` : null}

          ${this.pages.map(page => html`
            <vaadin-button theme="icon" @click="${e => this._select(page)}" ?selected="${this._isSelected(this.page, page)}">${page+1}</vaadin-button>
          `)}

          ${this.hasNextPage(this.pages, this.page) ? html`
            <vaadin-button theme="icon" @click="${this._next}">
              <vaadin-icon icon="lumo:arrow-right" slot="prefix"></vaadin-icon>
            </vaadin-button>
          ` : null}
        </div>
      </div>
    `;
  }

  static get properties() {
    return {
      pages: { type: Array },
      page: { type: Number },
      pageSize: { type: Number },
      total: { type: Number },
    };
  }

  constructor() {
    super();

    /** @type {array} */
    this.pages = [];
    /** @type {number} */
    this.page = 0;
    /** @type {number} */
    this.pageSize = 10;
    /** @type {number} */
    this.total = 0;
  }

  updated(changedProperties) {
    changedProperties.forEach((oldValue, propName) => {
      switch (propName) {
        case 'total':
        case 'page':
        case 'pageSize':
          this._calculatePages();
          break;
      }
    });
  }

  _calculatePages() {
    let minPage = Math.max(0, this.page - 5);
    let maxPage = Math.min(Math.ceil(this.total / this.pageSize), this.page + 4);

    let pages = [];
    for (let i = minPage; i < maxPage; i++) {
      pages.push(i); // this.pages is 0-indexed but is 1-indexed during render
    }

    if (pages.length <= 1) {
      this.pages = [];
    } else {
      this.pages = pages;
    }
  }

  hasNextPage(pages, page) {
    return pages && pages.length && pages[pages.length-1] > page;
  }

  hasPrevPage(page) {
    return page >= 1;
  }

  _goToPage(page) {
    this.dispatchEvent(new CustomEvent('page-change', {
      composed: true,
      bubbles: true,
      detail: {
        page: page,
      },
    }));
  }

  _select(page) {
    this._goToPage(page);
  }

  _next() {
    if (this.hasNextPage(this.pages, this.page)) {
      let page = Math.min(Math.ceil(this.total / this.pageSize), this.page + 1);
      this._goToPage(page);
    }
  }

  _prev() {
    if (this.hasPrevPage(this.page)) {
      let page = Math.max(0, this.page - 1);
      this._goToPage(page);
    }
  }

  _isSelected(page, item) {
    return page === item;
  }
}

customElements.define(PaginationListElement.is, PaginationListElement);