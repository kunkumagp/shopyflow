# ShopyFlow Frontend

React 18+ frontend application for ShopyFlow Marketing Automation SaaS.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   - `REACT_APP_API_URL` - Your Laravel backend URL
   - `REACT_APP_STRIPE_PUBLISHABLE_KEY` - Your Stripe publishable key

3. **Start development server:**
   ```bash
   npm start
   ```
   
   App will run on `http://localhost:3000`

4. **Build for production:**
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── components/          # Reusable components
│   └── StripeCheckoutButton.jsx
├── pages/              # Page components
│   ├── CheckoutExample.jsx
│   ├── PaymentSuccess.jsx
│   └── PaymentCancel.jsx
├── services/           # API services
│   ├── apiClient.js
│   ├── stripeService.js
│   └── leadService.js
├── hooks/              # Custom React hooks
│   └── useStripeCheckout.js
└── App.js             # Main app component
```

## Usage Examples

### Basic Stripe Checkout

```jsx
import StripeCheckoutButton from './components/StripeCheckoutButton';

function MyComponent() {
  return (
    <StripeCheckoutButton
      dealId={123}
      amount={99.99}
      productName="Pro Plan"
      buttonText="Buy Now"
      onSuccess={(data) => console.log('Success:', data)}
      onError={(error) => console.error('Error:', error)}
    />
  );
}
```

### Using the Hook

```jsx
import useStripeCheckout from './hooks/useStripeCheckout';

function MyComponent() {
  const { loading, error, createCheckout } = useStripeCheckout();
  
  const handlePayment = async () => {
    try {
      await createCheckout({
        deal_id: 123,
        amount: 99.99,
        product_name: 'Pro Plan'
      });
      // User will be redirected to Stripe
    } catch (err) {
      console.error(err);
    }
  };
  
  return (
    <button onClick={handlePayment} disabled={loading}>
      {loading ? 'Processing...' : 'Pay Now'}
    </button>
  );
}
```

## Features

- ✅ Stripe Checkout integration
- ✅ Payment success/cancel pages
- ✅ Error handling and loading states
- ✅ Responsive design
- ✅ Reusable components
- ✅ Custom React hooks
- ✅ API client with interceptors
- ✅ Environment configuration

## API Services

### Stripe Service
- `createCheckoutSession(data)` - Create Stripe session
- `confirmPayment(sessionId)` - Confirm payment
- `handleCancellation(dealId)` - Handle cancellation
- `getPayments(params)` - Get all payments
- `getStatistics(params)` - Get payment stats

### Lead Service
- `createLead(data)` - Create new lead
- `getLeads(params)` - Get all leads
- `getLead(id)` - Get specific lead
- `updateLead(id, data)` - Update lead
- `markAsLost(id, reason)` - Mark as lost
- `deleteLead(id)` - Delete lead

## Routes

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CheckoutExample from './pages/CheckoutExample';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentCancel from './pages/PaymentCancel';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/pricing" element={<CheckoutExample />} />
        <Route path="/payment/success" element={<PaymentSuccess />} />
        <Route path="/payment/cancel" element={<PaymentCancel />} />
      </Routes>
    </BrowserRouter>
  );
}
```

## Testing

```bash
npm test
```

## Building

```bash
npm run build
```

The build folder will contain optimized production files.
