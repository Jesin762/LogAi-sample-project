from datetime import datetime
from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException, status
from models.order import Order, OrderItem
from models.product import Product
from schemas.order import OrderCreate, OrderUpdate, OrderStatusUpdate

def get_orders(
    db: Session,
    search: Optional[str] = None,
    status_filter: Optional[str] = None,
    payment_status: Optional[str] = None,
    page: int = 1,
    limit: int = 10,
):
    query = db.query(Order)
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            or_(
                Order.order_number.like(search_filter),
                Order.customer_name.like(search_filter),
                Order.customer_email.like(search_filter),
            )
        )
    if status_filter:
        query = query.filter(Order.status == status_filter)
    if payment_status:
        query = query.filter(Order.payment_status == payment_status)

    total = query.count()
    offset = (page - 1) * limit
    items = query.order_by(Order.id.desc()).offset(offset).limit(limit).all()
    return items, total

def get_order(db: Session, order_id: int):
    return db.query(Order).filter(Order.id == order_id).first()

# Deductible statuses where stock is held/committed
STOCK_DEDUCTIBLE_STATUSES = {"confirmed", "processing", "shipped", "delivered"}

def adjust_inventory(db: Session, order: Order, old_status: str, new_status: str):
    was_deducted = old_status in STOCK_DEDUCTIBLE_STATUSES
    should_be_deducted = new_status in STOCK_DEDUCTIBLE_STATUSES

    if was_deducted == should_be_deducted:
        return

    for item in order.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            continue
        if should_be_deducted and not was_deducted:
            # Deduct stock
            if product.stock_quantity < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for product {product.name}. Available: {product.stock_quantity}, Requested: {item.quantity}",
                )
            product.stock_quantity -= item.quantity
        elif was_deducted and not should_be_deducted:
            # Return stock
            product.stock_quantity += item.quantity
    
    db.commit()

def create_order(db: Session, order_in: OrderCreate):
    # Determine next sequential order number
    last_order = db.query(Order).order_by(Order.id.desc()).first()
    next_id = (last_order.id + 1) if last_order else 1
    order_number = f"ORD-{next_id:04d}"

    # Calculate item totals and check stock
    subtotal = 0.0
    order_items = []
    
    for item_in in order_in.items:
        product = db.query(Product).filter(
            Product.id == item_in.product_id, Product.status == "active"
        ).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Active product with ID {item_in.product_id} not found"
            )
        
        # Check stock if order starts in a deductible status
        if order_in.status in STOCK_DEDUCTIBLE_STATUSES:
            if product.stock_quantity < item_in.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for product {product.name}. Available: {product.stock_quantity}, Requested: {item_in.quantity}",
                )
            product.stock_quantity -= item_in.quantity

        unit_price = product.price
        total_price = unit_price * item_in.quantity
        subtotal += total_price

        order_item = OrderItem(
            product_id=product.id,
            product_name=product.name,
            sku=product.sku,
            quantity=item_in.quantity,
            unit_price=unit_price,
            total_price=total_price
        )
        order_items.append(order_item)

    tax_rate = 0.10  # 10% tax
    tax = round(subtotal * tax_rate, 2)
    discount = min(order_in.discount, subtotal)  # Discount can't exceed subtotal
    total = round(subtotal + tax - discount, 2)

    db_order = Order(
        order_number=order_number,
        customer_name=order_in.customer_name,
        customer_email=order_in.customer_email,
        customer_phone=order_in.customer_phone,
        status=order_in.status,
        payment_status=order_in.payment_status,
        fulfillment_status=order_in.fulfillment_status,
        subtotal=subtotal,
        tax=tax,
        discount=discount,
        total=total,
        notes=order_in.notes,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
        items=order_items
    )

    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order

def update_order(db: Session, order_id: int, order_update: OrderUpdate):
    db_order = get_order(db, order_id)
    if not db_order:
        return None
    
    old_status = db_order.status
    update_data = order_update.model_dump(exclude_unset=True)

    # If status changes, handle stock adjustments
    new_status = update_data.get("status", old_status)
    if new_status != old_status:
        adjust_inventory(db, db_order, old_status, new_status)

    for key, value in update_data.items():
        setattr(db_order, key, value)

    # Recalculate totals if discount is updated
    if "discount" in update_data:
        db_order.discount = min(update_data["discount"], db_order.subtotal)
        db_order.total = round(db_order.subtotal + db_order.tax - db_order.discount, 2)

    db_order.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_order)
    return db_order

def update_order_status(db: Session, order_id: int, status_update: OrderStatusUpdate):
    db_order = get_order(db, order_id)
    if not db_order:
        return None

    update_data = status_update.model_dump(exclude_unset=True)
    
    if "status" in update_data:
        old_status = db_order.status
        new_status = update_data["status"]
        if new_status != old_status:
            adjust_inventory(db, db_order, old_status, new_status)
            db_order.status = new_status
            
            # Automatically update fulfillment status based on order status if needed
            if new_status == "delivered":
                db_order.fulfillment_status = "fulfilled"
            elif new_status == "shipped":
                db_order.fulfillment_status = "fulfilled"
            elif new_status == "processing":
                db_order.fulfillment_status = "partial"

    if "payment_status" in update_data:
        db_order.payment_status = update_data["payment_status"]

    if "fulfillment_status" in update_data:
        db_order.fulfillment_status = update_data["fulfillment_status"]

    db_order.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_order)
    return db_order

def delete_order(db: Session, order_id: int):
    db_order = get_order(db, order_id)
    if not db_order:
        return None
    
    # Return stock if order was in a status that deducted stock
    adjust_inventory(db, db_order, db_order.status, "cancelled")
    
    db.delete(db_order)
    db.commit()
    return db_order
