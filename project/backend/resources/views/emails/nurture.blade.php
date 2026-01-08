<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ShopyFlow Update</title>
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
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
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
            background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
            color: white;
            padding: 14px 30px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            margin: 20px 0;
        }
        .tip-box {
            background: #eff6ff;
            border-left: 4px solid #3b82f6;
            padding: 20px;
            margin: 20px 0;
            border-radius: 4px;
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
        <h1>📈 Grow Your Business with ShopyFlow</h1>
    </div>
    
    <div class="content">
        <p>Hi {{ $leadName }},</p>
        
        @if($sequenceNumber == 1)
            <p>We wanted to share some tips on getting the most out of ShopyFlow.</p>
            
            <div class="tip-box">
                <h3>💡 Quick Tip: Automate Your Lead Nurturing</h3>
                <p>Did you know that automated email sequences can increase conversions by up to 50%? Set up your first nurture workflow today and watch your leads turn into customers automatically.</p>
            </div>
            
            <p>ShopyFlow makes it easy to create intelligent workflows that engage your leads at the right time with the right message.</p>
            
        @elseif($sequenceNumber == 2)
            <p>Marketing automation doesn't have to be complicated. Here's how ShopyFlow simplifies it:</p>
            
            <ul>
                <li><strong>Smart Segmentation:</strong> Automatically categorize leads based on behavior</li>
                <li><strong>Personalized Journeys:</strong> Send targeted messages that resonate</li>
                <li><strong>Real-time Sync:</strong> Keep your CRM and email campaigns in perfect harmony</li>
            </ul>
            
            <p>Ready to unlock these powerful features?</p>
            
        @elseif($sequenceNumber == 3)
            <h3>🌟 Success Story</h3>
            <p>Meet Sarah, a small business owner who increased her conversion rate by 75% using ShopyFlow's automation workflows.</p>
            
            <p><em>"ShopyFlow transformed how we handle leads. What used to take hours now happens automatically, and our close rate has never been better!"</em> - Sarah M.</p>
            
            <p>You can achieve similar results. Let us show you how!</p>
            
        @elseif($sequenceNumber == 4)
            <div class="tip-box">
                <h3>🎯 Pro Tip: Optimize Your Funnel</h3>
                <p>The most successful businesses using ShopyFlow focus on these three areas:</p>
                <ol>
                    <li>Quick response time (within 5 minutes)</li>
                    <li>Personalized follow-up sequences</li>
                    <li>Clear call-to-actions</li>
                </ol>
            </div>
            
            <p>Our platform helps you nail all three automatically.</p>
            
        @else
            <h3>⏰ Limited Time Offer!</h3>
            <p>We'd love to see you succeed with ShopyFlow. For the next 48 hours, get <strong>20% off</strong> your first month when you upgrade to Pro.</p>
            
            <p>This offer includes:</p>
            <ul>
                <li>✓ Unlimited lead automation</li>
                <li>✓ Advanced HubSpot integration</li>
                <li>✓ Priority support</li>
                <li>✓ Custom workflow builder</li>
            </ul>
        @endif
        
        <center>
            <a href="{{ $pricingUrl }}" class="button">Explore Plans →</a>
        </center>
        
        <p>Questions? Just reply to this email - we're here to help!</p>
        
        <p>Best regards,<br><strong>The ShopyFlow Team</strong></p>
    </div>
    
    <div class="footer">
        <p>© {{ date('Y') }} ShopyFlow. All rights reserved.</p>
        <p><a href="#">Unsubscribe</a> | <a href="#">Manage Preferences</a></p>
    </div>
</body>
</html>
