import { motion } from 'framer-motion';

const AnimationWrapper = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-[#050505] flex items-center justify-center p-4 overflow-hidden"
    >
      {children}
    </motion.div>
  );
};

export default AnimationWrapper;