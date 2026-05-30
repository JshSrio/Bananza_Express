# 🗺️ Map Options for FILLÉT Delivery Tracking

The FILLÉT delivery system includes real-time delivery tracking with **two map options**:

## 🆓 Default: OpenStreetMap with Leaflet (FREE)
- **No API key required**
- **No cost** - completely free and open source
- Full interactive map with markers and routes
- Works out of the box!

## 💎 Optional: Google Maps (Premium)
- Requires Google Maps API key
- $200 free credit per month from Google
- Familiar Google Maps interface
- More detailed satellite imagery

---

## ✅ Current Setup: OpenStreetMap (Ready to Use!)

Your app is **already configured** with OpenStreetMap using Leaflet. No setup needed!

**To enable Google Maps instead**, follow the steps below.

---

---

## 📋 Prerequisites

- Google Cloud Platform account
- Credit card (for Google Cloud billing - they offer $200 free credit)

---

## 🔑 Step 1: Get Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable these APIs:
   - **Maps JavaScript API**
   - **Places API** (optional, for address autocomplete)
   - **Directions API** (optional, for routing)

4. Go to **APIs & Services** → **Credentials**
5. Click **Create Credentials** → **API Key**
6. Copy your API key

### Restrict Your API Key (Important!)

1. Click on your API key to edit it
2. Under **Application restrictions**, select **HTTP referrers**
3. Add your domain: `http://localhost:5173/*` (for development)
4. Under **API restrictions**, select **Restrict key**
5. Select only the APIs you need:
   - Maps JavaScript API
   - (Optional) Places API
   - (Optional) Directions API

---

## 🛠️ Step 2: Add API Key to Project

### Option 1: Environment Variable (Recommended)

Create a `.env` file in the project root:

\`\`\`env
VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
\`\`\`

Then use it in your code:
\`\`\`typescript
const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
\`\`\`

### Option 2: Direct in index.html

If you create an `index.html` file, add:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>FILLÉT - Elevated. Delivered.</title>

    <!-- Google Maps API -->
    <script async defer
      src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY_HERE&libraries=places,geometry&callback=initMap">
    </script>
    <script>
      window.initMap = function() {
        console.log('Google Maps loaded');
      }
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/__figma__entrypoint__.ts"></script>
  </body>
</html>
\`\`\`

---

## 🚀 Step 3: Test the Tracking Feature

1. Start your development server:
   \`\`\`bash
   pnpm dev
   \`\`\`

2. Place a test order
3. Click **"Track Your Order"** button
4. You should see:
   - Interactive Google Map
   - Restaurant marker (blue pin)
   - Delivery location marker (red circle)
   - Route line connecting them
   - Animated driver movement
   - Real-time ETA updates

---

## 🎨 Features Included

### Live Map Display
- Full-screen interactive Google Map
- Smooth animations and transitions
- Custom marker icons for driver and destination

### Real-Time Updates
- Driver location updates every 500ms
- Automatic status changes:
  - ⏰ **Pending** → Order received
  - 📦 **Preparing** → Kitchen is working on it
  - 🚚 **Out for Delivery** → Driver is on the way
  - ✅ **Delivered** → Order completed

### Driver Information
- Driver name and contact
- Vehicle type and plate number
- Direct call button
- Delivery address display

### Order Details
- Order number
- Total amount
- Payment method
- Estimated time of arrival (ETA)

---

## 🌐 Alternative: Demo Mode (No API Key Needed)

If you don't want to set up Google Maps API, the tracking component will show a placeholder map. To improve the demo experience without an API key, you can use:

### OpenStreetMap (Free Alternative)

Install Leaflet:
\`\`\`bash
pnpm add leaflet react-leaflet
pnpm add -D @types/leaflet
\`\`\`

This provides a free, open-source mapping solution without API keys.

---

## 💰 Pricing

Google Maps offers:
- **$200 free credit** per month
- Maps JavaScript API: **$7 per 1,000 requests** (after free tier)
- For a small food delivery business, you'll likely stay within the free tier

---

## 🔒 Security Best Practices

1. **Never commit API keys** to GitHub
2. **Use environment variables** for sensitive data
3. **Restrict API key** to your domain
4. **Enable only required APIs**
5. **Set up billing alerts** in Google Cloud Console
6. **Monitor usage** regularly

---

## 🐛 Troubleshooting

### Map not showing?
- Check browser console for errors
- Verify API key is correct
- Ensure Maps JavaScript API is enabled
- Check for billing issues in Google Cloud Console

### "Google is not defined" error?
- Make sure the Google Maps script is loaded before React app
- Check that `callback=initMap` is in the script URL
- Verify the script tag is in `<head>` not `<body>`

### Markers not appearing?
- Check that latitude/longitude values are valid
- Verify marker options are correct
- Look for JavaScript errors in console

---

## 📚 Resources

- [Google Maps JavaScript API Documentation](https://developers.google.com/maps/documentation/javascript)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Pricing Calculator](https://cloud.google.com/maps-platform/pricing)
- [API Key Best Practices](https://developers.google.com/maps/api-security-best-practices)

---

**Ready to track deliveries! 🚀**
