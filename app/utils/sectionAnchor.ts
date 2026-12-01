/**
 * Links to a section of a page (update 82): "Monitoraggio frane" → "#monitoraggio-frane".
 * The target page needs no special set-up: the section is found by its title
 * (any heading on the page), or by an element with that id.
 */
export function sectionSlug(text: string): string {
    return text
        .replace(/<[^>]*>/g, " ")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

/** The element a "#slug" points to: an id first, then a heading with that title. */
export function findSection(hash: string): HTMLElement | null {
    let slug = hash.replace(/^#/, "");
    try {
        slug = decodeURIComponent(slug);
    } catch {
        /* keep it as it is */
    }
    if (!slug) return null;
    const byId = document.getElementById(slug);
    if (byId) return byId;
    const wanted = sectionSlug(slug);
    if (!wanted) return null;
    const headings = Array.from(document.querySelectorAll<HTMLElement>("main h1, main h2, main h3, main h4, main h5"));
    return (
        headings.find((h) => sectionSlug(h.textContent || "") === wanted) ||
        headings.find((h) => sectionSlug(h.textContent || "").startsWith(wanted)) ||
        null
    );
}
