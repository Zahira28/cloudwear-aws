const service = require("../services/clothes.service");

async function getStatistics(req, res, next) {
    try {
        const statistics =
            await service.getDashboardStatistics(
                req.user.id
            );

        res.status(200).json({
            success: true,
            data: statistics
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    getStatistics
};