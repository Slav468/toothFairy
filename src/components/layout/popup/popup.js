// Модуль попапів
// (c) Фрілансер по життю, "Хмурый Кот"
// Сніппет (HTML): pl

// Підключення функціоналу "Чортоги Фрілансера"
import {
	isMobile,
	bodyLockStatus,
	bodyLock,
	bodyUnlock,
	bodyLockToggle,
	FLS,
} from '@js/common/functions.js';

// Клас Popup
class Popup {
	constructor(options) {
		let config = {
			logging: true,
			init: true,
			//Для кнопок
			attributeOpenButton: 'data-fls-popup-link', // Атрибут для кнопки, яка викликає попап
			attributeCloseButton: 'data-fls-popup-close', // Атрибут для кнопки, що закриває попап
			// Для сторонніх об'єктів
			fixElementSelector: '[data-fls-lp]', // Атрибут для елементів із лівим паддингом (які fixed)
			// Для об'єкту попапа
			attributeMain: 'data-fls-popup',
			youtubeAttribute: 'data-fls-popup-video', // Атрибут для коду youtube
			youtubePlaceAttribute: 'data-fls-popup-video-place', // Атрибут для вставки ролика youtube
			youtubeVideoTitle: 'data-fls-popup-video-title', // Атрибут для назви ролика youtube
			setAutoplayYoutube: true,
			// Зміна класів
			classes: {
				popup: 'popup',
				// popupWrapper: 'popup__wrapper',
				popupContent: 'data-fls-popup-body',
				popupActive: 'data-fls-popup-active', // Додається для попапа, коли він відкривається
				bodyActive: 'data-fls-popup-open', // Додається для боді, коли попап відкритий
			},
			focusCatch: true, // Фокус усередині попапа зациклений
			closeEsc: true, // Закриття ESC
			bodyLock: true, // Блокування скролла
			hashSettings: {
				location: false, // Хеш в адресному рядку
				goHash: false, // Перехід по наявності в адресному рядку
			},
			on: {
				// Події
				beforeOpen: function () {},
				afterOpen: function () {},
				beforeClose: function () {},
				afterClose: function () {},
			},
		};
		this.isOpen = false;
		// Поточне вікно
		this.targetOpen = {
			selector: false,
			element: false,
			videoCode: null, // Добавляем хранение видео кода для конкретного попапа
		};
		// Попереднє відкрите
		this.previousOpen = {
			selector: false,
			element: false,
			videoCode: null,
		};
		// Останнє закрите
		this.lastClosed = {
			selector: false,
			element: false,
			videoCode: null,
		};
		this._dataValue = false;
		this.hash = false;

		this._reopen = false;
		this._selectorOpen = false;

		this.lastFocusEl = false;
		this._focusEl = [
			'a[href]',
			'input:not([disabled]):not([type="hidden"]):not([aria-hidden])',
			'button:not([disabled]):not([aria-hidden])',
			'select:not([disabled]):not([aria-hidden])',
			'textarea:not([disabled]):not([aria-hidden])',
			'area[href]',
			'iframe',
			'object',
			'embed',
			'[contenteditable]',
			'[tabindex]:not([tabindex^="-"])',
		];
		//this.options = Object.assign(config, options);
		this.options = {
			...config,
			...options,
			classes: {
				...config.classes,
				...options?.classes,
			},
			hashSettings: {
				...config.hashSettings,
				...options?.hashSettings,
			},
			on: {
				...config.on,
				...options?.on,
			},
		};
		this.bodyLock = false;
		this.options.init ? this.initPopups() : null;
	}
	initPopups() {
		FLS(`_FLS_POPUP_START`);

		this.buildPopup();
		this.eventsPopup();
	}

	buildPopup() {}

	eventsPopup() {
		// Клік по всьому документі
		document.addEventListener(
			'click',
			function (e) {
				// Клік по кнопці "відкрити"
				const buttonOpen = e.target.closest(
					`[${this.options.attributeOpenButton}]`
				);

				if (buttonOpen) {
					e.preventDefault();
					e.stopPropagation(); // Останавливаем всплытие события

					this._dataValue = buttonOpen.getAttribute(
						this.options.attributeOpenButton
					)
						? buttonOpen.getAttribute(this.options.attributeOpenButton)
						: 'error';
					const videoCode = buttonOpen.getAttribute(
						this.options.youtubeAttribute
					)
						? buttonOpen.getAttribute(this.options.youtubeAttribute)
						: null;

					if (this._dataValue !== 'error') {
						if (!this.isOpen) this.lastFocusEl = buttonOpen;
						this.targetOpen.selector = `${this._dataValue}`;
						this.targetOpen.videoCode = videoCode; // Сохраняем видео код для конкретного попапа
						this._selectorOpen = true;

						// Если это тот же попап, что уже открыт, просто обновляем видео
						if (
							this.isOpen &&
							this.targetOpen.selector === this.previousOpen.selector
						) {
							this._updateVideoInOpenPopup(videoCode);
						} else {
							this.open();
						}
						return;
					} else {
						FLS(`_FLS_POPUP_NOATTR`);
					}
					return;
				}
				// Закриття на порожньому місці (popup__wrapper) та кнопки закриття (popup__close) для закриття
				const buttonClose = e.target.closest(
					`[${this.options.attributeCloseButton}]`
				);
				if (buttonClose) {
					e.preventDefault();
					e.stopPropagation(); // Останавливаем всплытие события
					this.close();
					return;
				}

				// Закрытие по клику вне контента попапа (только если клик не на кнопке открытия)
				if (
					!e.target.closest(`[${this.options.classes.popupContent}]`) &&
					this.isOpen &&
					!e.target.closest(`[${this.options.attributeOpenButton}]`)
				) {
					e.preventDefault();
					this.close();
					return;
				}
			}.bind(this)
		);
		// Закриття ESC
		document.addEventListener(
			'keydown',
			function (e) {
				if (
					this.options.closeEsc &&
					e.which == 27 &&
					e.code === 'Escape' &&
					this.isOpen
				) {
					e.preventDefault();
					this.close();
					return;
				}
				if (this.options.focusCatch && e.which == 9 && this.isOpen) {
					this._focusCatch(e);
					return;
				}
			}.bind(this)
		);

		// Відкриття по хешу
		if (this.options.hashSettings.goHash) {
			// Перевірка зміни адресного рядка
			window.addEventListener(
				'hashchange',
				function () {
					if (window.location.hash) {
						this._openToHash();
					} else {
						this.close(this.targetOpen.selector);
					}
				}.bind(this)
			);

			if (window.location.hash) {
				this._openToHash();
			}
		}
	}

	open(selectorValue) {
		if (bodyLockStatus) {
			// Якщо перед відкриттям попапа був режим lock
			this.bodyLock =
				document.documentElement.hasAttribute('data-fls-scrolllock') &&
				!this.isOpen
					? true
					: false;

			// Якщо ввести значення селектора (селектор настроюється в options)
			if (
				selectorValue &&
				typeof selectorValue === 'string' &&
				selectorValue.trim() !== ''
			) {
				this.targetOpen.selector = selectorValue;
				this._selectorOpen = true;
			}
			if (this.isOpen) {
				this._reopen = true;
				this.close();
			}
			if (!this._selectorOpen)
				this.targetOpen.selector = this.lastClosed.selector;
			if (!this._reopen) this.previousActiveElement = document.activeElement;

			this.targetOpen.element = document.querySelector(
				`[${this.options.attributeMain}=${this.targetOpen.selector}]`
			);

			if (this.targetOpen.element) {
				// YouTube
				// Используем видео код из targetOpen, если он не был установлен через кнопку
				const codeVideo =
					this.targetOpen.videoCode ||
					this.targetOpen.element.getAttribute(
						`${this.options.youtubeAttribute}`
					);

				if (codeVideo) {
					this._createVideoIframe(codeVideo);
				}
				if (this.options.hashSettings.location) {
					// Отримання хешу та його виставлення
					this._getHash();
					this._setHash();
				}
				// До відкриття
				this.options.on.beforeOpen(this);
				// Створюємо свою подію після відкриття попапа
				document.dispatchEvent(
					new CustomEvent('beforePopupOpen', {
						detail: {
							popup: this,
						},
					})
				);
				this.targetOpen.element.setAttribute(
					this.options.classes.popupActive,
					''
				);
				document.documentElement.setAttribute(
					this.options.classes.bodyActive,
					''
				);

				if (!this._reopen) {
					!this.bodyLock ? bodyLock() : null;
				} else this._reopen = false;

				this.targetOpen.element.setAttribute('aria-hidden', 'false');

				// Запам'ятаю це відчинене вікно. Воно буде останнім відкритим
				this.previousOpen.selector = this.targetOpen.selector;
				this.previousOpen.element = this.targetOpen.element;
				this.previousOpen.videoCode = this.targetOpen.videoCode;

				this._selectorOpen = false;
				this.isOpen = true;

				setTimeout(() => {
					this._focusTrap();
				}, 50);

				// Після відкриття
				this.options.on.afterOpen(this);
				// Створюємо свою подію після відкриття попапа
				document.dispatchEvent(
					new CustomEvent('afterPopupOpen', {
						detail: {
							popup: this,
						},
					})
				);
				FLS(`_FLS_POPUP_OPEN`, this.targetOpen.selector);
			} else {
				FLS(`_FLS_POPUP_NOPOPUP`);
			}
		}
	}

	// Обновление видео в уже открытом попапе
	_updateVideoInOpenPopup(videoCode) {
		if (videoCode) {
			this.targetOpen.videoCode = videoCode;
			this._createVideoIframe(videoCode);

			// Обновляем предыдущее открытое окно
			this.previousOpen.videoCode = videoCode;

			FLS(`_FLS_POPUP_VIDEO_UPDATED`, videoCode);
		}
	}

	// Создаем iframe для видео
	_createVideoIframe(codeVideo) {
		const urlVideo = `https://vkvideo.ru/video_ext.php?${codeVideo}&hd=3&mute=0&autoplay=1`;
		const iframe = document.createElement('iframe');
		const autoplay = this.options.setAutoplayYoutube ? 'autoplay' : '';
		iframe.setAttribute('allowfullscreen', '');
		iframe.setAttribute(
			'allow',
			`${autoplay}; encrypted-media; fullscreen; picture-in-picture;`
		);
		iframe.setAttribute('src', urlVideo);
		iframe.setAttribute('frameborder', 0);
		iframe.setAttribute('allowfullscreen', '');
		iframe.setAttribute('width', '100%');
		iframe.setAttribute('height', '100%');
		iframe.setAttribute('loading', 'lazy');
		iframe.setAttribute('title', 'Vk video player');

		if (
			!this.targetOpen.element.querySelector(
				`[${this.options.youtubePlaceAttribute}]`
			)
		) {
			this.targetOpen.element
				.querySelector('[data-fls-popup-content]')
				.setAttribute(`${this.options.youtubePlaceAttribute}`, '');
		}

		// Очищаем контейнер перед добавлением нового видео
		const videoContainer = this.targetOpen.element.querySelector(
			`[${this.options.youtubePlaceAttribute}]`
		);
		videoContainer.innerHTML = '';
		videoContainer.prepend(iframe);
	}

	close(selectorValue) {
		if (
			selectorValue &&
			typeof selectorValue === 'string' &&
			selectorValue.trim() !== ''
		) {
			this.previousOpen.selector = selectorValue;
		}
		if (!this.isOpen || !bodyLockStatus) {
			return;
		}
		// До закриття
		this.options.on.beforeClose(this);
		// Створюємо свою подію перед закриттям попапа
		document.dispatchEvent(
			new CustomEvent('beforePopupClose', {
				detail: {
					popup: this,
				},
			})
		);
		// YouTube - очищаем видео при закрытии
		if (
			this.targetOpen.element.querySelector(
				`[${this.options.youtubePlaceAttribute}]`
			)
		) {
			this.targetOpen.element.querySelector(
				`[${this.options.youtubePlaceAttribute}]`
			).innerHTML = '';
		}
		this.previousOpen.element.removeAttribute(this.options.classes.popupActive);
		// aria-hidden
		this.previousOpen.element.setAttribute('aria-hidden', 'true');
		if (!this._reopen) {
			document.documentElement.removeAttribute(this.options.classes.bodyActive);
			!this.bodyLock ? bodyUnlock() : null;
			this.isOpen = false;
		}
		// Очищення адресного рядка
		this._removeHash();
		if (this._selectorOpen) {
			this.lastClosed.selector = this.previousOpen.selector;
			this.lastClosed.element = this.previousOpen.element;
			this.lastClosed.videoCode = this.previousOpen.videoCode;
		}
		// Сбрасываем видео код
		this.targetOpen.videoCode = null;

		// Після закриття
		this.options.on.afterClose(this);
		// Створюємо свою подію після закриття попапа
		document.dispatchEvent(
			new CustomEvent('afterPopupClose', {
				detail: {
					popup: this,
				},
			})
		);

		setTimeout(() => {
			this._focusTrap();
		}, 50);

		FLS(`_FLS_POPUP_CLOSE`, this.previousOpen.selector);
	}

	// Отримання хешу
	_getHash() {
		if (this.options.hashSettings.location) {
			this.hash = `#${this.targetOpen.selector}`;
		}
	}

	_openToHash() {
		let classInHash = window.location.hash.replace('#', '');

		const openButton = document.querySelector(
			`[${this.options.attributeOpenButton}="${classInHash}"]`
		);
		if (openButton) {
			const videoCode = openButton.getAttribute(this.options.youtubeAttribute)
				? openButton.getAttribute(this.options.youtubeAttribute)
				: null;
			if (videoCode) {
				this.targetOpen.videoCode = videoCode;
			}
		}
		if (classInHash) this.open(classInHash);
	}

	// Встановлення хеша
	_setHash() {
		history.pushState('', '', this.hash);
	}

	_removeHash() {
		history.pushState('', '', window.location.href.split('#')[0]);
	}

	_focusCatch(e) {
		const focusable = this.targetOpen.element.querySelectorAll(this._focusEl);
		const focusArray = Array.prototype.slice.call(focusable);
		const focusedIndex = focusArray.indexOf(document.activeElement);

		if (e.shiftKey && focusedIndex === 0) {
			focusArray[focusArray.length - 1].focus();
			e.preventDefault();
		}
		if (!e.shiftKey && focusedIndex === focusArray.length - 1) {
			focusArray[0].focus();
			e.preventDefault();
		}
	}

	_focusTrap() {
		const focusable = this.previousOpen.element.querySelectorAll(this._focusEl);
		if (!this.isOpen && this.lastFocusEl) {
			this.lastFocusEl.focus();
		} else {
			focusable[0].focus();
		}
	}
}
// Запускаємо
document.querySelector('[data-fls-popup]')
	? window.addEventListener('load', () => (window.flsPopup = new Popup({})))
	: null;
