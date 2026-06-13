from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from database import get_db
from schemas.product import ProductCreate, ProductUpdate, ProductResponse
from services import product_service
from utils.file_upload import save_uploaded_file
from pydantic import BaseModel

router = APIRouter(prefix="/products", tags=["products"])

class PaginatedProducts(BaseModel):
    items: List[ProductResponse]
    total: int

@router.get("", response_model=PaginatedProducts)
def list_products(
    search: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    page: int = 1,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    items, total = product_service.get_products(
        db, search=search, category=category, status=status, page=page, limit=limit
    )
    return {"items": items, "total": total}

@router.get("/low-stock", response_model=List[ProductResponse])
def get_low_stock(db: Session = Depends(get_db)):
    return product_service.get_low_stock_products(db)

@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(product: ProductCreate, db: Session = Depends(get_db)):
    # Check if SKU is unique
    existing = product_service.get_product_by_sku(db, product.sku)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Product with SKU '{product.sku}' already exists."
        )
    return product_service.create_product(db, product)

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    db_product = product_service.get_product(db, product_id)
    if not db_product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    return db_product

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int, product: ProductUpdate, db: Session = Depends(get_db)
):
    # If SKU is updated, check if it already exists on another product
    if product.sku:
        existing = product_service.get_product_by_sku(db, product.sku)
        if existing and existing.id != product_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product with SKU '{product.sku}' already exists."
            )
            
    db_product = product_service.update_product(db, product_id, product)
    if not db_product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    return db_product

@router.delete("/{product_id}", response_model=ProductResponse)
def archive_product(product_id: int, db: Session = Depends(get_db)):
    db_product = product_service.archive_product(db, product_id)
    if not db_product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    return db_product

@router.post("/{product_id}/upload-image")
async def upload_product_image(
    product_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)
):
    db_product = product_service.get_product(db, product_id)
    if not db_product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
        
    image_url = await save_uploaded_file(file)
    
    # Update product's image url
    product_update = ProductUpdate(image_url=image_url)
    product_service.update_product(db, product_id, product_update)
    
    return {"image_url": image_url}
