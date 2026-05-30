"""
Bananza Express Admin System - Order Management Backend
This is a separate Flask application for managing orders from the customer app.
Run this independently from the customer ordering system.

To run:
    python3 admin.py

Then open: http://localhost:5000
"""

from flask import Flask, render_template_string, jsonify, request
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Data file path (shared with customer app via file system)
DATA_FILE = 'orders.json'

def load_orders():
    """Load orders from JSON file"""
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            return json.load(f)
    return []

def save_orders(orders):
    """Save orders to JSON file"""
    with open(DATA_FILE, 'w') as f:
        json.dump(orders, f, indent=2)

ADMIN_HTML = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bananza Express Admin</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; background: #F2F2F7; }
        .card { background: white; border-radius: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
    </style>
</head>
<body>
    <header style="background: rgba(255,255,255,0.95); backdrop-filter: blur(20px); border-bottom: 1px solid rgba(0,0,0,0.08); position: sticky; top: 0; z-index: 40;">
        <div style="max-width: 960px; margin: 0 auto; padding: 16px 24px; display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 40px; height: 40px; background: #007AFF; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px;">🚚</div>
                <div>
                    <h1 style="font-size: 18px; font-weight: 700; letter-spacing: -0.02em; margin: 0;">Bananza Express</h1>
                    <p style="font-size: 12px; color: #8E8E93; margin: 0;">Admin Dashboard</p>
                </div>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
                <span id="live-badge" style="font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 999px; background: rgba(52,199,89,0.12); color: #34C759;">● Live</span>
                <button onclick="loadOrders()" style="padding: 8px 16px; background: #007AFF; color: white; border: none; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer;">Refresh</button>
            </div>
        </div>
    </header>

    <div style="max-width: 960px; margin: 0 auto; padding: 24px;">
        <!-- Stats -->
        <div id="stats" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px;"></div>

        <!-- Filter -->
        <div id="filters" style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px;"></div>

        <!-- Orders -->
        <div id="orders">
            <div style="text-align: center; padding: 80px; color: #8E8E93;">Loading orders...</div>
        </div>
    </div>

    <script>
        let currentFilter = 'all';
        let allOrders = [];
        let lastRefresh = Date.now();

        setInterval(function() {
            const ago = Math.round((Date.now() - lastRefresh) / 1000);
            document.getElementById('live-badge').textContent = '● Live · ' + ago + 's ago';
        }, 1000);

        async function loadOrders() {
            try {
                const response = await fetch('/api/orders');
                if (!response.ok) throw new Error('Server error: ' + response.status);
                allOrders = await response.json();
                lastRefresh = Date.now();
                renderStats();
                renderFilters();
                renderOrders();
            } catch (error) {
                console.error('Error loading orders:', error);
                document.getElementById('orders').innerHTML =
                    '<div class="card" style="text-align:center;padding:60px;color:#FF3B30;">⚠️ Could not load orders.<br><small style=\\"color:#8E8E93;\\">Make sure the Flask server is running.</small></div>';
            }
        }

        function statusConfig(status) {
            const map = {
                'pending':           { label: 'Pending',           bg: '#FFF3E0', color: '#E65100', border: '#FFB74D' },
                'preparing':         { label: 'Preparing',         bg: '#E3F2FD', color: '#0D47A1', border: '#64B5F6' },
                'out-for-delivery':  { label: 'Out for Delivery',  bg: '#F3E5F5', color: '#6A1B9A', border: '#CE93D8' },
                'delivered':         { label: 'Delivered',         bg: '#E8F5E9', color: '#1B5E20', border: '#81C784' },
                'cancelled':         { label: 'Cancelled',         bg: '#FFEBEE', color: '#B71C1C', border: '#EF9A9A' },
            };
            return map[status] || { label: status, bg: '#F5F5F5', color: '#424242', border: '#BDBDBD' };
        }

        function renderStats() {
            const pending = allOrders.filter(function(o) { return o.status === 'pending'; }).length;
            const preparing = allOrders.filter(function(o) { return o.status === 'preparing'; }).length;
            const outForDelivery = allOrders.filter(function(o) { return o.status === 'out-for-delivery'; }).length;
            const delivered = allOrders.filter(function(o) { return o.status === 'delivered'; }).length;

            document.getElementById('stats').innerHTML =
                statCard('⏳', 'Pending', pending, '#FF9500') +
                statCard('📦', 'Preparing', preparing, '#007AFF') +
                statCard('🚚', 'Out for Delivery', outForDelivery, '#AF52DE') +
                statCard('✅', 'Delivered', delivered, '#34C759');
        }

        function statCard(icon, label, value, color) {
            return '<div class="card" style="padding:16px;">' +
                '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;color:' + color + ';font-size:13px;font-weight:600;">' + icon + ' ' + label + '</div>' +
                '<div style="font-size:28px;font-weight:700;">' + value + '</div>' +
                '</div>';
        }

        function renderFilters() {
            const counts = {
                all: allOrders.length,
                pending: allOrders.filter(function(o) { return o.status === 'pending'; }).length,
                preparing: allOrders.filter(function(o) { return o.status === 'preparing'; }).length,
                'out-for-delivery': allOrders.filter(function(o) { return o.status === 'out-for-delivery'; }).length,
                delivered: allOrders.filter(function(o) { return o.status === 'delivered'; }).length,
            };
            const tabs = [
                { key: 'all', label: 'All (' + counts.all + ')' },
                { key: 'pending', label: 'Pending (' + counts.pending + ')' },
                { key: 'preparing', label: 'Preparing (' + counts.preparing + ')' },
                { key: 'out-for-delivery', label: 'Delivery (' + counts['out-for-delivery'] + ')' },
                { key: 'delivered', label: 'Delivered (' + counts.delivered + ')' },
            ];
            document.getElementById('filters').innerHTML = tabs.map(function(t) {
                const active = currentFilter === t.key;
                return '<button onclick="setFilter(\'' + t.key + '\')" style="padding:8px 16px;border-radius:10px;border:' +
                    (active ? '1px solid rgba(0,122,255,0.3)' : '1px solid transparent') +
                    ';background:' + (active ? 'rgba(0,122,255,0.12)' : 'white') +
                    ';color:' + (active ? '#007AFF' : '#8E8E93') +
                    ';font-size:13px;font-weight:600;cursor:pointer;">' + t.label + '</button>';
            }).join('');
        }

        function setFilter(f) {
            currentFilter = f;
            renderFilters();
            renderOrders();
        }

        function renderOrders() {
            const filtered = currentFilter === 'all' ? allOrders : allOrders.filter(function(o) { return o.status === currentFilter; });

            if (filtered.length === 0) {
                document.getElementById('orders').innerHTML =
                    '<div class="card" style="text-align:center;padding:60px;color:#8E8E93;">📭 No orders found</div>';
                return;
            }

            document.getElementById('orders').innerHTML = filtered.map(function(order) {
                const cfg = statusConfig(order.status);
                const badge = '<span style="display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid ' + cfg.border + ';background:' + cfg.bg + ';color:' + cfg.color + ';">' + cfg.label.toUpperCase() + '</span>';

                const itemsHtml = (order.items || []).map(function(item) {
                    return '<div style="margin-bottom:10px;">' +
                        '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;">' +
                        '<span>🍽️ Tofu Bananza × ' + item.quantity + '</span>' +
                        '<span>₱' + (item.totalPrice * item.quantity).toFixed(2) + '</span>' +
                        '</div>' +
                        '<div style="font-size:11px;color:#8E8E93;padding-left:12px;">' +
                        '<div>• Sauce: ' + item.sauce + ' — ₱' + item.saucePrice.toFixed(2) + '</div>' +
                        '<div>• Drink: ' + item.drink + ' (' + item.drinkSize + ') — ₱' + item.drinkPrice.toFixed(2) + '</div>' +
                        '</div>' +
                        '</div>';
                }).join('');

                const riderHtml = order.assignedRider ? (
                    '<div style="padding:10px 16px;background:rgba(52,199,89,0.06);border-top:1px solid rgba(52,199,89,0.15);border-bottom:1px solid rgba(52,199,89,0.15);display:flex;align-items:center;gap:10px;">' +
                    '<span style="font-size:18px;">🏍️</span>' +
                    '<div style="flex:1;"><div style="font-size:13px;font-weight:600;">' + order.assignedRider.name + '</div>' +
                    '<div style="font-size:11px;color:#8E8E93;">' + order.assignedRider.vehicle + ' · ' + order.assignedRider.plate + ' · ' + order.assignedRider.phone + '</div></div>' +
                    '<span style="font-size:11px;font-weight:700;color:#34C759;background:rgba(52,199,89,0.12);padding:4px 10px;border-radius:999px;">Assigned</span>' +
                    '</div>'
                ) : '';

                let actionsHtml = '';
                if (order.status === 'pending') {
                    actionsHtml = btnPrimary('updateStatus(\'' + order.id + '\', \'preparing\')', '✅ Accept Order') +
                        btnDanger('updateStatus(\'' + order.id + '\', \'cancelled\')', 'Cancel');
                } else if (order.status === 'preparing') {
                    actionsHtml = btnPurple('updateStatus(\'' + order.id + '\', \'out-for-delivery\')', '🚚 Send for Delivery') +
                        btnDanger('updateStatus(\'' + order.id + '\', \'cancelled\')', 'Cancel');
                } else if (order.status === 'out-for-delivery') {
                    actionsHtml = btnGreen('updateStatus(\'' + order.id + '\', \'delivered\')', '✅ Mark as Delivered');
                } else if (order.status === 'delivered' || order.status === 'cancelled') {
                    actionsHtml = btnDeleteRight('deleteOrder(\'' + order.id + '\')', '🗑 Delete');
                }

                return '<div class="card" style="margin-bottom:16px;overflow:hidden;">' +
                    '<div style="padding:16px 20px;border-bottom:1px solid rgba(0,0,0,0.06);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;">' +
                    '<div style="flex:1;">' +
                    '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">' +
                    '<span style="font-size:15px;font-weight:700;">' + order.orderNumber + '</span>' + badge +
                    '</div>' +
                    '<div style="font-size:12px;color:#8E8E93;line-height:1.8;">' +
                    '👤 ' + order.customerName + '<br>' +
                    '📞 ' + order.customerPhone + '<br>' +
                    '📍 ' + order.deliveryAddress + ', ' + order.city + '<br>' +
                    '⏰ ' + new Date(order.orderTime).toLocaleString() +
                    '</div></div>' +
                    '<div style="text-align:right;">' +
                    '<div style="font-size:22px;font-weight:700;">₱' + order.total.toFixed(2) + '</div>' +
                    '<div style="font-size:12px;color:#8E8E93;">' + (order.paymentMethod === 'card' ? 'Credit Card' : 'Cash on Delivery') + '</div>' +
                    '</div></div>' +
                    riderHtml +
                    '<div style="padding:12px 20px;background:rgba(0,0,0,0.02);border-bottom:1px solid rgba(0,0,0,0.04);">' +
                    '<div style="font-size:11px;font-weight:700;color:#8E8E93;letter-spacing:0.06em;margin-bottom:8px;">ORDER ITEMS</div>' +
                    itemsHtml +
                    '</div>' +
                    '<div style="padding:14px 20px;display:flex;gap:8px;flex-wrap:wrap;">' + actionsHtml + '</div>' +
                    '</div>';
            }).join('');
        }

        function btnPrimary(onclick, label) {
            return '<button onclick="' + onclick + '" style="padding:8px 16px;background:#007AFF;color:white;border:none;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 4px 12px rgba(0,122,255,0.3);">' + label + '</button>';
        }
        function btnGreen(onclick, label) {
            return '<button onclick="' + onclick + '" style="padding:8px 16px;background:rgba(52,199,89,0.12);color:#34C759;border:none;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;">' + label + '</button>';
        }
        function btnPurple(onclick, label) {
            return '<button onclick="' + onclick + '" style="padding:8px 16px;background:rgba(88,86,214,0.12);color:#5856D6;border:none;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;">' + label + '</button>';
        }
        function btnDanger(onclick, label) {
            return '<button onclick="' + onclick + '" style="padding:8px 16px;background:rgba(255,59,48,0.1);color:#FF3B30;border:none;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;">' + label + '</button>';
        }
        function btnDeleteRight(onclick, label) {
            return '<button onclick="' + onclick + '" style="padding:8px 16px;background:rgba(255,59,48,0.08);color:#FF3B30;border:none;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;margin-left:auto;">' + label + '</button>';
        }

        async function updateStatus(orderId, newStatus) {
            try {
                const res = await fetch('/api/orders/status', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ orderId: orderId, status: newStatus })
                });
                if (!res.ok) throw new Error('Failed');
                await loadOrders();
            } catch (e) {
                alert('Failed to update order status. Please try again.');
            }
        }

        async function deleteOrder(orderId) {
            if (!confirm('Delete this order permanently?')) return;
            try {
                const res = await fetch('/api/orders/delete', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ orderId: orderId })
                });
                if (!res.ok) throw new Error('Failed');
                await loadOrders();
            } catch (e) {
                alert('Failed to delete order.');
            }
        }

        // Auto-refresh every 5 seconds
        setInterval(loadOrders, 5000);
        loadOrders();
    </script>
</body>
</html>
"""

@app.route('/')
def index():
    return render_template_string(ADMIN_HTML)

@app.route('/api/orders', methods=['GET'])
def get_orders():
    orders = load_orders()
    return jsonify(orders)

@app.route('/api/orders/status', methods=['POST'])
def update_status():
    data = request.json
    orders = load_orders()
    for order in orders:
        if order['id'] == data['orderId']:
            order['status'] = data['status']
            break
    save_orders(orders)
    return jsonify({'success': True})

@app.route('/api/orders/delete', methods=['POST'])
def delete_order():
    data = request.json
    orders = load_orders()
    orders = [o for o in orders if o['id'] != data['orderId']]
    save_orders(orders)
    return jsonify({'success': True})

@app.route('/api/orders/add', methods=['POST'])
def add_order():
    order = request.json
    orders = load_orders()
    # Avoid duplicates
    if not any(o['id'] == order['id'] for o in orders):
        orders.insert(0, order)
        save_orders(orders)
    return jsonify({'success': True, 'orderId': order['id']})

if __name__ == '__main__':
    print("=" * 60)
    print("Bananza Express Admin System")
    print("=" * 60)
    print("\nOpen: http://localhost:5000\n")
    app.run(debug=True, port=5000, host='0.0.0.0')
