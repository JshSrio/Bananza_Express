# FILLÉT Admin System

This is a **separate order management system** for FILLÉT administrators.

## Overview

The FILLÉT platform consists of two independent systems:

1. **Customer Ordering System** (`/src/app/`) - React-based web app for customers to browse and order fillet products
2. **Admin Management System** (`/admin-system/`) - Flask-based dashboard for managing orders and deliveries

## Running the Admin System

### Option 1: Using Python (Recommended)

```bash
cd admin-system
python3 admin.py
```

Then open: **http://localhost:5000**

### Option 2: Standalone HTML Version

If you can't run Python, there's a standalone HTML version:

```bash
# Open admin-standalone.html directly in your browser
```

## How It Works

### Data Synchronization

Both systems communicate through **shared data storage**:

- **Customer App**: Saves orders to `localStorage` (browser storage)
- **Admin System**: Reads/updates orders from `orders.json` file
- Orders are synchronized when:
  - Customer places an order → Saved to both localStorage and orders.json (via API)
  - Admin updates status → Updated in orders.json and synced back

### Order Flow

1. **Customer places order** in the main React app
2. Order is saved to `localStorage` with status: `pending`
3. If Flask backend is running, order is also sent to `/api/orders/add`
4. **Admin views order** in the admin dashboard
5. Admin can update order through these statuses:
   - `pending` → `preparing` or `cancelled`
   - `preparing` → `out-for-delivery`
   - `out-for-delivery` → `delivered`

## Features

### Admin Dashboard
- ✅ Real-time order monitoring
- ✅ Order status tracking (pending → preparing → out-for-delivery → delivered)
- ✅ Customer information display
- ✅ Order details and items
- ✅ Auto-refresh every 10 seconds
- ✅ Filter orders by status
- ✅ Statistics dashboard

### Security Note

⚠️ This is a demo system. In production:
- Add proper authentication (currently open access)
- Use a real database instead of JSON files
- Implement API security (API keys, OAuth)
- Add HTTPS/SSL encryption
- Use secure session management

## API Endpoints

```
GET  /                     - Admin dashboard UI
GET  /api/orders           - Get all orders
POST /api/orders/status    - Update order status
POST /api/orders/add       - Add new order (from customer app)
```

## Development

To modify the admin system:

1. Edit `admin.py` for backend logic
2. Edit the HTML template inside `admin.py` for UI changes
3. Restart the Flask server to see changes

## Troubleshooting

**Port already in use?**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or run on different port
python3 admin.py --port 5001
```

**Orders not showing up?**
- Make sure orders.json exists and has valid JSON
- Check browser console for errors
- Verify Flask server is running
- Try manual refresh button in admin dashboard
