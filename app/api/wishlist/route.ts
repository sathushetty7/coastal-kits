import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/*
 * =========================================================
 * GET
 * =========================================================
 *
 * Returns the logged-in user's wishlist.
 *
 * Optional:
 *
 *   /api/wishlist?productId=PRODUCT_ID
 *
 * If productId is supplied, it only checks that product.
 * =========================================================
 */

export async function GET(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      console.error(
        "WISHLIST AUTH ERROR:",
        userError,
      );

      return NextResponse.json(
        {
          error: "Unable to verify your account.",
        },
        { status: 500 },
      );
    }

    if (!user) {
      return NextResponse.json({
        authenticated: false,
        wishlisted: false,
        productIds: [],
      });
    }

    const url = new URL(request.url);

    const productId =
      url.searchParams.get("productId");

    /*
     * Check one product.
     */

    if (productId) {
      const {
        data,
        error,
      } = await supabase
        .from("wishlists")
        .select("product_id")
        .eq("user_id", user.id)
        .eq("product_id", productId)
        .maybeSingle();

      if (error) {
        console.error(
          "WISHLIST CHECK ERROR:",
          error,
        );

        return NextResponse.json(
          {
            error:
              "Unable to check wishlist.",
          },
          { status: 500 },
        );
      }

      return NextResponse.json({
        authenticated: true,
        wishlisted: !!data,
        productIds: data
          ? [data.product_id]
          : [],
      });
    }

    /*
     * Return the complete wishlist.
     */

    const {
      data,
      error,
    } = await supabase
      .from("wishlists")
      .select("product_id")
      .eq("user_id", user.id);

    if (error) {
      console.error(
        "WISHLIST FETCH ERROR:",
        error,
      );

      return NextResponse.json(
        {
          error:
            "Unable to load your wishlist.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      authenticated: true,
      wishlisted: false,
      productIds:
        data?.map(
          (item) => item.product_id,
        ) ?? [],
    });
  } catch (error) {
    console.error(
      "WISHLIST GET ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Something went wrong while loading your wishlist.",
      },
      { status: 500 },
    );
  }
}


/*
 * =========================================================
 * POST
 * =========================================================
 *
 * Adds a product to the logged-in user's wishlist.
 * =========================================================
 */

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const productId = body?.productId;

    if (
      !productId ||
      typeof productId !== "string"
    ) {
      return NextResponse.json(
        {
          error:
            "Product ID is required.",
        },
        { status: 400 },
      );
    }

    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      console.error(
        "WISHLIST AUTH ERROR:",
        userError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to verify your account.",
        },
        { status: 500 },
      );
    }

    if (!user) {
      return NextResponse.json(
        {
          error:
            "Please log in to use your wishlist.",
        },
        { status: 401 },
      );
    }

    /*
     * Verify that the product actually exists.
     */

    const {
      data: product,
      error: productError,
    } = await supabase
      .from("products")
      .select("id")
      .eq("id", productId)
      .maybeSingle();

    if (productError) {
      console.error(
        "WISHLIST PRODUCT CHECK ERROR:",
        productError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to verify the product.",
        },
        { status: 500 },
      );
    }

    if (!product) {
      return NextResponse.json(
        {
          error:
            "Product not found.",
        },
        { status: 404 },
      );
    }

    /*
     * Insert wishlist item.
     *
     * The primary key:
     *
     *   (user_id, product_id)
     *
     * prevents duplicates.
     */

    const {
      error: insertError,
    } = await supabase
      .from("wishlists")
      .insert({
        user_id: user.id,
        product_id: productId,
      });

    /*
     * Duplicate means it is already wishlisted.
     *
     * Treat that as success instead of showing an error.
     */

    if (
      insertError &&
      insertError.code !== "23505"
    ) {
      console.error(
        "WISHLIST INSERT ERROR:",
        insertError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to add this product to your wishlist.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      wishlisted: true,
      productId,
    });
  } catch (error) {
    console.error(
      "WISHLIST POST ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Something went wrong while adding to your wishlist.",
      },
      { status: 500 },
    );
  }
}


/*
 * =========================================================
 * DELETE
 * =========================================================
 *
 * Removes a product from the logged-in user's wishlist.
 * =========================================================
 */

export async function DELETE(
  request: Request,
) {
  try {
    const body = await request.json();

    const productId = body?.productId;

    if (
      !productId ||
      typeof productId !== "string"
    ) {
      return NextResponse.json(
        {
          error:
            "Product ID is required.",
        },
        { status: 400 },
      );
    }

    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      console.error(
        "WISHLIST AUTH ERROR:",
        userError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to verify your account.",
        },
        { status: 500 },
      );
    }

    if (!user) {
      return NextResponse.json(
        {
          error:
            "Please log in to use your wishlist.",
        },
        { status: 401 },
      );
    }

    const {
      error: deleteError,
    } = await supabase
      .from("wishlists")
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", productId);

    if (deleteError) {
      console.error(
        "WISHLIST DELETE ERROR:",
        deleteError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to remove this product from your wishlist.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      wishlisted: false,
      productId,
    });
  } catch (error) {
    console.error(
      "WISHLIST DELETE ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Something went wrong while removing from your wishlist.",
      },
      { status: 500 },
    );
  }
}