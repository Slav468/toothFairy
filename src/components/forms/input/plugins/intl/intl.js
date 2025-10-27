import intlTelInput from 'intl-tel-input';
import { ru } from 'intl-tel-input/i18n';

import './intl.scss';

function intlTelInputFn() {
	const inputs = document.querySelectorAll('input[data-fls-input-intl]');

	for (const input of inputs) {
		const locals = input
			.getAttribute('data-fls-input-intl')
			.split(',')
			.map((el) => el.trim());

		const intlTelInputObj = intlTelInput(input, {
			i18n: ru,
			nationalMode: true,
			strictMode: true,
			countryOrder: [...locals],
			initialCountry: `${[...locals][0]}`,
			onlyCountries: [...locals],
			separateDialCode: true,
			showFlags: true,
			countrySearch: false,
			loadUtils: () => import('intl-tel-input/utils'),
		});
	}
}

document.querySelector('input[data-fls-input-intl]')
	? window.addEventListener('load', intlTelInputFn)
	: null;
