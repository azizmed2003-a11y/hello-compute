from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime
from bson import ObjectId
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== Models ====================

class UserRegister(BaseModel):
    phone: str
    email: Optional[str] = None
    full_name: str
    user_type: str  # "customer", "merchant", or "admin"
    # For merchant additional fields
    id_card_image: Optional[str] = None  # base64
    profile_image: Optional[str] = None  # base64
    admin_password: Optional[str] = None  # For admin registration

class UserLogin(BaseModel):
    phone: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: str
    email: Optional[str] = None
    full_name: str
    user_type: str
    id_card_image: Optional[str] = None
    profile_image: Optional[str] = None
    is_verified: bool = False
    is_banned: bool = False
    ban_until: Optional[datetime] = None
    wallet_balance: float = 0.0
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Address(BaseModel):
    user_id: str
    address_text: str
    latitude: float
    longitude: float
    address_type: str  # "home" or "shop"
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    merchant_id: str
    title: str
    description: str
    category: str  # "food", "electronics_new", "electronics_used", "home"
    price: float
    images: List[str] = []  # base64 images
    video: Optional[str] = None  # base64 video
    country_of_origin: Optional[str] = None
    condition_details: Optional[str] = None  # Required for used electronics
    created_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True

class ProductCreate(BaseModel):
    merchant_id: str
    title: str
    description: str
    category: str
    price: float
    quantity: int = 1
    images: List[str] = []
    video: Optional[str] = None
    country_of_origin: Optional[str] = None
    condition_details: Optional[str] = None

class ProductUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    quantity: Optional[int] = None
    is_active: Optional[bool] = None

class OrderItem(BaseModel):
    product_id: str
    product_title: str
    quantity: int
    price: float
    merchant_id: str

class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_id: str
    items: List[OrderItem]
    total_amount: float
    status: str  # "pending", "confirmed", "shipped", "delivered", "cancelled"
    delivery_address: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class CreateOrder(BaseModel):
    customer_id: str
    items: List[OrderItem]
    delivery_address: Optional[str] = None

class Transaction(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    from_user_id: str
    to_user_id: str
    amount: float
    commission: float  # 3%
    transaction_type: str  # "purchase", "withdrawal", "deposit"
    status: str  # "pending", "completed", "failed"
    product_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Subscription(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    amount: float = 500.0
    start_date: datetime = Field(default_factory=datetime.utcnow)
    end_date: datetime
    is_active: bool = True

class WithdrawalRequest(BaseModel):
    user_id: str
    amount: float
    current_photo: str  # base64
    phone_number: str

# ==================== User Routes ====================

@api_router.post("/register")
async def register_user(user_data: UserRegister):
    # Check if user already exists
    existing_user = await db.users.find_one({"phone": user_data.phone})
    if existing_user:
        raise HTTPException(status_code=400, detail="رقم الهاتف مسجل مسبقاً")
    
    # Validate merchant requirements
    if user_data.user_type == "merchant":
        if not user_data.id_card_image or not user_data.profile_image or not user_data.email:
            raise HTTPException(status_code=400, detail="التاجر يحتاج: صورة بطاقة الهوية، صورة شخصية، والإيميل")
    
    user = User(**user_data.dict())
    await db.users.insert_one(user.dict())
    
    return {"message": "تم التسجيل بنجاح", "user_id": user.id, "user_type": user.user_type}

@api_router.post("/login")
async def login_user(login_data: UserLogin):
    user = await db.users.find_one({"phone": login_data.phone})
    if not user:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    
    if user.get("is_banned", False):
        raise HTTPException(status_code=403, detail="الحساب محظور")
    
    return {
        "message": "تم تسجيل الدخول بنجاح",
        "user_id": user["id"],
        "user_type": user["user_type"],
        "full_name": user["full_name"],
        "wallet_balance": user.get("wallet_balance", 0.0)
    }

@api_router.get("/user/{user_id}")
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    
    user["_id"] = str(user["_id"])
    return user

# ==================== Address Routes ====================

@api_router.post("/address")
async def save_address(address_data: Address):
    await db.addresses.insert_one(address_data.dict())
    return {"message": "تم حفظ العنوان بنجاح"}

@api_router.get("/address/{user_id}")
async def get_user_addresses(user_id: str):
    addresses = await db.addresses.find({"user_id": user_id}).to_list(100)
    for addr in addresses:
        addr["_id"] = str(addr["_id"])
    return addresses

# ==================== Product Routes ====================

@api_router.post("/products")
async def create_product(product_data: ProductCreate):
    # Verify merchant
    merchant = await db.users.find_one({"id": product_data.merchant_id, "user_type": "merchant"})
    if not merchant:
        raise HTTPException(status_code=403, detail="فقط التجار يمكنهم إضافة منتجات")
    
    # Validate used electronics
    if product_data.category == "electronics_used" and not product_data.condition_details:
        raise HTTPException(status_code=400, detail="يجب ذكر جميع المعلومات للأجهزة المستخدمة وإلا سيتم حظرك لمدة 12 شهر")
    
    # Validate images and video
    if len(product_data.images) > 10:
        raise HTTPException(status_code=400, detail="الحد الأقصى 10 صور لكل منتج")
    
    product = Product(**product_data.dict())
    await db.products.insert_one(product.dict())
    
    return {"message": "تم إضافة المنتج بنجاح", "product_id": product.id}

@api_router.get("/products")
async def get_products(category: Optional[str] = None, merchant_id: Optional[str] = None):
    query = {"is_active": True}
    if category:
        query["category"] = category
    if merchant_id:
        query["merchant_id"] = merchant_id
    
    products = await db.products.find(query).to_list(1000)
    for product in products:
        product["_id"] = str(product["_id"])
    return products

@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id})
    if not product:
        raise HTTPException(status_code=404, detail="المنتج غير موجود")
    
    product["_id"] = str(product["_id"])
    return product

@api_router.put("/products/{product_id}")
async def update_product(product_id: str, merchant_id: str, product_data: ProductUpdate):
    product = await db.products.find_one({"id": product_id, "merchant_id": merchant_id})
    if not product:
        raise HTTPException(status_code=404, detail="المنتج غير موجود أو ليس لديك صلاحية")
    
    # Build update dict
    update_data = {k: v for k, v in product_data.dict().items() if v is not None}
    if update_data:
        await db.products.update_one({"id": product_id}, {"$set": update_data})
    
    return {"message": "تم تحديث المنتج بنجاح"}

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, merchant_id: str):
    product = await db.products.find_one({"id": product_id, "merchant_id": merchant_id})
    if not product:
        raise HTTPException(status_code=404, detail="المنتج غير موجود أو ليس لديك صلاحية")
    
    await db.products.update_one({"id": product_id}, {"$set": {"is_active": False}})
    return {"message": "تم حذف المنتج بنجاح"}

# ==================== Transaction & Wallet Routes ====================

@api_router.post("/purchase")
async def purchase_product(buyer_id: str, product_id: str):
    # Get product
    product = await db.products.find_one({"id": product_id, "is_active": True})
    if not product:
        raise HTTPException(status_code=404, detail="المنتج غير موجود")
    
    # Get buyer and seller
    buyer = await db.users.find_one({"id": buyer_id})
    seller = await db.users.find_one({"id": product["merchant_id"]})
    
    if not buyer or not seller:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    
    amount = product["price"]
    commission = amount * 0.03  # 3%
    
    # Check buyer balance
    if buyer.get("wallet_balance", 0.0) < amount:
        raise HTTPException(status_code=400, detail="رصيد غير كافي")
    
    # Update balances
    await db.users.update_one(
        {"id": buyer_id},
        {"$inc": {"wallet_balance": -amount}}
    )
    
    await db.users.update_one(
        {"id": seller["id"]},
        {"$inc": {"wallet_balance": amount - commission}}
    )
    
    # Create transaction
    transaction = Transaction(
        from_user_id=buyer_id,
        to_user_id=seller["id"],
        amount=amount,
        commission=commission,
        transaction_type="purchase",
        status="completed",
        product_id=product_id
    )
    
    await db.transactions.insert_one(transaction.dict())
    
    return {
        "message": "تمت عملية الشراء بنجاح",
        "transaction_id": transaction.id,
        "new_balance": buyer.get("wallet_balance", 0.0) - amount
    }

@api_router.post("/wallet/deposit")
async def deposit_to_wallet(user_id: str, amount: float, phone_number: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    
    # Update wallet
    await db.users.update_one(
        {"id": user_id},
        {"$inc": {"wallet_balance": amount}}
    )
    
    # Create transaction
    transaction = Transaction(
        from_user_id="system",
        to_user_id=user_id,
        amount=amount,
        commission=0,
        transaction_type="deposit",
        status="completed"
    )
    
    await db.transactions.insert_one(transaction.dict())
    
    return {"message": "تم إيداع المبلغ بنجاح", "new_balance": user.get("wallet_balance", 0.0) + amount}

@api_router.post("/wallet/withdraw")
async def withdraw_from_wallet(withdrawal_data: WithdrawalRequest):
    user = await db.users.find_one({"id": withdrawal_data.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    
    if user.get("wallet_balance", 0.0) < withdrawal_data.amount:
        raise HTTPException(status_code=400, detail="رصيد غير كافي")
    
    if not withdrawal_data.current_photo:
        raise HTTPException(status_code=400, detail="يجب إرفاق صورة حالية للسحب")
    
    # Update wallet
    await db.users.update_one(
        {"id": withdrawal_data.user_id},
        {"$inc": {"wallet_balance": -withdrawal_data.amount}}
    )
    
    # Create transaction
    transaction = Transaction(
        from_user_id=withdrawal_data.user_id,
        to_user_id="system",
        amount=withdrawal_data.amount,
        commission=0,
        transaction_type="withdrawal",
        status="completed"
    )
    
    await db.transactions.insert_one(transaction.dict())
    
    # Store withdrawal request with photo
    await db.withdrawal_requests.insert_one({
        "transaction_id": transaction.id,
        "user_id": withdrawal_data.user_id,
        "amount": withdrawal_data.amount,
        "phone_number": withdrawal_data.phone_number,
        "current_photo": withdrawal_data.current_photo,
        "created_at": datetime.utcnow(),
        "status": "pending"
    })
    
    return {"message": "تم تقديم طلب السحب بنجاح. سيتم التحويل خلال يوم واحد", "new_balance": user.get("wallet_balance", 0.0) - withdrawal_data.amount}

@api_router.get("/transactions/{user_id}")
async def get_user_transactions(user_id: str):
    transactions = await db.transactions.find(
        {"$or": [{"from_user_id": user_id}, {"to_user_id": user_id}]}
    ).sort("created_at", -1).to_list(1000)
    
    for txn in transactions:
        txn["_id"] = str(txn["_id"])
    
    return transactions

# ==================== Subscription Routes ====================

@api_router.post("/subscription")
async def create_subscription(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    
    # Check balance
    if user.get("wallet_balance", 0.0) < 500:
        raise HTTPException(status_code=400, detail="رصيد غير كافي. الاشتراك الشهري 500 أوقية")
    
    # Deduct from wallet
    await db.users.update_one(
        {"id": user_id},
        {"$inc": {"wallet_balance": -500}}
    )
    
    # Create subscription
    from datetime import timedelta
    end_date = datetime.utcnow() + timedelta(days=30)
    
    subscription = Subscription(
        user_id=user_id,
        end_date=end_date
    )
    
    await db.subscriptions.insert_one(subscription.dict())
    
    return {"message": "تم الاشتراك بنجاح! تستمتع الآن بالخصومات المميزة", "end_date": end_date}

@api_router.get("/subscription/{user_id}")
async def get_user_subscription(user_id: str):
    subscription = await db.subscriptions.find_one(
        {"user_id": user_id, "is_active": True, "end_date": {"$gt": datetime.utcnow()}}
    )
    
    if subscription:
        subscription["_id"] = str(subscription["_id"])
        return {"has_subscription": True, "subscription": subscription}
    
    return {"has_subscription": False}

# ==================== Admin Routes ====================

@api_router.get("/admin/dashboard")
async def get_admin_dashboard():
    # Total users
    total_users = await db.users.count_documents({})
    total_customers = await db.users.count_documents({"user_type": "customer"})
    total_merchants = await db.users.count_documents({"user_type": "merchant"})
    
    # Total products
    total_products = await db.products.count_documents({"is_active": True})
    
    # Total transactions and revenue
    transactions = await db.transactions.find({"transaction_type": "purchase", "status": "completed"}).to_list(10000)
    total_revenue = sum(txn.get("commission", 0) for txn in transactions)
    total_sales = sum(txn.get("amount", 0) for txn in transactions)
    
    # Active subscriptions
    active_subscriptions = await db.subscriptions.count_documents(
        {"is_active": True, "end_date": {"$gt": datetime.utcnow()}}
    )
    
    # Pending withdrawals
    pending_withdrawals = await db.withdrawal_requests.count_documents({"status": "pending"})
    
    return {
        "users": {
            "total": total_users,
            "customers": total_customers,
            "merchants": total_merchants
        },
        "products": {
            "total": total_products
        },
        "financial": {
            "total_revenue": total_revenue,
            "total_sales": total_sales,
            "transactions_count": len(transactions)
        },
        "subscriptions": {
            "active": active_subscriptions
        },
        "withdrawals": {
            "pending": pending_withdrawals
        }
    }

@api_router.get("/admin/users")
async def get_all_users(user_type: Optional[str] = None):
    query = {}
    if user_type:
        query["user_type"] = user_type
    
    users = await db.users.find(query).to_list(1000)
    for user in users:
        user["_id"] = str(user["_id"])
    
    return users

@api_router.post("/admin/users/{user_id}/ban")
async def ban_user(user_id: str, months: int = 12):
    from datetime import timedelta
    ban_until = datetime.utcnow() + timedelta(days=30 * months)
    
    await db.users.update_one(
        {"id": user_id},
        {"$set": {"is_banned": True, "ban_until": ban_until}}
    )
    
    return {"message": f"تم حظر المستخدم لمدة {months} شهر", "ban_until": ban_until}

@api_router.post("/admin/users/{user_id}/unban")
async def unban_user(user_id: str):
    await db.users.update_one(
        {"id": user_id},
        {"$set": {"is_banned": False, "ban_until": None}}
    )
    
    return {"message": "تم رفع الحظر عن المستخدم"}

@api_router.get("/admin/products")
async def get_all_products_admin():
    products = await db.products.find({}).to_list(10000)
    for product in products:
        product["_id"] = str(product["_id"])
    
    return products

@api_router.delete("/admin/products/{product_id}")
async def delete_product_admin(product_id: str):
    await db.products.update_one(
        {"id": product_id},
        {"$set": {"is_active": False}}
    )
    
    return {"message": "تم حذف المنتج بواسطة الإدارة"}

@api_router.get("/admin/transactions")
async def get_all_transactions():
    transactions = await db.transactions.find({}).sort("created_at", -1).to_list(1000)
    for txn in transactions:
        txn["_id"] = str(txn["_id"])
    
    return transactions

@api_router.get("/admin/withdrawals")
async def get_withdrawal_requests(status: Optional[str] = None):
    query = {}
    if status:
        query["status"] = status
    
    withdrawals = await db.withdrawal_requests.find(query).sort("created_at", -1).to_list(1000)
    for w in withdrawals:
        w["_id"] = str(w["_id"])
    
    return withdrawals

@api_router.post("/admin/withdrawals/{withdrawal_id}/approve")
async def approve_withdrawal(withdrawal_id: str):
    await db.withdrawal_requests.update_one(
        {"transaction_id": withdrawal_id},
        {"$set": {"status": "approved"}}
    )
    
    return {"message": "تم الموافقة على طلب السحب"}

@api_router.post("/admin/withdrawals/{withdrawal_id}/reject")
async def reject_withdrawal(withdrawal_id: str):
    # Find withdrawal request
    withdrawal = await db.withdrawal_requests.find_one({"transaction_id": withdrawal_id})
    
    if withdrawal:
        # Refund the amount back to user
        await db.users.update_one(
            {"id": withdrawal["user_id"]},
            {"$inc": {"wallet_balance": withdrawal["amount"]}}
        )
        
        # Update withdrawal status
        await db.withdrawal_requests.update_one(
            {"transaction_id": withdrawal_id},
            {"$set": {"status": "rejected"}}
        )
    
    return {"message": "تم رفض طلب السحب وإعادة المبلغ للمستخدم"}

@api_router.get("/admin/revenue")
async def get_revenue_stats():
    # Get all purchase transactions
    transactions = await db.transactions.find(
        {"transaction_type": "purchase", "status": "completed"}
    ).to_list(10000)
    
    total_commission = sum(txn.get("commission", 0) for txn in transactions)
    
    # Get subscription revenue
    subscriptions = await db.subscriptions.find({}).to_list(10000)
    subscription_revenue = len(subscriptions) * 500
    
    total_revenue = total_commission + subscription_revenue
    
    return {
        "commission_revenue": total_commission,
        "subscription_revenue": subscription_revenue,
        "total_revenue": total_revenue,
        "total_transactions": len(transactions),
        "total_subscriptions": len(subscriptions)
    }

@api_router.post("/admin/users/{user_id}/freeze-funds")
async def freeze_user_funds(user_id: str):
    await db.users.update_one(
        {"id": user_id},
        {"$set": {"funds_frozen": True}}
    )
    
    return {"message": "تم تجميد أموال المستخدم"}

@api_router.post("/admin/users/{user_id}/unfreeze-funds")
async def unfreeze_user_funds(user_id: str):
    await db.users.update_one(
        {"id": user_id},
        {"$set": {"funds_frozen": False}}
    )
    
    return {"message": "تم إلغاء تجميد أموال المستخدم"}

@api_router.post("/admin/create-dummy-users")
async def create_dummy_users():
    # Create 2 dummy users
    dummy_users = [
        {
            "id": str(uuid.uuid4()),
            "phone": "22334455",
            "email": "ahmed@test.com",
            "full_name": "أحمد محمد",
            "user_type": "customer",
            "wallet_balance": 5000.0,
            "is_verified": True,
            "is_banned": False,
            "funds_frozen": False,
            "created_at": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "phone": "33445566",
            "email": "fatima@merchant.com",
            "full_name": "فاطمة علي",
            "user_type": "merchant",
            "wallet_balance": 12000.0,
            "is_verified": True,
            "is_banned": False,
            "funds_frozen": False,
            "created_at": datetime.utcnow()
        }
    ]
    
    await db.users.insert_many(dummy_users)
    
    return {
        "message": "تم إنشاء المستخدمين الوهميين",
        "users": [{"name": u["full_name"], "phone": u["phone"], "type": u["user_type"]} for u in dummy_users]
    }

# Deposit Request Model
class DepositRequest(BaseModel):
    user_id: str
    amount: float
    phone_number: str
    bank_name: str  # مصرفي، سداد، بنكيلي
    status: str = "pending"

@api_router.post("/wallet/deposit-request")
async def create_deposit_request(deposit_data: DepositRequest):
    user = await db.users.find_one({"id": deposit_data.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    
    deposit_request = {
        "id": str(uuid.uuid4()),
        "user_id": deposit_data.user_id,
        "user_name": user.get("full_name"),
        "amount": deposit_data.amount,
        "phone_number": deposit_data.phone_number,
        "bank_name": deposit_data.bank_name,
        "status": "pending",
        "created_at": datetime.utcnow()
    }
    
    await db.deposit_requests.insert_one(deposit_request)
    
    return {
        "message": "تم إرسال طلب الإيداع. سيتم التحقق منه قريباً",
        "request_id": deposit_request["id"]
    }

@api_router.get("/admin/deposit-requests")
async def get_deposit_requests(status: Optional[str] = None):
    query = {}
    if status:
        query["status"] = status
    
    deposits = await db.deposit_requests.find(query).sort("created_at", -1).to_list(1000)
    for d in deposits:
        d["_id"] = str(d["_id"])
    
    return deposits

@api_router.post("/admin/deposit-requests/{request_id}/approve")
async def approve_deposit_request(request_id: str):
    # Find deposit request
    deposit = await db.deposit_requests.find_one({"id": request_id})
    
    if not deposit:
        raise HTTPException(status_code=404, detail="طلب الإيداع غير موجود")
    
    # Add funds to user wallet
    await db.users.update_one(
        {"id": deposit["user_id"]},
        {"$inc": {"wallet_balance": deposit["amount"]}}
    )
    
    # Create transaction
    transaction = Transaction(
        from_user_id="system",
        to_user_id=deposit["user_id"],
        amount=deposit["amount"],
        commission=0,
        transaction_type="deposit",
        status="completed"
    )
    
    await db.transactions.insert_one(transaction.dict())
    
    # Update deposit request status
    await db.deposit_requests.update_one(
        {"id": request_id},
        {"$set": {"status": "approved", "approved_at": datetime.utcnow()}}
    )
    
    return {"message": "تم الموافقة على طلب الإيداع وإضافة المبلغ للمحفظة"}

@api_router.post("/admin/deposit-requests/{request_id}/reject")
async def reject_deposit_request(request_id: str):
    await db.deposit_requests.update_one(
        {"id": request_id},
        {"$set": {"status": "rejected", "rejected_at": datetime.utcnow()}}
    )
    
    return {"message": "تم رفض طلب الإيداع"}

# ==================== Order Routes ====================

@api_router.post("/orders")
async def create_order(order_data: CreateOrder):
    # Verify customer
    customer = await db.users.find_one({"id": order_data.customer_id})
    if not customer:
        raise HTTPException(status_code=404, detail="العميل غير موجود")
    
    # Calculate total
    total_amount = sum(item.price * item.quantity for item in order_data.items)
    
    # Check wallet balance
    if customer.get("wallet_balance", 0.0) < total_amount:
        raise HTTPException(status_code=400, detail="رصيد غير كافي")
    
    # Create order
    order = Order(
        customer_id=order_data.customer_id,
        items=[item.dict() for item in order_data.items],
        total_amount=total_amount,
        status="pending",
        delivery_address=order_data.delivery_address
    )
    
    await db.orders.insert_one(order.dict())
    
    # Deduct from customer wallet
    await db.users.update_one(
        {"id": order_data.customer_id},
        {"$inc": {"wallet_balance": -total_amount}}
    )
    
    # Create transactions for each merchant
    for item in order_data.items:
        item_total = item.price * item.quantity
        commission = item_total * 0.03
        
        # Add to merchant wallet (minus commission)
        await db.users.update_one(
            {"id": item.merchant_id},
            {"$inc": {"wallet_balance": item_total - commission}}
        )
        
        # Create transaction
        transaction = Transaction(
            from_user_id=order_data.customer_id,
            to_user_id=item.merchant_id,
            amount=item_total,
            commission=commission,
            transaction_type="purchase",
            status="completed",
            product_id=item.product_id
        )
        
        await db.transactions.insert_one(transaction.dict())
    
    return {
        "message": "تم إنشاء الطلب بنجاح",
        "order_id": order.id,
        "total_amount": total_amount
    }

@api_router.get("/orders/customer/{customer_id}")
async def get_customer_orders(customer_id: str):
    orders = await db.orders.find({"customer_id": customer_id}).sort("created_at", -1).to_list(1000)
    for order in orders:
        order["_id"] = str(order["_id"])
    return orders

@api_router.get("/orders/merchant/{merchant_id}")
async def get_merchant_orders(merchant_id: str):
    # Get all orders that contain items from this merchant
    orders = await db.orders.find({
        "items.merchant_id": merchant_id
    }).sort("created_at", -1).to_list(1000)
    
    # Filter items to show only those for this merchant
    filtered_orders = []
    for order in orders:
        order["_id"] = str(order["_id"])
        merchant_items = [item for item in order["items"] if item["merchant_id"] == merchant_id]
        order["items"] = merchant_items
        order["merchant_total"] = sum(item["price"] * item["quantity"] for item in merchant_items)
        filtered_orders.append(order)
    
    return filtered_orders

@api_router.get("/orders/{order_id}")
async def get_order(order_id: str):
    order = await db.orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    
    order["_id"] = str(order["_id"])
    return order

@api_router.put("/orders/{order_id}/status")
async def update_order_status(order_id: str, status: str):
    valid_statuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail="حالة غير صالحة")
    
    result = await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": status, "updated_at": datetime.utcnow()}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    
    return {"message": f"تم تحديث حالة الطلب إلى {status}"}

# ==================== Health Check ====================

@api_router.get("/")
async def root():
    return {"message": "مرحباً بك في سلة التجار - سوقك الإلكتروني"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
