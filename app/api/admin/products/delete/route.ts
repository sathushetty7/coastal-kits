import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function DELETE(request: Request) {
  try {
    // Get the currently logged-in user
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    // Verify that the logged-in user is an admin
    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (
      profileError ||
      !profile ||
      profile.role !== "admin"
    ) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 },
      );
    }

    // Get product ID from request
    const body = await request.json();
    const productId = body?.productId;

    if (
      !productId ||
      typeof productId !== "string"
    ) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 },
      );
    }

    // Use the service-role client for the actual deletion
    const adminSupabase = createAdminClient();

    // Make sure the product exists before deleting
    const { data: product, error: productError } =
      await adminSupabase
        .from("products")
        .select("id, name")
        .eq("id", productId)
        .single();

    if (productError || !product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 },
      );
    }

    // Delete the product.
    //
    // Your database is configured with ON DELETE CASCADE
    // for product variants, images, collections and reviews.
    // Review images also cascade through reviews.
    const { error: deleteError } =
      await adminSupabase
        .from("products")
        .delete()
        .eq("id", productId);

    if (deleteError) {
      console.error(
        "ADMIN PRODUCT DELETE ERROR:",
        deleteError,
      );

      return NextResponse.json(
        {
          error:
            "Failed to delete product",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      productId,
      productName: product.name,
    });
  } catch (error) {
    console.error(
      "ADMIN PRODUCT DELETE EXCEPTION:",
      error,
    );

    return NextResponse.json(
      {
        error: "Something went wrong while deleting the product",
      },
      { status: 500 },
    );
  }
}