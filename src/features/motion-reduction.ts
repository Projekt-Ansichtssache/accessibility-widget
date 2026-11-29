import type { MotionController, WidgetState } from "../types";

const CAROUSEL_SELECTOR =
  '[data-carousel], [class*="carousel"], [class*="slider"], [class*="swiper"]';

function getAnimationTarget(animation: Animation): Element | null {
  const effect = animation.effect;
  if (!effect || !("target" in effect)) return null;
  return effect.target instanceof Element ? effect.target : null;
}

type JQueryInstance = {
  hasClass(name: string): boolean;
  slick(method: string): unknown;
};

type JQueryCarousel = {
  fn?: { slick?: unknown };
  (element: Element): JQueryInstance;
};

type SwiperCarousel = {
  autoplay?: { running?: boolean; stop?: () => void; start?: () => void };
};

/** Pauses page motion (videos, Web Animations and common sliders) when requested. */
export function createMotionReduction(
  getState: () => WidgetState,
  getHost: () => HTMLElement | null,
): MotionController {
  const pausedVideos = new Map<HTMLVideoElement, boolean>();
  const pausedAnimations = new Set<Animation>();
  const pausedCarousels = new Map<Element, () => void>();
  let mediaObserver: MutationObserver | null = null;

  function shouldReduceMotion(): boolean {
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return (
      getState().profile === "epilepsie" ||
      getState().reduceDistractions ||
      prefersReducedMotion
    );
  }

  function updateWidgetMotionState(): void {
    getHost()?.toggleAttribute("data-reduced-motion", shouldReduceMotion());
  }

  function elementsMatching(root: Node, selector: string): Element[] {
    const elements: Element[] = [];
    if (root instanceof Element && root.matches(selector)) elements.push(root);
    const parent = root as ParentNode;
    if (typeof parent.querySelectorAll === "function") {
      elements.push(...parent.querySelectorAll(selector));
    }
    return elements;
  }

  function pauseAutoplayMedia(root: Node = document): void {
    if (!shouldReduceMotion()) {
      pausedVideos.forEach((hadAutoplay, video) => {
        if (hadAutoplay && video.isConnected) video.setAttribute("autoplay", "");
      });
      pausedVideos.clear();
      return;
    }

    elementsMatching(root, "video[autoplay]").forEach((element) => {
      if (!(element instanceof HTMLVideoElement)) return;
      if (!pausedVideos.has(element)) pausedVideos.set(element, element.hasAttribute("autoplay"));
      element.pause();
      element.removeAttribute("autoplay");
    });
  }

  function updateMediaObserver(): void {
    if (!shouldReduceMotion()) {
      mediaObserver?.disconnect();
      mediaObserver = null;
      return;
    }
    if (mediaObserver) return;

    mediaObserver = new MutationObserver((records) => {
      if (!shouldReduceMotion()) return;
      records.forEach((record) =>
        record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) pauseAutoplayMedia(node);
        }),
      );
    });
    mediaObserver.observe(document.documentElement, { childList: true, subtree: true });
  }

  function applyGlobal(): void {
    updateWidgetMotionState();
    pauseAutoplayMedia();
    updateMediaObserver();
  }

  function pauseWithin(root: Node): void {
    pauseAutoplayMedia(root);
  }

  function pauseAnimationsWithin(root: Node): void {
    elementsMatching(root, CAROUSEL_SELECTOR).forEach((element) => {
      const swiper = (element as Element & { swiper?: SwiperCarousel }).swiper;
      if (swiper?.autoplay?.running && !pausedCarousels.has(element)) {
        swiper.autoplay.stop?.();
        pausedCarousels.set(element, () => swiper.autoplay?.start?.());
      }

      const jquery = (window as Window & { jQuery?: JQueryCarousel }).jQuery;
      if (
        jquery?.fn?.slick &&
        jquery(element).hasClass("slick-initialized") &&
        !pausedCarousels.has(element)
      ) {
        const slider = jquery(element).slick("getSlick") as { slickPause?: () => void; slickPlay?: () => void } | undefined;
        if (slider?.slickPause) {
          slider.slickPause();
          pausedCarousels.set(element, () => slider.slickPlay?.());
        }
      }
    });

    if (!document.getAnimations) return;
    document.getAnimations().forEach((animation) => {
      const target = getAnimationTarget(animation);
      const insideRoot =
        target !== null &&
        (root === document ||
          target === root ||
          (root.contains && root.contains(target)));
      if (insideRoot && animation.playState === "running") {
        animation.pause();
        pausedAnimations.add(animation);
      }
    });
  }

  function resume(): void {
    if (shouldReduceMotion()) return;
    pausedAnimations.forEach((animation) => {
      if (animation.playState === "paused") animation.play();
    });
    pausedAnimations.clear();
    pausedCarousels.forEach((resumeCarousel) => resumeCarousel());
    pausedCarousels.clear();
  }

  function restore(): void {
    pausedVideos.forEach((hadAutoplay, video) => {
      if (hadAutoplay && video.isConnected) video.setAttribute("autoplay", "");
    });
    pausedVideos.clear();
    mediaObserver?.disconnect();
    mediaObserver = null;
  }

  return {
    shouldReduceMotion,
    applyGlobal,
    restore,
    pauseWithin,
    pauseAnimationsWithin,
    resume,
  };
}
