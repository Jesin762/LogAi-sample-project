from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict

class OrderItemBase(BaseModel):
    product_id: int
    quantity: int = Field(gt=0)

class OrderItemCreate(OrderItemBase):
    pass

class OrderItemResponse(BaseModel):
    id: int
    order_id: int
    product_id: int
    product_name: str
    sku: str
    quantity: int
    unit_price: float
    total_price: float

    model_config = ConfigDict(from_attributes=True)

class OrderBase(BaseModel):
    customer_name: str
    customer_email: str
    customer_phone: str
    status: str = Field(default="draft")  # draft/pending/confirmed/processing/shipped/delivered/cancelled/returned
    payment_status: str = Field(default="unpaid")  # unpaid/paid/refunded
    fulfillment_status: str = Field(default="unfulfilled")  # unfulfilled/partial/fulfilled
    discount: float = Field(default=0.0, ge=0)
    notes: Optional[str] = None

class OrderCreate(OrderBase):
    items: List[OrderItemCreate] = Field(..., min_length=1)

class OrderUpdate(BaseModel):
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    customer_phone: Optional[str] = None
    status: Optional[str] = None
    payment_status: Optional[str] = None
    fulfillment_status: Optional[str] = None
    discount: Optional[float] = Field(default=None, ge=0)
    notes: Optional[str] = None

class OrderStatusUpdate(BaseModel):
    status: Optional[str] = None
    payment_status: Optional[str] = None
    fulfillment_status: Optional[str] = None

class OrderResponse(OrderBase):
    id: int
    order_number: str
    subtotal: float
    tax: float
    total: float
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse]

    model_config = ConfigDict(from_attributes=True)
