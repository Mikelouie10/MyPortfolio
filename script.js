// Theme toggle with persistence
(function(){
	const toggle = document.getElementById('theme-toggle');
	if(!toggle) return;
	toggle.addEventListener('click', () => {
		const isDark = document.documentElement.classList.toggle('dark');
		localStorage.setItem('theme', isDark ? 'dark' : 'light');
	});
})();

// Year in footer
(function(){
	const y = document.getElementById('year');
	if(y) y.textContent = new Date().getFullYear();
})();

// Smooth nav active state (optional minimal)
(function(){
	const links = document.querySelectorAll('.nav-links a');
	links.forEach(a => a.addEventListener('click', () => {
		if (document.activeElement) document.activeElement.blur();
	}));
})();

// Typing effect for hero
(function(){
	const el = document.querySelector('.typed');
	if(!el) return;
	const phrases = [
		'clean and interactive websites',
		'fast and accessible experiences',
		'responsive, modern interfaces'
	];
	let idx = 0;
	let char = 0;
	let deleting = false;
	const typingSpeed = 60;
	const pause = 1400;

	function tick(){
		const phrase = phrases[idx];
		if(!deleting){
			char++;
			el.textContent = phrase.slice(0, char);
			if(char === phrase.length){
				deleting = true;
				return setTimeout(tick, pause);
			}
			return setTimeout(tick, typingSpeed);
		}else{
			char--;
			el.textContent = phrase.slice(0, char);
			if(char === 0){
				deleting = false;
				idx = (idx + 1) % phrases.length;
			}
			return setTimeout(tick, typingSpeed * 0.6);
		}
	}
	setTimeout(tick, 800);
})();

// Scroll progress bar
(function(){
	const bar = document.getElementById('progress-bar');
	if(!bar) return;
	function update(){
		const h = document.documentElement;
		const max = h.scrollHeight - h.clientHeight;
		const val = max > 0 ? (h.scrollTop / max) * 100 : 0;
		bar.style.width = val + '%';
	}
	update();
	window.addEventListener('scroll', update, {passive:true});
	window.addEventListener('resize', update);
})();

// Scroll reveal animations using IntersectionObserver
(function(){
	const items = document.querySelectorAll('.reveal');
	if(!('IntersectionObserver' in window)){
		items.forEach(el => el.classList.add('in-view'));
		return;
	}
	const io = new IntersectionObserver((entries) => {
		entries.forEach(entry => {
			if(entry.isIntersecting){
				entry.target.classList.add('in-view');
				io.unobserve(entry.target);
			}
		});
	},{threshold: 0.15});
	items.forEach(el => io.observe(el));
})();

// Background particles (subtle)
(function(){
	const canvas = document.getElementById('bg-particles');
	if(!canvas) return;
	const ctx = canvas.getContext('2d');
	let width, height, particles;
	const count = 60;
	function resize(){
		width = canvas.width = window.innerWidth;
		height = canvas.height = window.innerHeight;
		particles = new Array(count).fill(0).map(() => ({
			x: Math.random() * width,
			y: Math.random() * height,
			r: Math.random() * 1.6 + 0.4,
			dx: (Math.random() - 0.5) * 0.4,
			dy: (Math.random() - 0.5) * 0.4,
			alpha: Math.random() * 0.5 + 0.2
		}));
	}
	function step(){
		ctx.clearRect(0,0,width,height);
		for(const p of particles){
			p.x += p.dx; p.y += p.dy;
			if(p.x < -10) p.x = width + 10; if(p.x > width + 10) p.x = -10;
			if(p.y < -10) p.y = height + 10; if(p.y > height + 10) p.y = -10;
			ctx.beginPath();
			const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r*6);
			grad.addColorStop(0, `rgba(110,231,255,${p.alpha})`);
			grad.addColorStop(1, 'rgba(110,231,255,0)');
			ctx.fillStyle = grad;
			ctx.arc(p.x, p.y, p.r*6, 0, Math.PI*2);
			ctx.fill();
		}
		requestAnimationFrame(step);
	}
	if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
		resize();
		step();
		window.addEventListener('resize', resize);
	}
})();

// Subtle parallax for elements with data-parallax attribute
(function(){
	if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const els = document.querySelectorAll('[data-parallax]');
	if(!els.length) return;
	function onScroll(){
		const top = window.pageYOffset || document.documentElement.scrollTop;
		els.forEach(el => {
			const factor = parseFloat(el.getAttribute('data-parallax')) || 0.15;
			el.style.transform = `translateY(${top * factor * 0.2}px)`;
		});
	}
	onScroll();
	window.addEventListener('scroll', onScroll, {passive:true});
})();
