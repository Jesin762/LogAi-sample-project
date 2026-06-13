# LogAI Dashboard

LogAI Dashboard is a premium, full-stack Product Management and Order Management Console. It provides real-time tracking of product inventory (including low-stock thresholds, status controls, and static file serving for photo uploads) and order processing (with automated order number sequences, customer details records, dynamic line-item configurations, and automated stock deductions).

## Tech Stack

- **Backend**: FastAPI (Python), SQLite, SQLAlchemy ORM, Pydantic, Uvicorn, aiofiles
- **Frontend**: Vite + React, TypeScript, Tailwind CSS, Recharts (Sales Trends and Distributions charts), React Query (data caching and mutations), Axios, Lucide Icons, Sonner (rich toast notifications), React Hook Form

## Features List

- **Real-time Analytics**:
  - Key statistics cards: Total Products, Active Products, Low Stock Count, Total Orders, Pending Orders, and Revenue with Average Order Value (AOV).
  - 7-day Sales Trend Area Chart.
  - Interactive Order Status Distribution Donut Chart.
  - List of Top 5 performing products ranked by gross revenue.
- **Product Management**:
  - Catalog list and visual grid toggle views.
  - Multi-parameter filtering (by status, category, or search string).
  - Register new products with interactive image file uploads and local image previewing.
  - Soft-delete products via an archiving flow with confirmation modals.
  - Automatic red low stock warning badges when quantity falls below low stock threshold.
- **Order Management**:
  - Filter orders list by status (draft, pending, processing, shipped, etc.) and payment statuses.
  - Customer details records collection.
  - Dynamic invoice generator: select active items from dropdowns and specify quantities to build order items.
  - Real-time subtotal, 10% tax, custom discounts, and total order pricing calculations.
  - Status progression updating (Order status, Payment status, Fulfillment status) with automatic database stock sync.
  - Order cancellation automatically restores items to stock levels.

## Folder Structure

```
logai-dashboard/
├── backend/
│   ├── main.py              # Entrypoint and seed configuration
│   ├── database.py          # SQLAlchemy SQLite connection setup
│   ├── logai.db             # SQLite database file
│   ├── requirements.txt     # Backend python dependencies
│   ├── models/              # Database schema tables
│   │   ├── product.py
│   │   └── order.py
│   ├── schemas/             # Pydantic schemas
│   │   ├── product.py
│   │   └── order.py
│   ├── routers/             # API routes
│   │   ├── products.py
│   │   ├── orders.py
│   │   └── dashboard.py
│   ├── services/            # Business logic and inventory actions
│   │   ├── product_service.py
│   │   └── order_service.py
│   ├── utils/
│   │   └── file_upload.py   # Upload validator
│   └── uploads/             # Served uploaded static product images
└── frontend/
    ├── package.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── App.tsx          # Router configuration and queries
        ├── index.css        # Tailwind and global layout styles
        ├── types/           # Type declarations
        ├── api/             # Axios request interfaces
        ├── hooks/           # React Query modules
        ├── components/      # Reusable widgets
        │   ├── ui/          # Generic custom input, select, dialog, badge elements
        │   ├── layout/      # Sidebar, Header frame components
        │   ├── products/    # Tables, forms, and product cards
        │   └── orders/      # Forms and listings
        └── pages/           # Pages (Dashboard, Products, Orders, OrderDetail)
```

## Setup Instructions

### Backend (FastAPI)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # Windows
   .\venv\Scripts\activate
   # Linux/MacOS
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   The backend will start on `http://localhost:8000`. Swagger API documentation is available at `http://localhost:8000/docs`.
   *Note: On startup, if empty, the database automatically seeds with 10 sample products and 15 sample orders.*

### Frontend (React + TypeScript)

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Start the local server:
   ```bash
   npm run dev
   ```
   The frontend console runs on `http://localhost:5173`.

---

## API Documentation Summary

### Products Endpoints
- `GET /api/products`: Retrieve page of products with search filters.
- `POST /api/products`: Create a product.
- `GET /api/products/low-stock`: Fetch items below threshold.
- `GET /api/products/{id}`: Detailed view of a product.
- `PUT /api/products/{id}`: Update specifications.
- `DELETE /api/products/{id}`: Soft delete product (updates status to archived).
- `POST /api/products/{id}/upload-image`: Upload image file.

### Orders Endpoints
- `GET /api/orders`: Retrieve page of orders with search filters.
- `POST /api/orders`: Create an order with items.
- `GET /api/orders/{id}`: Detailed view of an order.
- `PUT /api/orders/{id}`: Update order values.
- `PATCH /api/orders/{id}/status`: Change order, payment, or fulfillment status.
- `DELETE /api/orders/{id}`: Cancel/delete order (restores inventory).

### Dashboard Endpoints
- `GET /api/dashboard/stats`: Global statistics overview.
- `GET /api/dashboard/sales-trend`: Daily revenue totals for the last 7 days.
- `GET /api/dashboard/order-distribution`: Quantity count by order status.
- `GET /api/dashboard/top-products`: Top 5 products by gross revenue.

---

## Screenshots Section

*(Place screenshot images of the dashboard statistics charts, products catalog grid, and order detail forms here)*
