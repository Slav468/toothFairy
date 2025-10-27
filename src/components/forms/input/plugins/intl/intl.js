import intlTelInput from 'intl-tel-input';

import './intl.scss';

function intlTelInputFn() {
	const inputs = document.querySelectorAll('input[data-fls-input-intl]');
	for (const input of inputs) {
		const locals = input
			.getAttribute('data-fls-input-intl')
			.split(',')
			.map((el) => el.trim());

		const intlTelInputObj = intlTelInput(input, {
			strictMode: true,
			i18n: {
				ru: 'Russia',
			},
			countrySearch: false,
			countryOrder: [...locals],
			initialCountry: `${[...locals][0]}`,
			onlyCountries: [...locals],
			separateDialCode: true,
			showFlags: true,
			loadUtils: () => import('intl-tel-input/utils'),
		});
	}
}

document.querySelector('input[data-fls-input-intl]')
	? window.addEventListener('load', intlTelInputFn)
	: null;
