import { redirect } from "next/navigation";

/** The review form now lives on the homepage; links already shared keep working. */
export default async function ReviewPage({ params }: PageProps<"/[lang]/avis">) {
  const { lang } = await params;
  redirect(`/${lang}#avis`);
}
