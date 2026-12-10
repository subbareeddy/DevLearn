
const {
  getMonthlyUserRegistrations,
  getMonthlyEnrollments,
  getPopularCourses,
  getEnrollmentStatusStatistics,
} = require("../models/adminAnalyticsModel");

const getAdminAnalytics = async (req, res) => {
  try {
    const [
      monthlyRegistrations,
      monthlyEnrollments,
      popularCourses,
      enrollmentStatuses,
    ] = await Promise.all([
      getMonthlyUserRegistrations(),
      getMonthlyEnrollments(),
      getPopularCourses(),
      getEnrollmentStatusStatistics(),
    ]);

    return res.status(200).json({
      success: true,
      message: "Admin analytics retrieved successfully.",
      analytics: {
        monthlyRegistrations,
        monthlyEnrollments,
        popularCourses,
        enrollmentStatuses,
      },
    });
  } catch (error) {
    console.error("Admin analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve admin analytics.",
    });
  }
};

module.exports = {
  getAdminAnalytics,
};
