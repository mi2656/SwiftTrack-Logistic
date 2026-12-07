<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>SwiftTrack Logistics</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header>
<div class="logo">
<span>📦</span>
       SwiftTrack
</div>
<nav>
<a href="#home">Home</a>
<a href="#tracking">Track Package</a>
<a href="#about">About</a>
</nav>
</header>

<!-- HOME -->
<section id="home" class="hero">
<div class="hero-content">
<p class="small-title">SWIFTTRACK LOGISTICS</p>
<h1>
           Track your package.<br>
<span>Every step of the way.</span>
</h1>
<p>
           A modern package tracking system designed
           for today's e-commerce world.
</p>
<a href="#tracking" class="button">
           Track Your Package
</a>
</div>
</section>

<!-- TRACKING -->
<section id="tracking" class="tracking-section">
<div class="section-title">
<p>PACKAGE TRACKING</p>
<h2>Where is your package?</h2>
<span>Enter your tracking number below.</span>
</div>
<div class="tracking-box">
<input
           type="text"
           id="trackingInput"
           placeholder="Example: STL-2026-00125"
>
<button onclick="trackPackage()">
           Track Package
</button>
</div>
<p class="examples">
       Try:
<b>STL-2026-00125</b>,
<b>STL-2026-00126</b>,
       or
<b>STL-2026-00127</b>
</p>

<!-- RESULTS -->
<div id="result" class="result hidden">
<div class="result-header">
<div>
<p class="label">TRACKING NUMBER</p>
<h3 id="trackingNumber"></h3>
</div>
<div id="statusBadge" class="status-badge"></div>
</div>

<div class="package-info">
<div>
<p>PRODUCT</p>
<strong id="product"></strong>
</div>
<div>
<p>CURRENT LOCATION</p>
<strong id="location"></strong>
</div>
<div>
<p>ESTIMATED DELIVERY</p>
<strong id="delivery"></strong>
</div>
<div>
<p>SHIPPING METHOD</p>
<strong id="shipping"></strong>
</div>
</div>

<!-- TIMELINE -->
<h3 class="timeline-title">
           Shipment Progress
</h3>
<div class="timeline">
<div class="timeline-step" id="step1">
<div class="circle">✓</div>
<p>Order Placed</p>
</div>
<div class="line"></div>
<div class="timeline-step" id="step2">
<div class="circle">✓</div>
<p>Processing</p>
</div>
<div class="line"></div>
<div class="timeline-step" id="step3">
<div class="circle">✓</div>
<p>Shipped</p>
</div>
<div class="line"></div>
<div class="timeline-step" id="step4">
<div class="circle">●</div>
<p>In Transit</p>
</div>
<div class="line"></div>
<div class="timeline-step" id="step5">
<div class="circle">○</div>
<p>Out for Delivery</p>
</div>
<div class="line"></div>
<div class="timeline-step" id="step6">
<div class="circle">○</div>
<p>Delivered</p>
</div>
</div>

<!-- HISTORY -->
<h3 class="history-title">
           Tracking History
</h3>
<div id="history"></div>
</div>
</section>

<!-- ABOUT -->
<section id="about" class="about-section">
<div>
<p class="small-title">
           ABOUT SWIFTTRACK
</p>
<h2>
           Logistics built for
           e-commerce.
</h2>
<p>
           SwiftTrack is a fictional logistics company created
           as a Capstone project to demonstrate how technology
           has changed the logistics industry.
</p>
<p>
           Modern e-commerce depends on warehouses, inventory
           systems, transportation networks, package tracking,
           and last-mile delivery.
</p>
</div>
</section>

<footer>
<div class="logo">
       📦 SwiftTrack
</div>
<p>
       Capstone Project — How E-Commerce Changed Logistics
</p>
</footer>

<script src="script.js"></script>
</body>
</html>
