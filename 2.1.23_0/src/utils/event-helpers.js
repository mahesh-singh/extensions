export const eventHelpers = {
  path: (e) => {
    return (e.composedPath && e.composedPath()) || e.path;
  },
};
