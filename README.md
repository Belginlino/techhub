# TechHub E-Commerce Web Application

**TechHub** is a complete, premium, production-ready e-commerce platform built using React 19, Vite, Redux Toolkit, Tailwind CSS v4, and Firebase client SDK. The platform replicates a premium shopping workflow inspired by Amazon, Flipkart, and the Apple Store.

---

## 🚀 Key Features

1. **Storefront & Navigation**
   - Sticky responsive header navbar with category lists, user session status, dark/light mode toggle, wishlist, and cart badges.
   - Advanced debounced search bar with live auto-suggestions and recent search histories.
   - Dynamic Hero Slideshow banner showcasing deals and new releases.
   - Trust Badges section for fast shipping, warranties, returns, and payments.

2. **Catalog Browsing & Filtration**
   - Multi-criteria sidebar filters: filter by category, brand lists, pricing ranges (computed dynamically based on products), and specific hardware specifications (RAM, Storage, OS, Processors, Screen Size).
   - Multi-option sorting rules: sort items by popularity, newest, price ascending/descending, and ratings.

3. **Detailed Product Page**
   - Image gallery with thumbnail selectors and hover-magnifying zoom.
   - Specifications tables, highlight lists, warranty policies, and stock indicators.
   - Customer ratings distribution summary.
   - Interactive Reviews section: write/edit/delete comments, rate products (1-5 stars), and like reviews.
   - Dynamic "Related Products" recommendation shelf.

4. **Shopping Cart & Checkout**
   - Cart quantity updates, removals, and a "Save for Later" storage shelf.
   - Discount coupon application checking limits against active promotional vouchers.
   - Automatic GST (18%) taxation and shipping adjustments.
   - Delivery Address selection (address book) with on-the-fly address additions.
   - Mock credit card/debit card and UPI payment portal forms.
   - Strict transaction handling: places orders, decrements inventory stock, and handles cancellations.

5. **Customer & Administrative Control Panels**
   - **Customer Account**: Profile avatar setup, saved addresses manager, and past purchases logs with progress tracking nodes (Placed -> Confirmed -> Shipped -> Delivered).
   - **Admin Panel**: Role-protected control panel with stats overview (total revenue, product counts, registered users, category sales chart), product catalog CRUD creator, order managers, coupon code managers, and review moderation flags.

---

## 🛠️ Tech Stack

- **Frontend Core**: React 19, Vite, TypeScript
- **Routing**: React Router DOM v7
- **State Management**: Redux Toolkit, React Redux
- **Styling & Transitions**: Tailwind CSS v4, Framer Motion
- **Database & Services**: Firebase SDK (Authentication, Firestore, Storage)
- **Notifications**: React Hot Toast
- **Icons**: React Icons (Fi icons)

---

## 📂 Folder Structure

```text
src/
  assets/         # Static logos and image assets
  components/     # Layout wrappers (Header, Footer)
  context/        # ThemeContext (Dark/Light mode switcher)
  firebase/       # Client Firebase SDK initialization
  hooks/          # Custom hooks (useDebounce)
  layouts/        # Routing layout templates (MainLayout, AdminLayout)
  pages/          # Primary views (Home, ProductDetails, Cart, Checkout, Search)
    account/      # Customer Dashboard and Orders List
    admin/        # Administrative Dashboards, Products CRUD, Orders tracker, Vouchers, Reviews
    static/       # About, Contact, FAQs, Privacy Policies
  redux/          # Redux Store combining slices (auth, cart, wishlist, orders, products)
  services/       # Database transactions wrapper and Auth routines
  styles/         # Base Tailwind CSS directives
  utils/          # Firestore database seeding routines
```

---

## 💻 Running the Application Locally

### 1. Configure Firebase Credentials
Create a `.env.local` file in the root of the workspace and input your Firebase configuration details:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

### 2. Install Dependencies & Build
Install packages and start the Vite local development server:

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev

# Compile production bundle
npm run build
```

---

## 💾 Database Seeding

On first-time run, the products listing in the database will be empty.
1. Start the application and visit the Home Page (`http://localhost:5173`).
2. An alert banner will display indicating that the Firestore Database is empty.
3. Click the **"Seed Database"** button to automatically populate Firestore with over 15 tech products, categories, coupons, and mock reviews.

---

## 🔑 Administrative Access

To test the Admin features, sign in using the following developer credentials. 

- **Email**: `belginlino485@gmail.com`
- **Password**: `Admin123`

*Note: The platform is configured to detect this email on login/registration and automatically seed the `admin` role in your Firestore `/users` document.*
