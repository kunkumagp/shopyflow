<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to ShopyFlow</title>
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
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
        .features {
            background: #f9fafb;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .feature-item {
            margin: 15px 0;
            padding-left: 30px;
            position: relative;
        }
        .feature-item:before {
            content: '✓';
            position: absolute;
            left: 0;
            color: #10b981;
            font-weight: bold;
            font-size: 20px;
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
        <h1>🎉 Welcome to ShopyFlow!</h1>
    </div>
    
    <div class="content">
        <p>Hi {{ $leadName }},</p>
        
        <p>Thank you for joining <strong>ShopyFlow</strong>! We're thrilled to have you on board.</p>
        
        <p>ShopyFlow is your all-in-one marketing automation platform designed to help you capture, nurture, and convert leads effortlessly. With our powerful HubSpot integration and intelligent workflows, you'll be closing deals faster than ever.</p>
        
        <div class="features">
            <h3>What You Can Do with ShopyFlow:</h3>
            <div class="feature-item">Automatically capture and sync leads to HubSpot</div>
            <div class="feature-item">Set up intelligent email nurture sequences</div>
            <div class="feature-item">Process payments seamlessly with Stripe</div>
            <div class="feature-item">Track your entire sales funnel in real-time</div>
            <div class="feature-item">Get insights with powerful analytics dashboard</div>
        </div>
        
        <p>Ready to get started? Access your dashboard to explore all features:</p>
        
        <center>
            <a href="{{ $dashboardUrl }}" class="button">Go to Dashboard →</a>
        </center>
        
        <p><strong>Need help getting started?</strong></p>
        <p>Our team is here to help! Reply to this email or visit our help center for guides and tutorials.</p>
        
        <p>Here's to your success!</p>
        <p><strong>The ShopyFlow Team</strong></p>
    </div>
    
    <div class="footer">
        <p>© {{ date('Y') }} ShopyFlow. All rights reserved.</p>
        <p>You received this email because you signed up for ShopyFlow.</p>
    </div>
</body>
</html>
