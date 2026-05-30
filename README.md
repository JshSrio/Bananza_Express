# 🚚 Bananza Express
### *Fast. Fresh. Delivered.*

A modern, mobile-responsive food delivery platform offering a single signature dish: **Fillet with Rice**.

---

## 🎯 What We Offer

### Main Dish
**Fillet with Rice** - Starting at $8.99
- Premium fillet served with perfectly steamed rice
- Customers customize each order with:
  - **Choice of Sauce** (6 options with images & prices)
  - **Choice of Drink** (6 options with size selection & prices)

### Sauces 🥫
1. **Teriyaki Sauce** - $1.50 - Sweet and savory Japanese glaze
2. **Garlic Butter** - $1.99 - Rich and creamy garlic butter
3. **Lemon Herb** - $1.25 - Fresh citrus with mixed herbs
4. **Spicy Mayo** - $1.50 - Creamy with a spicy kick
5. **BBQ Sauce** - $1.50 - Smoky and tangy barbecue
6. **Honey Mustard** - $1.25 - Sweet honey with tangy mustard

### Drinks 🥤
1. **Coca-Cola** - Small (12oz) $1.99 | Medium (16oz) $2.49 | Large (20oz) $2.99
2. **Sprite** - Small (12oz) $1.99 | Medium (16oz) $2.49 | Large (20oz) $2.99
3. **Iced Tea** - Medium (16oz) $2.29 | Large (20oz) $2.79
4. **Lemonade** - Medium (16oz) $2.49 | Large (20oz) $2.99
5. **Bottled Water** - Regular (16oz) $1.49 | Large (20oz) $1.99
6. **Orange Juice** - Small (12oz) $2.99 | Medium (16oz) $3.49

---

## 🏗️ System Architecture

This platform consists of **two independent systems**:

### 1. Customer Ordering System
- **Tech**: React + TypeScript + Tailwind CSS
- **Purpose**: Customers select sauce & drink, place orders, track delivery
- **Status**: ✅ Running (Vite dev server)
- **Features**:
  - Sauce and drink selection
  - Shopping cart
  - Checkout & delivery details
  - Order confirmation
  - **🗺️ Visual Delivery Tracking** (Works out of the box!)
    - Animated route visualization
    - Live driver position updates
    - Progress bar (0-100%)
    - Real-time status updates
    - ETA countdown
    - Driver contact information
    - Restaurant → Customer route display

### 2. Admin Management System
- **Tech**: Python Flask + Vanilla JS
- **Purpose**: Manage orders and deliveries
- **Status**: ⏸️ Run manually
- **How to Run**:
  ```bash
  cd admin-system
  python3 admin.py
  ```
  Then open: http://localhost:5000

---

## 🚀 Quick Start

### For Customers (Already Running!)
The customer ordering system is live. Just:
1. Select your preferred sauce
2. Select your drink
3. Click "Add to Cart"
4. Proceed to checkout
5. Enter delivery details
6. Confirm order!

### For Admin
```bash
# Terminal 1: Customer app (already running)
# Terminal 2: Admin dashboard
cd admin-system
python3 admin.py
```

### 🗺️ Visual Delivery Tracking (Already Enabled!)

**✅ Live visual tracking is ready to use!** The app displays:
- 🗺️ **Animated route map** showing delivery path
- 🚗 **Moving driver marker** from restaurant to your location
- 📊 **Progress bar** with percentage (0-100%)
- ⏱️ **Live ETA countdown**
- 👤 **Driver information** with contact button
- 📍 **Restaurant and delivery locations**

**No external APIs needed!** Works instantly with pure SVG/CSS.

---

## 📦 Order Flow

```
Customer selects sauce + drink
    ↓
Adds to cart (₱165 per order)
    ↓
Proceeds to checkout
    ↓
Enters delivery details
    ↓
Places order
    ↓
Order confirmation shown
    ↓
Customer clicks "Track Order" 🗺️
    ↓
Visual map tracking opens with:
  • Animated route display
  • Moving driver marker
  • Progress bar (0-100%)
  • Live ETA countdown
    ↓
Order saved to localStorage + orders.json
    ↓
Admin sees order (Status: Pending)
    ↓
Admin updates: Pending → Preparing → Out for Delivery → Delivered
    ↓
Visual map updates in real-time
```

---

## 💰 Pricing

### Price Breakdown
| Item | Price Range |
|------|-------------|
| Fillet with Rice (base) | $8.99 |
| Sauce (choice of 6) | $1.25 - $1.99 |
| Drink (choice of 6, multiple sizes) | $1.49 - $3.49 |
| **Order Subtotal** | **$11.73 - $14.47** |
| Delivery Fee | $5.99 |
| Tax (8%) | Calculated on subtotal |
| **Total per Order** | **~$19 - $22** |

### Example Order
- Fillet with Rice: $8.99
- Teriyaki Sauce: +$1.50
- Coca-Cola (Medium): +$2.49
- **Subtotal**: $12.98
- Delivery: $5.99
- Tax (8%): $1.04
- **Total**: $20.01

---

## 🎨 Design System

### Colors
- **Primary**: Deep Teal (#0F766E) - Fresh, premium
- **Secondary**: Warm Coral (#F87171) - Appetite appeal
- **Accent**: Sage Green (#84CC16) - Freshness

### Typography
- **Display**: Playfair Display (serif)
- **Body**: Inter (sans-serif)
- **Mono**: JetBrains Mono (prices, order #s)

---

## 📱 Features

### Customer App
✅ Single product with customization  
✅ 6 sauce options with **images & individual pricing**  
✅ 6 drink options with **images, size selection & pricing**  
✅ Visual selection interface with product images  
✅ Real-time price calculation  
✅ Shopping cart with detailed price breakdown  
✅ Mobile-responsive design  
✅ Real-time order confirmation  
✅ Payment selection (card/cash)

### Admin Dashboard
✅ View all orders  
✅ Update order status  
✅ Track deliveries  
✅ Customer information  
✅ Auto-refresh  
✅ Statistics overview

---

## 📂 Project Structure

```
/
├── src/app/
│   ├── App.tsx                # Customer ordering system
│   └── components/
│       └── AdminDashboard.tsx # (reference only)
├── admin-system/
│   ├── admin.py               # Flask admin backend
│   ├── orders.json            # Shared order data
│   └── README.md              # Admin docs
├── guidelines/
│   └── Guidelines.md          # Design system
├── QUICKSTART.md              # Quick reference
├── SYSTEM_ARCHITECTURE.md     # Technical docs
└── README.md                  # This file
```

---

## 🔒 Security Note

⚠️ **This is a demo system**. For production:
- Add proper authentication
- Use a real database (not JSON files)
- Implement API security
- Use HTTPS/SSL
- Add input validation

---

## 🛠️ Tech Stack

**Frontend (Customer)**:
- React 18.3.1
- TypeScript
- Tailwind CSS v4
- Lucide React (icons)
- Vite 6

**Backend (Admin)**:
- Python 3
- Flask
- Vanilla JavaScript

**Data Storage**:
- localStorage (browser)
- orders.json (file system)

---

## 📖 Documentation

- **[QUICKSTART.md](./QUICKSTART.md)** - Quick reference guide
- **[SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md)** - Technical architecture
- **[admin-system/README.md](./admin-system/README.md)** - Admin system guide
- **[guidelines/Guidelines.md](./guidelines/Guidelines.md)** - Design guidelines

---

## 🎯 Why Single Product?

Bananza Express focuses on doing **one thing perfectly**:
- Simplified ordering process
- Consistent quality
- Faster preparation
- Better inventory management
- Focus on customization over variety

---

## 📞 Support

For issues or questions, check the documentation or create an issue.

---

**Built with ❤️ using React, TypeScript, and Flask**
