import { css } from 'lit';
import { gray300, gray400, gray700, gray800, primary, primary300, primary400 } from './colors.js';
import { badge } from '@vaadin/vaadin-lumo-styles/badge';

export const sharedStyles = css`
  :root {
    --lumo-primary-color: hsl(207, 86%, 54%);
    --lumo-primary-text-color: hsl(207, 86%, 54%);
    --sl-color-primary-50: #e3f2fd;
    --sl-color-primary-100: #bbdefb;
    --sl-color-primary-200: #90caf9;
    --sl-color-primary-300: #64b5f6;
    --sl-color-primary-400: #42a5f5;
    --sl-color-primary-500: #2196f3;
    --sl-color-primary-600: #1e88e5;
    --sl-color-primary-700: #1976d2;
    --sl-color-primary-800: #1565c0;
    --sl-color-primary-900: #0d47a1;
  }

  a {
    color: ${primary};
  }

  vaadin-button.primary.small {
    color: white;
  }

  .boxed {
    border-radius: 3px;
    border: 1px solid #cfd8dc;
    padding: 1em;
    box-shadow: 0px 2px 4px rgba(0,0,0,.1);
    transition: box-shadow 1s;
    flex: 0 0 40%;
  }

  .boxed:hover {
    box-shadow: 0px 8px 12px rgba(0,0,0,.2);
  }

  .flex {
    display: flex;
  }

  .flex.col {
    flex-direction: column;
  }

  .flex.row {
    flex-direction: row;
  }

  .flex.wrap {
    flex-wrap: wrap;
  }

  .row {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }

  .row.center {
    justify-content: center;
  }

  .flex.aic {
    align-items: center;
  }

  .flex.ais {
    align-items: start;
  }

  .flex.aie {
    align-items: end;
  }

  .flex.jcc {
    justify-content: center;
  }

  .flex.jcs {
    justify-content: start;
  }

  .flex.jcsb {
    justify-content: space-between;
  }

  .mt1 {
    margin-top: 1em !important;
  }

  .mt15 {
    margin-top: 1.5em !important;
  }

  .mt0 {
    margin-top: 0 !important;
  }

  .mt025 {
    margin-top: 0.25em !important;
  }

  .mt05 {
    margin-top: 0.5em !important;
  }

  .mt5p {
    margin-top: 5px !important;
  }

  .mb1 {
    margin-bottom: 1em !important;
  }

  .mb0 {
    margin-bottom: 0 !important;
  }

  .mb05 {
    margin-bottom: 0.5em !important;
  }

  .ml1 {
    margin-left: 1em !important;
  }

  .ml2 {
    margin-left: 2em !important;
  }

  .mr05 {
    margin-right: 0.5em !important;
  }

  .mr1 {
    margin-right: 1em !important;
  }

  .p0 {
    padding: 0 !important;
  }

  .pb0 {
    padding-bottom: 0 !important;
  }

  .pb1 {
    padding-bottom: 1em !important;
  }

  .pt0 {
    padding-top: 0 !important;
  }

  .pt05 {
    padding-top: 0.5em !important;
  }

  .pt1 {
    padding-top: 1em !important;
  }

  img.i24 {
    height: 24px;
    width: 24px;
    margin-right: 0.75em;
  }

  .i32 {
    height: 32px;
    width: 32px;
    margin-right: 0.75em;
  }

  .pc {
    color: ${primary};
  }

  .cpoint {
    cursor: pointer !important;
  }

  vaadin-menu-bar.cpoint vaadin-menu-bar-button {
    cursor: pointer !important;
  }

  .w100p, .fw {
    width: 100%;
  }

  .lh15 {
    line-height: 1.5em;
  }

  vaadin-button {
    cursor: pointer;
    color: ${primary};
  }

  vaadin-button[theme~=primary] {
    background-color: ${primary};
    color: white;
  }

  vaadin-button[theme~=delete] {
    background-color: #f44336;
    color: white;
  }

  vaadin-button[theme~=warning] {
    background-color: #ffc107;
    color: white;
  }

  vaadin-button vaadin-icon {
    color: ${primary};
  }

  vaadin-icon[icon="vaadin:ellipsis-dots-v"] {
    cursor: pointer;
  }

  vaadin-button[theme~=delete] vaadin-icon {
    color: white !important;
  }

  vaadin-button[theme~=warning] vaadin-icon {
    color: white !important;
  }

  vaadin-button[theme~=primary] vaadin-icon {
    color: white !important;
  }

  vaadin-button[theme~=contrast], vaadin-menu-bar[theme~=contrast] vaadin-menu-bar-button {
    color: ${gray700} !important;
  }

  vaadin-button[theme~=contrast] vaadin-icon {
    color: ${gray700} !important;
  }

  vaadin-button[theme~=contrast]:hover {
    color: ${gray800} !important;
  }

  vaadin-button[theme~=bordered], vaadin-menu-bar[theme~=bordered] vaadin-menu-bar-button {
    border: 1px solid ${gray400} !important;
  }

  vaadin-icon {
    color: ${gray800};
  }

  .mw300 {
    max-width: 300px;
  }

  .mw400 {
    max-width: 400px;
  }

  .mw500 {
    max-width: 500px;
  }

  .mw600 {
    max-width: 600px;
  }

  .mw650 {
    max-width: 650px;
  }

  .lumo-secondary-text-color {
    color: var(--lumo-secondary-text-color) !important;
  }

  .lumo-subscript {
    font-size: var(--lumo-font-size-s);
    color: var(--lumo-secondary-text-color);
  }

  .lumo-subscript-xs {
    font-size: var(--lumo-font-size-xs);
    color: var(--lumo-secondary-text-color);
  }

  .lumo-subscript-xxs {
    font-size: var(--lumo-font-size-xxs);
    color: var(--lumo-secondary-text-color);
  }

  .lumo-subscript-medium {
    font-size: var(--lumo-font-size-m);
    color: var(--lumo-secondary-text-color);
  }

  .tac {
    text-align: center;
  }

  .apiwarning {
    font-size: 0.9em;
    background-color: #fff9c4;
    padding: 0.5em;
  }

  .apiwarning ul {
    margin: 0.25em 0;
  }

  .fs09 {
    font-size: 0.9em;
  }

  .limitedfeatures {
    margin-top: 1em;
    padding: 0.75em;
    background-color: ${gray300};
    border-radius: 5px;
    line-height: 1.25em;
  }

  .red {
    color: red;
  }

  vaadin-details-summary {
    white-space: normal; /* in vaadin 24.1.0, white-space is set to nowrap which breaks multiline summaries */
  }
`;

const $_documentContainer = document.createElement('template');

$_documentContainer.innerHTML = `<dom-module id="shared-styles">
  <template>
    <style>
      ${sharedStyles}
    </style>
  </template>
</dom-module>

<dom-module id="lumo-badge">
  <template>
    <style>
      ${badge}
    </style>
  </template>
</dom-module>

<dom-module id="dialog-styles" theme-for="vaadin-dialog-overlay">
  <style>
    ${sharedStyles}

    h3 {
      margin-top: 0;
      margin-bottom: 0.5em;
    }

    h4 {
      margin-top: 0;
      margin-bottom: 0.5em;
    }

    p {
      color: var(--lumo-body-text-color);
    }

    .buttons {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
    }

    .buttons vaadin-button[theme~="primary"] {
      margin-left: 2em;
    }
  </style>
</dom-module>`;

document.head.appendChild($_documentContainer.content);