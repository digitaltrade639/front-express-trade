<script setup lang="ts">
import type { VisitorType } from "~/types";
const consent = useCookie<boolean>("express_cookie_consent");
const stored = useCookie<VisitorType | "">("express_visitor_type");
const open = ref(false);
onMounted(() => {
    open.value = !!consent.value && !stored.value;
});
const types: { type: VisitorType; description: string; icon: string }[] = [
    { type: "Customer", description: "For home and personal projects", icon: "mdi-home-outline" },
    { type: "Retailer", description: "For your shop or showroom", icon: "mdi-storefront-outline" },
    { type: "Trader", description: "For trade and product sourcing", icon: "mdi-handshake-outline" },
    { type: "Distributor", description: "For supply and partnerships", icon: "mdi-truck-outline" },
    { type: "Premium Retailer", description: "For premium brand collections", icon: "mdi-star-outline" },
];
function choose(type: VisitorType) {
    stored.value = type;
    open.value = false;
}
</script>
<template>
    <div
        v-if="open"
        class="visitor-modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="visitor-title"
    >
        <div class="visitor-modal">
            <div class="visitor-modal__top">
                <span class="visitor-modal__mark"><span>ET</span></span>
                <button type="button" class="visitor-modal__close" aria-label="Close dialog" @click="open = false">
                    <v-icon icon="mdi-close" aria-hidden="true" />
                </button>
            </div>
            <p class="visitor-modal__eyebrow">A more relevant experience</p>
            <h2 id="visitor-title">How do you work with us?</h2>
            <p class="visitor-modal__intro">
                Choose the option that best describes you. We’ll use it to tailor your enquiry preferences.
            </p>
            <div class="visitor-modal__options">
                <button
                    v-for="option in types"
                    :key="option.type"
                    type="button"
                    class="visitor-option"
                    @click="choose(option.type)"
                >
                    <span class="visitor-option__icon"><v-icon :icon="option.icon" aria-hidden="true" /></span>
                    <span class="visitor-option__copy">
                        <strong>{{ option.type }}</strong>
                        <small>{{ option.description }}</small>
                    </span>
                    <v-icon class="visitor-option__arrow" icon="mdi-arrow-right" aria-hidden="true" />
                </button>
            </div>
            <div class="visitor-modal__footer">
                <span><v-icon icon="mdi-lock-outline" aria-hidden="true" /> No identity verification required</span>
                <button type="button" @click="open = false">Ask me later</button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.visitor-modal-backdrop {
    position: fixed;
    z-index: 60;
    inset: 0;
    display: grid;
    place-items: center;
    overflow-y: auto;
    padding: 1rem;
    background: rgb(28 26 24 / 66%);
    backdrop-filter: blur(7px);
}
.visitor-modal {
    position: relative;
    width: min(100%, 610px);
    overflow: hidden;
    padding: clamp(1.25rem, 4vw, 2.25rem);
    border: 1px solid rgb(255 255 255 / 70%);
    border-radius: 20px;
    background:
        radial-gradient(ellipse at 100% 0, rgb(225 6 19 / 5%), transparent 42%),
        #fff;
    box-shadow: 0 28px 90px rgb(0 0 0 / 24%);
    animation: visitor-modal-enter 0.22s ease-out both;
}
.visitor-modal__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.4rem;
}
.visitor-modal__mark {
    display: grid;
    width: 2.7rem;
    height: 2.7rem;
    place-items: center;
    border: 1px solid #e8e4de;
    border-radius: 9px;
    background: #fff;
    color: #e10613;
    font-size: 0.83rem;
    font-weight: 700;
}
.visitor-modal__close {
    display: grid;
    width: 2.35rem;
    height: 2.35rem;
    place-items: center;
    border: 1px solid #ece8e2;
    border-radius: 50%;
    background: rgb(255 255 255 / 75%);
    color: #615d58;
    cursor: pointer;
}
.visitor-modal__close:hover { border-color: #e10613; color: #e10613; }
.visitor-modal__eyebrow {
    margin: 0 0 0.55rem;
    color: #e10613;
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.13em;
    text-transform: uppercase;
}
.visitor-modal h2 {
    max-width: 32rem;
    margin: 0;
    color: #242321;
    font-size: clamp(1.7rem, 4vw, 2.25rem);
    font-weight: 600;
    letter-spacing: -0.045em;
    line-height: 1.15;
}
.visitor-modal__intro {
    max-width: 31rem;
    margin: 0.7rem 0 1.5rem;
    color: #77736f;
    font-size: 0.88rem;
    line-height: 1.6;
}
.visitor-modal__options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem;
}
.visitor-option {
    display: flex;
    min-width: 0;
    min-height: 76px;
    align-items: center;
    gap: 0.7rem;
    padding: 0.8rem;
    border: 1px solid #e9e5df;
    border-radius: 10px;
    background: rgb(255 255 255 / 82%);
    color: #292825;
    text-align: left;
    cursor: pointer;
    transition: border-color 0.18s ease, background 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}
.visitor-option:hover {
    transform: translateY(-2px);
    border-color: #e7b5b4;
    background: #fffafa;
    box-shadow: 0 7px 18px rgb(34 33 31 / 6%);
}
.visitor-option:focus-visible { outline: 3px solid rgb(225 6 19 / 25%); outline-offset: 2px; }
.visitor-option__icon {
    display: grid;
    width: 2.25rem;
    height: 2.25rem;
    flex: 0 0 auto;
    place-items: center;
    border-radius: 8px;
    background: #f9eeed;
    color: #e10613;
}
.visitor-option__icon :deep(.v-icon) { font-size: 1.15rem; }
.visitor-option__copy { display: grid; min-width: 0; gap: 0.2rem; flex: 1; }
.visitor-option__copy strong { font-size: 0.82rem; font-weight: 600; }
.visitor-option__copy small { color: #858079; font-size: 0.68rem; line-height: 1.35; }
.visitor-option__arrow { flex: 0 0 auto; color: #b6b0a9; font-size: 1rem; }
.visitor-option:hover .visitor-option__arrow { color: #e10613; }
.visitor-modal__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.8rem;
    margin-top: 1.25rem;
    padding-top: 1rem;
    border-top: 1px solid #efede9;
}
.visitor-modal__footer span { display: inline-flex; align-items: center; gap: 0.35rem; color: #858079; font-size: 0.68rem; }
.visitor-modal__footer span :deep(.v-icon) { color: #77736f; font-size: 0.95rem; }
.visitor-modal__footer button { padding: 0.45rem 0; border: 0; background: none; color: #615d58; font: inherit; font-size: 0.75rem; font-weight: 600; cursor: pointer; }
.visitor-modal__footer button:hover { color: #e10613; }
@keyframes visitor-modal-enter {
    from { opacity: 0; transform: translateY(8px) scale(0.99); }
    to { opacity: 1; transform: translateY(0) scale(1); }
}
@media (max-width: 420px) {
    .visitor-modal { padding: 1.15rem; border-radius: 16px; }
    .visitor-modal__top { margin-bottom: 1rem; }
    .visitor-modal__intro { margin-bottom: 1rem; font-size: 0.82rem; }
    .visitor-modal__options { gap: 0.5rem; }
    .visitor-option { min-height: 78px; gap: 0.55rem; padding: 0.65rem; }
    .visitor-option__icon { width: 1.9rem; height: 1.9rem; }
    .visitor-option__copy strong { font-size: 0.74rem; }
    .visitor-option__copy small { font-size: 0.62rem; }
    .visitor-option__arrow { display: none; }
    .visitor-modal__footer { align-items: flex-start; }
    .visitor-modal__footer span { max-width: 10rem; }
}
@media (prefers-reduced-motion: reduce) {
    .visitor-modal { animation: none; }
    .visitor-option { transition: none; }
}
</style>
