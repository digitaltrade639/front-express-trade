<script setup lang="ts">
import type { VisitorType } from "~/types";
const consent = useCookie<boolean>("express_cookie_consent");
const stored = useCookie<VisitorType | "">("express_visitor_type");
const open = ref(false);
onMounted(() => {
    open.value = !!consent.value && !stored.value;
});
const types: VisitorType[] = [
    "Customer",
    "Retailer",
    "Trader",
    "Distributor",
    "Premium Retailer",
];
function choose(type: VisitorType) {
    stored.value = type;
    open.value = false;
}
</script>
<template>
    <div
        v-if="open"
        class="fixed inset-0 z-[60] grid place-items-center bg-brand-dark/60 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="visitor-title"
    >
        <div class="w-full max-w-lg rounded-card bg-white p-7">
            <h2 id="visitor-title" class="text-2xl font-semibold">
                How will you use Express Tradecom?
            </h2>
            <p class="mt-2 text-sm text-neutral-600">
                Choose a visitor type for enquiry preferences. This is not an
                identity verification.
            </p>
            <div class="mt-6 grid gap-3 sm:grid-cols-2">
                <button
                    v-for="type in types"
                    :key="type"
                    type="button"
                    class="rounded-lg border border-neutral-200 px-4 py-3 text-left font-medium hover:border-brand-red"
                    @click="choose(type)"
                >
                    {{ type }}
                </button>
            </div>
            <button
                type="button"
                class="mt-5 text-sm text-neutral-500"
                @click="open = false"
            >
                Ask me later
            </button>
        </div>
    </div>
</template>
