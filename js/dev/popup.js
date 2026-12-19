import { d as dataMediaQueries, c as slideToggle, b as slideUp, e as bodyLock, f as bodyUnlock, h as bodyLockStatus, i as bodyLockToggle, j as gotoBlock } from "./common.min.js";
(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) return;
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) processPreload(link);
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") continue;
      for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
    }
  }).observe(document, {
    childList: true,
    subtree: true
  });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep) return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
function spollers() {
  const spollersArray = document.querySelectorAll("[data-fls-spollers]");
  if (spollersArray.length > 0) {
    let initSpollers = function(spollersArray2, matchMedia = false) {
      spollersArray2.forEach((spollersBlock) => {
        spollersBlock = matchMedia ? spollersBlock.item : spollersBlock;
        if (matchMedia.matches || !matchMedia) {
          spollersBlock.classList.add("--spoller-init");
          initSpollerBody(spollersBlock);
        } else {
          spollersBlock.classList.remove("--spoller-init");
          initSpollerBody(spollersBlock, false);
        }
      });
    }, initSpollerBody = function(spollersBlock, hideSpollerBody = true) {
      let spollerItems = spollersBlock.querySelectorAll("details");
      if (spollerItems.length) {
        spollerItems.forEach((spollerItem) => {
          let spollerTitle = spollerItem.querySelector("summary");
          if (hideSpollerBody) {
            spollerTitle.removeAttribute("tabindex");
            if (!spollerItem.hasAttribute("data-fls-spollers-open")) {
              spollerItem.open = false;
              spollerTitle.nextElementSibling.hidden = true;
            } else {
              spollerTitle.classList.add("--spoller-active");
              spollerItem.open = true;
            }
          } else {
            spollerTitle.setAttribute("tabindex", "-1");
            spollerTitle.classList.remove("--spoller-active");
            spollerItem.open = true;
            spollerTitle.nextElementSibling.hidden = false;
          }
        });
      }
    }, setSpollerAction = function(e) {
      const el = e.target;
      if (el.closest("summary") && el.closest("[data-fls-spollers]")) {
        e.preventDefault();
        if (el.closest("[data-fls-spollers]").classList.contains("--spoller-init")) {
          const spollerTitle = el.closest("summary");
          const spollerBlock = spollerTitle.closest("details");
          const spollersBlock = spollerTitle.closest("[data-fls-spollers]");
          const oneSpoller = spollersBlock.hasAttribute(
            "data-fls-spollers-one"
          );
          const scrollSpoller = spollerBlock.hasAttribute(
            "data-fls-spollers-scroll"
          );
          const spollerSpeed = spollersBlock.dataset.flsSpollersSpeed ? parseInt(spollersBlock.dataset.flsSpollersSpeed) : 500;
          if (!spollersBlock.querySelectorAll(".--slide").length) {
            if (oneSpoller && !spollerBlock.open) {
              hideSpollersBody(spollersBlock);
            }
            !spollerBlock.open ? spollerBlock.open = true : setTimeout(() => {
              spollerBlock.open = false;
            }, spollerSpeed);
            spollerTitle.classList.toggle("--spoller-active");
            slideToggle(spollerTitle.nextElementSibling, spollerSpeed);
            if (scrollSpoller && spollerTitle.classList.contains("--spoller-active")) {
              const scrollSpollerValue = spollerBlock.dataset.flsSpollersScroll;
              const scrollSpollerOffset = +scrollSpollerValue ? +scrollSpollerValue : 0;
              const scrollSpollerNoHeader = spollerBlock.hasAttribute(
                "data-fls-spollers-scroll-noheader"
              ) ? document.querySelector(".header").offsetHeight : 0;
              window.scrollTo({
                top: spollerBlock.offsetTop - (scrollSpollerOffset + scrollSpollerNoHeader),
                behavior: "smooth"
              });
            }
          }
        }
      }
      if (!el.closest("[data-fls-spollers]")) {
        const spollersClose = document.querySelectorAll(
          "[data-fls-spollers-close]"
        );
        if (spollersClose.length) {
          spollersClose.forEach((spollerClose) => {
            const spollersBlock = spollerClose.closest("[data-fls-spollers]");
            const spollerCloseBlock = spollerClose.parentNode;
            if (spollersBlock.classList.contains("--spoller-init")) {
              const spollerSpeed = spollersBlock.dataset.flsSpollersSpeed ? parseInt(spollersBlock.dataset.flsSpollersSpeed) : 500;
              spollerClose.classList.remove("--spoller-active");
              slideUp(spollerClose.nextElementSibling, spollerSpeed);
              setTimeout(() => {
                spollerCloseBlock.open = false;
              }, spollerSpeed);
            }
          });
        }
      }
    }, hideSpollersBody = function(spollersBlock) {
      const spollerActiveBlock = spollersBlock.querySelector("details[open]");
      if (spollerActiveBlock && !spollersBlock.querySelectorAll(".--slide").length) {
        const spollerActiveTitle = spollerActiveBlock.querySelector("summary");
        const spollerSpeed = spollersBlock.dataset.flsSpollersSpeed ? parseInt(spollersBlock.dataset.flsSpollersSpeed) : 500;
        spollerActiveTitle.classList.remove("--spoller-active");
        slideUp(spollerActiveTitle.nextElementSibling, spollerSpeed);
        setTimeout(() => {
          spollerActiveBlock.open = false;
        }, spollerSpeed);
      }
    };
    document.addEventListener("click", setSpollerAction);
    const spollersRegular = Array.from(spollersArray).filter(function(item, index, self) {
      return !item.dataset.flsSpollers.split(",")[0];
    });
    if (spollersRegular.length) {
      initSpollers(spollersRegular);
    }
    let mdQueriesArray = dataMediaQueries(spollersArray, "flsSpollers");
    if (mdQueriesArray && mdQueriesArray.length) {
      mdQueriesArray.forEach((mdQueriesItem) => {
        mdQueriesItem.matchMedia.addEventListener("change", function() {
          initSpollers(mdQueriesItem.itemsArray, mdQueriesItem.matchMedia);
        });
        initSpollers(mdQueriesItem.itemsArray, mdQueriesItem.matchMedia);
      });
    }
  }
}
window.addEventListener("load", spollers);
class Popup {
  constructor(options) {
    let config = {
      logging: true,
      init: true,
      //Для кнопок
      attributeOpenButton: "data-fls-popup-link",
      // Атрибут для кнопки, яка викликає попап
      attributeCloseButton: "data-fls-popup-close",
      // Атрибут для кнопки, що закриває попап
      // Для сторонніх об'єктів
      fixElementSelector: "[data-fls-lp]",
      // Атрибут для елементів із лівим паддингом (які fixed)
      // Для об'єкту попапа
      attributeMain: "data-fls-popup",
      youtubeAttribute: "data-fls-popup-video",
      // Атрибут для коду youtube
      youtubePlaceAttribute: "data-fls-popup-video-place",
      // Атрибут для вставки ролика youtube
      youtubeVideoTitle: "data-fls-popup-video-title",
      // Атрибут для назви ролика youtube
      setAutoplayYoutube: true,
      // Зміна класів
      classes: {
        popup: "popup",
        // popupWrapper: 'popup__wrapper',
        popupContent: "data-fls-popup-body",
        popupActive: "data-fls-popup-active",
        // Додається для попапа, коли він відкривається
        bodyActive: "data-fls-popup-open"
        // Додається для боді, коли попап відкритий
      },
      focusCatch: true,
      // Фокус усередині попапа зациклений
      closeEsc: true,
      // Закриття ESC
      bodyLock: true,
      // Блокування скролла
      hashSettings: {
        location: false,
        // Хеш в адресному рядку
        goHash: false
        // Перехід по наявності в адресному рядку
      },
      on: {
        // Події
        beforeOpen: function() {
        },
        afterOpen: function() {
        },
        beforeClose: function() {
        },
        afterClose: function() {
        }
      }
    };
    this.isOpen = false;
    this.targetOpen = {
      selector: false,
      element: false,
      videoCode: null
      // Добавляем хранение видео кода для конкретного попапа
    };
    this.previousOpen = {
      selector: false,
      element: false,
      videoCode: null
    };
    this.lastClosed = {
      selector: false,
      element: false,
      videoCode: null
    };
    this._dataValue = false;
    this.hash = false;
    this._reopen = false;
    this._selectorOpen = false;
    this.lastFocusEl = false;
    this._focusEl = [
      "a[href]",
      'input:not([disabled]):not([type="hidden"]):not([aria-hidden])',
      "button:not([disabled]):not([aria-hidden])",
      "select:not([disabled]):not([aria-hidden])",
      "textarea:not([disabled]):not([aria-hidden])",
      "area[href]",
      "iframe",
      "object",
      "embed",
      "[contenteditable]",
      '[tabindex]:not([tabindex^="-"])'
    ];
    this.options = {
      ...config,
      ...options,
      classes: {
        ...config.classes,
        ...options?.classes
      },
      hashSettings: {
        ...config.hashSettings,
        ...options?.hashSettings
      },
      on: {
        ...config.on,
        ...options?.on
      }
    };
    this.bodyLock = false;
    this.options.init ? this.initPopups() : null;
  }
  initPopups() {
    this.buildPopup();
    this.eventsPopup();
  }
  buildPopup() {
  }
  eventsPopup() {
    document.addEventListener(
      "click",
      (function(e) {
        const buttonOpen = e.target.closest(
          `[${this.options.attributeOpenButton}]`
        );
        if (buttonOpen) {
          e.preventDefault();
          e.stopPropagation();
          this._dataValue = buttonOpen.getAttribute(
            this.options.attributeOpenButton
          ) ? buttonOpen.getAttribute(this.options.attributeOpenButton) : "error";
          const videoCode = buttonOpen.getAttribute(
            this.options.youtubeAttribute
          ) ? buttonOpen.getAttribute(this.options.youtubeAttribute) : null;
          if (this._dataValue !== "error") {
            if (!this.isOpen) this.lastFocusEl = buttonOpen;
            this.targetOpen.selector = `${this._dataValue}`;
            this.targetOpen.videoCode = videoCode;
            this._selectorOpen = true;
            if (this.isOpen && this.targetOpen.selector === this.previousOpen.selector) {
              this._updateVideoInOpenPopup(videoCode);
            } else {
              this.open();
            }
            return;
          }
          return;
        }
        const buttonClose = e.target.closest(
          `[${this.options.attributeCloseButton}]`
        );
        if (buttonClose) {
          e.preventDefault();
          e.stopPropagation();
          this.close();
          return;
        }
        if (!e.target.closest(`[${this.options.classes.popupContent}]`) && this.isOpen && !e.target.closest(`[${this.options.attributeOpenButton}]`)) {
          e.preventDefault();
          this.close();
          return;
        }
      }).bind(this)
    );
    document.addEventListener(
      "keydown",
      (function(e) {
        if (this.options.closeEsc && e.which == 27 && e.code === "Escape" && this.isOpen) {
          e.preventDefault();
          this.close();
          return;
        }
        if (this.options.focusCatch && e.which == 9 && this.isOpen) {
          this._focusCatch(e);
          return;
        }
      }).bind(this)
    );
    if (this.options.hashSettings.goHash) {
      window.addEventListener(
        "hashchange",
        (function() {
          if (window.location.hash) {
            this._openToHash();
          } else {
            this.close(this.targetOpen.selector);
          }
        }).bind(this)
      );
      if (window.location.hash) {
        this._openToHash();
      }
    }
  }
  open(selectorValue) {
    if (bodyLockStatus) {
      this.bodyLock = document.documentElement.hasAttribute("data-fls-scrolllock") && !this.isOpen ? true : false;
      if (selectorValue && typeof selectorValue === "string" && selectorValue.trim() !== "") {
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
        const codeVideo = this.targetOpen.videoCode || this.targetOpen.element.getAttribute(
          `${this.options.youtubeAttribute}`
        );
        if (codeVideo) {
          this._createVideoIframe(codeVideo);
        }
        if (this.options.hashSettings.location) {
          this._getHash();
          this._setHash();
        }
        this.options.on.beforeOpen(this);
        document.dispatchEvent(
          new CustomEvent("beforePopupOpen", {
            detail: {
              popup: this
            }
          })
        );
        this.targetOpen.element.setAttribute(
          this.options.classes.popupActive,
          ""
        );
        document.documentElement.setAttribute(
          this.options.classes.bodyActive,
          ""
        );
        if (!this._reopen) {
          !this.bodyLock ? bodyLock() : null;
        } else this._reopen = false;
        this.targetOpen.element.setAttribute("aria-hidden", "false");
        this.previousOpen.selector = this.targetOpen.selector;
        this.previousOpen.element = this.targetOpen.element;
        this.previousOpen.videoCode = this.targetOpen.videoCode;
        this._selectorOpen = false;
        this.isOpen = true;
        setTimeout(() => {
          this._focusTrap();
        }, 50);
        this.options.on.afterOpen(this);
        document.dispatchEvent(
          new CustomEvent("afterPopupOpen", {
            detail: {
              popup: this
            }
          })
        );
      }
    }
  }
  // Обновление видео в уже открытом попапе
  _updateVideoInOpenPopup(videoCode) {
    if (videoCode) {
      this.targetOpen.videoCode = videoCode;
      this._createVideoIframe(videoCode);
      this.previousOpen.videoCode = videoCode;
    }
  }
  // Создаем iframe для видео
  _createVideoIframe(codeVideo) {
    const urlVideo = `https://vkvideo.ru/video_ext.php?${codeVideo}&hd=3&mute=0&autoplay=1`;
    const iframe = document.createElement("iframe");
    const autoplay = this.options.setAutoplayYoutube ? "autoplay" : "";
    iframe.setAttribute("allowfullscreen", "");
    iframe.setAttribute(
      "allow",
      `${autoplay}; encrypted-media; fullscreen; picture-in-picture;`
    );
    iframe.setAttribute("src", urlVideo);
    iframe.setAttribute("frameborder", 0);
    iframe.setAttribute("allowfullscreen", "");
    iframe.setAttribute("width", "100%");
    iframe.setAttribute("height", "100%");
    iframe.setAttribute("loading", "lazy");
    iframe.setAttribute("title", "Vk video player");
    if (!this.targetOpen.element.querySelector(
      `[${this.options.youtubePlaceAttribute}]`
    )) {
      this.targetOpen.element.querySelector("[data-fls-popup-content]").setAttribute(`${this.options.youtubePlaceAttribute}`, "");
    }
    const videoContainer = this.targetOpen.element.querySelector(
      `[${this.options.youtubePlaceAttribute}]`
    );
    videoContainer.innerHTML = "";
    videoContainer.prepend(iframe);
  }
  close(selectorValue) {
    if (selectorValue && typeof selectorValue === "string" && selectorValue.trim() !== "") {
      this.previousOpen.selector = selectorValue;
    }
    if (!this.isOpen || !bodyLockStatus) {
      return;
    }
    this.options.on.beforeClose(this);
    document.dispatchEvent(
      new CustomEvent("beforePopupClose", {
        detail: {
          popup: this
        }
      })
    );
    if (this.targetOpen.element.querySelector(
      `[${this.options.youtubePlaceAttribute}]`
    )) {
      this.targetOpen.element.querySelector(
        `[${this.options.youtubePlaceAttribute}]`
      ).innerHTML = "";
    }
    this.previousOpen.element.removeAttribute(this.options.classes.popupActive);
    this.previousOpen.element.setAttribute("aria-hidden", "true");
    if (!this._reopen) {
      document.documentElement.removeAttribute(this.options.classes.bodyActive);
      !this.bodyLock ? bodyUnlock() : null;
      this.isOpen = false;
    }
    this._removeHash();
    if (this._selectorOpen) {
      this.lastClosed.selector = this.previousOpen.selector;
      this.lastClosed.element = this.previousOpen.element;
      this.lastClosed.videoCode = this.previousOpen.videoCode;
    }
    this.targetOpen.videoCode = null;
    this.options.on.afterClose(this);
    document.dispatchEvent(
      new CustomEvent("afterPopupClose", {
        detail: {
          popup: this
        }
      })
    );
    setTimeout(() => {
      this._focusTrap();
    }, 50);
  }
  // Отримання хешу
  _getHash() {
    if (this.options.hashSettings.location) {
      this.hash = `#${this.targetOpen.selector}`;
    }
  }
  _openToHash() {
    let classInHash = window.location.hash.replace("#", "");
    const openButton = document.querySelector(
      `[${this.options.attributeOpenButton}="${classInHash}"]`
    );
    if (openButton) {
      const videoCode = openButton.getAttribute(this.options.youtubeAttribute) ? openButton.getAttribute(this.options.youtubeAttribute) : null;
      if (videoCode) {
        this.targetOpen.videoCode = videoCode;
      }
    }
    if (classInHash) this.open(classInHash);
  }
  // Встановлення хеша
  _setHash() {
    history.pushState("", "", this.hash);
  }
  _removeHash() {
    history.pushState("", "", window.location.href.split("#")[0]);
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
document.querySelector("[data-fls-popup]") ? window.addEventListener("load", () => window.flsPopup = new Popup({})) : null;
function menuInit() {
  document.addEventListener("click", function(e) {
    if (bodyLockStatus && e.target.closest("[data-fls-menu]")) {
      bodyLockToggle();
      document.documentElement.toggleAttribute("data-fls-menu-open");
    }
  });
}
document.querySelector("[data-fls-menu]") ? window.addEventListener("load", menuInit) : null;
function headerScroll() {
  const header = document.querySelector("[data-fls-header-scroll]");
  const headerShow = header.hasAttribute("data-fls-header-scroll-show");
  const headerShowTimer = header.dataset.flsHeaderScrollShow ? header.dataset.flsHeaderScrollShow : 500;
  const startPoint = header.dataset.flsHeaderScroll ? header.dataset.flsHeaderScroll : 1;
  let scrollDirection = 0;
  let timer;
  document.addEventListener("scroll", function(e) {
    const scrollTop = window.scrollY;
    clearTimeout(timer);
    if (scrollTop >= startPoint) {
      !header.classList.contains("--header-scroll") ? header.classList.add("--header-scroll") : null;
      if (headerShow) {
        if (scrollTop > scrollDirection) {
          header.classList.contains("--header-show") ? header.classList.remove("--header-show") : null;
        } else {
          !header.classList.contains("--header-show") ? header.classList.add("--header-show") : null;
        }
        timer = setTimeout(() => {
          !header.classList.contains("--header-show") ? header.classList.add("--header-show") : null;
        }, headerShowTimer);
      }
    } else {
      header.classList.contains("--header-scroll") ? header.classList.remove("--header-scroll") : null;
      if (headerShow) {
        header.classList.contains("--header-show") ? header.classList.remove("--header-show") : null;
      }
    }
    scrollDirection = scrollTop <= 0 ? 0 : scrollTop;
  });
}
document.querySelector("[data-fls-header-scroll]") ? window.addEventListener("load", headerScroll) : null;
class DynamicAdapt {
  constructor() {
    this.type = "max";
    this.init();
  }
  init() {
    this.objects = [];
    this.daClassname = "--dynamic";
    this.nodes = [...document.querySelectorAll("[data-fls-dynamic]")];
    this.nodes.forEach((node) => {
      const data = node.dataset.flsDynamic.trim();
      const dataArray = data.split(`,`);
      const object = {};
      object.element = node;
      object.parent = node.parentNode;
      object.destinationParent = dataArray[3] ? node.closest(dataArray[3].trim()) || document : document;
      dataArray[3] ? dataArray[3].trim() : null;
      const objectSelector = dataArray[0] ? dataArray[0].trim() : null;
      if (objectSelector) {
        const foundDestination = object.destinationParent.querySelector(objectSelector);
        if (foundDestination) {
          object.destination = foundDestination;
        }
      }
      object.breakpoint = dataArray[1] ? dataArray[1].trim() : `767.98`;
      object.place = dataArray[2] ? dataArray[2].trim() : `last`;
      object.index = this.indexInParent(object.parent, object.element);
      this.objects.push(object);
    });
    this.arraySort(this.objects);
    this.mediaQueries = this.objects.map(({ breakpoint }) => `(${this.type}-width: ${breakpoint / 16}em),${breakpoint}`).filter((item, index, self) => self.indexOf(item) === index);
    this.mediaQueries.forEach((media) => {
      const mediaSplit = media.split(",");
      const matchMedia = window.matchMedia(mediaSplit[0]);
      const mediaBreakpoint = mediaSplit[1];
      const objectsFilter = this.objects.filter(({ breakpoint }) => breakpoint === mediaBreakpoint);
      matchMedia.addEventListener("change", () => {
        this.mediaHandler(matchMedia, objectsFilter);
      });
      this.mediaHandler(matchMedia, objectsFilter);
    });
  }
  mediaHandler(matchMedia, objects) {
    if (matchMedia.matches) {
      objects.forEach((object) => {
        if (object.destination) {
          this.moveTo(object.place, object.element, object.destination);
        }
      });
    } else {
      objects.forEach(({ parent, element, index }) => {
        if (element.classList.contains(this.daClassname)) {
          this.moveBack(parent, element, index);
        }
      });
    }
  }
  moveTo(place, element, destination) {
    element.classList.add(this.daClassname);
    const index = place === "last" || place === "first" ? place : parseInt(place, 10);
    if (index === "last" || index >= destination.children.length) {
      destination.append(element);
    } else if (index === "first") {
      destination.prepend(element);
    } else {
      destination.children[index].before(element);
    }
  }
  moveBack(parent, element, index) {
    element.classList.remove(this.daClassname);
    if (parent.children[index] !== void 0) {
      parent.children[index].before(element);
    } else {
      parent.append(element);
    }
  }
  indexInParent(parent, element) {
    return [...parent.children].indexOf(element);
  }
  arraySort(arr) {
    if (this.type === "min") {
      arr.sort((a, b) => {
        if (a.breakpoint === b.breakpoint) {
          if (a.place === b.place) {
            return 0;
          }
          if (a.place === "first" || b.place === "last") {
            return -1;
          }
          if (a.place === "last" || b.place === "first") {
            return 1;
          }
          return 0;
        }
        return a.breakpoint - b.breakpoint;
      });
    } else {
      arr.sort((a, b) => {
        if (a.breakpoint === b.breakpoint) {
          if (a.place === b.place) {
            return 0;
          }
          if (a.place === "first" || b.place === "last") {
            return 1;
          }
          if (a.place === "last" || b.place === "first") {
            return -1;
          }
          return 0;
        }
        return b.breakpoint - a.breakpoint;
      });
      return;
    }
  }
}
if (document.querySelector("[data-fls-dynamic]")) {
  window.addEventListener("load", () => window.flsDynamic = new DynamicAdapt());
}
const scriptRel = "modulepreload";
const assetsURL = function(dep, importerUrl) {
  return new URL(dep, importerUrl).href;
};
const seen = {};
const __vitePreload = function preload(baseModule, deps, importerUrl) {
  let promise = Promise.resolve();
  if (deps && deps.length > 0) {
    let allSettled = function(promises$2) {
      return Promise.all(promises$2.map((p) => Promise.resolve(p).then((value$1) => ({
        status: "fulfilled",
        value: value$1
      }), (reason) => ({
        status: "rejected",
        reason
      }))));
    };
    const links = document.getElementsByTagName("link");
    const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
    const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
    promise = allSettled(deps.map((dep) => {
      dep = assetsURL(dep, importerUrl);
      if (dep in seen) return;
      seen[dep] = true;
      const isCss = dep.endsWith(".css");
      const cssSelector = isCss ? '[rel="stylesheet"]' : "";
      if (!!importerUrl) for (let i$1 = links.length - 1; i$1 >= 0; i$1--) {
        const link$1 = links[i$1];
        if (link$1.href === dep && (!isCss || link$1.rel === "stylesheet")) return;
      }
      else if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) return;
      const link = document.createElement("link");
      link.rel = isCss ? "stylesheet" : scriptRel;
      if (!isCss) link.as = "script";
      link.crossOrigin = "";
      link.href = dep;
      if (cspNonce) link.setAttribute("nonce", cspNonce);
      document.head.appendChild(link);
      if (isCss) return new Promise((res, rej) => {
        link.addEventListener("load", res);
        link.addEventListener("error", () => rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`)));
      });
    }));
  }
  function handlePreloadError(err$2) {
    const e$1 = new Event("vite:preloadError", { cancelable: true });
    e$1.payload = err$2;
    window.dispatchEvent(e$1);
    if (!e$1.defaultPrevented) throw err$2;
  }
  return promise.then((res) => {
    for (const item of res || []) {
      if (item.status !== "rejected") continue;
      handlePreloadError(item.reason);
    }
    return baseModule().catch(handlePreloadError);
  });
};
function getDefaultExportFromCjs(x) {
  return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
}
var intlTelInput$1 = { exports: {} };
var hasRequiredIntlTelInput;
function requireIntlTelInput() {
  if (hasRequiredIntlTelInput) return intlTelInput$1.exports;
  hasRequiredIntlTelInput = 1;
  (function(module) {
    (function(factory) {
      if (module.exports) {
        module.exports = factory();
      } else {
        window.intlTelInput = factory();
      }
    })(() => {
      var factoryOutput = (() => {
        var __defProp = Object.defineProperty;
        var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
        var __getOwnPropNames = Object.getOwnPropertyNames;
        var __hasOwnProp = Object.prototype.hasOwnProperty;
        var __export = (target, all) => {
          for (var name in all)
            __defProp(target, name, { get: all[name], enumerable: true });
        };
        var __copyProps = (to, from, except, desc) => {
          if (from && typeof from === "object" || typeof from === "function") {
            for (let key of __getOwnPropNames(from))
              if (!__hasOwnProp.call(to, key) && key !== except)
                __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
          }
          return to;
        };
        var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
        var intl_tel_input_exports = {};
        __export(intl_tel_input_exports, {
          Iti: () => Iti,
          default: () => intl_tel_input_default
        });
        var rawCountryData = [
          [
            "af",
            // Afghanistan
            "93",
            0,
            null,
            "0"
          ],
          [
            "ax",
            // Åland Islands
            "358",
            1,
            ["18", "4"],
            // (4 is a mobile range shared with FI)
            "0"
          ],
          [
            "al",
            // Albania
            "355",
            0,
            null,
            "0"
          ],
          [
            "dz",
            // Algeria
            "213",
            0,
            null,
            "0"
          ],
          [
            "as",
            // American Samoa
            "1",
            5,
            ["684"],
            "1"
          ],
          [
            "ad",
            // Andorra
            "376"
          ],
          [
            "ao",
            // Angola
            "244"
          ],
          [
            "ai",
            // Anguilla
            "1",
            6,
            ["264"],
            "1"
          ],
          [
            "ag",
            // Antigua and Barbuda
            "1",
            7,
            ["268"],
            "1"
          ],
          [
            "ar",
            // Argentina
            "54",
            0,
            null,
            "0"
          ],
          [
            "am",
            // Armenia
            "374",
            0,
            null,
            "0"
          ],
          [
            "aw",
            // Aruba
            "297"
          ],
          [
            "ac",
            // Ascension Island
            "247"
          ],
          [
            "au",
            // Australia
            "61",
            0,
            ["4"],
            // (mobile range shared with CX and CC)
            "0"
          ],
          [
            "at",
            // Austria
            "43",
            0,
            null,
            "0"
          ],
          [
            "az",
            // Azerbaijan
            "994",
            0,
            null,
            "0"
          ],
          [
            "bs",
            // Bahamas
            "1",
            8,
            ["242"],
            "1"
          ],
          [
            "bh",
            // Bahrain
            "973"
          ],
          [
            "bd",
            // Bangladesh
            "880",
            0,
            null,
            "0"
          ],
          [
            "bb",
            // Barbados
            "1",
            9,
            ["246"],
            "1"
          ],
          [
            "by",
            // Belarus
            "375",
            0,
            null,
            "8"
          ],
          [
            "be",
            // Belgium
            "32",
            0,
            null,
            "0"
          ],
          [
            "bz",
            // Belize
            "501"
          ],
          [
            "bj",
            // Benin
            "229"
          ],
          [
            "bm",
            // Bermuda
            "1",
            10,
            ["441"],
            "1"
          ],
          [
            "bt",
            // Bhutan
            "975"
          ],
          [
            "bo",
            // Bolivia
            "591",
            0,
            null,
            "0"
          ],
          [
            "ba",
            // Bosnia and Herzegovina
            "387",
            0,
            null,
            "0"
          ],
          [
            "bw",
            // Botswana
            "267"
          ],
          [
            "br",
            // Brazil
            "55",
            0,
            null,
            "0"
          ],
          [
            "io",
            // British Indian Ocean Territory
            "246"
          ],
          [
            "vg",
            // British Virgin Islands
            "1",
            11,
            ["284"],
            "1"
          ],
          [
            "bn",
            // Brunei
            "673"
          ],
          [
            "bg",
            // Bulgaria
            "359",
            0,
            null,
            "0"
          ],
          [
            "bf",
            // Burkina Faso
            "226"
          ],
          [
            "bi",
            // Burundi
            "257"
          ],
          [
            "kh",
            // Cambodia
            "855",
            0,
            null,
            "0"
          ],
          [
            "cm",
            // Cameroon
            "237"
          ],
          [
            "ca",
            // Canada
            "1",
            1,
            ["204", "226", "236", "249", "250", "257", "263", "289", "306", "343", "354", "365", "367", "368", "382", "403", "416", "418", "428", "431", "437", "438", "450", "468", "474", "506", "514", "519", "548", "579", "581", "584", "587", "604", "613", "639", "647", "672", "683", "705", "709", "742", "753", "778", "780", "782", "807", "819", "825", "867", "873", "879", "902", "905", "942"],
            "1"
          ],
          [
            "cv",
            // Cape Verde
            "238"
          ],
          [
            "bq",
            // Caribbean Netherlands
            "599",
            1,
            ["3", "4", "7"]
          ],
          [
            "ky",
            // Cayman Islands
            "1",
            12,
            ["345"],
            "1"
          ],
          [
            "cf",
            // Central African Republic
            "236"
          ],
          [
            "td",
            // Chad
            "235"
          ],
          [
            "cl",
            // Chile
            "56"
          ],
          [
            "cn",
            // China
            "86",
            0,
            null,
            "0"
          ],
          [
            "cx",
            // Christmas Island
            "61",
            2,
            ["4", "89164"],
            // (4 is a mobile range shared with AU and CC)
            "0"
          ],
          [
            "cc",
            // Cocos (Keeling) Islands
            "61",
            1,
            ["4", "89162"],
            // (4 is a mobile range shared with AU and CX)
            "0"
          ],
          [
            "co",
            // Colombia
            "57",
            0,
            null,
            "0"
          ],
          [
            "km",
            // Comoros
            "269"
          ],
          [
            "cg",
            // Congo (Brazzaville)
            "242"
          ],
          [
            "cd",
            // Congo (Kinshasa)
            "243",
            0,
            null,
            "0"
          ],
          [
            "ck",
            // Cook Islands
            "682"
          ],
          [
            "cr",
            // Costa Rica
            "506"
          ],
          [
            "ci",
            // Côte d'Ivoire
            "225"
          ],
          [
            "hr",
            // Croatia
            "385",
            0,
            null,
            "0"
          ],
          [
            "cu",
            // Cuba
            "53",
            0,
            null,
            "0"
          ],
          [
            "cw",
            // Curaçao
            "599",
            0
          ],
          [
            "cy",
            // Cyprus
            "357"
          ],
          [
            "cz",
            // Czech Republic
            "420"
          ],
          [
            "dk",
            // Denmark
            "45"
          ],
          [
            "dj",
            // Djibouti
            "253"
          ],
          [
            "dm",
            // Dominica
            "1",
            13,
            ["767"],
            "1"
          ],
          [
            "do",
            // Dominican Republic
            "1",
            2,
            ["809", "829", "849"],
            "1"
          ],
          [
            "ec",
            // Ecuador
            "593",
            0,
            null,
            "0"
          ],
          [
            "eg",
            // Egypt
            "20",
            0,
            null,
            "0"
          ],
          [
            "sv",
            // El Salvador
            "503"
          ],
          [
            "gq",
            // Equatorial Guinea
            "240"
          ],
          [
            "er",
            // Eritrea
            "291",
            0,
            null,
            "0"
          ],
          [
            "ee",
            // Estonia
            "372"
          ],
          [
            "sz",
            // Eswatini
            "268"
          ],
          [
            "et",
            // Ethiopia
            "251",
            0,
            null,
            "0"
          ],
          [
            "fk",
            // Falkland Islands (Malvinas)
            "500"
          ],
          [
            "fo",
            // Faroe Islands
            "298"
          ],
          [
            "fj",
            // Fiji
            "679"
          ],
          [
            "fi",
            // Finland
            "358",
            0,
            ["4"],
            // (mobile range shared with AX)
            "0"
          ],
          [
            "fr",
            // France
            "33",
            0,
            null,
            "0"
          ],
          [
            "gf",
            // French Guiana
            "594",
            0,
            null,
            "0"
          ],
          [
            "pf",
            // French Polynesia
            "689"
          ],
          [
            "ga",
            // Gabon
            "241"
          ],
          [
            "gm",
            // Gambia
            "220"
          ],
          [
            "ge",
            // Georgia
            "995",
            0,
            null,
            "0"
          ],
          [
            "de",
            // Germany
            "49",
            0,
            null,
            "0"
          ],
          [
            "gh",
            // Ghana
            "233",
            0,
            null,
            "0"
          ],
          [
            "gi",
            // Gibraltar
            "350"
          ],
          [
            "gr",
            // Greece
            "30"
          ],
          [
            "gl",
            // Greenland
            "299"
          ],
          [
            "gd",
            // Grenada
            "1",
            14,
            ["473"],
            "1"
          ],
          [
            "gp",
            // Guadeloupe
            "590",
            0,
            null,
            "0"
          ],
          [
            "gu",
            // Guam
            "1",
            15,
            ["671"],
            "1"
          ],
          [
            "gt",
            // Guatemala
            "502"
          ],
          [
            "gg",
            // Guernsey
            "44",
            1,
            ["1481", "7781", "7839", "7911"],
            "0"
          ],
          [
            "gn",
            // Guinea
            "224"
          ],
          [
            "gw",
            // Guinea-Bissau
            "245"
          ],
          [
            "gy",
            // Guyana
            "592"
          ],
          [
            "ht",
            // Haiti
            "509"
          ],
          [
            "hn",
            // Honduras
            "504"
          ],
          [
            "hk",
            // Hong Kong SAR China
            "852"
          ],
          [
            "hu",
            // Hungary
            "36",
            0,
            null,
            "06"
          ],
          [
            "is",
            // Iceland
            "354"
          ],
          [
            "in",
            // India
            "91",
            0,
            null,
            "0"
          ],
          [
            "id",
            // Indonesia
            "62",
            0,
            null,
            "0"
          ],
          [
            "ir",
            // Iran
            "98",
            0,
            null,
            "0"
          ],
          [
            "iq",
            // Iraq
            "964",
            0,
            null,
            "0"
          ],
          [
            "ie",
            // Ireland
            "353",
            0,
            null,
            "0"
          ],
          [
            "im",
            // Isle of Man
            "44",
            2,
            ["1624", "74576", "7524", "7624", "7924"],
            "0"
          ],
          [
            "il",
            // Israel
            "972",
            0,
            null,
            "0"
          ],
          [
            "it",
            // Italy
            "39",
            0,
            ["3"]
            // (mobile range shared with VA)
          ],
          [
            "jm",
            // Jamaica
            "1",
            4,
            ["658", "876"],
            "1"
          ],
          [
            "jp",
            // Japan
            "81",
            0,
            null,
            "0"
          ],
          [
            "je",
            // Jersey
            "44",
            3,
            ["1534", "7509", "7700", "7797", "7829", "7937"],
            "0"
          ],
          [
            "jo",
            // Jordan
            "962",
            0,
            null,
            "0"
          ],
          [
            "kz",
            // Kazakhstan
            "7",
            1,
            ["33", "7"],
            // (33 is shared with RU)
            "8"
          ],
          [
            "ke",
            // Kenya
            "254",
            0,
            null,
            "0"
          ],
          [
            "ki",
            // Kiribati
            "686",
            0,
            null,
            "0"
          ],
          [
            "xk",
            // Kosovo
            "383",
            0,
            null,
            "0"
          ],
          [
            "kw",
            // Kuwait
            "965"
          ],
          [
            "kg",
            // Kyrgyzstan
            "996",
            0,
            null,
            "0"
          ],
          [
            "la",
            // Laos
            "856",
            0,
            null,
            "0"
          ],
          [
            "lv",
            // Latvia
            "371"
          ],
          [
            "lb",
            // Lebanon
            "961",
            0,
            null,
            "0"
          ],
          [
            "ls",
            // Lesotho
            "266"
          ],
          [
            "lr",
            // Liberia
            "231",
            0,
            null,
            "0"
          ],
          [
            "ly",
            // Libya
            "218",
            0,
            null,
            "0"
          ],
          [
            "li",
            // Liechtenstein
            "423",
            0,
            null,
            "0"
          ],
          [
            "lt",
            // Lithuania
            "370",
            0,
            null,
            "0"
          ],
          [
            "lu",
            // Luxembourg
            "352"
          ],
          [
            "mo",
            // Macao SAR China
            "853"
          ],
          [
            "mg",
            // Madagascar
            "261",
            0,
            null,
            "0"
          ],
          [
            "mw",
            // Malawi
            "265",
            0,
            null,
            "0"
          ],
          [
            "my",
            // Malaysia
            "60",
            0,
            null,
            "0"
          ],
          [
            "mv",
            // Maldives
            "960"
          ],
          [
            "ml",
            // Mali
            "223"
          ],
          [
            "mt",
            // Malta
            "356"
          ],
          [
            "mh",
            // Marshall Islands
            "692",
            0,
            null,
            "1"
          ],
          [
            "mq",
            // Martinique
            "596",
            0,
            null,
            "0"
          ],
          [
            "mr",
            // Mauritania
            "222"
          ],
          [
            "mu",
            // Mauritius
            "230"
          ],
          [
            "yt",
            // Mayotte
            "262",
            1,
            ["269", "639"],
            "0"
          ],
          [
            "mx",
            // Mexico
            "52"
          ],
          [
            "fm",
            // Micronesia
            "691"
          ],
          [
            "md",
            // Moldova
            "373",
            0,
            null,
            "0"
          ],
          [
            "mc",
            // Monaco
            "377",
            0,
            null,
            "0"
          ],
          [
            "mn",
            // Mongolia
            "976",
            0,
            null,
            "0"
          ],
          [
            "me",
            // Montenegro
            "382",
            0,
            null,
            "0"
          ],
          [
            "ms",
            // Montserrat
            "1",
            16,
            ["664"],
            "1"
          ],
          [
            "ma",
            // Morocco
            "212",
            0,
            ["6", "7"],
            // (mobile ranges shared with EH)
            "0"
          ],
          [
            "mz",
            // Mozambique
            "258"
          ],
          [
            "mm",
            // Myanmar (Burma)
            "95",
            0,
            null,
            "0"
          ],
          [
            "na",
            // Namibia
            "264",
            0,
            null,
            "0"
          ],
          [
            "nr",
            // Nauru
            "674"
          ],
          [
            "np",
            // Nepal
            "977",
            0,
            null,
            "0"
          ],
          [
            "nl",
            // Netherlands
            "31",
            0,
            null,
            "0"
          ],
          [
            "nc",
            // New Caledonia
            "687"
          ],
          [
            "nz",
            // New Zealand
            "64",
            0,
            null,
            "0"
          ],
          [
            "ni",
            // Nicaragua
            "505"
          ],
          [
            "ne",
            // Niger
            "227"
          ],
          [
            "ng",
            // Nigeria
            "234",
            0,
            null,
            "0"
          ],
          [
            "nu",
            // Niue
            "683"
          ],
          [
            "nf",
            // Norfolk Island
            "672"
          ],
          [
            "kp",
            // North Korea
            "850",
            0,
            null,
            "0"
          ],
          [
            "mk",
            // North Macedonia
            "389",
            0,
            null,
            "0"
          ],
          [
            "mp",
            // Northern Mariana Islands
            "1",
            17,
            ["670"],
            "1"
          ],
          [
            "no",
            // Norway
            "47",
            0,
            ["4", "9"]
            // (mobile ranges shared with SJ)
          ],
          [
            "om",
            // Oman
            "968"
          ],
          [
            "pk",
            // Pakistan
            "92",
            0,
            null,
            "0"
          ],
          [
            "pw",
            // Palau
            "680"
          ],
          [
            "ps",
            // Palestinian Territories
            "970",
            0,
            null,
            "0"
          ],
          [
            "pa",
            // Panama
            "507"
          ],
          [
            "pg",
            // Papua New Guinea
            "675"
          ],
          [
            "py",
            // Paraguay
            "595",
            0,
            null,
            "0"
          ],
          [
            "pe",
            // Peru
            "51",
            0,
            null,
            "0"
          ],
          [
            "ph",
            // Philippines
            "63",
            0,
            null,
            "0"
          ],
          [
            "pl",
            // Poland
            "48"
          ],
          [
            "pt",
            // Portugal
            "351"
          ],
          [
            "pr",
            // Puerto Rico
            "1",
            3,
            ["787", "939"],
            "1"
          ],
          [
            "qa",
            // Qatar
            "974"
          ],
          [
            "re",
            // Réunion
            "262",
            0,
            null,
            "0"
          ],
          [
            "ro",
            // Romania
            "40",
            0,
            null,
            "0"
          ],
          [
            "ru",
            // Russia
            "7",
            0,
            ["33"],
            // (shared with KZ)
            "8"
          ],
          [
            "rw",
            // Rwanda
            "250",
            0,
            null,
            "0"
          ],
          [
            "ws",
            // Samoa
            "685"
          ],
          [
            "sm",
            // San Marino
            "378"
          ],
          [
            "st",
            // São Tomé & Príncipe
            "239"
          ],
          [
            "sa",
            // Saudi Arabia
            "966",
            0,
            null,
            "0"
          ],
          [
            "sn",
            // Senegal
            "221"
          ],
          [
            "rs",
            // Serbia
            "381",
            0,
            null,
            "0"
          ],
          [
            "sc",
            // Seychelles
            "248"
          ],
          [
            "sl",
            // Sierra Leone
            "232",
            0,
            null,
            "0"
          ],
          [
            "sg",
            // Singapore
            "65"
          ],
          [
            "sx",
            // Sint Maarten
            "1",
            21,
            ["721"],
            "1"
          ],
          [
            "sk",
            // Slovakia
            "421",
            0,
            null,
            "0"
          ],
          [
            "si",
            // Slovenia
            "386",
            0,
            null,
            "0"
          ],
          [
            "sb",
            // Solomon Islands
            "677"
          ],
          [
            "so",
            // Somalia
            "252",
            0,
            null,
            "0"
          ],
          [
            "za",
            // South Africa
            "27",
            0,
            null,
            "0"
          ],
          [
            "kr",
            // South Korea
            "82",
            0,
            null,
            "0"
          ],
          [
            "ss",
            // South Sudan
            "211",
            0,
            null,
            "0"
          ],
          [
            "es",
            // Spain
            "34"
          ],
          [
            "lk",
            // Sri Lanka
            "94",
            0,
            null,
            "0"
          ],
          [
            "bl",
            // St. Barthélemy
            "590",
            1,
            null,
            "0"
          ],
          [
            "sh",
            // St. Helena
            "290"
          ],
          [
            "kn",
            // St. Kitts & Nevis
            "1",
            18,
            ["869"],
            "1"
          ],
          [
            "lc",
            // St. Lucia
            "1",
            19,
            ["758"],
            "1"
          ],
          [
            "mf",
            // St. Martin
            "590",
            2,
            null,
            "0"
          ],
          [
            "pm",
            // St. Pierre & Miquelon
            "508",
            0,
            null,
            "0"
          ],
          [
            "vc",
            // St. Vincent & Grenadines
            "1",
            20,
            ["784"],
            "1"
          ],
          [
            "sd",
            // Sudan
            "249",
            0,
            null,
            "0"
          ],
          [
            "sr",
            // Suriname
            "597"
          ],
          [
            "sj",
            // Svalbard & Jan Mayen
            "47",
            1,
            ["4", "79", "9"]
            // (4 and 9 are mobile ranges shared with NO)
          ],
          [
            "se",
            // Sweden
            "46",
            0,
            null,
            "0"
          ],
          [
            "ch",
            // Switzerland
            "41",
            0,
            null,
            "0"
          ],
          [
            "sy",
            // Syria
            "963",
            0,
            null,
            "0"
          ],
          [
            "tw",
            // Taiwan
            "886",
            0,
            null,
            "0"
          ],
          [
            "tj",
            // Tajikistan
            "992"
          ],
          [
            "tz",
            // Tanzania
            "255",
            0,
            null,
            "0"
          ],
          [
            "th",
            // Thailand
            "66",
            0,
            null,
            "0"
          ],
          [
            "tl",
            // Timor-Leste
            "670"
          ],
          [
            "tg",
            // Togo
            "228"
          ],
          [
            "tk",
            // Tokelau
            "690"
          ],
          [
            "to",
            // Tonga
            "676"
          ],
          [
            "tt",
            // Trinidad & Tobago
            "1",
            22,
            ["868"],
            "1"
          ],
          [
            "tn",
            // Tunisia
            "216"
          ],
          [
            "tr",
            // Turkey
            "90",
            0,
            null,
            "0"
          ],
          [
            "tm",
            // Turkmenistan
            "993",
            0,
            null,
            "8"
          ],
          [
            "tc",
            // Turks & Caicos Islands
            "1",
            23,
            ["649"],
            "1"
          ],
          [
            "tv",
            // Tuvalu
            "688"
          ],
          [
            "vi",
            // U.S. Virgin Islands
            "1",
            24,
            ["340"],
            "1"
          ],
          [
            "ug",
            // Uganda
            "256",
            0,
            null,
            "0"
          ],
          [
            "ua",
            // Ukraine
            "380",
            0,
            null,
            "0"
          ],
          [
            "ae",
            // United Arab Emirates
            "971",
            0,
            null,
            "0"
          ],
          [
            "gb",
            // United Kingdom
            "44",
            0,
            null,
            "0"
          ],
          [
            "us",
            // United States
            "1",
            0,
            null,
            "1"
          ],
          [
            "uy",
            // Uruguay
            "598",
            0,
            null,
            "0"
          ],
          [
            "uz",
            // Uzbekistan
            "998"
          ],
          [
            "vu",
            // Vanuatu
            "678"
          ],
          [
            "va",
            // Vatican City
            "39",
            1,
            ["06698", "3"]
            // (3 is a mobile range shared with IT)
          ],
          [
            "ve",
            // Venezuela
            "58",
            0,
            null,
            "0"
          ],
          [
            "vn",
            // Vietnam
            "84",
            0,
            null,
            "0"
          ],
          [
            "wf",
            // Wallis & Futuna
            "681"
          ],
          [
            "eh",
            // Western Sahara
            "212",
            1,
            ["5288", "5289", "6", "7"],
            // (6 and 7 are mobile ranges shared with MA)
            "0"
          ],
          [
            "ye",
            // Yemen
            "967",
            0,
            null,
            "0"
          ],
          [
            "zm",
            // Zambia
            "260",
            0,
            null,
            "0"
          ],
          [
            "zw",
            // Zimbabwe
            "263",
            0,
            null,
            "0"
          ]
        ];
        var allCountries = [];
        for (const c of rawCountryData) {
          allCountries.push({
            name: "",
            // populated in the plugin
            iso2: c[0],
            dialCode: c[1],
            priority: c[2] || 0,
            areaCodes: c[3] || null,
            nodeById: {},
            // populated by the plugin
            nationalPrefix: c[4] || null,
            normalisedName: "",
            // populated in the plugin
            initials: "",
            // populated in the plugin
            dialCodePlus: ""
            // populated in the plugin
          });
        }
        var data_default = allCountries;
        var countryTranslations2 = {
          ad: "Andorra",
          ae: "United Arab Emirates",
          af: "Afghanistan",
          ag: "Antigua & Barbuda",
          ai: "Anguilla",
          al: "Albania",
          am: "Armenia",
          ao: "Angola",
          ar: "Argentina",
          as: "American Samoa",
          at: "Austria",
          au: "Australia",
          aw: "Aruba",
          ax: "Åland Islands",
          az: "Azerbaijan",
          ba: "Bosnia & Herzegovina",
          bb: "Barbados",
          bd: "Bangladesh",
          be: "Belgium",
          bf: "Burkina Faso",
          bg: "Bulgaria",
          bh: "Bahrain",
          bi: "Burundi",
          bj: "Benin",
          bl: "St. Barthélemy",
          bm: "Bermuda",
          bn: "Brunei",
          bo: "Bolivia",
          bq: "Caribbean Netherlands",
          br: "Brazil",
          bs: "Bahamas",
          bt: "Bhutan",
          bw: "Botswana",
          by: "Belarus",
          bz: "Belize",
          ca: "Canada",
          cc: "Cocos (Keeling) Islands",
          cd: "Congo - Kinshasa",
          cf: "Central African Republic",
          cg: "Congo - Brazzaville",
          ch: "Switzerland",
          ci: "Côte d’Ivoire",
          ck: "Cook Islands",
          cl: "Chile",
          cm: "Cameroon",
          cn: "China",
          co: "Colombia",
          cr: "Costa Rica",
          cu: "Cuba",
          cv: "Cape Verde",
          cw: "Curaçao",
          cx: "Christmas Island",
          cy: "Cyprus",
          cz: "Czechia",
          de: "Germany",
          dj: "Djibouti",
          dk: "Denmark",
          dm: "Dominica",
          do: "Dominican Republic",
          dz: "Algeria",
          ec: "Ecuador",
          ee: "Estonia",
          eg: "Egypt",
          eh: "Western Sahara",
          er: "Eritrea",
          es: "Spain",
          et: "Ethiopia",
          fi: "Finland",
          fj: "Fiji",
          fk: "Falkland Islands",
          fm: "Micronesia",
          fo: "Faroe Islands",
          fr: "France",
          ga: "Gabon",
          gb: "United Kingdom",
          gd: "Grenada",
          ge: "Georgia",
          gf: "French Guiana",
          gg: "Guernsey",
          gh: "Ghana",
          gi: "Gibraltar",
          gl: "Greenland",
          gm: "Gambia",
          gn: "Guinea",
          gp: "Guadeloupe",
          gq: "Equatorial Guinea",
          gr: "Greece",
          gt: "Guatemala",
          gu: "Guam",
          gw: "Guinea-Bissau",
          gy: "Guyana",
          hk: "Hong Kong SAR China",
          hn: "Honduras",
          hr: "Croatia",
          ht: "Haiti",
          hu: "Hungary",
          id: "Indonesia",
          ie: "Ireland",
          il: "Israel",
          im: "Isle of Man",
          in: "India",
          io: "British Indian Ocean Territory",
          iq: "Iraq",
          ir: "Iran",
          is: "Iceland",
          it: "Italy",
          je: "Jersey",
          jm: "Jamaica",
          jo: "Jordan",
          jp: "Japan",
          ke: "Kenya",
          kg: "Kyrgyzstan",
          kh: "Cambodia",
          ki: "Kiribati",
          km: "Comoros",
          kn: "St. Kitts & Nevis",
          kp: "North Korea",
          kr: "South Korea",
          kw: "Kuwait",
          ky: "Cayman Islands",
          kz: "Kazakhstan",
          la: "Laos",
          lb: "Lebanon",
          lc: "St. Lucia",
          li: "Liechtenstein",
          lk: "Sri Lanka",
          lr: "Liberia",
          ls: "Lesotho",
          lt: "Lithuania",
          lu: "Luxembourg",
          lv: "Latvia",
          ly: "Libya",
          ma: "Morocco",
          mc: "Monaco",
          md: "Moldova",
          me: "Montenegro",
          mf: "St. Martin",
          mg: "Madagascar",
          mh: "Marshall Islands",
          mk: "North Macedonia",
          ml: "Mali",
          mm: "Myanmar (Burma)",
          mn: "Mongolia",
          mo: "Macao SAR China",
          mp: "Northern Mariana Islands",
          mq: "Martinique",
          mr: "Mauritania",
          ms: "Montserrat",
          mt: "Malta",
          mu: "Mauritius",
          mv: "Maldives",
          mw: "Malawi",
          mx: "Mexico",
          my: "Malaysia",
          mz: "Mozambique",
          na: "Namibia",
          nc: "New Caledonia",
          ne: "Niger",
          nf: "Norfolk Island",
          ng: "Nigeria",
          ni: "Nicaragua",
          nl: "Netherlands",
          no: "Norway",
          np: "Nepal",
          nr: "Nauru",
          nu: "Niue",
          nz: "New Zealand",
          om: "Oman",
          pa: "Panama",
          pe: "Peru",
          pf: "French Polynesia",
          pg: "Papua New Guinea",
          ph: "Philippines",
          pk: "Pakistan",
          pl: "Poland",
          pm: "St. Pierre & Miquelon",
          pr: "Puerto Rico",
          ps: "Palestinian Territories",
          pt: "Portugal",
          pw: "Palau",
          py: "Paraguay",
          qa: "Qatar",
          re: "Réunion",
          ro: "Romania",
          rs: "Serbia",
          ru: "Russia",
          rw: "Rwanda",
          sa: "Saudi Arabia",
          sb: "Solomon Islands",
          sc: "Seychelles",
          sd: "Sudan",
          se: "Sweden",
          sg: "Singapore",
          sh: "St. Helena",
          si: "Slovenia",
          sj: "Svalbard & Jan Mayen",
          sk: "Slovakia",
          sl: "Sierra Leone",
          sm: "San Marino",
          sn: "Senegal",
          so: "Somalia",
          sr: "Suriname",
          ss: "South Sudan",
          st: "São Tomé & Príncipe",
          sv: "El Salvador",
          sx: "Sint Maarten",
          sy: "Syria",
          sz: "Eswatini",
          tc: "Turks & Caicos Islands",
          td: "Chad",
          tg: "Togo",
          th: "Thailand",
          tj: "Tajikistan",
          tk: "Tokelau",
          tl: "Timor-Leste",
          tm: "Turkmenistan",
          tn: "Tunisia",
          to: "Tonga",
          tr: "Turkey",
          tt: "Trinidad & Tobago",
          tv: "Tuvalu",
          tw: "Taiwan",
          tz: "Tanzania",
          ua: "Ukraine",
          ug: "Uganda",
          us: "United States",
          uy: "Uruguay",
          uz: "Uzbekistan",
          va: "Vatican City",
          vc: "St. Vincent & Grenadines",
          ve: "Venezuela",
          vg: "British Virgin Islands",
          vi: "U.S. Virgin Islands",
          vn: "Vietnam",
          vu: "Vanuatu",
          wf: "Wallis & Futuna",
          ws: "Samoa",
          ye: "Yemen",
          yt: "Mayotte",
          za: "South Africa",
          zm: "Zambia",
          zw: "Zimbabwe"
        };
        var countries_default = countryTranslations2;
        var interfaceTranslations2 = {
          selectedCountryAriaLabel: "Change country, selected ${countryName} (${dialCode})",
          noCountrySelected: "Select country",
          countryListAriaLabel: "List of countries",
          searchPlaceholder: "Search",
          clearSearchAriaLabel: "Clear search",
          zeroSearchResults: "No results found",
          oneSearchResult: "1 result found",
          multipleSearchResults: "${count} results found",
          // additional countries (not supported by country-list library)
          ac: "Ascension Island",
          xk: "Kosovo"
        };
        var interface_default = interfaceTranslations2;
        var allTranslations2 = { ...countries_default, ...interface_default };
        var en_default = allTranslations2;
        var EVENTS = {
          OPEN_COUNTRY_DROPDOWN: "open:countrydropdown",
          CLOSE_COUNTRY_DROPDOWN: "close:countrydropdown",
          COUNTRY_CHANGE: "countrychange",
          INPUT: "input"
          // used for synthetic input trigger
        };
        var CLASSES = {
          HIDE: "iti__hide",
          V_HIDE: "iti__v-hide",
          ARROW_UP: "iti__arrow--up",
          GLOBE: "iti__globe",
          FLAG: "iti__flag",
          COUNTRY_ITEM: "iti__country",
          HIGHLIGHT: "iti__highlight"
        };
        var KEYS = {
          ARROW_UP: "ArrowUp",
          ARROW_DOWN: "ArrowDown",
          SPACE: " ",
          ENTER: "Enter",
          ESC: "Escape",
          TAB: "Tab"
        };
        var INPUT_TYPES = {
          PASTE: "insertFromPaste",
          DELETE_FWD: "deleteContentForward"
        };
        var REGEX = {
          ALPHA_UNICODE: new RegExp("\\p{L}", "u"),
          // any kind of letter from any language
          NON_PLUS_NUMERIC: /[^+0-9]/,
          // chars that are NOT + or digit
          NON_PLUS_NUMERIC_GLOBAL: /[^+0-9]/g,
          // chars that are NOT + or digit (global)
          HIDDEN_SEARCH_CHAR: /^[a-zA-ZÀ-ÿа-яА-Я ]$/
          // single acceptable hidden-search char
        };
        var TIMINGS = {
          HIDDEN_SEARCH_RESET_MS: 1e3
        };
        var SENTINELS = {
          UNKNOWN_NUMBER_TYPE: -99,
          UNKNOWN_VALIDATION_ERROR: -99
        };
        var LAYOUT = {
          SANE_SELECTED_WITH_DIAL_WIDTH: 78,
          // px width fallback when separateDialCode enabled
          SANE_SELECTED_NO_DIAL_WIDTH: 42,
          // px width fallback when no separate dial code
          INPUT_PADDING_EXTRA_LEFT: 6
          // px gap between selected country container and input text
        };
        var DIAL = {
          NANP: "1"
          // North American Numbering Plan
        };
        var UK = {
          DIAL_CODE: "44",
          // +44 United Kingdom
          MOBILE_PREFIX: "7",
          // UK mobile numbers start with 7 after national trunk (0) or core section
          MOBILE_CORE_LENGTH: 10
          // core number length (excluding dial code / national prefix) for mobiles
        };
        var US = {
          ISO2: "us"
        };
        var PLACEHOLDER_MODES = {
          AGGRESSIVE: "aggressive",
          POLITE: "polite"
        };
        var INITIAL_COUNTRY = {
          AUTO: "auto"
        };
        var DATA_KEYS = {
          COUNTRY_CODE: "countryCode",
          DIAL_CODE: "dialCode"
        };
        var ARIA = {
          EXPANDED: "aria-expanded",
          LABEL: "aria-label",
          SELECTED: "aria-selected",
          ACTIVE_DESCENDANT: "aria-activedescendant",
          HASPOPUP: "aria-haspopup",
          CONTROLS: "aria-controls",
          HIDDEN: "aria-hidden",
          AUTOCOMPLETE: "aria-autocomplete",
          MODAL: "aria-modal"
        };
        var mq = (q) => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(q).matches;
        var computeDefaultUseFullscreenPopup = () => {
          if (typeof navigator !== "undefined" && typeof window !== "undefined") {
            const isMobileUserAgent = /Android.+Mobile|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
              navigator.userAgent
            );
            const isNarrowViewport = mq("(max-width: 500px)");
            const isShortViewport = mq("(max-height: 600px)");
            const isCoarsePointer = mq("(pointer: coarse)");
            return isMobileUserAgent || isNarrowViewport || isCoarsePointer && isShortViewport;
          }
          return false;
        };
        var defaults = {
          // Allow alphanumeric "phonewords" (e.g. +1 800 FLOWERS) as valid numbers
          allowPhonewords: false,
          //* Whether or not to allow the dropdown.
          allowDropdown: true,
          //* Add a placeholder in the input with an example number for the selected country.
          autoPlaceholder: PLACEHOLDER_MODES.POLITE,
          //* Modify the parentClass.
          containerClass: "",
          //* The order of the countries in the dropdown. Defaults to alphabetical.
          countryOrder: null,
          //* Add a country search input at the top of the dropdown.
          countrySearch: true,
          //* Modify the auto placeholder.
          customPlaceholder: null,
          //* Append menu to specified element.
          dropdownContainer: null,
          //* Don't display these countries.
          excludeCountries: [],
          //* Fix the dropdown width to the input width (rather than being as wide as the longest country name).
          fixDropdownWidth: true,
          //* Format the number as the user types
          formatAsYouType: true,
          //* Format the input value during initialisation and on setNumber.
          formatOnDisplay: true,
          //* geoIp lookup function.
          geoIpLookup: null,
          //* Inject a hidden input with the name returned from this function, and on submit, populate it with the result of getNumber.
          hiddenInput: null,
          //* Internationalise the plugin text e.g. search input placeholder, country names.
          i18n: {},
          //* Initial country.
          initialCountry: "",
          //* A function to load the utils script.
          loadUtils: null,
          //* National vs international formatting for numbers e.g. placeholders and displaying existing numbers.
          nationalMode: true,
          //* Display only these countries.
          onlyCountries: [],
          //* Number type to use for placeholders.
          placeholderNumberType: "MOBILE",
          //* Show flags - for both the selected country, and in the country dropdown
          showFlags: true,
          //* Display the international dial code next to the selected flag.
          separateDialCode: false,
          //* Only allow certain chars e.g. a plus followed by numeric digits, and cap at max valid length.
          strictMode: false,
          //* Use full screen popup instead of dropdown for country list.
          useFullscreenPopup: computeDefaultUseFullscreenPopup(),
          //* The number type to enforce during validation.
          validationNumberTypes: ["MOBILE"]
        };
        var applyOptionSideEffects = (o, defaultEnglishStrings) => {
          if (o.useFullscreenPopup) {
            o.fixDropdownWidth = false;
          }
          if (o.onlyCountries.length === 1) {
            o.initialCountry = o.onlyCountries[0];
          }
          if (o.separateDialCode) {
            o.nationalMode = false;
          }
          if (o.allowDropdown && !o.showFlags && !o.separateDialCode) {
            o.nationalMode = false;
          }
          if (o.useFullscreenPopup && !o.dropdownContainer) {
            o.dropdownContainer = document.body;
          }
          o.i18n = { ...defaultEnglishStrings, ...o.i18n };
        };
        var getNumeric = (s) => s.replace(/\D/g, "");
        var normaliseString = (s = "") => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        var getMatchedCountries = (countries, query) => {
          const normalisedQuery = normaliseString(query);
          const iso2Matches = [];
          const nameStartWith = [];
          const nameContains = [];
          const dialCodeMatches = [];
          const dialCodeContains = [];
          const initialsMatches = [];
          for (const c of countries) {
            if (c.iso2 === normalisedQuery) {
              iso2Matches.push(c);
            } else if (c.normalisedName.startsWith(normalisedQuery)) {
              nameStartWith.push(c);
            } else if (c.normalisedName.includes(normalisedQuery)) {
              nameContains.push(c);
            } else if (normalisedQuery === c.dialCode || normalisedQuery === c.dialCodePlus) {
              dialCodeMatches.push(c);
            } else if (c.dialCodePlus.includes(normalisedQuery)) {
              dialCodeContains.push(c);
            } else if (c.initials.includes(normalisedQuery)) {
              initialsMatches.push(c);
            }
          }
          const sortByPriority = (a, b) => a.priority - b.priority;
          return [
            ...iso2Matches.sort(sortByPriority),
            ...nameStartWith.sort(sortByPriority),
            ...nameContains.sort(sortByPriority),
            ...dialCodeMatches.sort(sortByPriority),
            ...dialCodeContains.sort(sortByPriority),
            ...initialsMatches.sort(sortByPriority)
          ];
        };
        var findFirstCountryStartingWith = (countries, query) => {
          const lowerQuery = query.toLowerCase();
          for (const c of countries) {
            const lowerName = c.name.toLowerCase();
            if (lowerName.startsWith(lowerQuery)) {
              return c;
            }
          }
          return null;
        };
        var buildClassNames = (flags) => Object.keys(flags).filter((k) => Boolean(flags[k])).join(" ");
        var createEl = (tagName, attrs, container) => {
          const el = document.createElement(tagName);
          if (attrs) {
            Object.entries(attrs).forEach(
              ([key, value]) => el.setAttribute(key, value)
            );
          }
          if (container) {
            container.appendChild(el);
          }
          return el;
        };
        var buildSearchIcon = () => `
  <svg class="iti__search-icon-svg" width="14" height="14" viewBox="0 0 24 24" focusable="false" ${ARIA.HIDDEN}="true">
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>`;
        var buildClearIcon = (id2) => {
          const maskId = `iti-${id2}-clear-mask`;
          return `
    <svg class="iti__search-clear-svg" width="12" height="12" viewBox="0 0 16 16" ${ARIA.HIDDEN}="true" focusable="false">
      <mask id="${maskId}" maskUnits="userSpaceOnUse">
        <rect width="16" height="16" fill="white" />
        <path d="M5.2 5.2 L10.8 10.8 M10.8 5.2 L5.2 10.8" stroke="black" stroke-linecap="round" class="iti__search-clear-x" />
      </mask>
      <circle cx="8" cy="8" r="8" class="iti__search-clear-bg" mask="url(#${maskId})" />
    </svg>`;
        };
        var UI = class {
          constructor(input, options, id2) {
            this.highlightedItem = null;
            input.dataset.intlTelInputId = id2.toString();
            this.telInput = input;
            this.options = options;
            this.id = id2;
            this.hadInitialPlaceholder = Boolean(input.getAttribute("placeholder"));
            this.isRTL = !!this.telInput.closest("[dir=rtl]");
            if (this.options.separateDialCode) {
              this.originalPaddingLeft = this.telInput.style.paddingLeft;
            }
          }
          //* Generate all of the markup for the plugin: the selected country overlay, and the dropdown.
          generateMarkup(countries) {
            this.countries = countries;
            this._prepareTelInput();
            const wrapper = this._createWrapperAndInsert();
            this._maybeBuildCountryContainer(wrapper);
            wrapper.appendChild(this.telInput);
            this._maybeUpdateInputPaddingAndReveal();
            this._maybeBuildHiddenInputs(wrapper);
          }
          _prepareTelInput() {
            this.telInput.classList.add("iti__tel-input");
            if (!this.telInput.hasAttribute("autocomplete") && !this.telInput.form?.hasAttribute("autocomplete")) {
              this.telInput.setAttribute("autocomplete", "off");
            }
          }
          _createWrapperAndInsert() {
            const { allowDropdown, showFlags, containerClass, useFullscreenPopup } = this.options;
            const parentClasses = buildClassNames({
              iti: true,
              "iti--allow-dropdown": allowDropdown,
              "iti--show-flags": showFlags,
              "iti--inline-dropdown": !useFullscreenPopup,
              [containerClass]: Boolean(containerClass)
            });
            const wrapper = createEl("div", { class: parentClasses });
            if (this.isRTL) {
              wrapper.setAttribute("dir", "ltr");
            }
            this.telInput.before(wrapper);
            return wrapper;
          }
          _maybeBuildCountryContainer(wrapper) {
            const { allowDropdown, separateDialCode, showFlags } = this.options;
            if (allowDropdown || showFlags || separateDialCode) {
              this.countryContainer = createEl(
                "div",
                // visibly hidden until we measure it's width to set the input padding correctly
                { class: `iti__country-container ${CLASSES.V_HIDE}` },
                wrapper
              );
              if (allowDropdown) {
                this.selectedCountry = createEl(
                  "button",
                  {
                    type: "button",
                    class: "iti__selected-country",
                    [ARIA.EXPANDED]: "false",
                    [ARIA.LABEL]: this.options.i18n.noCountrySelected,
                    [ARIA.HASPOPUP]: "dialog",
                    [ARIA.CONTROLS]: `iti-${this.id}__dropdown-content`
                  },
                  this.countryContainer
                );
                if (this.telInput.disabled) {
                  this.selectedCountry.setAttribute("disabled", "true");
                }
              } else {
                this.selectedCountry = createEl(
                  "div",
                  { class: "iti__selected-country" },
                  this.countryContainer
                );
              }
              const selectedCountryPrimary = createEl(
                "div",
                { class: "iti__selected-country-primary" },
                this.selectedCountry
              );
              this.selectedCountryInner = createEl(
                "div",
                { class: CLASSES.FLAG },
                selectedCountryPrimary
              );
              if (allowDropdown) {
                this.dropdownArrow = createEl(
                  "div",
                  { class: "iti__arrow", [ARIA.HIDDEN]: "true" },
                  selectedCountryPrimary
                );
              }
              if (separateDialCode) {
                this.selectedDialCode = createEl(
                  "div",
                  { class: "iti__selected-dial-code" },
                  this.selectedCountry
                );
              }
              if (allowDropdown) {
                this._buildDropdownContent();
              }
            }
          }
          _buildDropdownContent() {
            const {
              fixDropdownWidth,
              useFullscreenPopup,
              countrySearch,
              i18n,
              dropdownContainer,
              containerClass
            } = this.options;
            const extraClasses = fixDropdownWidth ? "" : "iti--flexible-dropdown-width";
            this.dropdownContent = createEl("div", {
              id: `iti-${this.id}__dropdown-content`,
              class: `iti__dropdown-content ${CLASSES.HIDE} ${extraClasses}`,
              role: "dialog",
              [ARIA.MODAL]: "true"
            });
            if (this.isRTL) {
              this.dropdownContent.setAttribute("dir", "rtl");
            }
            if (countrySearch) {
              this._buildSearchUI();
            }
            this.countryList = createEl(
              "ul",
              {
                class: "iti__country-list",
                id: `iti-${this.id}__country-listbox`,
                role: "listbox",
                [ARIA.LABEL]: i18n.countryListAriaLabel
              },
              this.dropdownContent
            );
            this._appendListItems();
            if (countrySearch) {
              this.updateSearchResultsA11yText();
            }
            if (dropdownContainer) {
              const dropdownClasses = buildClassNames({
                iti: true,
                "iti--container": true,
                "iti--fullscreen-popup": useFullscreenPopup,
                "iti--inline-dropdown": !useFullscreenPopup,
                [containerClass]: Boolean(containerClass)
              });
              this.dropdown = createEl("div", { class: dropdownClasses });
              this.dropdown.appendChild(this.dropdownContent);
            } else {
              this.countryContainer.appendChild(this.dropdownContent);
            }
          }
          _buildSearchUI() {
            const { i18n } = this.options;
            const searchWrapper = createEl(
              "div",
              { class: "iti__search-input-wrapper" },
              this.dropdownContent
            );
            this.searchIcon = createEl(
              "span",
              {
                class: "iti__search-icon",
                [ARIA.HIDDEN]: "true"
              },
              searchWrapper
            );
            this.searchIcon.innerHTML = buildSearchIcon();
            this.searchInput = createEl(
              "input",
              {
                id: `iti-${this.id}__search-input`,
                // Chrome says inputs need either a name or an id
                type: "search",
                class: "iti__search-input",
                placeholder: i18n.searchPlaceholder,
                // role=combobox + aria-autocomplete=list + aria-activedescendant allows maintaining focus on the search input while allowing users to navigate search results with up/down keyboard keys
                role: "combobox",
                [ARIA.EXPANDED]: "true",
                [ARIA.LABEL]: i18n.searchPlaceholder,
                [ARIA.CONTROLS]: `iti-${this.id}__country-listbox`,
                [ARIA.AUTOCOMPLETE]: "list",
                autocomplete: "off"
              },
              searchWrapper
            );
            this.searchClearButton = createEl(
              "button",
              {
                type: "button",
                class: `iti__search-clear ${CLASSES.HIDE}`,
                [ARIA.LABEL]: i18n.clearSearchAriaLabel,
                tabindex: "-1"
              },
              searchWrapper
            );
            this.searchClearButton.innerHTML = buildClearIcon(this.id);
            this.searchResultsA11yText = createEl(
              "span",
              { class: "iti__a11y-text" },
              this.dropdownContent
            );
            this.searchNoResults = createEl(
              "div",
              {
                class: `iti__no-results ${CLASSES.HIDE}`,
                [ARIA.HIDDEN]: "true"
                // all a11y messaging happens in this.searchResultsA11yText
              },
              this.dropdownContent
            );
            this.searchNoResults.textContent = i18n.zeroSearchResults;
          }
          _maybeUpdateInputPaddingAndReveal() {
            if (this.countryContainer) {
              this.updateInputPadding();
              this.countryContainer.classList.remove(CLASSES.V_HIDE);
            }
          }
          _maybeBuildHiddenInputs(wrapper) {
            const { hiddenInput } = this.options;
            if (hiddenInput) {
              const telInputName = this.telInput.getAttribute("name") || "";
              const names = hiddenInput(telInputName);
              if (names.phone) {
                const existingInput = this.telInput.form?.querySelector(
                  `input[name="${names.phone}"]`
                );
                if (existingInput) {
                  this.hiddenInput = existingInput;
                } else {
                  this.hiddenInput = createEl("input", {
                    type: "hidden",
                    name: names.phone
                  });
                  wrapper.appendChild(this.hiddenInput);
                }
              }
              if (names.country) {
                const existingInput = this.telInput.form?.querySelector(
                  `input[name="${names.country}"]`
                );
                if (existingInput) {
                  this.hiddenInputCountry = existingInput;
                } else {
                  this.hiddenInputCountry = createEl("input", {
                    type: "hidden",
                    name: names.country
                  });
                  wrapper.appendChild(this.hiddenInputCountry);
                }
              }
            }
          }
          //* For each country: add a country list item <li> to the countryList <ul> container.
          _appendListItems() {
            const frag = document.createDocumentFragment();
            for (let i = 0; i < this.countries.length; i++) {
              const c = this.countries[i];
              const liClass = buildClassNames({
                [CLASSES.COUNTRY_ITEM]: true,
                [CLASSES.HIGHLIGHT]: i === 0
              });
              const listItem = createEl("li", {
                id: `iti-${this.id}__item-${c.iso2}`,
                class: liClass,
                tabindex: "-1",
                role: "option",
                [ARIA.SELECTED]: "false"
              });
              listItem.dataset.dialCode = c.dialCode;
              listItem.dataset.countryCode = c.iso2;
              c.nodeById[this.id] = listItem;
              if (this.options.showFlags) {
                createEl("div", { class: `${CLASSES.FLAG} iti__${c.iso2}` }, listItem);
              }
              const nameEl = createEl("span", { class: "iti__country-name" }, listItem);
              nameEl.textContent = c.name;
              const dialEl = createEl("span", { class: "iti__dial-code" }, listItem);
              if (this.isRTL) {
                dialEl.setAttribute("dir", "ltr");
              }
              dialEl.textContent = `+${c.dialCode}`;
              frag.appendChild(listItem);
            }
            this.countryList.appendChild(frag);
          }
          //* Update the input padding to make space for the selected country/dial code.
          updateInputPadding() {
            if (this.selectedCountry) {
              const fallbackWidth = this.options.separateDialCode ? LAYOUT.SANE_SELECTED_WITH_DIAL_WIDTH : LAYOUT.SANE_SELECTED_NO_DIAL_WIDTH;
              const selectedCountryWidth = this.selectedCountry.offsetWidth || this._getHiddenSelectedCountryWidth() || fallbackWidth;
              const inputPadding = selectedCountryWidth + LAYOUT.INPUT_PADDING_EXTRA_LEFT;
              this.telInput.style.paddingLeft = `${inputPadding}px`;
            }
          }
          //* When input is in a hidden container during init, we cannot calculate the selected country width.
          //* Fix: clone the markup, make it invisible, add it to the end of the DOM, and then measure it's width.
          //* To get the right styling to apply, all we need is a shallow clone of the container,
          //* and then to inject a deep clone of the selectedCountry element.
          _getHiddenSelectedCountryWidth() {
            if (this.telInput.parentNode) {
              let body;
              try {
                body = window.top.document.body;
              } catch (e) {
                body = document.body;
              }
              const containerClone = this.telInput.parentNode.cloneNode(
                false
              );
              containerClone.style.visibility = "hidden";
              body.appendChild(containerClone);
              const countryContainerClone = this.countryContainer.cloneNode();
              containerClone.appendChild(countryContainerClone);
              const selectedCountryClone = this.selectedCountry.cloneNode(
                true
              );
              countryContainerClone.appendChild(selectedCountryClone);
              const width = selectedCountryClone.offsetWidth;
              body.removeChild(containerClone);
              return width;
            }
            return 0;
          }
          //* Update search results text (for a11y).
          updateSearchResultsA11yText() {
            const { i18n } = this.options;
            const count = this.countryList.childElementCount;
            let searchText;
            if (count === 0) {
              searchText = i18n.zeroSearchResults;
            } else {
              if (i18n.searchResultsText) {
                searchText = i18n.searchResultsText(count);
              } else if (count === 1) {
                searchText = i18n.oneSearchResult;
              } else {
                searchText = i18n.multipleSearchResults.replace(
                  "${count}",
                  count.toString()
                );
              }
            }
            this.searchResultsA11yText.textContent = searchText;
          }
          //* Check if an element is visible within it's container, else scroll until it is.
          scrollTo(element) {
            const container = this.countryList;
            const scrollTop = document.documentElement.scrollTop;
            const containerHeight = container.offsetHeight;
            const containerTop = container.getBoundingClientRect().top + scrollTop;
            const containerBottom = containerTop + containerHeight;
            const elementHeight = element.offsetHeight;
            const elementTop = element.getBoundingClientRect().top + scrollTop;
            const elementBottom = elementTop + elementHeight;
            const newScrollTop = elementTop - containerTop + container.scrollTop;
            if (elementTop < containerTop) {
              container.scrollTop = newScrollTop;
            } else if (elementBottom > containerBottom) {
              const heightDifference = containerHeight - elementHeight;
              container.scrollTop = newScrollTop - heightDifference;
            }
          }
          //* Remove highlighting from other list items and highlight the given item.
          highlightListItem(listItem, shouldFocus) {
            const prevItem = this.highlightedItem;
            if (prevItem) {
              prevItem.classList.remove(CLASSES.HIGHLIGHT);
              prevItem.setAttribute(ARIA.SELECTED, "false");
            }
            this.highlightedItem = listItem;
            if (this.highlightedItem) {
              this.highlightedItem.classList.add(CLASSES.HIGHLIGHT);
              this.highlightedItem.setAttribute(ARIA.SELECTED, "true");
              if (this.options.countrySearch) {
                const activeDescendant = this.highlightedItem.getAttribute("id") || "";
                this.searchInput.setAttribute(ARIA.ACTIVE_DESCENDANT, activeDescendant);
              }
            }
            if (shouldFocus) {
              this.highlightedItem.focus();
            }
          }
          //* Country search: Filter the country list to the given array of countries.
          filterCountries(matchedCountries) {
            this.countryList.innerHTML = "";
            let noCountriesAddedYet = true;
            for (const c of matchedCountries) {
              const listItem = c.nodeById[this.id];
              if (listItem) {
                this.countryList.appendChild(listItem);
                if (noCountriesAddedYet) {
                  this.highlightListItem(listItem, false);
                  noCountriesAddedYet = false;
                }
              }
            }
            if (noCountriesAddedYet) {
              this.highlightListItem(null, false);
              if (this.searchNoResults) {
                this.searchNoResults.classList.remove(CLASSES.HIDE);
              }
            } else if (this.searchNoResults) {
              this.searchNoResults.classList.add(CLASSES.HIDE);
            }
            this.countryList.scrollTop = 0;
            this.updateSearchResultsA11yText();
          }
          destroy() {
            this.telInput.iti = void 0;
            delete this.telInput.dataset.intlTelInputId;
            if (this.options.separateDialCode) {
              this.telInput.style.paddingLeft = this.originalPaddingLeft;
            }
            const wrapper = this.telInput.parentNode;
            wrapper.before(this.telInput);
            wrapper.remove();
            this.telInput = null;
            this.countryContainer = null;
            this.selectedCountry = null;
            this.selectedCountryInner = null;
            this.selectedDialCode = null;
            this.dropdownArrow = null;
            this.dropdownContent = null;
            this.searchInput = null;
            this.searchIcon = null;
            this.searchClearButton = null;
            this.searchNoResults = null;
            this.searchResultsA11yText = null;
            this.countryList = null;
            this.dropdown = null;
            this.hiddenInput = null;
            this.hiddenInputCountry = null;
            this.highlightedItem = null;
            for (const c of this.countries) {
              delete c.nodeById[this.id];
            }
            this.countries = null;
          }
        };
        var processAllCountries = (options) => {
          const { onlyCountries, excludeCountries } = options;
          if (onlyCountries.length) {
            const lowerCaseOnlyCountries = onlyCountries.map(
              (country) => country.toLowerCase()
            );
            return data_default.filter(
              (country) => lowerCaseOnlyCountries.includes(country.iso2)
            );
          } else if (excludeCountries.length) {
            const lowerCaseExcludeCountries = excludeCountries.map(
              (country) => country.toLowerCase()
            );
            return data_default.filter(
              (country) => !lowerCaseExcludeCountries.includes(country.iso2)
            );
          }
          return data_default;
        };
        var translateCountryNames = (countries, options) => {
          for (const c of countries) {
            const iso2 = c.iso2.toLowerCase();
            if (options.i18n[iso2]) {
              c.name = options.i18n[iso2];
            }
          }
        };
        var processDialCodes = (countries, options) => {
          const dialCodes = /* @__PURE__ */ new Set();
          let dialCodeMaxLen = 0;
          const dialCodeToIso2Map = {};
          const _addToDialCodeMap = (iso2, dialCode, priority) => {
            if (!iso2 || !dialCode) {
              return;
            }
            if (dialCode.length > dialCodeMaxLen) {
              dialCodeMaxLen = dialCode.length;
            }
            if (!dialCodeToIso2Map.hasOwnProperty(dialCode)) {
              dialCodeToIso2Map[dialCode] = [];
            }
            const iso2List = dialCodeToIso2Map[dialCode];
            if (iso2List.includes(iso2)) {
              return;
            }
            const index = priority !== void 0 ? priority : iso2List.length;
            iso2List[index] = iso2;
          };
          for (const c of countries) {
            if (!dialCodes.has(c.dialCode)) {
              dialCodes.add(c.dialCode);
            }
            for (let k = 1; k < c.dialCode.length; k++) {
              const partialDialCode = c.dialCode.substring(0, k);
              _addToDialCodeMap(c.iso2, partialDialCode);
            }
            _addToDialCodeMap(c.iso2, c.dialCode, c.priority);
          }
          if (options.onlyCountries.length || options.excludeCountries.length) {
            dialCodes.forEach((dialCode) => {
              dialCodeToIso2Map[dialCode] = dialCodeToIso2Map[dialCode].filter(Boolean);
            });
          }
          for (const c of countries) {
            if (c.areaCodes) {
              const rootIso2Code = dialCodeToIso2Map[c.dialCode][0];
              for (const areaCode of c.areaCodes) {
                for (let k = 1; k < areaCode.length; k++) {
                  const partialAreaCode = areaCode.substring(0, k);
                  const partialDialCode = c.dialCode + partialAreaCode;
                  _addToDialCodeMap(rootIso2Code, partialDialCode);
                  _addToDialCodeMap(c.iso2, partialDialCode);
                }
                _addToDialCodeMap(c.iso2, c.dialCode + areaCode);
              }
            }
          }
          return { dialCodes, dialCodeMaxLen, dialCodeToIso2Map };
        };
        var sortCountries = (countries, options) => {
          if (options.countryOrder) {
            options.countryOrder = options.countryOrder.map(
              (iso2) => iso2.toLowerCase()
            );
          }
          countries.sort((a, b) => {
            const { countryOrder } = options;
            if (countryOrder) {
              const aIndex = countryOrder.indexOf(a.iso2);
              const bIndex = countryOrder.indexOf(b.iso2);
              const aIndexExists = aIndex > -1;
              const bIndexExists = bIndex > -1;
              if (aIndexExists || bIndexExists) {
                if (aIndexExists && bIndexExists) {
                  return aIndex - bIndex;
                }
                return aIndexExists ? -1 : 1;
              }
            }
            return a.name.localeCompare(b.name);
          });
        };
        var cacheSearchTokens = (countries) => {
          for (const c of countries) {
            c.normalisedName = normaliseString(c.name);
            c.initials = c.normalisedName.split(/[^a-z]/).map((word) => word[0]).join("");
            c.dialCodePlus = `+${c.dialCode}`;
          }
        };
        var beforeSetNumber = (fullNumber, dialCode, separateDialCode, selectedCountryData) => {
          let number = fullNumber;
          if (separateDialCode) {
            if (dialCode) {
              dialCode = `+${selectedCountryData.dialCode}`;
              const start = number[dialCode.length] === " " || number[dialCode.length] === "-" ? dialCode.length + 1 : dialCode.length;
              number = number.substring(start);
            }
          }
          return number;
        };
        var formatNumberAsYouType = (fullNumber, telInputValue, utils, selectedCountryData, separateDialCode) => {
          const result = utils ? utils.formatNumberAsYouType(fullNumber, selectedCountryData.iso2) : fullNumber;
          const { dialCode } = selectedCountryData;
          if (separateDialCode && telInputValue.charAt(0) !== "+" && result.includes(`+${dialCode}`)) {
            const afterDialCode = result.split(`+${dialCode}`)[1] || "";
            return afterDialCode.trim();
          }
          return result;
        };
        var translateCursorPosition = (relevantChars, formattedValue, prevCaretPos, isDeleteForwards) => {
          if (prevCaretPos === 0 && !isDeleteForwards) {
            return 0;
          }
          let relevantCharCount = 0;
          for (let i = 0; i < formattedValue.length; i++) {
            if (/[+0-9]/.test(formattedValue[i])) {
              relevantCharCount++;
            }
            if (relevantCharCount === relevantChars && !isDeleteForwards) {
              return i + 1;
            }
            if (isDeleteForwards && relevantCharCount === relevantChars + 1) {
              return i;
            }
          }
          return formattedValue.length;
        };
        var regionlessNanpNumbers = [
          "800",
          "822",
          "833",
          "844",
          "855",
          "866",
          "877",
          "880",
          "881",
          "882",
          "883",
          "884",
          "885",
          "886",
          "887",
          "888",
          "889"
        ];
        var isRegionlessNanp = (number) => {
          const numeric = getNumeric(number);
          if (numeric.startsWith(DIAL.NANP) && numeric.length >= 4) {
            const areaCode = numeric.substring(1, 4);
            return regionlessNanpNumbers.includes(areaCode);
          }
          return false;
        };
        for (const c of data_default) {
          c.name = en_default[c.iso2];
        }
        var id = 0;
        var iso2Set = new Set(data_default.map((c) => c.iso2));
        var isIso2 = (val) => iso2Set.has(val);
        var Iti = class _Iti {
          constructor(input, customOptions = {}) {
            this.id = id++;
            this.options = { ...defaults, ...customOptions };
            applyOptionSideEffects(this.options, en_default);
            this.ui = new UI(input, this.options, this.id);
            this.isAndroid = _Iti._getIsAndroid();
            this.promise = this._createInitPromises();
            this.countries = processAllCountries(this.options);
            const { dialCodes, dialCodeMaxLen, dialCodeToIso2Map } = processDialCodes(
              this.countries,
              this.options
            );
            this.dialCodes = dialCodes;
            this.dialCodeMaxLen = dialCodeMaxLen;
            this.dialCodeToIso2Map = dialCodeToIso2Map;
            this.countryByIso2 = new Map(this.countries.map((c) => [c.iso2, c]));
            this._init();
          }
          static _getIsAndroid() {
            return typeof navigator !== "undefined" ? /Android/i.test(navigator.userAgent) : false;
          }
          _createInitPromises() {
            const autoCountryPromise = new Promise((resolve, reject) => {
              this.resolveAutoCountryPromise = resolve;
              this.rejectAutoCountryPromise = reject;
            });
            const utilsScriptPromise = new Promise((resolve, reject) => {
              this.resolveUtilsScriptPromise = resolve;
              this.rejectUtilsScriptPromise = reject;
            });
            return Promise.all([autoCountryPromise, utilsScriptPromise]);
          }
          //* Can't be private as it's called from intlTelInput convenience wrapper.
          _init() {
            this.selectedCountryData = {};
            this.abortController = new AbortController();
            this._processCountryData();
            this.ui.generateMarkup(this.countries);
            this._setInitialState();
            this._initListeners();
            this._initRequests();
          }
          //********************
          //*  PRIVATE METHODS
          //********************
          //* Prepare all of the country data, including onlyCountries, excludeCountries, countryOrder options.
          _processCountryData() {
            translateCountryNames(this.countries, this.options);
            sortCountries(this.countries, this.options);
            cacheSearchTokens(this.countries);
          }
          //* Set the initial state of the input value and the selected country by:
          //* 1. Extracting a dial code from the given number
          //* 2. Using explicit initialCountry
          _setInitialState(overrideAutoCountry = false) {
            const attributeValue = this.ui.telInput.getAttribute("value");
            const inputValue = this.ui.telInput.value;
            const useAttribute = attributeValue && attributeValue.startsWith("+") && (!inputValue || !inputValue.startsWith("+"));
            const val = useAttribute ? attributeValue : inputValue;
            const dialCode = this._getDialCode(val);
            const isRegionlessNanpNumber = isRegionlessNanp(val);
            const { initialCountry, geoIpLookup } = this.options;
            const isAutoCountry = initialCountry === INITIAL_COUNTRY.AUTO && geoIpLookup;
            if (dialCode && !isRegionlessNanpNumber) {
              this._updateCountryFromNumber(val);
            } else if (!isAutoCountry || overrideAutoCountry) {
              const lowerInitialCountry = initialCountry ? initialCountry.toLowerCase() : "";
              if (isIso2(lowerInitialCountry)) {
                this._setCountry(lowerInitialCountry);
              } else {
                if (dialCode && isRegionlessNanpNumber) {
                  this._setCountry(US.ISO2);
                } else {
                  this._setCountry("");
                }
              }
            }
            if (val) {
              this._updateValFromNumber(val);
            }
          }
          //* Initialise the main event listeners: input keyup, and click selected country.
          _initListeners() {
            this._initTelInputListeners();
            if (this.options.allowDropdown) {
              this._initDropdownListeners();
            }
            if ((this.ui.hiddenInput || this.ui.hiddenInputCountry) && this.ui.telInput.form) {
              this._initHiddenInputListener();
            }
          }
          //* Update hidden input on form submit.
          _initHiddenInputListener() {
            const handleHiddenInputSubmit = () => {
              if (this.ui.hiddenInput) {
                this.ui.hiddenInput.value = this.getNumber();
              }
              if (this.ui.hiddenInputCountry) {
                this.ui.hiddenInputCountry.value = this.selectedCountryData.iso2 || "";
              }
            };
            this.ui.telInput.form?.addEventListener("submit", handleHiddenInputSubmit, {
              signal: this.abortController.signal
            });
          }
          //* initialise the dropdown listeners.
          _initDropdownListeners() {
            const signal = this.abortController.signal;
            const handleLabelClick = (e) => {
              if (this.ui.dropdownContent.classList.contains(CLASSES.HIDE)) {
                this.ui.telInput.focus();
              } else {
                e.preventDefault();
              }
            };
            const label = this.ui.telInput.closest("label");
            if (label) {
              label.addEventListener("click", handleLabelClick, { signal });
            }
            const handleClickSelectedCountry = () => {
              const dropdownClosed = this.ui.dropdownContent.classList.contains(
                CLASSES.HIDE
              );
              if (dropdownClosed && !this.ui.telInput.disabled && !this.ui.telInput.readOnly) {
                this._openDropdown();
              }
            };
            this.ui.selectedCountry.addEventListener(
              "click",
              handleClickSelectedCountry,
              {
                signal
              }
            );
            const handleCountryContainerKeydown = (e) => {
              const isDropdownHidden = this.ui.dropdownContent.classList.contains(
                CLASSES.HIDE
              );
              if (isDropdownHidden && [KEYS.ARROW_UP, KEYS.ARROW_DOWN, KEYS.SPACE, KEYS.ENTER].includes(e.key)) {
                e.preventDefault();
                e.stopPropagation();
                this._openDropdown();
              }
              if (e.key === KEYS.TAB) {
                this._closeDropdown();
              }
            };
            this.ui.countryContainer.addEventListener(
              "keydown",
              handleCountryContainerKeydown,
              { signal }
            );
          }
          //* Init many requests: utils script / geo ip lookup.
          _initRequests() {
            const { loadUtils, initialCountry, geoIpLookup } = this.options;
            if (loadUtils && !intlTelInput2.utils) {
              const doAttachUtils = () => {
                intlTelInput2.attachUtils(loadUtils)?.catch(() => {
                });
              };
              if (intlTelInput2.documentReady()) {
                doAttachUtils();
              } else {
                const handlePageLoad = () => {
                  doAttachUtils();
                };
                window.addEventListener("load", handlePageLoad, {
                  signal: this.abortController.signal
                });
              }
            } else {
              this.resolveUtilsScriptPromise();
            }
            const isAutoCountry = initialCountry === INITIAL_COUNTRY.AUTO && geoIpLookup;
            if (isAutoCountry && !this.selectedCountryData.iso2) {
              this._loadAutoCountry();
            } else {
              this.resolveAutoCountryPromise();
            }
          }
          //* Perform the geo ip lookup.
          _loadAutoCountry() {
            if (intlTelInput2.autoCountry) {
              this.handleAutoCountry();
            } else if (!intlTelInput2.startedLoadingAutoCountry) {
              intlTelInput2.startedLoadingAutoCountry = true;
              if (typeof this.options.geoIpLookup === "function") {
                this.options.geoIpLookup(
                  (iso2 = "") => {
                    const iso2Lower = iso2.toLowerCase();
                    if (isIso2(iso2Lower)) {
                      intlTelInput2.autoCountry = iso2Lower;
                      setTimeout(() => forEachInstance("handleAutoCountry"));
                    } else {
                      this._setInitialState(true);
                      forEachInstance("rejectAutoCountryPromise");
                    }
                  },
                  () => {
                    this._setInitialState(true);
                    forEachInstance("rejectAutoCountryPromise");
                  }
                );
              }
            }
          }
          _openDropdownWithPlus() {
            this._openDropdown();
            this.ui.searchInput.value = "+";
            this._filterCountriesByQuery("");
          }
          //* Initialize the tel input listeners.
          _initTelInputListeners() {
            this._bindInputListener();
            this._maybeBindKeydownListener();
            this._maybeBindPasteListener();
          }
          _bindInputListener() {
            const {
              strictMode,
              formatAsYouType,
              separateDialCode,
              allowDropdown,
              countrySearch
            } = this.options;
            let userOverrideFormatting = false;
            if (REGEX.ALPHA_UNICODE.test(this.ui.telInput.value)) {
              userOverrideFormatting = true;
            }
            const handleInputEvent = (e) => {
              if (this.isAndroid && e?.data === "+" && separateDialCode && allowDropdown && countrySearch) {
                const currentCaretPos = this.ui.telInput.selectionStart || 0;
                const valueBeforeCaret = this.ui.telInput.value.substring(
                  0,
                  currentCaretPos - 1
                );
                const valueAfterCaret = this.ui.telInput.value.substring(currentCaretPos);
                this.ui.telInput.value = valueBeforeCaret + valueAfterCaret;
                this._openDropdownWithPlus();
                return;
              }
              if (this._updateCountryFromNumber(this.ui.telInput.value)) {
                this._triggerCountryChange();
              }
              const isFormattingChar = e?.data && REGEX.NON_PLUS_NUMERIC.test(e.data);
              const isPaste = e?.inputType === INPUT_TYPES.PASTE && this.ui.telInput.value;
              if (isFormattingChar || isPaste && !strictMode) {
                userOverrideFormatting = true;
              } else if (!REGEX.NON_PLUS_NUMERIC.test(this.ui.telInput.value)) {
                userOverrideFormatting = false;
              }
              const isSetNumber = e?.detail && e.detail["isSetNumber"];
              if (formatAsYouType && !userOverrideFormatting && !isSetNumber) {
                const currentCaretPos = this.ui.telInput.selectionStart || 0;
                const valueBeforeCaret = this.ui.telInput.value.substring(
                  0,
                  currentCaretPos
                );
                const relevantCharsBeforeCaret = valueBeforeCaret.replace(
                  REGEX.NON_PLUS_NUMERIC_GLOBAL,
                  ""
                ).length;
                const isDeleteForwards = e?.inputType === INPUT_TYPES.DELETE_FWD;
                const fullNumber = this._getFullNumber();
                const formattedValue = formatNumberAsYouType(
                  fullNumber,
                  this.ui.telInput.value,
                  intlTelInput2.utils,
                  this.selectedCountryData,
                  this.options.separateDialCode
                );
                const newCaretPos = translateCursorPosition(
                  relevantCharsBeforeCaret,
                  formattedValue,
                  currentCaretPos,
                  isDeleteForwards
                );
                this.ui.telInput.value = formattedValue;
                this.ui.telInput.setSelectionRange(newCaretPos, newCaretPos);
              }
            };
            this.ui.telInput.addEventListener(
              "input",
              handleInputEvent,
              {
                signal: this.abortController.signal
              }
            );
          }
          _maybeBindKeydownListener() {
            const { strictMode, separateDialCode, allowDropdown, countrySearch } = this.options;
            if (strictMode || separateDialCode) {
              const handleKeydownEvent = (e) => {
                if (e.key && e.key.length === 1 && !e.altKey && !e.ctrlKey && !e.metaKey) {
                  if (separateDialCode && allowDropdown && countrySearch && e.key === "+") {
                    e.preventDefault();
                    this._openDropdownWithPlus();
                    return;
                  }
                  if (strictMode) {
                    const value = this.ui.telInput.value;
                    const alreadyHasPlus = value.startsWith("+");
                    const isInitialPlus = !alreadyHasPlus && this.ui.telInput.selectionStart === 0 && e.key === "+";
                    const isNumeric = /^[0-9]$/.test(e.key);
                    const isAllowedChar = separateDialCode ? isNumeric : isInitialPlus || isNumeric;
                    const newValue = value.slice(0, this.ui.telInput.selectionStart) + e.key + value.slice(this.ui.telInput.selectionEnd);
                    const newFullNumber = this._getFullNumber(newValue);
                    const coreNumber = intlTelInput2.utils.getCoreNumber(
                      newFullNumber,
                      this.selectedCountryData.iso2
                    );
                    const hasExceededMaxLength = this.maxCoreNumberLength && coreNumber.length > this.maxCoreNumberLength;
                    const newCountry = this._getNewCountryFromNumber(newFullNumber);
                    const isChangingDialCode = newCountry !== null;
                    if (!isAllowedChar || hasExceededMaxLength && !isChangingDialCode && !isInitialPlus) {
                      e.preventDefault();
                    }
                  }
                }
              };
              this.ui.telInput.addEventListener("keydown", handleKeydownEvent, {
                signal: this.abortController.signal
              });
            }
          }
          _maybeBindPasteListener() {
            if (this.options.strictMode) {
              const handlePasteEvent = (e) => {
                e.preventDefault();
                const input = this.ui.telInput;
                const selStart = input.selectionStart;
                const selEnd = input.selectionEnd;
                const before = input.value.slice(0, selStart);
                const after = input.value.slice(selEnd);
                const iso2 = this.selectedCountryData.iso2;
                const pasted = e.clipboardData.getData("text");
                const initialCharSelected = selStart === 0 && selEnd > 0;
                const allowLeadingPlus = !input.value.startsWith("+") || initialCharSelected;
                const allowedChars = pasted.replace(REGEX.NON_PLUS_NUMERIC_GLOBAL, "");
                const hasLeadingPlus = allowedChars.startsWith("+");
                const numerics = allowedChars.replace(/\+/g, "");
                const sanitised = hasLeadingPlus && allowLeadingPlus ? `+${numerics}` : numerics;
                let newVal = before + sanitised + after;
                let coreNumber = intlTelInput2.utils.getCoreNumber(newVal, iso2);
                while (coreNumber.length === 0 && newVal.length > 0) {
                  newVal = newVal.slice(0, -1);
                  coreNumber = intlTelInput2.utils.getCoreNumber(newVal, iso2);
                }
                if (!coreNumber) {
                  return;
                }
                if (this.maxCoreNumberLength && coreNumber.length > this.maxCoreNumberLength) {
                  if (input.selectionEnd === input.value.length) {
                    const trimLength = coreNumber.length - this.maxCoreNumberLength;
                    newVal = newVal.slice(0, newVal.length - trimLength);
                  } else {
                    return;
                  }
                }
                input.value = newVal;
                const caretPos = selStart + sanitised.length;
                input.setSelectionRange(caretPos, caretPos);
                input.dispatchEvent(new InputEvent("input", { bubbles: true }));
              };
              this.ui.telInput.addEventListener("paste", handlePasteEvent, {
                signal: this.abortController.signal
              });
            }
          }
          //* Adhere to the input's maxlength attr.
          _cap(number) {
            const max = Number(this.ui.telInput.getAttribute("maxlength"));
            return max && number.length > max ? number.substring(0, max) : number;
          }
          //* Trigger a custom event on the input (typed via ItiEventMap).
          _trigger(name, detailProps = {}) {
            const e = new CustomEvent(name, {
              bubbles: true,
              cancelable: true,
              detail: detailProps
            });
            this.ui.telInput.dispatchEvent(e);
          }
          //* Open the dropdown.
          _openDropdown() {
            const { fixDropdownWidth, countrySearch } = this.options;
            this.dropdownAbortController = new AbortController();
            if (fixDropdownWidth) {
              this.ui.dropdownContent.style.width = `${this.ui.telInput.offsetWidth}px`;
            }
            this.ui.dropdownContent.classList.remove(CLASSES.HIDE);
            this.ui.selectedCountry.setAttribute(ARIA.EXPANDED, "true");
            this._setDropdownPosition();
            if (countrySearch) {
              const firstCountryItem = this.ui.countryList.firstElementChild;
              if (firstCountryItem) {
                this.ui.highlightListItem(firstCountryItem, false);
                this.ui.countryList.scrollTop = 0;
              }
              this.ui.searchInput.focus();
            }
            this._bindDropdownListeners();
            this.ui.dropdownArrow.classList.add(CLASSES.ARROW_UP);
            this._trigger(EVENTS.OPEN_COUNTRY_DROPDOWN);
          }
          //* Set the dropdown position
          _setDropdownPosition() {
            if (this.options.dropdownContainer) {
              this.options.dropdownContainer.appendChild(this.ui.dropdown);
            }
            if (!this.options.useFullscreenPopup) {
              const inputPosRelativeToVP = this.ui.telInput.getBoundingClientRect();
              const inputHeight = this.ui.telInput.offsetHeight;
              if (this.options.dropdownContainer) {
                this.ui.dropdown.style.top = `${inputPosRelativeToVP.top + inputHeight}px`;
                this.ui.dropdown.style.left = `${inputPosRelativeToVP.left}px`;
                const handleWindowScroll = () => this._closeDropdown();
                window.addEventListener("scroll", handleWindowScroll, {
                  signal: this.dropdownAbortController.signal
                });
              }
            }
          }
          //* We only bind dropdown listeners when the dropdown is open.
          _bindDropdownListeners() {
            const signal = this.dropdownAbortController.signal;
            this._bindDropdownMouseoverListener(signal);
            this._bindDropdownCountryClickListener(signal);
            this._bindDropdownClickOffListener(signal);
            this._bindDropdownKeydownListener(signal);
            if (this.options.countrySearch) {
              this._bindDropdownSearchListeners(signal);
            }
          }
          //* When mouse over a list item, just highlight that one
          //* we add the class "highlight", so if they hit "enter" we know which one to select.
          _bindDropdownMouseoverListener(signal) {
            const handleMouseoverCountryList = (e) => {
              const listItem = e.target?.closest(
                `.${CLASSES.COUNTRY_ITEM}`
              );
              if (listItem) {
                this.ui.highlightListItem(listItem, false);
              }
            };
            this.ui.countryList.addEventListener(
              "mouseover",
              handleMouseoverCountryList,
              {
                signal
              }
            );
          }
          //* Listen for country selection.
          _bindDropdownCountryClickListener(signal) {
            const handleClickCountryList = (e) => {
              const listItem = e.target?.closest(
                `.${CLASSES.COUNTRY_ITEM}`
              );
              if (listItem) {
                this._selectListItem(listItem);
              }
            };
            this.ui.countryList.addEventListener("click", handleClickCountryList, {
              signal
            });
          }
          //* Click off to close (except when this initial opening click is bubbling up).
          //* We cannot just stopPropagation as it may be needed to close another instance.
          _bindDropdownClickOffListener(signal) {
            const handleClickOffToClose = (e) => {
              const target = e.target;
              const clickedInsideDropdown = !!target.closest(
                `#iti-${this.id}__dropdown-content`
              );
              if (!clickedInsideDropdown) {
                this._closeDropdown();
              }
            };
            setTimeout(() => {
              document.documentElement.addEventListener(
                "click",
                handleClickOffToClose,
                { signal }
              );
            }, 0);
          }
          //* Listen for up/down scrolling, enter to select, or escape to close.
          //* Use keydown as keypress doesn't fire for non-char keys and we want to catch if they
          //* just hit down and hold it to scroll down (no keyup event).
          //* Listen on the document because that's where key events are triggered if no input has focus.
          _bindDropdownKeydownListener(signal) {
            let query = "";
            let queryTimer = null;
            const handleKeydownOnDropdown = (e) => {
              const allowedKeys = [
                KEYS.ARROW_UP,
                KEYS.ARROW_DOWN,
                KEYS.ENTER,
                KEYS.ESC
              ];
              if (allowedKeys.includes(e.key)) {
                e.preventDefault();
                e.stopPropagation();
                if (e.key === KEYS.ARROW_UP || e.key === KEYS.ARROW_DOWN) {
                  this._handleUpDownKey(e.key);
                } else if (e.key === KEYS.ENTER) {
                  this._handleEnterKey();
                } else if (e.key === KEYS.ESC) {
                  this._closeDropdown();
                }
              }
              if (!this.options.countrySearch && REGEX.HIDDEN_SEARCH_CHAR.test(e.key)) {
                e.stopPropagation();
                if (queryTimer) {
                  clearTimeout(queryTimer);
                }
                query += e.key.toLowerCase();
                this._searchForCountry(query);
                queryTimer = setTimeout(() => {
                  query = "";
                }, TIMINGS.HIDDEN_SEARCH_RESET_MS);
              }
            };
            document.addEventListener("keydown", handleKeydownOnDropdown, { signal });
          }
          //* Search input listeners when countrySearch enabled.
          _bindDropdownSearchListeners(signal) {
            const doFilter = () => {
              const inputQuery = this.ui.searchInput.value.trim();
              this._filterCountriesByQuery(inputQuery);
              if (this.ui.searchInput.value) {
                this.ui.searchClearButton.classList.remove(CLASSES.HIDE);
              } else {
                this.ui.searchClearButton.classList.add(CLASSES.HIDE);
              }
            };
            let keyupTimer = null;
            const handleSearchChange = () => {
              if (keyupTimer) {
                clearTimeout(keyupTimer);
              }
              keyupTimer = setTimeout(() => {
                doFilter();
                keyupTimer = null;
              }, 100);
            };
            this.ui.searchInput.addEventListener("input", handleSearchChange, {
              signal
            });
            const handleSearchClear = () => {
              this.ui.searchInput.value = "";
              this.ui.searchInput.focus();
              doFilter();
            };
            this.ui.searchClearButton.addEventListener("click", handleSearchClear, {
              signal
            });
          }
          //* Hidden search (countrySearch disabled): Find the first list item whose name starts with the query string.
          _searchForCountry(query) {
            const match = findFirstCountryStartingWith(this.countries, query);
            if (match) {
              const listItem = match.nodeById[this.id];
              this.ui.highlightListItem(listItem, false);
              this.ui.scrollTo(listItem);
            }
          }
          //* Country search: Filter the countries according to the search query.
          _filterCountriesByQuery(query) {
            let matchedCountries;
            if (query === "") {
              matchedCountries = this.countries;
            } else {
              matchedCountries = getMatchedCountries(this.countries, query);
            }
            this.ui.filterCountries(matchedCountries);
          }
          //* Highlight the next/prev item in the list (and ensure it is visible).
          _handleUpDownKey(key) {
            let next = key === KEYS.ARROW_UP ? this.ui.highlightedItem?.previousElementSibling : this.ui.highlightedItem?.nextElementSibling;
            if (!next && this.ui.countryList.childElementCount > 1) {
              next = key === KEYS.ARROW_UP ? this.ui.countryList.lastElementChild : this.ui.countryList.firstElementChild;
            }
            if (next) {
              this.ui.scrollTo(next);
              this.ui.highlightListItem(next, false);
            }
          }
          //* Select the currently highlighted item.
          _handleEnterKey() {
            if (this.ui.highlightedItem) {
              this._selectListItem(this.ui.highlightedItem);
            }
          }
          //* Update the input's value to the given val (format first if possible)
          //* NOTE: this is called from _setInitialState, handleUtils and setNumber.
          _updateValFromNumber(fullNumber) {
            let number = fullNumber;
            if (this.options.formatOnDisplay && intlTelInput2.utils && this.selectedCountryData) {
              const useNational = this.options.nationalMode || !number.startsWith("+") && !this.options.separateDialCode;
              const { NATIONAL, INTERNATIONAL } = intlTelInput2.utils.numberFormat;
              const format = useNational ? NATIONAL : INTERNATIONAL;
              number = intlTelInput2.utils.formatNumber(
                number,
                this.selectedCountryData.iso2,
                format
              );
            }
            number = this._beforeSetNumber(number);
            this.ui.telInput.value = number;
          }
          //* Check if need to select a new country based on the given number
          //* Note: called from _setInitialState, keyup handler, setNumber.
          _updateCountryFromNumber(fullNumber) {
            const iso2 = this._getNewCountryFromNumber(fullNumber);
            if (iso2 !== null) {
              return this._setCountry(iso2);
            }
            return false;
          }
          // if there is a selected country, and the number doesn't start with a dial code, then add it
          _ensureHasDialCode(number) {
            const { dialCode, nationalPrefix } = this.selectedCountryData;
            const alreadyHasPlus = number.startsWith("+");
            if (alreadyHasPlus || !dialCode) {
              return number;
            }
            const hasPrefix = nationalPrefix && number.startsWith(nationalPrefix) && !this.options.separateDialCode;
            const cleanNumber = hasPrefix ? number.substring(1) : number;
            return `+${dialCode}${cleanNumber}`;
          }
          // Get the country ISO2 code from the given number
          // BUT ONLY IF ITS CHANGED FROM THE CURRENTLY SELECTED COUNTRY
          // NOTE: consider refactoring this to be more clear
          _getNewCountryFromNumber(fullNumber) {
            const plusIndex = fullNumber.indexOf("+");
            let number = plusIndex ? fullNumber.substring(plusIndex) : fullNumber;
            const selectedIso2 = this.selectedCountryData.iso2;
            const selectedDialCode = this.selectedCountryData.dialCode;
            number = this._ensureHasDialCode(number);
            const dialCodeMatch = this._getDialCode(number, true);
            const numeric = getNumeric(number);
            if (dialCodeMatch) {
              const dialCodeMatchNumeric = getNumeric(dialCodeMatch);
              const iso2Codes = this.dialCodeToIso2Map[dialCodeMatchNumeric];
              if (iso2Codes.length === 1) {
                if (iso2Codes[0] === selectedIso2) {
                  return null;
                }
                return iso2Codes[0];
              }
              if (!selectedIso2 && this.defaultCountry && iso2Codes.includes(this.defaultCountry)) {
                return this.defaultCountry;
              }
              const isRegionlessNanpNumber = selectedDialCode === DIAL.NANP && isRegionlessNanp(numeric);
              if (isRegionlessNanpNumber) {
                return null;
              }
              const { areaCodes, priority } = this.selectedCountryData;
              if (areaCodes) {
                const dialCodeAreaCodes = areaCodes.map(
                  (areaCode) => `${selectedDialCode}${areaCode}`
                );
                for (const dialCodeAreaCode of dialCodeAreaCodes) {
                  if (numeric.startsWith(dialCodeAreaCode)) {
                    return null;
                  }
                }
              }
              const isMainCountry = priority === 0;
              const hasAreaCodesButNoneMatched = areaCodes && !isMainCountry && numeric.length > dialCodeMatchNumeric.length;
              const isValidSelection = selectedIso2 && iso2Codes.includes(selectedIso2) && !hasAreaCodesButNoneMatched;
              const alreadySelected = selectedIso2 === iso2Codes[0];
              if (!isValidSelection && !alreadySelected) {
                return iso2Codes[0];
              }
            } else if (number.startsWith("+") && numeric.length) {
              return "";
            } else if ((!number || number === "+") && !selectedIso2) {
              return this.defaultCountry;
            }
            return null;
          }
          //* Update the selected country, dial code (if separateDialCode), placeholder, title, and active list item.
          //* Note: called from _setInitialState, _updateCountryFromNumber, _selectListItem, setCountry.
          _setCountry(iso2) {
            const { separateDialCode, showFlags, i18n } = this.options;
            const prevIso2 = this.selectedCountryData.iso2 || "";
            this.selectedCountryData = iso2 ? this.countryByIso2.get(iso2) : {};
            if (this.selectedCountryData.iso2) {
              this.defaultCountry = this.selectedCountryData.iso2;
            }
            if (this.ui.selectedCountry) {
              const flagClass = iso2 && showFlags ? `${CLASSES.FLAG} iti__${iso2}` : `${CLASSES.FLAG} ${CLASSES.GLOBE}`;
              let ariaLabel, title;
              if (iso2) {
                const { name, dialCode } = this.selectedCountryData;
                title = name;
                ariaLabel = i18n.selectedCountryAriaLabel.replace("${countryName}", name).replace("${dialCode}", `+${dialCode}`);
              } else {
                title = i18n.noCountrySelected;
                ariaLabel = i18n.noCountrySelected;
              }
              this.ui.selectedCountryInner.className = flagClass;
              this.ui.selectedCountry.setAttribute("title", title);
              this.ui.selectedCountry.setAttribute(ARIA.LABEL, ariaLabel);
            }
            if (separateDialCode) {
              const dialCode = this.selectedCountryData.dialCode ? `+${this.selectedCountryData.dialCode}` : "";
              this.ui.selectedDialCode.textContent = dialCode;
              this.ui.updateInputPadding();
            }
            this._updatePlaceholder();
            this._updateMaxLength();
            return prevIso2 !== iso2;
          }
          //* Update the maximum valid number length for the currently selected country.
          _updateMaxLength() {
            const { strictMode, placeholderNumberType, validationNumberTypes } = this.options;
            const { iso2 } = this.selectedCountryData;
            if (strictMode && intlTelInput2.utils) {
              if (iso2) {
                const numberType = intlTelInput2.utils.numberType[placeholderNumberType];
                let exampleNumber = intlTelInput2.utils.getExampleNumber(
                  iso2,
                  false,
                  numberType,
                  true
                );
                let validNumber = exampleNumber;
                while (intlTelInput2.utils.isPossibleNumber(
                  exampleNumber,
                  iso2,
                  validationNumberTypes
                )) {
                  validNumber = exampleNumber;
                  exampleNumber += "0";
                }
                const coreNumber = intlTelInput2.utils.getCoreNumber(validNumber, iso2);
                this.maxCoreNumberLength = coreNumber.length;
                if (iso2 === "by") {
                  this.maxCoreNumberLength = coreNumber.length + 1;
                }
              } else {
                this.maxCoreNumberLength = null;
              }
            }
          }
          //* Update the input placeholder to an example number from the currently selected country.
          _updatePlaceholder() {
            const {
              autoPlaceholder,
              placeholderNumberType,
              nationalMode,
              customPlaceholder
            } = this.options;
            const shouldSetPlaceholder = autoPlaceholder === PLACEHOLDER_MODES.AGGRESSIVE || !this.ui.hadInitialPlaceholder && autoPlaceholder === PLACEHOLDER_MODES.POLITE;
            if (intlTelInput2.utils && shouldSetPlaceholder) {
              const numberType = intlTelInput2.utils.numberType[placeholderNumberType];
              let placeholder = this.selectedCountryData.iso2 ? intlTelInput2.utils.getExampleNumber(
                this.selectedCountryData.iso2,
                nationalMode,
                numberType
              ) : "";
              placeholder = this._beforeSetNumber(placeholder);
              if (typeof customPlaceholder === "function") {
                placeholder = customPlaceholder(placeholder, this.selectedCountryData);
              }
              this.ui.telInput.setAttribute("placeholder", placeholder);
            }
          }
          //* Called when the user selects a list item from the dropdown.
          _selectListItem(listItem) {
            const iso2 = listItem.dataset[DATA_KEYS.COUNTRY_CODE];
            const countryChanged = this._setCountry(iso2);
            this._closeDropdown();
            const dialCode = listItem.dataset[DATA_KEYS.DIAL_CODE];
            this._updateDialCode(dialCode);
            if (this.options.formatOnDisplay) {
              this._updateValFromNumber(this.ui.telInput.value);
            }
            this.ui.telInput.focus();
            if (countryChanged) {
              this._triggerCountryChange();
            }
          }
          //* Close the dropdown and unbind any listeners.
          _closeDropdown() {
            if (this.ui.dropdownContent.classList.contains(CLASSES.HIDE)) {
              return;
            }
            this.ui.dropdownContent.classList.add(CLASSES.HIDE);
            this.ui.selectedCountry.setAttribute(ARIA.EXPANDED, "false");
            if (this.ui.highlightedItem) {
              this.ui.highlightedItem.setAttribute(ARIA.SELECTED, "false");
            }
            if (this.options.countrySearch) {
              this.ui.searchInput.removeAttribute(ARIA.ACTIVE_DESCENDANT);
            }
            this.ui.dropdownArrow.classList.remove(CLASSES.ARROW_UP);
            this.dropdownAbortController.abort();
            this.dropdownAbortController = null;
            if (this.options.dropdownContainer) {
              this.ui.dropdown.remove();
            }
            this._trigger(EVENTS.CLOSE_COUNTRY_DROPDOWN);
          }
          //* Replace any existing dial code with the new one
          //* Note: called from _selectListItem and setCountry
          _updateDialCode(newDialCodeBare) {
            const inputVal = this.ui.telInput.value;
            const newDialCode = `+${newDialCodeBare}`;
            let newNumber;
            if (inputVal.startsWith("+")) {
              const prevDialCode = this._getDialCode(inputVal);
              if (prevDialCode) {
                newNumber = inputVal.replace(prevDialCode, newDialCode);
              } else {
                newNumber = newDialCode;
              }
              this.ui.telInput.value = newNumber;
            }
          }
          //* Try and extract a valid international dial code from a full telephone number.
          //* Note: returns the raw string inc plus character and any whitespace/dots etc.
          _getDialCode(number, includeAreaCode) {
            let dialCode = "";
            if (number.startsWith("+")) {
              let numericChars = "";
              for (let i = 0; i < number.length; i++) {
                const c = number.charAt(i);
                if (/[0-9]/.test(c)) {
                  numericChars += c;
                  const isMatch = Boolean(this.dialCodeToIso2Map[numericChars]);
                  if (!isMatch) {
                    break;
                  }
                  if (includeAreaCode) {
                    dialCode = number.substring(0, i + 1);
                  } else if (this.dialCodes.has(numericChars)) {
                    dialCode = number.substring(0, i + 1);
                    break;
                  }
                  if (numericChars.length === this.dialCodeMaxLen) {
                    break;
                  }
                }
              }
            }
            return dialCode;
          }
          //* Get the input val, adding the dial code if separateDialCode is enabled.
          _getFullNumber(overrideVal) {
            const val = overrideVal || this.ui.telInput.value.trim();
            const { dialCode } = this.selectedCountryData;
            let prefix;
            const numericVal = getNumeric(val);
            if (this.options.separateDialCode && !val.startsWith("+") && dialCode && numericVal) {
              prefix = `+${dialCode}`;
            } else {
              prefix = "";
            }
            return prefix + val;
          }
          //* Remove the dial code if separateDialCode is enabled also cap the length if the input has a maxlength attribute
          _beforeSetNumber(fullNumber) {
            const dialCode = this._getDialCode(fullNumber);
            const number = beforeSetNumber(
              fullNumber,
              dialCode,
              this.options.separateDialCode,
              this.selectedCountryData
            );
            return this._cap(number);
          }
          //* Trigger the 'countrychange' event.
          _triggerCountryChange() {
            this._trigger(EVENTS.COUNTRY_CHANGE);
          }
          //**************************
          //*  SECRET PUBLIC METHODS
          //**************************
          //* This is called when the geoip call returns.
          handleAutoCountry() {
            if (this.options.initialCountry === INITIAL_COUNTRY.AUTO && intlTelInput2.autoCountry) {
              this.defaultCountry = intlTelInput2.autoCountry;
              const hasSelectedCountryOrGlobe = this.selectedCountryData.iso2 || this.ui.selectedCountryInner.classList.contains(CLASSES.GLOBE);
              if (!hasSelectedCountryOrGlobe) {
                this.setCountry(this.defaultCountry);
              }
              this.resolveAutoCountryPromise();
            }
          }
          //* This is called when the utils request completes.
          handleUtils() {
            if (intlTelInput2.utils) {
              if (this.ui.telInput.value) {
                this._updateValFromNumber(this.ui.telInput.value);
              }
              if (this.selectedCountryData.iso2) {
                this._updatePlaceholder();
                this._updateMaxLength();
              }
            }
            this.resolveUtilsScriptPromise();
          }
          //********************
          //*  PUBLIC METHODS
          //********************
          //* Remove plugin.
          destroy() {
            if (!this.ui.telInput) {
              return;
            }
            if (this.options.allowDropdown) {
              this._closeDropdown();
            }
            this.abortController.abort();
            this.abortController = null;
            this.ui.destroy();
            if (intlTelInput2.instances instanceof Map) {
              intlTelInput2.instances.delete(this.id);
            } else {
              delete intlTelInput2.instances[this.id];
            }
          }
          //* Get the extension from the current number.
          getExtension() {
            if (intlTelInput2.utils) {
              return intlTelInput2.utils.getExtension(
                this._getFullNumber(),
                this.selectedCountryData.iso2
              );
            }
            return "";
          }
          //* Format the number to the given format.
          getNumber(format) {
            if (intlTelInput2.utils) {
              const { iso2 } = this.selectedCountryData;
              return intlTelInput2.utils.formatNumber(
                this._getFullNumber(),
                iso2,
                format
              );
            }
            return "";
          }
          //* Get the type of the entered number e.g. landline/mobile.
          getNumberType() {
            if (intlTelInput2.utils) {
              return intlTelInput2.utils.getNumberType(
                this._getFullNumber(),
                this.selectedCountryData.iso2
              );
            }
            return SENTINELS.UNKNOWN_NUMBER_TYPE;
          }
          //* Get the country data for the currently selected country.
          getSelectedCountryData() {
            return this.selectedCountryData;
          }
          //* Get the validation error.
          getValidationError() {
            if (intlTelInput2.utils) {
              const { iso2 } = this.selectedCountryData;
              return intlTelInput2.utils.getValidationError(this._getFullNumber(), iso2);
            }
            return SENTINELS.UNKNOWN_VALIDATION_ERROR;
          }
          //* Validate the input val using number length only
          isValidNumber() {
            const { dialCode, iso2 } = this.selectedCountryData;
            if (dialCode === UK.DIAL_CODE && intlTelInput2.utils) {
              const number = this._getFullNumber();
              const coreNumber = intlTelInput2.utils.getCoreNumber(number, iso2);
              if (coreNumber[0] === UK.MOBILE_PREFIX && coreNumber.length !== UK.MOBILE_CORE_LENGTH) {
                return false;
              }
            }
            return this._validateNumber(false);
          }
          //* Validate the input val with precise validation
          isValidNumberPrecise() {
            return this._validateNumber(true);
          }
          _utilsIsPossibleNumber(val) {
            return intlTelInput2.utils ? intlTelInput2.utils.isPossibleNumber(
              val,
              this.selectedCountryData.iso2,
              this.options.validationNumberTypes
            ) : null;
          }
          //* Shared internal validation logic to handle alpha character extension rules.
          _validateNumber(precise) {
            if (!intlTelInput2.utils) {
              return null;
            }
            if (!this.selectedCountryData.iso2) {
              return false;
            }
            const testValidity = (s) => precise ? this._utilsIsValidNumber(s) : this._utilsIsPossibleNumber(s);
            const val = this._getFullNumber();
            const alphaCharPosition = val.search(REGEX.ALPHA_UNICODE);
            const hasAlphaChar = alphaCharPosition > -1;
            if (hasAlphaChar && !this.options.allowPhonewords) {
              const beforeAlphaChar = val.substring(0, alphaCharPosition);
              const beforeAlphaIsValid = testValidity(beforeAlphaChar);
              const isValid = testValidity(val);
              return beforeAlphaIsValid && isValid;
            }
            return testValidity(val);
          }
          _utilsIsValidNumber(val) {
            return intlTelInput2.utils ? intlTelInput2.utils.isValidNumber(
              val,
              this.selectedCountryData.iso2,
              this.options.validationNumberTypes
            ) : null;
          }
          //* Update the selected country, and update the input val accordingly.
          setCountry(iso2) {
            const iso2Lower = iso2?.toLowerCase();
            if (!isIso2(iso2Lower)) {
              throw new Error(`Invalid country code: '${iso2Lower}'`);
            }
            const currentCountry = this.selectedCountryData.iso2;
            const isCountryChange = iso2 && iso2Lower !== currentCountry || !iso2 && currentCountry;
            if (isCountryChange) {
              this._setCountry(iso2Lower);
              this._updateDialCode(this.selectedCountryData.dialCode);
              if (this.options.formatOnDisplay) {
                this._updateValFromNumber(this.ui.telInput.value);
              }
              this._triggerCountryChange();
            }
          }
          //* Set the input value and update the country.
          setNumber(number) {
            const countryChanged = this._updateCountryFromNumber(number);
            this._updateValFromNumber(number);
            if (countryChanged) {
              this._triggerCountryChange();
            }
            this._trigger(EVENTS.INPUT, { isSetNumber: true });
          }
          //* Set the placeholder number typ
          setPlaceholderNumberType(type) {
            this.options.placeholderNumberType = type;
            this._updatePlaceholder();
          }
          setDisabled(disabled) {
            this.ui.telInput.disabled = disabled;
            if (disabled) {
              this.ui.selectedCountry.setAttribute("disabled", "true");
            } else {
              this.ui.selectedCountry.removeAttribute("disabled");
            }
          }
        };
        var attachUtils = (source) => {
          if (!intlTelInput2.utils && !intlTelInput2.startedLoadingUtilsScript) {
            let loadCall;
            if (typeof source === "function") {
              try {
                loadCall = Promise.resolve(source());
              } catch (error) {
                return Promise.reject(error);
              }
            } else {
              return Promise.reject(
                new TypeError(
                  `The argument passed to attachUtils must be a function that returns a promise for the utilities module, not ${typeof source}`
                )
              );
            }
            intlTelInput2.startedLoadingUtilsScript = true;
            return loadCall.then((module2) => {
              const utils = module2?.default;
              if (!utils || typeof utils !== "object") {
                throw new TypeError(
                  "The loader function passed to attachUtils did not resolve to a module object with utils as its default export."
                );
              }
              intlTelInput2.utils = utils;
              forEachInstance("handleUtils");
              return true;
            }).catch((error) => {
              forEachInstance("rejectUtilsScriptPromise", error);
              throw error;
            });
          }
          return null;
        };
        var forEachInstance = (method, ...args) => {
          Object.values(intlTelInput2.instances).forEach((instance) => {
            const fn = instance[method];
            if (typeof fn === "function") {
              fn.apply(instance, args);
            }
          });
        };
        var intlTelInput2 = Object.assign(
          (input, options) => {
            const iti = new Iti(input, options);
            intlTelInput2.instances[iti.id] = iti;
            input.iti = iti;
            return iti;
          },
          {
            defaults,
            //* Using a static var like this allows us to mock it in the tests.
            documentReady: () => document.readyState === "complete",
            //* Get the country data object.
            getCountryData: () => data_default,
            //* A getter for the plugin instance.
            getInstance: (input) => {
              const id2 = input.dataset.intlTelInputId;
              return id2 ? intlTelInput2.instances[id2] : null;
            },
            //* A map from instance ID to instance object.
            instances: {},
            attachUtils,
            startedLoadingUtilsScript: false,
            startedLoadingAutoCountry: false,
            version: "25.12.2"
          }
        );
        var intl_tel_input_default = intlTelInput2;
        return __toCommonJS(intl_tel_input_exports);
      })();
      return factoryOutput.default;
    });
  })(intlTelInput$1);
  return intlTelInput$1.exports;
}
var intlTelInputExports = requireIntlTelInput();
const intlTelInput = /* @__PURE__ */ getDefaultExportFromCjs(intlTelInputExports);
const countryTranslations = {
  ad: "Андорра",
  ae: "ОАЭ",
  af: "Афганистан",
  ag: "Антигуа и Барбуда",
  ai: "Ангилья",
  al: "Албания",
  am: "Армения",
  ao: "Ангола",
  ar: "Аргентина",
  as: "Американское Самоа",
  at: "Австрия",
  au: "Австралия",
  aw: "Аруба",
  ax: "Аландские о-ва",
  az: "Азербайджан",
  ba: "Босния и Герцеговина",
  bb: "Барбадос",
  bd: "Бангладеш",
  be: "Бельгия",
  bf: "Буркина-Фасо",
  bg: "Болгария",
  bh: "Бахрейн",
  bi: "Бурунди",
  bj: "Бенин",
  bl: "Сен-Бартелеми",
  bm: "Бермудские о-ва",
  bn: "Бруней-Даруссалам",
  bo: "Боливия",
  bq: "Бонэйр, Синт-Эстатиус и Саба",
  br: "Бразилия",
  bs: "Багамы",
  bt: "Бутан",
  bw: "Ботсвана",
  by: "Беларусь",
  bz: "Белиз",
  ca: "Канада",
  cc: "Кокосовые о-ва",
  cd: "Конго - Киншаса",
  cf: "Центрально-Африканская Республика",
  cg: "Конго - Браззавиль",
  ch: "Швейцария",
  ci: "Кот-д’Ивуар",
  ck: "Острова Кука",
  cl: "Чили",
  cm: "Камерун",
  cn: "Китай",
  co: "Колумбия",
  cr: "Коста-Рика",
  cu: "Куба",
  cv: "Кабо-Верде",
  cw: "Кюрасао",
  cx: "о-в Рождества",
  cy: "Кипр",
  cz: "Чехия",
  de: "Германия",
  dj: "Джибути",
  dk: "Дания",
  dm: "Доминика",
  do: "Доминиканская Республика",
  dz: "Алжир",
  ec: "Эквадор",
  ee: "Эстония",
  eg: "Египет",
  eh: "Западная Сахара",
  er: "Эритрея",
  es: "Испания",
  et: "Эфиопия",
  fi: "Финляндия",
  fj: "Фиджи",
  fk: "Фолклендские о-ва",
  fm: "Федеративные Штаты Микронезии",
  fo: "Фарерские о-ва",
  fr: "Франция",
  ga: "Габон",
  gb: "Великобритания",
  gd: "Гренада",
  ge: "Грузия",
  gf: "Французская Гвиана",
  gg: "Гернси",
  gh: "Гана",
  gi: "Гибралтар",
  gl: "Гренландия",
  gm: "Гамбия",
  gn: "Гвинея",
  gp: "Гваделупа",
  gq: "Экваториальная Гвинея",
  gr: "Греция",
  gt: "Гватемала",
  gu: "Гуам",
  gw: "Гвинея-Бисау",
  gy: "Гайана",
  hk: "Гонконг (САР)",
  hn: "Гондурас",
  hr: "Хорватия",
  ht: "Гаити",
  hu: "Венгрия",
  id: "Индонезия",
  ie: "Ирландия",
  il: "Израиль",
  im: "о-в Мэн",
  in: "Индия",
  io: "Британская территория в Индийском океане",
  iq: "Ирак",
  ir: "Иран",
  is: "Исландия",
  it: "Италия",
  je: "Джерси",
  jm: "Ямайка",
  jo: "Иордания",
  jp: "Япония",
  ke: "Кения",
  kg: "Киргизия",
  kh: "Камбоджа",
  ki: "Кирибати",
  km: "Коморы",
  kn: "Сент-Китс и Невис",
  kp: "КНДР",
  kr: "Республика Корея",
  kw: "Кувейт",
  ky: "Острова Кайман",
  kz: "Казахстан",
  la: "Лаос",
  lb: "Ливан",
  lc: "Сент-Люсия",
  li: "Лихтенштейн",
  lk: "Шри-Ланка",
  lr: "Либерия",
  ls: "Лесото",
  lt: "Литва",
  lu: "Люксембург",
  lv: "Латвия",
  ly: "Ливия",
  ma: "Марокко",
  mc: "Монако",
  md: "Молдова",
  me: "Черногория",
  mf: "Сен-Мартен",
  mg: "Мадагаскар",
  mh: "Маршалловы Острова",
  mk: "Северная Македония",
  ml: "Мали",
  mm: "Мьянма (Бирма)",
  mn: "Монголия",
  mo: "Макао (САР)",
  mp: "Северные Марианские о-ва",
  mq: "Мартиника",
  mr: "Мавритания",
  ms: "Монтсеррат",
  mt: "Мальта",
  mu: "Маврикий",
  mv: "Мальдивы",
  mw: "Малави",
  mx: "Мексика",
  my: "Малайзия",
  mz: "Мозамбик",
  na: "Намибия",
  nc: "Новая Каледония",
  ne: "Нигер",
  nf: "о-в Норфолк",
  ng: "Нигерия",
  ni: "Никарагуа",
  nl: "Нидерланды",
  no: "Норвегия",
  np: "Непал",
  nr: "Науру",
  nu: "Ниуэ",
  nz: "Новая Зеландия",
  om: "Оман",
  pa: "Панама",
  pe: "Перу",
  pf: "Французская Полинезия",
  pg: "Папуа — Новая Гвинея",
  ph: "Филиппины",
  pk: "Пакистан",
  pl: "Польша",
  pm: "Сен-Пьер и Микелон",
  pr: "Пуэрто-Рико",
  ps: "Палестинские территории",
  pt: "Португалия",
  pw: "Палау",
  py: "Парагвай",
  qa: "Катар",
  re: "Реюньон",
  ro: "Румыния",
  rs: "Сербия",
  ru: "Россия",
  rw: "Руанда",
  sa: "Саудовская Аравия",
  sb: "Соломоновы Острова",
  sc: "Сейшельские Острова",
  sd: "Судан",
  se: "Швеция",
  sg: "Сингапур",
  sh: "о-в Св. Елены",
  si: "Словения",
  sj: "Шпицберген и Ян-Майен",
  sk: "Словакия",
  sl: "Сьерра-Леоне",
  sm: "Сан-Марино",
  sn: "Сенегал",
  so: "Сомали",
  sr: "Суринам",
  ss: "Южный Судан",
  st: "Сан-Томе и Принсипи",
  sv: "Сальвадор",
  sx: "Синт-Мартен",
  sy: "Сирия",
  sz: "Эсватини",
  tc: "о-ва Тёркс и Кайкос",
  td: "Чад",
  tg: "Того",
  th: "Таиланд",
  tj: "Таджикистан",
  tk: "Токелау",
  tl: "Восточный Тимор",
  tm: "Туркменистан",
  tn: "Тунис",
  to: "Тонга",
  tr: "Турция",
  tt: "Тринидад и Тобаго",
  tv: "Тувалу",
  tw: "Тайвань",
  tz: "Танзания",
  ua: "Украина",
  ug: "Уганда",
  us: "Соединенные Штаты",
  uy: "Уругвай",
  uz: "Узбекистан",
  va: "Ватикан",
  vc: "Сент-Винсент и Гренадины",
  ve: "Венесуэла",
  vg: "Виргинские о-ва (Великобритания)",
  vi: "Виргинские о-ва (США)",
  vn: "Вьетнам",
  vu: "Вануату",
  wf: "Уоллис и Футуна",
  ws: "Самоа",
  ye: "Йемен",
  yt: "Майотта",
  za: "Южно-Африканская Республика",
  zm: "Замбия",
  zw: "Зимбабве"
};
const interfaceTranslations = {
  selectedCountryAriaLabel: "Выбранная страна",
  noCountrySelected: "Страна не выбрана",
  countryListAriaLabel: "Список стран",
  searchPlaceholder: "Поиск",
  zeroSearchResults: "результатов не найдено",
  searchResultsText(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) {
      return `найден ${count} результат`;
    }
    const isFew = mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14);
    return `Найдено ${count} ${isFew ? "результата" : "результатов"}`;
  },
  // additional countries (not supported by country-list library)
  ac: "Остров Вознесения",
  xk: "Косово"
};
const allTranslations = { ...countryTranslations, ...interfaceTranslations };
function intlTelInputFn() {
  const inputs = document.querySelectorAll("input[data-fls-input-intl]");
  for (const input of inputs) {
    const locals = input.getAttribute("data-fls-input-intl").split(",").map((el) => el.trim());
    intlTelInput(input, {
      i18n: allTranslations,
      nationalMode: true,
      strictMode: true,
      countryOrder: [...locals],
      initialCountry: `${[...locals][0]}`,
      onlyCountries: [...locals],
      separateDialCode: true,
      showFlags: true,
      countrySearch: false,
      loadUtils: () => __vitePreload(() => import("./utils.min.js"), true ? [] : void 0, import.meta.url)
    });
  }
}
document.querySelector("input[data-fls-input-intl]") ? window.addEventListener("load", intlTelInputFn) : null;
let formValidate = {
  getErrors(form) {
    let error = 0;
    let formRequiredItems = form.querySelectorAll("[required]");
    if (formRequiredItems.length) {
      formRequiredItems.forEach((formRequiredItem) => {
        if ((formRequiredItem.offsetParent !== null || formRequiredItem.tagName === "SELECT") && !formRequiredItem.disabled) {
          error += this.validateInput(formRequiredItem);
        }
      });
    }
    return error;
  },
  validateInput(formRequiredItem) {
    let error = 0;
    if (formRequiredItem.type === "email") {
      formRequiredItem.value = formRequiredItem.value.replace(" ", "");
      if (this.emailTest(formRequiredItem)) {
        this.addError(formRequiredItem);
        this.removeSuccess(formRequiredItem);
        error++;
      } else {
        this.removeError(formRequiredItem);
        this.addSuccess(formRequiredItem);
      }
    } else if (formRequiredItem.type === "checkbox" && !formRequiredItem.checked) {
      this.addError(formRequiredItem);
      this.removeSuccess(formRequiredItem);
      error++;
    } else {
      if (!formRequiredItem.value.trim()) {
        this.addError(formRequiredItem);
        this.removeSuccess(formRequiredItem);
        error++;
      } else {
        this.removeError(formRequiredItem);
        this.addSuccess(formRequiredItem);
      }
    }
    return error;
  },
  addError(formRequiredItem) {
    formRequiredItem.classList.add("--form-error");
    formRequiredItem.parentElement.classList.add("--form-error");
    let inputError = formRequiredItem.parentElement.querySelector(
      "[data-fls-form-error]"
    );
    if (inputError) formRequiredItem.parentElement.removeChild(inputError);
    if (formRequiredItem.dataset.flsFormErrtext) {
      formRequiredItem.parentElement.insertAdjacentHTML(
        "beforeend",
        `<div data-fls-form-error>${formRequiredItem.dataset.flsFormErrtext}</div>`
      );
    }
  },
  removeError(formRequiredItem) {
    formRequiredItem.classList.remove("--form-error");
    formRequiredItem.parentElement.classList.remove("--form-error");
    if (formRequiredItem.parentElement.querySelector("[data-fls-form-error]")) {
      formRequiredItem.parentElement.removeChild(
        formRequiredItem.parentElement.querySelector("[data-fls-form-error]")
      );
    }
  },
  addSuccess(formRequiredItem) {
    formRequiredItem.classList.add("--form-success");
    formRequiredItem.parentElement.classList.add("--form-success");
  },
  removeSuccess(formRequiredItem) {
    formRequiredItem.classList.remove("--form-success");
    formRequiredItem.parentElement.classList.remove("--form-success");
  },
  removeFocus(formRequiredItem) {
    formRequiredItem.classList.remove("--form-focus");
    formRequiredItem.parentElement.classList.remove("--form-focus");
  },
  formClean(form) {
    form.reset();
    setTimeout(() => {
      let inputs = form.querySelectorAll("input,textarea");
      for (let index = 0; index < inputs.length; index++) {
        const el = inputs[index];
        formValidate.removeFocus(el);
        formValidate.removeSuccess(el);
        formValidate.removeError(el);
      }
      let checkboxes = form.querySelectorAll('input[type="checkbox"]');
      if (checkboxes.length) {
        checkboxes.forEach((checkbox) => {
          checkbox.checked = false;
        });
      }
      if (window["flsSelect"]) {
        let selects = form.querySelectorAll("select[data-fls-select]");
        if (selects.length) {
          selects.forEach((select) => {
            window["flsSelect"].selectBuild(select);
          });
        }
      }
    }, 0);
  },
  emailTest(formRequiredItem) {
    return !/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,8})+$/.test(
      formRequiredItem.value
    );
  }
};
function formInit() {
  function formSubmit() {
    const forms = document.forms;
    if (forms.length) {
      for (const form of forms) {
        !form.hasAttribute("data-fls-form-novalidate") ? form.setAttribute("novalidate", true) : null;
        form.addEventListener("submit", function(e) {
          const form2 = e.target;
          formSubmitAction(form2, e);
        });
        form.addEventListener("reset", function(e) {
          const form2 = e.target;
          formValidate.formClean(form2);
        });
      }
    }
    async function formSubmitAction(form, e) {
      const error = formValidate.getErrors(form);
      if (error === 0) {
        if (form.dataset.flsForm === "ajax") {
          e.preventDefault();
          const formAction = form.getAttribute("action") ? form.getAttribute("action").trim() : "#";
          const formMethod = form.getAttribute("method") ? form.getAttribute("method").trim() : "GET";
          const formData = new FormData(form);
          form.classList.add("--sending");
          const response = await fetch(formAction, {
            method: formMethod,
            body: formData
          });
          if (response.ok) {
            let responseResult = await response.json();
            form.classList.remove("--sending");
            formSent(form, responseResult);
          } else {
            form.classList.remove("--sending");
          }
        } else if (form.dataset.flsForm === "dev") {
          e.preventDefault();
          formSent(form);
        }
      } else {
        e.preventDefault();
        if (form.querySelector(".--form-error") && form.hasAttribute("data-fls-form-gotoerr")) {
          const formGoToErrorClass = form.dataset.flsFormGotoerr ? form.dataset.flsFormGotoerr : ".--form-error";
          gotoBlock(formGoToErrorClass);
        }
      }
    }
    function formSent(form, responseResult = ``) {
      document.dispatchEvent(new CustomEvent("formSent", {
        detail: {
          form
        }
      }));
      setTimeout(() => {
        if (window.flsPopup) {
          const popup = form.dataset.flsFormPopup;
          popup ? window.flsPopup.open(popup) : null;
        }
      }, 0);
      formValidate.formClean(form);
    }
  }
  function formFieldsInit() {
    document.body.addEventListener("focusin", function(e) {
      const targetElement = e.target;
      if (targetElement.tagName === "INPUT" || targetElement.tagName === "TEXTAREA") {
        if (!targetElement.hasAttribute("data-fls-form-nofocus")) {
          targetElement.classList.add("--form-focus");
          targetElement.parentElement.classList.add("--form-focus");
        }
        targetElement.hasAttribute("data-fls-form-validatenow") ? formValidate.removeError(targetElement) : null;
      }
    });
    document.body.addEventListener("focusout", function(e) {
      const targetElement = e.target;
      if (targetElement.tagName === "INPUT" || targetElement.tagName === "TEXTAREA") {
        if (!targetElement.hasAttribute("data-fls-form-nofocus")) {
          targetElement.classList.remove("--form-focus");
          targetElement.parentElement.classList.remove("--form-focus");
        }
        targetElement.hasAttribute("data-fls-form-validatenow") ? formValidate.validateInput(targetElement) : null;
      }
    });
  }
  formSubmit();
  formFieldsInit();
}
document.querySelector("[data-fls-form]") ? window.addEventListener("load", formInit) : null;
export {
  formValidate as f,
  getDefaultExportFromCjs as g
};
