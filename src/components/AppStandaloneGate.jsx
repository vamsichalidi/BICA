/**
 * AppStandaloneGate — passthrough component.
 * Previously blocked non-standalone users; now removed to allow
 * full web + PWA hybrid experience. Children always render.
 */
export default function AppStandaloneGate({ children }) {
  return children;
}