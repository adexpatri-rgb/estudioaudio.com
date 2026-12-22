// Stand-in for the site builder's runtime. The studio only needs these names to exist.
const nada = new Proxy(function () {}, {
  get: (_, k) => (k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : nada),
  apply: () => nada,
  construct: () => nada,
  set: () => true,
});
const sinEditor = undefined; // "am I inside the visual editor?" -> no
export { nada, sinEditor };
