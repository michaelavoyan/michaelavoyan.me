import {ErrorBoundary} from './components/ErrorBoundary';
import {About} from './features/about/About';
import {Contact} from './features/contact/Contact';
import {Experience} from './features/experience/Experience';
import {Expertise} from './features/expertise/Expertise';
import {Hero} from './features/hero/Hero';
import {SiteFooter} from './features/site/SiteFooter';
import {SiteHeader} from './features/site/SiteHeader';
import {Work} from './features/work/Work';
import {Writing} from './features/writing/Writing';

/**
 * Single-page site. Components are pure and stateless: all content is static data colocated
 * with each feature, so there are no effects, subscriptions or client-side stores.
 */
export function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <ErrorBoundary>
        <main id="main">
          <Hero />
          <Experience />
          <Expertise />
          <Work />
          <Writing />
          <About />
          <Contact />
        </main>
      </ErrorBoundary>
      <SiteFooter />
    </>
  );
}
