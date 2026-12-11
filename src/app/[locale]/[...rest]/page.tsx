import { notFound } from "next/navigation";

/** Anything that is not a page lands on the 404, in the site's own type. */
export default function CatchAll() {
  notFound();
}
