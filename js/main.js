// Theme toggle with persistence
(function(){
	const toggle = document.getElementById('theme-toggle');
	if(!toggle) return;
	toggle.addEventListener('click', () => {
		const isDark = document.documentElement.classList.toggle('dark');
		localStorage.setItem('theme', isDark ? 'dark' : 'light');
	});
})();

// Project detail modal + image lightbox
(function(){
	const modal = document.getElementById('project-modal');
	const lightbox = document.getElementById('image-lightbox');
	if(!modal || !lightbox) return;

	const dialog = modal.querySelector('.modal-dialog');
	const titleEl = document.getElementById('project-modal-title');
	const roleEl = document.getElementById('project-modal-role');
	const techEl = document.getElementById('project-modal-tech');
	const descEl = document.getElementById('project-modal-desc');
	const featuresEl = document.getElementById('project-modal-features');
	const impactEl = document.getElementById('project-modal-impact');
	const galleryEl = document.getElementById('project-modal-gallery');

	const lbImg = document.getElementById('lightbox-img');
	const lbCaption = document.getElementById('lightbox-caption');
	const lbCounter = document.getElementById('lightbox-counter');
	const lbFrame = document.getElementById('lightbox-frame');
	const lbPrev = document.getElementById('lightbox-prev');
	const lbNext = document.getElementById('lightbox-next');
	const lbZoomIn = document.getElementById('lightbox-zoom-in');
	const lbZoomOut = document.getElementById('lightbox-zoom-out');
	const lbZoomReset = document.getElementById('lightbox-zoom-reset');

	let lbImages = [];
	let lbIndex = 0;
	let lbTitle = '';
	let lbScale = 1;

	function parseImages(projectEl){
		const csv = projectEl.getAttribute('data-images') || '';
		return csv.split(',').map(s => s.trim()).filter(Boolean);
	}

	function openLightbox(images, startIndex, title){
		if(!images.length || !lbImg) return;
		lbImages = images;
		lbIndex = Math.max(0, Math.min(startIndex, images.length - 1));
		lbTitle = title || 'Project';
		lbScale = 1;
		applyZoom();
		updateLightboxSlide();
		lightbox.style.display = 'flex';
		lightbox.setAttribute('aria-hidden', 'false');
		document.body.style.overflow = 'hidden';
		const showNav = lbImages.length > 1;
		if(lbPrev) lbPrev.style.display = showNav ? '' : 'none';
		if(lbNext) lbNext.style.display = showNav ? '' : 'none';
	}

	function updateLightboxSlide(){
		const src = lbImages[lbIndex];
		lbImg.src = src;
		lbImg.alt = `${lbTitle} — image ${lbIndex + 1} of ${lbImages.length}`;
		if(lbCaption) lbCaption.textContent = lbTitle;
		if(lbCounter) lbCounter.textContent = `${lbIndex + 1} / ${lbImages.length}`;
	}

	function closeLightbox(){
		lightbox.setAttribute('aria-hidden', 'true');
		lightbox.style.display = 'none';
		lbImg.removeAttribute('src');
		lbImages = [];
		if(modal.style.display !== 'flex') document.body.style.overflow = '';
	}

	function applyZoom(){
		if(lbFrame) lbFrame.style.transform = `scale(${lbScale})`;
	}

	function stepLightbox(delta){
		if(!lbImages.length) return;
		lbIndex = (lbIndex + delta + lbImages.length) % lbImages.length;
		lbScale = 1;
		applyZoom();
		updateLightboxSlide();
	}

	function openModal(projectEl){
		const title = projectEl.getAttribute('data-title') || '';
		const role = projectEl.getAttribute('data-role') || '';
		const tech = projectEl.getAttribute('data-tech') || '';
		const desc = projectEl.getAttribute('data-description') || '';
		const featuresRaw = projectEl.getAttribute('data-features') || '';
		const impact = projectEl.getAttribute('data-impact') || '';
		const images = parseImages(projectEl);

		titleEl.textContent = title;
		roleEl.textContent = role ? `Role: ${role}` : '';
		roleEl.style.display = role ? '' : 'none';
		techEl.textContent = tech ? `Technologies: ${tech}` : '';
		techEl.style.display = tech ? '' : 'none';
		descEl.textContent = desc;
		impactEl.textContent = impact;
		impactEl.style.display = impact ? '' : 'none';

		featuresEl.innerHTML = '';
		featuresRaw.split('|').map(s => s.trim()).filter(Boolean).forEach(line => {
			const li = document.createElement('li');
			li.textContent = line;
			featuresEl.appendChild(li);
		});
		const featuresHeading = document.getElementById('project-modal-features-heading');
		if(featuresHeading){
			const show = featuresEl.children.length > 0;
			featuresHeading.style.display = show ? '' : 'none';
			featuresEl.style.display = show ? '' : 'none';
		}
		const impactHeading = document.getElementById('project-modal-impact-heading');
		if(impactHeading) impactHeading.style.display = impact ? '' : 'none';

		galleryEl.innerHTML = '';
		const galleryHeading = document.getElementById('project-modal-gallery-heading');
		if(galleryHeading) galleryHeading.style.display = images.length ? '' : 'none';
		galleryEl.style.display = images.length ? '' : 'none';

		images.forEach((src, i) => {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'modal-gallery-thumb';
			const img = document.createElement('img');
			img.loading = 'lazy';
			img.src = src;
			img.alt = `${title} thumbnail ${i + 1}`;
			btn.appendChild(img);
			btn.addEventListener('click', () => {
				openLightbox(images, i, title);
				closeModal();
			});
			galleryEl.appendChild(btn);
		});

		modal.style.display = 'flex';
		modal.setAttribute('aria-hidden', 'false');
		document.body.style.overflow = 'hidden';
		setTimeout(() => dialog.classList.add('in'), 0);
	}

	function closeModal(){
		dialog.classList.remove('in');
		modal.setAttribute('aria-hidden', 'true');
		modal.style.display = 'none';
		if(lightbox.style.display !== 'flex') document.body.style.overflow = '';
	}

	modal.addEventListener('click', (e) => {
		if(e.target.closest('[data-close-modal]')) closeModal();
	});

	lightbox.addEventListener('click', (e) => {
		if(e.target.closest('[data-lightbox-close]')) closeLightbox();
	});

	if(lbPrev) lbPrev.addEventListener('click', (e) => { e.stopPropagation(); stepLightbox(-1); });
	if(lbNext) lbNext.addEventListener('click', (e) => { e.stopPropagation(); stepLightbox(1); });
	if(lbZoomIn) lbZoomIn.addEventListener('click', (e) => {
		e.stopPropagation();
		lbScale = Math.min(3, Math.round((lbScale + 0.25) * 100) / 100);
		applyZoom();
	});
	if(lbZoomOut) lbZoomOut.addEventListener('click', (e) => {
		e.stopPropagation();
		lbScale = Math.max(1, Math.round((lbScale - 0.25) * 100) / 100);
		applyZoom();
	});
	if(lbZoomReset) lbZoomReset.addEventListener('click', (e) => {
		e.stopPropagation();
		lbScale = 1;
		applyZoom();
	});

	window.addEventListener('keydown', (e) => {
		if(lightbox.style.display === 'flex'){
			if(e.key === 'Escape'){ e.preventDefault(); closeLightbox(); return; }
			if(lbImages.length > 1 && e.key === 'ArrowLeft'){ e.preventDefault(); stepLightbox(-1); return; }
			if(lbImages.length > 1 && e.key === 'ArrowRight'){ e.preventDefault(); stepLightbox(1); return; }
			return;
		}
		if(e.key === 'Escape' && modal.style.display === 'flex') closeModal();
	});

	document.querySelectorAll('.project').forEach(card => {
		const images = parseImages(card);
		const title = card.getAttribute('data-title') || 'Project';
		const hit = card.querySelector('.project-image-hit');
		if(hit && images.length){
			hit.addEventListener('click', (e) => {
				e.preventDefault();
				e.stopPropagation();
				const main = card.querySelector('.project-image');
				const mainSrc = main ? (main.getAttribute('src') || '') : '';
				let start = images.indexOf(mainSrc);
				if(start < 0) start = 0;
				openLightbox(images, start, title);
			});
		}

		const content = card.querySelector('.project-content');
		if(content){
			content.addEventListener('click', (e) => {
				const a = e.target.closest('a');
				if(a && (a.getAttribute('href') || '').startsWith('#')) return;
				if(e.target.closest('.project-open')) return;
				openModal(card);
			});
		}

		const btn = card.querySelector('.project-open');
		if(btn){
			btn.addEventListener('click', (e) => {
				e.stopPropagation();
				openModal(card);
			});
		}
	});
})();

// Year in footer
(function(){
	const y = document.getElementById('year');
	if(y) y.textContent = new Date().getFullYear();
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
	let idx = 0, char = 0, deleting = false;
	const typingSpeed = 60, pause = 1400;
	function tick(){
		const phrase = phrases[idx];
		if(!deleting){
			char++; el.textContent = phrase.slice(0, char);
			if(char === phrase.length){ deleting = true; return setTimeout(tick, pause); }
			return setTimeout(tick, typingSpeed);
		}else{
			char--; el.textContent = phrase.slice(0, char);
			if(char === 0){ deleting = false; idx = (idx + 1) % phrases.length; }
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

// Scroll reveal animations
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

// Enhanced background particles with mouse interaction
(function(){
	const canvas = document.getElementById('bg-particles');
	if(!canvas) return;
	const ctx = canvas.getContext('2d');
	let width, height, particles, mouse = { x: 0, y: 0 };
	const count = 80;
	
	function resize(){
		width = canvas.width = window.innerWidth;
		height = canvas.height = window.innerHeight;
		particles = new Array(count).fill(0).map(() => ({
			x: Math.random() * width,
			y: Math.random() * height,
			r: Math.random() * 2 + 0.5,
			dx: (Math.random() - 0.5) * 0.3,
			dy: (Math.random() - 0.5) * 0.3,
			alpha: Math.random() * 0.4 + 0.1,
			baseAlpha: Math.random() * 0.4 + 0.1,
			pulse: Math.random() * Math.PI * 2
		}));
	}
	
	function step(){
		ctx.clearRect(0, 0, width, height);
		
		// Update particles
		for(const p of particles){
			// Mouse interaction
			const dx = mouse.x - p.x;
			const dy = mouse.y - p.y;
			const distance = Math.sqrt(dx * dx + dy * dy);
			
			if(distance < 150){
				const force = (150 - distance) / 150;
				p.x -= dx * force * 0.01;
				p.y -= dy * force * 0.01;
				p.alpha = Math.min(0.8, p.baseAlpha + force * 0.3);
			} else {
				p.alpha = p.baseAlpha;
			}
			
			// Pulsing effect
			p.alpha *= (0.8 + 0.2 * Math.sin(p.pulse));
			p.pulse += 0.02;
			
			// Movement
			p.x += p.dx;
			p.y += p.dy;
			
			// Boundary wrapping
			if(p.x < -20) p.x = width + 20;
			if(p.x > width + 20) p.x = -20;
			if(p.y < -20) p.y = height + 20;
			if(p.y > height + 20) p.y = -20;
			
			// Draw particle
			ctx.beginPath();
			const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 8);
			grad.addColorStop(0, `rgba(0, 212, 255, ${p.alpha})`);
			grad.addColorStop(0.5, `rgba(139, 92, 246, ${p.alpha * 0.5})`);
			grad.addColorStop(1, 'rgba(0, 212, 255, 0)');
			ctx.fillStyle = grad;
			ctx.arc(p.x, p.y, p.r * 8, 0, Math.PI * 2);
			ctx.fill();
		}
		
		// Draw connections between nearby particles
		ctx.strokeStyle = 'rgba(0, 212, 255, 0.1)';
		ctx.lineWidth = 1;
		for(let i = 0; i < particles.length; i++){
			for(let j = i + 1; j < particles.length; j++){
				const p1 = particles[i];
				const p2 = particles[j];
				const dx = p1.x - p2.x;
				const dy = p1.y - p2.y;
				const distance = Math.sqrt(dx * dx + dy * dy);
				
				if(distance < 120){
					const alpha = (120 - distance) / 120 * 0.3;
					ctx.globalAlpha = alpha;
					ctx.beginPath();
					ctx.moveTo(p1.x, p1.y);
					ctx.lineTo(p2.x, p2.y);
					ctx.stroke();
				}
			}
		}
		ctx.globalAlpha = 1;
		
		requestAnimationFrame(step);
	}
	
	// Mouse tracking
	document.addEventListener('mousemove', (e) => {
		mouse.x = e.clientX;
		mouse.y = e.clientY;
	});
	
	if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
		resize();
		step();
		window.addEventListener('resize', resize);
	}
})();

// Subtle parallax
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

// Enhanced skill progress animations
(function(){
	const skills = document.querySelectorAll('.skill');
	if(!skills.length) return;
	
	const observer = new IntersectionObserver((entries) => {
		entries.forEach(entry => {
			if(entry.isIntersecting){
				const progressBar = entry.target.querySelector('.progress span');
				if(progressBar){
					const value = progressBar.style.getPropertyValue('--value');
					progressBar.style.setProperty('--value', '0%');
					setTimeout(() => {
						progressBar.style.setProperty('--value', value);
					}, 300);
				}
				observer.unobserve(entry.target);
			}
		});
	}, { threshold: 0.5 });
	
	skills.forEach(skill => observer.observe(skill));
})();

// Enhanced contact form with validation and animations
(function(){
	const form = document.querySelector('.contact-form');
	if(!form) return;
	
	const inputs = form.querySelectorAll('input, textarea');
	const submitBtn = form.querySelector('button[type="submit"]');
	
	// Form validation
	function validateField(field){
		const value = field.value.trim();
		const type = field.type;
		let isValid = true;
		let message = '';
		
		if(field.hasAttribute('required') && !value){
			isValid = false;
			message = 'This field is required';
		} else if(type === 'email' && value){
			const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
			if(!emailRegex.test(value)){
				isValid = false;
				message = 'Please enter a valid email address';
			}
		}
		
		// Update field appearance
		field.classList.toggle('error', !isValid);
		field.classList.toggle('valid', isValid && value);
		
		// Show/hide error message
		let errorEl = field.parentNode.querySelector('.error-message');
		if(!isValid && message){
			if(!errorEl){
				errorEl = document.createElement('span');
				errorEl.className = 'error-message';
				field.parentNode.appendChild(errorEl);
			}
			errorEl.textContent = message;
		} else if(errorEl){
			errorEl.remove();
		}
		
		return isValid;
	}
	
	// Add validation styles
	const style = document.createElement('style');
	style.textContent = `
		.error-message {
			color: var(--error);
			font-size: 0.85rem;
			margin-top: 4px;
			animation: slideDown 0.3s ease;
		}
		input.error, textarea.error {
			border-color: var(--error);
			box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
		}
		input.valid, textarea.valid {
			border-color: var(--success);
			box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
		}
		@keyframes slideDown {
			from { opacity: 0; transform: translateY(-5px); }
			to { opacity: 1; transform: translateY(0); }
		}
	`;
	document.head.appendChild(style);
	
	// Real-time validation
	inputs.forEach(input => {
		input.addEventListener('blur', () => validateField(input));
		input.addEventListener('input', () => {
			input.classList.remove('error', 'valid');
			const errorEl = input.parentNode.querySelector('.error-message');
			if(errorEl) errorEl.remove();
		});
	});
	
	// Form submission
	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		
		// Validate all fields
		let allValid = true;
		inputs.forEach(input => {
			if(!validateField(input)) allValid = false;
		});
		
		if(!allValid) return;
		
		// Show loading state
		const originalText = submitBtn.textContent;
		submitBtn.textContent = 'Sending...';
		submitBtn.disabled = true;
		submitBtn.classList.add('loading');
		
		try {
			// Simulate form submission (replace with actual endpoint)
			await new Promise(resolve => setTimeout(resolve, 2000));
			
			// Success state
			submitBtn.textContent = 'Message Sent!';
			submitBtn.classList.remove('loading');
			submitBtn.style.background = 'var(--success)';
			
			// Reset form
			form.reset();
			inputs.forEach(input => input.classList.remove('valid', 'error'));
			
			// Reset button after delay
			setTimeout(() => {
				submitBtn.textContent = originalText;
				submitBtn.disabled = false;
				submitBtn.style.background = '';
			}, 3000);
			
		} catch (error) {
			// Error state
			submitBtn.textContent = 'Error - Try Again';
			submitBtn.style.background = 'var(--error)';
			setTimeout(() => {
				submitBtn.textContent = originalText;
				submitBtn.disabled = false;
				submitBtn.style.background = '';
			}, 3000);
		}
	});
})();

// AI Agent Terminal
(function(){
	const output = document.getElementById('terminal-output');
	const input = document.getElementById('terminal-input');
	const shortcuts = document.querySelectorAll('.terminal-shortcuts .chip');
	if(!output || !input) return;

	const nl = '\n';
	const prompt = 'C:\\\Users\\MikeLouie>'; // visual only
	const db = {
		help: `Available commands:${nl}- about${nl}- skills${nl}- projects${nl}- contact${nl}- clear${nl}- resume${nl}- social`,
		about: `Name: Mike Louie M. Orbe${nl}Focus: IT Specialist + Web Developer (RFID, access control, full-stack delivery)${nl}Location: Muntinlupa, Philippines${nl}${nl}For tooling and languages, see the Tech Stack and Skills sections on this page.`,
		skills: `Professional strengths:${nl}- RFID + access control integration${nl}- Field deployment and support${nl}- Fiber / media-converter network setups${nl}${nl}Programming languages and tooling live in the Tech Stack section.`,
		projects: `Highlights:${nl}${nl}🚗 Vehicle service tracking — Ford Alabang internship${nl}   Live status board, SDD / non-SDD flows, RBAC${nl}${nl}📊 Inventory + analytics thesis${nl}   Prescriptive + descriptive reporting, GitHub collaboration${nl}${nl}⌨️ Portfolio terminal (this site)${nl}   Keyboard-first navigation for quick facts`,
		contact: `Get in Touch:${nl}📧 Email: orbemike1922@gmail.com${nl}📱 Phone: +63 991-618-7930${nl}📍 Location: Muntinlupa, Philippines${nl}${nl}I'm always open to discussing new opportunities and collaborations!`,
		resume: `On-page resume:${nl}- Work experience, education, tech stack, and skills are all in dedicated sections above.${nl}- Project write-ups include impact statements in the detail modal.${nl}${nl}Tip: click any project photo for a full-screen preview.`,
		social: `Connect with me:${nl}🐙 GitHub: @mikelouieorbe${nl}💼 LinkedIn: Mike Louie Orbe${nl}🐦 Twitter: @mikelouie_dev${nl}${nl}Feel free to reach out for collaborations or just to say hi!`
	};

	function appendLine(text){
		output.textContent += (output.textContent ? nl : '') + text;
		output.scrollTop = output.scrollHeight;
	}

	function typeResponse(text, i = 0){
		if(i === 0) appendLine('');
		const current = output.textContent;
		function step(j){
			if(j > text.length) return;
			output.textContent = current + text.slice(0, j);
			output.scrollTop = output.scrollHeight;
			requestAnimationFrame(() => setTimeout(() => step(j+1), 20));
		}
		step(0);
	}

	function run(cmd){
		const c = (cmd || '').trim().toLowerCase();
		if(!c) return;
		appendLine(`${prompt} ${cmd}`);
		if(c === 'clear'){ output.textContent = ''; return; }
		const res = db[c] || `Command not found: ${c}${nl}Type 'help' to see available commands.`;
		setTimeout(() => typeResponse(res), 300);
	}

	input.addEventListener('keydown', (e) => {
		if(e.key === 'Enter'){
			e.preventDefault();
			run(input.value);
			input.value = '';
		}
	});
	shortcuts.forEach(btn => btn.addEventListener('click', () => run(btn.getAttribute('data-cmd') || '')));

	// Initial greeting and help hint
	setTimeout(() => {
		appendLine('Windows PowerShell');
		appendLine('Copyright (C) Microsoft Corporation. All rights reserved.');
		appendLine('');
		appendLine(`${prompt} help`);
		typeResponse(db.help);
	}, 500);
})();


