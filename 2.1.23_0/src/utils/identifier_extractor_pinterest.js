export class IdentifierExtractorPinterest {
  constructor(host, sendResponse) {
    this.host = host;
    this.sendResponse = sendResponse;
  }

  extract() {
    let href = window.location.href;
    let handle = window.location.pathname.replace(/^\//, '').replace(/\/$/, '');
    if (handle.includes('/')) {
      return;
    }

    let data = {
      href: href,
      handle: handle,
      sendResponse: this.sendResponse,
    };
    let foundData = false;

    // Extract follower count
    let el = document.querySelector('[data-test-id="profile-followers-link"]');
    if (el) {
      let count = this.convertCountStringToInt(el.textContent.trim().replace(' followers', ''));
      if (count > 0) {
        data.snfo = count;
        foundData = true;
      }
    }

    if (!data.snfo) {
      let elements = Array.from(document.querySelectorAll('[data-test-id="profile-header"] span'));
      for (let i = 0; i < elements.length; i++) {
        let el = elements[i];
        if (el.textContent.endsWith(' followers')) {
          let count = this.convertCountStringToInt(el.textContent.trim().replace(' followers', ''));
          if (count > 0) {
            data.snfo = count;
            foundData = true;
          }
        }
      }
    }

    // Extract following count
    el = document.querySelector('[data-test-id="follower-count"]');
    if (el) {
      let count = this.convertCountStringToInt(el.textContent.trim().replace(' following', ''));
      if (count > 0) {
        data.snfi = count;
        foundData = true;
      }
    }

    // Extract account name
    el = document.querySelector('[data-test-id="profile-header"]');
    if (el && el.textContent && el.textContent.trim().length) {
      data.snan = el.textContent.trim().split(';')[0];
      foundData = true;
    }

    // Extract account description
    el = document.querySelector('[data-test-id="profileAboutText"]');
    if (el && el.textContent && el.textContent.trim().length) {
      data.snd = el.textContent.trim();
      foundData = true;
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
