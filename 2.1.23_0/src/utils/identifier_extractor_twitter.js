export class IdentifierExtractorTwitter {
  constructor(host, sendResponse) {
    this.host = host;
    this.sendResponse = sendResponse;
  }

  extract(isFinalRetry=false) {
    let href = window.location.href;
    let handle = window.location.pathname.replace(/^\//, '').replace(/\/$/, '');
    if (handle.includes('/')) {
      return;
    }

    let data = {
      href: href,
      handle: handle,
      sendResponse: this.sendResponse,
      snav: !!document.body.querySelector('[aria-label="Provides details about verified accounts."]'),
    };
    let foundData = false;

    // Extract follower count
    let els = Array.from(document.body.querySelectorAll('a[href$="/followers"]'));
    let els2 = Array.from(document.body.querySelectorAll('a[href$="/verified_followers"]'));
    els = els.concat(els2);
    for (let i = 0; i <= els.length; i++) {
      let el = els[i];
      if (!el) {
        continue;
      }

      let text = el.innerText.toLowerCase().trim();
      if (text.endsWith(" followers")) {
        text = text.replace(" followers", "");
        let count = this.convertCountStringToInt(text);
        if (count > 0) {
          data.snfo = count;
          foundData = true;
          break;
        }
      }
    }

    // Extract following count
    els = Array.from(document.body.querySelectorAll('a[href$="/following"]'));
    for (let i = 0; i <= els.length; i++) {
      let el = els[i];
      if (!el) {
        continue;
      }

      let text = el.innerText.toLowerCase().trim();
      if (text.endsWith(" following")) {
        text = text.replace(" following", "");
        let count = this.convertCountStringToInt(text);
        if (count > 0) {
          data.snfi = count;
          foundData = true;
          break;
        }
      }
    }

    // Extract account name and description
    let el = document.body.querySelector('[data-testid="UserName"]');
    if (el) {
      let accountName = (el.innerText || '').split("\n")[0].trim();

      if (accountName && accountName.length) {
        data.snan = accountName;
        foundData = true;
      }
    }

    el = document.body.querySelector('[data-testid="UserDescription"]');
    if (el) {
      let accountDescription = (el.innerText || '').replaceAll("\n", " ").trim();

      if (accountDescription && accountDescription.length) {
        data.snd = accountDescription;
        foundData = true;
      }
    }

    // Extract "not found"
    if (!data.snfo) {
        let el = document.body.querySelector('[data-testid="emptyState"]')
  
        if (el) {
          data.snnf = true;
          foundData = true;
        }
      }
  
      // Queue delivery of social media stats, flushed via setInterval above.
      if (foundData) {
        return {
          ok: foundData,
          data: data,
        };
      }
    }
  
    convertCountStringToInt(input) {
      let factor = 1;
      input = input.toUpperCase();
    
      if (input.endsWith("K")) {
        factor = 1000
        input = input.slice(0, -1);
      } else if (input.endsWith("M")) {
        factor = 1000000
        input = input.slice(0, -1);
      }
    
      let num = parseFloat(input.replaceAll(',', '')) * factor;
      return parseInt(num);
    }
  }