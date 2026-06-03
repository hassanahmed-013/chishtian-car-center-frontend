import React, { useState } from 'react';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import toast from 'react-hot-toast';

export default function CheckoutForm({ amount, onSuccess, onLoading }) {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);
    onLoading(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        // Return URL is omitted intentionally here because we handle the success visually on the frontend without redirection for SPA fluidity
      },
      redirect: 'if_required' 
    });

    if (error) {
      if (error.type === "card_error" || error.type === "validation_error") {
        setMessage(error.message);
        toast.error(error.message);
      } else {
        setMessage("An unexpected error occurred.");
        toast.error("An unexpected error occurred.");
      }
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      toast.success("Payment successful!");
      onSuccess();
    }

    setIsLoading(false);
    onLoading(false);
  };

  return (
    <form id="payment-form" onSubmit={handleSubmit} className="space-y-6 mt-4 p-4 border border-blue-100 bg-[var(--bg-card)] rounded-xl shadow-inner">
      <h3 className="font-bold text-gray-800 border-b pb-2">Card Details</h3>
      <PaymentElement id="payment-element" options={{ layout: "tabs" }} />
      <button 
        disabled={isLoading || !stripe || !elements} 
        id="submit"
        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-[var(--text-primary)] py-4 rounded-xl font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition shadow disabled:opacity-50"
      >
        <span id="button-text">
          {isLoading ? <div className="spinner" id="spinner">Processing...</div> : `Pay PKR ${amount.toLocaleString()}`}
        </span>
      </button>
      {message && <div id="payment-message" className="text-red-500 text-sm mt-2">{message}</div>}
    </form>
  );
}
