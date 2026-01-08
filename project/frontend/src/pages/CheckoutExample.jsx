import React, { useState } from 'react';
import StripeCheckoutButton from '../components/StripeCheckoutButton';
import './CheckoutExample.css';

/**
 * Example component showing how to use the Stripe Checkout integration
 * This can be used in your pricing page or product page
 */
const CheckoutExample = () => {
  const [dealId, setDealId] = useState(null);
  const [amount, setAmount] = useState(99.99);
  const [productName, setProductName] = useState('ShopyFlow Pro Plan');

  // Example: When user selects a pricing plan
  const handlePlanSelection = (plan) => {
    // In real app, you would create a deal first via API
    // For this example, we'll simulate having a deal_id
    
    switch(plan) {
      case 'starter':
        setAmount(49.99);
        setProductName('ShopyFlow Starter Plan');
        setDealId(1); // This would come from your backend after creating a deal
        break;
      case 'pro':
        setAmount(99.99);
        setProductName('ShopyFlow Pro Plan');
        setDealId(2);
        break;
      case 'enterprise':
        setAmount(199.99);
        setProductName('ShopyFlow Enterprise Plan');
        setDealId(3);
        break;
      default:
        break;
    }
  };

  const handleSuccess = (response) => {
    console.log('Checkout session created:', response);
    // User will be redirected to Stripe automatically
  };

  const handleError = (error) => {
    console.error('Checkout error:', error);
    alert(`Error: ${error}`);
  };

  return (
    <div className="checkout-example-container">
      <div className="checkout-example-card">
        <h1>Choose Your Plan</h1>
        <p className="subtitle">Select a plan and proceed to payment</p>

        {/* Pricing Plans */}
        <div className="pricing-grid">
          <div className="pricing-card">
            <h3>Starter</h3>
            <div className="price">
              <span className="currency">$</span>
              <span className="amount">49.99</span>
              <span className="period">/mo</span>
            </div>
            <ul className="features">
              <li>✓ Up to 100 leads</li>
              <li>✓ Basic automation</li>
              <li>✓ Email support</li>
            </ul>
            <button 
              onClick={() => handlePlanSelection('starter')}
              className="select-plan-btn"
            >
              Select Plan
            </button>
          </div>

          <div className="pricing-card featured">
            <div className="badge">Most Popular</div>
            <h3>Pro</h3>
            <div className="price">
              <span className="currency">$</span>
              <span className="amount">99.99</span>
              <span className="period">/mo</span>
            </div>
            <ul className="features">
              <li>✓ Unlimited leads</li>
              <li>✓ Advanced automation</li>
              <li>✓ Priority support</li>
              <li>✓ HubSpot integration</li>
            </ul>
            <button 
              onClick={() => handlePlanSelection('pro')}
              className="select-plan-btn"
            >
              Select Plan
            </button>
          </div>

          <div className="pricing-card">
            <h3>Enterprise</h3>
            <div className="price">
              <span className="currency">$</span>
              <span className="amount">199.99</span>
              <span className="period">/mo</span>
            </div>
            <ul className="features">
              <li>✓ Everything in Pro</li>
              <li>✓ Custom workflows</li>
              <li>✓ Dedicated support</li>
              <li>✓ API access</li>
            </ul>
            <button 
              onClick={() => handlePlanSelection('enterprise')}
              className="select-plan-btn"
            >
              Select Plan
            </button>
          </div>
        </div>

        {/* Checkout Section */}
        {dealId && (
          <div className="checkout-section">
            <h2>Complete Your Purchase</h2>
            <div className="selected-plan-info">
              <div className="info-row">
                <span>Selected Plan:</span>
                <strong>{productName}</strong>
              </div>
              <div className="info-row">
                <span>Amount:</span>
                <strong>${amount.toFixed(2)}</strong>
              </div>
            </div>

            <StripeCheckoutButton
              dealId={dealId}
              amount={amount}
              productName={productName}
              buttonText="Proceed to Secure Payment"
              onSuccess={handleSuccess}
              onError={handleError}
            />

            <div className="security-badges">
              <span>🔒 Secure payment powered by Stripe</span>
              <span>💳 All major cards accepted</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutExample;
