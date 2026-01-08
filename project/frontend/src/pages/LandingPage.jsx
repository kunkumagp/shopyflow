import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { leadService } from '../services/leadService';
import StripeCheckoutButton from '../components/StripeCheckoutButton';
import './LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (formData.phone && !/^\+?[\d\s-()]+$/.test(formData.phone)) {
      newErrors.phone = 'Phone number is invalid';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      await leadService.createLead({
        ...formData,
        source: 'website',
        status: 'new',
      });
      
      setSuccess(true);
      setFormData({ name: '', email: '', phone: '' });
      
      setTimeout(() => {
        setSuccess(false);
      }, 5000);
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || 'Failed to submit. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error for this field
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const pricingPlans = [
    {
      name: 'Starter',
      price: 29,
      description: 'Perfect for small businesses',
      features: [
        '100 leads/month',
        'Basic HubSpot integration',
        'Email automation',
        'Standard support',
        'Basic analytics',
      ],
      popular: false,
    },
    {
      name: 'Professional',
      price: 99,
      description: 'For growing businesses',
      features: [
        'Unlimited leads',
        'Full HubSpot integration',
        'Advanced email automation',
        'Priority support',
        'Advanced analytics',
        'Custom workflows',
        'API access',
      ],
      popular: true,
    },
    {
      name: 'Enterprise',
      price: 299,
      description: 'For large organizations',
      features: [
        'Everything in Professional',
        'Dedicated account manager',
        'Custom integrations',
        'White-label options',
        'SLA guarantee',
        'Advanced security',
        'Team training',
      ],
      popular: false,
    },
  ];

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Marketing Automation <br />
              <span className="gradient-text">Made Simple</span>
            </h1>
            <p className="hero-subtitle">
              Capture, nurture, and convert leads automatically with ShopyFlow. 
              Seamlessly integrate with HubSpot and Stripe for complete sales automation.
            </p>
            <div className="hero-cta">
              <a href="#get-started" className="btn btn-primary btn-lg">
                Get Started Free →
              </a>
              <a href="#features" className="btn btn-secondary btn-lg">
                Learn More
              </a>
            </div>
            <div className="hero-stats">
              <div className="stat">
                <div className="stat-number">10,000+</div>
                <div className="stat-label">Active Users</div>
              </div>
              <div className="stat">
                <div className="stat-number">250%</div>
                <div className="stat-label">Avg ROI Increase</div>
              </div>
              <div className="stat">
                <div className="stat-number">4.9/5</div>
                <div className="stat-label">Customer Rating</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features">
        <div className="container">
          <h2 className="section-title">Powerful Features for Your Business</h2>
          <p className="section-subtitle">
            Everything you need to automate your marketing and sales pipeline
          </p>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Lead Capture & Sync</h3>
              <p>Automatically capture leads from your website and sync them to HubSpot in real-time.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📧</div>
              <h3>Email Automation</h3>
              <p>Set up intelligent email nurture sequences that convert leads into customers.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">💳</div>
              <h3>Stripe Integration</h3>
              <p>Process payments seamlessly with built-in Stripe checkout and subscription management.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Real-time Analytics</h3>
              <p>Track your entire sales funnel with powerful analytics and conversion metrics.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🔄</div>
              <h3>Workflow Automation</h3>
              <p>Create custom workflows that trigger actions based on lead behavior and status.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🚀</div>
              <h3>Fast Setup</h3>
              <p>Get up and running in minutes with our intuitive dashboard and pre-built templates.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="pricing">
        <div className="container">
          <h2 className="section-title">Simple, Transparent Pricing</h2>
          <p className="section-subtitle">
            Choose the plan that's right for your business
          </p>
          
          <div className="pricing-grid">
            {pricingPlans.map((plan) => (
              <div key={plan.name} className={`pricing-card ${plan.popular ? 'popular' : ''}`}>
                {plan.popular && <div className="popular-badge">Most Popular</div>}
                <h3 className="plan-name">{plan.name}</h3>
                <div className="plan-price">
                  <span className="currency">$</span>
                  <span className="amount">{plan.price}</span>
                  <span className="period">/month</span>
                </div>
                <p className="plan-description">{plan.description}</p>
                <ul className="plan-features">
                  {plan.features.map((feature, index) => (
                    <li key={index}>
                      <span className="check-icon">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <StripeCheckoutButton
                  amount={plan.price}
                  productName={`ShopyFlow ${plan.name}`}
                  className="w-full"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Get Started Section */}
      <section id="get-started" className="get-started">
        <div className="container">
          <div className="get-started-content">
            <div className="get-started-text">
              <h2>Ready to Grow Your Business?</h2>
              <p>
                Join thousands of businesses using ShopyFlow to automate their marketing 
                and increase conversions. Start your free trial today!
              </p>
              <ul className="benefits-list">
                <li>✓ No credit card required</li>
                <li>✓ 14-day free trial</li>
                <li>✓ Cancel anytime</li>
                <li>✓ Setup in 5 minutes</li>
              </ul>
            </div>
            
            <div className="get-started-form">
              <div className="form-card">
                <h3>Start Your Free Trial</h3>
                {success && (
                  <div className="alert alert-success">
                    🎉 Success! We'll be in touch soon.
                  </div>
                )}
                {errors.submit && (
                  <div className="alert alert-error">
                    {errors.submit}
                  </div>
                )}
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label htmlFor="name" className="input-label">Full Name</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`input ${errors.name ? 'error' : ''}`}
                      placeholder="John Doe"
                    />
                    {errors.name && <div className="input-error">{errors.name}</div>}
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="email" className="input-label">Email Address</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`input ${errors.email ? 'error' : ''}`}
                      placeholder="john@example.com"
                    />
                    {errors.email && <div className="input-error">{errors.email}</div>}
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="phone" className="input-label">Phone (Optional)</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={`input ${errors.phone ? 'error' : ''}`}
                      placeholder="+1 (555) 123-4567"
                    />
                    {errors.phone && <div className="input-error">{errors.phone}</div>}
                  </div>
                  
                  <button
                    type="submit"
                    className="btn btn-primary w-full"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="spinner spinner-sm"></div>
                        Processing...
                      </>
                    ) : (
                      'Start Free Trial →'
                    )}
                  </button>
                </form>
                <p className="form-footer">
                  By signing up, you agree to our Terms of Service and Privacy Policy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
