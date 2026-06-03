import { Shield, DollarSign, Wrench, Award, Clock, Users } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: <Shield className="w-12 h-12" />,
      title: 'Certified Quality',
      description: 'Every vehicle undergoes rigorous inspection and certification process'
    },
    {
      icon: <DollarSign className="w-12 h-12" />,
      title: 'Best Prices',
      description: 'Competitive pricing with flexible financing options available'
    },
    {
      icon: <Wrench className="w-12 h-12" />,
      title: 'Free Maintenance',
      description: 'Complimentary maintenance service for the first year'
    },
    {
      icon: <Award className="w-12 h-12" />,
      title: 'Warranty Included',
      description: 'Comprehensive warranty coverage on all vehicles'
    },
    {
      icon: <Clock className="w-12 h-12" />,
      title: '24/7 Support',
      description: 'Round-the-clock customer support for your convenience'
    },
    {
      icon: <Users className="w-12 h-12" />,
      title: 'Expert Team',
      description: 'Professional staff ready to assist you at every step'
    }
  ];

  return (
    <section className="py-20 bg-[var(--bg-primary)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-[var(--text-primary)] mb-4">Why Choose Us</h2>
          <p className="text-xl text-[var(--text-secondary)] max-w-2xl mx-auto">
            Experience excellence with our premium services and customer-first approach
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="bg-[var(--bg-card)] p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-[var(--border-color)]"
            >
              <div className="text-blue-500 mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">{feature.title}</h3>
              <p className="text-[var(--text-secondary)]">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
