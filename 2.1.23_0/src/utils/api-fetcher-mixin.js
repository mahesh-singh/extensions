import { storageKeyServerDomain, defaultServerDomain } from './state-mixin.js';

export async function getAPIDomain() {
  return new Promise((resolve) => {
    chrome.storage.local.get(storageKeyServerDomain, (result) => {
      switch (result[storageKeyServerDomain]) {
        case "dev.storeleads.app":
        case "staging.storeleads.app":
          resolve(result[storageKeyServerDomain]);
          break;
        default:
          resolve(defaultServerDomain);
      }
    });
  });
}

export async function getAPIRoot() {
  return new Promise((resolve) => {
    getAPIDomain().then(domain => {
      resolve('https://' + domain + '/json/public/api/chrome/v1');
    });
  });
}

export async function getJSONAuthAPIRoot() {
  return new Promise((resolve) => {
    getAPIDomain().then(domain => {
      resolve('https://' + domain + '/json/auth');
    });
  });
}

export function encodeGetParams(p) {
  return Object.keys(p).sort().map((k) => {
    return [k, p[k]].map(encodeURIComponent).join('=')
  }).join('&');
}

export const APIFetcherMixin = subclass => class APIFetcherMixin extends subclass {
  parseResponseObjectWithJSON(response) {
    return new Promise((resolve) => response.json()
      .then((json) => resolve({
        response: response,
        json,
      })));
  }

  checkResponseObjectForError(obj) {
    if (obj.response.status >= 400) {
      if (obj.json && obj.json.error && obj.json.error.trim && obj.json.error.trim().length) {
        throw new Error(`Error: HTTP ${obj.response.status} ${obj.json.error}`);
      }

      throw new Error('Error: HTTP ' + obj.response.status);
    }

    return false;
  }

  encodeGetParams(p) {
    return Object.keys(p).sort().map((k) => {
      return [k, p[k]].map(encodeURIComponent).join('=')
    }).join('&');
  }

  async apiFetchDomainData(host, params={}) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + host;

      if (params && Object.keys(params).length) {
        url += '?' + this.encodeGetParams(params);
      }

      return fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiSalesforceDescribe(objectType) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/salesforce/describe/' + objectType;

      return fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiFetchSalesforceAccount(host, params={}) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/salesforce/domain/' + host;

      if (params && Object.keys(params).length) {
        url += '?' + this.encodeGetParams(params);
      }

      return fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiCreateSalesforceAccount(host) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(jsonAuthAPIRoot => {
      return fetch(jsonAuthAPIRoot + '/domain/' + host + '/salesforce', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        // Let UI handle the response by showing a validation error to the user.
        if (obj.response.status === 422) {
          return obj.json;
        }

        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiCreateSalesforceAccountManual(host, account) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(jsonAuthAPIRoot => {
      return fetch(jsonAuthAPIRoot + '/domain/' + host + '/salesforce/manual', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify(account),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        // Let UI handle the response by showing a validation error to the user.
        if (obj.response.status === 422) {
          return obj.json;
        }

        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiHubSpotDescribe(objectType) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/hubspot/describe/' + objectType;

      return fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiFetchHubSpotCompany(host, params={}) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/hubspot/domain/' + host;

      if (params && Object.keys(params).length) {
        url += '?' + this.encodeGetParams(params);
      }

      return fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiCreateHubSpotCompany(host) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(jsonAuthAPIRoot => {
      return fetch(jsonAuthAPIRoot + '/domain/' + host + '/hubspot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        // Let UI handle the response by showing a validation error to the user.
        if (obj.response.status === 422) {
          return obj.json;
        }

        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiFetchOutreachAccount(host, params={}) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/outreach/domain/' + host;

      if (params && Object.keys(params).length) {
        url += '?' + this.encodeGetParams(params);
      }

      return fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiOutreachDescribe(objectType) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/outreach/describe/' + objectType;

      return fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiUpdateCRMFieldsToShow(resource={}) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/account/crm/fields';

      return fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(resource),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiFetchDomainByOGSiteName(sitename, params={}) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain-by-site-name/' + encodeURI(sitename);

      if (params && Object.keys(params).length) {
        url += '?' + this.encodeGetParams(params);
      }

      return fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }


  async apiCreateHubSpotContact(domainName, params) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + '/hubspot/contact';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify(params),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async _apiCreateCRMContactFromPersonalDataProvider(crmName, personalDataProviderName, domainName, params) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + `/${crmName}/contact/${personalDataProviderName}`;

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify(params),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (obj.response.status === 422) {
          return obj.json;
        }

        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiCreateHubSpotContactFromApollo(domainName, params) {
    return this._apiCreateCRMContactFromPersonalDataProvider('hubspot', 'apollo', domainName, params);
  }

  apiCreateHubspotContactFromCognism(domainName, params) {
    return this._apiCreateCRMContactFromPersonalDataProvider('hubspot', 'cognism', domainName, params);
  }

  apiCreateHubSpotContactFromContactOut(domainName, params) {
    return this._apiCreateCRMContactFromPersonalDataProvider('hubspot', 'contactout', domainName, params);
  }

  apiCreateSalesforceContactFromApollo(domainName, params) {
    return this._apiCreateCRMContactFromPersonalDataProvider('salesforce', 'apollo', domainName, params);
  }

  apiCreateSalesforceContactFromCognism(domainName, params) {
    return this._apiCreateCRMContactFromPersonalDataProvider('salesforce', 'cognism', domainName, params);
  }

  apiCreateSalesforceContactFromContactOut(domainName, params) {
    return this._apiCreateCRMContactFromPersonalDataProvider('salesforce', 'contactout', domainName, params);
  }

  _apiCreateCRMLeadFromPersonalDataProvider(crmName, personalDataProviderName, domainName, params) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + `/${crmName}/lead/${personalDataProviderName}`;
      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify(params),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (obj.response.status === 422) {
          return obj.json;
        }

        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiCreateSalesforceLeadFromApollo(domainName, params) {
    return this._apiCreateCRMLeadFromPersonalDataProvider('salesforce', 'apollo', domainName, params);
  }

  apiCreateSalesforceLeadFromCognism(domainName, params) {
    return this._apiCreateCRMLeadFromPersonalDataProvider('salesforce', 'cognism', domainName, params);
  }

  apiCreateSalesforceLeadFromContactOut(domainName, params) {
    return this._apiCreateCRMLeadFromPersonalDataProvider('salesforce', 'contactout', domainName, params);
  }

  async apiCreateSalesforceLead(domainName, email) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + '/salesforce/lead';
      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          email: email,
        }),
      }).then((response) => {
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        this.dispatch('updateLoading', false);
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiCreateSalesforceContact(domainName, email) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + '/salesforce/contact';
      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          email: email,
        }),
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiChromeApolloSearchForPeople(host, params={}) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/apollo/domain/people/search/' + host;
      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(params),
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiChromeApolloSearchForContacts(host, params={}) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/apollo/domain/contacts/search/' + host;
      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(params),
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiChromeApolloCreateContact(contact) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/apollo/contacts';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(contact),
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiChromeApolloBulkCreateContact(body) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/apollo/contacts/bulk';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(body),
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiChromeApolloUpdateContact(contact) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/apollo/contacts';

      return fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(contact),
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiChromeApolloAddContactsToSequence(body) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/apollo/sequence/contacts';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(body),
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiChromeApolloRemoveContactsFromSequence(body) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/apollo/sequence/contacts/delete';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(body),
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiChromeApolloUpdateContactStage(body) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/apollo/contacts/contact_stage';

      return fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(body),
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiChromeApolloRefreshData() {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/apollo/refresh';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiSaveIntegrationPeopleColumnsToDisplay(integrationName, body) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(apiRoot => {
      let url = apiRoot + '/account/' + integrationName + '/people-columns-to-show';
      return fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify(body),
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiSaveApolloPeopleColumnsToDisplay(selectedColumns) {
    return this.apiSaveIntegrationPeopleColumnsToDisplay('apollo', {
      apctd: selectedColumns,
    });
  }

  apiSaveApolloContactColumnsToDisplay(selectedColumns) {
    return this.apiSaveIntegrationPeopleColumnsToDisplay('apollo', {
      acctd: selectedColumns,
    });
  }

  apiSaveContactOutPeopleColumnsToDisplay(selectedColumns) {
    return this.apiSaveIntegrationPeopleColumnsToDisplay('contactout', {
      coutactd: selectedColumns,
    });
  }

  apiSaveIntegrationPeopleOpened(integrationName, body) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(apiRoot => {
      let url = apiRoot + '/account/' + integrationName + '/people-closed';
      return fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify(body),
      }).then((response) => {
        this.dispatch('updateLoading', false);

        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiSaveApolloPeopleOpened(opened) {
    return this.apiSaveIntegrationPeopleOpened('apollo', {
      apc: !opened,
    });
  }

  apiSaveApolloContactsOpened(opened) {
    return this.apiSaveIntegrationPeopleOpened('apollo', {
      acc: !opened,
    });
  }

  apiSaveCognismPeopleOpened(opened) {
    return this.apiSaveIntegrationPeopleOpened('cognism', {
      cogpc: !opened,
    });
  }

  apiSaveContactOutPeopleOpened(opened) {
    return this.apiSaveIntegrationPeopleOpened('contactout', {
      coutpc: !opened,
    });
  }

  async apiChromeCognismSearchForContacts(params={}) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/cognism/domain/contact/search';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(params),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiSaveCognismAccountColumnsToDisplay(selectedColumns) {
    return getJSONAuthAPIRoot().then(apiRoot => {
      let url = apiRoot + '/account/cognism/account-columns-to-show';

      return fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          cactd: selectedColumns,
        }),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiGetAppDetails(appIdentifier, summary=false) {
    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/app/1.' + appIdentifier;
      if (summary) {
        url += '?' + encodeGetParams({ summary: 'true' });
      }

      return fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiRequestReviewForMissingDomain(domainName) {
    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + '/request-addition';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          domain_name: domainName,
        }),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiRequestReviewForDomainRemoval(domainName) {
    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + '/request-removal';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          domain_name: domainName,
        }),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiSuggestCategoriesForDomain(domainName, categories) {
    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + '/suggest-categories';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          domain_name: domainName,
          categories: categories,
        }),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiSuggestClusterDomainsForDomain(domainName, clusterDomains) {
    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + '/suggest-cluster-domains';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          domain_name: domainName,
          cluster_domains: clusterDomains,
        }),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiCaptureStaticWebsite(domainName, body) {
    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + '/static-website';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          domain_name: domainName,
          home_page_body: body,
        }),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }
  
        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiScanForTechnology(domainName, bodies) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/technology/scan';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          name: domainName,
          bodies: bodies,
        }),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }

        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiScanForIdentifiers(domainName, bodies) {
    this.dispatch('updateLoading', true);

    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/identifier/scan';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          name: domainName,
          bodies: bodies,
        }),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }

        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiAddDomainToList(domain, listName) {
    return getJSONAuthAPIRoot().then(jsonAuthAPIRoot => {
      return fetch(jsonAuthAPIRoot + '/list/' + encodeURIComponent(listName) + '/' + domain.name, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }

        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiRemoveDomainFromList(domain, listName) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(jsonAuthAPIRoot => {
      return fetch(jsonAuthAPIRoot + '/list/' + encodeURIComponent(listName) + '/' + domain.name, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        // Let UI handle the response by showing a validation error to the user.
        if (obj.response.status === 422) {
          return obj.json;
        }

        if (this.checkResponseObjectForError(obj)) {
          return {};
        }

        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiGetAllListsForAccount() {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(jsonAuthAPIRoot => {
      return fetch(jsonAuthAPIRoot + '/list', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }

        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiGetListsForDomain(domain) {
    this.dispatch('updateLoading', true);

    return getJSONAuthAPIRoot().then(jsonAuthAPIRoot => {
      return fetch(jsonAuthAPIRoot + '/domain/' + domain.name + '/lists', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }

        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  getListsForDomain(domain) {
    return getJSONAuthAPIRoot().then(jsonAuthAPIRoot => {
      let url = jsonAuthAPIRoot + '/domain/' + domain.name + '/lists';
      return fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }

        return obj.json;
      });
    });
  }

  apiSuppressCity(domainName) {
    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + '/suppress-city';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          domain_name: domainName,
        }),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }

        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  apiSuppressEmails(domainName) {
    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/domain/' + domainName + '/suppress-identifiers';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          domain_name: domainName,
        }),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }

        return obj.json;
      }).catch((e) => {
        this.dispatch('updateLoading', false);
        console.log(e);
        throw e;
      });
    });
  }

  async apiChromeContactOutSearchForContacts(params={}) {
    return getAPIRoot().then(apiRoot => {
      let url = apiRoot + '/contactout/domain/contact/search';

      return fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(params),
      }).then((response) => {
        this.dispatch('updateLoading', false);
        return this.parseResponseObjectWithJSON(response);
      }).then((obj) => {
        if (this.checkResponseObjectForError(obj)) {
          return {};
        }

        return obj.json;
      }).catch((e) => {
        console.log(e);
        throw e;
      });
    });
  }
}