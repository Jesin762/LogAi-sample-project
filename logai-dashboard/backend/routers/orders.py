from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from schemas.order import OrderCreate, OrderUpdate, OrderStatusUpdate, OrderResponse
from services import order_service
from pydantic import BaseModel

router = APIRouter(prefix="/orders", tags=["orders"])

class PaginatedOrders(BaseModel):
    items: List[OrderResponse]
    total: int

@router.get("", response_model=PaginatedOrders)
def list_orders(
    search: Optional[str] = None,
    status_filter: Optional[str] = None,
    payment_status: Optional[str] = None,
    page: int = 1,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    items, total = order_service.get_orders(
        db, search=search, status_filter=status_filter, payment_status=payment_status, page=page, limit=limit
    )
    return {"items": items, "total": total}

@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(order: OrderCreate, db: Session = Depends(get_db)):
    return order_service.create_order(db, order)

@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    db_order = order_service.get_order(db, order_id)
    if not db_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    return db_order

@router.put("/{order_id}", response_model=OrderResponse)
def update_order(
    order_id: int, order: OrderUpdate, db: Session = Depends(get_db)
):
    db_order = order_service.update_order(db, order_id, order)
    if not db_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    return db_order

@router.patch("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int, status_update: OrderStatusUpdate, db: Session = Depends(get_db)
):
    db_order = order_service.update_order_status(db, order_id, status_update)
    if not db_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    return db_order

@router.delete("/{order_id}", response_model=OrderResponse)
def delete_order(order_id: int, db: Session = Depends(get_db)):
    db_order = order_service.delete_order(db, order_id)
    if not db_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    return db_order
