import {renderToString} from 'react-dom/server';
import {App} from './App';
import './styles/tokens.css';
import './styles/base.css';

/** Build-time prerender used by scripts/prerender.mjs to emit static HTML into dist/index.html. */
export function render(): string {
  return renderToString(<App />);
}
