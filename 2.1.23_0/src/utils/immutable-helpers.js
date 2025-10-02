// https://ultimatecourses.com/blog/all-about-immutable-arrays-and-objects-in-javascript
export const immutableHelpers = {
  arrayPush: (arr, item) => {
    return [...arr, item];
  },

  arrayUnshift: (arr, item) => {
    return [item, ...arr];
  },
};
