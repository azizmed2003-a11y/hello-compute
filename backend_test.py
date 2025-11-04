#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for PM Marketplace
Tests all backend APIs according to the Arabic requirements
"""

import requests
import json
import base64
from datetime import datetime
import uuid

# Backend URL from environment
BACKEND_URL = "https://pm-app-platform.preview.emergentagent.com/api"

class PMMarketplaceAPITester:
    def __init__(self):
        self.session = requests.Session()
        self.customer_data = {}
        self.merchant_data = {}
        self.product_data = {}
        self.test_results = []
        
    def log_test(self, test_name, success, details=""):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"   Details: {details}")
        self.test_results.append({
            "test": test_name,
            "success": success,
            "details": details
        })
        
    def create_dummy_base64_image(self):
        """Create a small dummy base64 image for testing"""
        # Simple 1x1 pixel PNG in base64
        return "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
    
    def test_user_registration(self):
        """Test user registration for both customer and merchant"""
        print("\n=== Testing User Registration ===")
        
        # Test customer registration
        customer_phone = f"77{uuid.uuid4().hex[:6]}"
        customer_data = {
            "phone": customer_phone,
            "email": "customer@test.com",
            "full_name": "أحمد محمد العميل",
            "user_type": "customer"
        }
        
        try:
            response = self.session.post(f"{BACKEND_URL}/register", json=customer_data)
            if response.status_code == 200:
                result = response.json()
                self.customer_data = {
                    "user_id": result["user_id"],
                    "phone": customer_phone,
                    "user_type": "customer"
                }
                self.log_test("Customer Registration", True, f"User ID: {result['user_id']}")
            else:
                self.log_test("Customer Registration", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Customer Registration", False, f"Exception: {str(e)}")
        
        # Test merchant registration
        merchant_phone = f"77{uuid.uuid4().hex[:6]}"
        merchant_data = {
            "phone": merchant_phone,
            "email": "merchant@test.com", 
            "full_name": "محمد أحمد التاجر",
            "user_type": "merchant",
            "id_card_image": self.create_dummy_base64_image(),
            "profile_image": self.create_dummy_base64_image()
        }
        
        try:
            response = self.session.post(f"{BACKEND_URL}/register", json=merchant_data)
            if response.status_code == 200:
                result = response.json()
                self.merchant_data = {
                    "user_id": result["user_id"],
                    "phone": merchant_phone,
                    "user_type": "merchant"
                }
                self.log_test("Merchant Registration", True, f"User ID: {result['user_id']}")
            else:
                self.log_test("Merchant Registration", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Merchant Registration", False, f"Exception: {str(e)}")
            
        # Test duplicate registration
        try:
            response = self.session.post(f"{BACKEND_URL}/register", json=customer_data)
            if response.status_code == 400:
                self.log_test("Duplicate Registration Prevention", True, "Correctly rejected duplicate phone")
            else:
                self.log_test("Duplicate Registration Prevention", False, f"Should have rejected duplicate, got: {response.status_code}")
        except Exception as e:
            self.log_test("Duplicate Registration Prevention", False, f"Exception: {str(e)}")
    
    def test_user_login(self):
        """Test user login functionality"""
        print("\n=== Testing User Login ===")
        
        if not self.customer_data or not self.merchant_data:
            self.log_test("Login Test", False, "No registered users to test login")
            return
            
        # Test customer login
        try:
            login_data = {"phone": self.customer_data["phone"]}
            response = self.session.post(f"{BACKEND_URL}/login", json=login_data)
            if response.status_code == 200:
                result = response.json()
                self.log_test("Customer Login", True, f"Welcome: {result.get('full_name')}")
            else:
                self.log_test("Customer Login", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Customer Login", False, f"Exception: {str(e)}")
            
        # Test merchant login
        try:
            login_data = {"phone": self.merchant_data["phone"]}
            response = self.session.post(f"{BACKEND_URL}/login", json=login_data)
            if response.status_code == 200:
                result = response.json()
                self.log_test("Merchant Login", True, f"Welcome: {result.get('full_name')}")
            else:
                self.log_test("Merchant Login", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Merchant Login", False, f"Exception: {str(e)}")
            
        # Test invalid login
        try:
            login_data = {"phone": "99999999"}
            response = self.session.post(f"{BACKEND_URL}/login", json=login_data)
            if response.status_code == 404:
                self.log_test("Invalid Login Prevention", True, "Correctly rejected invalid phone")
            else:
                self.log_test("Invalid Login Prevention", False, f"Should have rejected invalid phone, got: {response.status_code}")
        except Exception as e:
            self.log_test("Invalid Login Prevention", False, f"Exception: {str(e)}")
    
    def test_get_user_data(self):
        """Test getting user data"""
        print("\n=== Testing Get User Data ===")
        
        if not self.customer_data:
            self.log_test("Get User Data", False, "No customer data available")
            return
            
        try:
            response = self.session.get(f"{BACKEND_URL}/user/{self.customer_data['user_id']}")
            if response.status_code == 200:
                user_data = response.json()
                self.log_test("Get User Data", True, f"Retrieved user: {user_data.get('full_name')}")
            else:
                self.log_test("Get User Data", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Get User Data", False, f"Exception: {str(e)}")
    
    def test_product_management(self):
        """Test product CRUD operations"""
        print("\n=== Testing Product Management ===")
        
        if not self.merchant_data:
            self.log_test("Product Management", False, "No merchant data available")
            return
            
        # Test adding products in different categories
        categories = ["food", "electronics_new", "electronics_used", "home"]
        
        for category in categories:
            product_data = {
                "merchant_id": self.merchant_data["user_id"],
                "title": f"منتج تجريبي - {category}",
                "description": f"وصف المنتج في فئة {category}",
                "category": category,
                "price": 150.0,
                "images": [self.create_dummy_base64_image()],
                "country_of_origin": "موريتانيا"
            }
            
            # Add condition details for used electronics
            if category == "electronics_used":
                product_data["condition_details"] = "حالة ممتازة، استخدام خفيف، جميع الملحقات متوفرة"
            
            try:
                response = self.session.post(f"{BACKEND_URL}/products", json=product_data)
                if response.status_code == 200:
                    result = response.json()
                    if category == "food":  # Store first product for later tests
                        self.product_data = {
                            "product_id": result["product_id"],
                            "price": product_data["price"],
                            "merchant_id": self.merchant_data["user_id"]
                        }
                    self.log_test(f"Add Product ({category})", True, f"Product ID: {result['product_id']}")
                else:
                    self.log_test(f"Add Product ({category})", False, f"Status: {response.status_code}, Response: {response.text}")
            except Exception as e:
                self.log_test(f"Add Product ({category})", False, f"Exception: {str(e)}")
        
        # Test customer trying to add product (should fail)
        try:
            invalid_product = {
                "merchant_id": self.customer_data["user_id"],
                "title": "منتج غير مسموح",
                "description": "العميل لا يستطيع إضافة منتجات",
                "category": "food",
                "price": 100.0
            }
            response = self.session.post(f"{BACKEND_URL}/products", json=invalid_product)
            if response.status_code == 403:
                self.log_test("Customer Product Addition Prevention", True, "Correctly prevented customer from adding products")
            else:
                self.log_test("Customer Product Addition Prevention", False, f"Should have prevented customer, got: {response.status_code}")
        except Exception as e:
            self.log_test("Customer Product Addition Prevention", False, f"Exception: {str(e)}")
    
    def test_get_products(self):
        """Test getting products with filtering"""
        print("\n=== Testing Get Products ===")
        
        # Test getting all products
        try:
            response = self.session.get(f"{BACKEND_URL}/products")
            if response.status_code == 200:
                products = response.json()
                self.log_test("Get All Products", True, f"Retrieved {len(products)} products")
            else:
                self.log_test("Get All Products", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Get All Products", False, f"Exception: {str(e)}")
        
        # Test filtering by category
        try:
            response = self.session.get(f"{BACKEND_URL}/products?category=food")
            if response.status_code == 200:
                products = response.json()
                self.log_test("Filter Products by Category", True, f"Retrieved {len(products)} food products")
            else:
                self.log_test("Filter Products by Category", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Filter Products by Category", False, f"Exception: {str(e)}")
        
        # Test getting specific product
        if self.product_data:
            try:
                response = self.session.get(f"{BACKEND_URL}/products/{self.product_data['product_id']}")
                if response.status_code == 200:
                    product = response.json()
                    self.log_test("Get Specific Product", True, f"Retrieved: {product.get('title')}")
                else:
                    self.log_test("Get Specific Product", False, f"Status: {response.status_code}, Response: {response.text}")
            except Exception as e:
                self.log_test("Get Specific Product", False, f"Exception: {str(e)}")
    
    def test_address_management(self):
        """Test address saving and retrieval"""
        print("\n=== Testing Address Management ===")
        
        if not self.customer_data:
            self.log_test("Address Management", False, "No customer data available")
            return
            
        # Test saving address
        address_data = {
            "user_id": self.customer_data["user_id"],
            "address_text": "شارع الاستقلال، نواكشوط، موريتانيا",
            "latitude": 18.0735,
            "longitude": -15.9582,
            "address_type": "home"
        }
        
        try:
            response = self.session.post(f"{BACKEND_URL}/address", json=address_data)
            if response.status_code == 200:
                self.log_test("Save Address", True, "Address saved successfully")
            else:
                self.log_test("Save Address", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Save Address", False, f"Exception: {str(e)}")
        
        # Test getting user addresses
        try:
            response = self.session.get(f"{BACKEND_URL}/address/{self.customer_data['user_id']}")
            if response.status_code == 200:
                addresses = response.json()
                self.log_test("Get User Addresses", True, f"Retrieved {len(addresses)} addresses")
            else:
                self.log_test("Get User Addresses", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Get User Addresses", False, f"Exception: {str(e)}")
    
    def test_wallet_operations(self):
        """Test wallet deposit and withdrawal"""
        print("\n=== Testing Wallet Operations ===")
        
        if not self.customer_data:
            self.log_test("Wallet Operations", False, "No customer data available")
            return
            
        # Test deposit
        deposit_amount = 1000.0
        try:
            deposit_data = {
                "user_id": self.customer_data["user_id"],
                "amount": deposit_amount,
                "phone_number": self.customer_data["phone"]
            }
            response = self.session.post(f"{BACKEND_URL}/wallet/deposit", params=deposit_data)
            if response.status_code == 200:
                result = response.json()
                self.log_test("Wallet Deposit", True, f"New balance: {result.get('new_balance')}")
            else:
                self.log_test("Wallet Deposit", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Wallet Deposit", False, f"Exception: {str(e)}")
        
        # Test merchant deposit (for withdrawal test later)
        if self.merchant_data:
            try:
                deposit_data = {
                    "user_id": self.merchant_data["user_id"],
                    "amount": 500.0,
                    "phone_number": self.merchant_data["phone"]
                }
                response = self.session.post(f"{BACKEND_URL}/wallet/deposit", params=deposit_data)
                if response.status_code == 200:
                    self.log_test("Merchant Wallet Deposit", True, "Merchant wallet funded for tests")
                else:
                    self.log_test("Merchant Wallet Deposit", False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("Merchant Wallet Deposit", False, f"Exception: {str(e)}")
    
    def test_purchase_flow(self):
        """Test product purchase with commission"""
        print("\n=== Testing Purchase Flow ===")
        
        if not self.customer_data or not self.product_data:
            self.log_test("Purchase Flow", False, "Missing customer or product data")
            return
            
        try:
            purchase_data = {
                "buyer_id": self.customer_data["user_id"],
                "product_id": self.product_data["product_id"]
            }
            response = self.session.post(f"{BACKEND_URL}/purchase", params=purchase_data)
            if response.status_code == 200:
                result = response.json()
                self.log_test("Product Purchase", True, f"Transaction ID: {result.get('transaction_id')}")
            else:
                self.log_test("Product Purchase", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Product Purchase", False, f"Exception: {str(e)}")
        
        # Test purchase with insufficient funds
        try:
            # Try to purchase again (should fail due to insufficient funds)
            response = self.session.post(f"{BACKEND_URL}/purchase", params=purchase_data)
            if response.status_code == 400:
                self.log_test("Insufficient Funds Prevention", True, "Correctly prevented purchase with insufficient funds")
            else:
                self.log_test("Insufficient Funds Prevention", False, f"Should have prevented purchase, got: {response.status_code}")
        except Exception as e:
            self.log_test("Insufficient Funds Prevention", False, f"Exception: {str(e)}")
    
    def test_transaction_history(self):
        """Test getting transaction history"""
        print("\n=== Testing Transaction History ===")
        
        if not self.customer_data:
            self.log_test("Transaction History", False, "No customer data available")
            return
            
        try:
            response = self.session.get(f"{BACKEND_URL}/transactions/{self.customer_data['user_id']}")
            if response.status_code == 200:
                transactions = response.json()
                self.log_test("Get Transaction History", True, f"Retrieved {len(transactions)} transactions")
            else:
                self.log_test("Get Transaction History", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Get Transaction History", False, f"Exception: {str(e)}")
    
    def test_withdrawal(self):
        """Test wallet withdrawal"""
        print("\n=== Testing Wallet Withdrawal ===")
        
        if not self.merchant_data:
            self.log_test("Wallet Withdrawal", False, "No merchant data available")
            return
            
        try:
            withdrawal_data = {
                "user_id": self.merchant_data["user_id"],
                "amount": 100.0,
                "current_photo": self.create_dummy_base64_image(),
                "phone_number": self.merchant_data["phone"]
            }
            response = self.session.post(f"{BACKEND_URL}/wallet/withdraw", json=withdrawal_data)
            if response.status_code == 200:
                result = response.json()
                self.log_test("Wallet Withdrawal", True, f"Withdrawal request submitted")
            else:
                self.log_test("Wallet Withdrawal", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Wallet Withdrawal", False, f"Exception: {str(e)}")
    
    def test_subscription(self):
        """Test premium subscription"""
        print("\n=== Testing Premium Subscription ===")
        
        if not self.customer_data:
            self.log_test("Premium Subscription", False, "No customer data available")
            return
            
        # First deposit enough for subscription
        try:
            deposit_data = {
                "user_id": self.customer_data["user_id"],
                "amount": 600.0,
                "phone_number": self.customer_data["phone"]
            }
            self.session.post(f"{BACKEND_URL}/wallet/deposit", params=deposit_data)
        except:
            pass
        
        # Test creating subscription
        try:
            subscription_data = {"user_id": self.customer_data["user_id"]}
            response = self.session.post(f"{BACKEND_URL}/subscription", params=subscription_data)
            if response.status_code == 200:
                result = response.json()
                self.log_test("Create Premium Subscription", True, f"Subscription active until: {result.get('end_date')}")
            else:
                self.log_test("Create Premium Subscription", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Create Premium Subscription", False, f"Exception: {str(e)}")
        
        # Test checking subscription status
        try:
            response = self.session.get(f"{BACKEND_URL}/subscription/{self.customer_data['user_id']}")
            if response.status_code == 200:
                result = response.json()
                has_subscription = result.get("has_subscription", False)
                self.log_test("Check Subscription Status", True, f"Has subscription: {has_subscription}")
            else:
                self.log_test("Check Subscription Status", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Check Subscription Status", False, f"Exception: {str(e)}")
    
    def test_product_deletion(self):
        """Test product deletion"""
        print("\n=== Testing Product Deletion ===")
        
        if not self.product_data or not self.merchant_data:
            self.log_test("Product Deletion", False, "Missing product or merchant data")
            return
            
        try:
            delete_data = {"merchant_id": self.merchant_data["user_id"]}
            response = self.session.delete(f"{BACKEND_URL}/products/{self.product_data['product_id']}", params=delete_data)
            if response.status_code == 200:
                self.log_test("Product Deletion", True, "Product deleted successfully")
            else:
                self.log_test("Product Deletion", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Product Deletion", False, f"Exception: {str(e)}")
    
    def test_health_check(self):
        """Test API health check"""
        print("\n=== Testing API Health Check ===")
        
        try:
            response = self.session.get(f"{BACKEND_URL}/")
            if response.status_code == 200:
                result = response.json()
                self.log_test("API Health Check", True, f"Message: {result.get('message')}")
            else:
                self.log_test("API Health Check", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("API Health Check", False, f"Exception: {str(e)}")
    
    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting PM Marketplace API Testing...")
        print(f"Backend URL: {BACKEND_URL}")
        
        # Test sequence following the Arabic requirements
        self.test_health_check()
        self.test_user_registration()
        self.test_user_login()
        self.test_get_user_data()
        self.test_address_management()
        self.test_product_management()
        self.test_get_products()
        self.test_wallet_operations()
        self.test_purchase_flow()
        self.test_transaction_history()
        self.test_withdrawal()
        self.test_subscription()
        self.test_product_deletion()
        
        # Summary
        print("\n" + "="*50)
        print("📊 TEST SUMMARY")
        print("="*50)
        
        passed = sum(1 for result in self.test_results if result["success"])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        
        print("\n❌ FAILED TESTS:")
        for result in self.test_results:
            if not result["success"]:
                print(f"  - {result['test']}: {result['details']}")
        
        return passed == total

if __name__ == "__main__":
    tester = PMMarketplaceAPITester()
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 All tests passed! Backend APIs are working correctly.")
    else:
        print("\n⚠️  Some tests failed. Check the details above.")