import type { Category, CustomGroup, Ingredient, Product } from '@/types'
import { IMG } from './images'

export const categories: Category[] = [
  { id: 'pizza', name: 'Pizza', emoji: '🍕', image: IMG.pizza1 },
  { id: 'burgers', name: 'Burgers', emoji: '🍔', image: IMG.burger1 },
  { id: 'pasta', name: 'Pasta', emoji: '🍝', image: IMG.pasta1 },
  { id: 'sandwiches', name: 'Sandwiches', emoji: '🥪', image: IMG.sandwich1 },
  { id: 'wraps', name: 'Wraps', emoji: '🌯', image: IMG.wrap1 },
  { id: 'sides', name: 'Fries & Sides', emoji: '🍟', image: IMG.fries1 },
  { id: 'beverages', name: 'Beverages', emoji: '🥤', image: IMG.drink1 },
  { id: 'desserts', name: 'Desserts', emoji: '🍰', image: IMG.dessert1 },
  { id: 'combos', name: 'Meal Combos', emoji: '🍱', image: IMG.combo1 },
]

/** Raw ingredient stock. Units: kg / L / pcs */
export const ingredients: Ingredient[] = [
  { id: 'ing-chicken', name: 'Chicken (boneless)', sku: 'MT-001', stock: 42, unit: 'kg', cost: 720, minStock: 15, supplierId: 'sup-1', expiry: '2026-12-22' },
  { id: 'ing-beef', name: 'Beef (mince)', sku: 'MT-002', stock: 28, unit: 'kg', cost: 1450, minStock: 12, supplierId: 'sup-1', expiry: '2026-12-21' },
  { id: 'ing-cheese', name: 'Mozzarella Cheese', sku: 'DR-001', stock: 36, unit: 'kg', cost: 1650, minStock: 14, supplierId: 'sup-2', expiry: '2027-01-18' },
  { id: 'ing-cheddar', name: 'Cheddar Slices', sku: 'DR-002', stock: 420, unit: 'pcs', cost: 38, minStock: 150, supplierId: 'sup-2', expiry: '2027-02-10' },
  { id: 'ing-flour', name: 'Flour (Maida)', sku: 'DG-001', stock: 160, unit: 'kg', cost: 135, minStock: 50, supplierId: 'sup-3', expiry: '2027-04-30' },
  { id: 'ing-tomato', name: 'Tomatoes', sku: 'VG-001', stock: 18, unit: 'kg', cost: 140, minStock: 10, supplierId: 'sup-4', expiry: '2026-12-19' },
  { id: 'ing-lettuce', name: 'Lettuce', sku: 'VG-002', stock: 9, unit: 'kg', cost: 260, minStock: 8, supplierId: 'sup-4', expiry: '2026-12-18' },
  { id: 'ing-pizzasauce', name: 'Pizza Sauce', sku: 'SC-001', stock: 24, unit: 'L', cost: 480, minStock: 8, supplierId: 'sup-3', expiry: '2027-03-05' },
  { id: 'ing-buns', name: 'Burger Buns', sku: 'BK-001', stock: 260, unit: 'pcs', cost: 28, minStock: 100, supplierId: 'sup-5', expiry: '2026-12-20' },
  { id: 'ing-mushroom', name: 'Mushrooms', sku: 'VG-003', stock: 6, unit: 'kg', cost: 620, minStock: 7, supplierId: 'sup-4', expiry: '2026-12-18' },
  { id: 'ing-onion', name: 'Onions', sku: 'VG-004', stock: 45, unit: 'kg', cost: 95, minStock: 15, supplierId: 'sup-4', expiry: '2027-01-10' },
  { id: 'ing-capsicum', name: 'Capsicum', sku: 'VG-005', stock: 14, unit: 'kg', cost: 240, minStock: 6, supplierId: 'sup-4', expiry: '2026-12-21' },
  { id: 'ing-olives', name: 'Black Olives', sku: 'VG-006', stock: 10, unit: 'kg', cost: 980, minStock: 3, supplierId: 'sup-3', expiry: '2027-06-01' },
  { id: 'ing-jalapeno', name: 'Jalapeños', sku: 'VG-007', stock: 8, unit: 'kg', cost: 520, minStock: 3, supplierId: 'sup-4', expiry: '2027-01-30' },
  { id: 'ing-pickles', name: 'Pickles', sku: 'VG-008', stock: 12, unit: 'kg', cost: 380, minStock: 4, supplierId: 'sup-3', expiry: '2027-05-15' },
  { id: 'ing-pepperoni', name: 'Pepperoni', sku: 'MT-003', stock: 14, unit: 'kg', cost: 2100, minStock: 5, supplierId: 'sup-1', expiry: '2027-01-25' },
  { id: 'ing-sausage', name: 'Sausage', sku: 'MT-004', stock: 11, unit: 'kg', cost: 1280, minStock: 5, supplierId: 'sup-1', expiry: '2027-01-12' },
  { id: 'ing-chickpatty', name: 'Chicken Patty', sku: 'PT-001', stock: 220, unit: 'pcs', cost: 95, minStock: 80, supplierId: 'sup-1', expiry: '2027-02-01' },
  { id: 'ing-beefpatty', name: 'Beef Patty', sku: 'PT-002', stock: 190, unit: 'pcs', cost: 140, minStock: 80, supplierId: 'sup-1', expiry: '2027-02-01' },
  { id: 'ing-zingerpatty', name: 'Zinger Fillet', sku: 'PT-003', stock: 160, unit: 'pcs', cost: 115, minStock: 70, supplierId: 'sup-1', expiry: '2027-02-01' },
  { id: 'ing-veggiepatty', name: 'Veggie Patty', sku: 'PT-004', stock: 70, unit: 'pcs', cost: 70, minStock: 40, supplierId: 'sup-5', expiry: '2027-02-01' },
  { id: 'ing-mayo', name: 'Mayonnaise', sku: 'SC-002', stock: 20, unit: 'L', cost: 620, minStock: 6, supplierId: 'sup-3', expiry: '2027-04-01' },
  { id: 'ing-bbq', name: 'BBQ Sauce', sku: 'SC-003', stock: 15, unit: 'L', cost: 760, minStock: 5, supplierId: 'sup-3', expiry: '2027-04-01' },
  { id: 'ing-pasta', name: 'Pasta (dry)', sku: 'DG-002', stock: 55, unit: 'kg', cost: 420, minStock: 20, supplierId: 'sup-3', expiry: '2027-08-01' },
  { id: 'ing-cream', name: 'Fresh Cream', sku: 'DR-003', stock: 18, unit: 'L', cost: 890, minStock: 8, supplierId: 'sup-2', expiry: '2026-12-26' },
  { id: 'ing-potato', name: 'Potatoes', sku: 'VG-009', stock: 70, unit: 'kg', cost: 110, minStock: 25, supplierId: 'sup-4', expiry: '2027-01-08' },
  { id: 'ing-tortilla', name: 'Tortilla Wraps', sku: 'BK-002', stock: 180, unit: 'pcs', cost: 32, minStock: 60, supplierId: 'sup-5', expiry: '2026-12-28' },
  { id: 'ing-bread', name: 'Sandwich Bread', sku: 'BK-003', stock: 90, unit: 'pcs', cost: 22, minStock: 50, supplierId: 'sup-5', expiry: '2026-12-19' },
]

const R = (ingredientId: string, qty: number) => ({ ingredientId, qty })

const noSize = [{ id: 'std', name: 'Standard', delta: 0 }]
const addonsFood = [
  { id: 'cheese', name: 'Extra Cheese', price: 80, recipe: [R('ing-cheese', 0.04)] },
  { id: 'sauce', name: 'Dip Sauce', price: 40, recipe: [R('ing-mayo', 0.03)] },
  { id: 'jalap', name: 'Jalapeños', price: 40, recipe: [R('ing-jalapeno', 0.02)] },
]

const P = (p: Partial<Product> & Pick<Product, 'id' | 'name' | 'categoryId' | 'price' | 'image' | 'description'>): Product => ({
  rating: 4.5,
  reviews: 60,
  available: true,
  bestSeller: false,
  featured: false,
  ingredients: [],
  sizes: noSize,
  addons: addonsFood,
  recipe: [],
  ...p,
})

export const products: Product[] = [
  // Pizza
  P({ id: 'p-custom-pizza', name: 'Build-Your-Own Pizza', categoryId: 'pizza', price: 650, image: IMG.pizza5, rating: 4.9, reviews: 312, featured: true, bestSeller: true, builder: 'pizza', description: 'Design your pizza layer by layer — crust, sauce, cheese, toppings. Half-and-half welcome.', ingredients: ['Fresh dough', 'Your choice of sauce', 'Your cheese', 'Your toppings'] }),
  P({ id: 'p-fajita', name: 'Chicken Fajita Pizza', categoryId: 'pizza', price: 1190, image: IMG.pizza2, rating: 4.8, reviews: 214, bestSeller: true, featured: true, description: 'Spiced fajita chicken, capsicum, onion and mozzarella on a hand-stretched crust.', ingredients: ['Chicken', 'Capsicum', 'Onion', 'Mozzarella', 'Pizza sauce'], sizes: [{ id: 'm', name: 'Medium', delta: 0 }, { id: 'l', name: 'Large', delta: 350 }, { id: 'xl', name: 'Extra Large', delta: 650 }], recipe: [R('ing-flour', 0.28), R('ing-chicken', 0.12), R('ing-cheese', 0.14), R('ing-pizzasauce', 0.08), R('ing-capsicum', 0.04), R('ing-onion', 0.04)] }),
  P({ id: 'p-pepperoni', name: 'Pepperoni Feast', categoryId: 'pizza', price: 1290, image: IMG.pizza4, rating: 4.7, reviews: 168, bestSeller: true, description: 'Loaded with crisp pepperoni and a double layer of molten mozzarella.', ingredients: ['Pepperoni', 'Mozzarella', 'Pizza sauce'], sizes: [{ id: 'm', name: 'Medium', delta: 0 }, { id: 'l', name: 'Large', delta: 350 }, { id: 'xl', name: 'Extra Large', delta: 650 }], recipe: [R('ing-flour', 0.28), R('ing-pepperoni', 0.1), R('ing-cheese', 0.18), R('ing-pizzasauce', 0.08)] }),
  P({ id: 'p-margherita', name: 'Classic Margherita', categoryId: 'pizza', price: 990, image: IMG.pizza3, rating: 4.6, reviews: 131, description: 'San Marzano-style tomato, fresh mozzarella and basil. Simple and perfect.', ingredients: ['Tomato sauce', 'Mozzarella', 'Basil'], sizes: [{ id: 'm', name: 'Medium', delta: 0 }, { id: 'l', name: 'Large', delta: 300 }, { id: 'xl', name: 'Extra Large', delta: 550 }], recipe: [R('ing-flour', 0.28), R('ing-cheese', 0.16), R('ing-pizzasauce', 0.09), R('ing-tomato', 0.05)] }),
  P({ id: 'p-bbq', name: 'BBQ Chicken Tikka Pizza', categoryId: 'pizza', price: 1250, image: IMG.pizza1, rating: 4.8, reviews: 189, featured: true, description: 'Smoky tikka chicken, onion and BBQ drizzle — a Lahore-style favourite.', ingredients: ['Tikka chicken', 'Onion', 'BBQ sauce', 'Mozzarella'], sizes: [{ id: 'm', name: 'Medium', delta: 0 }, { id: 'l', name: 'Large', delta: 350 }, { id: 'xl', name: 'Extra Large', delta: 650 }], recipe: [R('ing-flour', 0.28), R('ing-chicken', 0.14), R('ing-cheese', 0.14), R('ing-bbq', 0.05), R('ing-onion', 0.04)] }),
  // Burgers
  P({ id: 'p-custom-burger', name: 'Build-Your-Own Burger', categoryId: 'burgers', price: 450, image: IMG.burger5, rating: 4.9, reviews: 277, featured: true, bestSeller: true, builder: 'burger', description: 'Stack it your way: bun, patties, cheese, veggies and sauces.', ingredients: ['Your bun', 'Your patty', 'Your toppings'] }),
  P({ id: 'p-zinger', name: 'Crispy Zinger Burger', categoryId: 'burgers', price: 590, image: IMG.burger2, rating: 4.8, reviews: 402, bestSeller: true, featured: true, description: 'Spicy crispy chicken fillet, lettuce, mayo and a toasted sesame bun.', ingredients: ['Zinger fillet', 'Lettuce', 'Mayo', 'Sesame bun'], recipe: [R('ing-buns', 1), R('ing-zingerpatty', 1), R('ing-lettuce', 0.02), R('ing-mayo', 0.02)] }),
  P({ id: 'p-smash', name: 'Double Smash Beef Burger', categoryId: 'burgers', price: 890, image: IMG.burger1, rating: 4.9, reviews: 251, bestSeller: true, description: 'Two smashed beef patties, melted cheddar, pickles and house sauce.', ingredients: ['Beef patty x2', 'Cheddar', 'Pickles', 'House sauce'], recipe: [R('ing-buns', 1), R('ing-beefpatty', 2), R('ing-cheddar', 2), R('ing-pickles', 0.02), R('ing-mayo', 0.02)] }),
  P({ id: 'p-grilled', name: 'Grilled Chicken Burger', categoryId: 'burgers', price: 640, image: IMG.burger3, rating: 4.5, reviews: 98, description: 'Juicy grilled chicken breast, tomato, lettuce and garlic mayo.', ingredients: ['Grilled chicken', 'Tomato', 'Lettuce', 'Garlic mayo'], recipe: [R('ing-buns', 1), R('ing-chickpatty', 1), R('ing-tomato', 0.03), R('ing-lettuce', 0.02), R('ing-mayo', 0.02)] }),
  P({ id: 'p-veggie', name: 'Garden Veggie Burger', categoryId: 'burgers', price: 520, image: IMG.burger4, rating: 4.3, reviews: 54, description: 'Crispy vegetable patty with fresh greens and chipotle mayo.', ingredients: ['Veggie patty', 'Lettuce', 'Tomato', 'Chipotle mayo'], recipe: [R('ing-buns', 1), R('ing-veggiepatty', 1), R('ing-tomato', 0.03), R('ing-lettuce', 0.02)] }),
  // Pasta
  P({ id: 'p-custom-pasta', name: 'Build-Your-Own Pasta', categoryId: 'pasta', price: 550, image: IMG.pasta4, rating: 4.8, reviews: 143, featured: true, builder: 'pasta', description: 'Pick your pasta, sauce, protein and veggies — made fresh to order.', ingredients: ['Your pasta', 'Your sauce', 'Your toppings'] }),
  P({ id: 'p-alfredo', name: 'Creamy Chicken Alfredo', categoryId: 'pasta', price: 920, image: IMG.pasta1, rating: 4.7, reviews: 176, bestSeller: true, description: 'Fettuccine in a velvety parmesan cream sauce with grilled chicken.', ingredients: ['Fettuccine', 'Cream', 'Chicken', 'Parmesan'], recipe: [R('ing-pasta', 0.12), R('ing-cream', 0.1), R('ing-chicken', 0.1), R('ing-cheese', 0.03)] }),
  P({ id: 'p-arrabbiata', name: 'Penne Arrabbiata', categoryId: 'pasta', price: 780, image: IMG.pasta2, rating: 4.4, reviews: 62, description: 'Penne tossed in a fiery tomato and garlic sauce with chilli flakes.', ingredients: ['Penne', 'Tomato', 'Garlic', 'Chilli'], recipe: [R('ing-pasta', 0.12), R('ing-tomato', 0.1), R('ing-pizzasauce', 0.05)] }),
  P({ id: 'p-lasagna', name: 'Beef Lasagna', categoryId: 'pasta', price: 1050, image: IMG.pasta3, rating: 4.8, reviews: 117, description: 'Layered pasta, slow-cooked beef ragù, béchamel and baked cheese.', ingredients: ['Pasta sheets', 'Beef ragù', 'Béchamel', 'Mozzarella'], recipe: [R('ing-pasta', 0.1), R('ing-beef', 0.12), R('ing-cream', 0.06), R('ing-cheese', 0.08)] }),
  // Sandwiches
  P({ id: 'p-club', name: 'Chicken Club Sandwich', categoryId: 'sandwiches', price: 720, image: IMG.sandwich1, rating: 4.6, reviews: 88, bestSeller: true, description: 'Triple-decker toasted bread with grilled chicken, egg, lettuce and tomato.', ingredients: ['Chicken', 'Egg', 'Lettuce', 'Tomato'], recipe: [R('ing-bread', 3), R('ing-chicken', 0.1), R('ing-lettuce', 0.02), R('ing-tomato', 0.03), R('ing-mayo', 0.02)] }),
  P({ id: 'p-philly', name: 'Philly Steak Sandwich', categoryId: 'sandwiches', price: 850, image: IMG.sandwich2, rating: 4.5, reviews: 59, description: 'Thin-sliced beef, sautéed onion and capsicum with melted cheese.', ingredients: ['Beef', 'Onion', 'Capsicum', 'Cheese'], recipe: [R('ing-bread', 2), R('ing-beef', 0.12), R('ing-onion', 0.04), R('ing-capsicum', 0.04), R('ing-cheese', 0.05)] }),
  P({ id: 'p-grilledcheese', name: 'Grilled Cheese Melt', categoryId: 'sandwiches', price: 540, image: IMG.sandwich3, rating: 4.3, reviews: 41, description: 'Golden toasted bread with a gooey three-cheese blend.', ingredients: ['Bread', 'Mozzarella', 'Cheddar'], recipe: [R('ing-bread', 2), R('ing-cheese', 0.06), R('ing-cheddar', 2)] }),
  // Wraps
  P({ id: 'p-zingerwrap', name: 'Zinger Paratha Roll', categoryId: 'wraps', price: 480, image: IMG.wrap1, rating: 4.7, reviews: 235, bestSeller: true, description: 'Crispy zinger strips, onion and mint chutney in a flaky paratha.', ingredients: ['Zinger', 'Onion', 'Mint chutney', 'Paratha'], recipe: [R('ing-tortilla', 1), R('ing-zingerpatty', 1), R('ing-onion', 0.02), R('ing-mayo', 0.02)] }),
  P({ id: 'p-tikkawrap', name: 'Chicken Tikka Wrap', categoryId: 'wraps', price: 520, image: IMG.wrap2, rating: 4.6, reviews: 120, description: 'Charcoal tikka chicken, crunchy salad and garlic mayo in a soft tortilla.', ingredients: ['Tikka chicken', 'Salad', 'Garlic mayo'], recipe: [R('ing-tortilla', 1), R('ing-chicken', 0.1), R('ing-lettuce', 0.02), R('ing-mayo', 0.02)] }),
  P({ id: 'p-falafel', name: 'Falafel Veggie Wrap', categoryId: 'wraps', price: 430, image: IMG.wrap3, rating: 4.2, reviews: 33, description: 'Crisp falafel, hummus, pickles and fresh greens.', ingredients: ['Falafel', 'Hummus', 'Pickles'], recipe: [R('ing-tortilla', 1), R('ing-veggiepatty', 1), R('ing-pickles', 0.02), R('ing-lettuce', 0.02)] }),
  // Sides
  P({ id: 'p-fries', name: 'Masala Fries', categoryId: 'sides', price: 260, image: IMG.fries1, rating: 4.6, reviews: 310, bestSeller: true, description: 'Skin-on fries dusted with our signature masala seasoning.', ingredients: ['Potatoes', 'Masala seasoning'], sizes: [{ id: 'reg', name: 'Regular', delta: 0 }, { id: 'lrg', name: 'Large', delta: 120 }], recipe: [R('ing-potato', 0.25)] }),
  P({ id: 'p-cheesefries', name: 'Loaded Cheese Fries', categoryId: 'sides', price: 450, image: IMG.fries2, rating: 4.7, reviews: 142, description: 'Fries smothered in cheese sauce, jalapeños and crispy chicken bits.', ingredients: ['Potatoes', 'Cheese sauce', 'Jalapeños'], sizes: [{ id: 'reg', name: 'Regular', delta: 0 }, { id: 'lrg', name: 'Large', delta: 150 }], recipe: [R('ing-potato', 0.25), R('ing-cheese', 0.06), R('ing-jalapeno', 0.02)] }),
  P({ id: 'p-wings', name: 'Hot Wings (6 pcs)', categoryId: 'sides', price: 560, image: IMG.fries3, rating: 4.5, reviews: 77, description: 'Crispy chicken wings tossed in a tangy hot glaze.', ingredients: ['Chicken wings', 'Hot glaze'], recipe: [R('ing-chicken', 0.3), R('ing-bbq', 0.03)] }),
  // Beverages (finished goods)
  P({ id: 'p-cola', name: 'Chilled Cola (345ml)', categoryId: 'beverages', price: 120, image: IMG.drink1, rating: 4.4, reviews: 200, description: 'Ice-cold carbonated soft drink.', ingredients: ['Carbonated drink'], sizes: noSize, addons: [], finishedStock: 96, unitCost: 62 }),
  P({ id: 'p-lemonade', name: 'Fresh Mint Margarita', categoryId: 'beverages', price: 280, image: IMG.drink2, rating: 4.8, reviews: 190, bestSeller: true, description: 'Fresh lime, mint and soda — the perfect pairing for spicy food.', ingredients: ['Lime', 'Mint', 'Soda'], sizes: [{ id: 'reg', name: 'Regular', delta: 0 }, { id: 'lrg', name: 'Large', delta: 90 }], addons: [], unitCost: 85 }),
  P({ id: 'p-shake', name: 'Oreo Milkshake', categoryId: 'beverages', price: 390, image: IMG.drink3, rating: 4.7, reviews: 145, description: 'Thick vanilla shake blended with crushed Oreo cookies.', ingredients: ['Milk', 'Ice cream', 'Oreo'], sizes: [{ id: 'reg', name: 'Regular', delta: 0 }, { id: 'lrg', name: 'Large', delta: 120 }], addons: [], unitCost: 140 }),
  P({ id: 'p-water', name: 'Mineral Water (500ml)', categoryId: 'beverages', price: 70, image: IMG.drink4, rating: 4.2, reviews: 30, description: 'Pure bottled mineral water.', ingredients: ['Water'], sizes: noSize, addons: [], finishedStock: 120, unitCost: 32 }),
  // Desserts
  P({ id: 'p-lava', name: 'Chocolate Lava Cake', categoryId: 'desserts', price: 420, image: IMG.dessert1, rating: 4.9, reviews: 160, bestSeller: true, description: 'Warm chocolate cake with a molten centre, served with vanilla ice cream.', ingredients: ['Chocolate', 'Eggs', 'Ice cream'], sizes: noSize, addons: [], finishedStock: 24, unitCost: 150 }),
  P({ id: 'p-donut', name: 'Glazed Donut Box (4)', categoryId: 'desserts', price: 480, image: IMG.dessert2, rating: 4.4, reviews: 49, description: 'Four freshly glazed donuts in assorted flavours.', ingredients: ['Dough', 'Glaze'], sizes: noSize, addons: [], finishedStock: 18, unitCost: 190 }),
  P({ id: 'p-icecream', name: 'Kulfi Sundae', categoryId: 'desserts', price: 350, image: IMG.dessert3, rating: 4.6, reviews: 66, description: 'Traditional pistachio kulfi layered with falooda and rose syrup.', ingredients: ['Kulfi', 'Falooda', 'Rose syrup'], sizes: noSize, addons: [], unitCost: 120 }),
  // Combos
  P({ id: 'p-combo-burger', name: 'Burger Combo', categoryId: 'combos', price: 890, image: IMG.combo1, rating: 4.7, reviews: 220, bestSeller: true, featured: true, description: 'Crispy Zinger Burger + Masala Fries + Chilled Cola.', ingredients: ['Zinger burger', 'Fries', 'Cola'], recipe: [R('ing-buns', 1), R('ing-zingerpatty', 1), R('ing-lettuce', 0.02), R('ing-mayo', 0.02), R('ing-potato', 0.25)], unitCost: 62 }),
  P({ id: 'p-combo-family', name: 'Family Feast', categoryId: 'combos', price: 3290, image: IMG.combo2, rating: 4.8, reviews: 97, bestSeller: true, description: 'Large pizza, 4 zinger burgers, large fries and 4 drinks — feeds 4–5.', ingredients: ['Large pizza', '4 burgers', 'Large fries', '4 drinks'], recipe: [R('ing-flour', 0.3), R('ing-chicken', 0.14), R('ing-cheese', 0.16), R('ing-pizzasauce', 0.08), R('ing-buns', 4), R('ing-zingerpatty', 4), R('ing-potato', 0.5)], unitCost: 248 }),
  P({ id: 'p-combo-pasta', name: 'Pasta & Wings Duo', categoryId: 'combos', price: 1390, image: IMG.combo3, rating: 4.5, reviews: 52, description: 'Creamy chicken alfredo with 6 hot wings and a mint margarita.', ingredients: ['Alfredo pasta', 'Wings', 'Margarita'], recipe: [R('ing-pasta', 0.12), R('ing-cream', 0.1), R('ing-chicken', 0.4)], unitCost: 85 }),
]

/* ------------------------------------------------------------------ */
/* Customization groups — fully editable from /admin/customizations     */
/* ------------------------------------------------------------------ */

const O = (id: string, name: string, price: number, visual: string, recipe: { ingredientId: string; qty: number }[] = []) => ({
  id,
  name,
  price,
  enabled: true,
  inStock: true,
  visual,
  recipe,
})

export const customGroups: CustomGroup[] = [
  /* ---------------- PIZZA ---------------- */
  {
    id: 'pz-size', builder: 'pizza', name: 'Size', type: 'single', required: true, min: 1, max: 1,
    options: [
      O('pz-size-s', 'Small (7")', 0, 'small', [R('ing-flour', 0.16)]),
      O('pz-size-m', 'Medium (10")', 250, 'medium', [R('ing-flour', 0.26)]),
      O('pz-size-l', 'Large (13")', 500, 'large', [R('ing-flour', 0.38)]),
      O('pz-size-xl', 'Extra Large (16")', 800, 'xl', [R('ing-flour', 0.52)]),
    ],
  },
  {
    id: 'pz-crust', builder: 'pizza', name: 'Crust', type: 'single', required: true, min: 1, max: 1,
    options: [
      O('pz-crust-thin', 'Thin', 0, 'thin'),
      O('pz-crust-classic', 'Classic', 0, 'classic'),
      O('pz-crust-thick', 'Thick', 80, 'thick', [R('ing-flour', 0.06)]),
      O('pz-crust-burst', 'Cheese Burst', 250, 'burst', [R('ing-cheese', 0.1)]),
    ],
  },
  {
    id: 'pz-sauce', builder: 'pizza', name: 'Sauce', type: 'single', required: true, min: 1, max: 1,
    options: [
      O('pz-sauce-tomato', 'Tomato', 0, 'tomato', [R('ing-pizzasauce', 0.08)]),
      O('pz-sauce-bbq', 'BBQ', 30, 'bbq', [R('ing-bbq', 0.06)]),
      O('pz-sauce-garlic', 'Garlic', 30, 'garlic', [R('ing-mayo', 0.06)]),
      O('pz-sauce-creamy', 'Creamy', 40, 'creamy', [R('ing-cream', 0.06)]),
    ],
  },
  {
    id: 'pz-cheese', builder: 'pizza', name: 'Cheese', type: 'multiple', required: true, min: 1, max: 3,
    options: [
      O('pz-ch-mozz', 'Mozzarella', 100, 'mozzarella', [R('ing-cheese', 0.1)]),
      O('pz-ch-cheddar', 'Cheddar', 120, 'cheddar', [R('ing-cheddar', 3)]),
      O('pz-ch-extra', 'Extra Cheese', 150, 'extracheese', [R('ing-cheese', 0.12)]),
    ],
  },
  {
    id: 'pz-protein', builder: 'pizza', name: 'Proteins', type: 'multiple', required: false, min: 0, max: 3, halfable: true,
    options: [
      O('pz-pr-chicken', 'Chicken', 200, 'chicken', [R('ing-chicken', 0.1)]),
      O('pz-pr-beef', 'Beef', 250, 'beef', [R('ing-beef', 0.1)]),
      O('pz-pr-pepperoni', 'Pepperoni', 220, 'pepperoni', [R('ing-pepperoni', 0.07)]),
      O('pz-pr-sausage', 'Sausage', 200, 'sausage', [R('ing-sausage', 0.08)]),
    ],
  },
  {
    id: 'pz-veg', builder: 'pizza', name: 'Vegetables', type: 'multiple', required: false, min: 0, max: 5, halfable: true,
    options: [
      O('pz-v-onion', 'Onion', 40, 'onion', [R('ing-onion', 0.03)]),
      O('pz-v-capsicum', 'Capsicum', 40, 'capsicum', [R('ing-capsicum', 0.03)]),
      O('pz-v-olives', 'Olives', 60, 'olives', [R('ing-olives', 0.02)]),
      O('pz-v-mushroom', 'Mushrooms', 70, 'mushroom', [R('ing-mushroom', 0.04)]),
      O('pz-v-jalapeno', 'Jalapeños', 50, 'jalapeno', [R('ing-jalapeno', 0.02)]),
    ],
  },
  {
    id: 'pz-extras', builder: 'pizza', name: 'Extras', type: 'multiple', required: false, min: 0, max: 3,
    options: [
      O('pz-ex-toppings', 'Extra Toppings', 100, 'extratoppings', [R('ing-onion', 0.03), R('ing-capsicum', 0.03)]),
      O('pz-ex-cheese', 'Extra Cheese Layer', 150, 'extracheeselayer', [R('ing-cheese', 0.1)]),
      O('pz-ex-meat', 'Extra Meat', 180, 'extrameat', [R('ing-chicken', 0.08)]),
    ],
  },

  /* ---------------- BURGER ---------------- */
  {
    id: 'bg-bun', builder: 'burger', name: 'Bun', type: 'single', required: true, min: 1, max: 1,
    options: [
      O('bg-bun-classic', 'Classic', 0, 'classic', [R('ing-buns', 1)]),
      O('bg-bun-sesame', 'Sesame', 20, 'sesame', [R('ing-buns', 1)]),
      O('bg-bun-brioche', 'Brioche', 50, 'brioche', [R('ing-buns', 1)]),
    ],
  },
  {
    id: 'bg-patty', builder: 'burger', name: 'Patty', type: 'single', required: true, min: 1, max: 1, scaleBy: 'bg-qty',
    options: [
      O('bg-pt-chicken', 'Chicken', 0, 'chicken', [R('ing-chickpatty', 1)]),
      O('bg-pt-beef', 'Beef', 60, 'beef', [R('ing-beefpatty', 1)]),
      O('bg-pt-zinger', 'Zinger', 40, 'zinger', [R('ing-zingerpatty', 1)]),
      O('bg-pt-veggie', 'Veggie', 0, 'veggie', [R('ing-veggiepatty', 1)]),
    ],
  },
  {
    id: 'bg-qty', builder: 'burger', name: 'Patty Quantity', type: 'single', required: true, min: 1, max: 1,
    options: [
      O('bg-q-single', 'Single', 0, '1'),
      O('bg-q-double', 'Double', 150, '2'),
      O('bg-q-triple', 'Triple', 280, '3'),
    ],
  },
  {
    id: 'bg-cheese', builder: 'burger', name: 'Cheese', type: 'multiple', required: false, min: 0, max: 2,
    options: [
      O('bg-ch-cheddar', 'Cheddar', 60, 'cheddar', [R('ing-cheddar', 1)]),
      O('bg-ch-american', 'American', 50, 'american', [R('ing-cheddar', 1)]),
      O('bg-ch-mozz', 'Mozzarella', 70, 'mozzarella', [R('ing-cheese', 0.03)]),
    ],
  },
  {
    id: 'bg-veg', builder: 'burger', name: 'Vegetables', type: 'multiple', required: false, min: 0, max: 4,
    options: [
      O('bg-v-lettuce', 'Lettuce', 10, 'lettuce', [R('ing-lettuce', 0.02)]),
      O('bg-v-tomato', 'Tomato', 10, 'tomato', [R('ing-tomato', 0.03)]),
      O('bg-v-onion', 'Onion', 10, 'onion', [R('ing-onion', 0.02)]),
      O('bg-v-pickles', 'Pickles', 15, 'pickles', [R('ing-pickles', 0.02)]),
    ],
  },
  {
    id: 'bg-sauce', builder: 'burger', name: 'Sauces', type: 'multiple', required: false, min: 0, max: 2,
    options: [
      O('bg-s-mayo', 'Mayo', 20, 'mayo', [R('ing-mayo', 0.02)]),
      O('bg-s-bbq', 'BBQ', 30, 'bbq', [R('ing-bbq', 0.02)]),
      O('bg-s-garlic', 'Garlic', 25, 'garlic', [R('ing-mayo', 0.02)]),
      O('bg-s-chipotle', 'Chipotle', 35, 'chipotle', [R('ing-mayo', 0.02)]),
    ],
  },
  {
    id: 'bg-extras', builder: 'burger', name: 'Extras', type: 'multiple', required: false, min: 0, max: 3,
    options: [
      O('bg-ex-jalapeno', 'Jalapeños', 30, 'jalapeno', [R('ing-jalapeno', 0.02)]),
      O('bg-ex-cheese', 'Extra Cheese', 60, 'extracheese', [R('ing-cheddar', 1)]),
      { ...O('bg-ex-patty', 'Extra Patty', 150, 'extrapatty'), scalesGroup: 'bg-patty' },
    ],
  },

  /* ---------------- PASTA ---------------- */
  {
    id: 'ps-type', builder: 'pasta', name: 'Pasta Type', type: 'single', required: true, min: 1, max: 1,
    options: [
      O('ps-t-penne', 'Penne', 0, 'penne', [R('ing-pasta', 0.12)]),
      O('ps-t-spaghetti', 'Spaghetti', 0, 'spaghetti', [R('ing-pasta', 0.12)]),
      O('ps-t-fusilli', 'Fusilli', 20, 'fusilli', [R('ing-pasta', 0.12)]),
      O('ps-t-fettuccine', 'Fettuccine', 40, 'fettuccine', [R('ing-pasta', 0.12)]),
    ],
  },
  {
    id: 'ps-sauce', builder: 'pasta', name: 'Sauce', type: 'single', required: true, min: 1, max: 1,
    options: [
      O('ps-s-alfredo', 'Alfredo', 80, 'alfredo', [R('ing-cream', 0.1)]),
      O('ps-s-arrabbiata', 'Arrabbiata', 60, 'arrabbiata', [R('ing-pizzasauce', 0.08)]),
      O('ps-s-pesto', 'Basil Pesto', 110, 'pesto', [R('ing-olives', 0.02)]),
      O('ps-s-creamytomato', 'Creamy Tomato', 90, 'creamytomato', [R('ing-pizzasauce', 0.05), R('ing-cream', 0.04)]),
    ],
  },
  {
    id: 'ps-protein', builder: 'pasta', name: 'Protein', type: 'multiple', required: false, min: 0, max: 2,
    options: [
      O('ps-p-chicken', 'Grilled Chicken', 180, 'chicken', [R('ing-chicken', 0.1)]),
      O('ps-p-beef', 'Beef Strips', 230, 'beef', [R('ing-beef', 0.1)]),
      O('ps-p-sausage', 'Sausage', 190, 'sausage', [R('ing-sausage', 0.08)]),
    ],
  },
  {
    id: 'ps-veg', builder: 'pasta', name: 'Vegetables', type: 'multiple', required: false, min: 0, max: 4,
    options: [
      O('ps-v-mushroom', 'Mushrooms', 70, 'mushroom', [R('ing-mushroom', 0.04)]),
      O('ps-v-capsicum', 'Capsicum', 40, 'capsicum', [R('ing-capsicum', 0.03)]),
      O('ps-v-olives', 'Olives', 60, 'olives', [R('ing-olives', 0.02)]),
      O('ps-v-tomato', 'Cherry Tomato', 50, 'tomato', [R('ing-tomato', 0.04)]),
    ],
  },
  {
    id: 'ps-cheese', builder: 'pasta', name: 'Cheese', type: 'single', required: false, min: 0, max: 1,
    options: [
      O('ps-c-parmesan', 'Parmesan', 90, 'parmesan', [R('ing-cheese', 0.03)]),
      O('ps-c-mozz', 'Mozzarella', 100, 'mozzarella', [R('ing-cheese', 0.05)]),
    ],
  },
  {
    id: 'ps-spice', builder: 'pasta', name: 'Spice Level', type: 'single', required: true, min: 1, max: 1,
    options: [
      O('ps-sp-mild', 'Mild', 0, '0'),
      O('ps-sp-medium', 'Medium', 0, '1'),
      O('ps-sp-hot', 'Hot', 0, '2'),
      O('ps-sp-xhot', 'Extra Hot', 20, '3'),
    ],
  },
  {
    id: 'ps-extras', builder: 'pasta', name: 'Extras', type: 'multiple', required: false, min: 0, max: 3,
    options: [
      O('ps-e-garlicbread', 'Garlic Bread Side', 150, 'garlicbread', [R('ing-bread', 1)]),
      O('ps-e-extrasauce', 'Extra Sauce', 60, 'extrasauce', [R('ing-cream', 0.05)]),
      O('ps-e-herbs', 'Fresh Herbs', 30, 'herbs'),
    ],
  },
]

