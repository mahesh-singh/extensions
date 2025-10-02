export const MessageLogout = '__LOGOUT';
export const MessageShowGenericToast = '__SHOW_GENERIC_TOAST';
export const MessageUseServerDomain = '__USE_SERVER_DOMAIN';
export const MessageReloadDomain = '__RELOAD_DOMAIN';

export const storageKeyDomainFields = 'df';
export const storageKeySendDataToStoreLeads = 'sdtsl';
export const storageKeyServerDomain = 'sd';
export const storageKeySuppressIconStateChange = 'sisc';
export const storageKeyChromeExtensionDataCollectorKey = 'scedc';

export const defaultServerDomain = 'storeleads.app';

export function writeToChromeLocalStorage(key, value) {
  // Store the list of selected fields to show in chrome.storage.local.
  let o = {};
  o[key] = value;
  chrome.storage.local.set(o);
}

export function writeToChromeSyncStorage(key, value) {
  // Store the list of selected fields to show in chrome.storage.sync.
  let o = {};
  o[key] = value;
  chrome.storage.sync.set(o);
}

export const StateMixin = subclass => class StateMixin extends subclass {
  logout() {
    // Send a message to the background script to logout.
    chrome.runtime.sendMessage({
      msg: MessageLogout,
    });

    // Send a message to top-level component to logout.
    document.dispatchEvent(new CustomEvent('__SL_EVENT', {
      detail: {
        msg: MessageLogout,
      }
    }));
  }

  showGenericToast(details={}) {
    document.dispatchEvent(new CustomEvent('__SL_EVENT', {
      detail: {
        msg: MessageShowGenericToast,
        type: details.type,
        header: details.header,
      }
    }));
  }

  reloadDomain(details={}) {
    document.dispatchEvent(new CustomEvent('__SL_EVENT', {
      detail: {
        msg: MessageReloadDomain,
      }
    }));
  }

  writeToChromeLocalStorage(key, value) {
    // Store the list of selected fields to show in chrome.storage.local.
    let o = {};
    o[key] = value;
    chrome.storage.local.set(o);
  }

  writeToChromeSyncStorage(key, value) {
    // Store the list of selected fields to show in chrome.storage.sync.
    let o = {};
    o[key] = value;
    chrome.storage.sync.set(o);
  }

  switchToServer(serverDomain) {
    document.dispatchEvent(new CustomEvent('__SL_EVENT', {
      detail: {
        msg: MessageUseServerDomain,
        use: serverDomain,
      }
    }));
  }

  showCreateContacts(integrationName, integrations, companyExists) {
    if (!integrationName) {
      return false
    }

    switch (integrationName.toLowerCase()) {
      case 'salesforce':
        if (!companyExists) {
          return false;
        }
        break;
    }

    return this.hasManualContactCreationEnabled(integrationName.toLowerCase(), integrations);
  }

  showCreateLeads(integrationName, integrations) {
    if (!integrationName) {
      return false
    }

    return this.hasManualLeadCreationEnabled(integrationName.toLowerCase(), integrations);
  }

  hasManualAccountCreationEnabled(integrationName, integrations) {
    return this._integrationHasFeatureEnabled(integrationName, integrations, 'mace');
  }

  hasManualContactCreationEnabled(integrationName, integrations) {
    return this._integrationHasFeatureEnabled(integrationName, integrations, 'mcce');
  }

  hasManualLeadCreationEnabled(integrationName, integrations) {
    return this._integrationHasFeatureEnabled(integrationName, integrations, 'mlce');
  }

  _integrationHasFeatureEnabled(integrationName, integrations, attribute) {
    if (integrations && integrations.length) {
      for (let i=0; i<integrations.length; i++) {
        if (integrations[i].name === integrationName && integrations[i].enabled) {
          let meta = JSON.parse(integrations[i].meta);
          return !!meta[attribute];
        }
      }
    }

    return false;
  }

  _activeDomainName(domain, host) {
    return domain && domain.name ? domain.name : host;
  }
}