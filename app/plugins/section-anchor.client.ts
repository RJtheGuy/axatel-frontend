// Arriving at an address with "#section" (update 82), e.g. from a point of an
// "Immagine interattiva": scroll to that section of the page, just below the
// navigation bar. The page's content comes from the CMS a moment after the
// page opens, so this keeps looking for the section for up to 4 seconds.
import { findSection } from "~/utils/sectionAnchor";

export default defineNuxtPlugin((nuxtApp) => {
    const router = useRouter();
    let timer: ReturnType<typeof setInterval> | undefined;

    function goToHash(hash: string): void {
        clearInterval(timer);
        if (!hash || hash === "#") return;
        const started = Date.now();
        const attempt = (): boolean => {
            const el = findSection(hash);
            if (!el) return false;
            const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ax-navbar-height")) || 78;
            const top = el.getBoundingClientRect().top + window.scrollY - bar - 16;
            window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
            // Pictures loading above the section can push it down: correct once.
            setTimeout(() => {
                const again = el.getBoundingClientRect().top - bar - 16;
                if (Math.abs(again) > 40) window.scrollBy({ top: again, behavior: "smooth" });
            }, 900);
            return true;
        };
        timer = setInterval(() => {
            if (attempt() || Date.now() - started > 4000) clearInterval(timer);
        }, 150);
    }

    nuxtApp.hook("app:mounted", () => goToHash(window.location.hash));
    nuxtApp.hook("page:finish", () => goToHash(router.currentRoute.value.hash));
    // Same page, only the "#section" changes: no page:finish, so watch the route.
    router.afterEach((to, from) => {
        if (to.path === from.path && to.hash && to.hash !== from.hash) goToHash(to.hash);
    });
});
