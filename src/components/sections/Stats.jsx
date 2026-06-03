import { TrendingUp, Users, Car, Award } from 'lucide-react';

const Stats = () => {
  const stats = [
    { icon: <Car className="w-8 h-8" />, value: '500+', label: 'Cars in Stock' },
    { icon: <Users className="w-8 h-8" />, value: '1000+', label: 'Happy Clients' },
    { icon: <Award className="w-8 h-8" />, value: '15+', label: 'Years Experience' },
    { icon: <TrendingUp className="w-8 h-8" />, value: '98%', label: 'Satisfaction Rate' }
  ];

  return (
    <section className="py-16 bg-gradient-to-r from-blue-900 to-blue-700 text-[var(--text-primary)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="flex justify-center mb-4 text-blue-300">
                {stat.icon}
              </div>
              <p className="text-4xl font-bold mb-2">{stat.value}</p>
              <p className="text-blue-200">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
