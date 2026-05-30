# 🚀 FILLÉT Deployment Guide

This guide will help you deploy and run the FILLÉT food delivery system on your own server or local machine.

---

## 📋 Prerequisites

Before you begin, make sure you have:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **pnpm** - Install with: `npm install -g pnpm`
- **Python 3** (for admin system) - [Download here](https://python.org/)
- **pip** (Python package manager)

---

## 🎯 Quick Start (Development)

### Step 1: Copy Project Files

Copy the entire `/workspaces/default/code` directory to your desired location:

```bash
# Example: Copy to your home directory
cp -r /workspaces/default/code ~/fillet-delivery
cd ~/fillet-delivery
```

### Step 2: Install Dependencies

```bash
# Install frontend dependencies
pnpm install
```

### Step 3: Run Development Server

```bash
# Start the Vite dev server (customer-facing app)
pnpm exec vite
```

The app will be available at **http://localhost:5173**

---

## 🏭 Production Deployment

### Option A: Static Hosting (Recommended)

Build the customer app as static files and host on any web server:

```bash
# Build the production bundle
pnpm run build

# This creates a 'dist' folder with all static files
```

**Deploy the `dist` folder to:**
- **Netlify** (drag & drop)
- **Vercel** (connect Git repo)
- **GitHub Pages**
- **AWS S3 + CloudFront**
- **Any static hosting service**

### Option B: Node.js Server

Serve the built files using a simple Node.js server:

1. Build the app:
```bash
pnpm run build
```

2. Install a static server:
```bash
npm install -g serve
```

3. Serve the dist folder:
```bash
serve -s dist -p 3000
```

App will be at **http://localhost:3000**

---

## 🔧 Admin System Setup

The admin dashboard is a separate Flask application for order management.

### Step 1: Navigate to Admin Directory

```bash
cd admin-system
```

### Step 2: Install Python Dependencies

```bash
# Install Flask
pip install flask flask-cors

# Or if you need to use pip3
pip3 install flask flask-cors
```

### Step 3: Run the Admin Server

```bash
# Run the Flask server
python admin.py

# Or if you have both Python 2 and 3
python3 admin.py
```

The admin dashboard will be at **http://localhost:5000**

### Step 4: Access Admin Dashboard

Open your browser and go to:
- **Customer App**: http://localhost:5173 (or your production URL)
- **Admin Dashboard**: http://localhost:5000

---

## 📁 Project Structure

```
fillet-delivery/
├── src/                          # Customer-facing React app
│   ├── app/
│   │   ├── App.tsx              # Main application
│   │   └── components/          # React components
│   └── styles/                  # CSS files
│       ├── theme.css            # iOS design tokens
│       └── fonts.css            # SF Pro font stack
│
├── admin-system/                # Admin Flask application
│   ├── admin.py                 # Flask server
│   └── orders.json              # Order storage (auto-created)
│
├── dist/                        # Production build (after pnpm run build)
├── guidelines/                  # Design system documentation
├── package.json                 # Dependencies
└── vite.config.ts              # Vite configuration
```

---

## 🔄 How It Works

### Customer Flow:
1. User opens the React app
2. Selects sauce and drink
3. Adds to cart
4. Proceeds to checkout
5. Submits order (saved to localStorage + sent to admin API)

### Admin Flow:
1. Admin opens Flask dashboard
2. Views all orders in real-time
3. Updates order status (preparing → out for delivery → delivered)
4. Orders stored in `orders.json`

---

## 🌐 Environment Variables

### Optional Configuration

Create a `.env` file for optional features:

```env
# Google Maps API Key (for delivery tracking)
# Get your key from: https://console.cloud.google.com/
# See GOOGLE_MAPS_SETUP.md for instructions
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# Customer app (Vite)
VITE_API_URL=http://localhost:5000

# Admin system (Flask)
FLASK_PORT=5000
FLASK_HOST=0.0.0.0
```

**Note:** The app works without a Google Maps API key! Delivery tracking will show a status timeline instead of a live map.

---

## 🐳 Docker Deployment (Advanced)

Create a `Dockerfile` for easy deployment:

```dockerfile
# Customer App Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install
COPY . .
RUN pnpm run build
RUN npm install -g serve
EXPOSE 3000
CMD ["serve", "-s", "dist", "-p", "3000"]
```

```dockerfile
# Admin System Dockerfile
FROM python:3.11-alpine
WORKDIR /app
COPY admin-system/admin.py .
RUN pip install flask flask-cors
EXPOSE 5000
CMD ["python", "admin.py"]
```

Build and run:
```bash
# Build customer app
docker build -t fillet-customer .

# Run customer app
docker run -p 3000:3000 fillet-customer

# Build admin system
docker build -f Dockerfile.admin -t fillet-admin .

# Run admin system
docker run -p 5000:5000 fillet-admin
```

---

## 🔒 Security Notes

### For Production:

1. **API Security**: Add authentication to admin endpoints
2. **CORS**: Configure proper CORS policies in `admin.py`
3. **HTTPS**: Use SSL certificates (Let's Encrypt)
4. **Environment Variables**: Store API keys securely
5. **Database**: Replace `orders.json` with PostgreSQL/MySQL for scale

Example admin authentication:

```python
# admin.py - Add simple authentication
from functools import wraps

ADMIN_PASSWORD = "your-secure-password"

def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth = request.headers.get('Authorization')
        if auth != f"Bearer {ADMIN_PASSWORD}":
            return jsonify({"error": "Unauthorized"}), 401
        return f(*args, **kwargs)
    return decorated

@app.route('/api/orders/status', methods=['POST'])
@require_auth
def update_order_status():
    # ... existing code
```

---

## 🧪 Testing Locally

1. **Start Admin Server First**:
```bash
cd admin-system
python admin.py
```

2. **Start Customer App**:
```bash
# In a new terminal
pnpm exec vite
```

3. **Test Order Flow**:
   - Open http://localhost:5173
   - Select sauce and drink
   - Add to cart
   - Checkout
   - Open http://localhost:5000 to see the order

---

## 📱 Mobile Testing

Test on actual devices:

```bash
# Find your local IP
ipconfig  # Windows
ifconfig  # Mac/Linux

# Access from phone on same network
http://YOUR_IP:5173
```

---

## 🆘 Troubleshooting

### "Command not found: pnpm"
```bash
npm install -g pnpm
```

### "Port 5173 already in use"
```bash
# Kill the process or use a different port
pnpm exec vite --port 3001
```

### "Flask not found"
```bash
pip install --user flask flask-cors
# Or
pip3 install flask flask-cors
```

### "Orders not showing in admin"
- Check that both servers are running
- Verify `orders.json` is being created in `admin-system/`
- Check browser console for errors

### "Images not loading"
- The app uses Unsplash URLs (requires internet)
- Images are loaded from external CDN

---

## 📊 Monitoring

For production, add monitoring:

```bash
# PM2 for process management
npm install -g pm2

# Start customer app
pm2 start "pnpm exec vite" --name fillet-customer

# Start admin system
pm2 start admin-system/admin.py --interpreter python3 --name fillet-admin

# View logs
pm2 logs

# Auto-restart on reboot
pm2 startup
pm2 save
```

---

## 🎨 Customization

### Change Colors:
Edit `src/styles/theme.css` - modify iOS color variables

### Change Menu Items:
Edit `src/app/App.tsx` - update the `sauces` and `drinks` arrays

### Change Base Price:
Edit `src/app/App.tsx` - modify `BASE_PRICE` constant

### Change Branding:
Edit text in `src/app/App.tsx` and update `BRANDING.md`

---

## 📞 Support

For issues or questions:
1. Check `README.md` for system overview
2. Read `SYSTEM_ARCHITECTURE.md` for technical details
3. Review `IOS_DESIGN.md` for design guidelines

---

**You're all set! 🎉**

The FILLÉT system is now ready to take orders and deliver delicious fillet with rice.
