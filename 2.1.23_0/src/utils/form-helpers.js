export const formHelpers = {
  serialize: (form) => {
    const formData = new FormData(form);
    const object = {};

    formData.forEach((value, key) => {
      if (Reflect.has(object, key)) {
        const entry = object[key];
        if (Array.isArray(entry)) {
          entry.push(value);
        } else {
          object[key] = [object[key], value];
        }
      } else {
        object[key] = value;
      }
    });

    // Now handle vaadin components (e.g., vaadin-select) that do not serialize properly.
    if (form && form.children) {
      Array.from(form.children).flatMap(child => formHelpers.getValueFromElement(child)).filter(v => v).forEach(v => {
        object[v.name] = v.value;
      });
    }

    return object;
  },

  getValueFromElement(el) {
    if (el.nodeName === 'VAADIN-SELECT' && el.value && el.value.length) {
      return [{
        name: el.name,
        value: el.value,
      }];
    }

    if (el.children && el.children.length) {
      return Array.from(el.children).flatMap(child => formHelpers.getValueFromElement(child)).filter(v => v);
    }

    return null;
  }
};

