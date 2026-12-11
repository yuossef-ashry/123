"use client";

import { useTranslations } from "next-intl";
import { useAppDispatch, useAppSelector } from "@/stores/hooks";
import { toggleWishlist } from "@/stores/slices";

import styles from "./favorite-button.module.css";

export default function FavoriteButton({
  modelId,
  trimId,
  name,
  showLabel = false,
  onRemove,
}: {
  modelId: string;
  trimId: string;
  name: string;
  showLabel?: boolean;
  onRemove?: () => void;
}) {
  const t = useTranslations("collectionRail");
  const dispatch = useAppDispatch();
  const selected = useAppSelector((state) => state.wishlist.items.some((item) => item.modelId === modelId));

  return (
    <button
      type="button"
      className={styles.favorite}
      aria-pressed={selected}
      aria-label={t(selected ? "removeFavorite" : "addFavorite", { name })}
      onClick={() => {
        dispatch(toggleWishlist({ modelId, trimId }));
        if (selected) onRemove?.();
      }}
    >
      <span className={styles.heart} aria-hidden="true">{selected ? "♥︎" : "♡"}</span>
      {showLabel && <span>{t(selected ? "favorited" : "favorite")}</span>}
    </button>
  );
}
