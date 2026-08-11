/*
# GadgetStore E-Commerce Schema

## Overview
Creates the full database schema for GadgetStore, an electronics e-commerce platform.
Supports product catalog, user authentication, shopping cart (client-side), order management,
and an admin panel for product/order management.

## New Tables

1. `profiles`
   - Extends Supabase auth.users with customer name and role.
   - `id` (uuid, PK, FK to auth.users)
   - `name` (text, customer display name)
   - `email` (text, customer email)
   - `role` (text, 'customer' or 'admin', default 'customer')
   - `created_at` (timestamptz)

2. `products`
   - The product catalog visible to all visitors.
   - `id` (uuid, PK)
   - `name` (text)
   - `price` (numeric(10,2))
   - `category` (text: Mobiles, Laptops, Headphones, Smartwatches)
   - `image` (text, URL to product image)
   - `description` (text)
   - `stock` (integer, default 0)
   - `created_at` (timestamptz)

3. `orders`
   - Customer orders placed through checkout.
   - `id` (uuid, PK)
   - `user_id` (uuid, FK to auth.users, defaults to auth.uid())
   - `total` (numeric(10,2))
   - `status` (text: placed, confirmed, shipped, delivered, default 'placed')
   - `shipping_address` (text)
   - `shipping_city` (text)
   - `shipping_zip` (text)
   - `created_at` (timestamptz)

4. `order_items`
   - Line items belonging to an order.
   - `id` (uuid, PK)
   - `order_id` (uuid, FK to orders ON DELETE CASCADE)
   - `product_id` (uuid, FK to products)
   - `product_name` (text, snapshot of name at order time)
   - `quantity` (integer)
   - `price` (numeric(10,2), snapshot of unit price at order time)

## Security (RLS)

- `profiles`: Users can read/update their own profile. Admins can read all profiles.
- `products`: Publicly readable by everyone (anon + authenticated). Only admins can create/update/delete.
- `orders`: Users can read/create their own orders. Admins can read all orders and update order status.
- `order_items`: Users can read items in their own orders. Admins can read all order items.

## Notes

- Admin role is determined by a lookup in the `profiles` table (role = 'admin').
- The first registered user can be promoted to admin via SQL or the admin panel bootstrap.
- Product stock is decremented by a trigger when an order is placed (simulating the Salesforce Apex stock-update logic).
*/

-- ============================================================================
-- PROFILES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id OR EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ============================================================================
-- PRODUCTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  category text NOT NULL CHECK (category IN ('Mobiles', 'Laptops', 'Headphones', 'Smartwatches')),
  image text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Everyone can browse the catalog
DROP POLICY IF EXISTS "read_products" ON products;
CREATE POLICY "read_products" ON products FOR SELECT
  TO anon, authenticated USING (true);

-- Only admins can manage products
DROP POLICY IF EXISTS "insert_products_admin" ON products;
CREATE POLICY "insert_products_admin" ON products FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

DROP POLICY IF EXISTS "update_products_admin" ON products;
CREATE POLICY "update_products_admin" ON products FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

DROP POLICY IF EXISTS "delete_products_admin" ON products;
CREATE POLICY "delete_products_admin" ON products FOR DELETE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

-- ============================================================================
-- ORDERS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  total numeric(10,2) NOT NULL CHECK (total >= 0),
  status text NOT NULL DEFAULT 'placed' CHECK (status IN ('placed', 'confirmed', 'shipped', 'delivered')),
  shipping_address text NOT NULL DEFAULT '',
  shipping_city text NOT NULL DEFAULT '',
  shipping_zip text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Users see their own orders; admins see all
DROP POLICY IF EXISTS "select_orders" ON orders;
CREATE POLICY "select_orders" ON orders FOR SELECT
  TO authenticated USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

-- Users create their own orders
DROP POLICY IF EXISTS "insert_orders" ON orders;
CREATE POLICY "insert_orders" ON orders FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Admins can update order status
DROP POLICY IF EXISTS "update_orders_admin" ON orders;
CREATE POLICY "update_orders_admin" ON orders FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

-- ============================================================================
-- ORDER_ITEMS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name text NOT NULL DEFAULT '',
  quantity integer NOT NULL CHECK (quantity > 0),
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Users see items in their own orders; admins see all
DROP POLICY IF EXISTS "select_order_items" ON order_items;
CREATE POLICY "select_order_items" ON order_items FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Users can insert items into their own orders
DROP POLICY IF EXISTS "insert_order_items" ON order_items;
CREATE POLICY "insert_order_items" ON order_items FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_id AND orders.user_id = auth.uid())
  );

-- ============================================================================
-- STOCK DECREMENT TRIGGER (simulates Salesforce Apex: UpdateStock trigger)
-- ============================================================================
CREATE OR REPLACE FUNCTION decrement_stock()
RETURNS trigger AS $$
BEGIN
  UPDATE products
  SET stock = stock - NEW.quantity
  WHERE id = NEW.product_id AND stock >= NEW.quantity;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient stock for product %', NEW.product_name;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_decrement_stock ON order_items;
CREATE TRIGGER trg_decrement_stock
  AFTER INSERT ON order_items
  FOR EACH ROW EXECUTE FUNCTION decrement_stock();

-- ============================================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, email, name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'name', ''));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();