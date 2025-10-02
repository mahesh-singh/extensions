export class IdentifierExtractorTiktok {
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
      snav: !!document.body.querySelector('h2[data-e2e="user-title"] svg'),
    };
    let foundData = false;

    // Extract follower count
    let el = document.querySelector('strong[data-e2e="followers-count"]');
    if (el) {
      let count = this.convertCountStringToInt(el.textContent.trim());
      if (count > 0) {
        data.snfo = count;
        foundData = true;
      }
    }

    // Extract following count
    el = document.querySelector('strong[data-e2e="following-count"]');
    if (el) {
      let count = this.convertCountStringToInt(el.textContent.trim());
      if (count > 0) {
        data.snfi = count;
        foundData = true;
      }
    }

    // Extract likes count
    el = document.querySelector('strong[data-e2e="likes-count"]');
    if (el) {
      let count = this.convertCountStringToInt(el.textContent.trim());
      if (count > 0) {
        data.snlike = count;
        foundData = true;
      }
    }

    // Extract account name
    el = document.querySelector('[data-e2e="user-subtitle"]');
    if (el && el.textContent && el.textContent.trim().length) {
      data.snan = el.textContent.trim();
      foundData = true;
    }

    // Extract account description
    el = document.querySelector('[data-e2e="user-bio"]');
    if (el && el.textContent && el.textContent.trim().length) {
      data.snd = el.textContent.trim();
      foundData = true;
    }

    // Extract "not found"
    if (!data.snfo) {
      let els = Array.from(document.body.querySelectorAll('p'));
      for (let i = 0; i <= els.length; i++) {
        let el = els[i];
        if (el && el.textContent.trim() === "Couldn't find this account") {
          data.snnf = true;
          foundData = true;
          break;
        }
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
    