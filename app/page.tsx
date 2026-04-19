import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import CaseStudies from '@/components/sections/CaseStudies';
import WorkGallery from '@/components/sections/WorkGallery';
import Contact from '@/components/sections/Contact';
import SmartHirePreview from '@/components/sections/SmartHirePreview';

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <CaseStudies />
      <SmartHirePreview />
      <WorkGallery />
      <Contact />
    </>
  );
}
