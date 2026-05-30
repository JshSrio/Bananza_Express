# FILLÉT - Quick Start Guide

## Two Separate Systems

This project has **two independent applications**:

1. **Customer Ordering App** - For customers to order Fillet with Rice
2. **Admin Dashboard** - For managing orders and deliveries

---

## 🛒 Customer Ordering System

**Already Running!** The Vite dev server is active.

### What It Does
- Order **Fillet with Rice** (single product)
- Choose your preferred sauce (6 options with images & prices)
- Choose your drink (6 options with size selection)
- See real-time price calculation
- Add to cart with quantity
- Place orders with delivery details
- Payment method selection (card/cash)

### Available Sauces (with pricing)
1. **Teriyaki Sauce** - $1.50
2. **Garlic Butter** - $1.99
3. **Lemon Herb** - $1.25
4. **Spicy Mayo** - $1.50
5. **BBQ Sauce** - $1.50
6. **Honey Mustard** - $1.25

### Available Drinks (with size options & pricing)
1. **Coca-Cola** - Small (12oz) $1.99 | Med (16oz) $2.49 | Large (20oz) $2.99
2. **Sprite** - Small (12oz) $1.99 | Med (16oz) $2.49 | Large (20oz) $2.99
3. **Iced Tea** - Med (16oz) $2.29 | Large (20oz) $2.79
4. **Lemonade** - Med (16oz) $2.49 | Large (20oz) $2.99
5. **Bottled Water** - Regular (16oz) $1.49 | Large (20oz) $1.99
6. **Orange Juice** - Small (12oz) $2.99 | Med (16oz) $3.49

### Pricing
- **Base Price**: $8.99 (Fillet with Rice)
- **Sauce**: $1.25 - $1.99 (varies by choice)
- **Drink**: $1.49 - $3.49 (varies by choice & size)
- **Order Total**: $11.73 - $14.47 (before delivery & tax)
- **Delivery Fee**: $5.99
- **Tax**: 8%

### No Action Needed
The customer app is already running. Just use it!

---

## 👨‍💼 Admin Management System

**Run This Separately**

### Quick Start

```bash
cd admin-system
python3 admin.py
```

Then open: **http://localhost:5000**

### What It Does
- View all customer orders
- Update order status
- Track deliveries
- Manage order workflow

### Order Workflow
```
Pending → Preparing → Out for Delivery → Delivered
```

---

## 📋 How They Work Together

```
Customer places order
    ↓
Saved to localStorage + orders.json
    ↓
Admin sees order in dashboard
    ↓
Admin updates status
    ↓
Order tracked until delivered
```

---

## 🎯 Testing the Full System

### Step 1: Place an Order (Customer)
1. Browse products in the customer app
2. Add items to cart
3. Click "Proceed to Checkout"
4. Fill in delivery details
5. Click "Place Order"
6. See order confirmation

### Step 2: Manage Order (Admin)
1. Run admin system: `cd admin-system && python3 admin.py`
2. Open http://localhost:5000
3. See the new order in "Pending" status
4. Click "Start Preparing"
5. Click "Ready for Delivery"
6. Click "Mark as Delivered"

---

## ⚙️ Requirements

### Customer System
- Already set up ✅
- No additional requirements

### Admin System
- Python 3
- Flask: `pip install flask flask-cors`

---

## 🔧 Troubleshooting

### Admin System Won't Start

**If Flask is not installed:**
```bash
pip install flask flask-cors
```

**If port 5000 is in use:**
```bash
# Kill the process
lsof -ti:5000 | xargs kill -9
```

### Orders Not Syncing

Make sure:
- Admin system (Flask) is running
- Both systems are accessing the same `orders.json` file
- Check browser console for errors

---

## 📁 Project Structure

```
/
├── src/app/           # Customer React app
├── admin-system/      # Admin Flask app
│   ├── admin.py       # Run this for admin dashboard
│   └── orders.json    # Shared order data
└── QUICKSTART.md      # This file
```

---

## 🎨 Demo Credentials (Admin)

If you add authentication:
- Username: `admin`
- Password: `admin123`

---

## 🚀 That's It!

You now have:
- ✅ Customer ordering system (running)
- ✅ Admin management system (run manually)
- ✅ Order synchronization

**Customer**: Browse and order
**Admin**: Manage and deliver

Both systems work independently but share order data!
