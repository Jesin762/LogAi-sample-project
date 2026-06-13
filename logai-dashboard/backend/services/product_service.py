from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_
from models.product import Product
from schemas.product import ProductCreate, ProductUpdate

def get_products(
    db: Session,
    search: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    page: int = 1,
    limit: int = 10,
):
    query = db.query(Product).filter(Product.status != "archived")
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            or_(Product.name.like(search_filter), Product.sku.like(search_filter))
        )
    if category:
        query = query.filter(Product.category == category)
    if status:
        query = query.filter(Product.status == status)

    total = query.count()
    offset = (page - 1) * limit
    items = query.order_by(Product.id.desc()).offset(offset).limit(limit).all()
    return items, total

def get_product(db: Session, product_id: int):
    return db.query(Product).filter(Product.id == product_id, Product.status != "archived").first()

def get_product_by_sku(db: Session, sku: str):
    return db.query(Product).filter(Product.sku == sku, Product.status != "archived").first()

def create_product(db: Session, product: ProductCreate):
    db_product = Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, product_id: int, product_update: ProductUpdate):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    for key, value in product_update.model_dump(exclude_unset=True).items():
        setattr(db_product, key, value)
    db.commit()
    db.refresh(db_product)
    return db_product

def archive_product(db: Session, product_id: int):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    db_product.status = "archived"
    db.commit()
    db.refresh(db_product)
    return db_product

def get_low_stock_products(db: Session):
    return db.query(Product).filter(Product.stock_quantity <= Product.low_stock_threshold, Product.status == "active").all()
