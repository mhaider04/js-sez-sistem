import { lazy, Suspense, createElement } from 'react';
export default function dynamic(loader) {
  const L = lazy(() => loader().then((m) => ('default' in m ? m : { default: m })));
  return (props) => createElement(Suspense, { fallback: null }, createElement(L, props));
}
