import { NextFunction, Request, Response } from "express";
import prisma, { Prisma } from "database";
import { AuthError, NotFoundError, ValidationError } from "@repo/error-handler";
import { imageKitClient } from "libs";

type ProductImageInput = { fileId: string; file_Url: string };
type ProductSpecificationInput = { name: string; value: string };
type ProductPropertyInput = { label: string; values: string[] };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isNonEmptyString);

const isProductImage = (value: unknown): value is ProductImageInput =>
  isRecord(value) &&
  isNonEmptyString(value.fileId) &&
  isNonEmptyString(value.file_Url);

const isSpecificationArray = (
  value: unknown,
): value is ProductSpecificationInput[] =>
  Array.isArray(value) &&
  value.every(
    (item) =>
      isRecord(item) &&
      isNonEmptyString(item.name) &&
      isNonEmptyString(item.value),
  );

const isPropertyArray = (value: unknown): value is ProductPropertyInput[] =>
  Array.isArray(value) &&
  value.every(
    (item) =>
      isRecord(item) &&
      isNonEmptyString(item.label) &&
      isStringArray(item.values),
  );

const normalizeSearchText = (value: string): string =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const levenshteinDistance = (first: string, second: string): number => {
  const firstRow = Array.from(
    { length: second.length + 1 },
    (_, index) => index,
  );

  for (let firstIndex = 1; firstIndex <= first.length; firstIndex++) {
    const nextRow = [firstIndex];

    for (let secondIndex = 1; secondIndex <= second.length; secondIndex++) {
      const insert = nextRow[secondIndex - 1] ?? 0;
      const remove = firstRow[secondIndex] ?? 0;
      const replace =
        (firstRow[secondIndex - 1] ?? 0) +
        (first[firstIndex - 1] === second[secondIndex - 1] ? 0 : 1);

      nextRow[secondIndex] = Math.min(insert + 1, remove + 1, replace);
    }

    firstRow.splice(0, firstRow.length, ...nextRow);
  }

  return firstRow[second.length] ?? 0;
};

const isFuzzyMatch = (query: string, value: string): boolean => {
  const normalizedQuery = normalizeSearchText(query);
  const normalizedValue = normalizeSearchText(value);

  if (!normalizedQuery || !normalizedValue) {
    return false;
  }

  if (normalizedValue.includes(normalizedQuery)) {
    return true;
  }

  const queryWords = normalizedQuery.split(" ");
  const valueWords = normalizedValue.split(" ");

  return queryWords.every((queryWord) => {
    if (queryWord.length < 3) {
      return valueWords.includes(queryWord);
    }

    const allowedDistance =
      queryWord.length <= 5 ? 1 : queryWord.length <= 9 ? 2 : 3;

    return valueWords.some(
      (valueWord) =>
        levenshteinDistance(queryWord, valueWord) <= allowedDistance,
    );
  });
};

// Get product categories
export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const config = await prisma.site_config.findFirst();
    if (!config) {
      return res.status(404).json({ message: "Categories not found" });
    }

    return res.status(200).json({
      categories: config.categories,
      subCategories: config.subCategories,
    });
  } catch (error) {
    return next(error);
  }
};

export const searchProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const rawQuery = req.query.q;

    if (typeof rawQuery !== "string" || !normalizeSearchText(rawQuery)) {
      return next(new ValidationError("Search query is required"));
    }

    const query = normalizeSearchText(rawQuery);
    const baseFilter: Prisma.productsWhereInput = {
      AND: [
        { status: "Active" },
        {
          OR: [
            { isDeleted: false },
            { isDeleted: null },
            { isDeleted: { isSet: false } },
          ],
        },
      ],
    };

    const candidates = await prisma.products.findMany({
      take: 500,
      where: baseFilter,
      orderBy: [{ totalSales: "desc" }, { createdAt: "desc" }],
      include: {
        images: true,
        Shop: {
          include: {
            avatar: true,
          },
        },
      },
    });

    const products = candidates
      .filter((product) =>
        [
          product.title,
          product.category,
          product.subCategory,
          product.brand ?? "",
          ...product.tags,
        ].some((value) => isFuzzyMatch(query, value)),
      )
      .sort((first, second) => {
        const firstTitle = normalizeSearchText(first.title);
        const secondTitle = normalizeSearchText(second.title);
        const firstExact = firstTitle === query || firstTitle.startsWith(query);
        const secondExact =
          secondTitle === query || secondTitle.startsWith(query);

        if (firstExact !== secondExact) {
          return firstExact ? -1 : 1;
        }

        return (
          second.totalSales - first.totalSales ||
          second.createdAt.getTime() - first.createdAt.getTime()
        );
      })
      .slice(0, 10);

    return res.status(200).json({ products });
  } catch (error) {
    return next(error);
  }
};

// Create discount code
export const createDiscountCodes = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { public_name, discountType, discountValue, discountCode } = req.body;

    const isDiscountCodeExist = await prisma.discount_codes.findUnique({
      where: { discountCode },
    });

    if (isDiscountCodeExist) {
      return next(
        new ValidationError(
          "Discount code already available please use a different code!",
        ),
      );
    }

    const discount_code = await prisma.discount_codes.create({
      data: {
        public_name,
        discountType,
        discountValue: parseFloat(discountValue),
        discountCode,
        sellerId: req.seller.id,
      },
    });

    res.status(201).json({
      success: true,
      discount_code,
    });
  } catch (error) {
    return next(error);
  }
};

// Get discount code
export const getDiscountCodes = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    const discount_codes = await prisma.discount_codes.findMany({
      where: {
        sellerId: req.seller.id,
      },
    });

    res.status(201).json({
      success: true,
      discount_codes,
    });
  } catch (error) {
    return next(error);
  }
};

// Delete discount code
export const deleteDiscountCode = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const sellerId = req.seller?.id;

    const discountCode = await prisma.discount_codes.findUnique({
      where: { id },
      select: { id: true, sellerId: true },
    });

    if (!discountCode) {
      return next(new NotFoundError("Discount code not found!"));
    }

    if (discountCode.sellerId !== sellerId) {
      return next(new ValidationError("Unauthorized access!"));
    }

    await prisma.discount_codes.delete({ where: { id } });

    return res
      .status(200)
      .json({ message: "Discount code successfully deleted" });
  } catch (error) {
    return next(error);
  }
};

// Upload product image
export const uploadeProductImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { fileName } = req.body;
    const response = await imageKitClient.files.upload({
      file: fileName,
      fileName: `product-${Date.now()}.jpg`,
      folder: "/products",
    });

    res.status(201).json({
      file_url: response.url,
      fileId: response.fileId,
    });
  } catch (error) {
    next(error);
  }
};

// Delete product Image
export const deleteProductImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { fileId } = req.body;
    const response = await imageKitClient.files.delete(fileId);

    res.status(201).json({
      success: true,
      response,
    });
  } catch (error) {
    next(error);
  }
};

// Create Product
export const createProduct = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!isRecord(req.body)) {
      return next(new ValidationError("Request body must be an object"));
    }

    const {
      title,
      short_description,
      detailed_description,
      warranty,
      custom_specifications,
      slug,
      tags,
      cashOnDelivery,
      brand,
      video_url,
      category,
      colors = [],
      sizes = [],
      discountCodes = [],
      stock,
      sale_price,
      regular_price,
      subCategory,
      customProperties = [],
      images,
    } = req.body;

    if (!req.seller?.id || !req.seller?.shop?.id) {
      return next(
        new AuthError("Only a seller with a shop can create products"),
      );
    }

    if (
      !isNonEmptyString(title) ||
      !isNonEmptyString(short_description) ||
      !isNonEmptyString(detailed_description) ||
      !isNonEmptyString(warranty) ||
      !isNonEmptyString(slug) ||
      !isNonEmptyString(category) ||
      !isNonEmptyString(subCategory) ||
      !isNonEmptyString(cashOnDelivery)
    ) {
      return next(
        new ValidationError(
          "Required product fields must be non-empty strings",
        ),
      );
    }

    if (cashOnDelivery !== "yes" && cashOnDelivery !== "no") {
      return next(new ValidationError("Cash on delivery must be yes or no"));
    }

    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      slug.length < 3 ||
      slug.length > 50
    ) {
      return next(
        new ValidationError(
          "Slug must be 3-50 lowercase letters, numbers, or hyphen-separated segments",
        ),
      );
    }

    if (
      (brand !== undefined && typeof brand !== "string") ||
      (video_url !== undefined && typeof video_url !== "string")
    ) {
      return next(new ValidationError("Brand and video URL must be strings"));
    }

    let normalizedTags: string[];
    if (typeof tags === "string") {
      normalizedTags = tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
    } else if (isStringArray(tags)) {
      normalizedTags = tags.map((tag) => tag.trim()).filter(Boolean);
    } else {
      return next(
        new ValidationError(
          "Tags must be a non-empty string or an array of strings",
        ),
      );
    }

    if (normalizedTags.length === 0) {
      return next(new ValidationError("At least one product tag is required"));
    }

    if (
      !isStringArray(colors) ||
      !isStringArray(sizes) ||
      !isStringArray(discountCodes)
    ) {
      return next(
        new ValidationError(
          "Colors, sizes, and discount codes must be arrays of non-empty strings",
        ),
      );
    }

    if (
      discountCodes.some((id) => !/^[a-f\d]{24}$/i.test(id)) ||
      new Set(discountCodes).size !== discountCodes.length
    ) {
      return next(
        new ValidationError("Discount codes must contain unique valid IDs"),
      );
    }

    if (
      custom_specifications !== undefined &&
      custom_specifications !== null &&
      !isSpecificationArray(custom_specifications)
    ) {
      return next(
        new ValidationError(
          "Custom specifications must contain a name and value",
        ),
      );
    }

    if (!isPropertyArray(customProperties)) {
      return next(
        new ValidationError(
          "Custom properties must contain a label and string values",
        ),
      );
    }

    if (!Array.isArray(images) || images.length > 8) {
      return next(
        new ValidationError("A product must have between 1 and 8 images"),
      );
    }

    const providedImages = images.filter(
      (image: unknown) =>
        isRecord(image) && image.fileId && image.file_Url !== null,
    );
    const productImages = providedImages.filter(isProductImage);
    if (
      productImages.length === 0 ||
      productImages.length !== providedImages.length
    ) {
      return next(
        new ValidationError("A product must have between 1 and 8 valid images"),
      );
    }

    const siteConfig = await prisma.site_config.findFirst();
    if (!siteConfig) {
      return next(new ValidationError("Product categories are not configured"));
    }

    const configuredSubcategories = isRecord(siteConfig.subCategories)
      ? siteConfig.subCategories[category]
      : undefined;
    if (
      !siteConfig.categories.includes(category) ||
      !isStringArray(configuredSubcategories) ||
      !configuredSubcategories.includes(subCategory)
    ) {
      return next(
        new ValidationError(
          "The selected category and subcategory are invalid",
        ),
      );
    }

    const regularPrice =
      typeof regular_price === "number" ||
      (typeof regular_price === "string" && regular_price.trim() !== "")
        ? Number(regular_price)
        : NaN;
    const salePrice =
      typeof sale_price === "number" ||
      (typeof sale_price === "string" && sale_price.trim() !== "")
        ? Number(sale_price)
        : NaN;
    const productStock =
      typeof stock === "number" ||
      (typeof stock === "string" && stock.trim() !== "")
        ? Number(stock)
        : NaN;

    if (
      !Number.isFinite(regularPrice) ||
      !Number.isFinite(salePrice) ||
      regularPrice < 1 ||
      salePrice < 1
    ) {
      return next(
        new ValidationError("Prices must be finite numbers of at least 1"),
      );
    }

    if (salePrice >= regularPrice) {
      return next(
        new ValidationError("Sale price must be less than regular price"),
      );
    }

    if (
      !Number.isInteger(productStock) ||
      productStock < 1 ||
      productStock > 1000
    ) {
      return next(
        new ValidationError("Stock must be a whole number between 1 and 1,000"),
      );
    }

    if (discountCodes.length > 0) {
      const sellerDiscountCodes = await prisma.discount_codes.findMany({
        where: {
          id: { in: discountCodes },
          sellerId: req.seller.id,
        },
        select: { id: true },
      });

      if (sellerDiscountCodes.length !== discountCodes.length) {
        return next(
          new ValidationError(
            "One or more selected discount codes are invalid",
          ),
        );
      }
    }

    const slugChecking = await prisma.products.findUnique({
      where: {
        slug,
      },
    });

    if (slugChecking) {
      return next(
        new ValidationError("Slug already exist! Please use a different slug!"),
      );
    }

    const newaProduct = await prisma.products.create({
      data: {
        title,
        short_description,
        detailed_description,
        custom_specifications: custom_specifications ?? undefined,
        warranty,
        cashOnDelivery,
        slug,
        Shop: { connect: { id: req.seller.shop.id } },
        tags: normalizedTags,
        brand,
        video_url,
        category,
        subCategory,
        colors: colors || [],
        discountCodes,
        sizes: sizes || [],
        stock: productStock,
        sale_price: salePrice,
        regular_price: regularPrice,
        customProperties: customProperties || {},
        images: {
          create: productImages.map((image: ProductImageInput) => ({
            file_id: image.fileId,
            url: image.file_Url,
          })),
        },
      },
      include: { images: true },
    });

    res.status(201).json({
      success: true,
      newaProduct,
    });
  } catch (error) {
    next(error);
  }
};

// Get logged in seller products
export const getShopProducts = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    const products = await prisma.products.findMany({
      where: {
        shopId: req.seller?.shop?.id,
      },
      include: {
        images: true,
      },
    });

    res.status(201).json({
      success: true,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// delete product
export const deleteProduct = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { productId } = req.params;
    const sellerId = req.seller?.shop?.id;

    const product = await prisma.products.findUnique({
      where: {
        id: productId,
      },
      select: {
        id: true,
        shopId: true,
        isDeleted: true,
      },
    });

    if (!product) {
      return next(new ValidationError("Product not found!"));
    }
    if (product.shopId !== sellerId) {
      return next(new ValidationError("Unauthorized action!"));
    }

    if (product.isDeleted) {
      return next(new ValidationError("Product already deleted!"));
    }
    const deletedProduct = await prisma.products.update({
      where: {
        id: productId,
      },
      data: {
        isDeleted: true,
        deletedAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Set deletedAt to 24 hours from now
      },
    });

    return res.status(200).json({
      success: true,
      message:
        "Product is scheduled for deletion in 24 hours. You can restore it within this period.",
      deletedProduct: deletedProduct.deletedAt,
    });
  } catch (error) {
    return next(error);
  }
};

// restore product
export const restoreProduct = async (
  req: any,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { productId } = req.params;
    const sellerId = req.seller?.shop?.id;

    const product = await prisma.products.findUnique({
      where: {
        id: productId,
      },
      select: {
        id: true,
        shopId: true,
        isDeleted: true,
        deletedAt: true,
      },
    });

    if (!product) {
      return next(new ValidationError("Product not found!"));
    }
    if (product.shopId !== sellerId) {
      return next(new ValidationError("Unauthorized action!"));
    }

    if (!product.isDeleted) {
      return res
        .status(400)
        .json({ message: "Product is not in deleted state" });
    }

    await prisma.products.update({
      where: {
        id: productId,
      },
      data: {
        isDeleted: false,
        deletedAt: null,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Product has been restored successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      message: "An error occurred while restoring the product.",
      error,
    });
  }
};

// Todo: get seller stripe information

// Get all products
export const getAllProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const type = req.query.type;
    const baseFilter: Prisma.productsWhereInput = {
      AND: [
        { status: "Active" },
        {
          OR: [
            { isDeleted: false },
            { isDeleted: null },
            { isDeleted: { isSet: false } },
          ],
        },
        {
          OR: [
            { starting_date: null },
            { starting_date: { isSet: false } },
            { ending_date: null },
            { ending_date: { isSet: false } },
          ],
        },
      ],
    };

    const orderBy: Prisma.productsOrderByWithRelationInput =
      type === "latest"
        ? { createdAt: "desc" as Prisma.SortOrder }
        : { totalSales: "desc" as Prisma.SortOrder };

    const [products, total, top10Products] = await Promise.all([
      prisma.products.findMany({
        skip,
        take: limit,
        include: {
          images: true,
          Shop: {
            include: {
              avatar: true,
            },
          },
        },
        where: baseFilter,
        orderBy: {
          totalSales: "desc",
        },
      }),

      prisma.products.count({ where: baseFilter }),
      prisma.products.findMany({
        take: 10,
        where: baseFilter,
        orderBy,
      }),
    ]);

    res.status(200).json({
      products,
      top10By: type === "latest" ? "latest" : "topsales",
      top10Products,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// get product details
export const getAllProductDetails = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const slug = req.params.slug;
    if (typeof slug !== "string" || !slug.trim()) {
      return next(new ValidationError("A valid product slug is required"));
    }

    const product = await prisma.products.findUnique({
      where: { slug },
      include: {
        images: true,
        Shop: true,
      },
    });

    if (!product) {
      return next(new NotFoundError("Product not found"));
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return next(error);
  }
};
