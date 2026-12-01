-- Run this in Supabase SQL Editor.
-- Purpose: allow Geoshop "View Details" modal to load Specifications, Resources, and multiple Images from DB.

alter table public.orders
  add column if not exists rejection_reason text;

alter table public.products
  add column if not exists specifications jsonb,
  add column if not exists resources jsonb;

-- Ensure images column exists and defaults to an array.
alter table public.products
  add column if not exists images text[] default '{}';

-- Backfill images[] from existing single-image columns when needed.
update public.products
set images = array_remove(array[coalesce(image_url, image)], null)
where (images is null or cardinality(images) = 0)
  and (image_url is not null or image is not null);

-- GeoShop catalogue seed: 17 products.
-- Prices/ratings/reviews are retained only where supplied in the user's original SQL.
-- NULL prices must be allowed by public.products.price.
-- Upload missing product photos to the public product-images bucket, then update images.
-- Upload datasheets to product-docs and add their public URLs to resources.
-- Plain INSERT: run once only to avoid duplicate rows.

INSERT INTO public.products
(name, category, rating, reviews, description, images, badge, price, in_stock, specifications, resources)
VALUES
(
'CHCNAV Vi-Li i100 GNSS Receiver','GNSS Receivers',4.8,45,
'Visual-LiDAR GNSS RTK receiver combining LiDAR scanning, visual surveying and SFix 2.0 positioning for obstructed and GNSS-denied environments.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-ViLi-i100.png'],
'Bestseller',850000,true,
'[{"title":"Positioning","items":["GNSS RTK receiver","RTK accuracy: 8 mm (catalogue)","SFix 2.0: 5 cm in GNSS-denied areas","Consistent 5 cm accuracy in obstructed areas"]},
{"title":"LiDAR","items":["Built-in LiDAR: approximately 860,000 points/sec","Contactless survey: 5 cm at 15 m","Instant earthwork volume measurement"]},
{"title":"Visual Surveying","items":["Four cameras","AR stakeout","Visual survey and 3D modelling"]},
{"title":"Durability","items":["IP67 protection","Survives 2 m pole drop"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV RS10 Handheld SLAM 3D Laser Scanner','Laser Scanners',4.3,9,
'Handheld SLAM 3D laser scanner integrated with GNSS RTK for mobile mapping and 3D data capture.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-RS10.jpg'],
NULL,18000,true,
'[{"title":"Laser Scanner","items":["Range: 0.05–120 m","Maximum measurement rate: 320,000 points/sec","Three 15 MP cameras"]},{"title":"Positioning","items":["RTK accuracy: H 8 mm, V 15 mm","PPK accuracy: H 3 mm, V 5 mm","High-precision static accuracy: H 2.5 mm, V 3.5 mm","Static and rapid static accuracy: H 2.5 mm, V 5 mm"]},{"title":"IMU","items":["Automatic IMU initialization"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV i93 GNSS Receiver','GNSS Receivers',4.2,7,
'GNSS receiver with dual-camera video photogrammetry, IMU tilt compensation, visual navigation, stakeout and 3D modelling.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-i93.jpg'],
NULL,12000,true,
'[{"title":"Positioning","items":["RTK accuracy: 8 mm","Static accuracy: 2.5 mm","Fast Fix and steady RTK performance"]},{"title":"Visual Surveying","items":["Dual-camera video photogrammetry","Visual navigation and stakeout","Visual survey and 3D modelling","IMU/tilt compensation up to 60°"]},{"title":"Physical","items":["Battery life: up to 36 operating hours","Survives 2 m pole drop"]},{"title":"Compatibility","items":["Compatible with any CORS","Landstar 8 software"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV i89 GNSS Receiver','GNSS Receivers',0,0,
'Compact, lightweight GNSS receiver with automatic IMU tilt compensation, visual navigation, surveying and 3D modelling.',
ARRAY[]::text[],NULL,NULL,true,
'[{"title":"Positioning","items":["RTK accuracy: 8 mm","Static accuracy: 2.5 mm","IMU/tilt compensation up to 60°","Fast Fix and steady RTK performance"]},{"title":"Visual Surveying","items":["Visual navigation and stakeout","Visual survey and 3D modelling"]},{"title":"Physical","items":["Battery: up to 16.5 hours","18 W fast charge; full charge in approximately 3 hours","Survives 2 m pole drop"]},{"title":"Compatibility","items":["Compatible with any CORS","Landstar 8 software"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV i73 GNSS Receiver','GNSS Receivers',0,0,
'Compact, lightweight and pocket-sized GNSS receiver with IMU tilt compensation for field surveying.',
ARRAY[]::text[],NULL,NULL,true,
'[{"title":"Positioning","items":["RTK accuracy: 8 mm","Static accuracy: 2.5 mm","IMU/tilt compensation up to 60°","Fast Fix and steady RTK performance"]},{"title":"Physical","items":["Weight: approximately 0.73 kg"]},{"title":"Compatibility","items":["Compatible with any CORS","Landstar 8 software"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV i73+ GNSS Receiver','GNSS Receivers',4.1,5,
'Compact 1408-channel GNSS receiver with built-in UHF modem and IMU tilt compensation for base and rover workflows.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-i73+.jpg'],
NULL,8500,true,
'[{"title":"GNSS","items":["1408-channel GNSS: GPS, GLONASS, Galileo, BeiDou, QZSS and SBAS"]},{"title":"Positioning","items":["RTK accuracy: 8 mm","IMU/tilt compensation up to 60°"]},{"title":"Connectivity","items":["Built-in UHF modem: 410–470 MHz Rx/Tx","Base and rover operation"]},{"title":"Physical","items":["Weight: approximately 0.73 kg","Battery: up to 24 hours as RTK rover","IP67 protection","Survives 2 m pole drop"]},{"title":"Compatibility","items":["Compatible with any CORS","Landstar 8 software"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV i50 GNSS Receiver','GNSS Receivers',0,0,
'GNSS RTK receiver designed for reliable satellite tracking and efficient field surveying.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-i50.jpg']::text[],NULL,NULL,true,
'[{"title":"Satellite Tracking","items":["GPS, GLONASS, Galileo, BeiDou, SBAS and QZSS"]},{"title":"Positioning","items":["RTK accuracy: 8 mm","Static accuracy: 2.5 mm","Fast Fix and steady RTK performance"]},{"title":"Compatibility","items":["Compatible with any CORS","Landstar 8 software"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV iBase GNSS Base Receiver','GNSS Receivers',4.5,36,
'Integrated GNSS base receiver with internal UHF radio for RTK base and rover applications.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-ibase.png'],
NULL,210000,true,
'[{"title":"Positioning","items":["RTK accuracy: 8 mm","Static accuracy: 2.5 mm"]},{"title":"Radio","items":["Internal UHF radio: 450–470 MHz Rx/Tx","Typical range: up to 8 km; up to 25 km under optimal conditions"]},{"title":"Physical","items":["Battery: up to 15 hours","IP67 waterproof and dustproof"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV i83 Pro GNSS Receiver','GNSS Receivers',0,0,
'Smart, versatile IMU-RTK receiver for advanced surveying, tilt compensation and network RTK workflows.',
ARRAY[]::text[],NULL,NULL,true,
'[{"title":"Positioning","items":["RTK accuracy: 8 mm","PPK accuracy: 3 mm","High-precision static accuracy: 2.5 mm","Automatic IMU/tilt compensation up to 60°"]},{"title":"Physical","items":["Weight: 1.15 kg","Built-in 9900 mAh non-removable battery","Survives 2 m pole drop"]},{"title":"Network RTK","items":["VRS, FKP and MAC"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV i76 GNSS Receiver','GNSS Receivers',4.1,5,
'Palm-sized GNSS receiver integrating IMU and dual cameras for visual assistance, AR stakeout and surveying.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-i76.jpg'],
NULL,8500,true,
'[{"title":"Visual Surveying","items":["Dual 2 MP cameras, 90° ± 3° field of view","AR overlay for road centreline review","CAD AR visual stakeout","Visual stakeout accuracy: 8 mm"]},{"title":"Positioning","items":["RTK accuracy: 8 mm","IMU/tilt compensation up to 60°"]},{"title":"Physical","items":["9600 mAh battery","Operating time: up to 22 hours","Full charge: approximately 4.5 hours","Survives 2 m pole drop"]},{"title":"Software","items":["Landstar software"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV CTS-M100 Total Station','Total Stations',4.4,10,
'Precision total station for angle and distance measurement in surveying, setting-out and engineering applications.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-cts-m100.png'],
NULL,45000,true,
'[{"title":"Measurements","items":["Angular accuracy: 2 arc-seconds","Prism range: up to 5000 m","Reflectorless range: up to 1500 m"]},{"title":"Display","items":["Screen: 3.1 inches","LCD: 240 × 160"]},{"title":"Physical","items":["Battery life: up to 8 hours"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV CTS-A100 Total Station','Total Stations',4.9,48,
'Android-based total station for accurate angle and distance measurement in surveying and engineering projects.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-cts-a100.png'],
'Premium',120000,true,
'[{"title":"Measurements","items":["Angular accuracy: 2 arc-seconds","Prism range: up to 5000 m","Reflectorless range: up to 1500 m"]},{"title":"Display","items":["Screen: 5 inches","Resolution: 1280 × 720"]},{"title":"System","items":["Operating system: Android"]},{"title":"Physical","items":["Battery life: up to 8 hours"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV CTS-112R4 Total Station','Total Stations',0,0,
'Total station with high EDM performance, reflectorless measurement and a rugged industrial design.',
ARRAY[]::text[],NULL,NULL,true,
'[{"title":"Measurements","items":["Reflectorless range: up to 1000 m","Angular accuracy: 2 arc-seconds"]},{"title":"Design","items":["Dual-face keyboards","Built-in laser plummet"]},{"title":"Storage","items":["Internal: 4 MB","External: 32 GB"]},{"title":"Power","items":["Rechargeable lithium battery","Operating time: up to 16 hours"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV X500 UAV','Drones',4.6,15,
'Professional quadcopter UAV for elevation measurement and aerial surveying, with high payload capacity and integrated flight-control capabilities.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-x500-uav.png'],
'Professional Multirotor Drone',950000,true,
'[{"title":"Platform","items":["Type: Quadcopter","Payload: up to 5 kg"]},{"title":"Flight Performance","items":["Flight time: up to 50 minutes with CHCNAV AA10","Double hot-swap battery system with charging station"]},{"title":"Sensors","items":["Camera","IMU","Obstacle avoidance","vSLAM"]},{"title":"Control","items":["CHCNAV SmartGo flight-control software"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV LT800H GNSS Field Controller','Field Controllers',0,0,
'Rugged Android field controller for GNSS surveying and field data collection, with cellular connectivity and expandable storage.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-lt800h-controller.jpg']::text[],NULL,NULL,true,
'[{"title":"Operating System","items":["Android 12.0","GMS certified"]},{"title":"Memory and Storage","items":["RAM: 6 GB","ROM: 128 GB","MicroSD expansion: up to 256 GB"]},{"title":"Positioning","items":["RTK accuracy: 2 cm","SBAS accuracy: less than 1 m"]},{"title":"Connectivity","items":["4G network"]},{"title":"Physical","items":["IP67 dust and water resistance","9000 mAh battery","Battery life: approximately 8 hours","Weight: 570 g"]}]'::jsonb,'[]'::jsonb
),
(
'GeoMax ZAL124 Automatic Level Machine','Level Machines',0,0,
'Automatic optical level for construction and surveying, featuring an air-damped compensator, fine adjustment and splash-resistant housing.',
ARRAY[]::text[],NULL,NULL,true,
'[{"title":"Accuracy","items":["2.0 mm per 1 km double levelling"]},{"title":"Optics and Measurement","items":["Magnification: 24×","Short target distance: less than 1 m","Distance threads for optical distance measurement and simple terrain surveys"]},{"title":"Operation","items":["Air-damped automatic compensator","Horizontal angle graduated circle","Two-sided endless fine drive","Staking heights"]},{"title":"Physical","items":["Weight: approximately 1500 g","IP54 splash-resistant housing","Inclination range: ±15°","Dragonfly: 8 minutes / 2 mm"]}]'::jsonb,'[]'::jsonb
),
(
'CHCNAV APACHE 6 Multibeam Marine Drone','Marine Survey Equipment',0,0,
'High-end unmanned surface vessel solution for multibeam hydrographic surveying and high-resolution bathymetry in offshore, coastal, inland water and lake environments.',
ARRAY['https://qovphbyowvbmcynhqfxa.supabase.co/storage/v1/object/public/product-images/chcnav-apache-6.jpg']::text[],NULL,NULL,true,
'[{"title":"Hydrographic Survey","items":["Optimized for NORBIT iWBMSe, iWBMS and iWBMSh-STX multibeam echosounders","Turnkey multibeam USV solution for high-resolution bathymetry"]},{"title":"Vessel Design","items":["Triple-hulled design","Dual detachable floating bodies for stability in rapid currents","Removable floats for shoals, channels and shallow rivers"]},{"title":"Optional LiDAR","items":["Optional NORBIT iLiDAR terrestrial mapping sensor","Combined marine and terrestrial 3D survey","Up to 300,000 points/sec","30 × 360-degree coverage"]},{"title":"Deployment","items":["Polyester carbon fibre and Kevlar fibre-glass construction","Weight: approximately 15 kg without sensors","Designed for deployment by two operators"]}]'::jsonb,'[]'::jsonb
);