import Hero from "../components/sections/Hero";
import Features from "../components/sections/Features";
import Stats from "../components/sections/Stats";
import FeaturedCars from "../components/sections/FeaturedCars";
import Testimonials from "../components/sections/Testimonials";

const Home = () => {
  return (
    <>
      <Hero />
      <Features />
      <Stats />
      <FeaturedCars />
      <Testimonials />
    </>
  );
};

export default Home;