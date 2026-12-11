"use strict";

/* =========================================================
   CENTRALIZED STORE CATALOG — CATEGORIES, BRANDS & PRODUCTS
   Reuses all existing local images/ assets + verified real
   multi-angle product photography across all 15 categories.
========================================================= */

const STORE_CATEGORIES = [
    { id: "all", name: "For You", shortName: "For You", icon: "images/home.png", tagline: "Curated picks & top deals" },
    { id: "electronics", name: "Electronics", shortName: "Electronics", icon: "images/electronics.png", tagline: "Laptops, tablets & audio" },
    { id: "mobiles", name: "Mobiles", shortName: "Mobiles", icon: "images/mobile.png", tagline: "5G phones & flagships" },
    { id: "fashion", name: "Fashion", shortName: "Fashion", icon: "images/fashion.png", tagline: "Trending styles for all" },
    {
        id: "mens-fashion",
        name: "Men's Fashion",
        shortName: "Men's",
        icon: "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
        tagline: "Shirts, jackets & sneakers"
    },
    {
        id: "womens-fashion",
        name: "Women's Fashion",
        shortName: "Women's",
        icon: "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
        tagline: "Dresses, heels & handbags"
    },
    {
        id: "home-furniture",
        name: "Home & Furniture",
        shortName: "Home",
        icon: "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp",
        tagline: "Sofas, chairs & decor"
    },
    {
        id: "appliances",
        name: "Appliances",
        shortName: "Appliances",
        icon: "https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/1.webp",
        tagline: "Microwaves, blenders & stoves"
    },
    {
        id: "beauty",
        name: "Beauty & Personal Care",
        shortName: "Beauty",
        icon: "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/1.webp",
        tagline: "Fragrances & skincare"
    },
    { id: "grocery", name: "Grocery", shortName: "Grocery", icon: "images/grocery.png", tagline: "Dry fruits, coffee & honey" },
    {
        id: "sports",
        name: "Sports & Fitness",
        shortName: "Sports",
        icon: "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/1.webp",
        tagline: "Cricket, training & gear"
    },
    {
        id: "toys-baby",
        name: "Toys & Baby Products",
        shortName: "Toys & Baby",
        icon: "images/toy-car.jpg",
        tagline: "RC cars & kids favorites"
    },
    {
        id: "books",
        name: "Books",
        shortName: "Books",
        icon: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
        tagline: "Bestsellers & tech guides"
    },
    {
        id: "automotive",
        name: "Automotive",
        shortName: "Automotive",
        icon: "https://cdn.dummyjson.com/product-images/motorcycle/kawasaki-z800/1.webp",
        tagline: "Motorcycles & scooters"
    },
    {
        id: "accessories",
        name: "Accessories",
        shortName: "Accessories",
        icon: "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/1.webp",
        tagline: "Watches & sunglasses"
    },
    {
        id: "travel-luggage",
        name: "Travel & Luggage",
        shortName: "Travel",
        icon: "https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/1.webp",
        tagline: "Backpacks & power gear"
    }
];

const FEATURED_BRANDS = [
    { name: "Samsung", tagline: "5G Smartphones & Tabs", badge: "Up to 25% Off", accent: "#1428a0" },
    { name: "Apple", tagline: "MacBook, iPhone & Audio", badge: "No-Cost EMI", accent: "#111827" },
    { name: "Nike", tagline: "Iconic Street Sneakers", badge: "Min. 30% Off", accent: "#dc2626" },
    { name: "Puma", tagline: "Sports & Active Footwear", badge: "Bestsellers", accent: "#0f766e" },
    { name: "Calvin Klein", tagline: "Fragrances & Fashion", badge: "Flat 35% Off", accent: "#374151" },
    { name: "Dell", tagline: "Ultrabook Productivity", badge: "Exchange Bonus", accent: "#007db8" },
    { name: "Royal Harvest", tagline: "Fresh Grocery Staples", badge: "Farm Direct", accent: "#b45309" },
    { name: "Urban Street", tagline: "Everyday Varsity Styles", badge: "New Arrivals", accent: "#7c3aed" }
];

const STORE_PRODUCTS = [
    /* ================= ORIGINAL 6 SIGNATURE PRODUCTS (PRESERVED) ================= */
    {
        id: "sportz-sneakers",
        name: "Sportz Streetwear Casual Sneakers",
        brand: "Sportz",
        category: "mens-fashion",
        extraCategories: ["fashion", "sports"],
        price: 1299,
        mrp: 2499,
        rating: 4.4,
        reviewsCount: 2840,
        popularity: 98,
        createdAt: "2026-10-12",
        inStock: true,
        tag: "Bestseller",
        sections: ["bestSellers", "recommended", "topDeals"],
        image: "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/1.webp",
            "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/2.webp",
            "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/3.webp",
            "https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/4.webp"
        ],
        coverMedia: false,
        variants: {
            label: "Size (UK)",
            options: ["UK 7", "UK 8", "UK 9", "UK 10"]
        },
        offers: [
            "Bank Offer: 10% instant discount on HDFC & SBI Cards",
            "Combo Offer: Buy 2 fashion items and get extra 5% off",
            "Free delivery on orders above ₹499"
        ],
        description: "Lightweight white and forest-green everyday sneakers engineered with a responsive EVA cushioned midsole, breathable collar lining, and high-grip textured outsole built for daily city walks and casual outfits.",
        highlights: [
            "Cushioned EVA midsole for all-day walking comfort",
            "Durable synthetic leather & breathable mesh upper",
            "Anti-slip multi-directional rubber traction sole",
            "10-day easy size exchange policy"
        ],
        specifications: {
            "Outer Material": "Synthetic Leather & Mesh",
            "Sole Material": "High-Grip EVA Rubber",
            "Closure": "Lace-Up with Hook Strap",
            "Ideal For": "Men & Unisex Streetwear",
            "Weight": "310 g (per shoe)"
        },
        inTheBox: ["1 Pair of Sportz Streetwear Sneakers", "Extra Cotton Laces", "Care Instruction Card"],
        keywords: ["shoes", "sneakers", "footwear", "sportz", "running", "white", "green", "fashion", "mens"],
        reviews: [
            { id: "r-sp-1", author: "Rohan Verma (Sample)", rating: 5, date: "14 Nov 2026", comment: "Super comfortable right out of the box. The white and green colorway looks even sharper in daylight.", helpful: 24 },
            { id: "r-sp-2", author: "Aakash Mehta (Sample)", rating: 4, date: "02 Nov 2026", comment: "Great cushioning for college commutes and casual wear. Order your regular UK size.", helpful: 11 }
        ]
    },
    {
        id: "dry-fruits-mix",
        name: "Royal Harvest Premium Mixed Dry Fruits (500g)",
        brand: "Royal Harvest",
        category: "grocery",
        extraCategories: [],
        price: 649,
        mrp: 999,
        rating: 4.6,
        reviewsCount: 1920,
        popularity: 92,
        createdAt: "2026-10-20",
        inStock: true,
        tag: "Fresh Pack",
        sections: ["bestSellers", "recommended"],
        image: "images/dry-fruits-studio.jpg",
        gallery: [
            "images/dry-fruits-studio.jpg",
            "images/dry-fruits.jpg",
            "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=700&q=80",
            "https://images.unsplash.com/photo-1608797178974-15b35a64ede9?w=700&q=80"
        ],
        coverMedia: false,
        variants: {
            label: "Pack Size",
            options: ["250g Pouch", "500g Jar", "1kg Family Pack"]
        },
        offers: [
            "Grocery Saver: Flat ₹50 off on Grocery orders above ₹1,499",
            "Freshness Guarantee: Nitrogen-flushed resealable packaging"
        ],
        description: "Handpicked assortment of crunchy California almonds, roasted pistachios, Medjool dates, Turkish apricots, dried figs, and walnut kernels packed fresh without added sugar or preservatives.",
        highlights: [
            "100% natural — zero added preservatives or refined sugar",
            "Rich daily source of plant protein, fiber, and antioxidants",
            "Airtight resealable freshness-lock container (500g)",
            "Fast doorstep grocery delivery"
        ],
        specifications: {
            "Net Weight": "500 g",
            "Shelf Life": "9 Months from Packaging",
            "Dietary Preference": "Vegetarian & Gluten-Free",
            "Ingredients": "Almonds, Pistachios, Dates, Figs, Apricots, Walnuts",
            "Storage": "Store in a cool, dry place"
        },
        inTheBox: ["1 x 500g Royal Harvest Mixed Dry Fruits Pack"],
        keywords: ["dry fruits", "almonds", "dates", "nuts", "grocery", "food", "healthy", "snacks"],
        reviews: [
            { id: "r-df-1", author: "Meera Nair (Sample)", rating: 5, date: "19 Nov 2026", comment: "Very fresh nuts with zero stale smell. Great ratio of pistachios, dates, and figs.", helpful: 19 },
            { id: "r-df-2", author: "Sandeep Kulkarni (Sample)", rating: 4, date: "08 Nov 2026", comment: "Good quality dry fruits for morning smoothies and gifting. Packaging arrived sealed tightly.", helpful: 8 }
        ]
    },
    {
        id: "rc-super-car",
        name: "Growsland 1:18 Remote Control Racing Super Car",
        brand: "Growsland",
        category: "toys-baby",
        extraCategories: ["electronics"],
        price: 1499,
        mrp: 2499,
        rating: 4.5,
        reviewsCount: 1485,
        popularity: 89,
        createdAt: "2026-10-18",
        inStock: true,
        tag: "Top Gift",
        sections: ["trending", "topDeals"],
        image: "images/toy-car.jpg",
        gallery: [
            "images/toy-car.jpg",
            "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=700&q=80",
            "https://cdn.dummyjson.com/product-images/vehicle/charger-sxt-rwd/2.webp"
        ],
        coverMedia: false,
        variants: {
            label: "Edition",
            options: ["Racing Yellow", "Turbo Red"]
        },
        offers: [
            "Festive Gift Offer: Free gift wrapping eligible on checkout",
            "Bank Offer: 5% cashback on Flipkart Axis Bank Card"
        ],
        description: "High-speed 1:18 scale aerodynamic RC supercar with bright working LED headlights, responsive dual-stick wireless remote controller, independent spring suspension, and impact-resistant ABS body.",
        highlights: [
            "Full-function forward, reverse, left & right steering",
            "Working LED headlights illuminate automatically while driving",
            "Smooth rubber drift tires safe for indoor tiles & outdoor pavements",
            "Great electronic gift for kids ages 6+"
        ],
        specifications: {
            "Scale": "1:18 Model",
            "Material": "Non-Toxic Impact-Resistant ABS Plastic",
            "Control Range": "Up to 25 Meters",
            "Battery Requirement": "4 x AA (Car) + 2 x AA (Remote)",
            "Recommended Age": "6 Years and Above"
        },
        inTheBox: ["1 x 1:18 RC Racing Car", "1 x Wireless Remote Controller", "1 x Mini Screwdriver", "User Manual"],
        keywords: ["toy", "car", "rc", "remote control", "electronics", "gadget", "racing", "yellow", "baby", "kids"],
        reviews: [
            { id: "r-rc-1", author: "Priya Deshmukh (Sample)", rating: 5, date: "22 Nov 2026", comment: "Gifted this to my nephew and he hasn't stopped racing it! LED headlights look awesome in dim rooms.", helpful: 15 },
            { id: "r-rc-2", author: "Karan Gill (Sample)", rating: 4, date: "11 Nov 2026", comment: "Fast and sturdy build. Recommend using rechargeable AA batteries for longer play sessions.", helpful: 9 }
        ]
    },
    {
        id: "varsity-jacket",
        name: "Urban Street Colorblock Varsity Bomber Jacket",
        brand: "Urban Street",
        category: "mens-fashion",
        extraCategories: ["fashion"],
        price: 1799,
        mrp: 3199,
        rating: 4.5,
        reviewsCount: 3110,
        popularity: 95,
        createdAt: "2026-11-02",
        inStock: true,
        tag: "Trending",
        sections: ["bestSellers", "trending", "topDeals"],
        image: "images/varsity-jacket-studio.jpg",
        gallery: [
            "images/varsity-jacket-studio.jpg",
            "images/jacket.jpg",
            "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=700&q=80",
            "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=700&q=80"
        ],
        coverMedia: false,
        variants: {
            label: "Size",
            options: ["S", "M", "L", "XL"]
        },
        offers: [
            "Winter Drop: Extra 10% off on orders above ₹1,999",
            "Easy 10-day return & size replacement"
        ],
        description: "Bold multi-tone varsity bomber jacket tailored from warm brushed cotton-poly fleece with embroidered chenille street patches, metal snap-button closure, and striped rib-knit cuffs and hem.",
        highlights: [
            "Soft brushed 320 GSM cotton-poly fleece interior",
            "Premium embroidered chest & sleeve chenille patches",
            "Snug striped rib-knit collar, cuffs, and waistband",
            "Machine washable with fade-resistant colorblock panels"
        ],
        specifications: {
            "Fabric": "65% Cotton, 35% Polyester Fleece",
            "Fit": "Relaxed Street Fit",
            "Closure": "Snap Buttons",
            "Pockets": "2 Deep Side Welt Pockets",
            "Wash Care": "Gentle Cold Machine Wash"
        },
        inTheBox: ["1 x Urban Street Colorblock Varsity Jacket"],
        keywords: ["jacket", "varsity", "bomber", "winter", "clothing", "fashion", "mens", "streetwear"],
        reviews: [
            { id: "r-vj-1", author: "Devansh Joshi (Sample)", rating: 5, date: "25 Nov 2026", comment: "Thick warm fleece and really vibrant colors. Patches are stitched neatly, not cheap stickers.", helpful: 31 },
            { id: "r-vj-2", author: "Nikhil Rao (Sample)", rating: 4, date: "15 Nov 2026", comment: "Fits slightly relaxed which works great for layering over a hoodie or white tee.", helpful: 12 }
        ]
    },
    {
        id: "samsung-a36",
        name: "Samsung Galaxy A36 5G (Awesome Green, 128 GB)",
        brand: "Samsung",
        category: "mobiles",
        extraCategories: ["electronics"],
        price: 27999,
        mrp: 32999,
        rating: 4.7,
        reviewsCount: 6420,
        popularity: 100,
        createdAt: "2026-11-20",
        inStock: true,
        tag: "Banner Deal",
        sections: ["bestSellers", "trending", "topDeals", "recentlyAdded"],
        image: "images/banner1.jpg",
        gallery: [
            "images/banner1.jpg",
            "https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/1.webp",
            "https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/2.webp",
            "https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/3.webp"
        ],
        coverMedia: true,
        variants: {
            label: "Storage",
            options: ["8 GB / 128 GB", "8 GB / 256 GB"]
        },
        offers: [
            "Bank Offer: 10% Instant Discount on HDFC Bank Credit Cards & EASYEMI",
            "Exchange Offer: Up to ₹18,000 off on exchanging your old smartphone",
            "No Cost EMI starting at ₹2,333/month"
        ],
        description: "No. 1 selling 5G smartphone in its segment featuring a fluid 120Hz Super AMOLED display, 50MP OIS triple camera array, IP67 water resistance, and a 5000 mAh all-day battery with Super Fast Charging.",
        highlights: [
            "8 GB RAM | 128 GB Storage (Expandable up to 1 TB)",
            "6.6-inch Full HD+ 120Hz Super AMOLED Display",
            "50 MP OIS + 8 MP Ultra-Wide + 5 MP Macro Triple Camera",
            "5000 mAh Battery with 25W Super Fast Charging support"
        ],
        specifications: {
            "Display": "6.6-inch FHD+ 120Hz Super AMOLED",
            "Processor": "Octa-Core 5G Processor (4nm)",
            "Rear Camera": "50 MP (OIS) + 8 MP + 5 MP",
            "Front Camera": "13 MP",
            "Battery": "5000 mAh",
            "OS": "Android 15 with One UI"
        },
        inTheBox: ["Samsung Galaxy A36 5G Handset", "USB Type-C Data Cable", "SIM Ejection Pin", "Quick Start Guide"],
        keywords: ["samsung", "galaxy", "a36", "5g", "mobile", "phone", "smartphone", "electronics", "android"],
        reviews: [
            { id: "r-sa-1", author: "Ananya Sharma (Sample)", rating: 5, date: "01 Dec 2026", comment: "Display colors and 120Hz smoothness are top-notch. Battery easily lasts a day and a half.", helpful: 44 },
            { id: "r-sa-2", author: "Vikram Patel (Sample)", rating: 5, date: "26 Nov 2026", comment: "Got the HDFC bank instant discount! OIS camera takes super steady night photos.", helpful: 27 }
        ]
    },
    {
        id: "mivi-one-5g",
        name: "Mivi One 5G Snapdragon Edition (Sky Blue, 128 GB)",
        brand: "Mivi",
        category: "mobiles",
        extraCategories: ["electronics"],
        price: 13999,
        mrp: 17999,
        rating: 4.3,
        reviewsCount: 2150,
        popularity: 94,
        createdAt: "2026-11-24",
        inStock: true,
        tag: "5G Value",
        sections: ["trending", "topDeals", "recentlyAdded"],
        image: "images/banner2.jpg",
        gallery: [
            "images/banner2.jpg",
            "https://cdn.dummyjson.com/product-images/smartphones/vivo-s1/1.webp",
            "https://cdn.dummyjson.com/product-images/smartphones/vivo-s1/2.webp",
            "https://cdn.dummyjson.com/product-images/smartphones/vivo-s1/3.webp"
        ],
        coverMedia: true,
        variants: {
            label: "Storage",
            options: ["6 GB / 128 GB", "8 GB / 128 GB"]
        },
        offers: [
            "Bank Offer: 10% Instant Discount on HDFC Bank Credit Cards",
            "Special Launch Price: Extra ₹4,000 off included"
        ],
        description: "Powered by Qualcomm Snapdragon 5G for smooth multitasking and gaming, wrapped in a sleek matte sky-blue body with dual 50MP AI cameras, clean Android experience, and fast-charging 5000 mAh battery.",
        highlights: [
            "Qualcomm Snapdragon 5G Processor for lag-free daily performance",
            "6 GB RAM | 128 GB Internal Storage",
            "50 MP Dual AI Camera with Night Portrait Mode",
            "5000 mAh Battery with 33W Turbo Charger in the box"
        ],
        specifications: {
            "Display": "6.56-inch HD+ 90Hz Punch-Hole Display",
            "Processor": "Qualcomm Snapdragon 4 Gen 2 5G",
            "Camera": "50 MP + 2 MP Rear | 8 MP Front",
            "Battery": "5000 mAh (33W Fast Charging)",
            "SIM Type": "Dual 5G Nano SIM"
        },
        inTheBox: ["Mivi One 5G Phone", "33W Power Adapter", "USB-C Cable", "Clear Protective Case", "SIM Tool"],
        keywords: ["mivi", "one", "5g", "snapdragon", "mobile", "phone", "smartphone", "electronics", "budget"],
        reviews: [
            { id: "r-mo-1", author: "Siddharth Jain (Sample)", rating: 4, date: "03 Dec 2026", comment: "Best Snapdragon 5G phone under ₹14,000. Sky blue matte finish doesn't catch fingerprints.", helpful: 18 },
            { id: "r-mo-2", author: "Neha Gupta (Sample)", rating: 5, date: "28 Nov 2026", comment: "Clean interface with no bloatware and fast charging adapter included in the box.", helpful: 13 }
        ]
    },

    /* ================= MOBILES ================= */
    {
        id: "iphone-13-pro",
        name: "Apple iPhone 13 Pro (Sierra Blue, 256 GB)",
        brand: "Apple",
        category: "mobiles",
        extraCategories: ["electronics"],
        price: 89999,
        mrp: 109900,
        rating: 4.8,
        reviewsCount: 9840,
        popularity: 99,
        createdAt: "2026-09-15",
        inStock: true,
        tag: "Flagship",
        sections: ["bestSellers", "recommended"],
        image: "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp",
            "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/2.webp",
            "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Storage", options: ["128 GB", "256 GB", "512 GB"] },
        offers: ["No Cost EMI from ₹7,500/month", "Instant ₹5,000 cashback on ICICI Credit Cards"],
        description: "Super Retina XDR display with ProMotion 120Hz adaptive refresh rate, pro-grade triple 12MP camera system with Macro photography and Cinematic Mode, powered by the A15 Bionic chip.",
        highlights: [
            "6.1-inch Super Retina XDR Display with ProMotion",
            "A15 Bionic 5-core GPU chip for flagship performance",
            "Pro 12 MP Telephoto, Wide & Ultra-Wide cameras with LiDAR",
            "Surgical-grade stainless steel & Ceramic Shield front"
        ],
        specifications: {
            "Display": "6.1-inch OLED ProMotion (120Hz)",
            "Chipset": "Apple A15 Bionic",
            "Water Resistance": "IP68 (6m up to 30 mins)",
            "Connectivity": "5G, Wi-Fi 6, MagSafe",
            "Warranty": "1 Year Apple India Warranty"
        },
        inTheBox: ["iPhone 13 Pro", "USB-C to Lightning Cable", "Documentation"],
        keywords: ["apple", "iphone", "13 pro", "ios", "mobile", "smartphone", "5g", "camera"],
        reviews: [
            { id: "r-ip-1", author: "Kabir Malhotra (Sample)", rating: 5, date: "30 Nov 2026", comment: "ProMotion 120Hz screen and Cinematic video mode feel effortlessly flagship.", helpful: 39 }
        ]
    },
    {
        id: "oppo-f19-pro-plus",
        name: "OPPO F19 Pro+ 5G (Fluid Black, 128 GB)",
        brand: "OPPO",
        category: "mobiles",
        extraCategories: ["electronics"],
        price: 18499,
        mrp: 25990,
        rating: 4.4,
        reviewsCount: 3420,
        popularity: 85,
        createdAt: "2026-10-05",
        inStock: true,
        tag: "29% Off",
        sections: ["topDeals"],
        image: "https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/1.webp",
            "https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/2.webp",
            "https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Color", options: ["Fluid Black", "Space Silver"] },
        offers: ["Bank Offer: Extra ₹1,500 off on Axis Bank Cards", "50W Flash Charge adapter included"],
        description: "Ultra-slim 7.8mm 5G smartphone equipped with AI Highlight Portrait Video, 48MP Quad Camera, 50W Flash Charge, and crisp Super AMOLED punch-hole display.",
        highlights: [
            "8 GB RAM | 128 GB Storage | Expandable",
            "48 MP Quad Rear Camera with AI Highlight Video",
            "50W Flash Charge — 0 to 100% in 48 minutes",
            "Ultra-lightweight 173g slim form factor"
        ],
        specifications: {
            "Display": "6.43-inch FHD+ Super AMOLED",
            "Processor": "MediaTek Dimensity 800U 5G",
            "Battery": "4310 mAh (50W Flash Charge)",
            "Thickness": "7.8 mm"
        },
        inTheBox: ["OPPO F19 Pro+ 5G", "50W Charger", "USB-C Cable", "Earphones", "Protective Case"],
        keywords: ["oppo", "f19", "5g", "amoled", "mobile", "smartphone", "fast charge"],
        reviews: [
            { id: "r-op-1", author: "Tanvi Kulkarni (Sample)", rating: 4, date: "18 Nov 2026", comment: "Very slim and light in hand. 50W charger fills the battery before I finish breakfast.", helpful: 14 }
        ]
    },
    {
        id: "realme-xt",
        name: "Realme XT 64MP Quad Camera Edition (Pearl White, 128 GB)",
        brand: "Realme",
        category: "mobiles",
        extraCategories: ["electronics"],
        price: 15999,
        mrp: 19999,
        rating: 4.5,
        reviewsCount: 4780,
        popularity: 84,
        createdAt: "2026-09-28",
        inStock: true,
        tag: "Value Pick",
        sections: ["recommended"],
        image: "https://cdn.dummyjson.com/product-images/smartphones/realme-xt/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/smartphones/realme-xt/1.webp",
            "https://cdn.dummyjson.com/product-images/smartphones/realme-xt/2.webp",
            "https://cdn.dummyjson.com/product-images/smartphones/realme-xt/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Storage", options: ["6 GB / 64 GB", "8 GB / 128 GB"] },
        offers: ["Exchange Bonus: Extra ₹1,000 off on old phone exchange"],
        description: "Featuring a flagship 64MP Samsung GW1 sensor, Gorilla Glass 5 front and back, in-display fingerprint scanner, and Snapdragon 712 octa-core performance.",
        highlights: [
            "64 MP + 8 MP + 2 MP + 2 MP Quad Rear Camera",
            "In-Display Fingerprint Scanner + Super AMOLED Screen",
            "Gorilla Glass 5 protection front and rear",
            "20W VOOC 3.0 Flash Charge"
        ],
        specifications: {
            "Display": "6.4-inch FHD+ Super AMOLED",
            "Processor": "Qualcomm Snapdragon 712",
            "Battery": "4000 mAh (VOOC 3.0)",
            "Weight": "183 g"
        },
        inTheBox: ["Realme XT Handset", "20W VOOC Adapter", "USB-C Cable", "TPU Case"],
        keywords: ["realme", "xt", "64mp", "mobile", "smartphone", "camera", "amoled"],
        reviews: [
            { id: "r-rx-1", author: "Harshvardhan S. (Sample)", rating: 5, date: "10 Nov 2026", comment: "64MP daylight shots retain impressive detail even when zoomed in.", helpful: 16 }
        ]
    },

    /* ================= ELECTRONICS ================= */
    {
        id: "macbook-pro-14",
        name: "Apple MacBook Pro 14-inch Space Grey (M3 Pro, 18GB / 512GB)",
        brand: "Apple",
        category: "electronics",
        extraCategories: [],
        price: 164990,
        mrp: 189900,
        rating: 4.9,
        reviewsCount: 1640,
        popularity: 97,
        createdAt: "2026-11-18",
        inStock: true,
        tag: "Pro Pick",
        sections: ["bestSellers", "trending", "recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp",
            "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/2.webp",
            "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Memory / SSD", options: ["18GB / 512GB", "36GB / 1TB"] },
        offers: ["Instant ₹10,000 Bank Discount on HDFC Credit Cards", "No Cost EMI up to 12 months"],
        description: "Creator-grade 14.2-inch Liquid Retina XDR laptop delivering blazing Apple Silicon performance, up to 18 hours battery life, six-speaker spatial audio, and pro ports including HDMI, SDXC, and MagSafe 3.",
        highlights: [
            "14.2-inch Liquid Retina XDR Display (120Hz ProMotion)",
            "18 GB Unified Memory | 512 GB Superfast SSD",
            "Up to 18 hours battery life on a single charge",
            "MagSafe 3, 3x Thunderbolt 4, HDMI & SDXC card slot"
        ],
        specifications: {
            "Display": "14.2-inch 3024×1964 Liquid Retina XDR",
            "RAM": "18 GB Unified Memory",
            "Storage": "512 GB NVMe SSD",
            "Audio": "6-Speaker Spatial Audio System",
            "Weight": "1.55 kg"
        },
        inTheBox: ["MacBook Pro 14-inch", "70W USB-C Power Adapter", "USB-C to MagSafe 3 Cable (2m)"],
        keywords: ["apple", "macbook", "laptop", "pro", "electronics", "coding", "creator", "computer"],
        reviews: [
            { id: "r-mb-1", author: "Arjun Krishnan (Sample)", rating: 5, date: "04 Dec 2026", comment: "Silent fans even during 4K exports and heavy code builds. Best display on any laptop.", helpful: 33 }
        ]
    },
    {
        id: "dell-xps-13",
        name: "Dell XPS 13 9300 InfinityEdge Laptop (Intel i7, 16GB / 512GB)",
        brand: "Dell",
        category: "electronics",
        extraCategories: [],
        price: 94990,
        mrp: 124990,
        rating: 4.6,
        reviewsCount: 1190,
        popularity: 88,
        createdAt: "2026-10-14",
        inStock: true,
        tag: "24% Off",
        sections: ["topDeals", "recommended"],
        image: "https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/1.webp",
            "https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/2.webp",
            "https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Configuration", options: ["i5 / 16GB / 512GB", "i7 / 16GB / 512GB"] },
        offers: ["Laptop Exchange: Up to ₹20,000 off on old laptops", "1 Year Dell Premium Support"],
        description: "Precision CNC-machined aluminum ultrabook featuring a borderless 4-sided InfinityEdge FHD+ display, carbon-fiber palm rest, and featherlight 1.2 kg travel build.",
        highlights: [
            "13.4-inch 16:10 InfinityEdge Anti-Reflective Display",
            "Intel Core i7 Processor | 16 GB LPDDR4x RAM",
            "CNC Machined Aluminum & Woven Carbon Fiber Chassis",
            "Thunderbolt USB-C with Power Delivery & DisplayPort"
        ],
        specifications: {
            "Display": "13.4-inch FHD+ (1920×1200) 500 nits",
            "Storage": "512 GB PCIe NVMe SSD",
            "Weight": "1.2 kg",
            "OS": "Windows 11 Home"
        },
        inTheBox: ["Dell XPS 13 Laptop", "45W USB-C Power Adapter", "USB-C to USB-A Dongle"],
        keywords: ["dell", "xps", "laptop", "ultrabook", "windows", "electronics", "intel"],
        reviews: [
            { id: "r-dx-1", author: "Shruti Iyer (Sample)", rating: 5, date: "21 Nov 2026", comment: "Incredibly compact — fits easily in a small tote bag yet feels rock solid.", helpful: 17 }
        ]
    },
    {
        id: "ipad-mini-2021",
        name: "Apple iPad Mini Starlight (8.3-inch, Wi-Fi, 64 GB)",
        brand: "Apple",
        category: "electronics",
        extraCategories: [],
        price: 44900,
        mrp: 49900,
        rating: 4.8,
        reviewsCount: 2340,
        popularity: 91,
        createdAt: "2026-10-29",
        inStock: true,
        tag: "Compact Power",
        sections: ["recommended"],
        image: "https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/1.webp",
            "https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/2.webp",
            "https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/3.webp",
            "https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Storage", options: ["64 GB Wi-Fi", "256 GB Wi-Fi"] },
        offers: ["Student Offer: Extra ₹2,000 off with eligible cards"],
        description: "All-screen 8.3-inch Liquid Retina tablet with Apple Pencil (2nd gen) magnetic support, Touch ID in top button, USB-C connectivity, and 12MP Center Stage front camera.",
        highlights: [
            "8.3-inch Liquid Retina Display with True Tone",
            "Ultra-portable 293g one-handed reading & note-taking size",
            "12 MP Ultra-Wide Front Camera with Center Stage",
            "Fast USB-C port & Wi-Fi 6 support"
        ],
        specifications: {
            "Screen Size": "8.3 inches",
            "Storage": "64 GB",
            "Weight": "293 g",
            "Battery": "Up to 10 hours web/video"
        },
        inTheBox: ["iPad Mini", "USB-C Charge Cable", "20W USB-C Power Adapter"],
        keywords: ["apple", "ipad", "tablet", "mini", "electronics", "notes", "reading"],
        reviews: [
            { id: "r-im-1", author: "Nandini Rao (Sample)", rating: 5, date: "16 Nov 2026", comment: "Perfect digital notebook and e-reader size. Fast, crisp, and lightweight.", helpful: 21 }
        ]
    },
    {
        id: "samsung-tab-s8-plus",
        name: "Samsung Galaxy Tab S8+ (Graphite, 12.4-inch AMOLED + S Pen)",
        brand: "Samsung",
        category: "electronics",
        extraCategories: [],
        price: 62999,
        mrp: 79999,
        rating: 4.7,
        reviewsCount: 1520,
        popularity: 87,
        createdAt: "2026-11-11",
        inStock: true,
        tag: "S Pen Included",
        sections: ["topDeals", "recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/1.webp",
            "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/2.webp",
            "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/3.webp",
            "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Connectivity", options: ["Wi-Fi (128 GB)", "5G + Wi-Fi (128 GB)"] },
        offers: ["Includes magnetic low-latency S Pen inside box", "Bank Offer: ₹4,000 Instant Discount"],
        description: "Expansive 12.4-inch 120Hz Super AMOLED tablet built for drawing, Samsung DeX desktop multitasking, and immersive quad-speaker AKG Dolby Atmos streaming.",
        highlights: [
            "12.4-inch 120Hz Super AMOLED Display",
            "Low-latency S Pen included in the box",
            "Quad Speakers tuned by AKG with Dolby Atmos",
            "10,090 mAh Battery with 45W Super Fast Charging"
        ],
        specifications: {
            "Display": "12.4-inch 2800×1752 Super AMOLED",
            "RAM / ROM": "8 GB / 128 GB",
            "Battery": "10,090 mAh",
            "Stylus": "S Pen Included"
        },
        inTheBox: ["Galaxy Tab S8+", "S Pen", "USB-C Cable", "Ejection Pin"],
        keywords: ["samsung", "tablet", "tab s8", "spen", "amoled", "electronics"],
        reviews: [
            { id: "r-ts-1", author: "Pranav Menon (Sample)", rating: 5, date: "29 Nov 2026", comment: "Drawing and taking PDF notes with the included S Pen feels like paper. Huge bright screen!", helpful: 15 }
        ]
    },
    {
        id: "apple-airpods",
        name: "Apple AirPods Wireless Earbuds with Charging Case",
        brand: "Apple",
        category: "electronics",
        extraCategories: ["accessories"],
        price: 11999,
        mrp: 14900,
        rating: 4.7,
        reviewsCount: 8420,
        popularity: 96,
        createdAt: "2026-10-01",
        inStock: true,
        tag: "Top Rated",
        sections: ["bestSellers", "trending"],
        image: "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp",
            "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/2.webp",
            "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Case Type", options: ["Lightning Case", "MagSafe Wireless Case"] },
        offers: ["Bank Offer: 10% off up to ₹1,200 on Credit Cards"],
        description: "Effortless wireless audio with instant one-tap setup, rich balanced acoustics, automatic ear detection, and more than 24 hours of total listening time with the compact charging case.",
        highlights: [
            "Automatic on & instant device switching",
            "Over 24 hours total battery life with charging case",
            "Dual beamforming microphones for crisp voice calls",
            "Quick 15-minute charge gives up to 3 hours playback"
        ],
        specifications: {
            "Connectivity": "Bluetooth 5.0",
            "Playback Time": "Up to 24 Hours (with case)",
            "Sensors": "Dual Optical & Motion Accelerometers",
            "Weight": "4 g per earbud"
        },
        inTheBox: ["AirPods", "Charging Case", "Charging Cable", "Documentation"],
        keywords: ["apple", "airpods", "earbuds", "bluetooth", "audio", "headphones", "electronics", "accessories"],
        reviews: [
            { id: "r-ap-1", author: "Riya Banerjee (Sample)", rating: 5, date: "02 Dec 2026", comment: "Pairs in one second every time and call clarity on busy streets is super reliable.", helpful: 29 }
        ]
    },

    /* ================= MEN'S FASHION ================= */
    {
        id: "mens-check-shirt",
        name: "Roadster Blue & Black Pure Cotton Check Casual Shirt",
        brand: "Roadster",
        category: "mens-fashion",
        extraCategories: ["fashion"],
        price: 899,
        mrp: 1899,
        rating: 4.3,
        reviewsCount: 3890,
        popularity: 86,
        createdAt: "2026-10-16",
        inStock: true,
        tag: "53% Off",
        sections: ["topDeals", "recommended"],
        image: "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
            "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/2.webp",
            "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/3.webp",
            "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Size", options: ["S", "M", "L", "XL", "XXL"] },
        offers: ["Buy 2 Shirts & Save Extra ₹200"],
        description: "Breathable 100% pure cotton woven check shirt featuring a spread collar, buttoned chest pocket, curved hem, and tailored regular fit suited for both jeans and chinos.",
        highlights: [
            "100% breathable combed cotton fabric",
            "Classic blue & black yarn-dyed checks",
            "Full sleeves with roll-up button tabs",
            "Pre-washed for minimal shrinkage"
        ],
        specifications: {
            "Fabric": "100% Cotton",
            "Fit": "Regular Fit",
            "Pattern": "Checked",
            "Sleeve": "Full Sleeve"
        },
        inTheBox: ["1 x Blue & Black Cotton Check Shirt"],
        keywords: ["shirt", "check", "cotton", "mens", "fashion", "roadster", "casual"],
        reviews: [
            { id: "r-cs-1", author: "Manish Tiwari (Sample)", rating: 4, date: "17 Nov 2026", comment: "Soft fabric and accurate shoulder fit. Looks neat worn open over a white tee too.", helpful: 10 }
        ]
    },
    {
        id: "nike-jordan-1",
        name: "Nike Air Jordan 1 Mid High-Top Sneakers (Red & Black)",
        brand: "Nike",
        category: "mens-fashion",
        extraCategories: ["fashion", "sports"],
        price: 11495,
        mrp: 13995,
        rating: 4.8,
        reviewsCount: 4120,
        popularity: 96,
        createdAt: "2026-11-15",
        inStock: true,
        tag: "Iconic Drop",
        sections: ["bestSellers", "trending", "recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/1.webp",
            "https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/2.webp",
            "https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/3.webp",
            "https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Size (UK)", options: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"] },
        offers: ["Authentic Brand Packaging", "No Cost EMI available on orders above ₹3,000"],
        description: "Court-inspired high-top silhouette featuring premium red and black leather overlays, encapsulated Air-Sole heel cushioning, padded ankle collar, and durable circular pivot-point rubber outsole.",
        highlights: [
            "Encapsulated Nike Air-Sole unit for lightweight cushioning",
            "Full-grain leather & synthetic upper for structure",
            "Solid rubber cupsole with heritage court traction",
            "Padded mid-top collar for ankle support"
        ],
        specifications: {
            "Upper": "Leather & Synthetic",
            "Cushioning": "Encapsulated Air-Sole",
            "Ankle Height": "Mid / High Top",
            "Colorway": "Bred (Red / Black / White)"
        },
        inTheBox: ["1 Pair of Nike Air Jordan 1 Sneakers", "Original Brand Shoe Box"],
        keywords: ["nike", "jordan", "sneakers", "shoes", "red", "black", "mens", "fashion", "sports"],
        reviews: [
            { id: "r-nj-1", author: "Aditya Kapoor (Sample)", rating: 5, date: "05 Dec 2026", comment: "Classic colorway and super clean stitching. Delivered well-packed in pristine box.", helpful: 34 }
        ]
    },

    /* ================= WOMEN'S FASHION ================= */
    {
        id: "womens-black-gown",
        name: "Zara Luxe Evening Black Pleated Maxi Gown",
        brand: "Zara Luxe",
        category: "womens-fashion",
        extraCategories: ["fashion"],
        price: 2899,
        mrp: 5499,
        rating: 4.6,
        reviewsCount: 1840,
        popularity: 91,
        createdAt: "2026-11-12",
        inStock: true,
        tag: "47% Off",
        sections: ["trending", "topDeals"],
        image: "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
            "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/2.webp",
            "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/3.webp",
            "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Size", options: ["XS", "S", "M", "L", "XL"] },
        offers: ["Partywear Special: Extra 10% off on prepaid orders"],
        description: "Graceful floor-length black evening gown crafted from flowing georgette crepe with a flattering cinched waist, concealed back zipper, and soft breathable inner lining.",
        highlights: [
            "Flowing georgette fabric with full soft lining",
            "Tailored waistline with elegant flared drape",
            "Concealed back zip for seamless finish",
            "Ideal for evening receptions and festive dinners"
        ],
        specifications: {
            "Fabric": "Georgette Crepe with Satin Lining",
            "Length": "Full / Maxi Length",
            "Closure": "Concealed Back Zipper",
            "Care": "Dry Clean Recommended"
        },
        inTheBox: ["1 x Evening Black Maxi Gown"],
        keywords: ["gown", "dress", "black", "womens", "fashion", "evening", "partywear"],
        reviews: [
            { id: "r-bg-1", author: "Ishita Verma (Sample)", rating: 5, date: "27 Nov 2026", comment: "Gorgeous fall and very flattering silhouette. The inner lining makes it really comfortable.", helpful: 22 }
        ]
    },
    {
        id: "womens-summer-dress",
        name: "Vero Moda Floral Breeze Cotton Summer Dress",
        brand: "Vero Moda",
        category: "womens-fashion",
        extraCategories: ["fashion"],
        price: 1399,
        mrp: 2799,
        rating: 4.5,
        reviewsCount: 2290,
        popularity: 88,
        createdAt: "2026-11-22",
        inStock: true,
        tag: "50% Off",
        sections: ["recommended", "recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/1.webp",
            "https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/2.webp",
            "https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/3.webp",
            "https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Size", options: ["XS", "S", "M", "L"] },
        offers: ["Flat 50% Off Season Sale"],
        description: "Breezy lightweight A-line summer dress designed for effortless daytime style, featuring airy cotton-viscose fabric, comfortable elastic waist, and delicate pastel accents.",
        highlights: [
            "Lightweight breathable cotton-viscose blend",
            "Flattering A-line silhouette for warm weather",
            "Easy slip-on comfort with soft inner seam finish",
            "Machine washable everyday care"
        ],
        specifications: {
            "Fabric": "Cotton Viscose",
            "Style": "A-Line Knee Length",
            "Occasion": "Casual / Brunch / Holiday",
            "Wash Care": "Gentle Machine Wash"
        },
        inTheBox: ["1 x Vero Moda Summer Dress"],
        keywords: ["dress", "summer", "tops", "womens", "fashion", "casual", "vero moda"],
        reviews: [
            { id: "r-sd-1", author: "Kritika Sen (Sample)", rating: 5, date: "01 Dec 2026", comment: "Super airy and cute for weekend outings. True to size!", helpful: 14 }
        ]
    },
    {
        id: "calvin-klein-heels",
        name: "Calvin Klein Sculpted Stiletto Dress Heels",
        brand: "Calvin Klein",
        category: "womens-fashion",
        extraCategories: ["fashion"],
        price: 4999,
        mrp: 7999,
        rating: 4.6,
        reviewsCount: 980,
        popularity: 85,
        createdAt: "2026-10-25",
        inStock: true,
        tag: "38% Off",
        sections: ["recommended"],
        image: "https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/1.webp",
            "https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/2.webp",
            "https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/3.webp",
            "https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Size (UK)", options: ["UK 4", "UK 5", "UK 6", "UK 7"] },
        offers: ["Bank Offer: Extra 10% off on Premium Fashion"],
        description: "Refined pointed-toe dress heels with softly cushioned memory-foam footbed, balanced 3-inch heel geometry, and anti-skid resin outsole for confident evening wear.",
        highlights: [
            "Cushioned memory-foam insole reduces foot fatigue",
            "Balanced 3-inch heel height for steady stride",
            "Sleek minimal silhouette pairs with gowns & formal wear",
            "Anti-slip resin sole"
        ],
        specifications: {
            "Heel Height": "3 inches (7.6 cm)",
            "Material": "Premium Matte Faux Leather",
            "Sole": "Anti-Slip Resin",
            "Toe Shape": "Pointed Toe"
        },
        inTheBox: ["1 Pair of Calvin Klein Heels", "Dust Protection Bag"],
        keywords: ["heels", "shoes", "calvin klein", "womens", "fashion", "footwear", "party"],
        reviews: [
            { id: "r-ckh-1", author: "Pooja Sinha (Sample)", rating: 5, date: "19 Nov 2026", comment: "Surprisingly comfortable for 3-inch heels. Wore them for 5 hours straight at a wedding.", helpful: 16 }
        ]
    },
    {
        id: "heshe-leather-handbag",
        name: "Heshe Structured Genuine Leather Tote Handbag",
        brand: "Heshe",
        category: "womens-fashion",
        extraCategories: ["fashion", "accessories"],
        price: 3499,
        mrp: 5999,
        rating: 4.7,
        reviewsCount: 1410,
        popularity: 90,
        createdAt: "2026-11-08",
        inStock: true,
        tag: "Bestseller",
        sections: ["bestSellers", "trending"],
        image: "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/1.webp",
            "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/2.webp",
            "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Finish", options: ["Classic Cognac", "Espresso Brown"] },
        offers: ["42% Off Limited-Time Deal"],
        description: "Spacious structured work-to-weekend leather tote featuring three zippered organizer compartments, gold-tone hardware, reinforced top handles, and a detachable crossbody shoulder strap.",
        highlights: [
            "Supple pebble-grain leather exterior",
            "Fits tablets up to 11 inches, wallet & daily essentials",
            "3 organized interior pockets + smooth metal zippers",
            "Includes detachable adjustable shoulder strap"
        ],
        specifications: {
            "Material": "Genuine Split Leather",
            "Dimensions": "33 × 13 × 25 cm",
            "Compartments": "2 Main + 1 Center Zip Divider",
            "Strap": "Dual Handle + Detachable Crossbody"
        },
        inTheBox: ["1 x Heshe Leather Handbag", "1 x Detachable Shoulder Strap", "Dust Cover"],
        keywords: ["handbag", "bag", "tote", "leather", "womens", "fashion", "accessories"],
        reviews: [
            { id: "r-hb-1", author: "Divya Menon (Sample)", rating: 5, date: "28 Nov 2026", comment: "Holds its structured shape even when half empty and zippers glide smoothly.", helpful: 18 }
        ]
    },

    /* ================= HOME & FURNITURE ================= */
    {
        id: "annibale-sofa",
        name: "Annibale Colombo 3-Seater Velvet Living Room Sofa",
        brand: "Annibale Colombo",
        category: "home-furniture",
        extraCategories: [],
        price: 38999,
        mrp: 54999,
        rating: 4.7,
        reviewsCount: 640,
        popularity: 88,
        createdAt: "2026-10-10",
        inStock: true,
        tag: "29% Off",
        sections: ["topDeals", "recommended"],
        image: "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp",
            "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/2.webp",
            "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Seating", options: ["2-Seater", "3-Seater"] },
        offers: ["Free doorstep installation included", "No Cost EMI from ₹3,250/month"],
        description: "Plush Italian-inspired 3-seater sofa crafted over a kiln-dried solid hardwood frame with high-resilience 40-density foam cushions and stain-resistant soft upholstery.",
        highlights: [
            "Kiln-dried solid teak & hardwood internal frame",
            "40-density high-resilience comfort seat cushions",
            "Tapered wooden legs with floor-protector pads",
            "3-Year structural warranty"
        ],
        specifications: {
            "Dimensions": "210 × 88 × 84 cm",
            "Frame Material": "Solid Hardwood",
            "Seating Capacity": "3 Adults (up to 320 kg)",
            "Assembly": "Tool-Free Leg Attachment"
        },
        inTheBox: ["1 x 3-Seater Sofa Unit", "4 x Solid Wood Legs", "2 x Matching Throw Cushions"],
        keywords: ["sofa", "couch", "furniture", "living room", "home", "velvet"],
        reviews: [
            { id: "r-sf-1", author: "Gaurav Saxena (Sample)", rating: 5, date: "20 Nov 2026", comment: "Firm supportive seating that doesn't sag. Delivery crew assembled the legs in 5 minutes.", helpful: 13 }
        ]
    },
    {
        id: "executive-office-chair",
        name: "Knoll Saarinen Ergonomic Executive Office Chair",
        brand: "Knoll",
        category: "home-furniture",
        extraCategories: [],
        price: 12499,
        mrp: 18999,
        rating: 4.6,
        reviewsCount: 1120,
        popularity: 89,
        createdAt: "2026-11-04",
        inStock: true,
        tag: "WFH Essential",
        sections: ["bestSellers", "trending"],
        image: "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp",
            "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/2.webp",
            "https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Color", options: ["Slate Charcoal", "Ivory Cream"] },
        offers: ["34% Off Work-From-Home Upgrade"],
        description: "Sculpted mid-century ergonomic desk chair with contoured lumbar shell, smooth 360-degree swivel base, Class-4 pneumatic height lift, and whisper-quiet caster wheels.",
        highlights: [
            "Contoured lumbar backrest supports 8+ hour workdays",
            "Class-4 hydraulic height adjustment + 360° swivel",
            "Breathable woven upholstery with cushioned armrests",
            "Weight capacity up to 135 kg"
        ],
        specifications: {
            "Seat Height": "44–54 cm (Adjustable)",
            "Base": "Heavy-Duty 5-Star Chrome Alloy",
            "Max Load": "135 kg",
            "Assembly Time": "10 Minutes (Allen key included)"
        },
        inTheBox: ["Chair Shell", "Hydraulic Lift", "5-Star Wheel Base", "Hardware Kit & Manual"],
        keywords: ["chair", "office", "ergonomic", "desk", "furniture", "home", "wfh"],
        reviews: [
            { id: "r-ch-1", author: "Saurabh Bhatia (Sample)", rating: 5, date: "30 Nov 2026", comment: "Elevated my desk setup instantly and zero lower-back stiffness after long coding sessions.", helpful: 20 }
        ]
    },
    {
        id: "ceramic-plant-pot",
        name: "Nordic Ceramic Indoor Planter Pot with Wood Stand",
        brand: "HomeCentre",
        category: "home-furniture",
        extraCategories: [],
        price: 799,
        mrp: 1499,
        rating: 4.5,
        reviewsCount: 890,
        popularity: 80,
        createdAt: "2026-11-26",
        inStock: true,
        tag: "New Arrival",
        sections: ["recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/home-decoration/plant-pot/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/home-decoration/plant-pot/1.webp",
            "https://cdn.dummyjson.com/product-images/home-decoration/plant-pot/2.webp",
            "https://cdn.dummyjson.com/product-images/home-decoration/plant-pot/3.webp",
            "https://cdn.dummyjson.com/product-images/home-decoration/plant-pot/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Size", options: ["6-inch Tabletop", "8-inch Floor Pot"] },
        offers: ["Buy 2 Decor Items & Get 10% Extra Off"],
        description: "Minimalist glazed stoneware ceramic planter paired with a water-resistant bamboo stand and built-in bottom drainage hole with removable plug.",
        highlights: [
            "High-fired matte glazed stoneware ceramic",
            "Includes elevated solid bamboo cross-stand",
            "Bottom drainage hole with silicone plug",
            "Suits snake plants, pothos, and succulents"
        ],
        specifications: {
            "Material": "Glazed Ceramic & Natural Bamboo",
            "Diameter": "16 cm",
            "Drainage": "Yes (with removable plug)"
        },
        inTheBox: ["1 x Ceramic Planter Pot", "1 x Interlocking Wood Stand"],
        keywords: ["plant", "pot", "planter", "decor", "home", "furniture", "ceramic"],
        reviews: [
            { id: "r-pp-1", author: "Sneha Kulkarni (Sample)", rating: 5, date: "02 Dec 2026", comment: "Wrapped super securely in bubble foam. Looks chic on my study windowsill.", helpful: 7 }
        ]
    },

    /* ================= APPLIANCES ================= */
    {
        id: "microwave-oven",
        name: "IFB 25L Solo & Convection Countertop Microwave Oven",
        brand: "IFB",
        category: "appliances",
        extraCategories: ["home-furniture"],
        price: 9490,
        mrp: 13990,
        rating: 4.5,
        reviewsCount: 2740,
        popularity: 92,
        createdAt: "2026-10-22",
        inStock: true,
        tag: "32% Off",
        sections: ["bestSellers", "topDeals"],
        image: "https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/1.webp",
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/2.webp",
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/3.webp",
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Capacity", options: ["20 Litres", "25 Litres", "30 Litres"] },
        offers: ["Exchange old appliance for up to ₹1,500 off", "3-Year Magnetron Warranty"],
        description: "Versatile 25-litre stainless-steel cavity microwave oven with 71 auto-cook Indian & continental presets, rapid defrost, steam clean mode, and child safety lock.",
        highlights: [
            "25L family capacity — suitable for 3–5 members",
            "Stainless steel cavity for uniform heating & easy wipe-down",
            "Multi-stage cooking, weight defrost & child safety lock",
            "1 Year Comprehensive + 3 Years Magnetron Warranty"
        ],
        specifications: {
            "Capacity": "25 Litres",
            "Power Output": "900 W Microwave / 1400 W Convection",
            "Control Type": "Touch Key Pad + LED Display",
            "Turntable Diameter": "28.5 cm Glass Tray"
        },
        inTheBox: ["Microwave Oven", "Glass Turntable", "Grill Rack", "Starter Kit & Recipe Manual"],
        keywords: ["microwave", "oven", "kitchen", "appliances", "ifb", "cooking", "baking"],
        reviews: [
            { id: "r-mw-1", author: "Deepa Sharma (Sample)", rating: 5, date: "24 Nov 2026", comment: "Heats evenly and the auto-cook paneer tikka preset works surprisingly well!", helpful: 19 }
        ]
    },
    {
        id: "boxed-blender",
        name: "Philips ProMix 750W High-Speed Smoothie Blender",
        brand: "Philips",
        category: "appliances",
        extraCategories: ["home-furniture"],
        price: 3299,
        mrp: 4995,
        rating: 4.4,
        reviewsCount: 1860,
        popularity: 86,
        createdAt: "2026-11-05",
        inStock: true,
        tag: "Kitchen Star",
        sections: ["recommended"],
        image: "https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/1.webp",
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/2.webp",
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/3.webp",
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Jar Set", options: ["1.5L Main Jar", "1.5L + Chutney Grinder"] },
        offers: ["34% Off Kitchen Essentials"],
        description: "Powerful 750W copper-motor countertop blender featuring 6-fin hardened stainless-steel blades that crush ice, frozen fruits, and nut butters in seconds.",
        highlights: [
            "750W 100% pure copper motor with overload protection",
            "1.5L BPA-free shatterproof pitcher jar",
            "3 speed settings + dedicated Ice-Crush Pulse mode",
            "Detachable blades for effortless dishwasher cleaning"
        ],
        specifications: {
            "Power": "750 Watts",
            "Jar Capacity": "1.5 Litres",
            "Blade Material": "Food-Grade 304 Stainless Steel",
            "Warranty": "2 Years Brand Warranty"
        },
        inTheBox: ["Motor Base", "1.5L Blending Jar with Lid", "User Manual"],
        keywords: ["blender", "mixer", "smoothie", "philips", "kitchen", "appliances"],
        reviews: [
            { id: "r-bl-1", author: "Ankit Chawla (Sample)", rating: 4, date: "18 Nov 2026", comment: "Makes silky protein shakes and crushes ice cubes without struggling.", helpful: 11 }
        ]
    },
    {
        id: "electric-induction-stove",
        name: "Prestige Dual-Zone Rapid Electric Cooktop Stove",
        brand: "Prestige",
        category: "appliances",
        extraCategories: ["home-furniture"],
        price: 4499,
        mrp: 6995,
        rating: 4.5,
        reviewsCount: 1340,
        popularity: 83,
        createdAt: "2026-11-19",
        inStock: true,
        tag: "36% Off",
        sections: ["topDeals", "recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/1.webp",
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/2.webp",
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/3.webp",
            "https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Power", options: ["2000W Single", "2800W Dual Burner"] },
        offers: ["Save ₹2,496 + Free Delivery"],
        description: "Fast-heating compact electric cooktop with precise rotary temperature control, cool-touch side handles, anti-skid rubber feet, and auto thermal cut-off safety.",
        highlights: [
            "Works with all flat-bottom cookware (steel, iron, aluminum)",
            "5-level precise temperature dial with indicator lights",
            "Automatic overheat thermal protection",
            "Compact portable design ideal for hostels & modern kitchens"
        ],
        specifications: {
            "Wattage": "2000 W – 2800 W",
            "Voltage": "230V AC, 50Hz",
            "Body": "Powder-Coated Stainless Steel",
            "Warranty": "1 Year Prestige Warranty"
        },
        inTheBox: ["Electric Cooktop Stove", "Warranty Card & Manual"],
        keywords: ["stove", "induction", "cooktop", "electric", "prestige", "kitchen", "appliances"],
        reviews: [
            { id: "r-st-1", author: "Varun Nair (Sample)", rating: 5, date: "01 Dec 2026", comment: "Heats up super quickly and works with my regular frying pans too.", helpful: 9 }
        ]
    },

    /* ================= BEAUTY & PERSONAL CARE ================= */
    {
        id: "ck-one-fragrance",
        name: "Calvin Klein CK One Eau de Toilette Unisex Perfume (100 ml)",
        brand: "Calvin Klein",
        category: "beauty",
        extraCategories: ["accessories"],
        price: 3899,
        mrp: 5600,
        rating: 4.7,
        reviewsCount: 3180,
        popularity: 93,
        createdAt: "2026-10-19",
        inStock: true,
        tag: "Bestseller",
        sections: ["bestSellers", "trending"],
        image: "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/1.webp",
            "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/2.webp",
            "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Volume", options: ["50 ml", "100 ml", "200 ml"] },
        offers: ["100% Authentic Fragrance Guarantee", "30% Off MRP"],
        description: "Timeless crisp citrus-aromatic unisex Eau de Toilette blending bright bergamot, green tea accord, cardamom, and clean warm musk for effortless everyday freshness.",
        highlights: [
            "Top notes: Bergamot, Lemon, Mandarin & Green Tea",
            "Heart notes: Jasmine, Violet & Nutmeg",
            "Clean versatile scent suited for office & daytime wear",
            "Frosted minimalist glass bottle with spray atomizer"
        ],
        specifications: {
            "Concentration": "Eau de Toilette (EDT)",
            "Quantity": "100 ml",
            "Ideal For": "Men & Women (Unisex)",
            "Fragrance Family": "Fresh Citrus Aromatic"
        },
        inTheBox: ["1 x 100ml CK One Bottle", "Detachable Spray Atomizer"],
        keywords: ["perfume", "fragrance", "calvin klein", "ck one", "beauty", "personal care", "unisex"],
        reviews: [
            { id: "r-ck-1", author: "Aarav Bose (Sample)", rating: 5, date: "26 Nov 2026", comment: "Fresh, non-overpowering signature scent. Sealed authentic batch code verified.", helpful: 25 }
        ]
    },
    {
        id: "olay-body-wash",
        name: "Olay Ultra Moisture Shea Butter Nourishing Body Wash (650 ml)",
        brand: "Olay",
        category: "beauty",
        extraCategories: [],
        price: 599,
        mrp: 899,
        rating: 4.6,
        reviewsCount: 1750,
        popularity: 84,
        createdAt: "2026-11-01",
        inStock: true,
        tag: "33% Off",
        sections: ["recommended"],
        image: "https://cdn.dummyjson.com/product-images/skin-care/olay-ultra-moisture-shea-butter-body-wash/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/skin-care/olay-ultra-moisture-shea-butter-body-wash/1.webp",
            "https://cdn.dummyjson.com/product-images/skin-care/olay-ultra-moisture-shea-butter-body-wash/2.webp",
            "https://cdn.dummyjson.com/product-images/skin-care/olay-ultra-moisture-shea-butter-body-wash/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Size", options: ["350 ml", "650 ml Pump"] },
        offers: ["Beauty Combo: Buy 2 skincare items & get extra 5% off"],
        description: "Rich creamy lather infused with Vitamin B3 Complex (Niacinamide) and natural Shea Butter that locks in 24-hour hydration without leaving heavy residue.",
        highlights: [
            "Enriched with Vitamin B3 Complex & Natural Shea Butter",
            "Dermatologist-tested gentle pH-balanced cleanser",
            "Softens dry skin from the very first shower",
            "Paraben-free formula"
        ],
        specifications: {
            "Volume": "650 ml",
            "Skin Type": "Dry to Normal Skin",
            "Key Ingredients": "Niacinamide (Vit B3), Shea Butter",
            "Form": "Creamy Liquid Cleanser"
        },
        inTheBox: ["1 x 650ml Olay Ultra Moisture Body Wash"],
        keywords: ["olay", "body wash", "skincare", "shea butter", "beauty", "personal care"],
        reviews: [
            { id: "r-ol-1", author: "Simran Kaur (Sample)", rating: 5, date: "23 Nov 2026", comment: "Lifesaver in winter weather. Mild pleasant fragrance and keeps skin soft all day.", helpful: 12 }
        ]
    },
    {
        id: "vaseline-men-lotion",
        name: "Vaseline Men Fast-Absorbing Healing Body & Face Lotion (400 ml)",
        brand: "Vaseline",
        category: "beauty",
        extraCategories: [],
        price: 399,
        mrp: 549,
        rating: 4.5,
        reviewsCount: 2060,
        popularity: 82,
        createdAt: "2026-11-14",
        inStock: true,
        tag: "Daily Care",
        sections: ["recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/skin-care/vaseline-men-body-and-face-lotion/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/skin-care/vaseline-men-body-and-face-lotion/1.webp",
            "https://cdn.dummyjson.com/product-images/skin-care/vaseline-men-body-and-face-lotion/2.webp",
            "https://cdn.dummyjson.com/product-images/skin-care/vaseline-men-body-and-face-lotion/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Size", options: ["200 ml", "400 ml"] },
        offers: ["Save 27% on 400ml Value Bottle"],
        description: "Non-greasy micro-droplet Vaseline Jelly moisturizing lotion formulated to absorb in 15 seconds while repairing dry, rough skin on hands, body, and face.",
        highlights: [
            "Fast-absorbing non-sticky matte finish in 15 seconds",
            "Micro-droplets of Vaseline Jelly lock in moisture",
            "Suitable for daily face and body hydration",
            "Light fresh masculine scent"
        ],
        specifications: {
            "Quantity": "400 ml",
            "Skin Type": "All Skin Types",
            "Texture": "Lightweight Non-Greasy Lotion"
        },
        inTheBox: ["1 x 400ml Vaseline Men Lotion"],
        keywords: ["vaseline", "lotion", "moisturizer", "skincare", "beauty", "personal care", "men"],
        reviews: [
            { id: "r-vl-1", author: "Rahul Dutta (Sample)", rating: 4, date: "02 Dec 2026", comment: "Zero greasy feeling after applying and heals dry elbows in two days.", helpful: 8 }
        ]
    },

    /* ================= GROCERY ================= */
    {
        id: "nescafe-classic-coffee",
        name: "Nescafe Classic 100% Pure Instant Coffee Jar (200g)",
        brand: "Nescafe",
        category: "grocery",
        extraCategories: [],
        price: 585,
        mrp: 680,
        rating: 4.7,
        reviewsCount: 5420,
        popularity: 93,
        createdAt: "2026-10-08",
        inStock: true,
        tag: "Morning Pick",
        sections: ["bestSellers", "recommended"],
        image: "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp",
            "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=700&q=80",
            "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=700&q=80"
        ],
        coverMedia: false,
        variants: { label: "Jar Weight", options: ["90g Jar", "200g Saver Jar"] },
        offers: ["Grocery Pantry Deal: Free delivery above ₹499"],
        description: "Signature medium-dark roasted Robusta coffee granules crafted for bold aroma and rich crema — dissolves smoothly in both piping hot milk and chilled iced coffee.",
        highlights: [
            "100% pure natural coffee beans — zero chicory",
            "Medium-dark slow roast for unmistakable rich aroma",
            "Airtight glass aroma-lock jar keeps granules crisp",
            "Makes up to 100 delicious cups"
        ],
        specifications: {
            "Net Weight": "200 g",
            "Roast Level": "Medium-Dark",
            "Shelf Life": "18 Months",
            "Container": "Glass Jar"
        },
        inTheBox: ["1 x 200g Nescafe Classic Glass Jar"],
        keywords: ["coffee", "nescafe", "instant", "beverage", "grocery", "pantry"],
        reviews: [
            { id: "r-nc-1", author: "Abhishek Roy (Sample)", rating: 5, date: "29 Nov 2026", comment: "Fresh batch with long expiry date and well-cushioned glass jar packaging.", helpful: 16 }
        ]
    },
    {
        id: "pure-forest-honey",
        name: "Royal Harvest Wild Forest Raw Organic Honey (500g)",
        brand: "Royal Harvest",
        category: "grocery",
        extraCategories: [],
        price: 425,
        mrp: 599,
        rating: 4.6,
        reviewsCount: 1610,
        popularity: 85,
        createdAt: "2026-11-16",
        inStock: true,
        tag: "NMR Tested",
        sections: ["recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp",
            "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=700&q=80",
            "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=700&q=80"
        ],
        coverMedia: false,
        variants: { label: "Size", options: ["250g Jar", "500g Jar"] },
        offers: ["29% Off Organic Pantry Staples"],
        description: "Unprocessed multiflora raw forest honey harvested ethically from Himalayan foothills, NMR-tested for 100% purity with zero added sugar syrup.",
        highlights: [
            "NMR purity tested — zero C3/C4 sugar adulteration",
            "Naturally rich in enzymes, pollen & antioxidants",
            "Unheated & raw to preserve natural floral notes",
            "Reusable food-grade glass jar"
        ],
        specifications: {
            "Net Weight": "500 g",
            "Source": "Wild Multiflora Forest",
            "Dietary": "100% Vegetarian, Natural"
        },
        inTheBox: ["1 x 500g Raw Forest Honey Glass Jar"],
        keywords: ["honey", "organic", "raw", "grocery", "healthy", "royal harvest"],
        reviews: [
            { id: "r-hn-1", author: "Kavita Joshi (Sample)", rating: 5, date: "03 Dec 2026", comment: "Rich dark golden color and authentic floral taste. Great with warm lemon water.", helpful: 11 }
        ]
    },

    /* ================= SPORTS & FITNESS ================= */
    {
        id: "pro-cricket-helmet",
        name: "SG Pro Shield Titanium Grill Cricket Helmet",
        brand: "SG",
        category: "sports",
        extraCategories: [],
        price: 2199,
        mrp: 3299,
        rating: 4.6,
        reviewsCount: 1180,
        popularity: 87,
        createdAt: "2026-10-30",
        inStock: true,
        tag: "33% Off",
        sections: ["trending", "topDeals"],
        image: "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/1.webp",
            "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/2.webp",
            "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/3.webp",
            "https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Size", options: ["Medium (55–58cm)", "Large (58–62cm)"] },
        offers: ["Sports Fest: Extra ₹200 off on Sports orders above ₹2,000"],
        description: "High-impact polypropylene outer shell cricket helmet featuring shock-absorbent breathable EVA foam padding, hardened steel faceguard grill, and rear dial size adjuster.",
        highlights: [
            "Impact-resistant outer shell with sweat-wicking inner pads",
            "Powder-coated hardened face grill for unobstructed vision",
            "Multi-vent airflow channels keep head cool in summer matches",
            "Quick-release chin strap & rear adjustment wheel"
        ],
        specifications: {
            "Shell Material": "High-Impact Polypropylene",
            "Grill": "Hardened Steel / Alloy",
            "Weight": "760 g",
            "Vents": "6 Airflow Vents"
        },
        inTheBox: ["1 x SG Cricket Helmet", "Extra Sweatband", "Drawstring Carry Bag"],
        keywords: ["cricket", "helmet", "sports", "fitness", "sg", "batting", "gear"],
        reviews: [
            { id: "r-ch-2", author: "Yashwant Rana (Sample)", rating: 5, date: "25 Nov 2026", comment: "Snug secure fit and doesn't feel heavy while batting long innings.", helpful: 14 }
        ]
    },
    {
        id: "leather-baseball-glove",
        name: "Wilson Pro Fielding Genuine Leather Sports Glove",
        brand: "Wilson",
        category: "sports",
        extraCategories: [],
        price: 1899,
        mrp: 2999,
        rating: 4.5,
        reviewsCount: 640,
        popularity: 79,
        createdAt: "2026-10-15",
        inStock: true,
        tag: "37% Off",
        sections: ["recommended"],
        image: "https://cdn.dummyjson.com/product-images/sports-accessories/baseball-glove/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/sports-accessories/baseball-glove/1.webp",
            "https://cdn.dummyjson.com/product-images/sports-accessories/baseball-glove/2.webp",
            "https://cdn.dummyjson.com/product-images/sports-accessories/baseball-glove/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Hand", options: ["Right-Hand Throw", "Left-Hand Throw"] },
        offers: ["Free delivery on Sports gear"],
        description: "Pre-oiled full-grain leather fielding glove engineered for quick break-in, deep cushioned catch pocket, and reinforced rawhide lacing.",
        highlights: [
            "Soft pre-conditioned leather for fast break-in",
            "Reinforced double-stitched deep pocket",
            "Padded palm lining absorbs high-speed ball impact",
            "Adjustable wrist strap for custom fit"
        ],
        specifications: {
            "Size": "12.5 inch",
            "Material": "Full-Grain Leather",
            "Lacing": "Reinforced Rawhide"
        },
        inTheBox: ["1 x Wilson Leather Fielding Glove"],
        keywords: ["baseball", "glove", "wilson", "sports", "fitness", "leather"],
        reviews: [
            { id: "r-bg-2", author: "Nitin Sharma (Sample)", rating: 4, date: "12 Nov 2026", comment: "Soft leather feels game-ready within two practice sessions.", helpful: 6 }
        ]
    },
    {
        id: "puma-future-trainers",
        name: "Puma Future Rider Active Running & Training Shoes",
        brand: "Puma",
        category: "sports",
        extraCategories: ["mens-fashion", "fashion"],
        price: 4299,
        mrp: 7999,
        rating: 4.7,
        reviewsCount: 2940,
        popularity: 94,
        createdAt: "2026-11-17",
        inStock: true,
        tag: "46% Off",
        sections: ["bestSellers", "trending", "topDeals"],
        image: "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp",
            "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/2.webp",
            "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/3.webp",
            "https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Size (UK)", options: ["UK 7", "UK 8", "UK 9", "UK 10"] },
        offers: ["Flat 46% Off Puma Bestsellers", "10-Day Easy Exchange"],
        description: "Featherlight retro-modern running trainers powered by Puma's shock-absorbing Rider Foam midsole, breathable nylon-suede upper, and signature Federbein stud outsole.",
        highlights: [
            "Ultra-lightweight Rider Foam shock-absorbing midsole",
            "Breathable ripstop nylon with suede overlays",
            "High-traction Federbein studded rubber outsole",
            "Ideal for gym workouts, jogging & all-day wear"
        ],
        specifications: {
            "Upper": "Nylon Mesh & Suede",
            "Midsole": "IMEVA Rider Foam",
            "Activity": "Running, Gym & Everyday",
            "Warranty": "90 Days Brand Warranty"
        },
        inTheBox: ["1 Pair of Puma Future Rider Trainers", "Original Puma Box"],
        keywords: ["puma", "shoes", "trainers", "running", "sports", "fitness", "sneakers", "mens"],
        reviews: [
            { id: "r-pf-1", author: "Kunal Deshpande (Sample)", rating: 5, date: "03 Dec 2026", comment: "Crazy light on the feet and super bouncy cushioning for morning 5K runs.", helpful: 26 }
        ]
    },

    /* ================= TOYS & BABY ================= */
    {
        id: "swing-play-chair",
        name: "LittleJoy Hanging Macrame Kids & Nursery Swing Chair",
        brand: "LittleJoy",
        category: "toys-baby",
        extraCategories: ["home-furniture"],
        price: 1999,
        mrp: 3499,
        rating: 4.5,
        reviewsCount: 740,
        popularity: 81,
        createdAt: "2026-11-21",
        inStock: true,
        tag: "43% Off",
        sections: ["recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/1.webp",
            "https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/2.webp",
            "https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Color", options: ["Warm Cream", "Soft Grey"] },
        offers: ["Includes heavy-duty steel hanging S-hook"],
        description: "Hand-knotted braided cotton macrame swing seat with sturdy powder-coated steel hoop frame and plush washable cushion, great for kids' playrooms and cozy balcony corners.",
        highlights: [
            "Heavy-duty handwoven cotton cord & steel ring",
            "Supports up to 90 kg safely",
            "Soft removable cotton cushion included",
            "Easy indoor ceiling or outdoor branch mounting"
        ],
        specifications: {
            "Max Capacity": "90 kg",
            "Material": "100% Cotton Rope + Steel Frame",
            "Seat Diameter": "60 cm"
        },
        inTheBox: ["1 x Hanging Swing Chair", "1 x Cushion", "1 x Steel Hook"],
        keywords: ["swing", "kids", "baby", "toys", "nursery", "playroom", "chair"],
        reviews: [
            { id: "r-sw-1", author: "Swati Agarwal (Sample)", rating: 5, date: "30 Nov 2026", comment: "Sturdy braided ropes and my kids love reading books in it every evening.", helpful: 10 }
        ]
    },

    /* ================= BOOKS ================= */
    {
        id: "book-js-mastery",
        name: "Eloquent JavaScript (Modern Web Programming Paperback)",
        brand: "No Starch Press",
        category: "books",
        extraCategories: [],
        price: 549,
        mrp: 899,
        rating: 4.8,
        reviewsCount: 1680,
        popularity: 90,
        createdAt: "2026-11-10",
        inStock: true,
        tag: "Bestseller",
        sections: ["bestSellers", "recommended"],
        image: "https://covers.openlibrary.org/b/isbn/9781593279509-L.jpg",
        gallery: [
            "https://covers.openlibrary.org/b/isbn/9781593279509-L.jpg",
            "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=700&q=80",
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=700&q=80"
        ],
        coverMedia: false,
        variants: { label: "Format", options: ["Paperback", "Hardcover Collector"] },
        offers: ["Books Deal: Extra 10% off on buying 2+ books"],
        description: "Hands-on beginner-to-pro guide covering Vanilla JavaScript fundamentals, DOM manipulation, event architecture, localStorage state management, and real web application engineering.",
        highlights: [
            "472 pages with annotated real-world code walkthroughs",
            "Covers ES6+, DOM, Events, Async JS & project exercises",
            "High-contrast matte print pages easy on the eyes"
        ],
        specifications: {
            "Author": "Marijn Haverbeke",
            "Publisher": "No Starch Press",
            "Pages": "472 Pages",
            "Language": "English",
            "ISBN-13": "978-1593279509"
        },
        inTheBox: ["1 x Paperback Book", "Quick-Reference Syntax Bookmark"],
        keywords: ["book", "books", "javascript", "eloquent", "coding", "programming", "web", "study"],
        reviews: [
            { id: "r-bk-1", author: "Shubham Verma (Sample)", rating: 5, date: "04 Dec 2026", comment: "Explains DOM events and arrays with real storefront examples instead of dry theory!", helpful: 28 }
        ]
    },
    {
        id: "book-mindful-habits",
        name: "Atomic Habits: Tiny Changes, Remarkable Results (Paperback)",
        brand: "Penguin Random House",
        category: "books",
        extraCategories: [],
        price: 399,
        mrp: 699,
        rating: 4.9,
        reviewsCount: 8410,
        popularity: 96,
        createdAt: "2026-10-27",
        inStock: true,
        tag: "43% Off",
        sections: ["bestSellers", "trending", "topDeals"],
        image: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
        gallery: [
            "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
            "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700&q=80",
            "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=700&q=80"
        ],
        coverMedia: false,
        variants: { label: "Format", options: ["Paperback", "Hardcover"] },
        offers: ["Save 43% on #1 Global Bestseller"],
        description: "Proven practical blueprint for building lasting daily routines, breaking bad habits, and compounding tiny 1% improvements across career, study, and personal health.",
        highlights: [
            "320 pages of research-backed habit frameworks",
            "Includes end-of-chapter practical action checklists",
            "Crisp cream archival paper print quality"
        ],
        specifications: {
            "Author": "James Clear",
            "Publisher": "Penguin Random House",
            "Pages": "320 Pages",
            "Language": "English",
            "ISBN-13": "978-0735211292"
        },
        inTheBox: ["1 x Paperback Book"],
        keywords: ["book", "books", "atomic habits", "james clear", "self help", "productivity", "reading"],
        reviews: [
            { id: "r-bk-2", author: "Meghna Kapoor (Sample)", rating: 5, date: "22 Nov 2026", comment: "Easy to read in one weekend and the chapter summaries make it super practical.", helpful: 19 }
        ]
    },
    {
        id: "book-sapiens-history",
        name: "Sapiens: A Brief History of Humankind (International Edition)",
        brand: "Vintage Publishing",
        category: "books",
        extraCategories: [],
        price: 449,
        mrp: 699,
        rating: 4.8,
        reviewsCount: 5120,
        popularity: 91,
        createdAt: "2026-11-24",
        inStock: true,
        tag: "Top Pick",
        sections: ["recommended", "recentlyAdded"],
        image: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
        gallery: [
            "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=700&q=80",
            "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700&q=80"
        ],
        coverMedia: false,
        variants: { label: "Format", options: ["Paperback", "Illustrated Hardcover"] },
        offers: ["36% Off International Bestsellers"],
        description: "Sweeping, thought-provoking exploration of how Homo sapiens shaped societies, language, commerce, science, and modern civilization across 100,000 years.",
        highlights: [
            "512 pages spanning cognitive, agricultural & scientific revolutions",
            "Translated into 65+ languages worldwide",
            "Durable matte paperback binding"
        ],
        specifications: {
            "Author": "Yuval Noah Harari",
            "Publisher": "Vintage Publishing",
            "Pages": "512 Pages",
            "Language": "English",
            "ISBN-13": "978-0062316097"
        },
        inTheBox: ["1 x Paperback Book"],
        keywords: ["book", "books", "sapiens", "history", "harari", "non-fiction", "reading"],
        reviews: [
            { id: "r-bk-3", author: "Vivek Malhotra (Sample)", rating: 5, date: "05 Dec 2026", comment: "Fascinating perspective on human history. Clean print and zero damaged corners.", helpful: 15 }
        ]
    },

    /* ================= AUTOMOTIVE ================= */
    {
        id: "kawasaki-z800-edition",
        name: "Kawasaki Z800 Streetfighter Booking Voucher & Riding Kit",
        brand: "Kawasaki",
        category: "automotive",
        extraCategories: [],
        price: 49999,
        mrp: 55000,
        rating: 4.8,
        reviewsCount: 410,
        popularity: 86,
        createdAt: "2026-11-09",
        inStock: true,
        tag: "Auto Exclusive",
        sections: ["trending"],
        image: "https://cdn.dummyjson.com/product-images/motorcycle/kawasaki-z800/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/motorcycle/kawasaki-z800/1.webp",
            "https://cdn.dummyjson.com/product-images/motorcycle/kawasaki-z800/2.webp",
            "https://cdn.dummyjson.com/product-images/motorcycle/kawasaki-z800/3.webp",
            "https://cdn.dummyjson.com/product-images/motorcycle/kawasaki-z800/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Color", options: ["Candy Green", "Metallic Black"] },
        offers: ["Online Booking Benefit: ₹5,001 instant showroom voucher discount"],
        description: "Priority dealership booking token for the inline-four Kawasaki Z800 streetfighter, bundled with a genuine Kawasaki protective bike cover and paddock stand voucher.",
        highlights: [
            "806cc Liquid-Cooled Inline-Four Engine architecture",
            "Dual-Channel ABS + Aggressive Streetfighter styling",
            "Redeemable at authorized partner dealerships",
            "Includes genuine bike cover & riding keychain kit"
        ],
        specifications: {
            "Engine Class": "806 cc Inline-4",
            "Braking": "Dual-Channel ABS Discs",
            "Fuel Tank": "17 Litres",
            "Booking Type": "Online Showroom Booking (Demo)"
        },
        inTheBox: ["Digital Dealership Booking Confirmation", "Genuine Bike Cover", "Owner Welcome Kit"],
        keywords: ["kawasaki", "bike", "motorcycle", "automotive", "2 wheeler", "z800", "vehicle"],
        reviews: [
            { id: "r-kz-1", author: "Ritesh Deshmukh (Sample)", rating: 5, date: "28 Nov 2026", comment: "Smooth online booking flow and saved ₹5,000 straight on the dealership quote.", helpful: 11 }
        ]
    },
    {
        id: "urban-city-scooter",
        name: "Vespa Urban Glide 125cc City Scooter (Online Booking)",
        brand: "Vespa",
        category: "automotive",
        extraCategories: [],
        price: 25000,
        mrp: 29000,
        rating: 4.5,
        reviewsCount: 730,
        popularity: 83,
        createdAt: "2026-11-23",
        inStock: true,
        tag: "City Commuter",
        sections: ["recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/motorcycle/scooter-motorcycle/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/motorcycle/scooter-motorcycle/1.webp",
            "https://cdn.dummyjson.com/product-images/motorcycle/scooter-motorcycle/2.webp",
            "https://cdn.dummyjson.com/product-images/motorcycle/scooter-motorcycle/3.webp",
            "https://cdn.dummyjson.com/product-images/motorcycle/scooter-motorcycle/4.webp"
        ],
        coverMedia: false,
        variants: { label: "Color", options: ["Pearl White", "Crimson Red", "Matte Blue"] },
        offers: ["Instant ₹4,000 Festival Booking Offer"],
        description: "Stylish retro-modern 125cc city scooter online booking deposit featuring fuel-injected silent start, USB mobile charging port, under-seat helmet storage, and CBS braking.",
        highlights: [
            "125cc BS6 Fuel-Injected Engine — up to 50 km/l mileage",
            "22L under-seat storage with built-in USB charger",
            "Combined Braking System (CBS) + LED headlamp",
            "Complimentary ISI-certified half-face helmet"
        ],
        specifications: {
            "Engine": "125 cc Single Cylinder",
            "Mileage": "~50 km/l",
            "Storage": "22 Litres Under-Seat",
            "Booking Type": "Online Showroom Booking (Demo)"
        },
        inTheBox: ["Booking Confirmation Pass", "Complimentary ISI Helmet Voucher"],
        keywords: ["scooter", "vespa", "automotive", "2 wheeler", "commuter", "vehicle"],
        reviews: [
            { id: "r-sc-1", author: "Anjali Mishra (Sample)", rating: 5, date: "03 Dec 2026", comment: "Light handling in city traffic and very refined silent engine start.", helpful: 8 }
        ]
    },

    /* ================= ACCESSORIES ================= */
    {
        id: "apple-watch-gold",
        name: "Apple Watch Series 4 Gold Aluminium Smartwatch (44mm GPS)",
        brand: "Apple",
        category: "accessories",
        extraCategories: ["electronics"],
        price: 24999,
        mrp: 36900,
        rating: 4.7,
        reviewsCount: 3290,
        popularity: 93,
        createdAt: "2026-10-21",
        inStock: true,
        tag: "32% Off",
        sections: ["bestSellers", "topDeals"],
        image: "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/1.webp",
            "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/2.webp",
            "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Case Size", options: ["40mm GPS", "44mm GPS"] },
        offers: ["Save ₹11,901 + No Cost EMI available"],
        description: "Edge-to-edge Retina OLED smartwatch with electrical & optical heart sensors, Fall Detection, swimproof 50m water resistance, and customizable fitness Activity rings.",
        highlights: [
            "44mm LTPO OLED Retina Display",
            "Optical & Electrical Heart Rate Sensors + Fall Detection",
            "Swimproof up to 50 meters + built-in GPS",
            "Magnetic fast-charging puck included"
        ],
        specifications: {
            "Case Material": "Gold Anodized Aluminium",
            "Water Resistance": "50m Swimproof",
            "Sensors": "Heart Rate, ECG, Gyroscope, GPS",
            "Battery Life": "Up to 18 Hours"
        },
        inTheBox: ["Apple Watch Gold Case", "Sport Band (S/M & M/L)", "1m Magnetic Charging Cable"],
        keywords: ["apple", "watch", "smartwatch", "gold", "fitness", "accessories", "electronics"],
        reviews: [
            { id: "r-aw-1", author: "Pratiksha Nair (Sample)", rating: 5, date: "27 Nov 2026", comment: "Gold aluminium shade looks classy with both workout gear and ethnic wear.", helpful: 23 }
        ]
    },
    {
        id: "classic-sunglasses",
        name: "Ray-Style UV400 Polarized Matte Black Sunglasses",
        brand: "Vincent Chase",
        category: "accessories",
        extraCategories: ["fashion"],
        price: 1199,
        mrp: 2499,
        rating: 4.5,
        reviewsCount: 2410,
        popularity: 87,
        createdAt: "2026-11-06",
        inStock: true,
        tag: "52% Off",
        sections: ["trending", "topDeals"],
        image: "https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/1.webp",
            "https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/2.webp",
            "https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Lens Tint", options: ["Jet Black Polarized", "Smoke Grey"] },
        offers: ["Flat 52% Off + Free Hard Case & Cloth"],
        description: "Featherlight UV400 polarized sunglasses engineered to block 100% UVA/UVB rays and eliminate harsh highway glare while driving or traveling.",
        highlights: [
            "100% UV400 protection + anti-glare polarized lenses",
            "Lightweight scratch-resistant polycarbonate frame",
            "Comfortable integrated nose pads for all-day wear",
            "Unisex timeless wayfarer geometry"
        ],
        specifications: {
            "Lens Width": "54 mm",
            "UV Protection": "UV400 Polarized",
            "Frame Material": "TR90 Lightweight Polymer",
            "Ideal For": "Unisex"
        },
        inTheBox: ["1 x Polarized Sunglasses", "Hard Protective Case", "Microfiber Cleaning Cloth"],
        keywords: ["sunglasses", "glasses", "eyewear", "polarized", "black", "accessories", "fashion"],
        reviews: [
            { id: "r-sg-1", author: "Mohit Saini (Sample)", rating: 5, date: "24 Nov 2026", comment: "Huge difference while driving in afternoon sun. Fits snug without pinching ears.", helpful: 15 }
        ]
    },
    {
        id: "brown-leather-watch",
        name: "Fossil Heritage Brown Leather Strap Analog Watch",
        brand: "Fossil",
        category: "accessories",
        extraCategories: ["mens-fashion", "fashion"],
        price: 5499,
        mrp: 8995,
        rating: 4.6,
        reviewsCount: 1870,
        popularity: 89,
        createdAt: "2026-10-17",
        inStock: true,
        tag: "39% Off",
        sections: ["recommended"],
        image: "https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/1.webp",
            "https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/2.webp",
            "https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Strap Color", options: ["Saddle Brown", "Dark Espresso"] },
        offers: ["2-Year International Watch Warranty"],
        description: "Minimalist brushed-steel analog wristwatch paired with a stitched genuine brown leather strap, scratch-resistant mineral glass crystal, and 5 ATM water resistance.",
        highlights: [
            "Precision Japanese Quartz movement",
            "Genuine stitched leather strap with quick-release pins",
            "50m (5 ATM) water-resistant stainless steel case",
            "Arrives in collector presentation tin"
        ],
        specifications: {
            "Dial Diameter": "42 mm",
            "Movement": "Quartz Analog",
            "Strap Material": "Genuine Leather",
            "Water Resistance": "5 ATM (50m)"
        },
        inTheBox: ["1 x Analog Wristwatch", "Collector Metal Tin", "Warranty Booklet"],
        keywords: ["watch", "analog", "leather", "fossil", "mens", "accessories", "fashion"],
        reviews: [
            { id: "r-lw-1", author: "Tarun Khanna (Sample)", rating: 5, date: "19 Nov 2026", comment: "Clean dial that dresses up formal shirts effortlessly. Leather strap softens nicely.", helpful: 12 }
        ]
    },

    /* ================= TRAVEL & LUGGAGE ================= */
    {
        id: "white-travel-backpack",
        name: "Skybags Urban Chic Water-Resistant Travel Backpack (24L)",
        brand: "Skybags",
        category: "travel-luggage",
        extraCategories: ["accessories", "womens-fashion"],
        price: 2199,
        mrp: 3999,
        rating: 4.5,
        reviewsCount: 1560,
        popularity: 88,
        createdAt: "2026-11-13",
        inStock: true,
        tag: "45% Off",
        sections: ["trending", "recommended", "recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/1.webp",
            "https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/2.webp",
            "https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/3.webp"
        ],
        coverMedia: false,
        variants: { label: "Color", options: ["Pearl White", "Charcoal Slate"] },
        offers: ["Travel Sale: Flat 45% Off + 1 Year Warranty"],
        description: "Sleek wipe-clean faux-leather cabin backpack engineered with a padded 15.6-inch laptop sleeve, hidden passport back pocket, luggage trolley pass-through strap, and water-resistant zippers.",
        highlights: [
            "24L cabin-friendly capacity fits 15.6-inch laptops",
            "Water-resistant wipe-clean exterior material",
            "Hidden anti-theft rear passport & wallet pocket",
            "Ergonomic padded shoulder straps"
        ],
        specifications: {
            "Capacity": "24 Litres",
            "Dimensions": "43 × 30 × 15 cm",
            "Laptop Compatibility": "Up to 15.6 inches",
            "Weight": "720 g"
        },
        inTheBox: ["1 x Skybags 24L Travel Backpack"],
        keywords: ["backpack", "bag", "travel", "luggage", "skybags", "cabin", "laptop bag"],
        reviews: [
            { id: "r-tb-1", author: "Niharika Sen (Sample)", rating: 5, date: "02 Dec 2026", comment: "Took this on a 3-day Goa trip — fit my laptop, toiletries, and 2 outfits cleanly under the flight seat!", helpful: 17 }
        ]
    },
    {
        id: "magsafe-travel-powerbank",
        name: "Apple MagSafe Snap-On Wireless Travel Power Bank",
        brand: "Apple",
        category: "travel-luggage",
        extraCategories: ["electronics", "accessories"],
        price: 7999,
        mrp: 10900,
        rating: 4.6,
        reviewsCount: 1490,
        popularity: 86,
        createdAt: "2026-11-25",
        inStock: true,
        tag: "Flight Safe",
        sections: ["topDeals", "recentlyAdded"],
        image: "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-magsafe-battery-pack/1.webp",
        gallery: [
            "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-magsafe-battery-pack/1.webp",
            "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-magsafe-battery-pack/2.webp"
        ],
        coverMedia: false,
        variants: { label: "Color", options: ["Classic White"] },
        offers: ["Cabin-baggage approved Li-ion battery pack"],
        description: "Compact snap-on magnetic wireless battery pack designed for cable-free travel charging. Perfectly aligned magnets keep it locked securely to your phone while on flights or commutes.",
        highlights: [
            "Snap-on magnetic alignment — zero tangled travel cables",
            "Up to 15W fast wireless charging when plugged in",
            "Intelligent thermal management protects battery health",
            "Airline cabin baggage compliant compact profile"
        ],
        specifications: {
            "Charging Type": "MagSafe / Qi Wireless",
            "Max Output": "Up to 15W (Wired Passthrough)",
            "Weight": "114 g",
            "Airline Safe": "Yes (Cabin Baggage)"
        },
        inTheBox: ["1 x MagSafe Battery Pack", "Safety Guide"],
        keywords: ["powerbank", "battery", "magsafe", "apple", "travel", "luggage", "charger", "accessories"],
        reviews: [
            { id: "r-mp-1", author: "Siddharth Rao (Sample)", rating: 4, date: "04 Dec 2026", comment: "Super handy on flights when you don't want dangling cables in your pocket.", helpful: 13 }
        ]
    },
    {
        id: "cabin-hardshell-trolley",
        name: "American Tourister Polycarbonate 55cm Cabin Trolley Suitcase",
        brand: "American Tourister",
        category: "travel-luggage",
        extraCategories: [],
        price: 3699,
        mrp: 7200,
        rating: 4.6,
        reviewsCount: 3140,
        popularity: 92,
        createdAt: "2026-11-26",
        inStock: true,
        tag: "49% Off",
        sections: ["bestSellers", "topDeals", "recentlyAdded"],
        image: "https://images.unsplash.com/photo-1581553680321-4fffae59fccd?w=700&q=80",
        gallery: [
            "https://images.unsplash.com/photo-1581553680321-4fffae59fccd?w=700&q=80",
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&q=80"
        ],
        coverMedia: false,
        variants: { label: "Size", options: ["Cabin 55cm", "Medium 68cm", "Large 78cm"] },
        offers: ["Travel Sale: 49% Off + 3-Year International Warranty"],
        description: "Scratch-resistant polycarbonate hardshell cabin trolley featuring 360-degree whisper spinner wheels, recessed TSA combination lock, multi-stage telescopic handle, and zippered mesh interior dividers.",
        highlights: [
            "Lightweight 100% impact-resistant polycarbonate shell",
            "4 dual-wheel 360° smooth silent spinners",
            "Built-in 3-digit recessed TSA number lock",
            "Airline cabin overhead-bin compliant 55cm size"
        ],
        specifications: {
            "Dimensions": "55 × 38 × 23 cm",
            "Weight": "2.6 kg",
            "Lock Type": "Recessed TSA Number Lock",
            "Warranty": "3 Years International"
        },
        inTheBox: ["1 x 55cm Hardshell Cabin Suitcase", "Warranty Card"],
        keywords: ["suitcase", "trolley", "luggage", "travel", "cabin", "american tourister", "bag"],
        reviews: [
            { id: "r-tr-1", author: "Aditi Joshi (Sample)", rating: 5, date: "06 Dec 2026", comment: "Glides effortlessly across airport terminals and handles rough baggage handling without dents.", helpful: 21 }
        ]
    }
];

window.STORE_CATEGORIES = STORE_CATEGORIES;
window.FEATURED_BRANDS = FEATURED_BRANDS;
window.STORE_PRODUCTS = STORE_PRODUCTS;
