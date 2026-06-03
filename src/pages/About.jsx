import { Award, Users, Car, Target } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-[var(--text-primary)] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-4">About Chishtian Car Center</h1>
          <p className="text-xl text-blue-200">Your Trusted Partner in Premium Automobiles</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <div>
            <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-6">Our Story</h2>
            <p className="text-[var(--text-secondary)] mb-4 leading-relaxed">
              Founded in 2009, Chishtian Car Center has been serving the automotive needs of our community for over 15 years. 
              What started as a small dealership has grown into one of the most trusted names in the region.
            </p>
            <p className="text-[var(--text-secondary)] mb-4 leading-relaxed">
              We pride ourselves on offering an extensive selection of quality vehicles, from luxury sedans to powerful SUVs, 
              all backed by our commitment to customer satisfaction and transparent business practices.
            </p>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Our team of experienced professionals is dedicated to helping you find the perfect vehicle that matches your 
              lifestyle and budget. We believe in building lasting relationships with our customers, not just making sales.
            </p>
          </div>
          <div>
            <img 
              src="https://images.unsplash.com/photo-1562911791-c7a97b729ec5?w=800" 
              alt="Car Showroom" 
              className="rounded-xl shadow-2xl w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <div className="bg-[var(--bg-card)] p-8 rounded-xl shadow-lg text-center">
            <Car className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2">500+</h3>
            <p className="text-[var(--text-secondary)]">Cars Available</p>
          </div>
          <div className="bg-[var(--bg-card)] p-8 rounded-xl shadow-lg text-center">
            <Users className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2">1000+</h3>
            <p className="text-[var(--text-secondary)]">Happy Customers</p>
          </div>
          <div className="bg-[var(--bg-card)] p-8 rounded-xl shadow-lg text-center">
            <Award className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2">15+</h3>
            <p className="text-[var(--text-secondary)]">Years Experience</p>
          </div>
          <div className="bg-[var(--bg-card)] p-8 rounded-xl shadow-lg text-center">
            <Target className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2">98%</h3>
            <p className="text-[var(--text-secondary)]">Satisfaction Rate</p>
          </div>
        </div>

        <div className="bg-[var(--bg-card)] rounded-xl shadow-lg p-12">
          <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-8 text-center">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">Quality</h3>
              <p className="text-[var(--text-secondary)]">
                Every vehicle undergoes rigorous inspection to ensure the highest standards of quality and reliability.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">Trust</h3>
              <p className="text-[var(--text-secondary)]">
                We build lasting relationships through transparency, honesty, and exceptional customer service.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">Excellence</h3>
              <p className="text-[var(--text-secondary)]">
                We strive for excellence in everything we do, from vehicle selection to after-sales support.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
