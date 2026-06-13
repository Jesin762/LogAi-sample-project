from datetime import datetime, timedelta
from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models.product import Product
from models.order import Order, OrderItem

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    # Product stats
    total_products = db.query(Product).filter(Product.status != "archived").count()
    active_products = db.query(Product).filter(Product.status == "active").count()
    
    # Low stock stats (only count active products)
    low_stock_count = db.query(Product).filter(
        Product.stock_quantity <= Product.low_stock_threshold,
        Product.status == "active"
    ).count()

    # Order stats
    total_orders = db.query(Order).count()
    pending_orders = db.query(Order).filter(Order.status == "pending").count()

    # Revenue stats (exclude cancelled and draft orders)
    revenue_orders = db.query(Order).filter(
        Order.status.notin_(["draft", "cancelled"])
    ).all()
    
    total_revenue = sum(o.total for o in revenue_orders)
    revenue_count = len(revenue_orders)
    aov = round(total_revenue / revenue_count, 2) if revenue_count > 0 else 0.0

    return {
        "total_products": total_products,
        "active_products": active_products,
        "low_stock_count": low_stock_count,
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "total_revenue": round(total_revenue, 2),
        "aov": aov,
    }

@router.get("/sales-trend")
def get_sales_trend(db: Session = Depends(get_db)):
    # Generate dates for the last 7 days (including today)
    today = datetime.utcnow().date()
    dates = [today - timedelta(days=i) for i in range(6, -1, -1)]
    
    # Query orders grouped by date for the last 7 days
    start_date = datetime.combine(dates[0], datetime.min.time())
    
    orders = db.query(Order).filter(
        Order.created_at >= start_date,
        Order.status.notin_(["draft", "cancelled"])
    ).all()

    # Map order totals to dates
    daily_revenue: Dict[str, float] = {d.strftime("%Y-%m-%d"): 0.0 for d in dates}
    daily_orders: Dict[str, int] = {d.strftime("%Y-%m-%d"): 0 for d in dates}

    for order in orders:
        order_date_str = order.created_at.date().strftime("%Y-%m-%d")
        if order_date_str in daily_revenue:
            daily_revenue[order_date_str] += order.total
            daily_orders[order_date_str] += 1

    trend_data = []
    for date_str in daily_revenue:
        trend_data.append({
            "date": date_str,
            "revenue": round(daily_revenue[date_str], 2),
            "orders": daily_orders[date_str]
        })

    return trend_data

@router.get("/order-distribution")
def get_order_distribution(db: Session = Depends(get_db)):
    # Group orders by status
    results = db.query(
        Order.status,
        func.count(Order.id).label("count")
    ).group_by(Order.status).all()

    distribution = [{"status": r[0], "count": r[1]} for r in results]
    
    # Ensure all valid statuses are represented (even if 0) to keep frontend robust
    valid_statuses = [
        "draft", "pending", "confirmed", "processing", 
        "shipped", "delivered", "cancelled", "returned"
    ]
    
    status_counts = {r["status"]: r["count"] for r in distribution}
    completed_distribution = []
    for status in valid_statuses:
        completed_distribution.append({
            "status": status,
            "count": status_counts.get(status, 0)
        })

    return completed_distribution

@router.get("/top-products")
def get_top_products(db: Session = Depends(get_db)):
    # Join OrderItem and Order to filter out cancelled/draft orders
    results = db.query(
        OrderItem.product_id,
        OrderItem.product_name,
        OrderItem.sku,
        func.sum(OrderItem.quantity).label("units_sold"),
        func.sum(OrderItem.total_price).label("revenue")
    ).join(Order).filter(
        Order.status.notin_(["draft", "cancelled"])
    ).group_by(
        OrderItem.product_id,
        OrderItem.product_name,
        OrderItem.sku
    ).order_by(
        func.sum(OrderItem.total_price).desc()
    ).limit(5).all()

    top_products = []
    for r in results:
        top_products.append({
            "product_id": r[0],
            "name": r[1],
            "sku": r[2],
            "units_sold": int(r[3]),
            "revenue": round(float(r[4]), 2)
        })

    return top_products
