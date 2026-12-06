(() => {
	const CYR = 'а-яёіїєґ';
	const RUBLE_RE = new RegExp(
		'[\\u20BD\\u20BD\\uFE69]' +
		`|(?<![${CYR}])руб(?:л(?:ь|я|ю|е|ем|и|ей|ям|ями|ях|і|ів)?)?(?![${CYR}])` +
		'|\\b(?:rub|rubles?|roubles?)\\b',
		'i'
	);

	const query = new URLSearchParams(location.search).get('q') || '';
	if (RUBLE_RE.test(query)) return;

	const TITLES = 'a h3, li.b_algo h2';
	const STOP_IDS = new Set(['rso', 'search', 'center_col', 'main', 'b_results', 'b_content']);

	function countTitles(el) {
		return el.querySelectorAll(TITLES).length;
	}

	function findContainer(title) {
		let el = title;
		while (el.parentElement) {
			const p = el.parentElement;
			if (p === document.body || STOP_IDS.has(p.id)) break;
			if (countTitles(p) !== 1) break;
			el = p;
		}
		return el;
	}

	const checked = new WeakSet();

	let total = 0;
	let hidden = 0;

	function sweep() {
		document.querySelectorAll(TITLES).forEach((title) => {
			if (checked.has(title)) return;
			checked.add(title);
			total++;
			const box = findContainer(title);
			if (box.style.display === 'none') return;
			if (RUBLE_RE.test(box.textContent || '')) {
				box.style.display = 'none';
				hidden++;
			}
		});
		console.debug(`[Noru] results checked: ${total}, hidden: ${hidden}`);
	}

	let timer = null;
	const observer = new MutationObserver(() => {
		clearTimeout(timer);
		timer = setTimeout(sweep, 100);
	});

	sweep();
	observer.observe(document.documentElement, { childList: true, subtree: true });
})();
