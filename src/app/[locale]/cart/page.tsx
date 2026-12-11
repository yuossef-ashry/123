import { redirect } from "next/navigation";

/** The cart is gone: a build lives in the collection, and the request form is the next step. */
export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${locale}/wishlist`);
}
