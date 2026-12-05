const AppError = require("../utils/AppError");

function validateClothes(req, res, next) {
    const body = req.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return next(new AppError("Invalid request body", 400));
    }

    const errors = [];

    const {
        name,
        brand,
        material,
        size,
        price,
        stock
    } = body;

    if (
        typeof name !== "string" ||
        name.trim().length === 0 ||
        name.trim().length > 150
    ) {
        errors.push("Name must contain 1-150 characters");
    }

    function validateOptional(value, field, maxLength) {
        if (
            value !== undefined &&
            value !== null &&
            (
                typeof value !== "string" ||
                value.trim().length > maxLength
            )
        ) {
            errors.push(`${field} is invalid`);
        }
    }

    validateOptional(brand, "Brand", 100);
    validateOptional(material, "Material", 100);
    validateOptional(size, "Size", 20);

    const validPriceType =
        typeof price === "number" ||
        (
            typeof price === "string" &&
            /^\d+(\.\d{1,2})?$/.test(price.trim())
        );

    const numericPrice = Number(price);

    if (
        !validPriceType ||
        !Number.isFinite(numericPrice) ||
        numericPrice < 0 ||
        numericPrice > 9999999999.99 ||
        Math.abs(
            numericPrice * 100 -
            Math.round(numericPrice * 100)
        ) > 0.001
    ) {
        errors.push(
            "Price must be non-negative with up to 2 decimal places"
        );
    }

    const validStockType =
        typeof stock === "number" ||
        (
            typeof stock === "string" &&
            /^\d+$/.test(stock.trim())
        );

    const numericStock = Number(stock);

    if (
        !validStockType ||
        !Number.isSafeInteger(numericStock) ||
        numericStock < 0 ||
        numericStock > 4294967295
    ) {
        errors.push("Stock must be a valid non-negative integer");
    }

    if (errors.length > 0) {
        return next(
            new AppError(errors.join("; "), 400)
        );
    }

    req.validatedBody = {
        name: name.trim(),
        brand: brand?.trim() || null,
        material: material?.trim() || null,
        size: size?.trim() || null,
        price: numericPrice,
        stock: numericStock
    };

    next();
}

function validateId(req, res, next) {
    const id = Number(req.params.id);

    if (
        !/^\d+$/.test(req.params.id) ||
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        id > 4294967295
    ) {
        return next(
            new AppError("Invalid clothing ID", 400)
        );
    }

    req.clothesId = id;

    next();
}

module.exports = {
    validateClothes,
    validateId
};