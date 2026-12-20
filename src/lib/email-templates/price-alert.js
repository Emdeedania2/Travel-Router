export const getPriceAlertEmailTemplate = ({
  userName,
  origin,
  destination,
  currentPrice,
  targetPrice,
  departureDate,
  bookingUrl,
}) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Price Drop Alert</title>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f4f7f6; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .header { background-color: #10b981; padding: 30px 20px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0; font-size: 24px; font-weight: 600; }
    .content { padding: 40px 30px; color: #374151; line-height: 1.6; }
    .price-box { background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 6px; padding: 20px; text-align: center; margin: 25px 0; }
    .current-price { font-size: 32px; font-weight: 700; color: #059669; margin: 10px 0; }
    .target-price { font-size: 14px; color: #6b7280; text-decoration: line-through; }
    .route { font-size: 18px; font-weight: 600; color: #111827; }
    .date { font-size: 14px; color: #6b7280; margin-bottom: 10px; display: block; }
    .button { display: inline-block; background-color: #10b981; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: 600; margin-top: 20px; text-align: center; }
    .footer { background-color: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Good News! Price Drop Detected ✈️</h1>
    </div>
    <div class="content">
      <p>Hi ${userName || 'Traveler'},</p>
      <p>The flight you've been watching just dropped below your target price. Don't wait too long, as prices can change rapidly.</p>
      
      <div class="price-box">
        <span class="route">${origin} to ${destination}</span><br>
        <span class="date">Departure: ${new Date(departureDate).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        <div class="target-price">Your Target: ₦${targetPrice.toLocaleString()}</div>
        <div class="current-price">Now: ₦${currentPrice.toLocaleString()}</div>
      </div>
      
      <center>
        <a href="${bookingUrl}" class="button">Book Now</a>
      </center>
    </div>
    <div class="footer">
      <p>You received this email because you set a price alert for this route on our platform.</p>
      <p>&copy; ${new Date().getFullYear()} Flight Aggregator. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;
