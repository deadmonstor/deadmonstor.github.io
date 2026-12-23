<!DOCTYPE html>
<html lang="en">

<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>{{title}} | Joshua Mobley</title>
	<link rel="canonical" href="{{canonical}}">
	<meta name="description" content="{{description}}">
	<meta name="author" content="Joshua Mobley">
{{meta}}
	<link rel="icon" href="{{root}}assets/img/favicon.ico" type="image/x-icon">
	<link rel="preload" as="image" href="{{headerImage}}" fetchpriority="high">
	<link rel="preload" as="font" type="font/woff2" href="{{root}}assets/fonts/lato-400.woff2" crossorigin>
	<link rel="preload" as="font" type="font/woff2" href="{{root}}assets/fonts/lato-700.woff2" crossorigin>
	<link rel="stylesheet" href="{{root}}assets/css/bootstrap.min.css">
	<link rel="stylesheet" href="{{root}}assets/css/font-awesome.min.css">
	<link rel="stylesheet" href="{{root}}assets/css/prism.css">
	<link rel="stylesheet" href="{{root}}assets/css/style.css">
	<link rel="stylesheet" href="{{root}}assets/css/style-responsives.css">
	<link rel="stylesheet" href="{{root}}assets/css/blog.css">
	<script async src="https://www.googletagmanager.com/gtag/js?id=G-QPWGYQJDTC"></script>
	<script>
		window.dataLayer = window.dataLayer || [];
		function gtag() { dataLayer.push(arguments); }
		gtag('js', new Date());

		gtag('config', 'G-QPWGYQJDTC');
	</script>
</head>

<body class="blog-page">
	<header id="navigation">
		{{nav}}
	</header>
	<main id="main-content">
{{main}}
	</main>
	<a href="#" id="back-to-top" class="back-to-top" aria-label="Back to top"><i class="fa fa-arrow-up" aria-hidden="true"></i></a>
	<footer id="footer-post">
		<div class="container text-center">
			<ul class="social-icons-footer">
				<li><a target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/in/joshua-mobley/" aria-label="LinkedIn"><i class="fa fa-linkedin"></i></a></li>
				<li><a target="_blank" rel="noopener noreferrer" href="https://twitter.com/deadmonstors" aria-label="Twitter"><i class="fa fa-twitter"></i></a></li>
				<li><a target="_blank" rel="noopener noreferrer" href="https://github.com/deadmonstor" aria-label="GitHub"><i class="fa fa-github"></i></a></li>
				<li><a target="_blank" rel="noopener noreferrer" href="https://steamcommunity.com/id/deadmonstor" aria-label="Steam"><i class="fa fa-steam"></i></a></li>
			</ul>
			<p>© <script>document.write(new Date().getFullYear());</script> Joshua Mobley</p>
		</div>
	</footer>
	<script defer src="{{root}}assets/js/jquery.js"></script>
	<script defer src="{{root}}assets/js/bootstrap.min.js"></script>
	<script defer src="{{root}}assets/js/prism.js"></script>
	<script defer src="{{root}}assets/js/main.js"></script>
	<script defer src="{{root}}assets/js/blog.js"></script>
</body>

</html>
