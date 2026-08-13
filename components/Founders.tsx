import { createClient } from "@/lib/supabase/server";
import FoundersCarousel from "./FoundersCarousel";

export default async function Founders() {
  const supabase = await createClient();

  const { data: founders, error } = await supabase
    .from("founders")
    .select(`
      id,
      name,
      role,
      bio,
      image_url
    `)
    .order("sort_order", {
      ascending: true,
    });

  if (error || !founders || founders.length === 0) {
    return null;
  }

  return <FoundersCarousel founders={founders} />;
}