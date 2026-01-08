<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Thank You!</title>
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
            background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);
            color: white;
            padding: 40px 20px;
            text-align: center;
            border-radius: 10px 10px 0 0;
        }
        .success-icon {
            font-size: 60px;
            margin-bottom: 10px;
        }
        .content {
            background: #ffffff;
            padding: 40px 30px;
            border: 1px solid #e5e7eb;
            border-top: none;
        }
        .button {
            display: inline-block;
            background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
            color: white;
            padding: 14px 30px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            margin: 20px 0;
        }
        .next-steps {
            background: #f0fdf4;
            border-left: 4px solid #10b981;
            padding: 20px;
            margin: 20px 0;
            border-radius: 4px;
        }
        .order-summary {
            background: #f9fafb;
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
        <div class="success-icon">🎊</div>
        <h1>Thank You for Your Purchase!</h1>
    </div>
    
    <div class="content">
        <p>Hi {{ $leadName }},</p>
        
        <p>We're excited to welcome you as a ShopyFlow customer! Your payment has been successfully processed, and you now have full access to all premium features.</p>
        
        <div class="order-summary">
            <h3>Order Confirmation</h3>
            <p><strong>Amount Paid:</strong> ${{ number_format($dealValue, 2) }}</p>
            <p><strong>Status:</strong> <span style="color: #10b981;">✓ Payment Successful</span></p>
            <p><strong>Date:</strong> {{ date('F j, Y') }}</p>
        </div>
        
        <div class="next-steps">
            <h3>🚀 What's Next?</h3>
            <ul style="margin: 10px 0; padding-left: 20px;">
                <li>Access your premium dashboard and explore all features</li>
                <li>Set up your first automated workflow</li>
                <li>Connect your HubSpot account for seamless integration</li>
                <li>Schedule a free onboarding call with our team</li>
            </ul>
        </div>
        
        <center>
            <a href="{{ $dashboardUrl }}" class="button">Access Your Dashboard →</a>
        </center>
        
        <h3>Need Help Getting Started?</h3>
        <p>Our customer success team is here to ensure you get the most out of ShopyFlow:</p>
        <ul>
            <li>📚 Check out our <a href="{{ $dashboardUrl }}/guides">Getting Started Guide</a></li>
            <li>💬 Chat with us directly from your dashboard</li>
            <li>📧 Reply to this email for personalized support</li>
            <li>📞 Schedule a 1-on-1 training session</li>
        </ul>
        
        <p>Thank you for choosing ShopyFlow. We're committed to helping you succeed!</p>
        
        <p>Warm regards,<br><strong>The ShopyFlow Team</strong></p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        
        <p style="font-size: 14px; color: #6b7280;">
            <strong>Receipt & Invoice:</strong> Your official receipt has been sent to your email. 
            You can also download it anytime from your <a href="{{ $dashboardUrl }}/billing">billing dashboard</a>.
        </p>
    </div>
    
    <div class="footer">
        <p>© {{ date('Y') }} ShopyFlow. All rights reserved.</p>
        <p>Questions? Contact us at <a href="mailto:support@shopyflow.com">support@shopyflow.com</a></p>
    </div>
</body>
</html>
