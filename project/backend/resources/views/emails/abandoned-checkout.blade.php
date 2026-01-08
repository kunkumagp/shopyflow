<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Complete Your Purchase</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
            color: white;
            padding: 40px 20px;
            text-align: center;
            border-radius: 10px 10px 0 0;
        }
        .content {
            background: #ffffff;
            padding: 40px 30px;
            border: 1px solid #e5e7eb;
            border-top: none;
        }
        .button {
            display: inline-block;
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            padding: 16px 40px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 18px;
            margin: 20px 0;
        }
        .cart-summary {
            background: #f9fafb;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border: 1px solid #e5e7eb;
        }
        .urgency-banner {
            background: #fee2e2;
            border: 2px solid #ef4444;
            color: #991b1b;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
            font-weight: 600;
            margin: 20px 0;
        }
        .benefits {
            background: #f0fdf4;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .footer {
            text-align: center;
            padding: 20px;
            color: #6b7280;
            font-size: 14px;
            border-top: 1px solid #e5e7eb;
            margin-top: 30px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🛒 Your Cart is Waiting!</h1>
    </div>
    
    <div class="content">
        <p>Hi {{ $leadName }},</p>
        
        <p>We noticed you started the checkout process but didn't complete your purchase. No worries - we've saved your cart!</p>
        
        <div class="cart-summary">
            <h3>Your ShopyFlow Plan</h3>
            <p style="font-size: 32px; font-weight: bold; color: #1f2937; margin: 10px 0;">
                ${{ number_format($dealValue, 2) }}
            </p>
            <p style="color: #6b7280; margin: 0;">All premium features included</p>
        </div>
        
        <div class="urgency-banner">
            ⏰ {{ $urgencyMessage }}
        </div>
        
        <div class="benefits">
            <h3 style="color: #065f46; margin-top: 0;">✓ What You'll Get:</h3>
            <ul style="margin: 0; padding-left: 20px;">
                <li>Unlimited lead automation workflows</li>
                <li>Full HubSpot CRM integration</li>
                <li>Stripe payment processing</li>
                <li>Real-time analytics dashboard</li>
                <li>Priority customer support</li>
                <li>30-day money-back guarantee</li>
            </ul>
        </div>
        
        <p><strong>Why choose ShopyFlow?</strong></p>
        <ul>
            <li>🚀 Set up in minutes, not hours</li>
            <li>💰 Average ROI increase of 250%</li>
            <li>👥 Trusted by 10,000+ businesses</li>
            <li>⭐ 4.9/5 star rating</li>
        </ul>
        
        <center>
            <a href="{{ $checkoutUrl }}" class="button">Complete My Purchase →</a>
        </center>
        
        <p style="text-align: center; color: #6b7280; margin-top: 20px;">
            💳 <strong>100% Secure Checkout</strong> • Powered by Stripe<br>
            🔒 Your payment information is encrypted and secure
        </p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        
        <h3>Still have questions?</h3>
        <p>We're here to help! Our team is available 24/7 to answer any questions you might have:</p>
        <ul>
            <li>📧 Email: support@shopyflow.com</li>
            <li>💬 Live Chat: Available on our website</li>
            <li>📞 Phone: 1-800-SHOPYFLOW</li>
        </ul>
        
        <p>We look forward to helping you grow your business!</p>
        
        <p>Best regards,<br><strong>The ShopyFlow Team</strong></p>
        
        <p style="font-size: 14px; color: #6b7280; margin-top: 30px;">
            <strong>P.S.</strong> Prices may increase soon. Lock in your current rate by completing your purchase today!
        </p>
    </div>
    
    <div class="footer">
        <p>© {{ date('Y') }} ShopyFlow. All rights reserved.</p>
        <p>This email was sent because you started a purchase on ShopyFlow.</p>
        <p><a href="#">Complete Purchase</a> | <a href="#">Need Help?</a></p>
    </div>
</body>
</html>
