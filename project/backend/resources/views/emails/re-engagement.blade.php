<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>We Miss You!</title>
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
            background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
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
            padding: 14px 30px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            margin: 20px 0;
        }
        .offer-box {
            background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
            border: 2px solid #f59e0b;
            padding: 25px;
            margin: 25px 0;
            border-radius: 12px;
            text-align: center;
        }
        .discount-code {
            font-size: 24px;
            font-weight: bold;
            color: #b45309;
            background: white;
            padding: 10px 20px;
            border-radius: 8px;
            display: inline-block;
            margin: 10px 0;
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
        <h1>💙 We Miss You!</h1>
    </div>
    
    <div class="content">
        <p>Hi {{ $leadName }},</p>
        
        <p>We noticed you haven't been active with ShopyFlow lately, and we wanted to reach out.</p>
        
        <p>We understand that timing isn't always perfect, but we'd love to have you back! Since you last checked in, we've added some exciting new features:</p>
        
        <ul>
            <li>🚀 <strong>Enhanced HubSpot Integration:</strong> Even deeper CRM sync</li>
            <li>🎯 <strong>AI-Powered Lead Scoring:</strong> Know which leads to prioritize</li>
            <li>📊 <strong>Advanced Analytics Dashboard:</strong> More insights, better decisions</li>
            <li>⚡ <strong>Lightning-Fast Workflows:</strong> Build automations in minutes</li>
        </ul>
        
        <div class="offer-box">
            <h2 style="margin-top: 0; color: #b45309;">🎁 Special Welcome Back Offer</h2>
            <p>As a token of our appreciation, we're offering you an exclusive <strong>20% discount</strong> on your first month!</p>
            <div class="discount-code">{{ $discountCode }}</div>
            <p style="margin-bottom: 0;">Use this code at checkout. Valid for the next 7 days.</p>
        </div>
        
        <p>Whether you're looking to:</p>
        <ul>
            <li>Automate your lead nurturing</li>
            <li>Close more deals faster</li>
            <li>Sync your entire sales pipeline</li>
            <li>Get better ROI from your marketing</li>
        </ul>
        
        <p>ShopyFlow has you covered. And our team is here to help you succeed every step of the way.</p>
        
        <center>
            <a href="{{ $specialOfferUrl }}" class="button">Claim Your 20% Discount →</a>
        </center>
        
        <p><strong>Not ready to commit yet?</strong></p>
        <p>No problem! Schedule a free demo call with our team, and we'll show you exactly how ShopyFlow can transform your business. No pressure, just value.</p>
        
        <p>We'd love to have you back in the ShopyFlow family!</p>
        
        <p>Best wishes,<br><strong>The ShopyFlow Team</strong></p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        
        <p style="font-size: 14px; color: #6b7280;">
            P.S. If you're not interested, no worries! Just <a href="#">click here</a> to let us know, and we won't bother you again.
        </p>
    </div>
    
    <div class="footer">
        <p>© {{ date('Y') }} ShopyFlow. All rights reserved.</p>
        <p><a href="#">Unsubscribe</a> | <a href="#">Update Preferences</a></p>
    </div>
</body>
</html>
