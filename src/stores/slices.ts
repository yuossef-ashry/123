import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { COMPARE_MAX } from "@/lib/config";
import { uniqueModelIds } from "@/lib/comparison";
import type { CartLine, CollectionItem } from "@/types/contract";

const MAX_RECENT = 10;

export const cartSlice = createSlice({
  name: "cart",
  initialState: { lines: [] as CartLine[] },
  reducers: {
    addLine: (s, a: PayloadAction<CartLine>) => {
      // One build per car: saving the same car again replaces it instead of stacking a copy.
      const at = s.lines.findIndex((line) => line.variantId === a.payload.variantId);
      if (at >= 0) s.lines[at] = a.payload;
      else s.lines.push(a.payload);
    },
    removeLine: (s, a: PayloadAction<string>) => {
      s.lines = s.lines.filter((l) => l.variantId !== a.payload);
    },
    clearCart: (s) => {
      s.lines = [];
    },
  },
});

export const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: { items: [] as CollectionItem[] },
  reducers: {
    /** One entry per model, carrying the trim the visitor was looking at. */
    toggleWishlist: (s, a: PayloadAction<CollectionItem>) => {
      const exists = s.items.some((item) => item.modelId === a.payload.modelId);
      s.items = exists
        ? s.items.filter((item) => item.modelId !== a.payload.modelId)
        : [...s.items, a.payload];
    },
  },
});

export const compareSlice = createSlice({
  name: "compare",
  initialState: { variantIds: [] as string[] },
  reducers: {
    toggleCompare: (s, a: PayloadAction<string>) => {
      if (s.variantIds.includes(a.payload)) {
        s.variantIds = s.variantIds.filter((id) => id !== a.payload);
      } else if (s.variantIds.length < COMPARE_MAX) {
        s.variantIds.push(a.payload);
      }
    },
    clearCompare: (s) => {
      s.variantIds = [];
    },
  },
});

export const compareModelsSlice = createSlice({
  name: "compareModels",
  initialState: { modelIds: [] as string[] },
  reducers: {
    toggleCompareModel: (s, a: PayloadAction<string>) => {
      if (s.modelIds.includes(a.payload)) {
        s.modelIds = s.modelIds.filter((id) => id !== a.payload);
      } else if (s.modelIds.length < COMPARE_MAX) {
        s.modelIds.push(a.payload);
      }
    },
    clearCompareModels: (s) => {
      s.modelIds = [];
    },
    setCompareModels: (s, a: PayloadAction<string[]>) => {
      s.modelIds = uniqueModelIds(a.payload);
    },
  },
});

export const configuratorSlice = createSlice({
  name: "configurator",
  initialState: { drafts: {} as Record<string, string[]> },
  reducers: {
    setDraft: (s, a: PayloadAction<{ variantId: string; optionIds: string[] }>) => {
      s.drafts[a.payload.variantId] = a.payload.optionIds;
    },
    clearDraft: (s, a: PayloadAction<string>) => {
      delete s.drafts[a.payload];
    },
  },
});

/** Local profile: a name and an optional email, kept beside the builds and never sent anywhere. */
export const profileSlice = createSlice({
  name: "profile",
  initialState: { name: "", email: "", savedAt: null as string | null },
  reducers: {
    setProfile: (s, a: PayloadAction<{ name: string; email: string; savedAt: string }>) => {
      s.name = a.payload.name;
      s.email = a.payload.email;
      s.savedAt = a.payload.savedAt;
    },
    clearProfile: (s) => {
      s.name = "";
      s.email = "";
      s.savedAt = null;
    },
  },
});

export const recentlyViewedSlice = createSlice({
  name: "recentlyViewed",
  initialState: { modelIds: [] as string[] },
  reducers: {
    pushRecent: (s, a: PayloadAction<string>) => {
      s.modelIds = [a.payload, ...s.modelIds.filter((id) => id !== a.payload)].slice(0, MAX_RECENT);
    },
  },
});

export const { addLine, removeLine, clearCart } = cartSlice.actions;
export const { toggleWishlist } = wishlistSlice.actions;
export const { toggleCompare, clearCompare } = compareSlice.actions;
export const { toggleCompareModel, clearCompareModels, setCompareModels } = compareModelsSlice.actions;
export const { setDraft, clearDraft } = configuratorSlice.actions;
export const { pushRecent } = recentlyViewedSlice.actions;
export const { setProfile, clearProfile } = profileSlice.actions;
