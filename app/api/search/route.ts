import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim() || "";

    if (!query) {
      return NextResponse.json({
        products: [],
      });
    }

    const supabase = await createClient();

    /*
     * Get products containing the search term.
     *
     * We fetch a slightly larger set first so that we
     * can rank the results by relevance.
     */

    const { data, error } = await supabase
      .from("products")
      .select(
        `
        id,
        name,
        slug,
        short_description,
        base_price_paise,
        created_at,
        product_images (
          image_url,
          alt_text,
          sort_order
        )
        `
      )
      .eq("status", "active")
      .ilike("name", `%${query}%`)
      .order("created_at", {
        ascending: false,
      })
      .limit(30);

    if (error) {
      console.error("SEARCH ERROR:", error);

      return NextResponse.json(
        {
          error: "Unable to search products.",
        },
        {
          status: 500,
        }
      );
    }

    const normalizedQuery = query.toLowerCase();

    /*
     * -------------------------------------------------------
     * RELEVANCE RANKING
     * -------------------------------------------------------
     *
     * Higher score = more relevant.
     *
     * Exact product name
     *        ↓
     * Product name starts with search
     *        ↓
     * Product name contains the search
     *        ↓
     * Individual words match
     */

    const rankedProducts = (data ?? [])
      .map((product) => {
        const productName = product.name.toLowerCase();

        let score = 0;

        /*
         * Exact name match
         */
        if (productName === normalizedQuery) {
          score += 1000;
        }

        /*
         * Name starts with search
         */
        if (productName.startsWith(normalizedQuery)) {
          score += 500;
        }

        /*
         * Name contains the complete search phrase
         */
        if (productName.includes(normalizedQuery)) {
          score += 300;
        }

        /*
         * Match individual words.
         *
         * Example:
         * Search = "real madrid"
         *
         * Product = "Real Madrid Home Jersey"
         *
         * Both "real" and "madrid" match.
         */

        const searchWords = normalizedQuery
          .split(/\s+/)
          .filter(Boolean);

        for (const word of searchWords) {
          if (productName.includes(word)) {
            score += 100;
          }

          /*
           * Extra priority when a word appears
           * at the beginning of the product name.
           */

          if (productName.startsWith(word)) {
            score += 150;
          }
        }

        /*
         * Newer products get a very small bonus.
         *
         * Relevance still dominates.
         */

        const createdAt = new Date(
          product.created_at
        ).getTime();

        if (Number.isFinite(createdAt)) {
          score += createdAt / 1e13;
        }

        return {
          product,
          score,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    /*
     * -------------------------------------------------------
     * FORMAT RESULTS
     * -------------------------------------------------------
     */

    const products = rankedProducts.map(
      ({ product }) => {
        const images = Array.isArray(
          product.product_images
        )
          ? product.product_images
          : [];

        const sortedImages = [...images].sort(
          (a, b) =>
            (a.sort_order ?? 0) -
            (b.sort_order ?? 0)
        );

        return {
          id: product.id,
          name: product.name,
          slug: product.slug,

          price: Math.round(
            Number(product.base_price_paise) / 100
          ),

          image:
            sortedImages[0]?.image_url ?? null,

          alt:
            sortedImages[0]?.alt_text ??
            product.name,
        };
      }
    );

    return NextResponse.json({
      products,
    });
  } catch (error) {
    console.error(
      "SEARCH ROUTE ERROR:",
      error
    );

    return NextResponse.json(
      {
        error: "Something went wrong.",
      },
      {
        status: 500,
      }
    );
  }
}