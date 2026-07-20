import { Navbar } from './components/Navbar/Navbar.jsx';
import { Hero } from './components/Hero/Hero.jsx';
import { Footer } from './components/Footer/Footer.jsx';
import { Section } from './components/ui/Section.jsx';
import { sections } from './sections.js';

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        {sections.map(({ id, label, alt, Body }) => (
          <Section key={id} id={id} title={label} alt={alt}>
            <Body />
          </Section>
        ))}
      </main>
      <Footer />
    </>
  );
}
