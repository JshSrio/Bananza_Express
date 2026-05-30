# FILLÉT - System Architecture

## Overview

FILLÉT is a food delivery platform for premium fillet products (fish and meat). It consists of **two separate, independent systems**:

```
┌─────────────────────────────────────┐
│   CUSTOMER ORDERING SYSTEM          │
│   (React + Tailwind)                │
│   Port: Vite Dev Server             │
│   Location: /src/app/               │
│                                     │
│   - Browse products                 │
│   - Add to cart                     │
│   - Place orders                    │
│   - View order confirmation         │
└──────────────┬──────────────────────┘
               │
               │ Saves orders to
               │ localStorage
               │ + API call
               ▼
        ┌──────────────┐
        │ Shared Data  │
        │ Storage      │
        │              │
        │ - localStorage (browser)
        │ - orders.json  (file)
        └──────────────┘
               │
               │ Reads/Updates
               │ orders
               ▼
┌──────────────────────────────────────┐
│   ADMIN MANAGEMENT SYSTEM            │
│   (Flask + Vanilla JS)               │
│   Port: 5000                         │
│   Location: /admin-system/           │
│                                      │
│   - View all orders                  │
│   - Update order status              │
│   - Track deliveries                 │
│   - Manage order workflow            │
└──────────────────────────────────────┘
```

## System 1: Customer Ordering System

### Technology Stack
- **Frontend**: React 18.3.1 + TypeScript
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Build Tool**: Vite 6
- **State**: React Hooks (useState)

### Features
- Single product offering: **Fillet with Rice**
- Sauce customization (6 options)
- Drink customization (6 options)
- Shopping cart with quantity controls
- Checkout with delivery details
- Payment method selection (card/cash)
- Order confirmation with order number
- Mobile-responsive design

### Menu
**Main Dish**: Fillet with Rice - $12.99

**Sauces**:
- Teriyaki Sauce
- Garlic Butter
- Lemon Herb
- Spicy Mayo
- BBQ Sauce
- Honey Mustard

**Drinks**:
- Coca-Cola (12oz)
- Sprite (12oz)
- Iced Tea (16oz)
- Lemonade (16oz)
- Bottled Water (16oz)
- Orange Juice (12oz)

### How to Run
```bash
# The Vite dev server is already running
# Just make changes and they'll hot-reload
```

### File Structure
```
src/app/
├── App.tsx              # Main customer app
└── components/
    └── AdminDashboard.tsx (unused - kept for reference)
```

## System 2: Admin Management System

### Technology Stack
- **Backend**: Python 3 + Flask
- **Frontend**: Vanilla JavaScript
- **Styling**: Tailwind CSS CDN
- **Data**: JSON file storage

### Features
- Real-time order dashboard
- Order status management
- Delivery tracking
- Customer information view
- Statistics overview
- Auto-refresh (10 seconds)
- Filter by status

### How to Run
```bash
cd admin-system
python3 admin.py
```
Then open: http://localhost:5000

### Order Status Workflow
```
pending → preparing → out-for-delivery → delivered
    ↓
cancelled
```

### File Structure
```
admin-system/
├── admin.py            # Flask backend + HTML template
├── README.md           # Admin system documentation
└── orders.json         # Shared order data (auto-created)
```

## Data Synchronization

### Customer → Admin

When a customer places an order:

1. Order is created with status `pending`
2. Saved to `localStorage` in browser
3. API call to Flask backend (if running): `POST /api/orders/add`
4. Flask saves to `orders.json`
5. Admin dashboard auto-refreshes and shows new order

### Admin → Customer

Customer orders are one-way (customer doesn't need to see status updates in this version). Status updates are managed purely in the admin system.

## Running Both Systems Together

### Terminal 1: Customer System (Already Running)
```bash
# Vite dev server is already running
# No action needed
```

### Terminal 2: Admin System
```bash
cd admin-system
python3 admin.py
```

### Access Points
- **Customer App**: http://localhost:5173 (or the Vite dev server URL)
- **Admin Dashboard**: http://localhost:5000

## Design System

### Color Palette
- **Primary**: Deep Teal (#0F766E) - Fresh, premium, trustworthy
- **Secondary**: Warm Coral (#F87171) - Appetite appeal, CTAs
- **Accent**: Sage Green (#84CC16) - Freshness indicator
- **Background**: Clean white (#FAFAF9) with subtle warmth

### Typography
- **Display**: Playfair Display (serif) - Headers, brand moments
- **Body**: Inter (sans-serif) - Interface text
- **Mono**: JetBrains Mono - Pricing, order numbers

## Security Considerations

⚠️ **This is a demo system**. For production deployment:

### Authentication
- [ ] Add proper admin login with JWT
- [ ] Implement session management
- [ ] Use secure password hashing (bcrypt)

### API Security
- [ ] Add API authentication (API keys, OAuth)
- [ ] Implement rate limiting
- [ ] Validate all inputs
- [ ] Sanitize user data

### Data Storage
- [ ] Replace JSON file with proper database (PostgreSQL, MongoDB)
- [ ] Implement database migrations
- [ ] Add data validation
- [ ] Regular backups

### Network Security
- [ ] Use HTTPS/SSL in production
- [ ] Configure CORS properly
- [ ] Implement CSRF protection
- [ ] Secure cookie settings

## Future Enhancements

### Customer System
- [ ] User accounts and order history
- [ ] Real-time order tracking
- [ ] Delivery time slot selection
- [ ] Favorites and reorder
- [ ] Product reviews
- [ ] Promotional codes

### Admin System
- [ ] Delivery driver assignment
- [ ] Real-time map tracking
- [ ] Analytics dashboard
- [ ] Inventory management
- [ ] Revenue reports
- [ ] Customer management

## Troubleshooting

### Customer System

**Issue**: Changes not reflecting
```bash
# Clear browser cache, or hard refresh
Ctrl+Shift+R (Windows/Linux)
Cmd+Shift+R (Mac)
```

### Admin System

**Issue**: Port 5000 already in use
```bash
# Kill the process
lsof -ti:5000 | xargs kill -9
```

**Issue**: Orders not showing
- Check if `orders.json` exists
- Verify Flask is running
- Check browser console for errors
- Click the Refresh button

**Issue**: CORS errors
- Flask-CORS should be installed
- If not: `pip install flask-cors`

## Contributing

Both systems are independent:
- Modify customer system: Edit `/src/app/App.tsx`
- Modify admin system: Edit `/admin-system/admin.py`
