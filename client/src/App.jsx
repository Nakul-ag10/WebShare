import './index.css'
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FeatureGrid from './components/FeatureGrid';
import HowItWorks from './components/HowItWorks';
import AppSection from './components/AppSection';
import Footer from './components/Footer';

export default function App() {
  return (
    <>
      <Navbar />
      <Hero />
      <FeatureGrid />
      <HowItWorks />
      <AppSection />
      <Footer />
    </>
  );
}