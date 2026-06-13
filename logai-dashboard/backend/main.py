import os
from datetime import datetime, timedelta
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.orm import Session

from database import engine, Base, SessionLocal
from models import Product, Order, OrderItem
from routers import products, orders, dashboard

# Create Database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="LogAI Dashboard API",
    description="Backend API for Product and Order Management",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure uploads directory exists and mount it
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Centralized Exception Handling
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": exc.errors(), "message": "Validation error on request data"},
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Log the error (in a production app, we would use a logger)
    print(f"Unhandled Exception: {str(exc)}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An internal server error occurred.", "error_message": str(exc)},
    )

# Include Routers
app.include_router(products.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")

# Database Seeding Logic
def seed_database():
    db: Session = SessionLocal()
    try:
        # Check if database is already seeded
        if db.query(Product).count() > 0:
            print("Database already contains data, skipping seed.")
            return

        print("Seeding database...")

        # 1. Add 10 Products
        sample_products = [
            # Electronics
            Product(
                name="Wireless Noise-Canceling Headphones",
                sku="ELEC-001",
                description="Premium active noise-canceling headphones with 30-hour battery life and superior audio clarity.",
                category="Electronics",
                price=199.99,
                cost_price=90.00,
                stock_quantity=25,
                low_stock_threshold=10,
                status="active"
            ),
            Product(
                name="Mechanical Gaming Keyboard",
                sku="ELEC-002",
                description="RGB mechanical keyboard with tactile blue switches and customizable macros.",
                category="Electronics",
                price=89.99,
                cost_price=40.00,
                stock_quantity=8,  # Low Stock!
                low_stock_threshold=10,
                status="active"
            ),
            Product(
                name="Smart Fitness Watch",
                sku="ELEC-003",
                description="Water-resistant fitness tracker with heart rate monitor, sleep tracking, and GPS.",
                category="Electronics",
                price=149.99,
                cost_price=65.00,
                stock_quantity=30,
                low_stock_threshold=10,
                status="active"
            ),
            # Clothing
            Product(
                name="Premium Cotton T-Shirt",
                sku="CLOT-001",
                description="100% organic cotton crewneck t-shirt. Soft, breathable, and pre-shrunk.",
                category="Clothing",
                price=24.99,
                cost_price=8.00,
                stock_quantity=100,
                low_stock_threshold=15,
                status="active"
            ),
            Product(
                name="Slim Fit Denim Jeans",
                sku="CLOT-002",
                description="Classic blue slim-fit jeans with a comfortable stretch denim blend.",
                category="Clothing",
                price=49.99,
                cost_price=20.00,
                stock_quantity=4,  # Low Stock!
                low_stock_threshold=10,
                status="active"
            ),
            Product(
                name="Hooded Sweatshirt",
                sku="CLOT-003",
                description="Cozy fleece-lined hoodie with front pouch pocket and adjustable drawstring.",
                category="Clothing",
                price=39.99,
                cost_price=15.00,
                stock_quantity=18,
                low_stock_threshold=10,
                status="active"
            ),
            # Food
            Product(
                name="Organic Green Tea (50 bags)",
                sku="FOOD-001",
                description="Pure Japanese green tea leaves rich in antioxidants and natural flavor.",
                category="Food",
                price=9.99,
                cost_price=3.50,
                stock_quantity=120,
                low_stock_threshold=15,
                status="active"
            ),
            Product(
                name="Dark Roast Coffee Beans 1kg",
                sku="FOOD-002",
                description="Single-origin whole bean coffee with bold notes of dark chocolate and caramel.",
                category="Food",
                price=29.99,
                cost_price=12.00,
                stock_quantity=15,
                low_stock_threshold=10,
                status="active"
            ),
            # Books
            Product(
                name="Clean Code",
                sku="BOOK-001",
                description="A Handbook of Agile Software Craftsmanship by Robert C. Martin.",
                category="Books",
                price=39.99,
                cost_price=15.00,
                stock_quantity=50,
                low_stock_threshold=10,
                status="active"
            ),
            Product(
                name="Introduction to Algorithms",
                sku="BOOK-002",
                description="Comprehensive guide to the design and analysis of computer algorithms.",
                category="Books",
                price=79.99,
                cost_price=35.00,
                stock_quantity=5,  # Low Stock!
                low_stock_threshold=10,
                status="active"
            )
        ]

        db.add_all(sample_products)
        db.commit()

        # Reload products to get IDs
        products_map = {p.sku: p for p in db.query(Product).all()}

        # 2. Add 15 Orders distributed over the last 7 days
        # Define mock customers
        customers = [
            ("Alice Smith", "alice@example.com", "+1-555-0101"),
            ("Bob Jones", "bob@example.com", "+1-555-0102"),
            ("Charlie Brown", "charlie@example.com", "+1-555-0103"),
            ("Diana Prince", "diana@example.com", "+1-555-0104"),
            ("Ethan Hunt", "ethan@example.com", "+1-555-0105"),
            ("Fiona Gallagher", "fiona@example.com", "+1-555-0106"),
            ("George Clark", "george@example.com", "+1-555-0107"),
            ("Hannah Abbott", "hannah@example.com", "+1-555-0108"),
            ("Ian Malcolm", "ian@example.com", "+1-555-0109"),
            ("Julia Roberts", "julia@example.com", "+1-555-0110"),
            ("Kevin Bacon", "kevin@example.com", "+1-555-0111"),
            ("Laura Croft", "laura@example.com", "+1-555-0112"),
            ("Mike Tyson", "mike@example.com", "+1-555-0113"),
            ("Nancy Drew", "nancy@example.com", "+1-555-0114"),
            ("Oliver Twist", "oliver@example.com", "+1-555-0115")
        ]

        # Define item purchases for each order
        order_items_data = [
            [("ELEC-002", 1), ("FOOD-001", 1)],
            [("BOOK-001", 1)],
            [("CLOT-001", 2), ("ELEC-001", 1)],
            [("ELEC-003", 1)],
            [("CLOT-002", 1), ("FOOD-002", 2)],
            [("BOOK-002", 1)],
            [("ELEC-001", 1)],
            [("BOOK-001", 1), ("CLOT-001", 1)],
            [("ELEC-002", 1)],
            [("FOOD-001", 1), ("FOOD-002", 1)],
            [("CLOT-002", 1)],
            [("ELEC-003", 1)],
            [("ELEC-001", 1)],
            [("BOOK-001", 1), ("CLOT-003", 1)],
            [("FOOD-001", 1)]
        ]

        # Define order statuses, payments, and fulfillment matching requirements
        statuses = [
            ("delivered", "paid", "fulfilled"),
            ("delivered", "paid", "fulfilled"),
            ("shipped", "paid", "fulfilled"),
            ("returned", "refunded", "unfulfilled"),
            ("processing", "paid", "partial"),
            ("cancelled", "unpaid", "unfulfilled"),
            ("delivered", "paid", "fulfilled"),
            ("confirmed", "paid", "unfulfilled"),
            ("pending", "unpaid", "unfulfilled"),
            ("delivered", "paid", "fulfilled"),
            ("pending", "unpaid", "unfulfilled"),
            ("draft", "unpaid", "unfulfilled"),
            ("shipped", "paid", "fulfilled"),
            ("confirmed", "paid", "unfulfilled"),
            ("draft", "unpaid", "unfulfilled")
        ]

        # Create times spanning last 7 days
        base_time = datetime.utcnow()
        day_offsets = [6, 6, 5, 5, 4, 4, 4, 3, 3, 2, 2, 1, 1, 0, 0]

        for i in range(15):
            cust = customers[i]
            items_info = order_items_data[i]
            status_info = statuses[i]
            day_offset = day_offsets[i]
            
            created_at = base_time - timedelta(days=day_offset, hours=2*i, minutes=15*i)
            
            # Create Order Items and calculate Subtotal
            subtotal = 0.0
            db_order_items = []
            
            for sku, qty in items_info:
                p = products_map[sku]
                unit_price = p.price
                total_price = unit_price * qty
                subtotal += total_price
                
                db_order_items.append(OrderItem(
                    product_id=p.id,
                    product_name=p.name,
                    sku=p.sku,
                    quantity=qty,
                    unit_price=unit_price,
                    total_price=total_price
                ))
                
                # Deduct inventory for seeded orders if they are active/fulfilled/shipped
                if status_info[0] in {"confirmed", "processing", "shipped", "delivered"}:
                    p.stock_quantity -= qty

            tax = round(subtotal * 0.10, 2)
            discount = 0.0  # Let's keep it simple with 0 discount for initial seed
            total = round(subtotal + tax - discount, 2)

            db_order = Order(
                order_number=f"ORD-{i+1:04d}",
                customer_name=cust[0],
                customer_email=cust[1],
                customer_phone=cust[2],
                status=status_info[0],
                payment_status=status_info[1],
                fulfillment_status=status_info[2],
                subtotal=subtotal,
                tax=tax,
                discount=discount,
                total=total,
                notes=f"Sample seeded order #{i+1}",
                created_at=created_at,
                updated_at=created_at,
                items=db_order_items
            )
            db.add(db_order)

        db.commit()
        print("Database seeded successfully!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {str(e)}")
    finally:
        db.close()

# Run Seed
seed_database()

@app.get("/")
def read_root():
    return {"message": "Welcome to LogAI Dashboard API. Go to /docs for Swagger documentation."}
