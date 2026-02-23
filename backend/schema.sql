-- ============================================================
--  NutriBot Database Schema
--  Run this entire file in phpMyAdmin → SQL tab (once only)
-- ============================================================

CREATE DATABASE IF NOT EXISTS nutribot
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE nutribot;

-- ── USERS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(120)  NOT NULL,
  email         VARCHAR(180)  NOT NULL UNIQUE,
  password      VARCHAR(255)  NOT NULL,
  -- profile fields (nullable until user fills them in)
  age           TINYINT       UNSIGNED NULL,
  weight        DECIMAL(5,1)  NULL,          -- kg
  height        DECIMAL(5,1)  NULL,          -- cm
  gender        ENUM('male','female') NULL,
  activity_level ENUM('sedentary','light','moderate','active','very_active') NULL,
  goal_weight   DECIMAL(5,1)  NULL,
  goal_type     ENUM('lose','maintain','gain') NULL,
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── MEALS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS meals (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(200)  NOT NULL,
  name_ar       VARCHAR(200)  NULL,
  category      ENUM('breakfast','lunch','dinner','snack','any') DEFAULT 'any',
  calories      SMALLINT      NOT NULL,
  protein       DECIMAL(5,1)  NULL,   -- grams
  carbs         DECIMAL(5,1)  NULL,
  fat           DECIMAL(5,1)  NULL,
  fiber         DECIMAL(5,1)  NULL,
  ingredients   TEXT          NULL,   -- JSON array stored as text
  preparation   TEXT          NULL,
  tags          VARCHAR(500)  NULL,   -- comma-separated
  image_url     VARCHAR(500)  NULL,
  is_active     TINYINT(1)    DEFAULT 1,
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── CHAT HISTORY ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS chat_history (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT           NOT NULL,
  role       ENUM('user','assistant') NOT NULL,
  content    TEXT          NOT NULL,
  created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB;

-- ============================================================
--  60 SAMPLE MEALS  (run once — safe to skip if already seeded)
-- ============================================================
INSERT IGNORE INTO meals (name, category, calories, protein, carbs, fat, fiber, ingredients, tags) VALUES

-- BREAKFASTS (15)
('Oatmeal with Berries','breakfast',320,10,58,6,8,'["oats","milk","blueberries","honey"]','high-fiber,heart-healthy'),
('Greek Yogurt Parfait','breakfast',280,18,35,5,3,'["greek yogurt","granola","strawberries","honey"]','high-protein,quick'),
('Scrambled Eggs & Toast','breakfast',340,20,28,14,2,'["eggs","whole wheat bread","butter","salt"]','high-protein'),
('Avocado Toast with Egg','breakfast',380,16,32,22,7,'["avocado","whole wheat bread","egg","lemon","chili flakes"]','healthy-fats,trendy'),
('Banana Protein Smoothie','breakfast',310,25,42,4,4,'["banana","protein powder","almond milk","peanut butter"]','high-protein,quick'),
('Whole Grain Pancakes','breakfast',360,12,60,8,5,'["whole wheat flour","eggs","milk","maple syrup"]','weekend'),
('Veggie Omelette','breakfast',290,20,8,18,3,'["eggs","bell pepper","spinach","mushrooms","cheese"]','low-carb,high-protein'),
('Chia Seed Pudding','breakfast',240,8,30,10,12,'["chia seeds","almond milk","vanilla","berries"]','high-fiber,vegan'),
('Cottage Cheese Bowl','breakfast',250,22,20,5,2,'["cottage cheese","pineapple","walnuts"]','high-protein,low-fat'),
('Baked Oats','breakfast',330,12,52,7,6,'["oats","egg","banana","almond milk","cinnamon"]','meal-prep'),
('Smoked Salmon Bagel','breakfast',420,24,45,14,2,'["whole grain bagel","cream cheese","smoked salmon","cucumber"]','omega-3'),
('Quinoa Breakfast Bowl','breakfast',310,12,48,8,5,'["quinoa","almond milk","apple","cinnamon","almonds"]','gluten-free,vegan'),
('Peanut Butter Banana Toast','breakfast',350,12,45,14,5,'["whole wheat bread","peanut butter","banana","honey"]','quick,kids-friendly'),
('Egg Muffins','breakfast',200,16,4,13,1,'["eggs","cheese","turkey","spinach"]','meal-prep,low-carb'),
('Acai Bowl','breakfast',380,8,65,10,9,'["acai","banana","granola","coconut flakes","honey"]','antioxidant'),

-- LUNCHES (20)
('Grilled Chicken Salad','lunch',380,40,15,16,5,'["chicken breast","mixed greens","tomato","cucumber","olive oil"]','high-protein,low-carb'),
('Quinoa & Chickpea Bowl','lunch',420,18,58,12,10,'["quinoa","chickpeas","roasted veggies","tahini"]','vegan,high-fiber'),
('Turkey Wrap','lunch',400,28,42,12,4,'["whole wheat tortilla","turkey","lettuce","tomato","mustard"]','quick,high-protein'),
('Lentil Soup','lunch',280,16,42,4,14,'["lentils","carrot","celery","cumin","lemon"]','vegan,high-fiber,cheap'),
('Salmon Poke Bowl','lunch',490,32,52,14,4,'["salmon","brown rice","avocado","edamame","soy sauce"]','omega-3,trendy'),
('Tuna Salad Sandwich','lunch',370,30,35,10,3,'["tuna","whole wheat bread","mayo","celery","lettuce"]','high-protein,quick'),
('Vegetable Stir Fry with Rice','lunch',360,10,60,8,6,'["brown rice","broccoli","bell pepper","soy sauce","ginger"]','vegan'),
('Greek Salad with Feta','lunch',320,10,20,22,4,'["cucumber","tomato","olives","feta","olive oil","oregano"]','low-carb,mediterranean'),
('Bean Burrito Bowl','lunch',450,18,65,10,12,'["black beans","brown rice","salsa","guacamole","corn"]','vegan,high-fiber'),
('Chicken Caesar Wrap','lunch',430,34,38,16,3,'["chicken breast","romaine","caesar dressing","parmesan","tortilla"]','high-protein'),
('Caprese Sandwich','lunch',390,16,40,18,3,'["ciabatta","fresh mozzarella","tomato","basil","balsamic"]','vegetarian'),
('Soba Noodle Salad','lunch',340,14,55,7,4,'["soba noodles","edamame","cucumber","sesame","soy sauce"]','vegan'),
('Chicken & Veggie Soup','lunch',250,26,18,6,4,'["chicken","carrot","celery","onion","herbs"]','low-calorie,high-protein'),
('Falafel Plate','lunch',440,16,54,18,9,'["falafel","hummus","pita","cucumber","tahini"]','vegan,mediterranean'),
('Shrimp Tacos','lunch',380,28,38,10,4,'["shrimp","corn tortilla","cabbage","lime","chipotle mayo"]','high-protein,quick'),
('Power Grain Bowl','lunch',430,18,56,14,8,'["farro","kale","sweet potato","almonds","lemon dressing"]','vegan,nutrient-dense'),
('Egg Salad Lettuce Cups','lunch',280,16,8,20,2,'["eggs","mayo","mustard","lettuce cups","chives"]','low-carb,keto'),
('Mediterranean Plate','lunch',410,20,40,18,7,'["hummus","pita","grilled chicken","tabbouleh","olives"]','mediterranean'),
('Tomato Basil Pasta','lunch',400,12,68,10,4,'["whole wheat pasta","tomatoes","basil","olive oil","garlic"]','vegetarian'),
('Tofu Buddha Bowl','lunch',390,20,48,14,7,'["tofu","brown rice","edamame","avocado","miso dressing"]','vegan,high-protein'),

-- DINNERS (20)
('Baked Salmon with Veggies','dinner',450,40,20,22,5,'["salmon","asparagus","lemon","olive oil","garlic"]','omega-3,low-carb'),
('Grilled Chicken with Sweet Potato','dinner',420,38,38,10,5,'["chicken breast","sweet potato","broccoli","olive oil"]','high-protein,balanced'),
('Beef Stir Fry','dinner',460,35,32,18,4,'["lean beef","broccoli","bell pepper","soy sauce","ginger","rice"]','high-protein'),
('Vegetable Curry with Rice','dinner',380,12,62,10,8,'["chickpeas","spinach","coconut milk","curry spices","brown rice"]','vegan'),
('Turkey Meatballs & Zoodles','dinner',350,32,20,14,4,'["turkey","zucchini noodles","marinara","parmesan"]','low-carb,high-protein'),
('Shrimp & Quinoa Bowl','dinner',400,34,40,10,5,'["shrimp","quinoa","spinach","lemon garlic sauce"]','high-protein'),
('Stuffed Bell Peppers','dinner',380,26,38,12,6,'["ground turkey","brown rice","bell peppers","tomato sauce"]','meal-prep'),
('Baked Cod with Green Beans','dinner',310,36,14,8,4,'["cod","green beans","lemon","garlic","capers"]','low-calorie,low-carb'),
('Chicken Tikka Masala','dinner',440,36,28,18,4,'["chicken","tomato sauce","yogurt","spices","basmati rice"]','high-protein'),
('Lentil Shepherd\'s Pie','dinner',390,18,55,8,12,'["lentils","mashed sweet potato","peas","carrots","herbs"]','vegan,high-fiber'),
('Pork Tenderloin with Roasted Veg','dinner',420,38,28,14,5,'["pork tenderloin","zucchini","cherry tomatoes","herbs"]','high-protein'),
('Tofu Pad Thai','dinner',430,18,58,14,4,'["tofu","rice noodles","bean sprouts","peanuts","tamarind"]','vegan'),
('Egg Fried Rice','dinner',360,14,55,10,3,'["brown rice","eggs","peas","carrots","soy sauce"]','quick,budget'),
('Herb Roasted Chicken','dinner',410,42,12,20,2,'["chicken thighs","rosemary","thyme","garlic","lemon"]','high-protein'),
('Black Bean Tacos','dinner',370,16,54,10,12,'["black beans","corn tortilla","avocado","salsa","cabbage"]','vegan,high-fiber'),
('Spaghetti Bolognese (Lean)','dinner',450,30,52,12,5,'["lean beef","whole wheat pasta","tomato sauce","basil"]','high-protein'),
('Miso Glazed Salmon','dinner',420,36,22,20,2,'["salmon","miso paste","bok choy","sesame","ginger"]','omega-3,asian'),
('Chickpea Stew','dinner',350,16,50,8,12,'["chickpeas","tomatoes","spinach","cumin","paprika"]','vegan,cheap'),
('Chicken & Mushroom Risotto','dinner',470,32,52,14,3,'["arborio rice","chicken","mushrooms","parmesan","white wine"]','comfort-food'),
('Baked Falafel with Hummus','dinner',400,16,52,14,10,'["chickpeas","herbs","hummus","pita","greek salad"]','vegan,mediterranean'),

-- SNACKS (5)
('Apple & Almond Butter','snack',200,5,28,10,4,'["apple","almond butter"]','quick,healthy'),
('Protein Bar (Homemade)','snack',220,15,22,8,3,'["oats","protein powder","peanut butter","honey"]','high-protein'),
('Veggies & Hummus','snack',150,6,18,6,5,'["carrot sticks","cucumber","hummus"]','vegan,low-calorie'),
('Mixed Nuts','snack',170,5,8,14,2,'["almonds","walnuts","cashews"]','keto,quick'),
('Banana & Peanut Butter','snack',210,7,30,8,3,'["banana","peanut butter"]','quick,pre-workout');
