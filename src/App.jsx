import { useTranslation } from 'react-i18next';
import { Navbar } from './components/Navbar/Navbar.jsx';
import { Hero } from './components/Hero/Hero.jsx';
import { Footer } from './components/Footer/Footer.jsx';
import { Section } from './components/ui/Section.jsx';
import { sections } from './sections.js';

export default function App() {
  const { t } = useTranslation();
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        {sections.map(({ id, labelKey, alt, Body }) => (
          <Section key={id} id={id} title={t(labelKey)} alt={alt}>
            <Body />
          </Section>
        ))}
      </main>
      <Footer />
    </>
  );
}
