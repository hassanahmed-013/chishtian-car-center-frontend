import { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useNavigate } from 'react-router-dom';
import { paymentsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { CreditCard, Lock } from 'lucide-react';

const CheckoutForm = ({ car, user, formData }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const cardStyle = {
    style: {
      base: {
        color: '#ffffff',
        fontFamily: 'Inter, sans-serif',
        fontSmoothing: 'antialiased',
        fontSize: '16px',
        '::placeholder': { color: '#8b949e' }
      },
      invalid: { color: '#ef4444', iconColor: '#ef4444' }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    
    if (!formData.street || !formData.city || !formData.fullName || !formData.phone) {
      toast.error('Please fill in all required delivery details before paying.');
      return;
    }

    setLoading(true);
    setError(null);
    const toastId = toast.loading('Processing payment...');

    try {
      // Step 1: Create payment intent on backend
      const { data } = await paymentsAPI.createPaymentIntent({
        amount: car.price,
        carId: car._id
      });

      // Step 2: Confirm payment with Stripe
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        data.clientSecret,
        {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: { 
              name: formData.fullName, 
              email: user.email,
              phone: formData.phone
            }
          }
        }
      );

      if (stripeError) {
        setError(stripeError.message);
        toast.error(stripeError.message, { id: toastId });
        setLoading(false);
        return;
      }

      // Step 3: Confirm on backend + create order
      const orderRes = await paymentsAPI.confirmPayment({
        paymentIntentId: paymentIntent.id,
        carId: car._id,
        deliveryAddress: {
          street: formData.street,
          city: formData.city,
          zipCode: formData.zipCode
        },
        phone: formData.phone
      });

      toast.success('Payment successful!', { id: toastId });

      // Step 4: Redirect to success page
      navigate(`/order-confirmed/${orderRes.data.orderId}`);

    } catch (err) {
      const msg = err.response?.data?.message || 'Payment failed. Please try again.';
      setError(msg);
      toast.error(msg, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl p-4 mb-6">
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-3 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-blue-500" />
          Secure Card Details
        </label>
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-3 transition focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
          <CardElement options={cardStyle} />
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-6">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:opacity-50 text-white font-bold rounded-xl transition shadow-lg shadow-blue-500/25 flex justify-center items-center gap-2"
      >
        {loading ? (
          <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> Processing...</>
        ) : (
          <><Lock className="w-5 h-5" /> Pay PKR {car.price.toLocaleString()}</>
        )}
      </button>
    </form>
  );
};

export default CheckoutForm;
