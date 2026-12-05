/* All interactions use the markup in index.html and also work from a local file. */
(() => {
	'use strict';

	// The original Stellar template also loads this file for its entrance transition.
	window.addEventListener('load', () => document.body.classList.remove('is-preload'));

	const themeSwitch = document.querySelector('#dark-mode');
	if (themeSwitch) {
		const applyTheme = () => {
			document.body.dataset.theme = themeSwitch.checked ? 'dark' : 'light';
		};
		themeSwitch.addEventListener('change', applyTheme);
		applyTheme();
	}

	// Mark the section crossing the reading line below the sticky nav.
	const nav = document.querySelector('#nav');
	if (nav) {
		const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
		const sections = links.map(link => document.querySelector(link.hash));
		function markCurrentSection() {
			const readingLine = nav.offsetHeight + window.innerHeight * 0.22;
			let current = 0;
			sections.forEach((section, index) => {
				if (section.getBoundingClientRect().top <= readingLine) current = index;
			});
			if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
				current = sections.length - 1;
			}
			if (links[current].hasAttribute('aria-current')) return;
			links.forEach((link, index) => {
				if (index === current) link.setAttribute('aria-current', 'location');
				else link.removeAttribute('aria-current');
			});
		}
		window.addEventListener('scroll', markCurrentSection, { passive: true });
		window.addEventListener('resize', markCurrentSection);
		markCurrentSection();
	}

	// Parallax only affects the decoration and follows the live motion preference.
	const field = document.querySelector('.orbital-field');
	if (field && window.matchMedia) {
		const motion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
		function shiftField(event) {
			const x = (event.clientX / window.innerWidth - 0.5) * 28;
			const y = (event.clientY / window.innerHeight - 0.5) * 20;
			field.style.setProperty('--orbit-x', x + 'px');
			field.style.setProperty('--orbit-y', y + 'px');
		}
		function applyMotion() {
			if (motion.matches) {
				window.addEventListener('pointermove', shiftField, { passive: true });
			} else {
				window.removeEventListener('pointermove', shiftField);
				field.style.removeProperty('--orbit-x');
				field.style.removeProperty('--orbit-y');
			}
		}
		applyMotion();
		motion.addEventListener('change', applyMotion);
	}

	function selectTab(tabs, selected) {
		tabs.forEach(tab => {
			const active = tab === selected;
			tab.setAttribute('aria-selected', String(active));
			tab.tabIndex = active ? 0 : -1;
			document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
		});
	}

	// Native dialogs handle Escape and background focus. Reopen at the first milestone.
	document.querySelectorAll('.card-link').forEach(trigger => {
		const dialog = document.getElementById(trigger.getAttribute('aria-controls'));
		const tabs = Array.from(dialog.querySelectorAll('[role="tab"]'));
		trigger.addEventListener('click', () => {
			selectTab(tabs, tabs[0]);
			dialog.showModal();
			dialog.scrollTop = 0;
			dialog.querySelector('.dialog-close').focus({ preventScroll: true });
		});
		dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
		dialog.addEventListener('click', event => {
			if (event.target === dialog) dialog.close();
		});
		dialog.addEventListener('close', () => trigger.focus({ preventScroll: true }));

		tabs.forEach((tab, index) => {
			tab.addEventListener('click', () => selectTab(tabs, tab));
			tab.addEventListener('keydown', event => {
				let next;
				switch (event.key) {
					case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
					case 'ArrowRight': next = (index + 1) % tabs.length; break;
					case 'Home': next = 0; break;
					case 'End': next = tabs.length - 1; break;
					default: return;
				}
				event.preventDefault();
				selectTab(tabs, tabs[next]);
				tabs[next].focus();
			});
		});
	});
})();
